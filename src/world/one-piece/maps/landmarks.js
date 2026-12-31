import { cream, gold, iron, pi } from './kit.js'
import { plots, office } from './landmark-plots.js'

const red = 0xb82938,
  navy = 0x18354b,
  timber = 0x6e3829,
  pale = 0xffe5bc,
  brass = 0xe9ae43,
  sides = [-1, 1]

// Five raised points share a small boss. The gable base lies on the inner pentagon.
export function star(k, x, y, z, r, c) {
  k.post(c, x, y, z, 0.79 * r, 0.086, 0.79 * r, 0, pi / 2)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5
    k.part(
      'gable',
      c,
      x - 0.3 * r * Math.sin(a),
      y + 0.3 * r * Math.cos(a),
      z,
      0.46 * r,
      0.7 * r,
      0.08,
      0,
      0,
      a,
    )
  }
}
function port(k, x, y, z, w) {
  for (const [i, c] of [iron, brass, navy, 0x29607a].entries())
    k.post(c, x, y, z + i * 0.057, w * (1 - i * 0.114), 0.13, w * (1 - i * 0.114), 0, pi / 2)
  for (let i = 0; i < 8; i++) {
    const a = (pi * i) / 4
    k.ball(
      cream,
      x + w * 0.415 * Math.sin(a),
      y + w * 0.415 * Math.cos(a),
      z + 0.135,
      0.055,
      0.055,
      0.052,
    )
  }
}
function entrance(k, z, paint) {
  const { box, ball, post } = k
  box(iron, 0, 1.5, z, 3, 3, 0.24)
  for (const s of sides) {
    box(paint, s * 0.634, 1.36, z + 0.143, 1.24, 2.72, 0.115)
    for (const y of [0.66, 1.97]) {
      box(timber, s * 0.634, y, z + 0.22, 0.98, 1.06, 0.05)
      box(paint, s * 0.634, y, z + 0.248, 0.84, 0.93, 0.03)
    }
    ball(gold, s * 0.165, 1.27, z + 0.29, 0.14, 0.14, 0.115)
    post(iron, s * 1.76, 2.34, z + 0.14, 0.28, 0.61, 0.28)
    post(0xffd272, s * 1.76, 2.34, z + 0.15, 0.3, 0.41, 0.3)
  }
}

function mansion(k) {
  const { box, part, post, ball, sign } = k
  const rose = 0xde8d83,
    glaze = 0x28647a
  box(rose, 0, 5.12, 0, 16, 10.24, 11.92)
  for (const y of [0.38, 4.52, 5.17, 9.84, 10.34]) {
    box(pale, 0, y, 0, 16.26, 0.29, 12.32)
    box(0xb36558, 0, y - 0.19, 0, 16.12, 0.1, 12.14)
  }
  for (const s of sides) {
    part('bay', rose, s * 8.01, 5, 0, 11.86, 9.84, 1, (s * pi) / 2)
    for (let j = -15; j <= 15; j++) box(j % 2 ? red : pale, j * 0.5, 4.86, s * 6, 0.485, 0.4, 0.19)
    for (const z of [-4.52, 4.6]) {
      const x = s * 6.6
      post(rose, x, 6, z, 3, 12, 3)
      for (const y of [0.42, 4.33, 5.05, 9.9, 11.7]) post(pale, x, y, z, 3.24, 0.27, 3.24)
      for (let j = 0; j < 10; j++) {
        const a = (j * pi) / 5
        for (const y of [2.43, 7.61, 10.85])
          box(
            glaze,
            x + 1.49 * Math.sin(a),
            y,
            z + 1.49 * Math.cos(a),
            0.54,
            y > 10 ? 0.98 : 2.45,
            0.095,
            a,
          )
      }
      part('cone', red, x, 14.24, z, 3.87, 4.92, 3.87)
      post(brass, x, 16.88, z, 0.13, 1.05, 0.13)
      ball(brass, x, 17.42, z, 0.39, 0.39, 0.39)
    }
  }
  part('bay', rose, 0, 5, -5.99, 11, 9.48, 1, pi)
  for (const x of [-4, -2, 0, 2, 4]) {
    for (const y of [2.8, 8.18]) {
      if (y < 3 && Math.abs(x) < 3) continue
      post(glaze, x, y, 6.03, 1.46, 0.15, 1.62, 0, pi / 2)
      box(glaze, x, y - 1.08, 6.03, 1.46, 2.16, 0.16)
      part('arch', cream, x, y, 6.16, 1.75, 1.95, 2)
      for (const s of sides) post(pale, x + s * 0.865, y - 1.14, 6.18, 0.21, 2.44, 0.21)
      box(cream, x, y - 0.76, 6.134, 0.066, 2.88, 0.056)
      box(cream, x, y, 6.142, 1.5, 0.079, 0.052)
    }
  }
  for (const s of sides) {
    post(cream, s * 2.42, 2.17, 6.29, 0.54, 4.34, 0.54)
    for (const y of [0.34, 3.99]) post(pale, s * 2.42, y, 6.29, 0.78, 0.43, 0.78)
    box(cream, s * 5.82, 0.39, 6.37, 3.87, 0.78, 1.32)
    for (let i = 0; i < 9; i++) {
      const x = s * (4.2 + i * 0.4)
      ball(0x33704d, x, 0.99, 6.34, 0.77, 0.78, 0.93)
      ball(i % 2 ? red : cream, x, 1.25, 6.62, 0.25, 0.22, 0.26)
    }
  }
  box(pale, 0, 4.38, 6.4, 6.32, 0.32, 1.67)
  part('gable', cream, 0, 4.52, 6.42, 6.52, 1.6, 1.42)
  part('gable', rose, 0, 4.6, 7.15, 5.4, 1.19, 0.1)
  for (let i = -12; i <= 12; i++) post(cream, i * 0.415, 5.58, 6.41, 0.098, 0.87, 0.098)
  box(pale, 0, 6.05, 6.4, 10.71, 0.13, 0.19)
  post(rose, 0, 11.35, 0, 9.22, 2.34, 9.22)
  for (let i = 0; i < 24; i++) {
    const a = (i * pi) / 12
    box(navy, 4.61 * Math.sin(a), 11.39, 4.61 * Math.cos(a), 0.6, 1.53, 0.115, a)
  }
  post(pale, 0, 12.56, 0, 9.86, 0.35, 9.86)
  ball(red, 0, 12.44, 0, 9.73, 8.54, 9.73)
  for (let j = 0; j < 6; j++) part('arch', brass, 0, 12.48, 0, 9.58, 8.42, 2.51, (j * pi) / 6)
  post(cream, 0, 17.08, 0, 1.01, 1.64, 1.01)
  part('cone', red, 0, 18.39, 0, 1.4, 1.24, 1.4)
  ball(gold, 0, 19.18, 0, 0.42, 0.42, 0.42)
  entrance(k, 6, navy)
  sign('GALLEY-LA', 0, 3.51, 6.47, 4.24, 0.84, 0, '#17374c')
  sign('ICEBURG’S OFFICE', 0, 1.96, 6.29, 1.92, 0.32, 0, '#65352c')
}

function salvage(k) {
  const { box, post, ball, beam, sign } = k
  const yellow = 0xf5bc35,
    orange = 0xed6326
  box(timber, 0, 3.71, 0, 15.75, 7.43, 11.77)
  for (let j = 0; j < 19; j++) {
    const c = j % 3 ? yellow : 0xe8a129
    for (const s of sides) {
      box(c, 0, 0.19 + j * 0.39, s * 5.91, 15.88, 0.374, 0.13)
      box(c, s * 7.92, 0.19 + j * 0.39, 0, 0.13, 0.374, 11.91)
    }
  }
  for (let i = -4; i <= 4; i++) port(k, i * 1.69, 6.42, 6, 1.27)
  for (const s of sides) {
    for (let i = -2; i <= 2; i++)
      post(iron, 7.96 * s, 5.94, i * 1.96, 1.08, 0.15, 1.08, 0, 0, pi / 2)
    for (const x of [2.18, 7.6]) box(red, s * x, 2.52, 6.11, 0.37, 5.04, 0.27)
    for (const x of [3.18, 4.98, 6.78]) star(k, s * x, 4.04, 6.1, 0.84, x === 4.98 ? red : 0x188bc0)
    for (let j = 0; j < 4; j++) {
      const x = s * (4.83 + 0.76 * j)
      const h = 1.46 + (j % 3) * 0.55
      post(j % 2 ? 0x387489 : iron, x, h / 2, 6.52, 0.73, h, 0.73)
      for (const y of [0.16, h - 0.15]) post(brass, x, y, 6.52, 0.77, 0.1, 0.77)
      post(navy, x, h, 6.52, 0.56, 0.01, 0.56)
    }
    // Reclaimed palms stand in scrap bins inside the same collision strip.
    const x = s * 6.87
    beam(timber, [x, 1, 6.36], [x + s * 1.63, 6.4, 6.3], 0.32)
    for (let j = 0; j < 9; j++) {
      const a = (j * pi * 2) / 9
      ball(
        j % 2 ? 0x358344 : 0x71a940,
        x + s * 1.63 + Math.sin(a) * 1.17,
        6.35,
        6.3 + Math.cos(a) * 1.17,
        0.7,
        0.28,
        2.57,
        a,
        0.31,
      )
    }
  }
  // Raised, flared eaves sweeping up at each end.
  for (let i = -17; i <= 17; i++) {
    const t = i / 17,
      y = 7.58 + 0.87 * t ** 4
    box(i % 3 ? orange : 0xd5492a, i * 0.514, y, 0, 0.54, 0.32, 13.84, 0, 0, 0.39 * t ** 3)
    box(red, i * 0.514, y - 0.06, 6.93, 0.54, 0.46, 0.14, 0, 0, 0.39 * t ** 3)
  }
  box(iron, 0, 8.52, 6.42, 13.6, 1.92, 0.29)
  sign('FRANKY HOUSE', 0, 8.52, 6.6, 13.56, 1.87, 0, '#a0202a', '#fff1bf')
  box(red, 0, 5.39, 6.16, 16.53, 0.26, 0.76)
  for (const s of sides) star(k, s * 7.34, 8.53, 6.7, 0.91, brass)
  entrance(k, 6, red)
  sign('SHIP DISMANTLERS', 0, 3.54, 6.31, 4.28, 0.74, 0, '#244058')
}

function dock(k) {
  const { box, beam, part, post, sign } = k
  k.origin(-44, 2.54, 76.48)
  box(navy, 0, 6.68, -1.48, 18, 13.36, 2.96)
  for (let i = -10; i <= 10; i++)
    box(i % 3 ? 0x99402e : 0xaf5031, i * 0.702, 4.26, 0.09, 0.68, 8.52, 0.18)
  for (const s of sides) {
    for (const x of [2.6, 7.26, 8.51]) {
      box(x > 8 ? pale : iron, x * s, 5.56, 0.236, x > 8 ? 1.12 : 0.27, 11.12, 0.21)
      for (const y of [0.37, 3.1, 6.18, 8.36, 10.64])
        box(x > 8 ? cream : brass, x * s, y, 0.3, x > 8 ? 1.22 : 0.38, 0.18, 0.16)
    }
    for (const y of [0.38, 3.31, 6.19, 8.34]) {
      box(iron, 4.95 * s, y, 0.24, 4.66, 0.24, 0.16)
      for (let i = 0; i < 8; i++)
        post(brass, s * (2.92 + i * 0.58), y, 0.34, 0.108, 0.067, 0.108, 0, pi / 2)
    }
    for (const y of [0.56, 3.5])
      beam(timber, [s * 2.69, y, 0.233], [s * 7.2, y + 2.54, 0.233], 0.31)
    for (const x of [3.43, 4.94, 6.45]) port(k, s * x, 7.29, 0.24, 1.26)
    for (let i = 0; i < 6; i++)
      box(i % 2 ? gold : iron, s * (3.1 + i * 0.71), 0.92, 0.31, 0.35, 0.76, 0.1, 0, 0, -0.39)
  }
  box(cream, 0, 11.29, 0.05, 18.61, 3.71, 0.43)
  box(iron, 0, 13.31, 0, 18.94, 0.4, 1.57)
  part('arch', brass, 0, 3.6, 0.42, 5.07, 4.08, 2.75)
  entrance(k, 0.23, 0x8b3426)
  sign('DOCK  1', 0, 4.29, 0.56, 3.54, 1.14)
  sign('GALLEY-LA  •  SHIPYARD', 0, 11.24, 0.31, 15.54, 2.28, 0, '#f0ddba', '#173448')
  for (const y of [8.74, 9.36]) box(gold, 0, y, 0.23, 17.81, 0.13, 0.33)
  for (let i = -12; i <= 12; i++) box(i % 2 ? cream : red, i * 0.68, 9.06, 0.23, 0.67, 0.49, 0.15)
}

export function buildLandmarks(k, directory) {
  const door = directory.doors.find((d) => d.id === 523)
  door.face = { out: 0.18, size: { w: 2.54, h: 2.72, paint: 0x8b3426, trim: iron } }
  dock(k)
  for (const plot of plots) {
    k.origin(plot.x, 2.54, plot.z, plot.yaw)
    const civic = plot === office
    if (civic) mansion(k)
    else salvage(k)
    directory.register(k.frame(), plot.kind, 1, plot.id, 6.33)
    const entry = directory.doors.at(-1)
    entry.name = plot.name
    entry.face = { out: 0.02, size: { w: 2.54, h: 2.72, paint: civic ? navy : red, trim: iron } }
  }
  k.origin()
}
