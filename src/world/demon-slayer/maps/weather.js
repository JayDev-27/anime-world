import * as T from 'three'
import { ease, buildings } from './route.js'

// Periodic procedural lattice used for cloud shapes and the edge of the moon.
// One filtered sample replaces four hash evaluations per octave.
function turbulence() {
  const data = new Uint8Array(256 * 256)
  let seed = 421
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    data[i] = seed >>> 24
  }
  const map = new T.DataTexture(data, 256, 256, T.RedFormat)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.needsUpdate = true
  return map
}

const skyVertex = `
varying vec3 ray;
void main(){
  ray=position;
  vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=clip.xyww;
}`
const skyFragment = `
varying vec3 ray;
uniform float night,time,storm,winter;
uniform sampler2D lattice;
uniform vec3 haze,solar,lunar;
float noise(vec2 p){
  vec2 f=fract(p);
  return texture2D(lattice,(floor(p)+f*f*(3.-2.*f)+.5)/256.).r;
}
float bank(vec2 p){
  mat2 m=mat2(1.61,-1.29,1.29,1.61);
  float a=.48*noise(p);p=m*p;
  a+=.264*noise(p);p=m*p;
  a+=.149*noise(p);p=m*p;
  a+=.072*noise(p);p=m*p;
  return a+.035*noise(p);
}
void main(){
  vec3 r=normalize(ray);
  float h=max(.001,r.y);
  float sunset=sin(night*3.14159);
  float sun=max(0.,dot(r,solar)), moon=max(0.,dot(r,lunar));
  vec3 horizon=mix(haze,vec3(1.,.40,.16),sunset*.74);
  vec3 zenith=mix(vec3(.009,.207,.642),vec3(.005,.008,.046),night);
  vec3 c=mix(horizon,zenith,1.-exp(-4.8*h));
  // Cirrus filaments above the lower cloud deck, stretched along the sun.
  vec2 high=r.xz/(h+.16);
  float silk=bank(high*vec2(.84,5.7)+vec2(time*.008,0.)+sin(high.x*2.)*.19);
  c=mix(c,mix(vec3(.97,.81,.68),vec3(.34,.41,.64),night),
    smoothstep(.52,.83,silk)*smoothstep(.06,.4,h)*.38*(1.-storm));
  c+=pow(sun,16.)*vec3(.93,.57,.27)*(1.-night);
  c+=vec3(.39,.6,1.)*night*(.093*pow(moon,28.)+.22*pow(moon,300.));
  vec2 st=r.xz/(h+.33)*176.;
  vec2 pixel=fract(st)-.5;
  float stars=smoothstep(.991,1.,noise(floor(st)))*(1.-smoothstep(.02,.19,length(pixel)));
  c+=stars*night*smoothstep(.14,.56,h)*(.63+.29*cos(time*1.9+st.x));
  c+=vec3(1.,.83,.58)*(1.-night)*(smoothstep(.99946,.99959,sun)*1.63+.78*pow(sun,460.));
  float maria=noise(r.xy*99.)*.21+noise(r.xy*241.)*.12;
  c=mix(c,vec3(.96,1.,1.12)-maria,smoothstep(.99902,.99916,moon)*night);

  // Slowly shearing cumulus and a higher, faster layer of wisps.
  float overcast=max(storm,winter*.51);
  vec2 advect=vec2(.024,.005)*time;
  vec2 p=r.xz/(h+.102)*3.12+cameraPosition.xz*.004-advect;
  float volume=bank(p)+overcast*.225;
  float towardLight=bank(p+mix(solar.xz,lunar.xz,night)*.143);
  float edge=clamp((volume-overcast*.225-towardLight)*4.,-.32,.43);
  float wisps=noise(p*vec2(1.,5.)-advect)*noise(p*.61-advect);
  c=mix(c,mix(vec3(1.),vec3(.22,.205,.33),night),.26*smoothstep(.36,.77,wisps));
  vec3 shadow=mix(vec3(.31,.418,.569),vec3(.026,.029,.091),night);
  vec3 bright=mix(vec3(1.03,.998,.953),vec3(.156,.167,.259),night);
  bright+=vec3(.3,-.18,-.3)*sunset;
  float light=clamp((volume-.37)*1.67+edge+.12*r.y,0.,1.);
  float paint=.65*light+.22*smoothstep(.44,.51,light)+.13*smoothstep(.7,.74,light);
  vec3 clouds=mix(shadow,bright,paint);
  clouds+=vec3(.26,.21,.14)*smoothstep(.21,.36,edge)*(1.-night);
  float rim=1.-smoothstep(.54,.632,volume);
  clouds+=rim*pow(max(sun*(1.-night),moon*night),7.)*bright*.48;
  float alpha=smoothstep(.492,.57,volume);
  c=mix(c,clouds,alpha*smoothstep(.015,.18,h)*(1.-.82*smoothstep(.9972,.9995,sun)*(1.-night)));
  vec3 front=mix(vec3(.158,.209,.277),vec3(.022,.029,.067),night);
  c=mix(c,front*(.6+volume),overcast*.85);
  c=mix(haze,c,smoothstep(-.02,.21,r.y));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`

// A height field only for the built-up valley. Drops outside it wrap freely
// around the camera. Avoid streaks sliding through the covered thresholds.
function roofMap() {
  const cover = new Uint8Array(256 * 512)
  for (const b of buildings) {
    for (let i = Math.floor(b.x - b.rx); i <= Math.ceil(b.x + b.rx); i++)
      for (let j = Math.floor(b.z - b.rz); j <= Math.ceil(b.z + b.rz); j++) {
        const k = (j + 256) * 256 + i + 128
        cover[k] = Math.max(cover[k], Math.ceil(b.y + b.floors * 3.2))
      }
  }
  const map = new T.DataTexture(cover, 256, 512, T.RedFormat)
  map.needsUpdate = true
  return map
}

function precipitation(uniforms, snow) {
  const geometry = new T.InstancedBufferGeometry().copy(
    snow ? new T.IcosahedronGeometry(1) : new T.OctahedronGeometry(1),
  )
  geometry.instanceCount = snow ? 1050 : 2450
  const seed = new Float32Array(geometry.instanceCount * 4)
  let state = 127
  for (let i = 0; i < seed.length; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    seed[i] = state / 4294967296
  }
  geometry.setAttribute('drop', new T.InstancedBufferAttribute(seed, 4))
  const layer = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      defines: snow ? { SNOW: 1 } : {},
      vertexShader: `
      uniform float night,storm,winter,time;
      uniform sampler2D roof;
      attribute vec4 drop;
      varying float opacity;
      void main(){
        vec3 size=vec3(34.,21.,34.);
        float t=time;
        float depth=.64+.7*drop.w;
        vec3 p=drop.xyz*size;
        vec3 piece=position;
        #ifdef SNOW
          p+=vec3((.38+storm*.91)*t+sin(t*1.23+drop.x*91.)*.61,
             -t*(.87+drop.w*.92),.37*t+cos(t*.89+drop.y*71.)*.73);
          piece*=.019*depth;
          opacity=winter*(.56+.36*storm);
        #else
          p+=vec3(2.71,-17.,.71)*t*depth;
          piece*=vec3(.011,.157,.011)*depth;
          piece.xz-=piece.y*vec2(.159,.042);
          opacity=(1.-winter)*storm*.51;
        #endif
        vec3 local=mod(p-cameraPosition+size*.5,size)-size*.5;
        vec3 world=local+cameraPosition;
        vec2 uv=(world.xz+vec2(128.,256.))/vec2(256.,512.);
        if(all(greaterThanEqual(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))){
          float top=texture2D(roof,uv).r*255.;
          if(top>.5&&world.y<top) opacity=0.;
        }
        opacity*=1.-smoothstep(11.,17.,length(local.xz));
        opacity*=1.-smoothstep(8.,10.5,abs(local.y));
        opacity*=smoothstep(.82,2.1,length(local));
        gl_Position=projectionMatrix*viewMatrix*vec4(world+piece,1.);
      }`,
      fragmentShader: `uniform float night;
      varying float opacity;
      void main(){
        gl_FragColor=vec4(mix(vec3(.9,.95,1.),vec3(.42,.516,.78),night),opacity);
        #include <colorspace_fragment>
      }`,
    }),
  )
  layer.frustumCulled = false
  layer.name = snow ? 'Cedar slope snow' : 'Valley rain'
  return layer
}

export function weather(scene, camera) {
  const fog = new T.FogExp2(0xb5e3ff, 0.007)
  scene.fog = fog
  const solar = new T.Vector3(),
    lunar = new T.Vector3()
  const uniforms = {
    time: { value: 0 },
    night: { value: 0 },
    storm: { value: 0 },
    winter: { value: 0 },
    lattice: { value: turbulence() },
    roof: { value: roofMap() },
    haze: { value: fog.color },
    solar: { value: solar },
    lunar: { value: lunar },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      uniforms,
    }),
  )
  // Write sky last among opaque surfaces so the depth test skips covered pixels.
  sky.renderOrder = 100
  sky.frustumCulled = false
  const sun = new T.DirectionalLight(0xffda99, 2)
  const hemi = new T.HemisphereLight(0xfff5e8, 0xc0aaa0, 1.55)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    bottom: -32,
    top: 32,
    near: 0.5,
    far: 170,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.032
  sun.shadow.bias = -0.0002
  const snow = precipitation(uniforms, true)
  const rain = precipitation(uniforms, false)
  const mist = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: `
      varying float facing;
      void main(){
        vec4 center=modelViewMatrix*instanceMatrix*vec4(position,1.);
        facing=max(0.,dot(normalize(normalMatrix*normal),normalize(-center.xyz)));
        gl_Position=projectionMatrix*center;
      }`,
      fragmentShader: `
      varying float facing;
      uniform float night;
      void main(){
        gl_FragColor=vec4(mix(vec3(.68,.889,.938),vec3(.252,.32,.47),night),.11*facing*facing);
        #include <colorspace_fragment>
      }`,
    }),
    42,
  )
  mist.boundingSphere = new T.Sphere(new T.Vector3(49, 1, -39), 7)
  // Contour-following strips of cloud. Keep the road and the nearest
  // twenty metres clear even when walking above a bank of vapour.
  const banks = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 p; varying float phase,distanceFade; uniform float time;
    void main(){
      p=uv; phase=instanceMatrix[3].x;
      vec4 eye=viewMatrix*instanceMatrix[3];
      distanceFade=smoothstep(22.,54.,-eye.z)*(1.-smoothstep(135.,248.,-eye.z));
      eye.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
      eye.x+=sin(time*.047+phase)*5.;
      gl_Position=projectionMatrix*eye;
    }`,
      fragmentShader: `varying vec2 p;varying float phase,distanceFade;
    uniform float time,night,storm;uniform sampler2D lattice;
    void main(){
      vec2 uv=p*vec2(.26,.042)+vec2(phase,time*.002);
      float d=texture2D(lattice,uv*.19).r*.65+texture2D(lattice,uv).r*.35;
      float feather=1.-smoothstep(.0,.51,length(p-.5));
      float a=feather*distanceFade*smoothstep(.22,.76,d)*(.33+.19*storm);
      gl_FragColor=vec4(mix(vec3(.69,.88,1.),vec3(.18,.21,.45),night),a);
      #include <colorspace_fragment>
    }`,
    }),
    34,
  )
  const cloud = new T.Matrix4()
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4
    cloud.makeScale(52 + 21 * Math.sin(i), 7 + 4 * Math.sin(i * 17), 1)
    cloud.setPosition(-18 + 78 * Math.cos(a), 25 + 16 * Math.sin(i * 3.1), -45 + 142 * Math.sin(a))
    banks.setMatrixAt(i, cloud)
  }
  scene.add(banks, sky, sun, sun.target, hemi, snow, rain, mist)
  const tmp = new T.Object3D()
  const dayHaze = new T.Color(0xb5e3ff),
    nightHaze = new T.Color(0x35446f),
    flurry = new T.Color(0xe8f6ff),
    rainHaze = new T.Color(0x8595a5),
    rainTint = new T.Color(),
    nightSky = new T.Color(0x849fea),
    moon = new T.Color(0xa6cfff),
    stormSky = new T.Color(0xadbdd0),
    sunset = new T.Color(0xffaa62)
  const anchor = new T.Vector3(),
    key = new T.Vector3(),
    previous = new T.Vector3()
  // Submit zero-opacity precipitation once so the first snowy arrival
  // does not compile a new shader and upload the roof map mid-trip.
  let firstFrame = true
  return (t, n = 0, player = camera.position, storm = 0) => {
    const { x, y, z } = player
    const winter = Math.max(ease(108, 128, z), ease(70, 80, y + n * 1.6 + storm * 1.8))
    const twilight = Math.sin(n * Math.PI)
    uniforms.time.value = t
    uniforms.night.value = n
    uniforms.storm.value = storm
    uniforms.winter.value = winter
    fog.color
      .copy(dayHaze)
      .lerp(flurry, winter)
      .lerp(sunset, twilight * 0.38)
      .lerp(nightHaze, n)
      .lerp(rainTint.copy(rainHaze).lerp(nightHaze, n), storm * 0.83)
    fog.density = 0.0058 - ease(30, 64, y) * 0.0024 + winter * 0.0026 + n * 0.0026 + storm * 0.008
    hemi.intensity = 1.61 - n * 0.74 + storm * 0.13
    hemi.color.set(0xb9d6ff).lerp(stormSky, storm).lerp(nightSky, n)
    // A broad travelling band softens direct light independently of the sky tint.
    const shade = (0.5 + 0.5 * Math.sin(t * 0.133 - x * 0.027 + z * 0.01)) ** 3
    sun.intensity = (3.16 - n * 2.31) * (1 - storm * 0.78) * (1 - shade * 0.16)
    sun.color.set(0xffda9e).lerp(sunset, twilight).lerp(moon, n)
    solar.set(-0.69, 0.78 - 0.93 * n, 0.49).normalize()
    lunar.set(-0.31, 0.71 * n - 0.15, -0.87).normalize()
    key
      .copy(solar)
      .lerp(lunar, ease(0.36, 0.64, n))
      .normalize()
    anchor.set(Math.round(x), Math.round(y), Math.round(z))
    if (
      sun.target.position.distanceToSquared(anchor) > 49 ||
      previous.distanceToSquared(key) > 0.000004
    ) {
      sun.target.position.copy(anchor)
      sun.position.copy(anchor).addScaledVector(key, 73)
      sun.shadow.needsUpdate = true
      previous.copy(key)
    }
    snow.visible = firstFrame || winter > 0.002
    rain.visible = firstFrame || storm * (1 - winter) > 0.002
    firstFrame = false
    mist.visible = Math.hypot(x - 49, z + 39) < 83
    if (!mist.visible) return
    for (let i = 0; i < mist.count; i++) {
      const a = (i * 0.65 + t * 0.19) % 1
      tmp.position.set(49 + Math.sin(i * 13) * 4 + a, a * 2.8 - 0.4, -39 + Math.cos(i * 34) * 2)
      tmp.scale.setScalar(Math.sin(Math.PI * a) * 1.22)
      tmp.updateMatrix()
      mist.setMatrixAt(i, tmp.matrix)
    }
    mist.instanceMatrix.needsUpdate = true
  }
}
