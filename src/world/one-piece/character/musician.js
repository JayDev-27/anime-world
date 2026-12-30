import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { brassPlate, coils } from './pirate-gear.js'
import { cape } from '../../../shared/cast/layers.js'
import { ascot } from '../../../shared/cast/accessories.js'
import { carry } from '../../../shared/cast/arms.js'

const ivory = 0xf7ebcb, ink = 0x18131f, plum = 0x732547, rose = 0xd7506c, straw = 0xf5bd4f

export function musicianSkull(h, d) {
  // Keep the eye cavities deep and the individual teeth separated at the
  // corners. The curly outer edge belongs to the head, not the collar.
  h.ball(ink, [0, 53, -53], [181, 170, 155], null, 26)
  for (let j = 0; j < 42; j++) {
    const a = j * 2.4, y = 1 - (2 * j + 1) / 42, r = Math.sqrt(1 - y * y)
    const x = Math.sin(a) * r, z = Math.cos(a) * r
    if (z > 0.48 && y < 0.42 && Math.abs(x) < 0.59) continue
    const center = [x * 158, 51 + 154 * y, z * 143 - 48]
    const c = tone(ink, 0.93 + 0.19 * Math.cos(j * 4.19))
    h.ball(c, center, [55, 48, 51], null, 12)
    coils(h, 0x262335, center, 53, [x, y, z], j, 3)
  }
  h.ball(ivory, [0, 34, 53], [89, 108, 77], null, 24)
  h.loft(ivory, [[-114, 44, 31, 0, 84], [-101, 63, 44, 0, 78], [-34, 71, 51, 0, 77],
    [-14, 75, 47, 0, 74]], 26)
  for (const s of sides) {
    h.ball(ink, [s * 37, 18, 117], [25, 31, 13], [0, s * 0.34, 0], 21)
    h.ball(ink, [s * 6, -22, 128], [5, 12, 6], [0, 0, s * 0.26])
    h.tube(0xaa926f, [[s * 64, 9, 104], [s * 78, -14, 97], [s * 60, -34, 99]], 3, 6)
  }
  h.ball(ink, [0, -69, 119], [61, 27, 16], null, 26)
  for (let j = -4; j <= 4; j++) for (const s of sides) {
    const x = j * 12.6
    h.box(ivory, [x, s * (10 - j * j * 0.13) - 73 + j * j * 0.75, 133 - x * x * 0.0028],
      [11.8, 16 - j * j * 0.27, 11], 2, [0, x * 0.007, j * 0.082])
  }
  h.tube(0x957e69, [[-57, 86, 103], [-24, 74, 122], [-7, 80, 124], [28, 63, 122], [68, 65, 95]], 2.5, 6)
  if (d.crown) {
    h.loft(straw, [[178, 146, 143], [208, 151, 149], [273, 166, 169]], 18)
    for (let i = 0; i < 11; i++) {
      const a = tau * i / 11
      h.lock(straw, [[157 * Math.sin(a), 250, 157 * Math.cos(a), 47, 29],
        [187 * Math.sin(a), 345, 187 * Math.cos(a)]])
      h.ball(i % 2 ? rose : 0x36999f, [156 * Math.sin(a), 219, 156 * Math.cos(a)], [14, 17, 14])
    }
  } else {
    h.loft(0x1a1c2c, [[183, 211, 207], [194, 215, 212], [208, 139, 126],
      [317, 117, 109], [332, 133, 129]], 26)
    h.loop(0x686894, [0, 199, 0], 207, 205, 5, 'xz', 32)
    h.loop(0x686894, [0, 326, 0], 127, 121, 6, 'xz', 30)
  }
}

function musician({ h, t, cloak, limbs, pelvis }, d) {
  musicianSkull(h, d)
  cape(cloak, plum, { trim: ivory, lining: 0x685381, hem: 157, width: 428, wind: 51, opening: 1.31 })
  t.loft(rose, [[945, 156, 123], [1119, 132, 98], [1341, 177, 132], [1400, 128, 108]], 24)
  t.loft(ivory, [[1389, 38, 34], [1517, 32, 31]], 12)
  ascot(t, ivory, straw, 0.94, 1367)
  pelvis.loft(rose, [[782, 167, 127], [942, 165, 128], [971, 154, 118]], 23, { folds: 6, seam: 0.047 })
  pelvis.loft(0xc14556, [[924, 172, 134], [961, 172, 134]], 22)
  for (const { s, arm, fore, thigh, shin, hand, foot } of limbs) {
    t.ball(plum, [s * 174, 1352, 0], [106, 75, 94], [0, 0, -s * 0.37], 19)
    for (let i = 0; i < 9; i++)
      t.ball(ivory, [s * (97 + 12 * i), 1441 - 15 * i, 44 + i * 9], [29, 35, 33], null, 9)
    t.tube(ivory, [[s * 87, 1451, 46], [s * 154, 1374, 107], [s * 164, 1272, 105]], 19)
    arm.loft(plum, [[1038, 44, 48], [1291, 62, 79], [1404, 51, 58]], 16)
    fore.loft(plum, [[840, 55, 66], [1089, 46, 56]], 16)
    fore.loft(ivory, [[776, 26, 27], [832, 29, 34], [873, 58, 69]], 14)
    hand.ball(ivory, [0, -31, 0], [22, 46, 42])
    for (let i = 0; i < 4; i++) {
      const z = 26 - 17 * i
      hand.tube(ivory, [[0, -48, z * 1.2], [0, -93, z], [-s * 8, -131 + i * 6, z]], 6.8, 7)
      hand.ball(ivory, [0, -94, z], [8, 9, 9], null, 7)
    }
    hand.tube(ivory, [[0, -7, 24], [-s * 17, -34, 51], [-s * 24, -68, 45]], 9)
    for (let j = 0; j < 10; j++) {
      const p = j < 5 ? shin : thigh
      const y = 87 + j * 85
      p.loft(j % 2 ? rose : straw, [[y, 41, 44], [y + 87, 43, 45]], 14)
    }
    foot.loft(ink, [[0, 53, 142, 0, 59], [34, 57, 143, 0, 62], [116, 44, 65]], 16)
    for (let j = 0; j < 3; j++) {
      const y = 1038 + j * 96
      brassPlate(t, [s * (67 + (j % 2 ? 7 : -9)), y, 94 + (j === 2 ? 19 : 2)], 0.49, ivory)
    }
  }
  const p = limbs[0].held
  const dir = d.battle ? -1 : 1
  if (d.battle) {
    p.loft(0x7693b5, [[69, 9, 8], [682, 7, 6], [734, 0.51, 0.51]], 9)
    p.tube(0xe2fbff, [[-7, 69, 3], [-6, 682, 3], [0, 734, 0]], 2.8, 6)
    p.loft(straw, [[52, 16], [67, 24], [79, 17]], 13)
    p.loft(0x503445, [[-55, 13], [51, 13]], 12)
  } else p.loft(0x3a262d, [[-734, 11], [-709, 17], [73, 14]], 12)
  p.tube(straw, [[0, 49, 0], [0, 98, 0], [0, 122, 19], [0, 126, 64], [0, 93, 89], [0, 68, 81]]
    .map(([x, y, z]) => [x, y * dir, z]), 15)
}

const basic = {
  id: 'brook', name: 'Brook', cm: 277, role: 'Musician · Straw Hat Pirates', helmet: true,
  customBody: true, noHands: true, rigidHead: true, build: 0.773, bulk: 0.783, leg: 0.926,
  armOut: 0.125, headSize: 0.876, stance: 0.94, spread: 0.069, portraitDistance: 1.981, focusZ: 71,
  equip: { grip: [1.18, 2.51], tip: [0, 0.734, 0], pose: carry(-1, 0.78) },
  pose: carry(-1, 0.02), form: 'Top hat', detail: musician,
}
export const brook = { ...basic, alternate: { ...basic, id: 'brook-crown', form: 'Crown', crown: true } }
