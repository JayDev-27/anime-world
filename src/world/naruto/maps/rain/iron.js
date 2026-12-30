import { beam, brass, circle, disc, iron, sides } from '../../../province-craft.js'

export const ink = 0x1c2435, blue = 0x394456, slate = 0x535f71, zinc = 0x919ead
export const oxide = 0x994d45, salt = 0xb7b4b1, amber = 0xffbd71, cyan = 0x82ebf0
export const street = 4.03

// A tube along the local Y axis. Open ends get a rolled lip and a dark recess.
export function shaft(k, x, y, z, r, h, color = slate, sides = 12, open = false) {
  const rim = Math.min(r * 0.12, 0.26)
  const profile = open
    ? [[r, 0], [r, h - rim], [r + rim, h - rim], [r + rim, h],
      [r - rim, h], [r - rim, h - r * 0.72]]
    : [[0, 0], [r, 0], [r, h], [0, h]]
  k.lathe('metal', color, x, y, z, profile, sides)
  if (open) k.lathe('plain', ink, x, y, z, [[r - rim, h - r * 0.72], [0, h - r * 0.72]], sides)
}

// A quarter turn in the plane of a pipe, with a smooth join at each end.
// start and end are the two tangent points. No exposed caps at the join.
export function bend(k, color, x, y, z, r, arc, yaw = 0, n = 7) {
  k.at(x, y, z, yaw, () => {
    const path = []
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI * 2
      path.push([arc + r * Math.cos(a), r * Math.sin(a)])
    }
    k.at(0, 0, -arc, 0, () => {
      k.lathe('metal', color, 0, 0, 0, path, n, { from: 0, to: Math.PI / 2 })
    }, 0, Math.PI / 2)
  })
}

export function riser(k, x, y, z, r, h, color, arc = r * 1.76, bands = 3) {
  // Return into a bulkhead on the negative Z side.
  k.lathe('metal', color, x, y, z, [[r, 0], [r, h]], 10)
  bend(k, color, x, y + h, z, r, arc)
  for (let j = 0; j <= bands; j++) {
    const t = y + (h - r * 0.75) * j / bands
    k.lathe('metal', j === 0 ? ink : blue, x, t, z,
      [[r, 0], [r * 1.17, 0.035], [r * 1.17, r * 0.52], [r, r * 0.58]], 10)
  }
}

export function hatch(k, x, y, z, r, accent = oxide, bolts = 12) {
  disc(k, 'metal', ink, x, y, z, r * 1.15, 0.23, 20)
  disc(k, 'metal', accent, x, y, z + 0.22, r, 0.12, 20)
  disc(k, 'plain', iron, x, y, z + 0.33, r * 0.75, 0.05, 20)
  circle(bolts, (a) => disc(k, 'metal', zinc, x + Math.cos(a) * r * 0.9,
    y + Math.sin(a) * r * 0.9, z + 0.338, r * 0.046, 0.041, 6))
  for (let j = -2; j <= 2; j++)
    k.box('metal', blue, x, y + j * r * 0.23, z + 0.39, r * (1.4 - j * j * 0.078), 0.066 * r, 0.13,
      { rx: 0.32 })
}

// Keep the middle of a wire aligned at the two LODs. The droop is at
// mid-span, even if the two anchors are at different heights.
export function lines(k, a, b, drop, count = 3, width = 0.052) {
  for (let w = 0; w < count; w++) {
    const p = (i) => {
      const t = i / 12
      return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]) - 0.39 * w -
        drop * (4 * t * (1 - t)) * (1 + w * 0.074), a[2] + t * (b[2] - a[2])]
    }
    for (let j = 0; j < 12; j++) beam(k, 'plain', ink, p(j), p(j + 1), width)
  }
}

// Top surfaces and movement share both ends, including the last riser.
// at points down the positive Z axis in the direction of ascent.
export function stairs(at, length, rise, width, count = Math.ceil(rise / 0.345), rail = true) {
  const h = rise / count, run = length / count
  for (let i = 0; i < count; i++) {
    const step = at.at(0, (i + 0.5) * run)
    const top = (i + 1) * h
    step.block('metal', slate, 0, top - h - 0.12, 0, width, h + 0.12, run).deck = true
    step.draw(k => {
      k.box('metal', i % 4 ? zinc : brass, 0, top - 0.071, -run * 0.5, width, 0.074, 0.072)
      if (rail && !(i % 3)) for (const d of sides)
        k.box('metal', ink, (width * 0.5 - 0.086) * d, top - 0.39, 0, 0.094, 1.47, 0.094)
    })
    if (rail) for (const d of sides)
      step.hit((width * 0.5 - 0.086) * d, 0, 0.09, run, top + 1.14, top - 0.46)
  }
  at.draw(k => {
    for (const d of sides) {
      const x = (width * 0.5 - 0.086) * d
      beam(k, 'metal', blue, [x, -0.23, 0], [x, rise - 0.23, length], 0.24, 0.37)
      if (rail) for (const y of [0.69, 1.23])
        beam(k, 'metal', y > 1 ? brass : zinc, [x, y, 0], [x, rise + y, length], 0.085)
    }
  })
}

export function slab(at, w, d, thick = 0.78, color = slate) {
  const deck = at.block('metal', color, 0, -thick, 0, w, thick, d)
  deck.deck = true
  return deck
}

export function catwalk(at, length, width, rail = true) {
  slab(at, width, length)
  for (const dir of sides) {
    const x = dir * (width / 2 - 0.19)
    if (rail) at.hit(x, 0, 0.14, length, 1.06, -0.18)
    at.draw(k => {
      k.box('metal', blue, x, -1.2, 0, 0.42, 0.48, length)
      k.box('metal', brass, x - dir * 0.35, 0.008, 0, 0.11, 0.013, length)
      const n = Math.ceil(length / 3.4)
      if (rail) {
        for (const y of [0.53, 1.08]) k.box('metal', zinc, x, y, 0, 0.072, 0.065, length)
        for (let j = 0; j <= n; j++) {
          const z = (j / n - 0.5) * (length - 0.14)
          k.box('metal', iron, x, -0.35, z, 0.121, 1.49, 0.12)
          if (!(j % 3)) k.box('daylight', amber, x, 1.14, z, 0.126, 0.053, 0.124)
        }
      }
    })
  }
  at.draw(k => {
    for (let i = 1; i < length; i++)
      k.box('plain', ink, 0, 0.004, i - length / 2, width - 0.5, 0.005, 0.023)
  }, 112)
}
