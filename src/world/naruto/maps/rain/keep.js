import { PI, beam, brass, circle, disc, iron, ring, sides } from '../../../province-craft.js'
import { amber, blue, cyan, hatch, ink, lines, oxide, riser, salt, shaft, slab, slate, stairs, street, zinc } from './iron.js'

const stone = 0x969299, brow = 0xb3acac, shadow = 0x464251, plum = 0x682f48

// Segment the face into broad hammered courses. Ring zero is the lower
// chin. The open cut between it and the nose is a real walkable gallery.
const profiles = [
    [[17, 3.7, 2.8], [20, 8.8, 6.9], [23.93, 10.2, 8.63]],
    [[29.8, 10.24, 8.66], [32.65, 12.6, 9.16], [38.86, 13.13, 9.93],
      [43.1, 12.6, 10.04], [46.65, 10.8, 9.74], [49.1, 6.8, 7.5], [50.62, 2.4, 4.4]],
  ]
const center = 12.37

// Use the same rings as the mesh. Each course narrows separately so that
// pilots can stand on the chin, pass through the mouth and clear the brow.
function faceCollision(at) {
  for (const profile of profiles) {
    for (let i = 1; i < profile.length; i++) {
      const [low, w0, d0] = profile[i - 1]
      const [high, w1, d1] = profile[i]
      const width = Math.max(w0, w1)
      const depth = Math.max(d0, d1)
      for (let j = 0; j < 6; j++) {
        const span = 2 * width * Math.sqrt(1 - (j / 6) ** 2)
        at.hit(0, center + depth * (j + .5) / 6, span, depth / 6, high, low).deck = true
      }
    }
  }
  at.hit(0, 15, 17, 2, 26.96, 20.96)
  at.hit(0, 22.1, 4.6, 2.2, 35.89, 28.13)
  for (const d of sides) {
    at.disk(11.33 * d, 12.68, 2.49, 47.36, 41.76)
    at.disk(11.33 * d, 12.68, 2.08, 53.76, 47.36)
    at.hit(5.92 * d, 21.1, 6.64, 2.5, 41.42, 34.78, d * .39)
  }
}

function visage(k) {
  for (const profile of profiles) {
    const point = (j, t) => {
      const [y, w, reach] = profile[j]
      return [w * Math.sin(t), y, center + reach * Math.cos(t)]
    }
    for (let j = 1; j < profile.length; j++) {
      for (let i = -10; i < 10; i++) {
        const a = i * PI / 20, b = a + PI / 20
        k.face('plaster', j < 2 ? stone : brow, [
          point(j - 1, a), point(j - 1, b), point(j, b), point(j, a),
        ])
        if (j === 1 || j === profile.length - 1) {
          const low = j === 1 ? 0 : j
          const p = point(low, a), q = point(low, b)
          k.face('metal', shadow, j === 1 ? [[0, p[1], center], p, q] : [[0, p[1], center], q, p])
        }
      }
    }
  }
  k.box('plain', ink, 0, 23.96, 15, 17, 6, 2)
  for (const d of sides) {
    // The recessed optics sit tangential to the face. Copper straps descend
    // from the outer lip and disappear into the side of the jaw.
    k.at(5.92 * d, 38.1, 21.1, d * 0.39, () => {
      disc(k, 'metal', shadow, 0, 0, 0, 3.32, 0.59)
      disc(k, 'metal', zinc, 0, 0, 0.54, 2.97, 0.34)
      disc(k, 'plain', ink, 0, 0, 0.84, 2.42, 0.12)
      disc(k, 'metal', oxide, 0, 0, 0.97, 1.48, 0.14)
      disc(k, 'daylight', amber, 0, 0, 1.1, 1.15, 0.09)
      disc(k, 'plain', ink, 0, 0, 1.22, 0.78, 0.16)
      circle(12, a => disc(k, 'metal', blue, 2.68 * Math.sin(a), 2.68 * Math.cos(a), 0.86, 0.16, 0.14, 6))
      for (const j of [-1, 0, 1])
        k.box('metal', shadow, d * (2.38 + j * 0.49), -6.78, 0.011, 0.25, 5.24, 0.29)
      beam(k, 'metal', brow, [-4, 2.56 - d * 1.16, 0.99], [4, 2.56 + d * 1.16, 0.99], 1.28, 1.82)
    })
    k.box('metal', shadow, 9.47 * d, 23.81, 16.24, 2.49, 8.98, 5.89, { yaw: d * 0.27 })
    for (let j = 0; j < 3; j++) {
      const x = d * (8.31 + j * 1.42), y = 11.96 - j * 1.28, z = 20.51 - j * 0.59
      riser(k, x, y, z, 0.58, 12.79 + j, j ? zinc : oxide, 3.62)
      disc(k, 'metal', blue, x, y, 16.93, 0.98, 0.41)
      disc(k, 'metal', j ? zinc : oxide, x, y, 17.29, 0.58, z - 17.26)
      shaft(k, x, y - 0.54, z, 0.58, 0.68, blue, 10)
    }
    for (let i = 0; i < 7; i++)
      k.box('metal', i % 2 ? stone : salt, d * (0.51 + i * 1.04), 28.6 + (i % 3) * 0.27, 20.19 - i * i * 0.039,
        0.99, 2.13, 1.37, { yaw: d * i * 0.09 })
    // A recess and two angled plates read as a nose at the far quay.
    k.box('metal', stone, 0.97 * d, 32.01, 22.05, 2.26, 7.76, 2.01, { rz: d * 0.137 })
    k.box('plain', shadow, 1.51 * d, 32.09, 23.05, 1.06, 0.49, 0.36)
    k.at(d * 11.91, 36.65, 11.76, d * PI * 0.5, () => hatch(k, 0, 0, 0, 3.19, oxide))
    k.lathe('metal', stone, 11.33 * d, 41.76, 12.68, [[2.49, 0], [2.08, 5.6], [0.23, 12]], 9)
  }
  k.box('metal', ink, 0, 41.36, 21.39, 10.34, 5.26, 1.39)
  for (let j = 0; j < 4; j++)
    k.box('metal', zinc, (j - 1.5) * 1.63, 42.08, 22.08, 0.66, 3.77, 0.33, { rz: -0.065 })
}

function crown(at) {
  // A broad octagonal housing, then the much slimmer lightning conductor.
  const core = at.at(0, -6)
  core.draw(k => {
    k.lathe('metal', blue, 0, 0, 0, [[13.84, 0], [13.84, 24], [14.3, 25],
      [14.34, 29], [11.66, 32], [11.66, 40], [9.84, 41], [9.84, 47], [0, 47]], 16)
    for (const y of [2, 15, 19, 22, 34, 38]) {
      const r = y < 30 ? 13.84 : 11.66
      k.lathe('metal', zinc, 0, y, 0, [[r - 0.5, 0], [r + 0.46, 0], [r + 0.46, 0.63], [r - 0.52, 0.63]], 16)
    }
    circle(16, (a, i) => {
      k.at(0, 0, 0, a + PI / 16, () => {
        k.box('plain', ink, 0, 4, 13.54, 4.83, 9.86, 0.33)
        for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) k.box('glass', i % 4 ? 0x799099 : amber, x, 4.31, 13.76, 0.56, 9.31, 0.16)
        k.box('metal', slate, 0, 24.86, 14.04, 4.03, 3.66, 0.68)
        k.box('daylight', i % 4 ? amber : cyan, 0, 27.44, 14.4, 3.07, 0.29, 0.16)
      })
    })
    shaft(k, 0, 47, 0, 6.92, 31, slate, 16)
    shaft(k, 0, 77.89, 0, 4.55, 12, blue)
    shaft(k, 0, 89.7, 0, 1.86, 14, zinc)
    shaft(k, 0, 103.58, 0, 0.39, 19, iron, 8)
    shaft(k, 0, 121, 0, 0.49, 1.24, oxide, 8)
    k.box('daylight', 0xff5645, 0, 122.24, 0, 0.62, 1.06, 0.62)
    for (let j = 0; j < 5; j++) {
      const y = 48 + j * 5.78
      k.lathe('metal', j % 2 ? zinc : oxide, 0, y, 0,
        [[6.5, 0], [7.33, 0.43], [7.33, 1.23], [6.69, 1.29]], 16)
    }
    for (const s of sides) {
      for (const j of [-1, 0, 1]) {
        const x = (12.31 + 3.65 * j) * s, h = 61 + s * 9 - j * 13
        const z = j * 3
        shaft(k, x, 0, z, 1.89, h, j === 1 ? oxide : slate, 10, true)
        for (let i = 0; i < 6; i++)
          k.lathe('metal', blue, x, h * (i + 0.45) / 6, z, [[1.85, 0], [2.1, 0], [2.1, 0.83], [1.85, 0.83]], 10)
        shaft(k, x, h - 1.4, z, 0.47, 10, ink, 7)
      }
      lines(k, [0, 96, 0], [s * 15.96, 53 + s * 9, 3], 5, 2, 0.096)
    }
  })
  for (const [r, low, top] of [[13.84, 0, 30], [11.66, 30, 41], [9.84, 41, 47],
    [6.92, 47, 78], [4.55, 78, 89.89], [1.86, 89.89, 103.7], [0.39, 103.7, 122.58]])
    core.disk(0, 0, r, top, low).deck = true
  for (const d of sides) for (const j of [-1, 0, 1]) {
    const h = 61 + d * 9 - j * 13
    core.disk((12.31 + 3.65 * j) * d, j * 3, 1.89, h).deck = true
    core.disk((12.31 + 3.65 * j) * d, j * 3, 0.47, h + 8.6, h).deck = true
  }
}

function hall(at) {
  // Inward-looking ribs surround the council seal. There is a six metre entrance
  // on the south wall and a four metre exit to the infirmary in the east.
  at.block('ashlar', blue, 0, 0, -16.5, 44, 19.3, 1)
  for (const d of sides) {
    at.block('metal', slate, 12.8 * d, 0, 16.51, 18.4, 19.37, 0.98)
    at.block('metal', slate, 21.5, 0, d * 9.84, 1.01, 19.37, 13.38)
    for (const z of d === 1 ? [-11, 11] : [-11, 0, 11]) {
      const x = d * 15.87
      at.block('metal', iron, x, 0, z, 1.91, 19.2, 1.92)
      at.lamp(x - d * 1.96, 0, z, 0xe7835c, 4.21)
    }
    at.block('metal', blue, 7.43 * d, 0, -11.49, 2.54, 2.02, 2.31)
  }
  at.block('metal', slate, -21.49, 0, 0, 1.01, 19.43, 33.18)
  at.block('metal', blue, 0, 7.19, 16.54, 7.24, 12.1, 0.96)
  at.block('metal', blue, 21.48, 6.1, 0, 1.02, 13.25, 6.36)
  at.draw(k => {
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 5.37
      riser(k, x, 0, -14.64, 0.73, 12.1 + (i % 2) * 2.62, i % 3 ? slate : oxide, 1.42)
      k.box('daylight', i % 2 ? amber : cyan, x, 0.24, -13.85, 0.21, 5.41, 0.21)
    }
    for (const d of sides) {
      for (const z of d === 1 ? [-11, 11] : [-11, 0, 11]) {
        const x = d * 15.87
        for (const y of [0.48, 4.91, 15.26])
          k.box('metal', zinc, x, y, z, 2.38, 0.31, 2.38)
        k.box('daylight', amber, x - d, 1.06, z, 0.12, 3.31, 0.34)
        beam(k, 'metal', zinc, [x, 14, z], [x * 0.58, 19.28, z], 0.31)
        if (d < 0) k.box('metal', iron, 0, 18.3, z, z ? 31.73 : 37.86, 0.87, 0.92)
      }
      for (let j = 0; j < 3; j++) {
        const x = d * (3.87 + j * 1.74)
        k.box('cloth', j === 1 ? plum : ink, x, 6.6, -13.52, 1.64, 11.35, 0.07)
        for (let l = 0; l < 4; l++)
          k.box('cloth', salt, x + (l - 1.5) * 0.21, 7.86 + (l % 2) * 0.21, -13.43, 0.084, 1.01, 0.05)
      }
    }
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 2.7
      k.box('metal', zinc, x, 3.1, -13.45, 0.86, 12.6, 0.69)
      k.box('daylight', amber, x, 3.1, -13.08, 0.14, 12.59, 0.07)
    }
    ring(k, 'metal', zinc, 0, 0.013, 0, 9.89, 0.23, 64)
    ring(k, 'metal', brass, 0, 0.016, 0, 7.64, 0.052, 64)
    circle(24, (a, j) => k.at(0, 0, 0, a, () => {
      k.box('metal', j % 6 ? slate : salt, 0, 0.011, 8.49, 0.096, 0.013, 1.21)
    }))
    k.sign(0, 5.97, 17.05, 6.33, 1.21, '暁', 'ASSEMBLY', 0xb43f4f)
    for (const d of sides) {
      for (let j = 0; j < 3; j++) {
        const x = d * (6.46 + j * 5.88)
        k.box('metal', iron, x, 0, 17.45, 0.64, 19.58, 0.94)
        k.box('daylight', j === 0 ? 0xee6251 : amber, x, 1.71, 17.94, 0.31, 4.31, 0.09)
      }
      for (let j = 0; j < 5; j++) k.box('metal', ink, d * 11.35, 4.22 + j * 1.14, 17.07, 6.53, 0.37, 0.29)
    }
  })
  for (let j = 0; j < 6; j++) at.disk((j - 2.5) * 5.37, -14.64, 0.81, 15.4)
  for (const d of sides) for (let j = 0; j < 3; j++) at.hit(d * (6.46 + j * 5.88), 17.45, 0.64, 0.94, 19.58)
}

export function stronghold(p) {
  const at = p.site(220, 67, street)
  slab(at, 46, 38, 13.24)
  hall(at)
  const roof = at.at(0, 0, 20)
  slab(roof, 44.89, 34.37, 0.79, blue)
  crown(roof)
  at.draw(visage)
  at.hit(0, 19.7, 15, 2.34, 29.8, 28.6)
  faceCollision(at)
  for (const d of sides) at.hit(10 * d, 17.86, 4.86, 5.09, 26.61, 19.9)
  // The service stairs reach the gallery even without double-tap flight.
  const ankle = p.site(194, 89, street, PI)
  stairs(ankle, 26, 10, 3.74, 32)
  slab(p.site(191, 61, street + 10), 10.01, 4.01)
  stairs(p.site(188, 63, street + 10), 26, 10, 3.74, 32)
  slab(p.site(199.75, 91.4, street + 20), 26.5, 4.8, 1.02, blue)
  for (const x of [188, 195, 207]) {
    const post = p.site(x, 92.96, street)
    post.block('metal', iron, 0, -12.86, 0, 0.89, 31.84, 0.88)
  }
  const tongue = p.site(220, 93.29, street + 20)
  slab(tongue, 14, 18.21, 0.84, plum)
  tongue.draw(k => {
    for (const d of sides) {
      k.box('metal', oxide, 6.72 * d, 0, 0, 0.54, 0.12, 18.2)
      for (let j = 0; j < 3; j++)
        k.box('metal', 0x9e4859, (j + 0.55) * 1.82 * d, 0.003, 0, 1.75, 0.014, 18.18)
      beam(k, 'metal', oxide, [6.31 * d, -0.69, 7.93], [6.31 * d, -5.84, -8.43], 0.87)
    }
    k.box('metal', zinc, 0, -0.5, 9.19, 13.72, 0.4, 0.25)
  })
}
