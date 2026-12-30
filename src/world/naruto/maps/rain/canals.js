import { PI, brass, circle, disc, iron, ring, sides } from '../../../province-craft.js'
import { amber, blue, catwalk, cyan, hatch, ink, lines, oxide, riser, salt, shaft, slab, slate, stairs, street, zinc } from './iron.js'

// The main avenue is at 4 m. A separate low apron catches a thin layer
// of the actual lake while the channels surrounding it stay deep.
export const flood = -2.21

function pedestal(at, width, height) {
  at.block('metal', blue, 0, -13, 0, width, height + 13, width)
  at.draw(k => {
    k.box('metal', zinc, 0, height - 0.68, 0, width + 0.31, 0.39, width + 0.31)
    k.box('metal', iron, 0, height - 2.29, 0, width + 0.12, 0.34, width + 0.12)
  })
}

function mooring(at, w, d, y = 0) {
  for (const sign of sides) for (const end of sides) {
    const foot = at.at(sign * (w / 2 - 1.1), end * (d / 2 - 1.1), y)
    foot.disk(0, 0, 0.46, 1.1, -0.69)
    foot.draw(k => {
      shaft(k, 0, 0, 0, 0.35, 1, ink)
      shaft(k, 0, 0.77, 0, 0.4, 0.34, blue)
      k.box('daylight', amber, 0, 1.1, 0, 0.42, 0.07, 0.4)
    })
  }
}

// A bell, rope feed and circular floodgate are visible from the approach.
// The damaged lower room opens towards a sheltered landing in the canal.
function sluice(p) {
  const at = p.site(98, 194, street)
  slab(at, 44, 52, 2.06)
  mooring(at, 44, 52)
  for (const s of sides) {
    for (const d of sides) pedestal(at.at(18.5 * s, 23 * d), 3.66, -2)
    at.block('brick', blue, -19.6, -12, s * 10, 3.34, 26, 20)
    at.block('metal', slate, 0, -12, s * 18, 38, 25, 2.21)
    at.block('metal', blue, 16.57, -12, s * 11.6, 3.61, 26, 12.7)
    at.block('metal', iron, -7.07, 0, s * 13.11, 2.7, 13.93, 2.4)
    at.at(-10.36, 10 * s, 0, -PI / 2).draw(k => {
      for (let j = -2; j <= 2; j++) riser(k, j * 2.1, 0, 6.03, 0.84,
        7.88 + 1.21 * Math.sin(j * 2.1), j % 2 ? zinc : oxide, 1.92)
    })
    for (let j = -2; j <= 2; j++) at.disk(-16.39, 10 * s - j * 2.1, 0.92, 11)
    at.lamp(-5.22, 0, s * 6.76, cyan, 6.13)
  }
  slab(at.at(0, 0, 14.86), 40.91, 39.12, 1.02, blue)
  at.block('metal', ink, 16.66, 9.62, 0, 3.82, 4.22, 11.92)
  at.block('metal', slate, 0.26, 0, -15.52, 14.58, 2.4, 2.62)
  const back = at.at(-17.73, 0, 0, PI / 2)
  back.draw(k => {
    hatch(k, 0, 6.72, 0, 5.54, oxide)
    disc(k, 'metal', ink, 0, 6.72, 0.9, 3.92, 0.14)
    for (const s of sides) {
      k.box('metal', zinc, 2.16 * s, 3.63, 1.18, 0.24, 6.26, 0.29)
      k.box('daylight', cyan, 2.16 * s, 4.09, 1.34, 0.13, 5.39, 0.19)
    }
    for (const r of [2.73, 2.07, 1.36]) disc(k, 'metal', r === 2.07 ? oxide : blue, 0, 6.72, 1.37 - r * 0.11, r, 0.11)
  })
  back.hit(0, 0.75, 12.1, 1.51, 12.9)
  at.at(18.41, 0, 0, PI / 2).draw(k => {
    k.sign(0, 10.81, 0.18, 8.33, 2.07, '西水門', 'WEST SLUICE', 0xf0b455)
    for (const side of sides) {
      k.box('metal', ink, side * 5.32, 0, 0.18, 0.48, 10.82, 0.41)
      k.box('daylight', amber, side * 5.24, 1.43, 0.42, 0.11, 6.25, 0.16)
      hatch(k, side * 11.61, 6.77, 0.11, 3.08)
    }
  })
  at.draw(k => {
    for (let j = 0; j < 6; j++) {
      const z = (j - 2.5) * 5.93
      k.box('metal', ink, 0, 12.41, z, 34.81, 1.46, 0.58)
      k.box('daylight', 0xb6e7e5, 0, 12.31, z, 7.11, 0.11, 0.41)
    }
    for (let j = -3; j <= 3; j++) {
      const x = j * 4.62
      k.box('plain', ink, x, 0.004, 0, 0.061, 0.01, 33.64)
      for (const s of sides) {
        k.box('metal', iron, x, 4.32, s * 16.78, 3.96, 6.14, 0.41)
        k.box('glass', s === 1 ? 0x3b566d : 0x607d87, x, 4.6, s * 16.54, 3.67, 5.4, 0.09)
        k.box('metal', blue, x, 7.77, s * 16.47, 3.71, 0.08, 0.09)
      }
    }
    for (const x of [-8, 8]) lines(k, [x, 12.64, -15], [x + 2, 12.64, 15], 4.29)
    ring(k, 'metal', brass, 0, 0.019, 0, 8.81, 0.15, 48)
    for (const x of [-12, -8, -4, 0, 4, 8, 12])
      shaft(k, x, 14.82, 0, 1.79, 6.55 + Math.cos(x * 2.3) * 2.93, x % 8 ? blue : oxide, 12, true)
  })
  for (let x = -12; x <= 12; x += 4) at.disk(x, 0, 1.79, 21.37 + Math.cos(x * 2.3) * 2.93, 14.86).deck = true
  // An uninterrupted apron beside the building connects to the northern quay.
  slab(p.site(125, 177, street), 10, 42, 1.2)
  catwalk(p.site(132, 194, street, PI / 2), 4, 7.2, false)
  slab(p.site(135.5, 194, street), 3, 7.2)
  stairs(p.site(125, 211, -2.49, PI), 13, street + 2.49, 4.2)
  slab(p.site(125, 212, -2.49), 5.4, 2, 0.68)
  slab(p.site(125, 213.52, -2.84), 5.4, 1.04, 0.66)
}

function spillway(p) {
  const at = p.site(342, 194, flood)
  slab(at, 48, 52, 5.96, blue)
  // Long stairs emerge above the water in the west and north. There is
  // a flat landing at the water edge so flight and a simple swim both work.
  slab(p.site(304, 194, street), 4, 8)
  stairs(p.site(318, 194, flood, -PI / 2), 12, street - flood, 8, 20)
  stairs(p.site(342, 168, flood, PI), 14, street - flood, 8, 20)
  slab(p.site(342, 146, street), 20, 16, 1.07)
  for (const s of sides) {
    const bank = at.at(0, 31 * s)
    for (const d of sides) {
      const group = bank.at(d * 15.4, 0)
      pedestal(group, 9.83, 6.21)
      group.draw(k => {
        shaft(k, 0, 6.16, 0, 4.41, 10.12, ink, 16)
        shaft(k, 0, 15.78, 0, 4.85, 1.04, zinc, 16)
        shaft(k, 0, 16.71, 0, 3.95, 11.04, d === -1 ? oxide : slate, 16, true)
        k.at(0, 10.42, -s * 4.12, s < 0 ? 0 : PI, () => hatch(k, 0, 0, 0, 2.15, oxide))
      })
      group.disk(0, 0, 4.41, 16.83, 6.21)
      group.disk(0, 0, 3.95, 27.75, 16.83).deck = true
      bank.at(15.4 * d, 0, 0, s < 0 ? 0 : PI).draw(k => {
        for (let j = -1; j <= 1; j++) k.box('daylight', j === 0 ? oxide : cyan, j * 1.12, 0.74, 4.97, 0.21, 4.58, 0.16)
      })
    }
    at.at(27, s * 13, 0, -PI / 2).draw(k => {
      k.box('metal', blue, 0, -7, 0, 25.88, 29, 5.92)
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 8.21
        riser(k, x, 0, 4.25, 1.74, 13.62, i === 1 ? oxide : zinc, 3.26, 4)
        hatch(k, x, 18.16, 2.91, 2.41)
      }
    })
    at.hit(27, s * 13, 5.92, 25.88, 22, -7).deck = true
    for (let j = -1; j <= 1; j++) at.disk(22.75, s * 13 + j * 8.21, 1.74, 17)
  }
  at.draw(k => {
    k.sign(16.01, 5.1, -25.93, 7.12, 1.76, '東溢流口', 'EAST OVERFLOW', 0x42cfd2)
    lines(k, [-15.39, 25.63, -31], [-15.39, 25.63, 31], 7.28)
    lines(k, [15.4, 25.63, -31], [15.4, 25.63, 31], 6.31, 4)
    for (let j = 0; j < 6; j++)
      k.box('paving', slate, 0, 0.018, (j - 2.5) * 7.78, 29.19, 0.041, 7.42)
    for (const d of sides) for (const j of [-2, -1, 0, 1, 2])
      k.box('daylight', cyan, d * 14.28, 0.055, j * 7.78, 0.19, 0.048, 5.37)
  })
}

function court(p) {
  const at = p.site(220, 110, street)
  slab(at, 46, 48, 1.55)
  // The join to high ground terminates on the first flat terrain cell.
  slab(p.site(220, 136, street), 16, 4, 1.77)
  for (const d of sides) {
    for (const s of sides) pedestal(at.at(d * 19, s * 20), 5.87, -1.52)
    for (let j = 0; j < 5; j++) {
      const z = -20 + j * 10
      if (j === 2 || (j === 0 && d < 0)) continue
      at.hit(d * 22, z, 0.91, 0.91, 1.82, 0)
      at.draw(k => {
        k.box('metal', ink, d * 22, 0, z, 0.91, 1.72, 0.91)
        k.box('daylight', amber, d * 22, 1.53, z, 0.92, 0.29, 0.92)
      })
    }
  }
  at.draw(k => {
    circle(6, (a, i) => k.at(0, 0, 0, a, () => {
      ring(k, 'metal', zinc, 0, 0.014, 13.1, 2.93, 0.33)
      ring(k, 'metal', i % 2 ? oxide : brass, 0, 0.012, 13.1, 2.44, 0.09)
      k.box('plain', ink, 0, 0.011, 7.69, 0.17, 0.009, 4.5)
    }))
    for (const r of [3.12, 4.29, 17.79, 18.38])
      ring(k, 'metal', r > 17 ? blue : zinc, 0, 0.021, 0, r, r > 17 ? 0.19 : 0.088, 70)
  })
  slab(p.site(190.5, 92, street), 13, 12, 1.23)
  catwalk(p.site(190.5, 102, street), 8, 7.19, false)
  catwalk(p.site(149.5, 110, street, PI / 2), 69, 8)
  slab(p.site(190.5, 110, street), 13, 8)
  slab(p.site(108, 110, street), 14, 8)
  slab(p.site(112, 135, street), 22, 42)
  slab(p.site(126.5, 153, street), 7, 6)
  // An open strip along this bank lets swimmers descend from the road.
  stairs(p.site(115, 167.8, -2.36, PI), 11.8, street + 2.36, 3.91)
  slab(p.site(115, 170.13, -2.74), 4.4, 4.66, 0.57)
  for (const x of [111, 164]) pedestal(p.site(x, 110, street), 3.36, -0.78)
  // The north bank of the port is wide enough for a patrol to pass.
  // Paint the corner without a second flush slab on the existing terrain.
  // Swept route from the pressure hall, between its stacks, to the bridge.
  for (const x of [184, 256]) {
    slab(p.site(x, 160.52, street), 4.93, 34.96, 0.58)
    slab(p.site((x + 220) / 2 + Math.sign(x - 220) * 1.23, 140.52, street), 38.46, 5.04, 0.48)
  }
}

// Folding cots, suspended drips, dividers and an emergency manifold.
// The centre aisle stays clear on the direct rescue line to the relay.
function ward(wing) {
  for (const side of sides) {
    wing.hit(0, 7.75 * side, 10.76, 1.78, 1.29)
    const row = wing.at(0, side * 5.26, 0, side > 0 ? PI : 0)
    for (let i = -1; i < 2; i++) {
      const bed = row.at(i * 3.19, 0)
      bed.hit(0, 0, 1.47, 2.53, 0.87)
      bed.hit(-0.91, -0.81, 0.35, 0.38, 2.43)
      bed.draw(k => {
        for (const s of sides) {
          for (const t of sides) {
            const w = s * 0.631, foot = t * 1.11
            shaft(k, w, 0.034, foot, 0.044, t < 0 ? 1.19 : 0.69, zinc, 6)
            k.box('plain', ink, w, 0.01, foot, 0.12, 0.11, 0.16)
          }
          k.box('metal', blue, s * 0.68, 0.49, 0, 0.071, 0.13, 2.37)
        }
        k.box('metal', zinc, 0, 0.43, 0, 1.34, 0.14, 2.39, { base: true })
        k.box('metal', zinc, 0, 1.1, -1.11, 1.33, 0.09, 0.08)
        k.box('cloth', 0xd6dfdb, 0, 0.57, 0, 1.29, 0.18, 2.33)
        k.box('cloth', 0xddd9c9, 0, 0.73, -0.84, 0.88, 0.14, 0.49, { rx: 0.073 })
        k.box('cloth', 0x4d737d, 0, 0.72, 0.39, 1.345, 0.08, 1.6)
        k.box('cloth', 0x98a8aa, 0, 0.79, -0.37, 1.354, 0.061, 0.19)
        shaft(k, -0.91, 0, -0.81, 0.037, 2.4, zinc, 6)
        k.box('metal', zinc, -0.78, 2.36, -0.81, 0.38, 0.045, 0.065)
        k.box('glass', 0xb0d7d0, -0.66, 1.92, -0.81, 0.16, 0.45, 0.113)
        k.box('plain', salt, -0.66, 0.75, -0.81, 0.011, 1.17, 0.011)
        k.box('daylight', cyan, 0, 2.1, -2.37, 1.49, 0.089, 0.19)
      }, 89)
    }
    for (const s of sides) {
      const x = 1.56 * s
      row.hit(x, -0.02, 0.18, 2.91, 2.44)
      row.draw(k => {
        for (const z of [-1.46, 1.41]) shaft(k, x, 0, z, 0.041, 2.39, zinc, 7)
        k.box('metal', zinc, x, 2.35, 0, 0.081, 0.09, 2.96)
        for (let j = 0; j < 14; j++)
          k.box('cloth', j % 2 ? 0x759597 : 0x849e9e, x, 0.32, -1.29 + j * 0.196, 0.082, 2.07, 0.231,
            { yaw: j % 2 ? 0.46 : -0.46 })
        riser(k, x * 2.44, 1.26, -2.16, 0.17, 6.4, oxide, 0.45)
      })
    }
    row.lamp(0, 2, -2, 0x8bd1e2, 7.71)
  }
}

function relay(p) {
  const at = p.site(278, 79, street)
  slab(at, 46, 52, 1.42)
  for (const d of sides) {
    for (const s of sides) {
      pedestal(at.at(d * 19, s * 21), 4.11, -1.37)
      const post = at.at(d * 21.3, s * 23.9)
      post.disk(0, 0, 1.07, 13.41)
      post.draw(k => {
        shaft(k, 0, 0, 0, 1.11, 2.1, blue)
        shaft(k, 0, 2.08, 0, 0.74, 9.74, oxide)
        shaft(k, 0, 11.81, 0, 1.11, 1.74, zinc)
        shaft(k, 0, 13.51, 0, 0.25, 11.29, ink)
        k.box('daylight', amber, 0, 23.76, 0, 0.58, 1.16, 0.58)
      })
      post.disk(0, 0, 0.3, 24.84, 13.41)
    }
    at.draw(k => lines(k, [21.3 * d, 20.56, 23.9], [21.3 * d, 20.56, -23.9], 4.6))
  }
  at.draw(k => {
    ring(k, 'metal', zinc, 0, 0.011, 0, 16.22, 0.32, 72)
    ring(k, 'metal', ink, 0, 0.012, 0, 15.69, 0.26, 72)
    circle(8, a => k.at(0, 0, 0, a, () => {
      for (const d of sides) k.box('metal', brass, 0.32 * d, 0.011, 10.21, 0.071, 0.016, 10.18)
      k.box('metal', blue, 0, 0.012, 0, 0.51, 0.022, 10.32)
    }))
    ring(k, 'metal', oxide, 0, 0.04, 0, 2.91, 0.48)
  })
  // A crumbling auxiliary stack, visible through the hall's side opening.
  const wing = p.site(249, 67, street)
  slab(wing, 12, 22, 13, zinc)
  for (const d of sides) wing.block('metal', blue, 0, 0, 9.3 * d, 12, 9.41, 3.21)
  slab(wing.at(0, 0, 10.7), 12, 21.03, 1.29)
  ward(wing)
  wing.disk(0, 0, 5.81, 44, 10.7).deck = true
  wing.draw(k => {
    shaft(k, 0, 10.61, 0, 5.81, 33.39, slate, 12)
    for (let j = 0; j < 6; j++)
      shaft(k, 0, 11.93 + j * 5.2, 0, 6.01, 0.61, j === 2 ? oxide : blue, 12)
    k.at(5.96, 0, 0, PI / 2, () => {
      k.sign(0, 8.1, 0.11, 6.82, 1.54, '療養棟', 'SHELTER', 0xa8cfdb)
      for (const d of sides) k.box('daylight', amber, 6.78 * d, 0, 0.12, 0.26, 8.54, 0.19)
    })
    for (const d of sides) {
      k.box('metal', salt, 0, 0, d * 8.1, 10.76, 1.29, 1.78)
      k.box('metal', oxide, 0, 0.91, d * 7.07, 3.31, 0.31, 0.39)
    }
  })
  slab(p.site(272, 112, street), 58, 14)
  slab(p.site(290, 128.5, street), 13, 19)
  catwalk(p.site(318.75, 112, street, PI / 2), 35.5, 7.84)
  slab(p.site(342, 110, street), 11, 4)
  slab(p.site(342, 125, street), 11, 26)
  pedestal(p.site(342, 127, street), 3.14, -0.78)
}

export function canals(p) {
  sluice(p)
  spillway(p)
  court(p)
  relay(p)
}
