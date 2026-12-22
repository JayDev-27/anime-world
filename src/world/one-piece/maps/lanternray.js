import * as T from 'three'
import { kit, cream, gold, iron } from './kit.js'

// Lanternray: an original canal mount. A broad ray carries a saddle deck and
// signals with a lamp on its tail. Each wing is hinged in three spans, so one
// travelling wave runs from the shoulder to the tip.
const coral = 0xe0705a,
  dusk = 0x7d3b5c,
  shell = 0xf6d9b8
const spans = [
  { width: 0.62, chord: 1.72, sweep: 0 },
  { width: 0.52, chord: 1.18, sweep: 0.16 },
  { width: 0.42, chord: 0.62, sweep: 0.3 },
]

export function wingWave(time, span, pace) {
  return (0.1 + 0.15 * pace) * (0.55 + span * 0.42) * Math.sin(time * (1.7 + pace * 2.1) - span * 0.85)
}

export function lanternray({ saddle = true, tint = coral } = {}) {
  const root = new T.Group()
  root.name = 'Lanternray'
  const body = new T.Group()
  root.add(body)
  const k = kit(body)
  k.ball(tint, 0, 0.1, 0, 1.26, 0.56, 2.3)
  k.ball(cream, 0, -0.03, -0.04, 1.14, 0.46, 2.14)
  k.ball(dusk, 0, 0.29, 0.12, 0.5, 0.19, 1.66)
  k.ball(tint, 0, 0.13, -0.98, 0.98, 0.42, 0.72)
  for (const s of [-1, 1]) {
    // Raised eyes sit wide on the brow; paddles curl beside the mouth.
    k.ball(dusk, s * 0.37, 0.33, -1.06, 0.25, 0.23, 0.29)
    k.ball(shell, s * 0.42, 0.37, -1.13, 0.17, 0.17, 0.19)
    k.ball(iron, s * 0.45, 0.38, -1.19, 0.095, 0.115, 0.1)
    k.ball(cream, s * 0.47, 0.415, -1.232, 0.03, 0.034, 0.024)
    k.ball(tint, s * 0.31, 0.05, -1.4, 0.15, 0.13, 0.46, s * 0.24)
    for (let i = 0; i < 4; i++) k.ball(shell, s * 0.33, 0.33 - i * 0.012, 0.05 + i * 0.24, 0.1, 0.05, 0.13)
  }
  if (saddle) {
    k.box(0x6a3e2c, 0, 0.42, 0.18, 0.78, 0.09, 1.16)
    k.box(0x2f6f78, 0, 0.49, 0.22, 0.66, 0.08, 0.9)
    for (const s of [-1, 1]) {
      k.box(gold, s * 0.39, 0.47, 0.18, 0.04, 0.1, 1.18)
      k.beam(0xc99a63, [s * 0.36, 0.5, -0.3], [s * 0.3, 0.22, -1.02], 0.034)
    }
    k.post(gold, 0, 0.62, -0.34, 0.055, 0.32, 0.055)
    k.post(gold, 0, 0.78, -0.34, 0.055, 0.44, 0.055, 0, 0, Math.PI / 2)
  }
  k.finish()

  const wings = []
  for (const side of [-1, 1]) {
    let parent = body,
      reach = 0.46
    for (const [i, { width, chord, sweep }] of spans.entries()) {
      const hinge = new T.Group()
      hinge.position.set(side * reach, i ? 0 : 0.1, i ? sweep * 0.55 : 0)
      parent.add(hinge)
      const w = kit(hinge)
      w.ball(i === 2 ? dusk : tint, side * width * 0.46, 0, 0, width * 1.32, 0.2 - i * 0.045, chord)
      w.ball(cream, side * width * 0.44, -0.035, 0, width * 1.2, 0.15 - i * 0.034, chord * 0.92)
      w.ball(shell, side * width * 0.5, 0.075 - i * 0.017, 0.05, width * 0.42, 0.06, chord * 0.3)
      w.finish()
      wings.push({ hinge, side, span: i })
      parent = hinge
      reach = width * 0.86
    }
  }

  const tail = []
  let parent = body
  for (let i = 0; i < 5; i++) {
    const link = new T.Group()
    link.position.set(0, i ? 0 : 0.12, i ? 0.4 : 1.02)
    parent.add(link)
    const t = kit(link)
    t.ball(i % 2 ? dusk : tint, 0, 0, 0.2, 0.2 - i * 0.027, 0.16 - i * 0.02, 0.52)
    if (i === 4) {
      t.post(gold, 0, 0.1, 0.42, 0.17, 0.05, 0.17)
      t.part('glass', 0xffd67a, 0, 0.25, 0.42, 0.21, 0.26, 0.21)
      t.post(gold, 0, 0.4, 0.42, 0.17, 0.05, 0.17)
    }
    t.finish()
    tail.push(link)
    parent = link
  }

  root.traverse((node) => (node.castShadow = false))
  return {
    root,
    pose(time, pace = 1) {
      for (const { hinge, side, span } of wings) hinge.rotation.z = side * wingWave(time, span, pace)
      for (const [i, link] of tail.entries()) {
        link.rotation.y = 0.13 * Math.sin(time * 2.2 - i * 0.7)
        link.rotation.x = -0.09 - 0.03 * Math.sin(time * 1.4 - i * 0.5)
      }
      body.position.y = 0.035 * Math.sin(time * 1.9)
      body.rotation.x = 0.022 * Math.sin(time * 1.9 + 0.8)
    },
  }
}
