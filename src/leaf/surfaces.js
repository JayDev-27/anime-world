import * as T from 'three'
import { random, clamp } from './route.js'

const rnd = random(147)
const table = Float32Array.from({ length: 65536 }, () => rnd())
const fade = (x) => x * x * (3 - 2 * x)
const lerp = (a, b, x) => a + (b - a) * x
export function noise(x, y, period = 256) {
  const a = Math.floor(x),
    b = Math.floor(y),
    mask = period - 1
  const i = a & mask,
    j = (a + 1) & mask,
    k = (b & mask) * 256,
    l = ((b + 1) & mask) * 256
  const u = fade(x - a)
  return lerp(lerp(table[k + i], table[k + j], u), lerp(table[l + i], table[l + j], u), fade(y - b))
}
export function fbm(x, y) {
  return (
    noise(x, y) * 0.55 +
    noise(x * 2, y * 2) * 0.25 +
    noise(x * 4, y * 4) * 0.13 +
    noise(x * 8, y * 8) * 0.07
  )
}

// All surface signals are generated locally in linear space. The asymmetric
// tile profile puts a highlight on the lip and a shadow under the next course.
export function surface(kind) {
  const size = ['earth', 'wood', 'rock', 'tile'].includes(kind) ? 1024 : 512
  const data = new Uint8Array(size * size * 4)
  for (let y = 0, i = 0; y < size; y++)
    for (let x = 0; x < size; x++, i += 4) {
      const u = x / size,
        v = y / size
      const n = (freq, aspect = 1) => noise(u * freq, v * freq * aspect, freq)
      const grain = rnd() - 0.5
      const stain = n(4) * 0.45 + n(16) * 0.3 + n(64) * 0.25
      let f = 0.39 + stain * 0.65 + grain * 0.14 + 0.12 * n(128)
      if (kind === 'wood') {
        const grainX = u * 128 + noise(u * 4, v * 4, 4) * 3
        f = 0.22 + stain * 0.48 + noise(grainX, v * 8, 128) * 0.31 + grain * 0.14
        if (x % (size / 8) < size / 256) f *= 0.45
      } else if (kind === 'bark') {
        const u1 = u * 32 + 2 * n(4) + n(8) * 0.7 + 0.23 * n(16)
        const crease = noise(u1, v * 4, 32)
        f = 0.33 + stain * 0.51 + 0.25 * crease + 0.21 * noise(u1 * 4, v * 13, 128) + 0.12 * grain
        if (crease < 0.28) f *= 0.61 + crease
      } else if (kind === 'tile') {
        const a = (u * 16) % 1,
          b = (v * 8) % 1
        f = (0.55 + stain * 0.42 + grain * 0.12) * (0.83 + 0.18 * Math.sin(a * 6.28) + 0.1 * b)
        if (a < 0.065 || b < 0.09) f *= 0.4
        if (a > 0.86 || b > 0.93) f *= 1.32
        f *= 0.8 + 0.35 * noise(Math.floor(u * 16), Math.floor(v * 8))
      } else if (kind === 'rock') {
        f = 0.33 + 0.52 * stain + 0.27 * n(32, 2) + 0.19 * grain
        f *= 0.7 + 0.49 * noise(u * 64 + n(8) * 3, v * 16, 64)
      } else if (kind === 'earth') {
        f = 0.28 + 0.43 * stain + n(128) * 0.29 + n(256) * 0.15 + grain * 0.24
        if (n(256) > 0.82) f *= 0.65
      } else if (kind === 'sky') {
        f = n(8) * 0.5 + n(16) * 0.25 + n(32) * 0.14 + n(64) * 0.075 + n(128) * 0.035
      }
      data[i] = data[i + 1] = data[i + 2] = clamp(f * 255, 0, 255)
      data[i + 3] = 255
    }
  const texture = new T.DataTexture(data, size, size)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 16
  texture.needsUpdate = true
  return texture
}

// Half-width of a leaf blade along its length: broad near the base, a
// drawn-out tip and small teeth along the margin.
const bladeShape = `float bladeOutline(float v){
  v=clamp(v,0.,1.);
  float w=pow(max(sin(3.14159*pow(v,.82)),0.),.7)*(1.-.2*v*v);
  return w*(1.-.045*pow(abs(sin(v*44.)),2.)*smoothstep(.12,.3,v));
}
`
export function materials() {
  const result = {}
  for (const key of ['earth', 'wood', 'tile', 'plaster', 'rock']) {
    const map = surface(key)
    const mat = new T.MeshStandardMaterial({
      map,
      roughness: 0.88,
      vertexColors: false,
    })
    const repeat = { wood: 3, tile: 4, plaster: 5, rock: 10, earth: 10 }[key]
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        #ifdef USE_INSTANCING
          vec3 dim=vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vec3 N=abs(normal);
          vMapUv=uv*vec2(N.x>.9?dim.z:dim.x,N.y>.9?dim.z:dim.y)/${repeat}.0;
        #endif`,
      )
    }
    mat.customProgramCacheKey = () => key
    result[key] = mat
  }
  result.earth.onBeforeCompile = groundFinish(result.earth.onBeforeCompile)
  result.plaster.onBeforeCompile = extend(result.plaster.onBeforeCompile)
  result.wood.onBeforeCompile = extend(result.wood.onBeforeCompile)
  function extend(previous) {
    return (shader) => {
      previous(shader)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float soot=texture2D(map, vMapUv*vec2(4.,.7)).r;
        diffuseColor.rgb*=.64+.52*soot;
      `,
      )
    }
  }
  result.plain = new T.MeshLambertMaterial()
  result.metal = new T.MeshStandardMaterial({
    roughness: 0.48,
    metalness: 0.18,
  })
  result.window = new T.MeshStandardMaterial({
    emissive: 0xffaa4f,
    emissiveIntensity: 0,
  })
  result.paper = new T.MeshStandardMaterial({
    emissive: 0xb62505,
    emissiveIntensity: 0.62,
  })

  // Tree bark: plates split by vertical fissures that wander with height,
  // moss on the shaded north and upward faces and a darker, damp root.
  result.trunk = new T.MeshStandardMaterial({ map: surface('bark'), roughness: 0.97 })
  result.trunk.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 barkWorld;\nvarying vec3 barkNormal;\nvarying vec2 barkLocal;\n' +
      s.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
    mat4 barkMatrix=modelMatrix;
    #ifdef USE_INSTANCING
      barkMatrix=modelMatrix*instanceMatrix;
    #endif
    barkWorld=(barkMatrix*vec4(transformed,1.)).xyz;
    barkNormal=normalize(mat3(barkMatrix)*objectNormal);
    barkLocal=vec2(atan(position.z,position.x+1e-4),position.y);`,
      )
    s.fragmentShader =
      'varying vec3 barkWorld;\nvarying vec3 barkNormal;\nvarying vec2 barkLocal;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `vec2 barkUv=vec2(barkLocal.x*.16,barkWorld.y*.21);
    float grain=texture2D(map,barkUv).r;
    float wander=texture2D(map,vec2(barkLocal.x*.05,barkWorld.y*.04)).r;
    // Long furrows of uneven width, broken across into bark plates.
    float around=barkLocal.x*1.75+wander*2.2+barkWorld.y*.08;
    float column=floor(around);
    float split=abs(fract(around)-.5)*2.;
    float width=.12+.18*fract(sin(column*91.7)*437.5);
    float furrow=smoothstep(1.-width,1.,split);
    float band=fract(barkWorld.y*(1.1+.5*fract(column*.37))+column*.61+wander);
    float crack=(1.-smoothstep(.0,.06,band))*(1.-furrow);
    float plate=texture2D(map,barkUv*vec2(3.,2.)+wander).r;
    diffuseColor.rgb*=(.66+.62*grain)*(1.-.68*furrow)*(1.-.45*crack)*(.86+.3*plate)*(1.+.18*(1.-split));
    vec3 bn=normalize(barkNormal);
    float moss=smoothstep(.3,.9,max(-bn.z,0.)*.7+max(bn.y,0.)*.7+(.2-barkLocal.y)*.6)*smoothstep(.3,.65,plate+furrow*.3);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.31,.11)*(.7+.5*grain),moss*.6);
    diffuseColor.rgb*=.78+.22*smoothstep(-.5,-.25,barkLocal.y);`,
      )
  }
  result.trunk.customProgramCacheKey = () => 'trunk'
  result.leaf = new T.MeshLambertMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    alphaToCoverage: true,
  })
  // Shadows use the same blade outline as the visible leaf.
  result.leafDepth = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
  })
  result.leafDepth.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec3 blade;\nvarying vec3 vBlade;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBlade=blade;')
    s.fragmentShader =
      'varying vec3 vBlade;\n' +
      bladeShape +
      s.fragmentShader.replace(
        'void main() {',
        'void main() {\n  if(vBlade.z>.5&&bladeOutline(vBlade.y)<abs(vBlade.x)) discard;',
      )
  }
  result.sunDir = { value: new T.Vector3(-0.6, 0.6, 0.5).normalize() }
  // Layered sway and leaf flutter, a colour shift per plant, darker inner
  // foliage and sunlight scattered through leaves seen against the sun.
  result.leaf.onBeforeCompile = (s) => {
    s.uniforms.breeze = result.breeze
    s.uniforms.sunDir = result.sunDir
    s.vertexShader =
      'uniform float breeze;\nattribute vec3 blade;\nvarying vec3 vBlade;\nvarying vec3 leafWorld;\nvarying vec3 leafTint;\nvarying float leafDepth;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    vBlade=blade;
    vec3 root=vec3(0.);
    #ifdef USE_INSTANCING
      root=instanceMatrix[3].xyz;
    #endif
    float phase=root.x*.37+root.z*.23;
    float gust=.65+.35*sin(breeze*.31+phase*.2);
    float tip=max(position.y,0.);
    transformed.x+=(sin(breeze*1.1+phase+position.y*3.)*.014+sin(breeze*2.7+phase*1.7)*.005)*tip*gust;
    transformed.z+=cos(breeze*.83+phase*1.3+position.y*2.)*.009*tip*gust;
    float flutter=sin(breeze*7.3+dot(position,vec3(41.,23.,37.)));
    transformed+=normal*flutter*.0045*tip;
    float h=fract(sin(dot(root.xz,vec2(12.9898,78.233)))*43758.5453);
    leafTint=mix(vec3(1.07,1.02,.84),vec3(.9,1.02,1.07),h);
    leafDepth=smoothstep(.05,.62,length(position.xz)*.9+position.y*.38);`,
      )
    s.vertexShader = s.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
    vec4 leafPoint=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      leafPoint=instanceMatrix*leafPoint;
    #endif
    leafWorld=(modelMatrix*leafPoint).xyz;`,
    )
    s.fragmentShader =
      'uniform vec3 sunDir;\nvarying vec3 vBlade;\nvarying vec3 leafWorld;\nvarying vec3 leafTint;\nvarying float leafDepth;\n' +
      bladeShape +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
    diffuseColor.rgb*=leafTint*(.72+.28*leafDepth);
    if(vBlade.z>.5){
      // Ovate toothed outline with an antialiased edge, a pale midrib,
      // paired side veins, a lighter tip and a darker margin.
      float lv=clamp(vBlade.y,0.,1.),lu=abs(vBlade.x);
      float shape=bladeOutline(lv);
      float aa=max(fwidth(lu),1e-3);
      float cover=clamp((shape-lu)/aa+.5,0.,1.);
      if(cover<.03) discard;
      diffuseColor.a=cover;
      float mid=1.-smoothstep(.0,.045+aa,lu);
      float rib=abs(fract((lv-lu*.6)*6.5+.25)-.5);
      float vein=(1.-smoothstep(.015,.05+aa,rib))*smoothstep(.06,.16,lu)*(1.-smoothstep(shape*.7,shape*.95,lu));
      float rim=smoothstep(shape-.16,shape,lu);
      diffuseColor.rgb*=.84+.24*lv;
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.3,1.28,.8)+.015,mid*.72+vein*.3);
      diffuseColor.rgb*=1.-.18*rim;
    } else if(vBlade.z<-.5){
      // Inner lobes read as leaves deep in shade: a dappled field of small
      // blades in world space, darker in the gaps between them.
      vec3 cellP=leafWorld*7.;
      vec3 cell=floor(cellP);
      float pick=fract(sin(dot(cell,vec3(12.99,78.23,37.72)))*43758.55);
      vec3 f=fract(cellP)-.5-(fract(pick*vec3(7.13,3.71,5.37))-.5)*.5;
      float ang=pick*6.283;
      vec2 r=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*(f.xz+f.y*.4);
      float blade=1.-smoothstep(.12,.36,length(r*vec2(1.,2.1)));
      diffuseColor.rgb*=.42+.5*blade+.22*pick;
    }`,
        )
        .replace(
          '#include <opaque_fragment>',
          `vec3 toLeaf=normalize(leafWorld-cameraPosition);
    float through=pow(max(dot(toLeaf,sunDir),0.),5.);
    float rimLight=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    outgoingLight+=diffuseColor.rgb*vec3(1.,.92,.62)*(through*.85*(.4+.6*leafDepth)+rimLight*.1);
    #include <opaque_fragment>`,
        )
  }
  result.breeze = { value: 0 }
  return result
}

// Preserve grain on grazing surfaces. Mix macro wear with smaller aggregate
// in world units so adjacent street sections agree at their boundaries.
export function groundFinish(previous) {
  return (shader) => {
    previous?.(shader)
    shader.vertexShader =
      'varying vec2 terrainXZ;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec4 surfacePoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        surfacePoint=instanceMatrix*surfacePoint;
      #endif
      terrainXZ=(modelMatrix*surfacePoint).xz;
      #include <project_vertex>
    `,
      )
    shader.fragmentShader =
      'varying vec2 terrainXZ;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec2 fine=mat2(.774,.633,-.633,.774)*terrainXZ;
      float grains=texture2D(map,fine*.61).r;
      float wear=texture2D(map,terrainXZ*.058).r;
      diffuseColor.rgb*=clamp(.26+grains*.81+wear*.41,.56,1.36);
      diffuseColor.rgb*=mix(vec3(.97,.95,.86),vec3(1.09,1.04,1.),smoothstep(.45,.83,wear));
    `,
      )
  }
}
