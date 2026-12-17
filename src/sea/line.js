import * as T from 'three'
import { kit, pi, cream, iron, gold, green, brick } from './kit.js'
import { stops } from './route.js'

export function railway(scene) {
  const { origin, box, post, part, ball, beam, sign, finish } = kit(scene)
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
  for (let x = 12; x <= 785; x += 4) {
    for (const s of [-1, 1]) box(iron, x, 1, 96 + s * 1.07, 4.01, 0.19, 0.16)
    for (let i = 0; i < 4; i++) box(0x653b29, x + i - 1.5, 0.77, 96, 0.29, 0.3, 3.65)
    if (x % 16 === 0) for (const s of [-1, 1]) post(iron, x, 0.05, 96 + s, 0.53, 1.4, 0.53)
  }
  for (const x of [104, 240, 510, 660]) {
    post(brick, x, 4, 102, 1.9, 9, 1.9)
    post(cream, x, 6.5, 102, 2, 2, 2)
    ball(gold, x, 9, 102, 1.5, 1.5, 1.5)
  }
  origin(760, 0, 0)
  box(cream, 0, 0.8, 82.5, 62, 3.48, 21)
  box(cream, 0, 0.8, 46, 17, 3.48, 55)
  for (const s of [-1, 1]) {
    box(iron, s * 8.34, 3.3, 47, 0.2, 0.26, 52)
    for (let z = 22; z < 74; z += 2) post(gold, s * 8.34, 2.89, z, 0.15, 1.05, 0.15)
    for (let i = 0; i < 5; i++) {
      const x = s * (10 + i * 11),
        z = 13 - i * 5,
        h = 30 - i * 3
      post(cream, x, h / 2, z, 10, h, 10)
      part('cone', green, x, h + 5, z, 13, 11, 13)
      for (let j = 0; j < 4; j++) {
        post(gold, x, h - 6 * j, z, 11, 0.66, 11)
        for (let k = 0; k < 9; k++) {
          const a = (k * pi * 2) / 9
          box(iron, x + Math.sin(a) * 5, h - 3 - 6 * j, z + Math.cos(a) * 5, 1.3, 3, 0.23, a)
        }
      }
      post(gold, x, h + 12, z, 0.2, 5, 0.2)
      box(0xffffff, x + 2, h + 13, z, 4, 2.4, 0.14)
    }
  }
  box(cream, 0, 22, 13, 24, 8, 9)
  box(green, 0, 10, 15, 12, 21, 1)
  for (let i = -5; i <= 5; i++) box(gold, i, 10, 15.65, 0.13, 20, 0.19)
  sign('ENIES  LOBBY', 0, 22, 17.64, 14, 3.1)
  post(0x9bb5b1, 0, 0, -31, 154, 3, 116)
  for (let i = -6; i <= 6; i++) {
    const h = 28 + (6 - Math.abs(i)) * 4
    box(cream, 10 * i, h / 2, -28, 10, h, 19)
    part('cone', green, 10 * i, h + 6, -28, 15, 15, 21)
  }
  finish()
}

export function locomotive(scene) {
  const group = new T.Group()
  scene.add(group)
  const { box, post, ball, sign, finish } = kit(group)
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
  post(brass, 8.91, 6.63, 0, 1.2, 0.21, 1.2)
  ball(brass, 5, 5, 0, 1.46, 1.52, 1.46)
  box(enamel, 0, 4, 0, 4.1, 4, 3.68)
  box(black, 0, 6.04, 0, 4.7, 0.38, 4.29)
  box(brick, 10.4, 2, 0, 0.63, 0.5, 4.32)
  for (let j = 0; j < 3; j++) {
    const x = -8.1 - 11 * j
    box(black, x, 2.11, 0, 10.8, 0.58, 3.65)
    box(j === 0 ? enamel : 0x96352c, x, 3.85, 0, 10.35, 3.4, 3.68)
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
      box(brass, x, 3.49, s * 1.86, 10.4, 0.12, 0.09)
      if (j === 0) sign('WATER  7', x, 4.4, s * 1.89, 6, 1.3, s === 1 ? 0 : pi)
      else
        for (let k = -4; k <= 4; k++) {
          box(cream, x + k, 4.45, s * 1.88, 0.94, 1.51, 0.13)
          box(0x284955, x + k, 4.45, s * 1.95, 0.79, 1.36, 0.1)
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
  const wake = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshBasicMaterial({
      color: 0xeaffff,
      transparent: true,
      opacity: 0.71,
      depthWrite: false,
    }),
    240,
  )
  wake.frustumCulled = false
  group.add(wake)
  const smoke = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshLambertMaterial({
      color: 0xe0ecef,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    }),
    22,
  )
  smoke.frustumCulled = false
  group.add(smoke)
  const m = new T.Matrix4()
  return (x, t, speed) => {
    group.position.set(x, 0, 96)
    for (let i = 0; i < 22; i++) {
      const f = (i / 22 + t * 0.41) % 1,
        r = (0.45 + f * 1.8) * (1 - f ** 6)
      m.makeScale(r, r, r).setPosition(
        8.91 - f * (3 + speed * 0.8),
        6.8 + f * 9,
        0.64 * Math.sin(9 * f + t),
      )
      smoke.setMatrixAt(i, m)
    }
    smoke.instanceMatrix.needsUpdate = true
    wake.visible = Math.abs(speed) > 0.5
    if (wake.visible) {
      for (let j = 0; j < wake.count; j++) {
        const f = (j * 0.618 + t * 1.6) % 1
        const width = 0.1 + Math.abs(speed) * 0.004
        const side = j % 2 ? 1 : -1
        m.makeScale(width * 2, width, width).setPosition(
          9 - (j % 43) - f * speed * 0.14,
          0.35 + 4 * f * (1 - f) * (1 + Math.sin(j * 5) * 0.8),
          side * (1.4 + f * 2.24),
        )
        wake.setMatrixAt(j, m)
      }
      wake.instanceMatrix.needsUpdate = true
    }
  }
}
