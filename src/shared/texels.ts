import { random, clamp } from './math.js'

const rnd = random(147)
const table = Float32Array.from({ length: 65536 }, () => rnd())
const fade = (x: number) => x * x * (3 - 2 * x)
const lerp = (a: number, b: number, x: number) => a + (b - a) * x
export function noise(x: number, y: number, period = 256) {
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
export function fbm(x: number, y: number) {
  return (
    noise(x, y) * 0.55 +
    noise(x * 2, y * 2) * 0.25 +
    noise(x * 4, y * 4) * 0.13 +
    noise(x * 8, y * 8) * 0.07
  )
}

// All surface signals are generated locally in linear space. The asymmetric
// tile profile puts a highlight on the lip and a shadow under the next course.
export const finishes = ['wood', 'tile', 'earth', 'rock', 'plaster', 'bark', 'sky'] as const
export type Finish = (typeof finishes)[number]

export function texels(kind: Finish) {
  // A separate stream for each material makes the pattern independent of
  // which world loads first and of how often we cross a gate.
  let seed = 1937
  for (const c of kind) seed = Math.imul(seed, 31) + c.charCodeAt(0)
  const grainSample = random(seed)
  const size = ['earth', 'wood', 'rock', 'tile'].includes(kind) ? 1024 : 512
  const data = new Uint8Array(size * size)
  for (let y = 0, i = 0; y < size; y++)
    for (let x = 0; x < size; x++, i++) {
      const u = x / size,
        v = y / size
      const n = (freq: number, aspect = 1) => noise(u * freq, v * freq * aspect, freq)
      const grain = grainSample() - 0.5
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
      data[i] = clamp(f * 255, 0, 255)
    }
  return data
}
