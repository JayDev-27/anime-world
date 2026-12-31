import { coastalTips, pineAt } from './groves.js'
import { put, solid, seed } from './plan.js'
import { random } from '../../../shared/terrain-math.js'
import { PI, cos, sin, dark, iron, sides, slab, shard, rod } from './depth.js'

// The cap is built from cross-sections, with successively inset shelves.
// Keep a second, darker volcanic layer visible under broken grass tufts.
function crown() {
  const rand = random(seed + 128)
  const section = []
  for (let j = -26; j <= 26; j++) {
    const x = j * 3.09
    const h = 29 + 3.1 * sin(j * 0.44) + 2.9 * rand() - 0.029 * j * j
    const z = 616.2 + 1.9 * cos(j * 0.84) + rand() * 2
    const low = Math.abs(j) <= 2 ? 8 : 0
    // Anchor each root in its own surveyed section, including the dips
    // in the shelf where a smooth approximation would leave it floating.
    if (j % 3 === 0) pineAt(x, h, z - 6.37, 4.7 + 2.19 * cos(j))
    else put(x, z - 6.37, (k) => pad(k, 0, 0.11, 0, 1.94 + 0.81 * sin(j * 5.1), 1.5, 1.9, j, 5), h)
    section.push([
      [x, low, z],
      [x, h * 0.54, z - 1.67],
      [x, h * 0.71, z + 0.44],
      [x, h - 2.83 + 1.63 * sin(j * 2.33), z - 4.23],
      [x, h, z - 6.37],
      [x, h + 1.24, z - 15],
      [x, h - 3, z - 22],
      [x, Math.abs(j) <= 5 ? 13.1 : 0, z - 23],
    ])
  }
  put(0, 609, (k) => {
    for (let j = 0; j < section.length - 1; j++) {
      const a = section[j],
        b = section[j + 1]
      const colors = [0x262439, 0x363647, 0x464550, 0x557034, 0x59753c, 0x708841, 0x373b43]
      const pos = ([x, y, z]) => [x, y, z - 609]
      for (let i = 0; i < a.length - 1; i++) {
        const skin = i < 3 ? 'rock' : 'plain'
        k.face(skin, colors[i], [pos(a[i]), pos(b[i]), pos(b[i + 1]), pos(a[i + 1])])
      }
      const [x, y, z] = pos(a[4])
      // Alternate exposed grass with scrub emerging from each shelf pad.
      if ((j - 26) % 3 !== 0) {
        coastalTips(k, { x, y: y + 0.4, z: z + 0.1, r: 0.91, flat: 0.34 },
          2, 1.02, random(seed + 801 + j), 'plain')
        continue
      }
      for (let i = 0; i < 4; i++) {
        const u = x + i * 0.62
        k.face('plain', i % 2 ? 0x849e43 : 0x5c8634, [
          [u, y - 0.39, z],
          [u + 0.61, y - 0.21, z],
          [u - 0.21, y + 0.93 + sin(i + j), z + 0.59],
        ])
      }
    }
    for (const i of [0, section.length - 1]) {
      const profile = section[i].map(([x, y, z]) => [x, y, z - 609])
      if (i === 0) profile.reverse()
      for (let j = 1; j < profile.length - 1; j++)
        k.face('slate', iron, [profile[0], profile[j], profile[j + 1]])
    }
  })
  for (let j = 0; j < section.length - 1; j++) {
    const a = section[j],
      b = section[j + 1],
      x = (a[0][0] + b[0][0]) * 0.5,
      z = (a[0][2] + b[0][2]) * 0.5
    const h = (a[5][1] + b[5][1]) * 0.5
    const low = Math.abs(x) < 15.7 ? 13.1 : 0
    solid(x, z - 14, 3.09, 17, h, low || -Infinity)
    solid(x, z - 2.8, 3.09, 5.6, h - 2, Math.abs(x) < 6.2 ? 8 : -Infinity)
  }
}

// Lava tubes taper inward at the entrance. No uniform bar over the opening.
function throat() {
  for (const s of sides) {
    for (let j = 0; j < 7; j++) {
      const x = s * (5.8 + j * 0.68),
        z = 618.5 + sin(j * 4) * 1.53
      const h = 7.21 + 1.23 * j
      solid(x, z, 1.38, 1.66, h)
      put(x, z, (k) => {
        k.lathe(
          'slate',
          j % 2 ? dark : 0x332f38,
          0,
          0,
          0,
          [
            [0.96, -0.16],
            [0.94, h * 0.63],
            [0.67, h],
            [0, h + 0.65],
          ],
          5,
        )
        shard(k, 0, 0.23, 0.72, 0.37, 2.9 + 0.42 * j, -0.42 * s, 0x532739, 0x862a19)
      })
    }
    for (let i = 0; i < 7; i++) {
      const x = s * (4.5 + 0.8 * sin(i * 2.1)),
        z = 618 - i * 1.82
      solid(x, z, 1.5, 1.33, 1.46)
      put(x, z, (k) => shard(k, 0, 0, 0, 0.73, 1.52, -s * 0.29, 0x4e2b3c, 0x842a19))
    }
  }
  // The bridge between the two original chambers is now enclosed.
  put(0, 555.5, (k) => {
    k.box('slate', 0x392730, 0, -0.26, 0, 12, 0.282, 9)
    for (const s of sides)
      for (let j = -1; j <= 1; j++)
        k.face('rock', 0x5e333c, [
          [s * 5.93, 0.026, 3 * j + 1.35 * s],
          [s * 5.93, 0.026, 3 * j - 1.35 * s],
          [s * (1.6 + sin(j + s)), 0.026, 3 * j + 0.7 * s],
        ])
  })
  for (const d of sides) slab('slate', dark, d * 6.55, 555.5, 1.36, 9, 11)
  slab('slate', iron, 0, 555.5, 14.44, 9, 1.11, 10.81)
  for (let i = 0; i < 3; i++) {
    const v = 552.4 + i * 3.09
    for (const s of sides) {
      solid(s * 4.28, v, 3.33, 1.17, 10.9, 6.64)
      put(0, v, (k) => {
        rod(k, 'metal', 0x682330, [s * 5.72, 6.93, 0], [s * 2.81, 10.78, 0], 0.87)
        rod(k, 'daylight', 0xf03527, [s * 5.57, 6.86, 0.44], [s * 2.66, 10.71, 0.44], 0.12)
      })
    }
  }
}

function commandMast(x, z) {
  solid(x, z, 2.93, 2.91, 19.64)
  put(x, z, (k) => {
    for (const d of sides) {
      for (const t of sides)
        rod(k, 'metal', iron, [1.38 * d, 0, 1.38 * t], [0.36 * d, 16, 0.36 * t], 0.14)
      for (let j = 0; j < 6; j++) {
        const u = 1.37 - j * 0.16,
          y = j * 2.51
        rod(k, 'metal', 0xc59c89, [u * d, y, u], [d * (u - 0.16), y + 2.51, -u + 0.16], 0.1)
        rod(k, 'metal', iron, [-d * u, y, u], [d * (u - 0.16), y + 2.51, u - 0.16], 0.1)
      }
    }
    k.box('metal', iron, 0, 15.48, 0, 2.32, 0.18, 2, { base: true })
    k.box('metal', iron, 0, 15.61, 0, 0.22, 3.77, 0.22)
    k.box('daylight', 0xf54a3c, 0, 19.39, 0, 0.37, 0.35, 0.37)
    k.at(
      0,
      14.29,
      0.98,
      0.56,
      () =>
        k.lathe(
          'metal',
          0xa6a9ae,
          0,
          0,
          0,
          [
            [0, 0],
            [0.92, 0.29],
            [1.89, 0.86],
            [1.74, 0.96],
            [0, 0.13],
          ],
          12,
        ),
      0.81,
    )
  })
}

export function coast() {
  crown()
  for (const s of sides) {
    for (const [i, [r, z]] of [
      [12, 629],
      [15.3, 649],
      [13, 666],
      [14.7, 688],
      [27, 681],
      [29, 657],
      [33, 636],
      [22, 623],
    ].entries()) {
      const x = s * r,
        h = 5.72 + 1.41 * sin(i * 2.33 + s)
      pineAt(x, 0, z, h)
    }
  }
  throat()
  commandMast(-31, 646)
  commandMast(29, 676)
  for (const d of sides) {
    for (let j = 0; j < 7; j++) {
      const z = 622 + j * 5.85
      put(d * 3.16, z, (k) => {
        k.box('slate', 0x625349, 0, 0.019, 0, 1.46, 0.024, 6.2, { yaw: 0.045 * sin(j * 2) })
        for (const s of sides)
          for (let n = 0; n < 7; n++)
            k.face('plain', 0x433c3f, [
              [s * 0.35 - 0.21, 0.049, n * 0.78 - 2.99],
              [s * 0.35 + 0.21, 0.049, n * 0.78 - 2.77],
              [s * 0.35 + 0.21, 0.049, n * 0.78 - 2.99],
            ])
      })
    }
    for (let j = 0; j < 10; j++) {
      const x = d * (6.29 + j * 0.69 + 1.12 * sin(j * 3.73 + d)),
        z = 624 + j * 3.92 + 0.76 * sin(j * 2.34)
      const f = 0.42 + 0.74 * (1 + cos(j * 4.73 + d)) * 0.5
      solid(x, z, 1.67 * f, 1.69 * f, 1.04 * f)
      put(x, z, (k) => {
        k.at(0, 0, 0, 0, () => {
          k.m.scale({ x: f, y: f, z: f })
          k.lathe(
            'slate',
            0x3d4342,
            0,
            0,
            0,
            [
              [1.28, 0],
              [0.91, 0.81],
              [0, 1.04],
            ],
            5,
          )
          for (let m = 0; m < 11; m++) {
            const a = (m * PI) / 5.5,
              u = sin(a) * 1.21,
              v = cos(a) * 1.22
            k.face('plain', m % 2 ? 0x566e32 : 0x678239, [
              [u - 0.18, 0.01, v],
              [u + 0.23, 0.01, v],
              [u + 0.41, 0.72 + 0.32 * sin(m), v + 0.1],
            ])
          }
        })
      })
    }
  }
}

// A fan of ash and cinder replaces the turf under the rock mouth. Emit
// the actual walking surface in strips so the outer edge breaks naturally.
put(0, 616, (k) => {
  const rand = random(seed + 346)
  const rim = []
  for (let j = -10; j <= 10; j++) {
    const x = j * 1.27
    const span = 48 + 3.1 * sin(j * 1.74) - 0.38 * j * j
    rim.push([
      [x, 0.024, -1],
      [x, 0.034, span * 0.27],
      [x, 0.029, span * 0.69],
      [x, 0.036, span],
    ])
  }
  for (let j = 0; j < 20; j++) {
    for (let i = 0; i < 3; i++) {
      const a = rim[j],
        b = rim[j + 1]
      k.face('rock', [0x392b32, 0x514045, 0x5a5046][i], [a[i], a[i + 1], b[i + 1], b[i]])
    }
  }
  for (let i = 0; i < 93; i++) {
    const x = (rand() - 0.5) * 17,
      z = rand() * 21
    const r = 0.07 + 0.31 * rand()
    const top = [x, 0.07 + r * 0.31, z]
    const a = [x - r, 0.02, z - r * 0.19],
      b = [x + r * 0.72, 0.02, z - r],
      c = [x + r, 0.02, z + r * 0.69]
    k.face('slate', 0x483841, [a, top, b])
    k.face('rock', 0x2c2331, [b, top, c])
    k.face('slate', 0x422833, [c, top, a])
  }
})

// Fractured overhangs keep the sky and square lintel out of the entrance.
for (const side of sides) {
  for (let i = 0; i < 10; i++) {
    const x = side * (0.49 + i * 1.13)
    const base = 7.98 + sin(i * 3.872 + side) * 0.42 - Math.max(0, i - 3) * 1.07
    const toe = 618.8 + sin(i * 4.2 + side) * 1.52
    solid(x, toe, 1.38, 2.4, base + 10, base - 0.44)
    put(x, toe, (k) => {
      k.lathe(
        'rock',
        i % 2 ? 0x453d3b : 0x382e38,
        0,
        base,
        0,
        [
          [0, 0],
          [0.93, 2],
          [1.27, 6],
          [0.87, 10],
        ],
        5,
      )
      k.lathe(
        'rock',
        0x261c26,
        0.43,
        base - 0.44,
        0.66,
        [
          [0, 0],
          [0.31, 1.72],
          [0.27, 4.63],
        ],
        4,
      )
    })
  }
}

// Coastal pines have a broad leeward side and spaced, flattened crowns.
// The lighter points sit above the shadowed lower line of each pad.
function pad(k, x, y, z, w, h, d, id, n) {
  const p = (i) => {
    const a = (i * 2 * PI) / n,
      r = 0.94 + 0.18 * sin(3 * a + id)
    return [x + w * r * sin(a), y + 0.14 * h * sin(2 * a + id), z + d * r * cos(a)]
  }
  for (let i = 0; i < n; i++) {
    const a = p(i),
      b = p(i + 1)
    k.face('plain', (i + id) % 3 ? 0x527c37 : 0x779239, [
      a,
      b,
      [x - 0.25 * w, y + 0.68 * h, z + 0.12 * d],
    ])
    k.face('plain', i % 2 ? 0x284932 : 0x2d5938, [b, a, [x + 0.08 * w, y - 0.38 * h, z]])
  }
}
