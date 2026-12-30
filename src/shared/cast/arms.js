import { sides, tone } from './sculpt.js'
import { ink, steel, gold, pearl } from './tailor.js'
import { gem } from './accessories.js'

// Carry long equipment beside the hip when standing. On the run, turn the
// shaft to clear the shoulder and keep the tip forward of the hands.
export function carry(side = -1, angle = 0.1, curlWrist = true) {
  return ({ limbs }, { stride, breath, air }) => {
    const limb = limbs.find((l) => l.s === side)
    limb.arm.rotation.set(0.083 + 0.19 * stride, 0, side * (0.23 + 0.09 * stride))
    limb.elbow.rotation.set(-0.44 - 0.54 * stride - 0.23 * air, 0, 0)
    limb.held.rotation.set(0.4 + angle + 0.94 * stride + 0.012 * breath, 0, -side * 0.25)
    limb.hand.rotation.x = curlWrist ? 0.11 + 0.27 * stride : 0
  }
}

export function staff(hand, c, { cap = gold, rod = 17, length = 837, base = -699 } = {}) {
  hand.loft(c, [[base, rod - 3], [base + 67, rod], [length - 30, rod], [length, rod + 3]], 12)
  hand.loft(cap, [[base - 15, 4], [base + 9, rod + 4], [base + 72, rod + 3]], 12)
  for (const y of [base + 74, length - 30, length]) hand.loft(cap, [[y - 6, rod + 4], [y + 9, rod + 4]], 14)
  for (let j = 0; j < 9; j++)
    hand.loft(tone(c, j % 2 ? 0.62 : 0.75), [[-154 + j * 23, rod + 3], [-134 + j * 23, rod + 2]], 12)
}

export function sword(t, { s = 1, c = ink, metal = gold, grip = 0x67463a, blade = 0x98bdcf,
  y = 1002, h = 776, x = 193, z = 11, lean = 0.67, draw = false, empty = false, guard = 140, gripLength = 238,
} = {}) {
  const at = (u, dx = 0, dz = 0, ...r) => [s * (x + dx - 0.058 * u), y + u * Math.cos(lean) - dz * Math.sin(lean),
    z + u * Math.sin(lean) + dz * Math.cos(lean), ...r]
  const along = (c, points, shape = 0.62) => t.tube(c, points, 1, 10, { axis: [1, 0, 0], square: shape })
  if (!draw) {
    along(c, [at(-h, 0, 0, 14, 18), at(-h + 58, 0, 0, 19, 30), at(-20, 0, 0, 23, 39), at(0, 0, 0, 22, 41)])
    along(metal, [at(-h - 15, 0, 0, 4, 9), at(-h + 31, 0, 0, 22, 32)])
    for (const u of [-186, -89, -31])
      along(metal, [at(u - 7, 0, 0, 24, 41), at(u + 8, 0, 0, 24, 41)])
  } else {
    along(blade, [at(-h, 0, 0, 1, 1), at(-h + 150, 0, 0, 10, 32), at(0, 0, 0, 12, 44)], 1.8)
    t.tube(pearl, [at(-h), at(-h + 150, 0, 32), at(0, 0, 44)], 3)
  }
  if (empty) return
  const segment = gripLength / 238
  along(grip, [at(0, 0, 0, 19, 21), at(gripLength, 0, 0, 18, 19)])
  for (let j = 0; j < 8; j++)
    along(tone(grip, 1.48), [at(segment * (37 + j * 23), 0, 0, 21, 22), at(segment * (48 + j * 23), 0, 0, 21, 22)])
  for (const sign of sides) t.tube(metal, [at(14, 0, 0, 33, 23), at(10, 0, sign * guard * 0.67, 19, 14),
    at(-12, 0, sign * guard, 14, 15)], 1, 9)
  t.ball(metal, at(gripLength + 7), [25, 31, 27])
  t.ball(metal, at(14), [29, 38, 32])
}

export function axe(t, { head = 0x333543, edge = steel, haft = 0x633623, binding = 0x493026, big = 1, flip = 1 } = {}) {
  // The axe rests diagonally along the back. Two planes of bevel on each blade
  // pick up different facets of the key and rim lighting.
  const at = (v, x = 0, z = 0, ...r) =>
    [flip * (v * 0.57 + x * 0.82), 988 + v * 0.82 - x * 0.57, -177 + z, ...r]
  t.tube(haft, [at(-655), at(601)], 22, 12)
  for (let j = 0; j < 14; j++)
    t.tube(j === 0 ? steel : binding, [at(-646 + j * 25), at(-626 + j * 25)], 26, 10)
  t.tube(edge, [at(369), at(594)], 47, 12)
  for (const s of sides) {
    const p = (v, x, w, d) => at(489 + v * big, x * big * s, 0, w * big, d)
    const axis = [0.57 * flip, 0.82, 0]
    t.tube(head, [p(0, 23, 70, 32), p(0, 141, 111, 42), p(0, 209, 167, 14)],
      1, 12, { axis, square: 0.31 })
    t.tube(edge, [p(-181, 195, 8, 6), p(-130, 218, 24, 13), p(0, 244, 32, 17),
      p(130, 218, 24, 13), p(181, 195, 8, 6)], 1, 10)
    t.ball(edge, at(498, s * 70, -38), [13, 13, 10], null, 8)
  }
}

export function earring(h, s, color, { metal = gold, drop = 36, x = 103, y = -39 } = {}) {
  h.tube(metal, [[s * x, y, 0], [s * (x + 3), y - drop + 14, 2]], 2)
  h.ball(metal, [s * x, y, 0], [5, 5, 5])
  gem(h, color, [s * (x + 3), y - drop, 1], 8, metal, 8)
  h.loft(color, [[y - drop - 14, 1, 1, s * (x + 3), 3], [y - drop, 8, 7, s * (x + 3), 3],
    [y - drop + 19, 2, 2, s * (x + 3), 3]], 8)
}

// A palm-centered grip. Angle the edge about the local vertical so that
// the bevel is visible beside the leg as well as in profile.
export function blade(p, { edge = steel, inlay = pearl, grip = ink, trim = gold, length = 640,
  width = 37, guard = 97, swept = 0, at = 134, angle = 0.61, dir = -1 } = {}) {
  const point = (f, side = 0, ...r) => {
    const x = swept * f * f + side
    return [x * Math.cos(angle), dir * (at + length * f), x * Math.sin(angle), ...r]
  }
  const axis = [Math.cos(angle), 0, Math.sin(angle)]
  p.loft(grip, [[-at, 18, 18], [at, 18, 18]], 12)
  p.ball(trim, [0, -dir * (at + 3), 0], [23, 31, 24])
  for (let i = -4; i <= 4; i++) p.loop(trim, [0, at * 0.2 * i, 0], 18, 19, 2, 'xz', 12, 5)
  p.tube(trim, [point(0, -guard, 9), point(0.023, -guard * 0.63, 13), point(0, 0, 26),
    point(-0.024, guard * 0.7, 16), point(0, guard, 9)], 1, 9)
  const shape = [[0, 0.63], [0.085, 1], [0.21, 0.93], [0.41, 0.84], [0.65, 0.77],
    [0.83, 0.68], [0.94, 0.42], [1, 0.02]]
  p.tube(edge, shape.map(([f, w]) => point(f, 0, width * w, Math.min(11, width * w))), 1, 8,
    { axis, square: 1.73 })
  for (const s of sides)
    p.tube(inlay, shape.map(([f, w]) => point(f, width * w * s * 0.87, 0.16 * width * w, 4 * w)), 1, 7, { axis })
  p.ball(trim, point(0.024), [width * 0.72, 26, 22])
}

// Compact gear has a local +Z sight line and an open space around the
// fingers. The muzzle is also the particle attachment used by marksmen.
export function sidearm(p, slide = 0x536075, grip = 0x4c3329, trim = steel) {
  p.box(grip, [0, -3, -12], [37, 132, 58], 10, [0.14, 0, 0])
  p.box(0x272534, [0, 57, 25], [42, 44, 201], 6)
  p.box(slide, [0, 76, 36], [39, 36, 227], 6)
  p.box(ink, [0, 98, 124], [9, 10, 17], 2)
  p.tube(trim, [[0, 76, 139], [0, 76, 159]], 14, 12)
  p.tube(ink, [[0, 76, 157], [0, 76, 161]], 9, 12)
  p.tube(0x343440, [[0, 46, 19], [0, 9, 32], [0, 10, 66], [0, 45, 71]], 5, 8)
  for (const side of sides) {
    p.ball(trim, [side * 18, -41, -13], [3, 6, 6])
    for (let j = 0; j < 6; j++)
      p.box(0x272432, [side * 20, 76, -60 + 7 * j], [3, 24, 3], 1, [0.15, 0, 0])
  }
}

export const sidearmGrip = {
  grip: [0.31, 1.73], tip: [0, 0.076, 0.163],
  pose: carry(-1, -0.09), curlHand: [0.93, 0.36],
}
export const bladeGrip = {
  grip: [1.18, 2.51], pose: carry(-1, 0.78), curlHand: [0.93, 0.22],
}
