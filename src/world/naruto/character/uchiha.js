import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { ink, pearl, steel, collar, pouch } from '../../../shared/cast/tailor.js'
import { binding, scarf } from '../../../shared/cast/layers.js'
import { blade, carry } from '../../../shared/cast/arms.js'
import { sealHands, pocket, navy, headband, kunai, thighKit, sandals, wrap } from './field-gear.js'

const indigo = 0x1d3764, ivory = 0xd3cec7, olive = 0x464233, tan = 0xc7b998
const dark = 0x1d1d2b

function shirt({ t, h, limbs, skirt }, d) {
  headband(h)
  for (const s of sides) {
    // Two narrow points hang over the plate, on either side of the stamp.
    // Keep their tips in front even where the metal curves into the temple.
    for (let j = 0; j < 3; j++) {
      const x = 36 + j * 13
      h.tress(tone(d.hair, 0.89 + j * 0.14), [
        [s * (9 + j * 7), 138, 37, 19, 18], [s * (x + 6), 118, 93, 15, 14],
        [s * (x + 6), 89, 125, 13, 10], [s * x, 55, 131, 8, 6],
        [s * (x + j - 5), [15, 33, 9][j] + s * 4, 127 + j]],
      [1, 0, -s * 0.19])
    }
    h.tress(0x252a42, [[s * 77, 101, 71, 16, 13], [s * 83, 51, 105, 14, 10],
      [s * 90, -16, 84, 9, 7], [s * 84, -87, 85, 6, 4], [s * 68, -123, 90]])
    h.tress(d.hair, [[s * 73, 109, 48, 22, 24], [s * 87, 33, 74, 22, 17],
      [s * 96, -54, 68, 17, 11], [s * 79, -111, 69]])
    for (let j = 0; j < 7; j++) {
      const a = j / 6
      h.tress(tone(d.hair, 0.79 + 0.046 * j), [
        [s * 63, 97 - j * 18, -22, 22, 23], [s * 86, 106 - j * 19, -69, 22, 17],
        [s * (117 - j), 133 - j * 25, -108 + 12 * Math.sin(j * 3), 10, 11],
        [s * (126 - j), 153 - j * 27, -137 + 21 * Math.sin(j * 3)]], [0, 1, 0])
      h.tress(tone(d.hair, 0.85 + 0.28 * a), [
        [s * 38, 124 - j * 24, -35, 36, 38], [s * 56, 125 - j * 24, -99, 36, 33],
        [s * (47 + j * 6) + 27, 163 - j * 30, -185 + 27 * Math.sin(j * 7)]])
    }
  }
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 23
    h.tress(d.hair, [[x, 85, 21, 27, 31], [x + 14, 132, 6, 28, 33],
      [x + 76, 214 - 13 * Math.abs(j - 2), -54 - 6 * j]])
  }
  t.loft(indigo, [[1353, 105, 101], [1407, 116, 119], [1429, 136, 134],
    [1436, 133, 131], [1435, 125, 127, 0, 0, navy], [1381, 102, 91]], 32, { cap: false })
  skirt.loft(indigo, [[885, 201, 135], [953, 184, 127], [1092, 146, 101]], 26, { square: 0.807 })
  t.box(pearl, [0, 1182, -110], [15, 86, 9], 3)
  t.ball(pearl, [0, 1244, -111], [67, 67, 13])
  t.ball(0xad2630, [0, 1265, -119], [65, 50, 10])
  pouch(t, 0x796254, [136, 964, -98], [151, 101, 63], 2.57)
  for (const { s, shin, thigh, fore, ...leg } of limbs) {
    if (s === -1) {
      thighKit(thigh, navy, 1.212)
      if (d.battle) pocket(leg.held, kunai)
      else kunai(leg.held)
    }
    thigh.loft(ivory, [[478, 85, 99], [561, 87, 99], [733, 91, 114], [795, 96, 121], [863, 94, 119]], 18)
    shin.loft(ivory, [[417, 78, 91], [512, 81, 89]], 19)
    binding(shin, navy, 122, 309, 52, 7, { taper: 21, thread: 0x3e4f66 })
    binding(fore, wrap, 802, 1026, 40, 8, { taper: 23, thread: pearl })
    fore.loft(navy, [[1013, 67, 72], [1054, 66, 72]], 19)
    sandals({ ...leg, s }, d.skin)
  }
}

// Shift the low corner of the travelling mantle onto the left leg. The
// shorter side opens above the sword. The separate inside faces keep the
// fabric visible from the back without a second material or draw call.
function mantle(skirt) {
  const n = 56
  const rows = [[0, 410, 285], [0.042, 409, 283], [0.052, 404, 279],
    [0.157, 396, 263], [0.164, 392, 261], [0.349, 367, 244],
    [0.583, 343, 212], [0.794, 328, 193], [0.912, 301, 166], [0.964, 276, 135], [1, 157, 112]]
  for (const inside of [false, true]) {
    const start = skirt.start()
    for (const [v, a, b] of rows) for (let j = 0; j < n; j++) {
      const u = tau * (inside ? n - j : j) / n
      const edge = 738 + 103 * Math.max(0, -Math.sin(u + 0.37)) ** 9 - 188 * Math.sin(u + 0.44) - 112 * Math.abs(Math.cos(u)) + 17 * Math.sin(11 * u)
      const ripple = Math.sin(9 * u + v * 2.1) * 0.039 + Math.sin(4 * u) * 0.027
      const r = 1 + ripple - (inside ? 0.027 : 0)
      const shade = v > 0.05 && v < 0.16 ? 0x948563 : tan
      skirt.vertex(Math.sin(u) * r * a, edge + v * (1460 - edge), Math.cos(u) * r * b - 17,
        tone(shade, inside ? 0.52 : 0.93 + ripple * 2.78))
    }
    skirt.link(start, n, rows.length, false)
  }
}
const swordPose = carry(-1, 0.74)
function traveling({ t, h, limbs, skirt }, d) {
  mantle(skirt)
  scarf(t, tan, { y: 1400, size: 1.34, n: 3 })
  collar(t, 0x332e2d, 98, null, 107, 114)
  for (let j = 0; j < 4; j++) {
    const y = 36 + j * 19, r = 119 - 1.72 * j
    h.loft(tone(olive, 0.81 + 0.083 * j), [[y, r, r + 8, 0, -6],
      [y + 12, r + 5, r + 11, 0, -5], [y + 25, r, r + 5, 0, -7]], 30)
  }
  for (const s of sides)
    h.tress(d.hair, [[s * 77, 67, 45, 14, 19], [s * 94, 12, 58, 16, 11],
      [s * 85, -42, 60, 14, 10], [s * 109, -97, 84]])
  h.tress(d.hair, [[33, 46, 86, 16, 11], [29, 27, 113, 17, 9],
    [31, -13, 105, 11, 7], [49, -65, 94]])
  blade(limbs[0].held, { guard: 22, edge: steel, inlay: pearl, trim: dark, grip: ink,
    dir: 1, width: 19, swept: 7, length: 779, at: 117 })
  for (const leg of limbs) {
    binding(leg.shin, olive, 119, 348, 51, 12, { taper: 20, thread: tone(olive, 1.41) })
    leg.shin.loft(d.pants, [[319, 79, 101, 0, -8], [349, 94, 114], [524, 89, 99]],
      25, { folds: 7, seam: 0.056 })
    binding(leg.fore, olive, 771, 979, 37, 9, { taper: 19 })
    sandals(leg, d.skin, olive)
  }
}
const visitor = {
  id: 'sasuke-uchiha', name: 'Sasuke Uchiha', role: 'Team 7 · Uchiha clan', cm: 150.8,
  hair: 0x1c2031, skin: 0xffd3bd, length: 99, hairline: 60, sideStart: 1.38, fringe: 'none',
  top: indigo, pants: ivory, sleeve: 'short', leggings: 0xffd3bd, bootY: 0, noShoes: true, tucked: 369,
  fit: 1.085, drape: 0.58, baggy: 0.29, armOut: 0.12, spread: 0.078, stance: 1.1, headSize: 1.111,
  chinProfile: [[-110, 12, 14, 51], [-109, 21, 21, 46], [-105, 32, 30, 40], [-98, 44, 44, 30]],
  handSize: 1.08,
  face: { iris: ink, width: 25, size: 10.1, tilt: 0.137, height: 9.9, fierce: 0.076, brow: 3.6,
    browY: 20, mouth: 18, smile: -1.39, pupil: 0.78 }, form: 'Team 7', detail: shirt,
  curlHand: [0.91, 0.33], pose: carry(-1, 0.41),
  equip: {
    ...sealHands, pose: carry(-1, 0.41, false),
    grip: [1.18, 2.51], tip: [0, -0.258, 0],
    active: {
      face: { iris: 0xe51f25, pupil: 0.28, size: 11.6, roundness: 1 },
      paintEye({ ctx, oval, shape, x, y, s, dark }) {
        oval(x, y, 7.5, 7.5, null, '#762129', 0.77)
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(s, 1)
        // Two tomoe at the time of the exams.
        for (let j = 0; j < 2; j++) {
          ctx.rotate(Math.PI * (j ? 1 : 0.72))
          oval(7.5, 0, 1.91, 1.91, dark)
          shape('M8.9 -1.3 Q11 2.9 5.3 4.1 Q8.4 3 6.4 0Z', dark)
        }
        ctx.restore()
      },
    },
  },
}
export const sasuke = { ...visitor, alternate: {
  ...visitor, id: 'sasuke-traveler', cm: 182, form: 'Traveling mantle', role: 'Wandering swordsman',
  headSize: 1.004, headWidth: 0.97, chin: 1.048, top: 0x33312b, pants: 0x928b7c, sleeve: 'full',
  leggings: olive, tucked: 406, drape: 0.1, hair: dark, volume: 0.943, length: 141,
  pose(rig, state) {
    swordPose(rig, state)
    const right = rig.limbs[0]
    right.arm.rotation.set(0.02, 0, -0.373)
    right.elbow.rotation.x = -0.44
    right.held.rotation.set(0.878, 0, 0.646)
    // Keep the empty sleeve completely under the left side of the mantle.
    rig.limbs[1].arm.rotation.set(0, 0, 0.02)
    rig.limbs[1].elbow.rotation.x = -0.1
  },
  detail: traveling,
} }
