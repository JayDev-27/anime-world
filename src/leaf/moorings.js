import { berths, naka } from './waterline.js'
import { random } from './route.js'

export function moorings({ box, part, beam, drum }) {
  const rng = random(462)
  for (const { side, z, covered } of berths) {
    const x = 100 + side * 2.8
    const plank = 0x935c34,
      dark = 0x462d21
    // Slightly raised ends, tapering gunwales and staggered floor boards.
    const width = (t) => 0.81 - 0.57 * (t / 2.42) ** 4
    const sheer = (t) => 0.27 + 0.27 * (t / 2.42) ** 4
    for (let j = -12; j <= 12; j++) {
      const t = j * 0.19
      const w = width(t)
      box(
        j % 2 ? plank : 0xa66c40,
        x,
        naka + 0.085 + sheer(t) - 0.27,
        z + t,
        w * 2,
        0.145,
        0.194,
        'wood',
      )
      for (const s of [-1, 1]) {
        const a = t - 0.095,
          c = t + 0.095
        const dx = s * (width(c) - width(a))
        box(
          dark,
          x + s * w,
          naka + sheer(t) - 0.2,
          z + t,
          0.088,
          0.48,
          Math.hypot(0.19, dx) + 0.018,
          'wood',
          Math.atan2(dx, 0.19),
        )
        beam(
          0xbc8d5a,
          [x + s * width(a), naka + sheer(a) + 0.049, z + a],
          [x + s * width(c), naka + sheer(c) + 0.049, z + c],
          0.082,
          'wood',
        )
      }
      box(j % 3 ? 0x925f3f : 0x795037, 100 + side * 4.97, 0.19, z + t, 2.48, 0.14, 0.182, 'wood')
    }
    for (const s of [-1, 1]) {
      box(plank, x, 0.15, z + s * 2.37, 0.59, 0.48, 0.09, 'wood')
      for (const k of [-1, 1]) {
        drum(dark, 100 + side * (5 + k * 1.11), -0.44, z + s * 2.23, 0.112, 2.08, 'wood')
        for (let i = 0; i < 3; i++)
          drum(0xb19168, 100 + side * (5 + k * 1.11), 0.43 + i * 0.046, z + s * 2.23, 0.126, 0.039)
      }
      beam(0x87654a, [x, 0.36, z + s * 2.3], [100 + side * 3.89, 0.51, z + s * 2.23], 0.045, 'wood')
      box(plank, x, 0.12, z + s * 1.43, 1.46, 0.09, 0.33, 'wood')
      // Weathered retaining wall and stone coping behind the pier.
      for (let i = -3; i <= 3; i++) {
        const Z = z + i * 0.68
        const tint = [0x868483, 0x827a6e, 0x706e6b][Math.floor(rng() * 3)]
        box(tint, 100 + side * 5.95, 0.43 + s * 0.18, Z + s * 0.14, 0.57, 0.35, 0.67, 'rock')
        if (s === 1) box(0x999289, 100 + side * 5.95, 0.84, Z, 0.67, 0.122, 0.68, 'rock')
      }
    }
    if (covered) {
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          beam(
            dark,
            [x + s * 0.72, 0, z + t * 1.02],
            [x + s * 0.72, 1.24, z + t * 1.02],
            0.068,
            'wood',
          )
      const roof = (a) => [x + 0.84 * Math.sin(a), 1.1 + 0.59 * Math.cos(a)]
      for (let j = -12; j < 12; j++) {
        const a = roof((j * Math.PI) / 24),
          c = roof(((j + 1) * Math.PI) / 24)
        box(
          j % 4 ? 0xceab76 : 0xb59265,
          (a[0] + c[0]) / 2,
          (a[1] + c[1]) / 2,
          z,
          Math.hypot(c[0] - a[0], c[1] - a[1]) + 0.008,
          0.042,
          2.51,
          'wood',
          0,
          0,
          Math.atan2(c[1] - a[1], c[0] - a[0]),
        )
        for (const t of [-1.22, 0, 1.22]) beam(dark, [...a, z + t], [...c, z + t], 0.062, 'wood')
      }
      for (const s of [-1, 1]) box(0x273d51, x + s * 0.835, 1.04, z, 0.044, 0.184, 2.53, 'plaster')
      part('ball', 'paper', 0xffba66, x, 1.28, z + 1.27, 0.27, 0.37, 0.27)
      drum(dark, x, 1.51, z + 1.27, 0.069, 0.15)
    } else {
      for (const t of [-0.74, 0, 0.74]) {
        box(plank, x, 0.093, z + t, 1.2, 0.24, 0.57, 'wood')
        for (const s of [-1, 1]) box(dark, x, 0.24, z + t + s * 0.272, 1.21, 0.15, 0.044, 'wood')
        for (let j = 0; j < 19; j++)
          part(
            'ball',
            'plain',
            j % 3 ? 0xe78927 : 0xa3ab47,
            x + (rng() - 0.5) * 1.06,
            0.26 + rng() * 0.06,
            z + t + (rng() - 0.5) * 0.39,
            0.133,
            0.125,
            0.136,
          )
      }
    }
    for (const t of [-0.86, 0.03, 0.96]) {
      const X = 100 + side * 5.19
      box(0xad8357, X, 0.61, z + t, 0.73, 0.69, 0.76, 'wood')
      for (const k of [-1, 1]) box(0x5e4432, X + k * 0.27, 0.61, z + t, 0.067, 0.72, 0.79, 'wood')
      beam(
        dark,
        [X - side * 0.37, 0.3, z + t - 0.34],
        [X - side * 0.37, 0.91, z + t + 0.34],
        0.07,
        'wood',
      )
    }
  }
}
