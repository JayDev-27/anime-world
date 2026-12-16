import * as T from 'three'
import { joint, studio } from '../leaf/cast/sculpt.js'

// The owner's film at 36.4 seconds supplies the frontal design. Positions
// are in metres. Local +Y runs along the articulated arm segments.
export function femaleTitan(root) {
  const titan = joint(root, -1, 0, 7.4, 'annie')
  const torso = joint(titan, 0, 4.45, 0)
  const head = joint(torso, 0, 3.59, 0.32)
  const { ball, rings, seam, lock, bake } = studio()
  const skin = 0xe0a488,
    tendon = 0xffcfab,
    red = 0x9a2b2a,
    shadow = 0x541b21,
    black = 0x261522
  const gold = 0xf3b553
  rings(torso, shadow, [
    [-0.76, 0.46, 0.39],
    [-0.3, 1.01, 0.63],
    [0.07, 1.02, 0.64],
    [0.56, 0.75, 0.52],
    [1.13, 0.84, 0.65],
    [1.97, 1.36, 0.72],
    [2.46, 1.34, 0.55],
    [2.63, 0.85, 0.41],
    [2.89, 0.38, 0.36],
    [3.44, 0.32, 0.31],
  ])
  rings(torso, skin, [
    [-0.74, 0.2, 0.13, 0.32],
    [-0.35, 0.37, 0.14, 0.52],
    [0.42, 0.31, 0.13, 0.45],
    [0.62, 0.22, 0.12, 0.48],
  ])
  rings(head, skin, [
    [-0.58, 0.14, 0.21, 0.29],
    [-0.51, 0.27, 0.35, 0.18],
    [-0.22, 0.44, 0.5, 0.06],
    [0.08, 0.51, 0.53],
    [0.42, 0.48, 0.47],
    [0.62, 0.32, 0.32],
    [0.68, 0.01, 0.01],
  ])
  ball(head, 0xae6c35, 0, 0.14, -0.2, 0.625, 0.64, 0.563)
  ball(head, skin, 0, -0.1, 0.53, 0.07, 0.18, 0.079)
  ball(head, shadow, 0, -0.264, 0.528, 0.191, 0.027, 0.034)
  seam(
    head,
    black,
    [
      [-0.21, -0.27, 0.492],
      [0, -0.251, 0.568],
      [0.21, -0.27, 0.492],
    ],
    0.013,
  )
  for (const s of [-1, 1]) {
    // Eye sockets, lids and cheek bands sit on the tapered face.
    ball(head, shadow, s * 0.225, 0.009, 0.48, 0.23, 0.106, 0.067, s * 0.2, 0, s * 0.36)
    ball(head, 0xffefdb, s * 0.211, 0.01, 0.531, 0.128, 0.037, 0.031, s * 0.22, 0, s * 0.37)
    ball(head, 0x79acc1, s * 0.188, 0.009, 0.561, 0.034, 0.035, 0.019)
    ball(head, black, s * 0.188, 0.009, 0.58, 0.019, 0.03, 0.009)
    seam(
      head,
      black,
      [
        [s * 0.036, 0.033, 0.56],
        [s * 0.24, 0.181, 0.53],
        [s * 0.43, 0.135, 0.357],
      ],
      0.034,
    )
    lock(
      head,
      red,
      [s * 0.477, 0.039, 0.233],
      [s * 0.42, -0.24, 0.388],
      [s * 0.204, -0.42, 0.456],
      0.079,
    )
    seam(
      head,
      red,
      [
        [s * 0.4, -0.122, 0.384],
        [s * 0.32, -0.24, 0.448],
        [s * 0.245, -0.27, 0.512],
      ],
      0.018,
    )
    for (let i = 0; i < 12; i++) {
      const a = i * 0.263
      const x = s * Math.sin(a),
        z = Math.cos(a)
      lock(
        head,
        [gold, 0xefad52, 0xd7953c, 0xffce70][i % 4],
        [s * 0.041, 0.697, z * 0.21],
        [x * 0.86 + s * 0.36, 0.83, z * 0.87],
        [
          s * (0.42 + 0.185 * Math.sin(a)),
          0.17 * Math.cos(3 * a) - 0.35 - 0.103 * Math.sin(i * 4),
          z * 0.52,
        ],
        0.169,
        0.093,
        [s * z, 0, -Math.sin(a)],
      )
    }
    for (let i = 0; i < 3; i++) {
      lock(
        head,
        i === 0 ? 0xffdf92 : gold,
        [s * 0.035, 0.641, 0.113],
        [s * (0.16 + i * 0.16), 0.599, 0.721],
        [s * (0.38 + 0.065 * i), 0.15 - 0.24 * i, 0.449 - i * 0.067],
        0.072,
        0.039,
      )
    }
    seam(
      torso,
      tendon,
      [
        [s * 0.27, 3.38, 0.3],
        [s * 0.22, 2.86, 0.3],
        [s * 0.01, 2.33, 0.613],
      ],
      0.053,
    )
    ball(torso, 0xcd846f, s * 0.66, 2.02, 0.41, 0.666, 0.543, 0.438, s * 0.31)
    for (let i = 0; i < 8; i++) {
      const y = 1.83 + i * 0.047
      seam(
        torso,
        0x902d2a,
        [
          [s * 0.18, y, 0.701],
          [s * 0.53, y + 0.02, 0.845],
          [s * 0.91, y + 0.13, 0.807],
          [s * 1.23, y + 0.313, 0.502],
        ],
        0.008,
      )
    }
    for (let i = 0; i < 5; i++)
      seam(
        torso,
        i < 2 ? skin : 0xcb6351,
        [
          [s * 0.045, 2.38 - i * 0.147, 0.701],
          [s * 0.52, 2.56 - i * 0.147, 0.69 + i * 0.044],
          [s * 1.31, 2.419 - i * 0.042, 0.39],
        ],
        i < 2 ? 0.043 : 0.02,
      )
    for (let i = 0; i < 3; i++) {
      ball(
        torso,
        0xbd715c,
        s * 0.211,
        1.396 - i * 0.344,
        0.605 - i * 0.035,
        0.199,
        0.151,
        0.087,
        s * -0.14,
      )
      seam(
        torso,
        red,
        [
          [s * 0.02, 1.34 - i * 0.344, 0.665 - i * 0.035],
          [s * 0.237, 1.32 - i * 0.344, 0.687 - i * 0.035],
          [s * 0.408, 1.34 - i * 0.344, 0.536 - i * 0.031],
        ],
        0.027,
      )
      ball(
        torso,
        red,
        s * (0.742 - 0.071 * i),
        1.42 - i * 0.331,
        0.419,
        0.341,
        0.139,
        0.117,
        s * 0.52,
      )
      seam(
        torso,
        skin,
        [
          [s * 0.435, 1.31 - i * 0.31, 0.573],
          [s * 0.676, 1.389 - i * 0.31, 0.546],
          [s * (1.1 - i * 0.111), 1.67 - i * 0.36, 0.391],
        ],
        0.04,
      )
      seam(
        torso,
        skin,
        [
          [s * 0.38, -0.383 + i * 0.14, 0.609],
          [s * 0.64, -0.032 + i * 0.13, 0.581],
          [s * 0.974, 0.13 + i * 0.112, 0.31],
        ],
        0.046,
      )
    }
    const leg = joint(titan, s * 0.56, 4.43, 0)
    leg.rotation.set(s * 0.132, 0, s * 0.077)
    rings(leg, red, [
      [-4.43, 0.215, 0.22],
      [-3.82, 0.193, 0.221],
      [-3.23, 0.329, 0.361],
      [-2.76, 0.387, 0.38],
      [-2.25, 0.298, 0.356],
      [-1.76, 0.384, 0.429],
      [-0.81, 0.56, 0.57],
      [-0.25, 0.59, 0.547],
      [0.067, 0.347, 0.41],
    ])
    ball(leg, skin, 0, -1.04, 0.382, 0.326, 0.99, 0.168, s * 0.098)
    ball(leg, tendon, 0, -2.18, 0.332, 0.236, 0.318, 0.131)
    for (let i = -1; i <= 1; i++)
      seam(
        leg,
        shadow,
        [
          [i * 0.09, -0.23, 0.523],
          [i * 0.193, -0.78, 0.551],
          [i * 0.137, -1.45, 0.494],
          [i * 0.08, -1.91, 0.384],
        ],
        0.019,
      )
    seam(
      leg,
      skin,
      [
        [0, -2.39, 0.311],
        [s * 0.106, -3.11, 0.362],
        [0, -4.27, 0.226],
      ],
      0.075,
    )
    ball(leg, skin, 0, -4.234, 0.152, 0.292, 0.207, 0.51)
    for (let i = -2; i <= 2; i++) ball(leg, skin, i * 0.1, -4.33, 0.63, 0.062, 0.074, 0.147)
    ball(torso, red, s * 1.39, 2.303, 0.025, 0.536, 0.523, 0.526)
    for (let j = 0; j < 4; j++)
      seam(
        torso,
        skin,
        [
          [s * 0.96, 2.571, 0.292],
          [s * 1.358, 2.78 - j * 0.066, 0.223 + j * 0.091],
          [s * 1.823, 2.27 - j * 0.11, 0.249],
        ],
        0.028,
      )
  }
  function armPart(forearm) {
    const g = joint(titan)
    const w = forearm ? 0.357 : 0.419
    rings(g, red, [
      [-0.603, w * 0.48],
      [-0.46, w * 0.775],
      [-0.14, w],
      [0.17, w * 1.034],
      [0.39, w * 0.81],
      [0.57, w * 0.53],
    ])
    for (let i = 0; i < 11; i++) {
      const a = i * 0.571
      const line = (v, r, d) => [Math.cos(a + d) * r * w, v, Math.sin(a + d) * r * w]
      seam(
        g,
        i % 3 === 0 ? shadow : i % 2 ? skin : 0xd56852,
        [
          line(-0.51, 0.69, -0.34),
          line(-0.14, 1.01, -0.19),
          line(0.17, 1.04, 0),
          line(0.49, 0.73, 0.13),
        ],
        i % 3 === 0 ? 0.018 : 0.046,
      )
    }
    return g
  }
  function hand(fold) {
    const g = joint(titan)
    ball(g, red, 0, 0, 0, 0.357, 0.381, 0.318)
    for (let i = 0; i < 4; i++) {
      const y = (i - 1.5) * 0.173
      ball(
        g,
        skin,
        fold ? 0.246 : y,
        fold ? y : -0.345,
        0.141,
        fold ? 0.251 : 0.082,
        fold ? 0.105 : 0.32,
        0.161,
      )
      ball(g, tendon, fold ? 0.43 : y, fold ? y : -0.601, 0.15, 0.089, 0.088, 0.105)
    }
    ball(g, skin, 0.241, 0.187, 0.249, 0.128, 0.28, 0.135, -0.85)
    return g
  }
  const arms = [-1, 1].map((s) => ({
    s,
    upper: armPart(false),
    lower: armPart(true),
    hand: hand(s < 0),
    elbow: joint(titan),
  }))
  for (const a of arms) ball(a.elbow, red, 0, 0, 0, 0.319, 0.324, 0.322)
  bake()
  const shoulder = new T.Vector3(),
    dir = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  function bone(o, a, b) {
    o.position.lerpVectors(a, b, 0.5)
    o.scale.y = a.distanceTo(b)
    o.quaternion.setFromUnitVectors(up, dir.subVectors(b, a).normalize())
  }
  return (time, rise, swing) => {
    titan.position.y = -9.3 * (1 - rise)
    const breath = Math.sin(time * 2) * 0.025
    torso.rotation.x = 0.14 + breath + 0.61 * swing
    head.rotation.x = 0.33 - 0.47 * swing
    for (const arm of arms) {
      const { s, upper, lower, hand, elbow } = arm
      shoulder
        .set(s * 1.39, 2.303, 0.025)
        .applyQuaternion(torso.quaternion)
        .add(torso.position)
      const wrist = hand.position
      if (s < 0) wrist.set(-2.19 + 2.65 * swing, 8.04 + breath - 5.91 * swing, 1.93 + 2.28 * swing)
      else wrist.set(2.04, 3.17 + breath, 1.61 + 0.73 * swing)
      hand.rotation.z = s < 0 ? 0.42 - 0.83 * swing : 0.24
      const distance = shoulder.distanceTo(wrist)
      dir.subVectors(wrist, shoulder).normalize()
      const mid = elbow.position
      mid.set(s, -0.68, -0.23).addScaledVector(dir, -mid.dot(dir)).normalize()
      mid
        .multiplyScalar(Math.sqrt(Math.max(0.08, 4.23 - (distance * distance) / 4)))
        .add(shoulder)
        .addScaledVector(dir, distance / 2)
      bone(upper, shoulder, mid)
      bone(lower, mid, wrist)
    }
  }
}
