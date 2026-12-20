import { tau, edge } from './basin.js'
const clay = [0xd6a070, 0xeac18c, 0xdeb488, 0xedcfa2, 0xc99062, 0xe6b77b]
const accents = [0x96513b, 0x516d69, 0x895038, 0xaa673f, 0x625c63, 0x946443]
const wood = 0x603e2b,
  bone = 0xf7d6a0,
  shade = 0x283442
export const families = [
  'oven',
  'house',
  'tower',
  'low',
  'long',
  'twins',
  'steps',
  'court',
  'souk',
  'store',
  'terrace',
  'rock',
]
export function design(a, landing = false) {
  let seed = 2166136261
  for (const c of a.id) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0
  const fixed = [
    'twins',
    'crown',
    'tower',
    'long',
    'court',
    'steps',
    'store',
    'low',
    'tower',
    'souk',
    'terrace',
    'twins',
  ]
  const choice = seed % 10
  const family =
    fixed[a.kind] ??
    (landing || a.family === 18
      ? 'landing'
      : edge(a.x, a.z) > -85 && seed % 3 === 0
        ? 'rock'
        : a.h < 10
          ? ['oven', 'low', 'long', 'store'][seed % 4]
          : a.h > 23
            ? ['tower', 'steps', 'terrace', 'house'][seed % 4]
            : families[1 + choice])
  return {
    family,
    seed,
    stone: a.kind === 0 ? 0xffe7bd : clay[(seed >>> 5) % 6],
    trim:
      a.kind === 0
        ? 0x427979
        : a.kind === 1
          ? 0x993f2b
          : accents[(seed >>> 12) % 6],
    floors:
      family === 'oven'
        ? 1
        : family === 'house'
          ? 2
          : Math.max(1, Math.round(a.h / (4.75 + (seed % 7) * 0.28))),
    rise: 0.53 + ((seed >>> 9) % 9) * 0.045,
  }
}
function crown(k, a, { family: f, stone, trim, rise, seed }) {
  const { x, z, r, h, yaw = 0 } = a
  const { part, box, origin } = k
  origin(x, h, z, yaw)
  function drum(u, v, y, radius, height, color) {
    part('shell', color, u, y + height / 2, v, 2 * radius, height, 2 * radius)
  }
  function cap(u, v, y, w, d, up, color = stone) {
    part('shell', 0xb58055, u, y + 0.06, v, w * 2.05, 0.26, d * 2.05)
    part('shell', bone, u, y + 0.22, v, w * 2.02, 0.13, d * 2.02)
    part('earthen', color, u, y + 0.24, v, w * 2, up, d * 2)
  }
  const ochre = clay[(seed >>> 10) % 6]
  if (f === 'crown') {
    cap(0, 0, 0, 29, 29, 18.3, 0xe4b479)
    for (const [y, w] of [
      [1.18, 29.38],
      [2.12, 28.95],
      [3.05, 28.65],
    ])
      drum(0, 0, y, w, 0.29, y === 2.12 ? trim : bone)
  } else if (f === 'twins' || f === 'rock') {
    for (const s of [-1, 1]) {
      const w = r * (s === 1 ? 0.5 : 0.39),
        y = s === 1 ? 1.7 : 0.81
      drum(s * r * 0.405, 0, -0.12, w, y + 0.12, s === 1 ? stone : ochre)
      cap(s * r * 0.405, 0, y, w, w, w * rise, s === 1 ? ochre : stone)
    }
  } else if (f === 'steps' || f === 'tower' || f === 'terrace') {
    const n = f === 'steps' ? 2 : 1
    for (let i = 0; i < n; i++) {
      const w = r * (0.73 - 0.19 * i),
        y = i * 2.4
      drum(0, 0, y - 0.1, w, 2.5, stone)
      drum(0, 0, y + 1.96, w + 0.14, 0.26, trim)
    }
    const w = r * (n === 2 ? 0.52 : 0.69)
    cap(0, 0, n * 2.4, w, w, w * (f === 'tower' ? 1.12 : rise), ochre)
  } else if (f === 'court') {
    for (let i = 0; i < 5; i++) {
      const t = (i * tau) / 5,
        w = r * 0.286
      const u = Math.sin(t) * r * 0.61,
        v = Math.cos(t) * r * 0.61
      drum(u, v, -0.12, w, 1.47, stone)
      cap(u, v, 1.35, w, w, w * 0.8, i % 2 ? stone : ochre)
    }
    drum(0, 0, 0, r * 0.29, 0.045, wood)
  } else if (f !== 'landing') {
    const w = r * 0.925,
      d = f === 'long' ? r * 0.61 : w
    cap(
      0,
      0,
      0,
      w,
      d,
      w *
        (f === 'low'
          ? 0.34
          : f === 'oven'
            ? 0.88
            : f === 'store'
              ? 0.49
              : rise),
      seed % 5 ? ochre : 0xbd7451,
    )
  }
  if (f === 'terrace' || f === 'steps') {
    const n = f === 'terrace' ? 12 : 24
    for (let i = 0; i < n; i++) {
      origin(x, h, z, yaw + (i * 0.42) / (r * 0.83))
      const height = (i + 1) * 0.2
      box(
        i % 3 ? stone : bone,
        0,
        height / 2,
        0.826 * r,
        0.51,
        height,
        r * 0.22,
      )
    }
  }
  if (['court', 'long', 'terrace', 'steps', 'souk', 'tower'].includes(f)) {
    for (let i = 0; i < 24; i++) {
      if (f === 'souk' && i % 3 === 0) continue
      origin(x, h, z, yaw + (i * tau) / 24)
      box(stone, 0, 0.37, 0.951 * r, 0.254 * r, 0.78, 0.39)
      box(bone, 0, 0.79, 0.951 * r, 0.257 * r, 0.11, 0.45)
    }
  }
  origin(x, 0, z, yaw)
}
export function masonry(k, a, landing) {
  const spec = design(a, landing)
  const { family: f, stone, trim, floors, seed } = spec
  const { x, z, r, h, yaw = 0 } = a
  const { part, origin, box, post } = k
  origin(x, 0, z, yaw)
  part('batter', stone, 0, (h - 0.1) / 2, 0, 2 * r, h - 0.1, 2 * r)
  part('shell', 0xb27a52, 0, 0.44, 0, r * 2 + 0.24, 0.88, r * 2 + 0.24)
  part('shell', 0xdbaf7a, 0, 0.13, 0, r * 2 + 0.55, 0.26, r * 2 + 0.55)
  const count = f === 'crown' ? 24 : 8 + 2 * (seed % 3)
  for (let j = 0; j < floors; j++) {
    const top = (h * (j + 1)) / floors
    origin(x, 0, z, yaw)
    const diameter = 2 * r * (1 - (0.05 * top) / h)
    const last = j === floors - 1
    if (last || j % 2 === seed % 2) {
      part(
        'shell',
        last ? trim : 0xc88e63,
        0,
        top - 0.39,
        0,
        diameter + 0.48,
        0.4,
        diameter + 0.48,
      )
      part(
        'shell',
        bone,
        0,
        top - 0.11,
        0,
        diameter + 0.65,
        0.22,
        diameter + 0.65,
      )
    }
    for (let i = 0; i < count; i++) {
      if (
        (!j && !i) ||
        (f === 'store' && !j && i % 2) ||
        (f === 'crown' && i % 6 === 0 && top > 28 && top < 44)
      )
        continue
      origin(x, 0, z, yaw + (i * tau) / count)
      const y = (h * (j + 0.5)) / floors + 0.16
      const front = r * (1 - (0.05 * y) / h)
      const narrow = (seed + j) % 3 === 0 || f === 'store' || f === 'tower'
      const w = narrow ? 1.12 : 1.76,
        t = narrow ? 2.26 : 1.76
      const thickness = 0.55 + (seed % 4) * 0.055
      if (narrow) {
        part('lancet', bone, 0, y, front - 0.14, w, t, thickness)
        box(shade, 0, y - 0.09, front + 0.084, w * 0.78, t * 0.8, 0.13)
        box(wood, 0, y - 0.04, front + 0.18, 0.082, t * 0.82, 0.09)
      } else {
        part('reveal', bone, 0, y, front - 0.15, w, t, thickness)
        part(
          'post',
          shade,
          0,
          y,
          front + 0.11,
          w * 0.76,
          0.14,
          t * 0.76,
          0,
          Math.PI / 2,
        )
      }
      if ((i + j + seed) % 4 === 0) {
        box(wood, 0, y - t * 0.48, front + 0.19, w + 0.33, 0.13, 0.74)
        for (const s of [-1, 1])
          box(
            trim,
            s * (w * 0.5 + 0.22),
            y,
            front + 0.19,
            0.42,
            t * 0.86,
            0.16,
            s * 0.44,
          )
      }
      if (j && f !== 'crown' && i === (seed + j * 3) % count && r > 6) {
        const base = y - 1.63
        for (let b = -2; b <= 2; b++) {
          origin(x, 0, z, yaw + (i * tau) / count + (b * 1.05) / front)
          box(wood, 0, base, front + 0.51, 1.33, 0.18, 1.7)
          box(stone, 0, base + 0.43, front + 1.27, 1.33, 0.83, 0.24)
          box(bone, 0, base + 0.89, front + 1.27, 1.34, 0.11, 0.32)
          box(wood, 0, base - 0.51, front + 0.46, 0.15, 1.45, 0.17, 0, 0.85)
        }
      }
    }
  }
  if (f === 'terrace' || f === 'twins' || f === 'long') {
    // Small rear drum engaged in the full height of the main wall.
    origin(x, 0, z, yaw)
    const up = h * 0.78,
      w = r * 0.32
    for (const side of [-1, 1]) {
      const u = side * r * 0.53,
        v = -r * 0.48
      part('shell', stone, u, up * 0.5, v, 2 * w, up, 2 * w)
      part('shell', bone, u, up - 0.17, v, 2 * w + 0.24, 0.28, 2 * w + 0.24)
      part('earthen', stone, u, up - 0.04, v, w * 2, w * 0.85, w * 2)
    }
  }
  if (f === 'rock') {
    const angle = Math.atan2(x, z + 500)
    for (let i = -2; i <= 2; i++) {
      origin(x, 0, z, angle + i * 0.35)
      const up = h * (0.38 + 0.16 * Math.cos(i + seed))
      part('pebble', 0xbb8157, 0, up * 0.43, r * 0.7, r * 0.72, up, r * 0.67)
    }
  }
  crown(k, a, spec)
  if (a.family === 17 && !landing) {
    const v = -r * 0.27,
      up = r * 1.08
    post(0xb6764c, 0, h + up / 2, v, 0.82, up, 0.82)
    post(bone, 0, h + up - 0.21, v, 0.96, 0.19, 0.96)
  }
  if (!a.open) {
    box(wood, 0, 1.43, r, 2.68, 2.86, 0.35)
    for (const s of [-1, 1]) {
      box(stone, s * 1.52, 1.43, r + 0.17, 0.51, 2.86, 0.87)
      for (let i = 0; i < 3; i++)
        box(
          i === 1 ? wood : 0x845536,
          s * (0.23 + i * 0.43),
          1.45,
          r + 0.19,
          0.41,
          2.9,
          0.12,
        )
      for (const y of [0.52, 2.43])
        box(wood, s * 0.67, y, r + 0.31, 1.28, 0.14, 0.12)
    }
    part('arch', bone, 0, 2.81, r + 0.22, 3, 1.98, 6)
    part('post', wood, 0, 2.8, r + 0.09, 2.71, 0.17, 1.66, 0, Math.PI / 2)
    if (f === 'souk' || seed % 4 === 1) {
      for (let i = -3; i <= 3; i++)
        box(
          i % 2 ? trim : bone,
          i * 0.68,
          3.97,
          r + 0.84,
          0.68,
          0.11,
          2.35,
          0,
          0.18,
        )
      for (const s of [-1, 1])
        post(wood, 2.17 * s, 1.89, r + 1.79, 0.14, 3.78, 0.14)
    }
  }
  return spec
}
