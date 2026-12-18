import { piers } from './coast.js'
import { cream, gold, iron, green, pi } from './kit.js'

// Brass caps, rope windings, tide scales and diagonal knees read from the
// water. Leave the ends clear for jumping and climbing.
export function waterfront(k) {
  const { box, post, beam, ball, sign } = k
  const timber = 0x573b31,
    pine = 0x98603c
  for (const s of [-1, 1]) {
    const dye = s > 0 ? green : 0xae3932
    for (const [left, right, front, back] of piers) {
      const x = (s * (left + right)) / 2,
        z = (front + back) / 2,
        w = right - left,
        d = back - front
      const along = w > d
      box(timber, x, 2.31, z, w, 0.26, d)
      const count = Math.ceil((along ? w : d) / 0.32)
      const pitch = (along ? w : d) / count
      for (let j = 0; j < count; j++) {
        const p = (j + 0.5) * pitch
        const hue = [0xb07952, 0xcd9261, 0xb67c4e, 0xc58b5e, 0xb98559, 0xb27547, 0xc18d61][
          (j * 41 + j * j) % 7
        ]
        box(
          hue,
          along ? s * (left + p) : x,
          2.49,
          along ? z : front + p,
          along ? pitch - 0.012 : w,
          0.1,
          along ? d : pitch - 0.012,
        )
      }
      for (const side of [-1, 1]) {
        const a = x + side * s * (w / 2 - 0.18),
          b = z + side * (d / 2 - 0.18)
        box(timber, along ? x : a, 2.1, along ? b : z, along ? w : 0.37, 0.39, along ? 0.37 : d)
        box(dye, along ? x : a, 2.54, along ? b : z, along ? w : 0.31, 0.046, along ? 0.31 : d)
        box(
          cream,
          along ? x : a - side * s * 0.2,
          2.54,
          along ? b - side * 0.2 : z,
          along ? w : 0.044,
          0.044,
          along ? 0.044 : d,
        )
        const n = Math.ceil((along ? w : d) / 4)
        for (let j = 0; j < n; j++) {
          const t = (j + 0.5) / n
          const u = along ? s * (left + t * w) : a,
            v = along ? b : front + t * d
          post(timber, u, 1.01, v, 0.42, 3.45, 0.42)
          for (const y of [0.42, 1.73, 2.62]) post(iron, u, y, v, 0.478, 0.105, 0.478)
          post(gold, u, 2.742, v, 0.43, 0.06, 0.43)
          for (const q of [-1, 1])
            beam(
              pine,
              [u, 0.74, v],
              [u + (along ? q * 1.24 : 0), 2.13, v + (along ? 0 : q * 1.24)],
              0.2,
            )
        }
      }
    }
    for (const z of [52.23, 59.77]) {
      const x = s * 47.7
      post(timber, x, 1.46, z, 0.46, 4.32, 0.46)
      for (let j = 0; j < 7; j++) post(0xe5c288, x, 3.124 + j * 0.058, z, 0.534, 0.052, 0.534)
      post(iron, x, 3.59, z, 0.54, 0.14, 0.54)
      ball(gold, x, 3.71, z, 0.39, 0.31, 0.39)
      for (let j = 0; j < 10; j++)
        box(j % 2 ? cream : dye, x + s * 0.234, 0.49 + j * 0.153, z, 0.068, 0.141, 0.16)
    }
    // Oiled canvas over the landing, supported along the edges only.
    for (const z of [52.27, 59.73]) {
      for (const u of [34, 41]) {
        post(iron, s * u, 4.11, z, 0.16, 3.19, 0.16)
        post(gold, s * u, 2.94, z, 0.27, 0.78, 0.27)
        beam(iron, [s * u, 4.64, z], [s * (u + (u === 34 ? 1 : -1)), 5.62, z], 0.08)
        ball(gold, s * u, 5.85, z, 0.29, 0.39, 0.29)
      }
      box(iron, 37.5 * s, 5.6, z, 7.27, 0.15, 0.16)
    }
    for (let i = 0; i < 15; i++) {
      const x = s * (34 + i * 0.5)
      const hue = i % 2 ? cream : dye
      for (const q of [-1, 1]) {
        box(hue, x, 6.09, 56 + q * 1.95, 0.503, 0.086, 4.06, 0, q * 0.244)
        box(hue, x, 5.46, 56 + q * 3.91, 0.505, 0.3, 0.07)
        ball(hue, x, 5.31, 56 + q * 3.91, 0.5, 0.23, 0.08)
      }
    }
    for (const u of [33.9, 41.1]) {
      beam(iron, [s * u, 5.62, 52.3], [s * u, 5.62, 59.7], 0.12)
      for (const q of [-1, 1]) {
        const v = 56 + q * 2.6
        post(iron, s * u, 5.26, v, 0.055, 0.88, 0.055)
        k.part('glass', 0xffe397, s * u, 4.78, v, 0.33, 0.57, 0.33)
        for (const y of [4.49, 5.08]) post(gold, s * u, y, v, 0.42, 0.078, 0.42)
      }
    }
    for (const side of [-1, 1]) {
      sign(
        s === 1 ? 'SUNRISE  •  01' : 'SUNSET  •  02',
        s * 37.5,
        5.06,
        56 + side * 3.96,
        3.7,
        0.62,
        side < 0 ? pi : 0,
        '#133344',
        '#ffedba',
      )
    }
  }
}

// Window boxes, ironwork, shutter catches and rainwater goods follow each
// local frontage, including the upper storey above the covered walk.
export function upperBay(k, b, side) {
  const { box, post, ball, beam } = k
  const x = (side * b.w) / 2
  const z = ((b.i % 3) - 1) * b.d * 0.184
  const y = 4.25
  const rail = b.i % 2 ? 0x164956 : 0x443a45
  box(cream, x + side * 0.46, y, z, 1.04, 0.18, 2.7)
  for (const q of [-1, 1]) {
    const v = z + q * 1.22
    beam(rail, [x, 3.51, v], [x + side * 0.82, y, v], 0.081)
    box(rail, x + side * 0.51, y + 0.94, v, 0.95, 0.075, 0.062)
    post(rail, x + side * 0.94, y + 0.58, v, 0.09, 1, 0.09)
    ball(gold, x + side * 0.94, y + 1.08, v, 0.143, 0.143, 0.143)
  }
  box(rail, x + side * 0.94, y + 0.94, z, 0.078, 0.076, 2.52)
  for (let i = -5; i <= 5; i++)
    post(rail, x + side * 0.94, y + 0.52, z + i * 0.204, 0.036, 0.83, 0.036)
  if ((b.i + side) % 3 !== 0) {
    box(0xa45031, x + side * 0.89, y + 0.36, z, 0.385, 0.31, 1.8)
    box(0xdb8054, x + side * 0.89, y + 0.505, z, 0.45, 0.079, 1.86)
    for (let i = -4; i <= 4; i++) {
      const v = z + i * 0.198
      ball(i % 2 ? 0x477f31 : 0x78aa3b, x + side * 0.98, y + 0.58, v, 0.41, 0.31, 0.39)
      ball(
        [0xf9e9a0, 0xfe5a54, 0xffcc5b][b.i % 3],
        x + side * 1.14,
        y + 0.68 + 0.09 * Math.cos(i * 5),
        v,
        0.158,
        0.163,
        0.16,
      )
    }
  }
  const v = side * (b.d / 2 - 0.52)
  post(rail, x + side * 0.186, (b.h + 0.38) / 2, v, 0.121, b.h - 0.38, 0.121)
  for (let j = 1; j < b.h; j += 2.63) post(gold, x + side * 0.186, j, v, 0.177, 0.082, 0.177)
}
