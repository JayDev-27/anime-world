// Successive galleries sit outside the north wall. Their timbers continue
// back into the rock, and stop clear of the walkable summit and reliefs.
import { random } from './route.js'
import { roofSeam } from './architecture.js'

export function terraces({ box, part, beam, drum }) {
  const rng = random(8391)
  const wood = 0x714130,
    edge = 0x442927,
    red = 0xab432b
  function gallery(x, y, z, w, stories, tint) {
    box(wood, x, y - 0.58, z - 5, w + 2, 1.12, 22, 'wood')
    box(edge, x, y - 0.27, z + 6, w + 2.4, 0.35, 0.33)
    // A stepped outcrop meets each timber platform from below. Split the
    // perimeter into overlapping strata so the cliff still reads in profile.
    for (let j = -2; j <= 2; j++) {
      const H = y - 3.4 - 1.45 * Math.abs(j) + Math.cos(x + j) * 2.2
      const X = x + j * w * 0.27
      const Z = z - 12 + 1.85 * Math.cos(j + x)
      for (let k = 0; k < 3; k++) {
        const level = H * (0.33 + k * 0.29)
        part(
          'rock',
          'rock',
          [0xb78559, 0xd0986b, 0xc9976e][k],
          X,
          level * 0.5 - 1,
          Z,
          12 + (2 - k) * 3,
          level + 6,
          35 - 3 * k,
          0.12 * Math.cos(j),
        )
      }
    }
    for (let h = 8; h < y - 2; h += 7.25) {
      box(edge, x, h, z + 4, w + 0.75, 0.42, 0.54, 'wood')
      for (const side of [-1, 1])
        beam(wood, [x + side * w * 0.48, h, z + 4.1], [x, h + 7.25, z + 4.1], 0.35, 'wood')
    }
    const bays = Math.ceil(w / 3.6)
    for (let i = 0; i <= bays; i++) {
      const X = x + (i / bays - 0.5) * w
      box(wood, X, y * 0.5, z + 4, 0.51, y, 0.51, 'wood')
      beam(wood, [X, y - 1, z + 5], [X, y - 15, z - 11], 0.59, 'wood')
      if (i < bays) beam(edge, [X, y - 8, z + 4], [X + w / bays, y - 1, z + 4], 0.33, 'wood')
      box(red, X, y + 0.8, z + 5.35, 0.22, 1.71, 0.22)
    }
    for (const dy of [0.59, 1.43]) box(red, x, y + dy, z + 5.36, w + 0.65, 0.19, 0.25)
    for (let j = 0; j < stories; j++) {
      const Y = y + j * 5.42,
        W = w * (1 - j * 0.13),
        D = 8 - j * 0.68
      box(0xeec788, x, Y + 2.45, z, W, 4.9, D, 'plaster')
      for (let k = -Math.floor(W / 4); k <= Math.floor(W / 4); k++) {
        box(0x393e40, x + k * 1.81, Y + 2.53, z + D / 2, 1.44, 2.4, 0.1, 'window')
        box(wood, x + k * 1.81, Y + 2.53, z + D / 2 + 0.08, 0.11, 2.6, 0.1, 'wood')
      }
      for (const side of [-1, 1]) {
        box(red, x + side * W * 0.5, Y + 2.49, z + D / 2, 0.52, 5, 0.6, 'wood')
        for (const s of [-1, 1])
          roofSeam(beam, edge, x, Y + 5, z, side * (W / 2 + 1.58), s * (D / 2 + 1.64), 2.51, 0.18)
      }
      box(edge, x, Y + 4.74, z, W + 3.1, 0.49, D + 3.23, 'wood')
      part('hip', 'tile', tint, x, Y + 5, z, W + 3.16, 2.51, D + 3.28)
      box(tint, x, Y + 7.52, z, W * 0.62 + 2.4, 0.32, D * 0.6 + 2.3, 'tile')
    }
    if (stories > 1) {
      const Y = y + stories * 5.42 + 1.9
      drum(edge, x, Y + 1.4, z, 0.13, 3.4)
      for (let j = 0; j < 4; j++) drum(0xca9451, x, Y + j * 0.52, z, 0.69 - j * 0.12, 0.22, 'metal')
    }
  }
  for (const side of [-1, 1]) {
    const offset = side < 0 ? 0 : 5
    let previous
    for (const [i, d] of [65, 87, 111, 138, 166, 191, 215, 243, 269].entries()) {
      const x = side * d
      const y = [17, 25, 38, 49, 30, 22, 39, 29, 17][i] + offset
      const z = -120 + Math.max(0, d - 145) * 0.078
      if (previous) {
        const [X, Y, Z] = previous
        const steps = Math.ceil(Math.abs(Y - y) / 0.33)
        for (let j = 0; j <= steps; j++) {
          const t = j / steps,
            U = X + (x - X) * t,
            V = Y + (y - Y) * t,
            W = Z + (z - Z) * t + 6.9
          box(wood, U, V - 0.24, W, Math.abs(X - x) / steps + 0.08, 0.51, 2.8, 'wood')
          if (j % 4 === 0) box(red, U, V + 0.57, W + 1.21, 0.18, 1.3, 0.18, 'wood')
        }
        for (const h of [0.55, 1.18])
          beam(red, [X, Y + h, Z + 8.11], [x, y + h, z + 8.11], 0.19, 'wood')
      }
      previous = [x, y, z]
      gallery(
        x,
        y,
        z,
        13 + rng() * 7,
        i % 4 === 2 ? 3 : 1 + (i % 2),
        [0x52777a, 0x94412c, 0x3e5261, 0x6a5645][(i + offset) % 4],
      )
      for (let j = 0; j < 4; j++) {
        const s = 3.5 + rng() * 3
        part(
          'far',
          'leaf',
          j % 2 ? 0x4c713b : 0x6d8b45,
          x + side * (7 + rng() * 4),
          y - 1.34 + rng() * 1.34,
          z + rng() * 3,
          s,
          s * 0.72,
          s,
          rng() * 6,
        )
      }
    }
  }
}
