import { sides, tone } from './sculpt.js'
import { robe } from './layers.js'
import { ink, pearl, gold, belt } from './tailor.js'

// The left lapel is the outer one. Overlap the tips below the obi rather
// than making a flat X on the chest. Also used for the inner shirt of robes.
export function crossover(t, c, trim = pearl, { extra = 0, wide = 26, to = 1033 } = {}) {
  for (const s of sides) {
    const z = extra + (s === 1 ? 7 : 0)
    const line = [[s * 69, 1436, 47 + z], [s * 83, 1389, 88 + z],
      [s * 69, 1330, 112 + z], [s * 32, 1255, 119 + z],
      [-s * 23, 1179, 112 + z], [-s * 87, to, 83 + z]]
    if (trim) t.tube(trim, line.map(([x, y, z]) => [x, y, z - 4, wide + 9, 9]), 1, 10, { square: 0.36 })
    t.tube(c, line.map(([x, y, z]) => [x, y, z + 3, wide, 8]), 1, 10, { square: 0.38 })
  }
}

export function sleeves({ arm, fore }, c, trim, { volume = 1, short = false, pattern } = {}) {
  const cone = [[1034, 91, 126, 0, -32], [1118, 90, 107, 0, -21], [1240, 82, 99, 0, -15],
    [1332, 79, 88], [1381, 71, 83], [1411, 38, 47]]
  arm.loft(c, cone, 22, { folds: 7, seam: 0.05 })
  if (short) {
    arm.loft(trim || tone(c, 0.71), [[1032, 94, 131, 0, -32], [1055, 94, 127, 0, -30]], 22)
    return
  }
  const drape = 79 * volume
  const r = 88 + 12 * volume
  fore.loft(c, [[765, r, 94 + drape, 0, -drape], [837, r, 92 + drape, 0, -drape],
    [978, 98, 131, 0, -39], [1081, 88, 119, 0, -27]], 24, { folds: 7, seam: 0.029 })
  fore.loft(trim || tone(c, 0.8), [[759, r + 3, 97 + drape, 0, -drape], [782, r + 6, 97 + drape, 0, -drape]], 24)
  if (pattern) fore.loop(pattern, [0, 794, -drape], r + 3, 97 + drape, 5, 'xz')
}

export function hakama(skirt, c = ink, length = 161, width = 249) {
  robe(skirt, c, { hem: length, radius: width, y: 1080, waist: 159, fold: 14, depth: 0.104,
    wave: 4, stripe: tone(c, 0.75), band: 10 })
  for (let j = -2; j <= 2; j++) {
    const a = j * 0.23
    const strip = []
    for (const y of [length + 14, 363, 527, 731, 847, 963, 1040]) {
      if (y < length) continue
      const f = (1080 - y) / (1080 - length)
      const r = 159 + (width - 159) * Math.sin(1.46 * f) ** 0.7
      strip.push([Math.sin(a) * r, y, 0.77 * r * Math.cos(a) - f * 19, 13 * (0.6 + f), 8])
    }
    skirt.tube(tone(c, 0.84), strip, 1, 7)
  }
}

export function obi(t, c, trim = gold, { y = 1050, h = 120, bow = false } = {}) {
  belt(t, c, null, y, h, 166, 131)
  if (trim) {
    belt(t, trim, null, y + 6, 19, 172, 137)
    t.ball(trim, [0, y + 6, 144], [17, 16, 14])
  }
  if (bow) for (const s of sides) {
    t.tube(c, [[s * 14, y, -144, 49, 37], [s * 88, y + 19, -168, 67, 38],
      [s * 151, y + 26, -152, 84, 30]], 1, 12, { square: 0.57 })
    t.tube(c, [[s * 13, y, -169, 39, 23], [s * 35, y - 103, -162, 52, 21],
      [s * 72, y - 205, -195, 59, 17]], 1, 10)
  }
}

export function sandals(foot, color = 0x5c4129, lace = ink) {
  foot.loft(color, [[0, 56, 125, 0, 49], [10, 64, 138, 0, 49], [26, 63, 138, 0, 48]], 22, { square: 0.62 })
  for (const s of sides)
    foot.tube(lace, [[s * 59, 21, 1], [s * 53, 63, 37], [s * 34, 83, 84],
      [0, 71, 124], [0, 38, 157]], 9, 9)
}

export function horn(h, c, s = 0, { x = 49, y = 84, z = 100, size = 1, curl = 0 } = {}) {
  const tail = [s * x, y, z]
  h.lock(c, [[...tail, 21 * size, 18 * size], [s * (x + 10 * size), y + 44 * size, z + 29 * size, 15 * size, 13 * size],
    [s * (x + 24 * size), y + 87 * size, z + (32 - curl) * size, 10 * size, 8 * size],
    [s * (x + 31 * size), y + 133 * size, z + (23 - curl * 2) * size]], undefined, 12)
}
