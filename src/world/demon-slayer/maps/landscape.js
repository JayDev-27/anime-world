import { courtyard } from './courtyard.js'
import { highlands } from './highlands.js'
import * as T from 'three'
import { ground, lamps, path, plateau, river, span } from './route.js'
function grain() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#e8e4de'
  ctx.fillRect(0, 0, 1024, 1024)
  const rng = T.MathUtils.seededRandom
  rng(392)
  for (let i = 0; i < 98000; i++) {
    const x = 1024 * rng(),
      y = 1024 * rng(),
      s = i < 800 ? 64 * rng() : 0.4 + 2 * rng() ** 4
    ctx.globalAlpha = i < 800 ? 0.042 : 0.38 * rng()
    ctx.fillStyle = rng() > 0.48 ? '#fff' : '#52473c'
    ctx.beginPath()
    ctx.ellipse(x, y, s, s * 0.64, rng(), 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new T.CanvasTexture(c)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 8
  return tex
}
export function landscape(scene) {
  const map = grain()
  const wetClock = { value: 0 },
    rain = { value: 0 },
    dusk = { value: 0 }
  const lampRow = lamps.filter(([x]) => x === 3.88).map(([, z]) => z)
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    map,
    bumpMap: map,
    bumpScale: 0.038,
  })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 land,nLand;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nland=position;nLand=normal;',
      )
    shader.fragmentShader =
      'varying vec3 land,nLand;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec3 soil=texture2D(map,vMapUv).rgb;
      float grain=texture2D(map,vMapUv*2.72).r;
      float stain=texture2D(map,vMapUv*.38).r;
      diffuseColor.rgb*=clamp(soil*1.72-.68+.75*(grain-.89)+.88*(stain-.89),.45,1.24);
      float wet=rain*(1.-smoothstep(108.,128.,land.z))*(1.-smoothstep(70.,80.,land.y));
      float lane=(1.-smoothstep(3.5,4.7,abs(land.x)))*(1.-smoothstep(45.,50.,abs(land.z)));
      float film=wet*lane*smoothstep(.82,.96,stain*.65+grain*.35);
      diffuseColor.rgb*=1.-.22*wet-.15*film;
      vec2 wind=land.xz*.086+vec2(wetClock*.019,.0);
      float canopy=texture2D(map,wind).r+.33*texture2D(map,wind*3.2).r;
      float lightPatch=smoothstep(1.14,1.25,canopy)*(1.-rain)*(1.-dusk);
      diffuseColor.rgb*=mix(vec3(.89,.94,1.04),vec3(1.26,1.15,.99),lightPatch);
      // Catch the broken edges of high shelves above the cool valley light.
      float crest=smoothstep(28.,74.,land.y+7.*sin(dot(land.xz,vec2(.23,.18))));
      float facing=dot(normalize(nLand),normalize(vec3(-.69,.78,.49)));
      float steep=1.-smoothstep(.23,.91,nLand.y);
      // Dark wet gravel follows the actual water level, even on the rising reach.
      if(abs(land.x-31.)<11.){
        float distanceToStream=abs(land.x-31.-3.*sin(.08*land.z)-1.2*sin(.19*land.z));
        float height=land.y-32.*smoothstep(50.,147.,land.z)+.44;
        float damp=(1.-smoothstep(.03,.48,height+grain-.88))*(1.-smoothstep(4.6,5.8,distanceToStream));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.086,.089)*(.62+.79*grain),damp*.82);
      }
      if(steep>.001) {
        // Vary the projection around the mountain. Slanted fracture planes
        // cross near-vertical blocks, with lichen collecting on the shelves.
        vec2 crossSlope=vec2(land.x*.82+land.z*.56,land.z*.82-land.x*.56);
        vec2 face=vec2(crossSlope.x+.21*crossSlope.y,land.y+.16*crossSlope.y);
        float strata=texture2D(map,face*vec2(.051,.122)).r;
        float veins=texture2D(map,vec2(crossSlope.y,land.y)*vec2(.127,.066)).r;
        float stratum=face.y*.82+sin(face.x*.59)*.37+(strata-.9)*1.4;
        float plate=(crossSlope.x*.26+land.y*.073)+.09*sin(crossSlope.y*.66)+(veins-.9)*.59;
        float split=abs(fract(plate)-.5);
        float joint=abs(fract(stratum)-.5);
        float crack=min(split*2.5,joint);
        float shade=.49+.51*smoothstep(.008,.086,crack);
        float rim=.22*smoothstep(.08,.15,crack)*(1.-smoothstep(.15,.29,crack));
        float warmth=.5+.5*sin(land.y*.44+crossSlope.x*.26+3.*stain);
        vec3 stone=mix(vec3(.216,.185,.178),vec3(.64,.46,.32),warmth);
        float tint=.78+.20*fract(plate)+.24*fract(stratum)+.07*sin(crossSlope.y*3.);
        float lichen=smoothstep(.94,1.13,.54*veins+.46*strata+.3*(nLand.y-.47));
        vec3 minerals=mix(stone*tint, vec3(.17,.266,.062),lichen);
        vec3 rock=minerals*max(.36,1.+2.46*(strata-.91))*(shade+rim);
        float flutes=sin(crossSlope.x*.74+crossSlope.y*.18+.83*sin(land.y*.32)+23.*(veins-.89));
        float blockLight=.69+.34*smoothstep(-.21,.16,flutes)+.26*smoothstep(.57,.94,flutes);
        rock*=blockLight*mix(vec3(.62,.72,1.14),vec3(1.1,1.04,.92),smoothstep(-.26,.19,nLand.x));
        float ledge=smoothstep(.48,.72,nLand.y+.13*flutes)*smoothstep(41.,71.,land.y+5.*flutes);
        float mossVeil=smoothstep(.36,.67,nLand.y+.12*flutes+.5*(strata-.9))*(1.-smoothstep(18.,58.,land.y));
        rock=mix(rock,vec3(.095,.17,.066)*(.81+.42*lightPatch),mossVeil*.72);
        rock=mix(rock,vec3(.73,.85,1.),ledge);
        diffuseColor.rgb=mix(diffuseColor.rgb,rock,steep*.94);
      }
      if(crest>.0){
        float snowline=land.y+9.*sin(land.x*.18+.42*sin(land.z*.62))+39.*(stain-.88);
        // Snow gathers inside branching gullies. Shaded ribs remain visible
        // through the blue atmospheric layer, even across the valley.
        float seam=sin(.47*land.x+.26*land.z+.11*land.y+1.2*sin(land.z*.12+land.y*.06));
        float gully=smoothstep(.48,.95,seam+.18*sin(land.x*1.15+land.z*.7));
        float frost=smoothstep(68.,82.,snowline+9.*gully)*smoothstep(.18,.66,nLand.y+.18*gully);
        diffuseColor.rgb*=1.-.22*steep*(1.-gully)*crest;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.92,1.),frost);
        vec3 split=mix(vec3(.58,.73,1.15),vec3(1.24,1.08,.92),smoothstep(.19,.32,facing));
        diffuseColor.rgb*=mix(vec3(1.),split,crest*(1.-.65*rain));
        diffuseColor.rgb+=vec3(.18,.105,.052)*crest*smoothstep(.70,.87,facing)*lightPatch;
      }
      `,
      )
    rainFinish(shader)
  }
  function rainFinish(shader) {
    shader.uniforms.rain = rain
    shader.uniforms.dusk = dusk
    shader.uniforms.wetClock = wetClock
    shader.uniforms.lampRow = { value: lampRow }
    shader.fragmentShader =
      `uniform float wetClock,rain,dusk,lampRow[${lampRow.length}];\n` + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.27,film);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      if(land.z < -123. && land.z > -192. && abs(land.x-48.)<6.){
        vec2 lightOffset=vec2(abs(land.x-48.)-2.46,mod(land.z+130.4,6.8)-3.4);
        float pool=exp(-.79*dot(lightOffset,lightOffset));
        outgoingLight+=vec3(.53,.215,.067)*pool*dusk*(.68+.36*grain+.074*sin(7.*wetClock));
      }
      float farRidge=smoothstep(42.,131.,length(cameraPosition-land));
      float veil=exp(-.009*pow(abs(land.y-21.-4.*sin(land.x*.085+wetClock*.06)),2.));
      outgoingLight=mix(outgoingLight, mix(vec3(.59,.79,1.),vec3(.094,.123,.26),dusk),farRidge*(.10+.46*veil));
      if(film>.001){
        // Mirror the two rows of lanterns across the wet road plane.
        vec3 ray=land-cameraPosition;
        vec2 reflection=land.xz+ray.xz*1.3/max(.35,-ray.y);
        vec2 cell=land.xz*2.8;
        float age=fract(wetClock*1.87+fract(sin(dot(floor(cell),vec2(34.23,73.77)))*213.7));
        float wave=length(fract(cell)-.5)-age*.43;
        float splash=(1.-smoothstep(.0,.044,abs(wave)))*(1.-age)*smoothstep(.07,.26,age);
        splash*=1.-smoothstep(4.,14.,length(ray));
        reflection.x+=(grain-.89)*1.7+.16*splash;
        outgoingLight+=film*splash*vec3(.09,.116,.158);
        float dx=abs(reflection.x)-3.88;
        float glow=0.;
        for(int i=0;i<${lampRow.length};i++){
          float dz=(reflection.y-lampRow[i])*.42;
          glow+=1./(1.+16.*dx*dx+5.*dz*dz);
        }
        float rim=pow(1.-clamp(-normalize(ray).y,0.,1.),3.);
        outgoingLight+=film*(vec3(.13,.18,.23)*rim*(1.-.62*dusk)
          +vec3(1.,.42,.12)*glow*(.09+.72*dusk));
      }
      #include <opaque_fragment>`,
      )
  }
  const paving = new T.MeshStandardMaterial({ flatShading: true, map })
  paving.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 land;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nland=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 land;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      float grain=texture2D(map,land.xz*.42).r;
      float veins=texture2D(map,land.xz*.12).r;
      float film=rain*(1.-smoothstep(108.,128.,land.z))*smoothstep(.76,.96,veins);
      diffuseColor.rgb*=clamp(1.+1.85*(grain-.89)+1.34*(veins-.89),.46,1.3)*(1.-.34*film);`,
      )
    rainFinish(shader)
  }
  courtyard(scene, paving)
  const update = highlands(scene, material)
  const dummy = new T.Object3D(),
    rocks = []
  const rand = T.MathUtils.seededRandom
  rand(457)
  function rock(x, y, z, w, h, d, tint) {
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(rand() * 0.3, rand() * 6, rand() * 0.45 - 0.225)
    dummy.updateMatrix()
    rocks.push([dummy.matrix.clone(), new T.Color(tint).multiplyScalar(0.69 + rand() * 0.5)])
  }
  for (let i = 0; i < 2500; i++) {
    const z = rand() * 300 - 119
    const x = river(z) + (i % 2 ? 1 : -1) * (4.28 + 1.16 * (rand() * 2 - 1) ** 3)
    const s = 0.09 + rand() ** 4 * 0.39
    if (!span(z))
      rock(x, ground(x, z) - s * 0.13, z, s, s * 0.5, s * 1.4, i % 4 ? 0x787568 : 0x595940)
  }
  for (let i = 0; i < 62; i++) {
    const x = 49 + 6.35 * Math.sin(i * 2.4),
      z = -39 + 4.15 * Math.cos(i * 2.4)
    rock(x, -0.34, z, 0.5 + rand() * 0.56, rand() * 0.84 + 0.34, 0.62, 0x877f72)
  }
  for (let i = 0; i < 2600; i++) {
    const z = rand() * 200 - 50,
      x = (rand() - 0.5) * 26
    if (Math.abs(path(x, z)) < 1.7)
      rock(
        x,
        ground(x, z),
        z,
        0.04 + rand() * 0.13,
        rand() * 0.046,
        0.095,
        z > 119 ? 0xe3edee : 0x978068,
      )
  }
  const stones = new T.InstancedMesh(
    new T.DodecahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ map, flatShading: true }),
    rocks.length,
  )
  // Blended moss and mineral seams at a fixed world scale across boulders.
  stones.material.onBeforeCompile = (shader) => {
    shader.uniforms.rain = rain
    shader.vertexShader =
      'varying vec3 cliff;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ncliff=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 cliff; uniform float rain;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
 vec2 uv=vec2(cliff.x+cliff.z*.78,cliff.y-.14*cliff.x);
 float layer=texture2D(map,uv*.023).r;
 float strata=texture2D(map,uv*vec2(.075,.158)).r;
 float grit=texture2D(map,uv*.3).r;
 float moss=smoothstep(.91,1.04,layer*.48+strata*.52+.07*sin(uv.y*.81+uv.x*.3));
 diffuseColor.rgb*=clamp(mix(.32,1.6,6.*(grit*.18+layer*.46+strata*.36-.81)),.35,1.75);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.109,.163,.052)*grit,moss*.83);
 `,
      )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `
      #include <roughnessmap_fragment>
      float wet=rain*(1.-smoothstep(108.,128.,cliff.z))*(1.-smoothstep(70.,80.,cliff.y));
      diffuseColor.rgb*=1.-.27*wet;
      roughnessFactor=mix(roughnessFactor,.31,wet);`,
    )
  }
  rocks.forEach(([matrix, tint], i) => {
    stones.setMatrixAt(i, matrix)
    stones.setColorAt(i, tint)
  })
  stones.receiveShadow = true
  scene.add(stones)
  const water = new T.ShaderMaterial({
    uniforms: T.UniformsUtils.merge([
      T.UniformsLib.fog,
      {
        time: { value: 0 },
        night: { value: 0 },
        storm: { value: 0 },
        wake: { value: new T.Vector3() },
      },
    ]),
    fog: true,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `#include <fog_pars_vertex>
 varying vec3 pos;
 void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;vec4 mvPosition=viewMatrix*p; gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,
    fragmentShader: `#include <fog_pars_fragment>
 varying vec3 pos;uniform float time,night,storm;uniform vec3 wake;
 void main(){
 vec2 p=pos.xz; float t=time;
 float wave=sin(p.y*13.+cos(p.x*5.+t)+2.4*t)+.36*sin(p.x*19.+sin(p.y*9.-t)*3.)+.48*sin(p.y*23.+p.x*4.+t*5.);
 vec2 drift=vec2(p.x+.28*sin(p.y*2.+t),p.y+t*.63);
 vec3 eye=normalize(cameraPosition-pos);
 float shore=abs(p.x-31.-3.*sin(p.y*.08)-1.2*sin(p.y*.19));
 // Shear ripples downstream along the local curve of the channel.
 float bankSlope=.24*cos(.08*p.y)+.228*cos(.19*p.y);
 drift.x-=bankSlope*.22*sin(p.y*2.7+t);
 float edge=(p.x>40. && abs(p.y+39.)<6.)?length((p-vec2(49.,-39.))/vec2(6.,4.)):shore*.24;
 float radius=length(p-wake.xy);
 float circle=sin(radius*18.-t*7.)*exp(-1.3*radius)*wake.z;
 vec2 cell=p*2.1;
 float age=fract(time*1.67+fract(sin(dot(floor(cell),vec2(41.,71.)))*2737.));
 float rain=(1.-smoothstep(.01,.055,abs(length(fract(cell)-.5)-age*.44)))*(1.-age)*storm;
 vec3 normal=normalize(vec3(.088*sin(drift.x*9.+wave)+circle,.99,.081*wave+rain*.39+circle));
 // Small refracted gravel cells fade into the deeper channel.
 vec2 bed=p*5.3+normal.xz*.58;
 vec2 gravel=fract(bed+.17*sin(bed.yx*1.72))-.5;
 float pebble=1.-smoothstep(.25,.48,length(gravel*vec2(.92,1.22)));
 float shoal=smoothstep(.48,.96,edge)*(1.-smoothstep(.04,.22,fwidth(bed.y)));
 float caustic=abs(sin(8.7*drift.x+wave*.41)+sin(drift.y*5.14+sin(11.*p.x+t)));
 float fres=pow(max(0.,1.-abs(dot(eye,normal))),3.);
 vec3 reflection=reflect(-eye,normal);
 float tree=smoothstep(.16,.39,reflection.y+.064*sin(reflection.x*46.)+.12*cos(reflection.z*13.));
 float mist=exp(-7.*abs(reflection.y-.32));
 float windLine=sin(dot(drift,vec2(24.,3.))+wave*.71);
 float streak=smoothstep(.94,1.,windLine)*smoothstep(.42,.82,sin(drift.y*2.2-t+wave*.27));
 vec3 sky=mix(vec3(.026,.105,.105),vec3(.59,.84,1.),tree);
 vec3 c=mix(vec3(.012,.128,.158),vec3(.102,.52,.355),smoothstep(.19,1.1,edge));
 c+=shoal*(vec3(.12,.096,.061)*pebble+vec3(.092,.21,.17)*(1.-smoothstep(.01,.14,caustic)))*(1.-storm);
 // Dampen the mirrored sky in very shallow water so the bank remains visible.
 c=mix(c,sky,(.16+.66*fres)*(1.-.52*shoal));
 // Long intermittent filaments collect on either side of the current.
 float seam=shore+.12*sin(p.y*2.3+t)+.06*wave;
 float eddy=exp(-11.*abs(seam-3.42))*smoothstep(-.4,.64,sin(drift.y*3.2+wave*.34));
 float lace=exp(-15.*abs(seam-4.11))*smoothstep(-.36,.54,sin(3.8*drift.y+wave*.33));
 c+=vec3(.42,.65,.61)*lace;
 c+=vec3(.32,.57,.59)*eddy;
 c+=vec3(.49,.76,.86)*(.16*mist*fres+.21*streak*(1.-storm));
 float glint=pow(max(0.,dot(reflection,normalize(vec3(-.69,.78,.49)))),118.);
 float strand=sin(drift.x*17.+wave*.64)+cos(drift.y*11.+sin(drift.x*9.));
 float foam=smoothstep(.77,1.05,edge)*smoothstep(.17,.88,strand*.44+wave*.32);
 c+=vec3(.57,.88,.92)*(.29*foam+.19*rain+.58*abs(circle)+.12*smoothstep(1.83,2.,strand));
 c+=vec3(1.,.87,.59)*glint*1.9*(1.-storm);
 gl_FragColor=vec4(c*mix(vec3(1.),vec3(.19,.25,.43),night),clamp(.91-.39*edge+.4*fres+.33*foam,.48,1.));
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`,
  })
  const flow = new T.PlaneGeometry(11.6, 960, 1, 1920).rotateX(-Math.PI / 2)
  const v = flow.attributes.position
  let center
  function stream(z) {
    const next = Math.round(z / 80) * 80
    if (center !== undefined && Math.abs(z - center) < 176) return
    center = next
    for (let i = 0; i < v.count; i++) {
      const at = center - 480 + Math.floor(i / 2) * 0.5
      v.setXYZ(i, river(at) + (i % 2 ? 5.8 : -5.8), plateau(at) - 0.44, at)
    }
    v.needsUpdate = true
    flow.computeBoundingSphere()
  }
  scene.add(new T.Mesh(flow, water))
  const pool = new T.Mesh(new T.CircleGeometry(1, 64).rotateX(-Math.PI / 2), water)
  pool.position.set(49, -0.36, -39)
  pool.scale.set(6.8, 1, 4.5)
  scene.add(pool)
  return (t, n, player, shower = 0) => {
    wetClock.value = t
    rain.value = shower
    dusk.value = n
    update(player)
    stream(player?.z ?? 0)
    water.uniforms.time.value = t
    water.uniforms.night.value = n
    water.uniforms.storm.value = shower
    water.uniforms.wake.value.set(
      player?.x ?? 0,
      player?.z ?? 0,
      (player?.swim ?? 0) * (0.42 + 0.58 * (player?.gait ?? 0)),
    )
  }
}
