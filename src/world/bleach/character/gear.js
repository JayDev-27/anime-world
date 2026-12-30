import { Vector3 } from 'three'
import { sides, tone } from '../../../shared/cast/sculpt.js'
import { familiar } from '../../../shared/combat/familiar.js'
import { craft } from '../../../shared/combat/workshop.js'

const coal = 0x242032, bone = 0xe1d7ba, silver = 0xb2becb, crimson = 0x9d2135
const ice = 0x82d9f6, white = 0xfaffff, plum = 0xb85481, blush = 0xffccdd

// The separate plates pivot in the attack plane. Fit their centers to the
// curve and stretch the connecting axle, keeping the teeth the same width.
const whip = (skull) => familiar((joint, part) => {
  const plates = [], count = skull ? 19 : 16
  const spine = joint()
  for (let i = 0; i < count; i++) {
    const base = joint(spine)
    const tooth = part(base), thick = skull ? 213 + 68 * Math.sin(i / count * Math.PI) : 68
    const mid = skull ? 103 : 40
    const color = skull ? bone : silver
    tooth.tube(color, [[0, 0, 32, thick * 0.67, mid], [0, 0, 119, thick, mid],
      [0, 0, 728, thick * 0.81, mid], [0, 0, 905, thick * 0.64, mid * 0.71]],
    1, 10, { axis: [1, 0, 0], square: 0.63 })
    tooth.tube(skull ? crimson : coal, [[0, 0, -47, thick * 0.31, mid * 0.55],
      [0, 0, 1071, thick * 0.31, mid * 0.55]], 1, 9)
    for (const s of sides) {
      if (skull || s < 0) {
        tooth.tube(color, [[thick * 0.55 * s, 0, 515, 0.44 * thick, mid],
          [thick * 1.4 * s, 0, 257, 0.39 * thick, mid * 0.69],
          [thick * 1.97 * s, -49, -328, 2, 3]], 1, 9, { axis: [1, 0, 0] })
      }
      tooth.ball(coal, [s * thick * 0.47, mid * 0.88, 432], [0.13 * thick, 0.21 * mid, 93], null, 8)
    }
    plates.push(base)
  }
  const head = joint(spine)
  const jaw = joint(head, 0, -124, 11)
  if (skull) {
    const mask = part(head)
    mask.tube(bone, [[0, 31, -255, 164, 205], [0, 166, 21, 496, 397],
      [0, 124, 394, 391, 261], [0, 41, 751, 242, 113]], 1, 18, { axis: [1, 0, 0] })
    const lower = part(jaw)
    lower.tube(bone, [[0, 12, -36, 343, 124], [0, -97, 318, 279, 78],
      [0, -156, 726, 213, 83]], 1, 16, { axis: [1, 0, 0] })
    for (const s of sides) {
      mask.ball(coal, [s * 254, 227, 463], [102, 94, 58], [0, s * 0.81, s * 0.43])
      mask.ball(0xfd3b37, [s * 282, 216, 511], [48, 39, 28])
      for (let i = 0; i < 3; i++) {
        mask.lock(bone, [[s * 282, 381, 21 - 72 * i, 111, 112],
          [s * (391 + 99 * i), 541 - 195 * i, -338, 84, 93], [s * (573 + 133 * i), 781 - 186 * i, -611]])
      }
      for (let i = 0; i < 8; i++) {
        const x = s * (287 - i * 16), z = 231 + i * 63
        mask.lock(white, [[x, -26, z, 24, 32], [x, -149 - (i === 4 ? 101 : 12), z + 8]])
        lower.lock(white, [[x, -67, z - 24, 23, 25], [x, 56, z - 32]])
      }
    }
  }
  const start = new Vector3(), step = new Vector3(), forward = new Vector3(0, 0, 1)
  return (span, arc, lift, age, close) => {
    start.set(0, 0, 0)
    for (const [i, base] of plates.entries()) {
      const t = (i + 1) / count
      const r = Math.sin(t * Math.PI)
      const x = arc * r * Math.sin(t * 7.8 - age * 6.9)
      const y = lift * r + 0.21 * arc * Math.sin(t * 14 + age * 7.3) * r
      step.set(x, y, t * span).sub(start)
      const len = Math.max(0.001, step.length())
      base.position.copy(start)
      base.quaternion.setFromUnitVectors(forward, step.multiplyScalar(1 / len))
      base.scale.z = len
      start.set(x, y, t * span)
    }
    head.position.copy(start)
    head.quaternion.copy(plates.at(-1).quaternion)
    jaw.rotation.x = 0.93 - 0.87 * close
  }
})

const wings = familiar((joint, part) => {
  const back = joint()
  const pivots = []
  for (const s of sides) {
    const shoulder = joint(back, s * 88, 0, -91)
    const joint2 = joint(shoulder, s * 876, 392, -91)
    const arm = part(shoulder), tip = part(joint2)
    arm.tube(ice, [[0, 0, 0, 136], [s * 489, 391, -86, 171], [s * 891, 401, -98, 119]], 1, 9)
    for (let i = 0; i < 17; i++) {
      const outer = i > 6, k = i / 16
      const x = s * (112 + k * 1721 - (outer ? 876 : 0))
      const y = 399 * Math.sin(k * 2.87 + 0.12) - (outer ? 395 : 0)
      const z = outer ? -59 : -154
      const x1 = x + s * (16 + k * 609)
      const y1 = y - 810 + k * k * 371 - 211 * Math.cos(i * 2.37)
      const p = outer ? tip : arm
      p.tube(tone(ice, 0.67 + 0.35 * Math.sin(i * 7.61) ** 2),
        [[x, y, z, 113, 119], [0.74 * x + 0.26 * x1, y - 161, z - 24, 132, 91],
          [x1, y1, z - 46 - 254 * k, 1, 1]], 1, 5, { axis: [1, 0, 0], square: 0.71 })
      p.tube(white, [[x, y + 71, z - 67, 24], [x + 0.16 * (x1 - x), y - 108, z - 127, 22],
        [x1, y1, z - 57 - 254 * k, 2]], 1, 5)
      p.tube(0xbeeefe, [[x, y - 27, z, 97, 44], [x + s * 151, y + 186, z, 1, 1]], 1, 5)
    }
    pivots.push({ s, shoulder, joint2 })
  }
  return (open, phase) => {
    for (const { s, shoulder, joint2 } of pivots) {
      shoulder.rotation.set(0, s * (1.26 * (1 - open) + 0.18), s * (0.12 + Math.cos(phase) * 0.19))
      joint2.rotation.z = -s * (0.14 + 1.32 * (1 - open) + Math.cos(phase - 1.86) * 0.23)
    }
  }
}, 0x285169)

const cat = familiar((joint, part) => {
  const root = joint(null, 0, 235, 0), torso = part(root)
  torso.ball(coal, [0, 0, 0], [94, 104, 259], null, 19)
  const neck = joint(root, 0, 109, 223), head = part(neck)
  head.ball(coal, [0, 0, 0], [117, 96, 104], null, 20)
  const legs = []
  for (const s of sides) {
    head.lock(coal, [[s * 72, 57, -17, 41, 53], [s * 98, 153, 16]])
    head.lock(0x824650, [[s * 75, 67, 23, 27, 12], [s * 93, 136, 18]])
    head.ball(0xf8bf49, [s * 46, 3, 89], [24, 19, 11], [0, s * 0.55, s * 0.21])
    head.ball(0x0c0810, [s * 46, 3, 99], [5, 17, 5])
    for (const t of sides) {
      const bone = joint(root, s * 57, -6, t * 149)
      const leg = part(bone)
      leg.tube(coal, [[0, 61, 0, 39], [3, -69, 0, 45], [0, -196, 6, 21]])
      leg.ball(coal, [0, -196, 24], [28, 27, 51])
      legs.push({ bone, s, t })
    }
  }
  head.ball(0xbc7587, [0, -31, 99], [14, 9, 11])
  const tail = joint(root, 0, 35, -211)
  part(tail).tube(coal, [[0, 0, 0, 24], [0, 39, -116, 19], [0, 99, -298, 22],
    [0, 76, -403, 18], [0, 46, -458, 8]])
  return (phase) => {
    for (const { bone, s, t } of legs) bone.rotation.x = t * (0.91 * Math.sin(phase + s * 0.53) - 0.31)
    neck.rotation.x = 0.071 * Math.sin(phase)
    tail.rotation.set(0.3 * Math.cos(phase), 0.49 * Math.sin(phase), 0)
  }
}, 0x090311)

const assembly = (ring) => craft(({ rod, ball, block }) => {
  for (let i = 0; i < (ring ? 28 : 18); i++) {
    const a = ring ? i * Math.PI / 14 : i % 2 ? Math.PI / 2 : -Math.PI / 2
    const x = Math.sin(a) * (ring ? 4.81 : 2.4)
    const z = ring ? Math.cos(a) * 4.81 : Math.floor(i / 2) * 1.1 - 4.4
    const y = ring ? 2.61 + 0.42 * Math.sin(i * 5.3) : 0.39
    const s = ring ? -1 : 1
    rod(coal, 0.052, [x, y - s * 0.56, z], [x, y, z], 8)
    block(0xc68e72, [0.51, 0.079, 0.12], [x, y, z], [0, a, 0])
    ball(plum, [0.083, 0.107, 0.087], [x, y - s * 0.61, z])
    rod(blush, 0.089, [x, y, z], [x, y + s * 1.47, z], 5, 0.123)
    rod(silver, 0.123, [x, y + s * 1.47, z], [x, y + s * 2.13, z], 5, 0.002)
  }
})

const armor = craft(({ ball, rod, hoop }) => {
  ball(bone, [0.142, 0.144, 0.161], [0, 0, 0])
  rod(white, 0.091, [0, 0, -0.34], [0, 0, -0.06], 10, 0.142)
  for (let i = 0; i < 4; i++) {
    ball(white, [0.046, 0.122, 0.071], [(i - 1.5) * 0.066, -0.016, 0.11])
    hoop(i % 2 ? crimson : coal, 0.11 + 0.009 * i, 0.014, [0, 0, -0.29 + i * 0.063])
  }
  for (const s of sides) rod(crimson, 0.054, [0, s * 0.109, -0.13], [0, s * 0.19, -0.35], 7, 0.002)
})

const talon = craft(({ block, rod }) => {
  block(0x175885, [0.081, 0.073, 0.39], [0, 0, -0.18])
  block(ice, [0.091, 0.083, 0.31], [0, 0, -0.17])
  rod(silver, 0.11, [0, 0, -0.04], [0, 0, 0.023], 8)
  rod(ice, 0.064, [0, 0, 0], [0, 0, 0.96], 6, 0.042)
  rod(white, 0.047, [0, 0, 0.96], [0, 0, 1.11], 6, 0.002)
})

export const gear = {
  items: {
    'whip-edge': whip(false), 'jaw-spine': whip(true), 'glacier-wings': wings,
    'shade-cat': cat, 'white-fist': armor, 'blade-court': assembly(true),
    'blade-ranks': assembly(false), 'quincy-blade': talon,
  },
  bags: {
    'renji-abarai': ['whip-edge', 'jaw-spine'], 'toshiro-hitsugaya': ['glacier-wings'],
    'yoruichi-shihoin': ['shade-cat'], 'yasutora-sado': ['white-fist'],
    'byakuya-kuchiki': ['blade-court', 'blade-ranks'], 'uryu-ishida': Array(5).fill('quincy-blade'),
  },
}
