import { highlands } from './highlands.js'
import * as T from 'three'
import { ground, path, plateau, river, span } from './route.js'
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
      float steep=1.-smoothstep(.23,.91,nLand.y);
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
        diffuseColor.rgb=mix(diffuseColor.rgb,rock,steep*.87);
      }
      `,
      )
  }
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
    const x = river(z) + (i % 2 ? 1 : -1) * (3.2 + rand() * 2.35)
    const s = 0.09 + rand() ** 4 * 0.39
    if (!span(z)) rock(x, ground(x, z) - 0.04, z, s, s * 0.5, s * 1.4, i % 4 ? 0x787568 : 0x595940)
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
    shader.vertexShader =
      'varying vec3 cliff;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ncliff=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 cliff;\n' +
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
      { time: { value: 0 }, night: { value: 0 } },
    ]),
    fog: true,
    side: T.DoubleSide,
    vertexShader: `#include <fog_pars_vertex>
 varying vec3 pos;
 void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;vec4 mvPosition=viewMatrix*p; gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,
    fragmentShader: `#include <fog_pars_fragment>
 varying vec3 pos;uniform float time,night;
 void main(){
 vec2 p=pos.xz; float t=time;
 float wave=sin(p.y*13.+cos(p.x*5.+t)+2.4*t)+.36*sin(p.x*19.+sin(p.y*9.-t)*3.)+.48*sin(p.y*23.+p.x*4.+t*5.);
 float fres=pow(1.-abs(normalize(cameraPosition-pos).y),3.);
 float shore=abs(p.x-31.-3.*sin(p.y*.08)-1.2*sin(p.y*.19));
 float edge=(p.x>40. && abs(p.y+39.)<6.)?length((p-vec2(49.,-39.))/vec2(6.,4.)):shore*.24;
 vec3 c=mix(vec3(.018,.18,.19),vec3(.14,.56,.48),clamp(edge*.85+wave*.08,0.,1.));
 c=mix(c,vec3(.68,.82,.94),fres*.82+smoothstep(1.49,1.85,wave)*.5);
 c+=smoothstep(.942,1.04,edge+wave*.026)*.24;
 gl_FragColor=vec4(c*mix(vec3(1.),vec3(.19,.25,.43),night),1.);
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
  return (t, n, player) => {
    update(player)
    stream(player?.z ?? 0)
    water.uniforms.time.value = t
    water.uniforms.night.value = n
  }
}
