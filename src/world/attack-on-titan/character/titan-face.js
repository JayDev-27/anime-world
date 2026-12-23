import { joint } from '../../naruto/character/sculpt.js'

export function portrait(head, studio) {
  const { ball, seam, lock, panel } = studio
  const dark = 0x341923
  const hair = joint(head, 0, 0.48, 0, 'fringe')
  const eyes = joint(head, 0, 0, 0, 'eyes')
  ball(head, 0xa8763a, 0, 0.107, -0.17, 0.5, 0.545, 0.44)
  for (const s of [-1, 1]) {
    const faceZ = (x, y) =>
      0.026 + 0.518 * Math.sqrt(Math.max(0.01, 1 - (x / 0.503) ** 2)) - 0.08 * y
    // Fit the sclera and the sockets to the curved cheek. Avoid round
    // eyeballs poking through the upper lid in the low-angle camera.
    for (const socket of [true, false]) {
      panel(socket ? head : eyes, socket ? dark : 0xdedcd3, 28, 8, (u, v) => {
        const x = socket ? 0.078 + 0.285 * u : 0.102 + 0.225 * u
        const y =
          (socket ? 0.056 : 0.034) * Math.sin(Math.PI * u) ** 0.68 * (v * 2 - 1) + u * 0.062 - 0.032
        return [x * s, y, faceZ(x, y) + (socket ? 0.014 : 0.037)]
      })
    }
    const z = faceZ(0.218, 0)
    ball(eyes, 0x1d232a, s * 0.218, -0.002, z + 0.043, 0.041, 0.038, 0.019, 0, 0, s * 0.4)
    ball(eyes, 0x87a9b0, s * 0.218, -0.002, z + 0.055, 0.033, 0.029, 0.014, 0, 0, s * 0.4)
    ball(eyes, 0x111820, s * 0.219, -0.002, z + 0.066, 0.018, 0.022, 0.009)
    ball(eyes, 0xfffae8, s * 0.209, 0.008, z + 0.075, 0.009, 0.009, 0.005)
    const line = (color, path, width) =>
      seam(
        head,
        color,
        path.map(([x, y, d]) => [x * s, y, faceZ(x, y) + d]),
        width,
      )
    line(
      dark,
      [
        [0.04, 0.02, 0.029],
        [0.16, 0.087, 0.026],
        [0.32, 0.145, 0.024],
        [0.433, 0.142, 0.018],
      ],
      0.024,
    )
    // The lower lid, a fold above the upper lid, the lashes and the brow.
    line(
      0x7a332f,
      [
        [0.085, -0.045, 0.03],
        [0.2, -0.078, 0.034],
        [0.32, -0.03, 0.03],
        [0.39, 0.05, 0.02],
      ],
      0.009,
    )
    line(
      0xb06a58,
      [
        [0.07, 0.06, 0.022],
        [0.19, 0.122, 0.026],
        [0.36, 0.148, 0.02],
      ],
      0.007,
    )
    for (let i = 0; i < 9; i++) {
      const u = 0.17 + i * 0.03
      line(
        dark,
        [
          [u, 0.066 + i * 0.008, 0.034],
          [u + 0.022, 0.086 + i * 0.009, 0.056],
        ],
        0.0035,
      )
    }
    for (let i = 0; i < 4; i++)
      line(
        i % 2 ? 0x8a5e2f : 0x74491f,
        [
          [0.065 + i * 0.012, 0.135 + i * 0.007, 0.028],
          [0.2, 0.176 + i * 0.007, 0.034],
          [0.335 - i * 0.02, 0.2 + i * 0.003, 0.024],
        ],
        0.0075 - i * 0.001,
      )
    // Uneven flyaways over a denser curved, center-parted cap.
    const strands = 58
    for (let i = 0; i < strands; i++) {
      const a = (i * 3.17) / strands,
        x = Math.sin(a),
        z = Math.cos(a)
      const len = 0.71 + 0.175 * Math.sin(i * 7.5 + s) + 0.115 * Math.sin(a)
      const axis = [s * z, 0, -x]
      lock(
        hair,
        [0xe3b565, 0xb98238, 0xdca652, 0xf6cf83, 0xc58f45][(i * 3) % 5],
        [s * 0.028, 0.219, z * 0.173],
        [s * (0.3 + x * 0.71), 0.48, z * 0.91],
        [s * (0.406 + 0.184 * x + 0.04 * Math.cos(i * 3.72)), -len, z * 0.463],
        0.062,
        0.05,
        axis,
      )
      if (i % 2 === 0)
        lock(
          hair,
          0xffdd87,
          [s * 0.089, 0.25, z * 0.226],
          [s * (0.39 + x * 0.69), 0.43, z * 0.88],
          [s * (0.441 + 0.215 * x), -0.39 - len * 0.41, z * 0.497],
          0.017,
          0.009,
          axis,
        )
    }
    for (let j = 0; j < 12; j++) {
      const k = j / 12
      lock(
        hair,
        j % 3 ? 0xedb354 : 0xf8d786,
        [s * 0.056, 0.197, 0.103],
        [s * (0.15 + 0.38 * k), 0.221, 0.898],
        [s * (0.24 + 0.25 * k), -0.249 - 0.603 * k, 0.521 - 0.084 * k],
        0.015,
        0.008,
      )
    }
    for (let j = 0; j < 14; j++) {
      const k = j / 13
      lock(
        hair,
        [0xb98238, 0xf0c878, 0xd9a44f][j % 3],
        [s * 0.021, 0.213, 0.21 - 0.06 * k],
        [s * (0.14 + 0.3 * k), 0.074 + 0.1 * k, 0.81],
        [s * (0.33 + 0.24 * k), -0.29 - 0.5 * k - 0.05 * Math.sin(j * 5), 0.49 - 0.15 * k],
        0.036,
        0.024,
      )
    }
    // The back falls in layers to the nape.
    for (let layer = 0; layer < 2; layer++)
      for (let j = 0; j < 12; j++) {
        const x = s * (0.02 + j * 0.044)
        lock(
          hair,
          [0xb07a35, 0xdca652, 0xc58f45, 0xecc377][(j + layer) % 4],
          [x * 0.2, 0.2, -0.06],
          [x * 1.35, 0.5 - layer * 0.12, -0.9 + Math.abs(x) * 0.36],
          [
            x * 1.18,
            -0.62 - 0.14 * Math.sin(j * 2.7 + layer) + layer * 0.2,
            -0.5 + Math.abs(x) * 0.28,
          ],
          0.07,
          0.04,
        )
      }
  }
  return { hair, eyes }
}
