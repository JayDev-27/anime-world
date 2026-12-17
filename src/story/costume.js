import { joint, tau } from '../leaf/cast/sculpt.js'

// All trims are baked with the cloth. Only the loose ends need joints.
export function tailoring(s, rig, hero, trim) {
  const { head, body, limbs } = rig
  const { seam, lock, ball, panel, rings } = s
  const { role, hair } = hero
  const brass = 0xeab366,
    velvet = 0x302235
  const witness = role === 'witness',
    chief = role === 'commander'
  const strand = joint(head, 0, 0.216, 0.042, 'temple locks')
  const dark = witness ? 0x5f2c2c : chief ? 0x423b55 : 0x48282a
  // Break the hairline with overlapping curved locks and finer flyaways.
  for (let i = 0; i < 18; i++) {
    const f = i / 17,
      sign = chief ? -1 : 1
    const x = sign * (f - 0.5)
    const end = chief
      ? 0.178 + 0.05 * f
      : witness
        ? 0.153 + 0.021 * Math.cos(f * 6)
        : 0.117 + 0.094 * f
    const front = 0.144 - 0.037 * (2 * x) ** 2
    const path = [sign * (chief ? 0.046 : -0.061), 0.29, 0.066]
    const mid = [x * 0.145 - (chief ? 0.023 : 0.052), 0.244, 0.168]
    const tip = [x * 0.211, end + 0.019 * Math.sin(i * 4.4), front]
    lock(head, i % 4 === 0 ? dark : hair, path, mid, tip, 0.012, 0.005)
    lock(
      head,
      i % 3 === 1 ? trim : dark,
      path,
      [mid[0], mid[1], mid[2] + 0.008],
      [tip[0], tip[1] + 0.012, tip[2] + 0.003],
      0.001,
      0.0007,
    )
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const length = (witness ? 0.214 : chief ? 0.122 : side > 0 ? 0.17 : 0.262) - 0.01 * i
      lock(
        strand,
        i % 2 ? dark : hair,
        [side * 0.091, 0.012, 0.05],
        [side * (0.147 + 0.004 * i), -0.111, 0.052],
        [side * (0.105 + 0.005 * i), -length, 0.041 + 0.004 * i],
        0.005,
        0.003,
      )
    }
    if (chief || witness) {
      ball(head, brass, side * 0.132, 0.058, 0.041, 0.008, 0.007, 0.006)
      ball(head, witness ? 0x46c9b5 : 0xbc4753, side * 0.132, 0.042, 0.041, 0.005, 0.011, 0.005)
    }
  }
  if (chief) {
    // A folded mantle, embroidered border, high comb and linked brooch.
    for (const side of [-1, 1]) {
      const surface = (u, v, off = 0) => [
        side * (0.044 + 0.192 * u + 0.058 * v),
        0.469 - 0.153 * v + 0.044 * Math.sin(Math.PI * u) - 0.055 * u * u,
        0.173 - 0.096 * u * u + 0.018 * Math.sin(11 * u + v) + off,
      ]
      panel(body, 0x4b2342, 22, 9, surfaceWrapper(surface))
      for (const v of [0.07, 0.12, 0.93])
        seam(
          body,
          brass,
          Array.from({ length: 21 }, (_, i) => surface(i / 20, v, 0.004)),
          0.003,
        )
      for (let j = 0; j < 6; j++) {
        const [x, y, z] = surface((j + 0.5) / 6, 0.73, 0.008)
        ball(body, brass, x, y, z, 0.007, 0.012, 0.006)
      }
    }
    for (let i = -5; i <= 5; i++) {
      const a = 0.24 * i
      ball(
        head,
        brass,
        0.109 * Math.sin(a),
        0.272 + 0.064 * Math.cos(a),
        -0.046,
        0.005,
        0.031,
        0.008,
        -a,
      )
    }
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8
      ball(
        body,
        brass,
        0.03 * Math.cos(a),
        0.42 + 0.03 * Math.sin(a),
        0.187,
        0.011,
        0.025,
        0.009,
        a - Math.PI / 2,
      )
    }
    ball(body, 0x7c2029, 0, 0.42, 0.201, 0.021, 0.023, 0.011)
  } else if (witness) {
    // Folded shawl with paired loop fasteners and a plait along the hair.
    rings(
      body,
      0x174050,
      [
        [0.361, 0.115, 0.166],
        [0.427, 0.196, 0.156],
        [0.469, 0.197, 0.123],
        [0.498, 0.105, 0.118],
      ],
      0.039,
    )
    for (let j = 0; j < 5; j++) {
      seam(
        body,
        j === 1 || j === 4 ? trim : 0x38898b,
        [
          [-0.171, 0.453 + j * 0.01, 0.088],
          [-0.107, 0.402 + j * 0.013, 0.146],
          [-0.027, 0.37 + j * 0.016, 0.17],
          [0.105, 0.391 + j * 0.013, 0.146],
          [0.17, 0.443 + j * 0.01, 0.096],
        ],
        j === 1 ? 0.005 : 0.009,
      )
    }
    for (let j = 0; j < 16; j++) {
      const a = -0.19 + j * 0.097
      ball(
        head,
        j % 2 ? dark : hair,
        0.12 * Math.sin(a),
        0.262 - 0.075 * a,
        0.132 * Math.cos(a),
        0.014,
        0.009,
        0.011,
        j % 2 ? 0.43 : -0.61,
      )
    }
    for (let j = 0; j < 4; j++)
      ball(
        head,
        trim,
        0.123 + 0.012 * Math.cos(j * 1.57),
        0.176 + 0.012 * Math.sin(j * 1.57),
        0.056,
        0.009,
        0.009,
        0.01,
      )
    ball(head, brass, 0.123, 0.176, 0.067, 0.007, 0.007, 0.008)
  } else {
    // Asymmetric padded weather cape and leather satchel strap.
    const surface = (u, v, off = 0) => [
      -0.26 + 0.507 * u,
      0.453 - 0.111 * v + 0.046 * Math.sin(3.14 * u) - 0.041 * u,
      0.179 - 0.32 * (u - 0.5) ** 2 + 0.007 * Math.sin(19 * u + 3 * v) + off,
    ]
    panel(body, 0x293747, 40, 8, surfaceWrapper(surface))
    for (const v of [0.15, 0.78, 0.89])
      seam(
        body,
        v === 0.78 ? 0x936b43 : trim,
        Array.from({ length: 31 }, (_, i) => surface(i / 30, v, 0.005)),
        0.003,
      )
    const strap = (u, v) => [
      0.154 - 0.307 * v + 0.042 * u,
      0.478 - 0.41 * v,
      0.153 + 0.049 * Math.sin(v * Math.PI),
    ]
    panel(body, 0x603727, 6, 24, strap)
    for (const u of [0.09, 0.91])
      seam(
        body,
        0xc48449,
        Array.from({ length: 21 }, (_, i) => strap(u, i / 20)),
        0.0022,
      )
    for (let j = 0; j < 2; j++)
      seam(body, brass, [strap(0, 0.39 + j * 0.094), strap(1, 0.39 + j * 0.094)], 0.005)
    for (const { arm } of limbs)
      rings(
        arm,
        velvet,
        [
          [-0.136, 0.082],
          [-0.094, 0.088],
        ],
        0.019,
      )
  }
  return strand
}
function surfaceWrapper(point) {
  return (u, v) => point(u, v)
}
