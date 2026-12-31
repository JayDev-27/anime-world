import { joint, sides, studio, tau } from '../../naruto/character/sculpt.js'
import * as T from 'three/webgpu'
import { corpsFit } from './corps-cast.js'
import { blades } from './weapons.js'

// What each fighter wears besides hair and cloth, built on the joints every
// ally shares. Units are metres in the space of the joint. Head pieces hang from
// the head bone itself, 9 cm below the eyes, and body pieces
// from a joint at the height of the hips.
const paper = 0xf4ecdc,
  gold = 0xe0ae4c,
  ink = 0x1a1722

// Only the front of the belt shows. The coat covers the rest.
// `wide` and `deep` let it out for a bigger waist.
function belt({ rings, add }, hip, wide = 1, deep = 1) {
  const colour = paper,
    plate = gold,
    out = 0.121 * (deep - 1)
  const levels = [
    [0.028, 0.151, 0.119, -0.004],
    [0.036, 0.156, 0.124, -0.004],
    [0.066, 0.154, 0.122, -0.004],
    [0.074, 0.149, 0.117, -0.004],
  ]
  rings(
    hip,
    colour,
    levels.map(([y, w, d, z]) => [y, w * wide, d * deep, z]),
    0,
    -0.8,
    1.6,
  )
  add(hip, plate, new T.BoxGeometry(0.07, 0.05, 0.012).translate(0, 0.051, 0.121 + out))
  add(hip, ink, new T.BoxGeometry(0.046, 0.028, 0.014).translate(0, 0.051, 0.122 + out))
  // Belt loops, tongue and paired rivets share the buckle batch.
  add(hip, plate, new T.BoxGeometry(0.031, 0.005, 0.004).translate(-0.008, 0.051, 0.13 + out))
  for (const side of sides) {
    add(hip, 0xad9062, new T.BoxGeometry(0.008, 0.047, 0.012)
      .rotateY(side * 0.34).translate(side * 0.056 * wide, 0.051, 0.11 + out))
    add(hip, plate, new T.SphereGeometry(0.0035, 7, 5)
      .translate(side * 0.044 * wide, 0.051, 0.117 + out))
  }
}
// A band round the head at one height.
const band = ({ rings }, head, colour, y, high, w = 0.121, d = 0.137) =>
  rings(head, colour, [
    [y - high / 2, w, d, 0.004],
    [y, w + 0.004, d + 0.004, 0.004],
    [y + high / 2, w, d, 0.004],
  ])

const worn = {
  tanjiro({ add, seam }, { head }) {
    // A short branching mark follows the curve of the brow beneath the bangs.
    seam(head, 0x953842, [[0.02, 0.119, 0.115], [0.044, 0.136, 0.105],
      [0.05, 0.13, 0.103], [0.069, 0.15, 0.087]], 0.006)
    seam(head, 0xb54b46, [[0.039, 0.13, 0.107], [0.049, 0.153, 0.1],
      [0.043, 0.163, 0.097]], 0.0035)
    // Painted paper earrings.
    for (const s of sides) {
      const x = s * 0.112
      seam(
        head,
        gold,
        [
          [x, 0.036, 0.005],
          [x, 0.018, 0.007],
        ],
        0.0022,
      )
      add(head, paper, new T.BoxGeometry(0.003, 0.052, 0.03).translate(x, -0.008, 0.007))
      for (const k of [-1, 1])
        add(
          head,
          0xc23a32,
          new T.CylinderGeometry(0.009, 0.009, 0.002, 18)
            .rotateZ(Math.PI / 2)
            .translate(x + k * 0.0022, 0.003, 0.007),
        )
      for (let i = -2; i <= 2; i++)
        seam(
          head,
          0x3b4252,
          [
            [x + s * 0.0025, -0.007, 0.007],
            [x + s * 0.0025, -0.031, 0.007 + i * 0.0055],
          ],
          0.0009,
        )
    }
  },
  nezuko({ add, seam, ball, rings }, { head, hip }) {
    // Obi edged with two narrow cords and an overlapping knot at the back.
    band({ rings }, hip, 0x8d273e, 0.053, 0.092, 0.145, 0.117)
    for (const y of [0.017, 0.089])
      band({ rings }, hip, 0xe8b571, y, 0.008, 0.147, 0.12)
    for (const side of sides)
      ball(hip, 0xb54359, side * 0.055, 0.047, -0.126, 0.067, 0.055, 0.032, side * 0.29)
    const muzzle = new T.CylinderGeometry(0.0155, 0.0155, 0.098, 16).rotateZ(Math.PI / 2)
    add(head, 0x8fb04a, muzzle.translate(0, 0.012, 0.122))
    for (const s of sides) {
      for (const x of [0.016, 0.047])
        add(
          head,
          0x6d8c35,
          new T.TorusGeometry(0.0158, 0.0022, 6, 18)
            .rotateY(Math.PI / 2)
            .translate(s * x, 0.012, 0.122),
        )
      seam(
        head,
        0xc4364a,
        [
          [s * 0.044, 0.012, 0.122],
          [s * 0.1, 0.022, 0.066],
          [s * 0.112, 0.04, 0],
          [s * 0.07, 0.05, -0.1],
        ],
        0.0052,
      )
      // The bow on her right side, in the hair.
      ball(head, 0xff9fb6, -0.098 + s * 0.026, 0.172, 0.058, 0.03, 0.017, 0.011, s * 0.45, 0, -0.7)
    }
    ball(head, 0xe57a97, -0.1, 0.168, 0.062, 0.011, 0.012, 0.011)
  },
  zenitsu(s, { hip }) {
    belt(s, hip)
  },
  inosuke({ ball, lock, add }, { head, hip }) {
    // The boar's head, over his own.
    const fur = 0x8d8178,
      pale = 0xb7aa9c
    ball(head, fur, 0, 0.105, -0.004, 0.146, 0.158, 0.153)
    // Deep at the back, where the hair is folded away.
    ball(head, fur, 0, 0.07, -0.05, 0.14, 0.138, 0.125)
    ball(head, pale, 0, 0.055, 0.105, 0.088, 0.066, 0.078)
    ball(head, 0xd98f98, 0, 0.058, 0.176, 0.05, 0.038, 0.019)
    for (const s of sides) {
      ball(head, 0x5c3340, s * 0.018, 0.058, 0.193, 0.0075, 0.013, 0.005)
      ball(head, 0xf4f6f8, s * 0.071, 0.122, 0.112, 0.034, 0.03, 0.03, 0, 0, s * 0.45)
      ball(head, 0x4fb8dc, s * 0.075, 0.121, 0.127, 0.02, 0.021, 0.018, 0, 0, s * 0.45)
      ball(head, ink, s * 0.077, 0.12, 0.14, 0.009, 0.011, 0.007, 0, 0, s * 0.45)
      lock(
        head,
        fur,
        [s * 0.09, 0.2, 0],
        [s * 0.15, 0.26, -0.006],
        [s * 0.2, 0.31, 0.012],
        0.046,
        0.022,
      )
      lock(
        head,
        0xd98f98,
        [s * 0.1, 0.21, 0.014],
        [s * 0.15, 0.255, 0.012],
        [s * 0.185, 0.29, 0.02],
        0.026,
        0.011,
      )
      lock(
        head,
        0xf6efdf,
        [s * 0.05, 0.024, 0.148],
        [s * 0.088, 0.03, 0.176],
        [s * 0.09, 0.088, 0.172],
        0.011,
        0.011,
      )
      for (let i = 0; i < 6; i++)
        lock(
          head,
          i % 2 ? fur : pale,
          [s * 0.12, 0.13 - i * 0.03, 0.03 - i * 0.012],
          [s * 0.165, 0.1 - i * 0.03, 0.03 - i * 0.02],
          [s * 0.172, 0.05 - i * 0.026, 0.03 - i * 0.026],
          0.03,
        )
    }
    // Bristles along the crown and a ruff at the neck.
    for (let i = 0; i < 9; i++) {
      const a = 0.75 - i * 0.33
      lock(
        head,
        0x6d6159,
        [0, 0.105 + 0.15 * Math.cos(a), 0.148 * Math.sin(a)],
        [0, 0.105 + 0.19 * Math.cos(a - 0.12), 0.185 * Math.sin(a - 0.12)],
        [0, 0.105 + 0.215 * Math.cos(a - 0.34), 0.21 * Math.sin(a - 0.34)],
        0.026,
      )
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * tau
      lock(
        head,
        i % 2 ? fur : pale,
        [Math.sin(a) * 0.105, 0.012, Math.cos(a) * 0.105],
        [Math.sin(a) * 0.135, -0.03, Math.cos(a) * 0.13],
        [Math.sin(a) * 0.13, -0.075, Math.cos(a) * 0.125],
        0.032,
      )
    }
    // The pelt runs on over the neck and out to the shoulders.
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * tau
      const wide = 1 + 0.35 * Math.abs(Math.sin(a))
      lock(
        head,
        i % 2 ? fur : 0x7d7269,
        [Math.sin(a) * 0.09, -0.02, Math.cos(a) * 0.085 - 0.01],
        [Math.sin(a) * 0.115 * wide, -0.075, Math.cos(a) * 0.112 - 0.012],
        [Math.sin(a) * 0.135 * wide, -0.108 - 0.018 * (i % 3), Math.cos(a) * 0.134 - 0.014],
        0.036,
      )
    }
    // Pelt over the hips, tied with a cord.
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4,
        r = i < 20 ? 0 : 0.008
      lock(
        hip,
        i % 3 ? 0x8a5f42 : 0x6a4632,
        [(0.142 + r) * Math.sin(a), 0.07, (0.112 + r) * Math.cos(a)],
        [(0.176 + r) * Math.sin(a), 0.01, (0.145 + r) * Math.cos(a)],
        [(0.184 + r) * Math.sin(a), -0.105 - 0.03 * Math.sin(i * 1.7), (0.154 + r) * Math.cos(a)],
        0.034,
        0.012,
      )
    }
    add(
      hip,
      paper,
      new T.TorusGeometry(0.147, 0.009, 8, 40)
        .rotateX(Math.PI / 2)
        .scale(1, 1, 0.79)
        .translate(0, 0.075, 0),
    )
  },
  sound(s, { head, hip, limbs }) {
    const { ball, add, rings, seam } = s
    band(s, head, 0xc9cdd8, 0.148, 0.034, 0.126, 0.139)
    ball(head, 0xd8364f, 0, 0.15, 0.146, 0.021, 0.015, 0.008)
    for (const k of sides) {
      for (let i = 1; i < 4; i++) {
        const a = i * 0.36
        ball(
          head,
          i % 2 ? gold : 0xd8364f,
          k * 0.132 * Math.sin(a),
          0.15,
          0.004 + 0.144 * Math.cos(a),
          0.011,
          0.01,
          0.008,
        )
        const b = 0.75 + i * 0.22
        seam(
          head,
          gold,
          [
            [k * 0.131 * Math.sin(b), 0.136, 0.143 * Math.cos(b)],
            [k * 0.136 * Math.sin(b), 0.075 - i * 0.012, 0.147 * Math.cos(b)],
          ],
          0.0024,
        )
        ball(
          head,
          0xd8364f,
          k * 0.136 * Math.sin(b),
          0.066 - i * 0.012,
          0.147 * Math.cos(b),
          0.0055,
          0.011,
          0.0055,
        )
      }
      const { arm } = limbs.find((l) => l.s === k)
      for (const y of [-0.12, -0.17])
        rings(arm, gold, [
          [y - 0.012, 0.056],
          [y, 0.061],
          [y + 0.012, 0.056],
        ])
      add(arm, 0xd8364f, new T.OctahedronGeometry(0.012).translate(k * 0.061, -0.145, 0))
    }
    // The painted mark round his left eye.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * tau
      ball(
        head,
        0xc43a5a,
        0.05 + 0.031 * Math.cos(a),
        0.086 + 0.028 * Math.sin(a),
        0.112 - 0.012 * Math.cos(a),
        0.0042,
        0.0042,
        0.003,
      )
    }
    belt(s, hip, 1.04, 1.02)
  },
  butterfly(s, { head, hip }) {
    // Wings that hold the hair at the back.
    for (const k of sides)
      for (const [x, y, w, h, tilt, dye] of [
        [0.062, 0.18, 0.052, 0.036, 0.5, 0xb79be8],
        [0.05, 0.122, 0.038, 0.028, -0.45, 0x86d8cc],
      ]) {
        s.ball(head, ink, k * x, y, -0.142, w, h, 0.006, k * tilt)
        s.ball(head, dye, k * x, y, -0.146, w * 0.8, h * 0.76, 0.006, k * tilt)
        s.ball(head, 0xffffff, k * (x + w * 0.5), y + tilt * 0.026, -0.151, 0.007, 0.007, 0.003)
      }
    s.ball(head, ink, 0, 0.155, -0.146, 0.009, 0.04, 0.009)
    belt(s, hip)
  },
  love(s, { hip }) {
    belt(s, hip)
  },
  mist(s, { hip }) {
    belt(s, hip, 1.07, 1.12)
  },
  serpent(s, { head, body, hip }) {
    // Bandages over the mouth, and Kaburamaru round the neck.
    for (let i = 0; i < 5; i++)
      band(
        s,
        head,
        i % 2 ? 0xe3dfd8 : 0xf5f1ea,
        0.036 - i * 0.0115,
        0.0125,
        0.099 - i * 0.004,
        0.121 - i * 0.004,
      )
    const coil = []
    for (let i = 0; i <= 30; i++) {
      const a = -0.8 + i * 0.33
      coil.push([0.118 * Math.sin(a), 0.468 + 0.0022 * i, 0.012 + 0.108 * Math.cos(a)])
    }
    coil.push([-0.13, 0.55, 0.13], [-0.15, 0.6, 0.16])
    s.seam(body, 0xf3f1ec, coil, 0.0185)
    s.ball(body, 0xf8f6f1, -0.153, 0.612, 0.178, 0.022, 0.018, 0.034, 0, -0.1)
    for (const k of sides)
      s.ball(body, 0xc22f3e, -0.153 + k * 0.017, 0.62, 0.19, 0.0055, 0.0055, 0.0055)
    s.seam(
      body,
      0xc22f3e,
      [
        [-0.153, 0.605, 0.21],
        [-0.155, 0.602, 0.232],
      ],
      0.0018,
    )
    belt(s, hip)
  },
  stone(s, { head, body, hip }) {
    // Red prayer beads, and the old scar across the brow.
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * tau
      const front = Math.max(0, Math.cos(a))
      s.ball(
        body,
        i % 7 ? 0xa8323a : 0xd9b25c,
        0.176 * Math.sin(a) * (1 - 0.12 * front),
        0.492 - 0.185 * front ** 1.5,
        -0.012 + (0.14 + 0.07 * front) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.55,
        0.0245,
        0.0245,
        0.0245,
      )
    }
    s.seam(
      head,
      0xa96a55,
      [
        [-0.066, 0.138, 0.09],
        [-0.03, 0.146, 0.109],
        [0, 0.147, 0.113],
        [0.03, 0.146, 0.109],
        [0.066, 0.138, 0.09],
      ],
      0.0024,
    )
    belt(s, hip, 1.32, 1.42)
  },
  flame(s, { hip }) {
    belt(s, hip)
  },
  water(s, { hip }) {
    belt(s, hip)
  },
  wind(s, { hip, body }) {
    for (const [a, b] of [
      [
        [-0.07, 0.36, 0.1],
        [0.05, 0.27, 0.121],
      ],
      [
        [0.08, 0.33, 0.105],
        [0.0, 0.2, 0.121],
      ],
      [
        [-0.05, 0.2, 0.116],
        [0.04, 0.16, 0.117],
      ],
    ])
      s.seam(
        body,
        0xb97868,
        [a, a.map((v, i) => (v + b[i]) / 2 + (i === 2 ? 0.006 : 0)), b],
        0.0026,
      )
    belt(s, hip)
  },
}

/** Dress the joints. Returns what has to be thrown away with the body. */
export function gear(id, rig, live = true) {
  const fit = corpsFit(id)
  // Scale costume, mask, hands and scabbard together. The outer actor keeps
  // its roster scale for the camera, stride length and combat solver.
  rig.actor.userData.corpsFit = fit
  const shape = joint(rig.actor, 0, 0, 0, 'Fitted build')
  shape.scale.set(fit.breadth, 1, Math.sqrt(fit.breadth))
  shape.add(rig.hip, rig.actor.getObjectByName('Morphora · ' + id))
  const s = studio()
  const body = joint(rig.body, 0, -rig.body.position.y, 0, 'Body gear')
  if (id === 'tanjiro') belt(s, rig.hip)
  if (id === 'sound' || id === 'stone') {
    // Leather keepers bridge the coat and the weapons at both shoulders.
    const heavy = id === 'stone'
    for (const side of sides) {
      const x = side * (heavy ? 0.162 : 0.127)
      const z = heavy ? -0.19 : -0.151
      s.seam(body, 0x483236, [[x, 0.39, -0.08], [x, 0.365, z],
        [x * 0.65, 0.29, z - 0.014], [x * 0.24, 0.22, z]], 0.022)
      s.add(body, gold, new T.BoxGeometry(0.056, 0.024, 0.012)
        .rotateZ(-side * 0.45).translate(x * 0.86, 0.33, z - 0.028))
    }
  }
  worn[id]?.(s, { ...rig, body })
  s.bake()
  return blades(id, rig, live)
}
