import * as nodes from './material-nodes.js'
import { saloon } from './coach.js'
import { traction } from './traction.js'
import { exhaust } from './exhaust.js'
import { railPassengers } from '../character/people.js'
import { railZ, coach } from './express.js'
import * as T from 'three'
import { kit, pi, cream, iron, gold, green, brick } from './kit.js'
import { stops } from './route.js'

export function railway(scene) {
  const { origin, box, post, ball, beam, sign, finish } = kit(scene)
  for (const [i, x] of stops.entries()) {
    origin(x, 2.54, 90, pi)
    for (let k = -16; k <= 16; k += 8) {
      for (const z of [-2, 6]) {
        post(iron, k, 2.9, z, 0.25, 5.8, 0.25)
        post(gold, k, 0.44, z, 0.48, 0.88, 0.48)
        for (const s of [-1, 1]) beam(iron, [k, 4, z], [k + s * 1.6, 5.7, z], 0.14)
      }
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 12,
          b = ((j + 1) * pi) / 12
        beam(
          green,
          [k, 5.6 + 3 * Math.sin(a), 2 + 5 * Math.cos(a)],
          [k, 5.6 + 3 * Math.sin(b), 2 + 5 * Math.cos(b)],
          0.28,
        )
      }
    }
    // Glazed canopy pendants, brass rosettes and suspended route boards.
    for (const side of [-1, 1]) {
      for (const offset of [4, 12]) {
        const x = side * offset
        post(iron, x, 7.09, 2, 0.061, 2.78, 0.061)
        post(gold, x, 5.71, 2, 0.74, 0.12, 0.74)
        ball(0xffedbb, x, 5.37, 2, 0.55, 0.67, 0.55)
        post(gold, x, 5.03, 2, 0.23, 0.13, 0.23)
      }
      for (const z of [-2, 6]) {
        for (const offset of [8, 16]) {
          const x = side * offset
          post(gold, x, 4.68, z, 0.38, 0.16, 0.38)
          for (const s of [-1, 1]) {
            post(gold, x + s * 0.87, 5.28, z, 0.66, 0.13, 0.66, 0, pi / 2)
            post(green, x + s * 0.87, 5.28, z, 0.49, 0.15, 0.49, 0, pi / 2)
          }
        }
      }
      for (const x of [-13.9, -10.1]) post(iron, x, 6.71, 2, 0.059, 3.86, 0.059)
      sign(
        i ? '01  ·  WATER SEVEN' : '01  ·  ENIES LOBBY',
        -12,
        4.47,
        2 + side * 0.055,
        4.52,
        0.88,
        side > 0 ? 0 : pi,
      )
    }
    for (const z of [-2, 6]) box(iron, 0, 5.68, z, 35, 0.34, 0.38)
    for (let j = 0; j < 12; j++) {
      const a = ((j + 0.5) * pi) / 12
      box(
        j % 3 === 1 ? 0x90bcb8 : green,
        0,
        5.72 + 3 * Math.sin(a),
        2 + 5 * Math.cos(a),
        35,
        1.34,
        0.18,
        0,
        -Math.atan2(5 * Math.sin(a), 3 * Math.cos(a)),
      )
    }
    for (const s of [-1, 1]) {
      for (const z of [-2, 6])
        sign(i ? 'ENIES LOBBY' : 'BLUE STATION', 0, 4.42, z + s * 0.25, 7, 1.28, s === 1 ? 0 : pi)
      for (const k of [-12, 12]) {
        box(0x774733, k, 0.56, s * 2 + 2, 3, 0.18, 0.68)
        for (const a of [-1, 1]) box(iron, k + a, 0.31, s * 2 + 2, 0.13, 0.56, 0.5)
      }
    }
  }
  origin()
  // Start just past the canal arch. An arriving engine stops short of this end.
  for (let x = 12; x <= 796; x += 4) {
    for (const s of [-1, 1]) box(iron, x, 1, 96 + s * 1.07, 4.01, 0.19, 0.16)
    for (let i = 0; i < 4; i++) box(0x653b29, x + i - 1.5, 0.77, 96, 0.29, 0.3, 3.65)
    if (x % 16 === 0) for (const s of [-1, 1]) post(iron, x, 0.05, 96 + s, 0.53, 1.4, 0.53)
  }
  for (const x of [104, 240, 510, 660]) {
    post(brick, x, 4, 88, 1.9, 9, 1.9)
    post(cream, x, 6.5, 88, 2, 2, 2)
    ball(gold, x, 9, 88, 1.5, 1.5, 1.5)
  }
  origin(760, 0, 0)
  box(cream, 0, 0.8, 82.5, 62, 3.48, 21)
  box(cream, 0, 0.8, 46, 13, 3.48, 52)
  finish()
}

export function locomotive(scene) {
  const group = new T.Group()
  scene.add(group)
  const tools = kit(group)
  const { box, post, ball, sign, finish, part, beam } = tools
  const slide = saloon(group, tools)
  const drive = traction(group, tools)
  const brass = 0xeaa94b,
    enamel = 0x14634d,
    black = 0x172831
  box(black, 4, 2.22, 0, 13, 0.76, 3.4)
  post(enamel, 6, 3.74, 0, 2.65, 8.62, 2.65, 0, 0, pi / 2)
  for (let x = 2; x <= 10; x += 1.35) post(brass, x, 3.74, 0, 2.71, 0.14, 2.71, 0, 0, pi / 2)
  post(black, 10.38, 3.74, 0, 2.79, 0.39, 2.79, 0, 0, pi / 2)
  post(brass, 10.61, 3.74, 0, 2.15, 0.16, 2.15, 0, 0, pi / 2)
  post(black, 10.74, 3.74, 0, 1.94, 0.14, 1.94, 0, 0, pi / 2)
  ball(0xffe3a5, 10.8, 4, 0, 0.46, 0.72, 0.72)
  post(black, 8.91, 5.68, 0, 0.91, 2, 0.91)
  post(enamel, 8.91, 7.1, 0, 1.02, 2.72, 1.02)
  for (let i = 0; i < 6; i++) {
    const d = 1.08 + i * 0.15
    post(i % 5 === 0 ? brass : enamel, 8.91, 8.25 + i * 0.12, 0, d, 0.13, d)
  }
  for (let j = 0; j < 4; j++) post(brass, 8.91, 5.67 + 0.7 * j, 0, 1.06, 0.074, 1.06)
  for (const side of [-1, 1]) {
    beam(brass, [10.7, 1.16, side * 0.34], [13.4, 2.93, side * 0.21], 0.14)
    beam(enamel, [10.2, 2.9, side * 1.71], [13.4, 2.93, side * 0.21], 0.19)
    for (let i = 0; i < 7; i++) {
      const x = 10.52 + i * 0.44,
        z = side * (1.6 - i * 0.222)
      beam(enamel, [x, 2.92, z], [10.1 + i * 0.18, 1.17, z], 0.117)
    }
    for (let i = 0; i < 7; i++) ball(brass, 2.65 + i * 1.13, 2.42, 1.78 * side, 0.14, 0.14, 0.14)
    for (const x of [3, 6.4, 10.1]) {
      post(enamel, x, 5.37, side * 0.32, 0.5, 0.72, 0.5)
      post(brass, x, 5.82, side * 0.32, 0.58, 0.15, 0.58)
      ball(brass, x, 5.88, side * 0.32, 0.46, 0.42, 0.46)
    }
    beam(brass, [2.2, 4.3, side * 1.38], [9.94, 4.3, side * 1.38], 0.084)
  }
  part('cone', brass, 7.28, 5.55, 0, 0.77, 0.79, 0.77)
  post(enamel, 7.28, 6.18, 0, 0.83, 0.11, 0.83)
  post(brass, 7.28, 5.91, 0, 0.088, 0.71, 0.088)
  post(black, 10.67, 5.12, 0, 0.78, 0.7, 0.78, 0, 0, pi / 2)
  ball(0xffecaa, 11.02, 5.12, 0, 0.33, 0.66, 0.66)
  ball(brass, 5, 5, 0, 1.46, 1.52, 1.46)
  box(enamel, 0, 4, 0, 4.1, 4, 3.68)
  box(black, 0, 6.04, 0, 4.7, 0.38, 4.29)
  box(brick, 10.4, 2, 0, 0.63, 0.5, 4.32)
  for (let j = 0; j < 3; j++) {
    const x = -8.1 - 11 * j
    box(black, x, 2.11, 0, 10.8, 0.58, 3.65)
    if (j !== 1) box(j === 0 ? enamel : 0x165657, x, 3.85, 0, 10.35, 3.4, 3.68)
    box(black, x, 5.64, 0, 10.9, 0.41, 4.12)
    // Raised roof ribs, service hatches and copper runs along the coaches.
    for (let k = -5; k <= 5; k++) box(0x365061, x + k, 5.87, 0, 0.09, 0.1, 4.16)
    for (const k of [-3, 0, 3]) {
      box(0x405868, x + k, 5.93, 0, 1.6, 0.2, 1.44)
      for (let j = 0; j < 8; j++) box(black, x + k - 0.62 + j * 0.18, 6.05, 0, 0.1, 0.064, 1.24)
    }
    for (const s of [-1, 1]) {
      post(brass, x, 5.97, s * 1.74, 0.088, 10.65, 0.088, 0, 0, pi / 2)
      for (let k = -5; k <= 5; k += 2) post(iron, x + k, 5.92, s * 1.74, 0.15, 0.26, 0.15)
      if (j === 1) continue
      box(brass, x, 3.49, s * 1.86, 10.4, 0.12, 0.09)
      for (const y of [2.51, 5.28]) {
        box(brass, x, y, s * 1.87, 10.38, 0.074, 0.086)
        for (let i = -10; i <= 10; i++)
          ball(brass, x + i * 0.49, y + 0.114, s * 1.93, 0.087, 0.087, 0.085)
      }
      if (j === 0) sign('WATER  7', x, 4.4, s * 1.89, 6, 1.3, s === 1 ? 0 : pi)
      else
        for (let k = -1; k <= 1; k++) {
          const at = x + k * 3.3
          for (const side of [-1, 1]) {
            const u = at + side * 0.557
            box(brass, u, 3.91, s * 1.91, 1.08, 1.31, 0.12)
            post(brass, u, 4.52, s * 1.92, 1.08, 0.13, 1.08, 0, pi / 2)
            box(black, u, 3.94, s * 2, 0.88, 1.13, 0.09)
            post(black, u, 4.5, s * 2, 0.88, 0.09, 0.88, 0, pi / 2)
            part('arch', 0xb78147, u, 4.5, s * 2.08, 0.89, 0.89, 0.76)
            box(0x497282, u, 4.15, s * 2.08, 0.7, 0.47, 0.04)
            box(brass, u, 4.04, s * 2.11, 0.8, 0.045, 0.044)
          }
          for (let i = 0; i < 9; i++)
            ball(brass, at + 1.53, 2.87 + i * 0.25, s * 1.93, 0.087, 0.087, 0.087)
        }
    }
  }
  for (const s of [-1, 1]) {
    box(brass, 0, 4.7, s * 1.87, 2.98, 1.9, 0.15)
    for (let j = -1; j <= 1; j++) box(black, j, 4.7, s * 1.99, 0.81, 1.59, 0.16)
    box(brass, 5.8, 3.14, s * 1.49, 8.8, 0.12, 0.12)
    for (const x of [-34, -32, -28, -26, -23, -21, -17, -15, -12, -10, -6, -4, -1, 1, 3, 5, 7, 9]) {
      post(black, x, 1.9, s * 1.4, 1.76, 0.45, 1.76, 0, pi / 2)
      post(brass, x, 1.9, s * 1.64, 1.27, 0.11, 1.27, 0, pi / 2)
      post(iron, x, 1.9, s * 1.73, 0.94, 0.12, 0.94, 0, pi / 2)
    }
  }
  finish()
  group.traverse((o) => {
    o.castShadow = false
  })
  // Camera-facing spray fades as it opens. Solid pebbles read as hail.
  const wake = new T.InstancedMesh(
    new T.PlaneGeometry(2, 2),
    nodes.railSpray({ transparent: true, depthWrite: false }),
    240,
  )
  wake.instanceColor = new T.InstancedBufferAttribute(new Float32Array(240 * 3), 3)
  wake.frustumCulled = false
  group.add(wake)
  const plume = exhaust(group)
  const animate = railPassengers(group, coach)
  const m = new T.Matrix4(),
    age = new T.Color()
  function update(trip, t, visible, near) {
    group.visible = visible
    if (!visible) return
    const { engine, dir, speed, doors } = trip
    group.position.set(engine, 0, railZ)
    group.rotation.y = dir === 1 ? 0 : pi
    slide(dir, doors)
    drive(dir * engine)
    plume(t, speed)
    animate(t, near)
    wake.visible = Math.abs(speed) > 0.5
    if (wake.visible) {
      for (let j = 0; j < wake.count; j++) {
        const f = (j * 0.618 + t * 1.6) % 1
        const width = (0.16 + Math.abs(speed) * 0.0055) * (0.55 + f * 1.5)
        const side = j % 2 ? 1 : -1
        m.makeScale(width, width, width).setPosition(
          9 - (j % 43) - f * speed * 0.14,
          0.35 + 4 * f * (1 - f) * (1 + Math.sin(j * 5) * 0.8),
          side * (1.4 + f * 2.24),
        )
        wake.setMatrixAt(j, m)
        wake.setColorAt(j, age.setScalar(f))
      }
      wake.instanceColor.needsUpdate = true
      wake.instanceMatrix.needsUpdate = true
    }
  }
  update.group = group
  return update
}
