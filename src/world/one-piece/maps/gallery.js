import { cream, gold, iron, pi } from './kit.js'

import { gallery } from './steps.js'
const { axis, outer, start, steps, tread, rise, width, depth, end } = gallery
const top = start - steps * tread
import { paving as floor } from './enies/layout.js'
const level = floor + rise * steps
const marble = 0xfff9ec,
  slate = 0x6a8598,
  jade = 0x14775e
export function courtGallery(k, side) {
  const { box, post, part, beam, ball } = k
  const x = axis * side
  // Replace the solid ground floor with two wings and a load-bearing lintel.
  const left = axis - width / 2,
    right = axis + width / 2
  const edge=side===1?12.8:7
  box(marble,side*(edge+left)/2,6,-161,left-edge,12,31)
  box(marble, (side * (43 + right)) / 2, 6, -161, 43 - right, 12, 31)
  box(marble,side*27.9,20,-161,30.2,16,31)
  for (let j = 0; j <= 6; j++) {
    const z = -145.17 - 5.27 * j
    part('arch', marble, x, 7.86, z, width - 0.24, 6.95, 8)
    part('arch', gold, x, 7.86, z + 0.22, width - 0.43, 6.81, 1.65)
    for (const s of [-1, 1]) {
      const u = x + s * 3.14
      post(marble, u, 5.18, z, 0.46, 5.42, 0.46)
      for (const y of [2.8, 7.52, 7.86]) post(gold, u, y, z, 0.61, 0.142, 0.61)
      if (j === 6) continue
      box(jade, u, 5.6, z - 2.64, 0.26, 5.65, 4.74)
      for (const y of [3.27, 7.98]) box(gold, u - 0.14 * s, y, z - 2.64, 0.09, 0.067, 4.67)
      for (let n = -2; n <= 2; n++)
        box(0x258c66, u - s * 0.151, 5.6, z - 2.64 + 0.81 * n, 0.055, 4.34, 0.6)
      for (const angle of [-1, 1]) {
        const v = z - 2.64 + 1.68 * angle
        box(gold, u - s * 0.186, 5.61, v, 0.048, 3.84, 0.042)
        for (const y of [3.67, 7.57]) box(gold, u - s * 0.186, y, v, 0.059, 0.273, 0.273, 0, pi / 4)
      }
      for (const a of [-1, 1]) {
        box(iron, u - s * 0.71, 5.94, z - 2.64 + a * 0.19, 0.034, 0.83, 0.035)
        box(iron, u - s * 0.71 + s * 0.19 * a, 5.94, z - 2.64, 0.033, 0.83, 0.034)
      }
      box(iron, u - s * 0.4, 6.45, z - 2.64, 0.81, 0.11, 0.1)
      part('glass', 0xffcf73, u - s * 0.71, 5.94, z - 2.64, 0.42, 0.81, 0.42)
      part('cone', iron, u - s * 0.71, 6.38, z - 2.64, 0.59, 0.26, 0.59)
      post(iron, u - s * 0.71, 5.51, z - 2.64, 0.43, 0.09, 0.43)
    }
    if (j !== 6)
      for (const s of [-1, 1]) box(slate, x + s * 2.38, 2.553, z - 2.635, 0.28, 0.033, 5.266)
  }
  for (const z of [-144.91, -177.1]) {
    box(jade, x, 11.68, z, width + 0.02, 1.62, 0.44)
    for (const y of [10.97, 12.36]) box(gold, x, y, z, width + 0.2, 0.102, 0.63)
    part('disk', gold, x, 11.53, z, 1.24, 0.81, 1.24, 0, pi / 2)
    part('disk', iron, x, 11.53, z, 0.96, 0.87, 0.96, 0, pi / 2)
    box(cream, x, 11.53, z, 0.51, 0.51, 1, 0, 0, pi / 4)
  }
  const middle = (side * (axis + outer)) / 2,
    span = outer - axis + width
  box(slate, middle, level - 1.24, top - depth / 2, span, 2.38, depth)
  box(marble, middle, level - 0.12, top - depth / 2, span, 0.24, depth)
  // The northern flight has a short level span out to the gallery.
  const landing = end + steps * tread
  const length = top - depth - landing
  box(slate, x, level - 0.43, landing + length / 2, width, 0.8, length)
  box(marble, x, level - 0.08, landing + length / 2, width, 0.16, length)
  for (const [c, foot, dir] of [
    [axis, start, -1],
    [outer, start, -1],
    [axis, end, 1],
  ]) {
    const a = c * side,
      head = foot + dir * steps * tread
    for (let j = 0; j < steps; j++) {
      const y = floor + (j + 1) * rise,
        z = foot + dir * (j + 0.5) * tread
      box(j % 2 ? marble : 0xd5e0e4, a, y - 0.35, z, width, 0.7, tread + 0.004)
      box(slate, a, y - 0.094, z - dir * 0.25, width, 0.109, 0.04)
      for (const s of [-1, 1]) {
        box(j % 2 ? jade : slate, a + 2.48 * s, y + 0.006, z, 0.33, 0.017, tread - 0.02)
        box(gold, a + 2.18 * s, y + 0.006, z, 0.054, 0.017, tread)
      }
      if (j % 5 === 0)
        for (const s of [-1, 1]) post(iron, a + s * 3.02, y + 0.47, z, 0.109, 1.05, 0.109)
    }
    for (const s of [-1, 1]) {
      const u = a + s * 3.02
      beam(gold, [u, floor + 1.16, foot], [u, level + 1.15, head], 0.134)
      beam(slate, [u, floor - 0.39, foot], [u, level - 0.39, head], 0.612)
    }
  }
  for (let i = 0; i <= 6; i++) {
    const a = side * (axis - 1.75 + i * 5.91)
    post(marble, a, -8, top - 6, 1.89, 29.76, 1.89)
    for (const y of [1.6, 3.78, 5.35]) post(gold, a, y, top - 6, 2.26, 0.232, 2.26)
    if (i < 6) part('arch', marble, a + side * 2.955, 1.56, top - 6, 5.92, 6.96, 14)
  }
  // Enamel lanterns mark the two ends of the stair rail, outside the
  // collision-free 5.44 m passage. Both flights use the same elevation.
  for (const [foot, y] of [
    [landing, level],
    [end, floor],
  ]) {
    for (const s of [-1, 1]) {
      const a = x + s * 3.02
      box(marble, a, y + 0.62, foot, 0.4, 1.26, 0.4)
      box(jade, a, y + 0.65, foot, 0.415, 0.73, 0.414)
      for (const h of [0.22, 1.1, 1.28]) box(gold, a, y + h, foot, 0.469, 0.068, 0.469)
      post(iron, a, y + 1.37, foot, 0.5, 0.12, 0.5)
      part('glass', 0xffe3a3, a, y + 1.71, foot, 0.39, 0.62, 0.39)
      for (const dx of [-0.154, 0.154])
        for (const dz of [-0.154, 0.154]) box(iron, a + dx, y + 1.7, foot + dz, 0.032, 0.64, 0.032)
      part('cone', iron, a, y + 2.13, foot, 0.68, 0.31, 0.68)
      ball(gold, a, y + 2.32, foot, 0.158, 0.19, 0.158)
    }
  }
  function rail(x, z, dx, dz) {
    const n = Math.ceil(Math.hypot(dx, dz) / 1.33)
    for (let i = 0; i <= n; i++) {
      const u = x + (dx * i) / n,
        v = z + (dz * i) / n
      post(marble, u, level + 0.49, v, 0.179, 1.03, 0.179)
      if (i % 4 === 0) {
        box(marble, u, level + 0.57, v, 0.319, 1.134, 0.319)
        for (const h of [0.18, 0.93]) box(gold, u, level + h, v, 0.36, 0.057, 0.36)
        box(jade, u, level + 0.56, v, 0.329, 0.635, 0.33)
        ball(gold, u, level + 1.226, v, 0.273, 0.281, 0.273)
      }
    }
    for (const h of [0.27, 1.03])
      beam(h < 1 ? slate : iron, [x, level + h, z], [x + dx, level + h, z + dz], 0.127)
  }
  rail(x + (side * width) / 2, top - depth + 0.19, side * (span - width - 0.19), 0)
  for (const s of [-1, 1]) rail(x + s * 3.02, landing, 0, length + 0.19)
  rail(middle - (span - 2 * width) / 2, top - 0.17, span - 2 * width, 0)
  for (const s of [-1, 1]) rail(middle + s * (span / 2 - 0.19), top - 0.19, 0, -depth + 0.38)
  for (const s of [-1, 1])
    box(slate, middle, level + 0.016, top - depth * 0.5 + 3.4 * s, span - 0.9, 0.036, 0.21)
}
