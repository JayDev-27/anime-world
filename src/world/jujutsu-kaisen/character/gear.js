import { sides, tone } from '../../../shared/cast/sculpt.js'
import { craft } from '../../../shared/combat/workshop.js'
import { familiar } from '../../../shared/combat/familiar.js'
import { reachingHand } from '../../../shared/combat/hand.js'

const ink = 0x16121f, red = 0xcb3341, ivory = 0xffefd9, copper = 0xb98449
const hound = (fur, stripe) => familiar((joint, part) => {
  const spine = joint(null, 0, 561, 0)
  const dog = part(spine)
  dog.tube(fur, [[0, -26, -485, 61, 113], [0, -6, -326, 131, 166],
    [0, 22, -90, 107, 107], [0, -6, 212, 165, 215], [0, 19, 338, 117, 130]], 1, 17)
  dog.tube(fur, [[0, 0, 206, 166], [0, 114, 339, 149], [0, 177, 447, 103]])
  const neck = joint(spine, 0, 198, 459)
  const head = part(neck)
  head.ball(fur, [0, 0, 0], [135, 124, 157], null, 19)
  head.tube(fur, [[0, -33, 43, 104, 86], [0, -42, 186, 73, 46], [0, -33, 247, 52, 32]])
  head.ball(ink, [0, -18, 242], [52, 35, 31])
  const jaw = joint(neck, 0, -86, 33)
  part(jaw).tube(tone(fur, 0.76), [[0, -3, -13, 79, 38], [0, -13, 173, 47, 22]])
  const tail = joint(spine, 0, 11, -407)
  const brush = part(tail)
  brush.tube(fur, [[0, 0, 0, 61], [0, 71, -165, 87], [0, 120, -294, 69], [0, 111, -427, 14]])
  const legs = []
  for (const s of sides) {
    head.lock(fur, [[s * 72, 50, 0, 57, 63], [s * 109, 133, -27, 46, 33], [s * 136, 233, -95]])
    head.lock(stripe, [[s * 79, 81, 38, 27, 13], [s * 112, 149, 5, 21, 15], [s * 132, 210, -68]])
    head.ball(red, [s * 78, 19, 119], [35, 13, 18], [0, 0, s * 0.34])
    head.ball(0xffd374, [s * 76, 21, 132], [9, 12, 5])
    head.lock(ivory, [[s * 51, -69, 191, 10, 13], [s * 53, -112, 197]])
    for (let i = 0; i < 5; i++) {
      dog.lock(tone(fur, 1.17 - 0.08 * i), [[s * 99, 161 - 53 * i, 348, 54, 49],
        [s * 167, 122 - 64 * i, 259, 54, 31], [s * (215 - 9 * i), 180 - 79 * i, 111]])
    }
    for (const front of sides) {
      const thigh = joint(spine, s * 107, 0, front * 288)
      const lower = joint(thigh, 0, -253, -front * 58)
      part(thigh).tube(fur, [[0, 94, 0, 63], [0, -57, 0, 89], [0, -247, -front * 58, 39]])
      const leg = part(lower)
      leg.tube(stripe, [[0, 16, 0, 49], [0, -168, 32 * front, 31], [0, -273, 51 * front, 38]])
      for (let t = -1; t <= 1; t++)
        leg.ball(fur, [t * 34, -271, 51 * front + 39], [24, 36, 67])
      legs.push({ s, front, thigh, lower })
    }
  }
  return (phase, lunge) => {
    spine.rotation.x = 0.096 * Math.sin(phase) - lunge * 0.2
    neck.rotation.x = -spine.rotation.x + 0.12 * lunge
    jaw.rotation.x = 0.14 + 0.52 * lunge
    tail.rotation.y = 0.3 * Math.cos(phase)
    tail.rotation.x = -0.16 + 0.32 * lunge
    for (const { s, front, thigh, lower } of legs) {
      const cycle = phase + 0.51 * s
      thigh.rotation.x = front * (0.87 * Math.sin(cycle) * (1 - lunge) - 1.13 * lunge)
      lower.rotation.x = front * (0.32 + 0.42 * Math.cos(cycle)) * (1 - lunge)
    }
  }
})

const raptor = familiar((joint, part) => {
  const spine = joint()
  const chest = part(spine), plumage = 0x803541
  chest.ball(plumage, [0, 0, 0], [286, 248, 547], null, 20)
  chest.ball(ink, [0, 36, 416], [217, 202, 204])
  chest.lock(copper, [[0, 32, 569, 86, 71], [0, -8, 681, 61, 49], [0, -98, 720]])
  const wings = []
  for (const s of sides) {
    chest.lock(ivory, [[s * 127, -59, 557, 89, 51], [s * 139, 112, 544, 96, 61], [s * 254, 312, 371]])
    chest.ball(ink, [s * 127, 29, 589], [66, 45, 26], [0, s * 0.23, s * 0.38])
    chest.ball(0xffcf5c, [s * 127, 30, 609], [18, 32, 9])
    for (let i = 0; i < 4; i++) {
      const x = s * (20 + i * 59)
      chest.lock(i % 2 ? plumage : ink, [[x * 0.46, 0, -221, 82, 47], [x, 34, -536, 76, 51],
        [x * 1.53, 131, -1017 + i * 64]])
    }
    const base = joint(spine, s * 147, 31, 0)
    const wing = part(base)
    wing.tube(plumage, [[0, 0, 0, 253, 122], [s * 419, 29, -100, 349, 106],
      [s * 893, 0, 64, 239, 79]], 1, 12, { axis: [0, 0, 1] })
    const wrist = joint(base, s * 785, 0, 28)
    const tip = part(wrist)
    for (let i = 0; i < 13; i++) {
      const x = i * 83 - 526, z = 274 - i * 43
      const width = 126 + 31 * Math.cos(i * 0.3)
      const k = i > 6 ? tip : wing
      const offset = i > 6 ? 0 : 785
      k.tube(tone(i % 3 ? plumage : ink, 0.85 + 0.028 * i),
        [[s * (x + offset - 127), 27, z, width, 51],
          [s * (x + offset + i * 27), 24, z - 230, width * 0.85, 34],
          [s * (x + offset + 123 + i * 54), -67 + i * 14, z - 587 + 23 * i, 3, 3]],
        1, 8, { axis: [1, 0, 0] })
    }
    wings.push({ s, base, wrist })
  }
  return (phase) => {
    for (const { s, base, wrist } of wings) {
      base.rotation.z = s * (0.24 + 0.63 * Math.sin(phase))
      wrist.rotation.z = s * (-0.28 + 0.49 * Math.sin(phase - 1.1))
    }
  }
})

// A suspended river mask. The stream starts at the joint at the end of
// the articulated trunk rather than a fixed offset from the caster.
const mask = familiar((joint, part) => {
  const slate = 0x7b6987, shell = 0x544f73
  const neck = joint()
  const head = part(neck)
  head.ball(slate, [0, 0, 0], [521, 562, 471], null, 24)
  head.lock(shell, [[0, 432, 119, 396, 241], [0, 251, 376, 355, 131], [0, -34, 509]])
  head.lock(copper, [[0, 483, 149, 57, 206], [0, 292, 481, 86, 41], [0, 97, 532]])
  const ears = []
  for (const side of sides) {
    const base = joint(neck, side * 364, 0, -93)
    ears.push({ side, base })
    const ear = part(base)
    ear.ball(shell, [309 * side, 6, -16], [412, 494, 127], [0, side * 0.14, -side * 0.36], 18)
    ear.ball(0xb87a7f, [314 * side, 9, 42], [331, 372, 79], [0, side * 0.14, -side * 0.36], 14)
    head.ball(ink, [side * 282, -26, 392], [108, 57, 44], [0, side * 0.51, side * 0.31])
    head.ball(0x6ff2ff, [side * 283, -23, 427], [49, 19, 21], [0, side * 0.51, side * 0.31])
    head.tube(ivory, [[side * 231, -218, 267, 91], [side * 307, -318, 483, 73],
      [side * 369, -298, 692, 47], [side * 397, -146, 817, 24], [side * 386, -51, 857, 1]], 1, 15)
    head.tube(copper, [[side * 258, -261, 338, 94], [side * 282, -291, 401, 89]])
  }
  const upper = joint(neck, 0, -168, 379)
  part(upper).tube(slate, [[0, 136, -114, 184], [0, 0, 14, 195],
    [0, -169, 78, 173], [0, -304, 221, 138]])
  const lower = joint(upper, 0, -277, 207)
  const trunk = part(lower)
  trunk.tube(slate, [[0, 31, -23, 142], [0, -57, 151, 126], [0, -27, 313, 118], [0, -9, 390, 133]])
  for (let i = 0; i < 4; i++)
    trunk.loop(i === 3 ? copper : shell, [0, -49 + 9 * i, 115 + i * 74], 127, 128, 13, 'xy', 16)
  trunk.ball(ink, [0, -12, 382], [102, 94, 31])
  const spout = joint(lower, 0, -9, 397)
  return (age, t, tip) => {
    for (const { side, base } of ears) base.rotation.y = side * (0.24 + Math.cos(age * 6.11) * 0.24)
    upper.rotation.x = -0.49 * (1 - t)
    lower.rotation.x = 0.18 - 0.39 * (1 - t)
    spout.getWorldPosition(tip)
  }
})

const nail = craft(({ rod }) => {
  rod(0x515769, 0.014, [0, 0, -0.28], [0, 0, 0.143], 8, 0.011)
  rod(0xaaaebc, 0.011, [0, 0, 0.143], [0, 0, 0.201], 8, 0.001)
  rod(0x979eaa, 0.043, [0, 0, -0.304], [0, 0, -0.28], 12)
})
const doll = craft(({ rod, ball, hoop }) => {
  for (let i = -4; i <= 4; i++) {
    const c = i % 2 ? 0xb58142 : 0xf2c073
    rod(c, 0.008, [i * 0.011, 0, -0.066], [i * 0.008, 0, 0.144], 7)
    rod(c, 0.006, [-0.133, 0, 0.091 + 0.007 * i], [0.133, 0, 0.091 + 0.007 * i], 6)
  }
  for (const s of sides) rod(copper, 0.021, [s * 0.018, 0, -0.016], [s * 0.062, 0, -0.151])
  ball(0xe3b56e, [0.058, 0.041, 0.067], [0, 0, 0.182])
  for (let j = 0; j < 3; j++) hoop(red, 0.046, 0.007, [0, 0, 0.013 + j * 0.014])
})

const shrine = craft(({ rod, block, ball }) => {
  for (let i = 0; i < 4; i++)
    block(0x322437, [5.6 - i * 0.34, 0.21, 3.6 - i * 0.24], [0, 0.105 + i * 0.21, 0])
  block(ink, [3.97, 2.71, 1.59], [0, 2.14, 0])
  for (const s of sides) {
    for (const z of sides) {
      rod(red, 0.136, [s * 1.81, 0.78, z * 1.02], [s * 1.81, 3.53, z * 1.02])
      for (const y of [1, 3.27]) rod(copper, 0.16, [s * 1.81, y, z * 1.02], [s * 1.81, y + 0.11, z * 1.02])
      block(red, [4.35, 0.22, 0.22], [0, 3.26, z * 1.03])
    }
    for (let i = 0; i < 4; i++) {
      const y = 0.94 + i * 0.28
      block(0x752334, [1.74, 0.098, 0.11], [s * 0.83, y, 0.86])
    }
    for (let i = 0; i < 15; i++) {
      const x = s * (i + 0.5) * 0.21
      const y = 4.68 - 0.83 * Math.sin(i / 7)
      const tilt = s * -0.55 * Math.cos(i / 7)
      block(ink, [0.28, 0.16, 4.6 - i * 0.06], [x, y, 0], [0, 0, tilt])
      block(red, [0.28, 0.16, 4.41 - i * 0.06], [x, y - 0.14, 0], [0, 0, tilt])
      rod(copper, 0.06, [x, y + 0.07, -2.35 + i * 0.03], [x, y + 0.07, 2.35 - i * 0.03], 7)
    }
    for (let j = 0; j < 8; j++) {
      const x = s * (0.094 + j * 0.19)
      rod(ivory, 0.079, [x, 3.18, 1], [x, 2.84 - 0.46 * Math.cos(j * 0.86), 1.03], 6, 0.003)
    }
    ball(red, [0.21, 0.34, 0.074], [s * 0.52, 2.37, 0.89])
  }
})
const fist = craft(({ ball, rod, hoop }) => {
  ball(ink, [0.187, 0.171, 0.26], [0, 0, 0])
  for (let i = 0; i < 4; i++)
    ball(0x393043, [0.051, 0.146, 0.103], [(i - 1.5) * 0.091, -0.011, 0.14])
  for (let i = 0; i < 3; i++) hoop(i === 1 ? red : copper, 0.168, 0.017, [0, 0, -0.096 - i * 0.047])
  for (const s of sides)
    rod(ivory, 0.048, [s * 0.14, 0.09, -0.12], [s * 0.23, 0.12, -0.24], 7, 0.002)
})

export const gear = {
  items: {
    'night-paw': hound(0x292338, 0x493957), 'day-paw': hound(0xe2dbca, 0x706779),
    'wing-omen': raptor, 'river-mask': mask, 'straw-talisman': doll, 'iron-nail': nail,
    'red-altar': shrine, 'vow-palm': () => reachingHand(0xd6bbe6, true), 'core-fist': fist,
  },
  bags: {
    'megumi-fushiguro': ['night-paw', 'day-paw', 'wing-omen', 'river-mask'],
    'nobara-kugisaki': ['straw-talisman', ...Array(7).fill('iron-nail')],
    'ryomen-sukuna': ['red-altar'], 'yuta-okkotsu': ['vow-palm'],
    panda: ['core-fist', 'core-fist'],
  },
}
