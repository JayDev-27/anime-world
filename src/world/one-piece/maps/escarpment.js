import { hesitation } from './enies/layout.js'
import { cream, gold, iron, pi } from './kit.js'

// Vertical ledges set outside the walking envelope. Keep the central path open.
export function escarpment(k) {
  const { part, box, post, ball, rand, pick } = k
  function bluff(x, z, w, d, deep, cap) {
    const rock = pick([0x947658, 0x73624e, 0x645a50, 0x877159])
    part('cone', rock, x, cap - deep * 0.5, z, w, deep, d, rand() * 0.31, pi, 0.12 * (rand() - 0.5))
    part('cone', 0xb39968, x, cap - deep * 0.317, z, w * 0.91, deep * 0.536, d * 1.13, 0.274, pi)
    for (let i = 0; i < 3; i++) {
      const u = x + w * (rand() - 0.5) * 0.55,
        v = z + d * (rand() - 0.5) * 0.49
      ball(
        pick([0x54813c, 0x719844, 0x9fba4b]),
        u,
        cap - 0.29 - i * 0.36,
        v,
        w * 0.87,
        1.89 + i * 0.75,
        d * 0.84,
      )
    }
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 14; j++) {
      bluff(
        s * (12.94 + 4.36 * j),
        -42,
        8 + rand() * 5,
        9 + rand() * 6,
        33 + rand() * 18,
        1.44 + rand() * 0.54,
      )
      bluff(s * (12.94 + 4.36 * j), -185, 9 + rand() * 6, 12, 41 + rand() * 15, 1.64)
    }
    for (let j = 0; j < 22; j++) {
      if (j >= 1 && j <= 20) continue
      bluff(s * 72.8, -47 - j * 6.3, 9 + rand() * 5, 12, 32 + rand() * 20, 1.67)
    }
    // Clipped hedges and coppiced growth at the cliff lip.
    for (let j = 0; j < 36; j++) {
      const u = s * (11.61 + j * 1.653)
      part(
        'grove',
        pick([0x6ea235, 0x659d48, 0x517d36]),
        u,
        2.12,
        -42.23,
        1.42,
        0.74 + rand() * 0.98,
        1.28,
        j,
      )
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (9.03 + j * 3.51)
      post(cream, x, 8.28, -237.85, 0.612, 11.57, 0.612)
      for (const y of [3.16, 12.99]) post(gold, x, y, -237.85, 0.784, 0.436, 0.784)
    }
  }
  // Bedded limestone below the promenade. Vary the ledges in courses,
  // leaving the complete width of both gallery flights unobstructed.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 13; j++) {
      const z = -227.4 - j * 2.78
      for (let layer = 0; layer < 4; layer++) {
        const wave = Math.sin(j * 1.3 + layer + side)
        const x = side * (28.8 - layer * 0.42 + wave * 0.55)
        const y = -5.7 - 9 * layer + 0.65 * wave
        part('cone', [0x907c67,0x766556,0x8b7864,0x62584f][layer],
          x,y,z,5.6 + wave,11.4,5.3,j * 0.48,pi,side * 0.08)
        if (layer === 0) ball(0x617b40,x,-0.54,z,4.62,1.24,4.7)
      }
    }
  }
  // Ringed arch recesses and stained glass on the tower facade.
  for (let level = 0; level < 4; level++) {
    const w = 44 - level * 4
    const y = 14 + level * 13
    for (let j = -3; j <= 3; j++) {
      const x = (j * (w - 3)) / 7
      for (const s of [-1, 1]) {
        box(cream, x + s * 1.161, y + 6, -236.121, 0.153, 7.26, 0.41)
        box(gold, x + s * 0.548, y + 6, -236.091, 0.051, 7.08, 0.082)
      }
      box(iron, x, y + 9.53, -236.032, 2.274, 0.137, 0.189)
      box(gold, x, y + 1.54, -236.14, 0.581, 0.581, 0.22, 0, 0, pi / 4)
      part('arch', gold, x, y + 9.53, -236.09, 1.94, 1.82, 1.97)
    }
    box(iron, 0, y + 11.88, -236.28, w + 0.871, 0.192, 0.832)
    for (let j = -6; j <= 6; j++) box(cream, (j * w) / 13, y + 11.54, -236.041, 0.393, 0.931, 0.803)
  }
}

export function rearCrossing(k) {
  const { box, post, part, ball, sign } = k
  const stone = 0xefeddf,
    ash = 0x7991a0
  const rear=hesitation.center-hesitation.length/2
  for(const [a,b] of [[rear,-300.5],[-288.5,-274.5]]) box(ash,0,hesitation.beamY,(a+b)/2,hesitation.width,hesitation.thickness,b-a)
  for(const [a,b] of [[-7,-5.49],[-1.83,7]])
    box(ash,(a+b)/2,hesitation.beamY,-268.25,b-a,hesitation.thickness,12.5)
  for (let j = 3; j < 31; j++) {
    if(j>=16 && j<=21) continue
    const z = -257.5 - j * 2
    for (let i = -3; i <= 3; i++)
      if(j>8 || (i!==-2 && i!==-1)) box((i + j) % 2 ? 0xc4ccd1 : 0xb8c2ca, i * 1.83, 2.5, z, 1.825, 0.08, 1.994)
    if(j<=8) {
      box(stone,-5.945,2.5,z,0.91,0.08,1.994)
      box(stone,-1.3725,2.5,z,0.915,0.08,1.994)
    }
    for (const s of [-1, 1]) {
      box(stone, s * 6.68, 2.592, z, 0.618, 0.426, 2.003)
      box(ash, s * 6.68, 2.824, z, 0.64, 0.068, 1.981)
      if (j % 4 === 1) {
        post(stone, s * 6.66, 1.216, z, 0.668, 4.21, 0.668)
        post(gold, s * 6.66, 3.25, z, 0.761, 0.112, 0.761)
        ball(iron, s * 6.66, 3.481, z, 0.546, 0.551, 0.546)
      }
    }
  }
  for (const z of [-262, -309]) {
    part('arch', stone, 0, 8.17, z, 13.25, 13.25, 36)
    part('arch', gold, 0, 8.17, z + 1.537, 13.21, 13.21, 3.87)
    for (const s of [-1, 1]) {
      box(stone, s * 7.15, 4.47, z, 2.08, 8.17, 3.22)
      for (const y of [3.12, 7.74, 8.29]) box(ash, s * 7.15, y, z, 2.32, 0.211, 3.43)
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * pi) / 16
        box(
          stone,
          s * 7.39 * Math.cos(a),
          8.17 + 7.39 * Math.sin(a),
          z,
          1.68,
          1.384,
          3.09,
          0,
          0,
          s * a,
        )
      }
    }
    ball(gold, 0, 15.23, z + 1.51, 1.67, 1.67, 0.64)
  }
  // Keep the threshold marked, with a full-width route under the arch.
  for (const s of [-1, 1]) {
    post(iron, s * 6.62, 3.22, -318.14, 0.32, 1.57, 0.32)
    ball(gold, s * 6.62, 4.05, -318.14, 0.39, 0.39, 0.39)
  }
  sign('GATES OF JUSTICE', 0, 12.58, -307.15, 8.53, 1.04)
}
