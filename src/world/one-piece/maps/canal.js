import * as T from 'three'
import { kit, iron, cream, gold, brick, green, pi } from './kit.js'

// A canal skiff is drawn by an original, fin-crested lagoon fish.
export function towFish(launch) {
  const body = new T.Group(),
    fin = new T.Group()
  launch.add(body)
  body.add(fin)
  const k = kit(body)
  const { ball, box, beam, post, part } = k
  const sea = 0x269b8f,
    back = 0x166877
  ball(sea, 0, 0.14, 0.24, 1.29, 0.91, 2.27)
  ball(cream, 0, -0.05, 0.08, 1.22, 0.79, 2.06)
  ball(sea, 0, 0.54, -0.41, 0.82, 1.21, 0.93, 0, 0.24)
  ball(cream, 0, 0.54, -0.55, 0.78, 1.02, 0.82, 0, 0.24)
  ball(sea, 0, 0.97, -0.74, 1.04, 0.77, 1.23)
  ball(cream, 0, 0.878, -1.06, 0.93, 0.448, 0.91)
  ball(iron, 0, 0.864, -1.31, 0.734, 0.05, 0.441)
  for (let i = 0; i < 7; i++) {
    const v = i / 6
    part(
      'cone',
      i % 2 ? 0xffaa43 : brick,
      0,
      1.33 - 0.75 * v ** 2,
      -0.81 + v * 0.96,
      0.177,
      0.446 - 0.103 * v,
      0.35,
      0,
      0.43,
    )
  }
  for (const s of [-1, 1]) {
    ball(cream, s * 0.431, 1.09, -0.99, 0.242, 0.264, 0.31)
    ball(iron, s * 0.5, 1.086, -1.04, 0.145, 0.179, 0.201)
    ball(0xfffbee, s * 0.552, 1.137, -1.072, 0.039, 0.061, 0.054)
    ball(gold, s * 0.502, 1.18, -0.52, 0.204, 0.25, 0.613, 0, -0.38, s * 0.6)
    for (let j = 0; j < 6; j++)
      ball(0x94dcc7, s * (0.564 - 0.017 * j), 0.34, 0.035 + j * 0.145, 0.079, 0.119, 0.088)
    ball(back, s * 0.568, 0.14, 0.42, 0.424, 0.106, 0.99, s * 0.42)
    box(iron, s * 0.416, 0.389, 0.277, 0.112, 0.495, 0.156, 0, 0, s * 0.35)
    ball(gold, s * 0.517, 0.44, 0.277, 0.108, 0.114, 0.117)
    beam(0xc88d55, [s * 0.517, 0.44, 0.277], [s * 0.31, 0.63, 1.82], 0.044)
  }
  post(brick, 0, 0.736, -0.521, 0.919, 0.14, 0.926, 0, 0.23)
  ball(gold, 0, 0.792, -0.072, 0.161, 0.145, 0.082)
  k.finish()
  const f = kit(fin)
  for (const s of [-1, 1]) f.ball(back, 0.19 * s, 0.045, 0.376, 0.34, 0.12, 0.926, s * 0.56)
  f.finish()
  fin.position.z = 1.13
  return (active, t) => {
    body.visible = active
    if (!active) return
    body.position.set(0.1 * Math.sin(t * 2.8), 0.027 * Math.sin(t * 4), -4.21)
    body.rotation.y = 0.078 * Math.cos(t * 2.8)
    fin.rotation.y = 0.51 * Math.sin(t * 5.6)
  }
}

export const nearLift = (p, boat) =>
  boat ? boat.center === 0 && p.z <= 4.5 : Math.abs(p.x) < 5.5 && p.z <= -3 && p.z >= -10

export function waterLift(scene) {
  const k = kit(scene)
  const base = new T.Group()
  scene.add(base)
  for (const s of [-1, 1]) {
    for (let j = 0; j <= 6; j++) {
      const x = s * 3.09,
        z = -10.7 - j * 3.39,
        h = 4.3 + 3.26 * j
      k.post(iron, x, h * 0.5, z, 0.285, h, 0.285)
      k.post(gold, x, h - 0.3, z, 0.395, 0.29, 0.395)
      k.ball(cream, x, h + 0.04, z, 0.42, 0.42, 0.42)
      if (j < 6) k.beam(iron, [x, h - 0.83, z], [x, h + 2.43, z - 3.39], 0.194)
    }
  }
  k.sign('WATER LIFT', 0, 3.82, -10.42, 5.5, 0.84)
  k.finish()
  const deck = kit(base)
  deck.box(green, 0, -0.28, 0, 5.85, 0.55, 5.8)
  deck.box(0x4bbec8, 0, -0.027, 0, 5.54, 0.06, 5.4)
  for (const s of [-1, 1]) {
    deck.box(cream, 2.67 * s, 0.026, 0, 0.31, 0.16, 5.73)
    deck.box(gold, 2.67 * s, 0.92, 0, 0.089, 0.097, 5.68)
    for (let i = -3; i <= 3; i++) deck.post(iron, 2.67 * s, 0.51, i * 0.83, 0.058, 0.882, 0.058)
  }
  deck.finish()
  return (lift, camera) => {
    const v = T.MathUtils.smoothstep(lift?.time ?? 0, 0, 5.7)
    base.position.set(0, 2.57 + 19.46 * v, -10.7 - 20.34 * v)
    if (!lift) return
    camera.position.copy(base.position)
    camera.position.y += 1.76
    // Face north up the spillway so the third-person camera stays south of the
    // waterfall in open air instead of behind the falling sheet.
    camera.rotation.set(-0.08 + 0.14 * v, 0.28 * Math.sin(pi * v), 0, 'YXZ')
  }
}
