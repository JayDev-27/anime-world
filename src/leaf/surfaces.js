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

export function materials() {
  const result = {}
  for (const key of ['earth', 'wood', 'tile', 'plaster', 'rock']) {
    const map = surface(key)
    const mat = new T.MeshStandardMaterial({ map, roughness: 0.88, vertexColors: false })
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
  result.metal = new T.MeshStandardMaterial({ roughness: 0.48, metalness: 0.18 })
  result.window = new T.MeshStandardMaterial({ emissive: 0xffaa4f, emissiveIntensity: 0 })
  result.paper = new T.MeshStandardMaterial({ emissive: 0xb62505, emissiveIntensity: 0.62 })

  result.leaf = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
  result.leaf.onBeforeCompile = (s) => {
    s.uniforms.breeze = result.breeze
    s.vertexShader =
      'uniform float breeze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    transformed.x+=sin(breeze+instanceMatrix[3].x+position.y*3.)*.012*position.y;`,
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
