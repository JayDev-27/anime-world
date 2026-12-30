import { Vector3 } from 'three'
import { sides, tone, tau } from '../../../shared/cast/sculpt.js'
import { familiar } from '../../../shared/combat/familiar.js'
import { feline } from '../../../shared/combat/cat.js'
import { craft } from '../../../shared/combat/workshop.js'
import { books, libraries } from './grimoire-effects.js'

const gold = 0xd0a457, pale = 0xffebbd, red = 0x962431, dark = 0x211e30
const dial = familiar((joint, part) => {
  const axis = joint()
  const face = part(axis)
  for (const [r, w] of [[1000, 9], [961, 3], [814, 7], [727, 3], [237, 4], [108, 9]]) {
    face.loop(gold, [0, 0, 0], r, r, w, 'xy', 80)
  }
  for (let j = 0; j < 60; j++) {
    const a = j * tau / 60, s = Math.sin(a), c = Math.cos(a)
    const heavy = j % 5 === 0
    face.box(heavy ? pale : gold, [s * 889, c * 889, 0], [heavy ? 27 : 8, heavy ? 129 : 53, 11],
      0, [0, 0, -a])
    if (!heavy) continue
    face.box(gold, [s * 694, c * 694, 0], [67, 67, 14], 3, [0, 0, -a + 0.78])
    const b = (j + 15) * tau / 60
    face.tube(gold, [[s * 591, c * 591, 0], [Math.sin(b) * 591, Math.cos(b) * 591, 0]], 4.5, 4)
  }
  const hour = joint(axis), minute = joint(axis)
  for (const [hand, len, z, w] of [[hour, 502, 23, 41], [minute, 804, 41, 23]]) {
    const p = part(hand)
    p.tube(pale, [[0, -149, z, w * 0.76, 8], [0, 31, z, w, 9],
      [0, len - 134, z, w * 0.82, 6], [0, len - 91, z, w * 1.69, 8], [0, len, z, 1, 1]],
      1, 7, { axis: [1, 0, 0] })
  }
  face.ball(0xffb844, [0, 0, 51], [63, 63, 17])
  return (time) => {
    hour.rotation.z = -0.87 - time * tau / 12
    minute.rotation.z = 1.07 - time * tau
  }
}, 0x5a3811)

const chain = familiar((joint, part) => {
  const links = [], axis = joint()
  for (let i = 0; i < 38; i++) {
    const link = joint(axis)
    const p = part(link)
    p.loop(i % 5 === 0 ? gold : 0xa97849, [0, 0, 0], 97, 375, 22, 'xy', 14, 6)
    links.push(link)
  }
  const point = new Vector3(), step = new Vector3(), up = new Vector3(0, 1, 0)
  return (length, age, slack) => {
    point.set(0, 0, 0)
    for (const [i, link] of links.entries()) {
      const t = (i + 1) / links.length
      const r = slack * Math.sin(Math.PI * t)
      step.set((Math.sin(12 * t - age * 11) - 2.27) * r,
        r * (0.46 + 0.65 * Math.cos(t * 8.13 - age * 6.47)), length * t)
      link.position.lerpVectors(point, step, 0.5)
      step.sub(point)
      const d = Math.max(0.001, step.length())
      point.add(step)
      link.quaternion.setFromUnitVectors(up, step.multiplyScalar(1 / d))
      link.rotateY(i * Math.PI / 2)
      link.scale.y = 1.83 * d
    }
  }
}, 0x341c05)

const wing = (night) => familiar((joint, part) => {
  const s = night ? -1 : 1
  const spine = joint(), base = joint(spine), wrist = joint(base, s * 524, 445, -227)
  const ink = night ? 0x141225 : 0x56c485, edge = night ? 0xb12b3c : 0xbcffd3
  const humerus = part(base)
  humerus.tube(ink, [[0, 0, 0, 81], [s * 166, 301, -144, 92], [s * 525, 453, -226, 65]], 1, 13)
  const f = part(wrist)
  f.tube(edge, [[0, 0, 0, 54], [s * 387, 187, -59, 47], [s * 794, 284, -113, 1]])
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 86, y = -x * x * 0.00021 + x * 0.56
    const drop = 642 + (night ? 188 * Math.cos(i * Math.PI * 0.5) : 31 * Math.sin(i * 2.34))
    const vx = 237 + 23 * i
    f.tube(tone(ink, 0.74 + i * 0.021),
      [[s * x, y, -23, 81, 57], [s * (x + 96), y - 189, -81, 119, 41],
        [s * (x + vx * 0.72), y - drop * 0.74, -271, 77, 19], [s * (x + vx), y - drop, -429, 1, 1]],
      1, 8, { axis: [1, 0, 0] })
    f.tube(edge, [[s * x, y, -84, 14], [s * (x + 86), y - 186, -134, 17],
      [s * (x + vx), y - drop, -431, 1]], 1, 5)
  }
  return (age, open) => {
    base.rotation.set(0.14, s * (1 - open) * 1.21, s * 0.23 * Math.cos(age * 8.3))
    wrist.rotation.z = s * (0.24 * Math.cos(age * 8.3 - 1.13) - 0.84 * (1 - open))
  }
}, night ? 0x09000c : 0x135527)

const bud = familiar((joint, part) => {
  const disk = joint()
  const center = part(disk)
  center.ball(0xd0af58, [0, 0, 0], [166, 166, 87])
  const petals = []
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16
    const hub = joint(disk)
    const base = joint(hub)
    const p = part(base)
    const k = i % 2 ? 1 : 0.79
    p.tube(i % 2 ? 0xf6d795 : 0xffeddb, [[0, 64, 0, 37, 36], [0, 229, 14, 89, 39],
      [0, k * 476, 84, 132, 42], [0, k * 643, 101, 3, 4]], 1, 11, { axis: [1, 0, 0] })
    p.tube(0xd8ac67, [[0, 152, 42], [0, 317, 89], [0, k * 532, 129]], 8, 5)
    petals.push({ hub, base, a, k })
    center.ball(gold, [116 * Math.sin(a), 116 * Math.cos(a), 67], [29, 29, 29], null, 7)
  }
  return (open, phase) => {
    for (const { hub, base, a, k } of petals) {
      hub.rotation.z = a
      base.rotation.x = 1.27 - open * k * 1.21 + Math.sin(a + phase) * 0.11
    }
  }
}, 0x392203)

const lance = craft(({ rod, hoop }) => {
  rod(0x217798, 0.06, [0, 0, -0.61], [0, 0, 0.37])
  rod(0x81e1f9, 0.27, [0, 0, 0.25], [0, 0, 2.43], 16, 0.002)
  for (let i = 0; i < 17; i++) {
    const t = i / 17
    hoop(i % 2 ? 0xacfbff : 0x409ac4, 0.284 * (1 - t), 0.017 * (1 - t) + 0.006, [0, 0, 0.26 + t * 2.11])
  }
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8
    rod(0x91c9df, 0.087, [0.21 * Math.sin(a), 0.21 * Math.cos(a), 0.24],
      [0.38 * Math.sin(a), 0.38 * Math.cos(a), -0.24], 5, 0.003)
  }
})
const hoof = craft(({ rod, hoop, ball }) => {
  rod(dark, 0.34, [0, 0, -1.11], [0, 0, 0.17], 9, 0.19)
  rod(0x372945, 0.19, [0, 0, 0.17], [0, 0, 0.71], 9, 0.41)
  hoop(0x9268b4, 0.38, 0.049, [0, 0, 0.662])
  for (const s of sides) {
    ball(red, [0.19, 0.29, 0.078], [s * 0.2, 0, 0.718])
    rod(0x533a72, 0.083, [s * 0.22, 0, 0.21], [s * 0.54, 0.02, -0.73], 5, 0.001)
  }
})
const zephyr = craft(({ rod, block, hoop }) => {
  rod(0x5c9668, 0.031, [0, 0, -0.21], [0, 0, 0.11])
  block(0xc4e9a3, [0.47, 0.053, 0.067], [0, 0, 0.139])
  rod(0x90eb9e, 0.141, [0, 0, 0.17], [0, 0, 1.62], 5, 0.003)
  hoop(gold, 0.132, 0.011, [0, 0, 0.27])
  for (const s of sides)
    rod(0xf3ffd9, 0.043, [s * 0.12, 0, 0.17], [0, 0, 1.59], 5, 0.003)
})

export const gear = {
  items: {
    ...books, 'clover-dial': dial, 'dark-wing': wing(true), 'wind-wing': wing(false),
    'soul-link': chain, 'water-spear': lance, 'zephyr-edge': zephyr,
    'flower-face': bud, 'shadow-hoof': hoof, 'thread-cat': feline(0xea1b3e, 0x710917),
  },
  bags: {
    ...libraries, asta: [...libraries.asta, 'dark-wing'],
    'yuno-grinberryall': [...libraries['yuno-grinberryall'], 'wind-wing', 'zephyr-edge'],
    'noelle-silva': [...libraries['noelle-silva'], 'water-spear'],
    'magna-swing': [...libraries['magna-swing'], 'soul-link'],
    'julius-novachrono': [...libraries['julius-novachrono'], 'clover-dial'],
    'mimosa-vermillion': [...libraries['mimosa-vermillion'], 'flower-face', 'flower-face', 'flower-face'],
    'nacht-faust': [...libraries['nacht-faust'], 'shadow-hoof', 'shadow-hoof'],
    'vanessa-enoteca': [...libraries['vanessa-enoteca'], 'thread-cat'],
  },
}
