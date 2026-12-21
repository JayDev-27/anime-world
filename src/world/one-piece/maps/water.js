import { oceanTiles } from './oceanTiles.js'
import { mirrorBand } from './reflection.js'
import { oceanSurface } from './oceanFloor.js'
import { shorelineSplash } from './splash.js'
import { axis } from './route.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

export function ocean(scene, clock, noise, wakes, swimmer, light, cityDetail, railWake, shipWake) {
  const spray = shorelineSplash(scene, clock, swimmer)
  const sea = new Reflector(oceanSurface(), {
    textureWidth: 896,
    textureHeight: 504,
    multisample: 0,
    clipBias: 0.001,
  })
  sea.rotation.x = -Math.PI / 2
  sea.position.x = 360
  const selectTiles = oceanTiles(sea)
  const mat = sea.material
  mat.transparent = true
  mat.uniforms.shipWake = { value: shipWake }
  mat.uniforms.railWake = { value: railWake }
  mat.uniforms.time = clock
  mat.uniforms.wakes = { value: wakes }
  mat.uniforms.swimmer = { value: swimmer }
  const trail = Array.from({ length: 5 }, () => new T.Vector4(0, 0, -10, 0))
  mat.uniforms.trail = { value: trail }
  mat.uniforms.sunlight = light
  mat.uniforms.grain = { value: noise }
  mat.vertexShader = `
 uniform float time;
 uniform mat4 textureMatrix;
 varying vec4 projected;
 varying vec3 point;
 void main(){
  point=(modelMatrix*vec4(position,1.)).xyz;
  vec2 p=point.xz;
  float outside=smoothstep(264.,310.,length(p-vec2(0.,-248.)))*smoothstep(100.,160.,max(abs(p.x),p.y));
  float swell=.21*sin(p.y*.19+time*1.32)+.084*sin(p.x*.23-p.y*.12-time*1.57);
  point.y+=outside*swell;
  projected=textureMatrix*vec4(position.xy,point.y,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`
  mat.fragmentShader = `
 uniform float time;
 uniform sampler2D tDiffuse,grain;
 uniform vec3 railWake,shipWake;
 uniform vec4 wakes[6],swimmer,trail[5];
 uniform float sunlight;
 varying vec4 projected;
 varying vec3 point;
 float foot(vec2 point, vec2 centre, vec2 extent) {
    return length(max(abs(point-centre)-extent,vec2(0.)));
 }
 void main(){
  vec2 p=point.xz;
  // Water plunges over the edge of the judicial basin.
  float brink=length(p-vec2(760.,-128.));
  float d=distance(cameraPosition,point);
  vec3 horizon=mix(vec3(.035,.085,.19),vec3(.56,.82,.97),sunlight);
  // Past both fog ramps the final pixel is exactly the horizon colour.
  if(d>=630. && brink>=540. && swimmer.w<0.){
    gl_FragColor=vec4(horizon,1.);
    #include <colorspace_fragment>
    return;
  }
  vec3 view=normalize(cameraPosition-point);
  float a=texture2D(grain,p*vec2(.025,.092)+time*.014).r;
  float b=texture2D(grain,p.yx*vec2(.051,.024)-time*.017).r;
  float fine=1.-smoothstep(24.,92.,d);
  // Two crossing swells with different phase speeds. Filter the short
  // wave where it covers less than a pixel at grazing angles.
  float detail=1.-smoothstep(.05,.48,max(fwidth(p.x),fwidth(p.y)));
  float phase=sin(p.x*1.4+p.y*4.+a*7.+time*2.)*detail;
  vec2 waves=vec2(dot(p,vec2(.56,.84)),dot(p,vec2(-.89,.31)));
  vec2 slope=cos(waves*vec2(1.18,2.17)+vec2(time*1.62,-time*2.13)+vec2(a,b)*4.);
  vec2 capillary=sin(waves.yx*vec2(11.2,6.7)+slope*2.37+time*vec2(-3.6,2.97))*detail;
  float lace=texture2D(grain,p*vec2(.21,.56)+vec2(a*.13,b*.084-time*.14)).r;
  float swirl=sin(9.*p.y+4.*p.x+6.*lace+time*2.1)*detail;
  vec2 shift=vec2(a-b+.18*swirl,phase*.23+b-.5+.115*swirl+lace*.49-.245);
  shift=shift*vec2(.72,.63)+.128*slope+.061*capillary;
  vec2 uv=projected.xy/projected.w;
  float grazing=1.-clamp(view.y,0.,1.);
  vec2 flow=shift*vec2(.019,.042)*(.4+.6*fine)*(1.-.28*grazing);
  vec3 reflection=texture2D(tDiffuse,clamp(uv+flow,.001,.999)).rgb;
  float bank=min(abs(abs(p.x)-10.),abs(abs(abs(p.x)-60.)-7.));
  float shore=min(bank+max(0.,abs(p.y-37.)-39.),abs(p.y-93.)+max(0.,abs(p.x)-112.));
  // Local distance to masonry, timber, the garden rocks and the far keep.
  vec2 local=vec2(abs(p.x-760.),p.y);
  float coast=100.;
  if(local.x<84. && p.y>12. && p.y<124.){
    coast=foot(local,vec2(0.,82.5),vec2(31.,10.5));
    coast=min(coast,foot(local,vec2(0.,49.5),vec2(17.,22.5)));
    coast=min(coast,foot(local,vec2(0.,23.5),vec2(37.,3.5)));
    coast=min(coast,foot(local,vec2(29.,49.5),vec2(3.,22.5)));
    coast=min(coast,foot(local,vec2(32.,56.),vec2(16.,4.)));
  } else if(p.y< -260. && local.x<90.){
    coast=max(0.,length((local-vec2(0.,-347.))*vec2(.747,1.))-35.5);
    coast=min(coast,foot(local,vec2(0.,-287.51),vec2(7.,31.)));
  }
  shore=min(shore,coast);
  float shallows=1.-smoothstep(.0,7.,shore+1.9*(a-b));
  float offshore=smoothstep(100.,178.,max(abs(p.x),p.y));
  float ripple=texture2D(grain,p*vec2(.057,.165)+shift*.05-time*.024).r;
  float band=.42*a+.25*b+.33*ripple;
  float light=smoothstep(.25,.78,band);
  vec3 color=mix(vec3(.002,.068,.32),vec3(.0,.395,.69),light);
  color=mix(color,vec3(.028,.81,.78),clamp(.63*shallows+.23*light+.1*phase,0.,1.));
  color=mix(color,color*vec3(.46,.56,.94),offshore);
  float facing=clamp(view.y,0.,1.);
  float caustic=1.-smoothstep(.018,.048,abs(a+ripple-1.+.09*phase));
  vec2 bottom=p+view.xz*(.46+1.43*facing)+shift*.14;
  vec2 rays=vec2(sin(bottom.x*3.1+time*.74+swirl*.09),cos(bottom.y*3.6-time*.53));
  float interference=texture2D(grain,bottom*.12+rays*.053+time*.013).r;
  float web=1.-smoothstep(.006,.039,abs(interference+.37*ripple-.69));
  color+=vec3(.16,.31,.29)*facing*(.14+.86*shallows)*(.59*caustic+.74*web);
  float caul=brink-150.;
  color=mix(color,vec3(.014,.476,.619),.72*(1.-smoothstep(1.,35.,caul)));
  color+=vec3(.02,.11,.154)*smoothstep(.14,.81,sin(caul*1.7+time*4.+a*8.))*(1.-smoothstep(2.,23.,caul));
  float shade=step(76.96,p.y)*step(p.y,93.)*step(abs(p.x),65.);
  color*=mix(.18,1.,sunlight)*(1.-.68*shade);
  float fresnel=.19+.37*pow(grazing,4.);
  // Roll deep-water colour from indigo in troughs to turquoise on crests.
  float swell=texture2D(grain,waves*vec2(.011,.027)+time*vec2(.009,-.018)).r;
  float rolling=smoothstep(.26,.72,.5*swell+.31*band+.19*a);
  vec3 ocean=mix(vec3(.002,.031,.197),vec3(.006,.243,.58),rolling);
  color=mix(color,ocean*mix(.18,1.,sunlight),offshore*.87*smoothstep(1.7,23.,caul));
  float reef=1.-smoothstep(.35,15.,coast+2.3*(ripple-.5));
  vec3 lagoon=mix(vec3(.004,.195,.39),vec3(.023,.67,.635),.31+.63*rolling);
  color=mix(color,lagoon*mix(.24,1.,sunlight),reef*.91);
  color+=reef*facing*sunlight*(.56*web+.22*caustic)*vec3(.25,.44,.37);
  float shelf=1.-smoothstep(.0,2.3,shore);
  color*=1.-shelf*.29;
  color+=sunlight*vec3(.035,.24,.21)*web*caustic*fine*shallows;
  color=mix(color,reflection,fresnel*(1.-offshore*.48));
  float facets=smoothstep(.59,.82,.45*band+.37*lace+.18*abs(slope.y));
  color+=vec3(.018,.122,.194)*facets*sunlight;

  color+=vec3(.29,.68,.83)*sunlight*fresnel*.13;
  vec3 normal=normalize(vec3(.48*shift.x,1.,.52*shift.y));
  float glow=pow(max(0.,dot(reflect(-view,normal),normalize(vec3(-.55,.43,.68)))),110.);
  float foam=(1.-smoothstep(.04,.6,shore+.46*phase))*smoothstep(.31,.66,ripple);
  if(p.y<78. && p.y> -2. && abs(p.x)<69. && d<125.){
    for(int i=0;i<6;i++){
      vec3 w=wakes[i].xyz;
      float tail=(w.y-p.y)*sign(w.z)+1.82;
      float width=.31+.32*tail;
      float v=abs(p.x-w.x)-width+shift.x*.53;
      float ribbon=1.-smoothstep(.036,.22,abs(v));
      foam+=smoothstep(0.,.65,tail)*(1.-smoothstep(3.,10.,tail))*abs(w.z)
            *(ribbon+.68*step(abs(v+.34),.4)*smoothstep(.42,.72,ripple));
    }
  }
  if(swimmer.w>=0. && d<15.){
    for(int i=0;i<5;i++){
      vec4 stroke=trail[i];
      float age=time-stroke.z;
      float reach=length(p-stroke.xy)+.142*shift.x;
      float edge=abs(reach-(.11+age*.91));
      float fade=(1.-smoothstep(.1,1.34,age))*stroke.w;
      foam+=fade*(1.-smoothstep(.015,.117,edge))*smoothstep(.28,.71,lace);
      color+=fade*vec3(.027,.117,.113)*(1.-smoothstep(.09,.17,edge));
    }
    float dist=length(p-swimmer.xy)+shift.x*.14;
    float ring=abs(dist-swimmer.w*2.1+lace*.37);
    foam+=(1.-smoothstep(.014,.16,ring))*smoothstep(.26,.66,lace)*(1.-smoothstep(.6,2.3,swimmer.w));
    foam+=swimmer.z*(1.-smoothstep(.48,1.7,dist))*smoothstep(.45,.77,ripple+.19*sin(dist*12.-time*8.));
  }
  if(coast<5.){
    // Broken bands fan out from the pilings and dissolve into lace.
    float pulse=coast+.14*sin(2.3*time+4.*a)+.39*(lace-.5);
    float surge=.5+.5*sin(7.2*pulse-3.2*time+3.*ripple);
    float wash=(1.-smoothstep(.08,1.45,pulse))*(.24+.67*surge);
    foam+=wash*smoothstep(.27,.64,lace)+.58*(1.-smoothstep(.13,.5,pulse));
    color+=vec3(.07,.19,.2)*sunlight*surge*reef*lace;
  }
  // Twin bow waves spread beyond the paddle spray and dissolve astern.
  if(shipWake.z>.001){
    float aft=p.y-shipWake.y+7.;
    float reach=abs(p.x-shipWake.x)-1.1-.312*aft+shift.x*.42;
    float froth=1.-smoothstep(.07,1.21,abs(reach));
    froth+=.52*(1.-smoothstep(-.5,.5,reach))*smoothstep(8.,14.,aft);
    foam+=shipWake.z*froth*smoothstep(0.,4.,aft)*(1.-smoothstep(12.,43.,aft))*smoothstep(.18,.66,ripple);
  }
  if(railWake.z>.005 && abs(p.y-96.)<24.){
    float tail=11.-(p.x-railWake.x)*railWake.y;
    float outboard=abs(p.y-96.)+.48*shift.x;
    float edge=outboard-1.5-.165*tail;
    float crest=1.-smoothstep(.08,1.17,abs(edge+.56*(lace-.5)));
    float streaks=smoothstep(.46,.81,ripple+.16*sin(edge*6.+phase*3.+time*3.));
    float churn=(1.-smoothstep(2.,4.3,outboard))*smoothstep(.26,.67,lace);
    float fade=smoothstep(-1.,3.,tail)*(1.-smoothstep(39.,114.,tail))*railWake.z;
    foam+=fade*(churn+crest*smoothstep(.16,.68,lace)+.57*streaks*(1.-smoothstep(-2.,.12,edge)));
    color+=vec3(.02,.18,.19)*fade*(1.-smoothstep(0.,1.25,edge));
  }
  float breakUp=lace+.16*swirl+.14*phase;
  float glitter=smoothstep(.825,.93,breakUp)*detail;
  float swellLine=texture2D(grain,vec2(waves.x*.052,waves.y*.27-time*.118)+slope*.018).r;
  float crest=smoothstep(.57,.77,swellLine+.067*slope.y)*smoothstep(.36,.67,.46*rolling+.54*lace);
  foam+=crest*(.32+.39*offshore);
  float sparkle=smoothstep(.815,.97,.5*slope.x+.34*capillary.y+.29*slope.y);
  color+=sunlight*(1.-shade)*vec3(.95,.97,.92)*sparkle*detail;
  foam+=glitter*(.68+.27*phase)*smoothstep(.36,.61,band);
  color+=vec3(.0,.17,.136)*smoothstep(.61,.68,breakUp)*(1.-shade)*sunlight;
  // The foam lip remains legible from the air when small wake detail fades out.
  float lip=(1.-smoothstep(151.7,156.8,brink-3.*lace-1.65*swellLine))*(.85+.4*sin(caul*2.+time*4.+swirl));
  float wash=abs(shore-.23-.17*sin(time*1.59+p.x+p.y)-.38*lace);
  foam+=(1.-smoothstep(.014,.115,wash))*smoothstep(.32,.64,ripple);
  foam+=.41*smoothstep(.707,.8,band)*smoothstep(-.06,.17,point.y);
  foam+=smoothstep(.77,.89,band)+smoothstep(.63,.69,band)*smoothstep(.92,1.,phase)*.32;
  color=mix(color,vec3(.86,1.,.99)*mix(.27,1.,sunlight),clamp(lip+foam*(1.-smoothstep(72.,199.,d)),0.,1.));
  color+=glow*sunlight*(1.-shade)*(.2+.8*detail);
  color=mix(color,horizon,smoothstep(190.,630.,d)*smoothstep(175.,540.,brink));
  float opacity=swimmer.w>=0.?mix(.51,1.,smoothstep(.6,1.47,length(p-swimmer.xy))):1.;
  gl_FragColor=vec4(color,opacity);
  #include <colorspace_fragment>
 }`
  scene.add(sea)
  const render = sea.onBeforeRender
  // Reuse the existing water draw as a visibility probe. Read only
  // completed GPU queries, never wait for a pending frame on the CPU.
  let probe = null,
    probing = false,
    visible = true
  sea.onAfterRender = (renderer) => {
    if (!probing) return
    const gl = renderer.getContext()
    gl.endQuery(gl.ANY_SAMPLES_PASSED)
    probing = false
  }
  let last = -1,
    sample = -1,
    slot = 0
  sea.onBeforeRender = function (...args) {
    spray.visible = swimmer.w >= 0
    if (swimmer.w < 0) {
      if (sample !== -1) for (const v of trail) v.w = 0
      sample = -1
    } else if (clock.value - sample > 0.257) {
      trail[slot].set(swimmer.x, swimmer.y, clock.value, 0.29 + swimmer.z * 0.71)
      slot = (slot + 1) % trail.length
      sample = clock.value
    }
    const camera = args[2]
    selectTiles(camera)
    const inland =
      camera.position.x > 630 && camera.position.y > 2.54 && camera.position.y < 32 && swimmer.w < 0
    const gl = args[0].getContext()
    if (probe && gl.getQueryParameter(probe, gl.QUERY_RESULT_AVAILABLE)) {
      visible = gl.getQueryParameter(probe, gl.QUERY_RESULT)
      gl.deleteQuery(probe)
      probe = null
    }
    // Keep a short safety refresh when the ocean is behind opaque walls.
    // At a shoreline, during a swim or after travel, always update normally.
    const due = clock.value - last >= (inland && !visible ? 0.25 : 0.046)
    if (due) {
      last = clock.value
      mirrorBand(camera, sea.getRenderTarget())
      cityDetail(camera, true)
      try {
        render.apply(this, args)
      } finally {
        cityDetail(camera)
      }
    }
    if (inland && !probe && (due || !visible)) {
      probe = gl.createQuery()
      if (probe) {
        gl.beginQuery(gl.ANY_SAMPLES_PASSED, probe)
        probing = true
      }
    }
  }
  return () => {
    last = -1
  }
}

// Batch all channels into one indexed mesh. Flow coordinates are in metres
// so the speed and size of glints stay consistent from a gutter to the crown.
export function cascades(scene, clock) {
  const pos = [],
    uv = [],
    profile = [],
    index = [],
    farIndex = [],
    spray = [],
    velocity = []
  let seed = 842
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  function flow(a, from, to, width, top, bottom, lift, kind) {
    const sin = Math.sin(a),
      cos = Math.cos(a)
    function point(r, h, u) {
      return [r * sin + u * cos, h, r * cos - u * sin + axis]
    }
    const flat = kind === 'run',
      cols = 16,
      rows = flat ? 10 : 36
    let dist = 0,
      prev = top
    for (let j = 0; j <= rows; j++) {
      const v = j / rows
      const y = top + (bottom - top) * (flat ? v : v * v) + 4 * lift * v * (1 - v)
      if (j) dist += Math.hypot((to - from) / rows, y - prev)
      prev = y
      for (let i = 0; i <= cols; i++) {
        const u = i / cols - 0.5
        const k = pos.length / 3
        pos.push(
          ...point(
            from + (to - from) * v,
            y - 0.11 * u * u,
            width * u * (flat ? 1 : 1 + 0.13 * Math.sin(7 * v + 5 * u)),
          ),
        )
        uv.push(u * width, dist)
        profile.push(2 * Math.abs(u), v, flat ? 0 : 1)
        // The secondary index shares positions, flow profile, UVs and time.
        // At the opposite shore preserve endpoints and the apex of each jet.
        const stride = flat ? 2 : 3
        if (i && j && i % 4 === 0 && j % stride === 0) {
          const prev = k - stride * (cols + 1)
          farIndex.push(prev - 4, prev, k, prev - 4, k, k - 4)
        }
        if (i && j) index.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1)
      }
    }
    if (!flat)
      for (let j = 0; j < 160; j++) {
        const x = rand() - 0.5,
          dr = (rand() - 0.45) * 1.95
        spray.push(...point(to + dr, bottom, width * x))
        velocity.push(rand(), 0.18 + rand() ** 3 * 2.4, rand() * 0.62)
      }
  }
  const uniforms = { time: clock }
  flow.finish = () => {
    function attribute(geo, name, array, n = 3) {
      geo.setAttribute(name, new T.Float32BufferAttribute(array, n))
    }
    const g = new T.BufferGeometry()
    attribute(g, 'position', pos)
    attribute(g, 'uv', uv, 2)
    attribute(g, 'profile', profile)
    g.setIndex(index)
    const water = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms,
      vertexShader: `
    uniform float time;
    attribute vec3 profile;
    varying vec3 v,p;
    varying vec2 t;
    void main(){
     v=profile;t=uv;p=position;
     float wave=sin(uv.x*3.1+sin(uv.y*1.6-time*4.))+sin(uv.x*6.4+time*3.-uv.y);
     p.y+=wave*(.056+.102*profile.z);
     p.xz+=profile.z*.083*wave;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
      fragmentShader: `
    uniform float time;
    varying vec3 v,p;
    varying vec2 t;
    float hash(vec2 q){
      vec3 a=fract(q.xyx*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
    }
    float noise(vec2 q){
     vec2 a=floor(q),b=fract(q); b=b*b*(3.-2.*b);
     return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
    }
    void main(){
     vec2 q=vec2(t.x,t.y-time*9.);
     float n=noise(q*vec2(1.5,.24));
     float rip=noise(q*vec2(5.,.94)+n*.85);
     float lace=noise(q*vec2(13.,2.2)+rip*1.65);
     float dist=distance(cameraPosition,p);
     float scale=1.-smoothstep(25.,180.,dist);
     float f=n*.41+rip*.22+lace*.14+.16+scale*.07*rip;
     f=mix(.46,f,.62+.38*scale);
     vec3 c=mix(vec3(.008,.22,.53),vec3(.24,.83,1.),smoothstep(.18,.75,f));
     float edge=smoothstep(.86,1.,v.x+.18*(f-.45));
     float foam=v.z*(smoothstep(.82,1.02,v.y+.16*(rip-.4))+1.-smoothstep(0.,.11,v.y+.07*(n-.6)));
     float streak=smoothstep(.63,.8,f)+.24*smoothstep(.74,.85,lace)*rip*scale;
     c=mix(c,vec3(.9,1.,1.),clamp(streak+.86*edge+foam,0.,1.));
     c=mix(c,vec3(.53,.78,.98),smoothstep(290.,920.,dist));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`,
    })
    const falls = new T.Mesh(g, water)
    const distant = new T.BufferGeometry()
    for (const [key, attr] of Object.entries(g.attributes)) distant.setAttribute(key, attr)
    distant.setIndex(farIndex)
    falls.userData.cascade = distant
    scene.add(falls)
    const particles = new T.BufferGeometry()
    attribute(particles, 'position', spray)
    attribute(particles, 'velocity', velocity)
    scene.add(
      new T.Points(
        particles,
        new T.ShaderMaterial({
          uniforms,
          transparent: true,
          depthWrite: false,
          vertexShader: `
    uniform float time;
    attribute vec3 velocity;
    varying float opacity;
    void main(){
     float t=fract(velocity.x+time*(1.26-.24*velocity.y));
     vec3 p=position; p.y+=4.*t*(1.-t)*velocity.y;
     p.xz+=vec2(sin(velocity.x*99.),cos(velocity.x*99.))*t*1.35;
     vec4 eye=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*eye;
     gl_PointSize=clamp((.08+velocity.z)*(1.+t)*760./max(.1,-eye.z),1.,96.);
     opacity=(1.-t*t)*.89;
    }`,
          fragmentShader: `varying float opacity;
    void main(){
     float d=distance(gl_PointCoord,vec2(.5));
     gl_FragColor=vec4(.91,1.,1.,opacity*(1.-smoothstep(.11,.5,d)));
    }`,
        }),
      ),
    )
  }
  return flow
}
