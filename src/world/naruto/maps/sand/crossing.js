import * as T from 'three'
import { gap } from './basin.js'
import { kit } from './kit.js'

// Watch crossing. Build as one static kit so fasteners never disappear
// independently of their ropes. The tower posts are four metres apart.
export function crossing(scene) {
  const root = new T.Group()
  scene.add(root)
  const k = kit(root, 244)
  const z = 254,
    half = gap(z) - 1.05
  const n = Math.ceil((2 * half) / 0.33),
    step = (2 * half) / n
  const deck = (x) => 13.27 - 1.82 * (1 - (x / half) ** 2)
  const cord = (x, side, h) => [x, deck(x) + h, z + side * 1.06]
  for (let i = 0; i < n; i++) {
    const x = -half + i * step,
      b = x + step
    const y = deck(x + step / 2)
    k.box(
      i % 3 === 0 ? 0xab6744 : 0x885135,
      x + step / 2,
      y,
      z,
      step * 0.94,
      0.16,
      2.36,
      0,
      0,
      Math.atan2(deck(b) - deck(x), step),
    )
    for (const side of [-1, 1]) {
      for (const h of [-0.13, 1.12])
        k.beam(0x422619, cord(x, side, h), cord(b, side, h), 0.082)
      if (i % 4 === 0)
        k.beam(0x6a3f29, cord(x, side, -0.22), cord(x, side, 1.19), 0.078)
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * half
    for (const side of [-1, 1]) {
      k.post(0x533120, x, 13.68, z + side * 1.06, 0.21, 2.26, 0.21)
      for (let i = 0; i < 4; i++)
        k.post(
          0xdbb274,
          x,
          14.24 + 0.075 * i,
          z + side * 1.06,
          0.25,
          0.05,
          0.25,
        )
      k.beam(
        0x49281b,
        cord(x, side, 1.12),
        [x + sign * 7, 19, z + side * 2],
        0.09,
      )
    }
    // Hanging stitched pennants. Strips share their upper and lower edge.
    const at = x * 0.69
    for (const dx of [-0.55, 0.55])
      k.beam(
        0x523622,
        [at + dx, deck(at + dx) + 0.12, z + 1.06],
        [at + dx, deck(at) - 0.12, z + 1.13],
        0.054,
      )
    k.beam(
      0x462622,
      [at - 0.71, deck(at) - 0.12, z + 1.13],
      [at + 0.71, deck(at) - 0.12, z + 1.13],
      0.075,
    )
    for (let j = 0; j < 14; j++) {
      const t = j / 14
      k.box(
        j === 1 || j === 11 ? 0xf1b24a : 0x963724,
        at,
        deck(at) - 0.23 - 0.21 * j,
        z + 1.13 + 0.24 * t * t,
        1.13 - 0.2 * t,
        0.22,
        0.05,
        0,
        -0.16 * t,
      )
    }
  }
  k.finish()
}
