import { sides, tone, tau } from '../../../shared/cast/sculpt.js'
import { belt, collar, gold, steel, ink, pearl, pouch } from '../../../shared/cast/tailor.js'
import { braid, clasp, binding, bandolier, drape, robe } from '../../../shared/cast/layers.js'
import { jacket, studs, gem } from '../../../shared/cast/accessories.js'
import { knuckles, pauldron, lames, greave } from '../../../shared/cast/plate.js'
import { ponytail } from '../../../shared/cast/hair.js'
import * as hair from './hair.js'
import { brush } from '../../../shared/cast/tufts.js'
import { blade, bladeGrip, carry, earring, sidearm, sidearmGrip, sword } from '../../../shared/cast/arms.js'

const vermilion = 0xb52826, carbon = 0x191a22, navy = 0x284574, blue = 0x273a63
const brass = 0xc59a4e, braidGold = 0xe1b14f, mail = 0x97a7be, coldiron = 0x63728c
const glove = 0x272533, ivory = 0xf3ebe0, blackBoot = 0x1e1d29

function coatTail(skirt, color) {
  robe(skirt, color, { hem: 411, radius: 267, waist: 179, y: 1028, gap: 0.44, opening: 0.62,
    stripe: tone(color, 0.75), seam: 6, lining: tone(color, 0.55) })
}

function alchemist({ t, h, skirt, limbs, pelvis }, d) {
  // Arc out over the hood, then settle toward the hem.
  const depth = [131, 164, 198, 221, 242, 244, 235, 221, 205]
  braid(h, braidGold, depth.map((z, i) => [0, -28 - i * 49, -z]), 34, 0xa8352a)
  h.tress(d.hair, [[0, 145, 18, 8, 7], [15, 192, 29, 9, 6], [51, 219, 18, 4, 3], [103, 202, 0]])
  collar(t, carbon, 70, pearl, 86, 77)
  belt(pelvis, 0x574137, steel, 981, 53, 158, 113)
  jacket(t, vermilion, { lapel: 0xa92427, open: 1.31, button: null, hem: 963 })
  coatTail(skirt, vermilion)
  // Red hood, with the black winged staff worked into the back panel.
  t.loft(0x9d2226, [[1233, 66, 38, 0, -111], [1301, 151, 43, 0, -136],
    [1397, 179, 74, 0, -89], [1450, 122, 64, 0, -76]], 24, { folds: 9, seam: 0.056 })
  t.tube(carbon, [[0, 942, -153], [0, 1111, -138], [0, 1216, -151]], 8)
  t.tube(carbon, [[-69, 1131, -127], [0, 1129, -146], [69, 1131, -127]], 7)
  for (const { s, fore, arm, hand, shin } of limbs) {
    h.tress(d.hair, [[s * 11, 127, 64, 19, 14], [s * 35, 69, 114, 22, 12],
      [s * 50, 36, 114, 15, 9], [s * 81, -39, 91]])
    h.tress(d.hair, [[s * 53, 116, 66, 21, 13], [s * 82, 49, 75, 23, 14],
      [s * 77, -28, 78, 17, 9], [s * 94, -102, 42]])
    t.tube(0xc12e30, [[s * 121, 1330, 124, 28, 14], [s * 151, 1416, 71, 47, 27],
      [s * 158, 1434, -7, 55, 29], [s * 103, 1402, -99, 46, 29]], 1, 12)
    for (let k = 0; k < 3; k++)
      t.lock(carbon, [[s * 6, 1132, -142, 17, 7], [s * 67, 1153 - k * 19, -134, 12, 7], [s * 112, 1201 - k * 28, -103]])
    shin.loop(0x6d4331, [0, 231, -10], 58, 68, 10, 'xz')
    shin.box(steel, [s * 53, 231, 5], [16, 31, 33], 3)
    if (s === 1) fore.loft(0x902125, [[781, 56, 66], [863, 57, 63]], 16)
    else {
      arm.loft(coldiron, [[1047, 57, 66], [1107, 68, 74]], 16)
      fore.loft(mail, [[777, 39, 46], [832, 49, 53], [992, 65, 73], [1079, 60, 67]], 12)
      fore.loft(0x434958, [[794, 49, 58], [822, 56, 61]], 12)
      for (const a of [-1.55, -0.69, 0.08]) {
        const u = Math.sin(a), v = Math.cos(a)
        fore.tube(coldiron, [[u * 44, 829, v * 52], [u * 61, 964, v * 67], [u * 63, 1042, v * 70]], 6)
      }
      fore.ball(coldiron, [-62, 1056, 0], [22, 38, 38])
      fore.ball(steel, [-79, 1056, 0], [9, 21, 21])
      knuckles(hand, -1, mail, coldiron)
    }
  }
}

function armor({ t, h, skirt, limbs, pelvis }) {
  h.loft(coldiron, [[-122, 59, 63, 0, 27], [-97, 103, 95], [-39, 112, 104], [18, 121, 124],
    [81, 106, 109], [127, 68, 78], [143, 14, 23]], 16)
  h.loft(mail, [[29, 126, 128], [78, 118, 113], [115, 95, 93],
    [139, 54, 62], [148, 12, 18]], 16)
  h.loft(mail, [[-129, 62, 43, 0, 71], [-99, 101, 51, 0, 71], [-19, 121, 66, 0, 75],
    [-1, 59, 41, 0, 98]], 10, { square: 0.55 })
  h.lock(steel, [[0, -19, 128, 24, 24], [0, 89, 131, 21, 22], [0, 202, 132]])
  h.tube(pearl, [[0, 99, -39, 18, 16], [4, 159, -82, 31, 27], [3, 185, -173, 34, 20],
    [13, 148, -298, 32, 16], [17, -37, -341, 19, 12], [9, -144, -316, 3, 4]])
  for (const s of sides) {
    h.tube(ink, [[s * 13, 2, 134, 5], [s * 49, 8, 125, 17, 9],
      [s * 93, 20, 92, 12, 8], [s * 109, 28, 67, 3]])
    h.ball(0xff7b79, [s * 50, 8, 134], [6, 7, 4], null, 10)
    h.ball(0xffc1a1, [s * 50, 9, 138], [3, 3, 2], null, 8)
    h.tube(coldiron, [[s * 98, 22, 67], [s * 83, -46, 118], [s * 24, -108, 127]], 6)
    for (let k = 0; k < 3; k++) h.box(0x52637c, [s * (11 + 17 * k), -65, 132 - k * 3], [5, 27, 8], 1)
  }
  collar(t, ink, 48)
  t.loft(mail, [[1070, 135, 103], [1146, 165, 129], [1261, 196, 154],
    [1348, 199, 153], [1411, 181, 132], [1444, 105, 106]], 12, { square: 0.83 })
  t.tube(steel, [[0, 1119, 123], [0, 1267, 156], [0, 1389, 149]], 9)
  t.box(coldiron, [0, 1397, 131], [129, 71, 29], 10)
  for (let j = -2; j <= 2; j++) t.box(ink, [j * 23, 1395, 147], [11, 44, 6], 2)
  lames(t, coldiron, 959, 3, 47, 158, -2, { depth: 0.73, trim: steel })
  belt(pelvis, 0x918fa4, ink, 970, 72, 178, 124)
  drape(skirt, 0xb8b5c5, [[623, 161, 179, 1.92], [700, 206, 178, 1.8], [954, 177, 141, 1.73]],
    { fold: 7, lining: 0x696a87, wave: 10 })
  skirt.tube(0xafafb9, [[0, 978, 119, 132, 14], [0, 866, 141, 126, 15],
    [0, 712, 155, 111, 14], [0, 634, 149, 106, 12]], 1, 20, { square: 0.28 })
  for (const { s, arm, fore, hand, thigh, shin, foot } of limbs) {
    t.tube(coldiron, [[s * 135, 1107, 92], [s * 63, 1192, 140], [0, 1252, 162]], 6)
    t.ball(steel, [s * 128, 1382, 108], [24, 25, 24])
    t.ball(ink, [s * 128, 1383, 128], [11, 11, 8])
    pauldron(arm, mail, s, { trim: steel, spikes: 3 })
    lames(arm, coldiron, 1122, 3, 48, 59, 4)
    lames(fore, mail, 796, 3, 87, 43, 9, { depth: 1.08, trim: coldiron })
    fore.ball(coldiron, [s * 43, 1073, 0], [46, 51, 60])
    fore.ball(steel, [s * 78, 1073, 0], [17, 24, 25])
    knuckles(hand, s, ink, coldiron)
    lames(thigh, coldiron, 541, 3, 104, 71, 7, { depth: 1.16 })
    greave(shin, mail, coldiron)
    foot.loft(mail, [[17, 71, 139, 0, 46], [47, 72, 126, 0, 41], [92, 68, 97, 0, 25],
      [128, 56, 73, 0, 12]], 12, { square: 0.62 })
    foot.tube(coldiron, [[0, 24, 188], [0, 67, 151], [0, 127, 73]], 6)
  }
}

function mechanic({ h, t, pelvis, limbs }, d) {
  ponytail(h, d.hair, [0, 78, -108], 396, 68, 65, 0xfde192, ink)
  h.ball(d.hair, [0, 91, -133], [75, 65, 64], null, 16)
  for (const s of sides) {
    h.tress(d.hair, [[s * 63, 84, 69, 28, 15], [s * 89, 7, 59, 18, 15],
      [s * 79, -67, 63, 12, 11], [s * 90, -219, 104]])
    earring(h, s, 0x7194ab, { drop: 14, metal: steel })
  }
  jacket(t, 0x742f40, { open: 1.42, lapel: 0x693143, hem: 991, button: steel })
  collar(t, pearl, 56)
  belt(pelvis, 0x564236, brass)
  pouch(pelvis, 0x6f503c, [131, 974, 66], [124, 112, 43], 0.94, brass)
  for (const { fore, s, shin, held } of limbs) {
    binding(fore, 0x533342, 810, 909, 48, 2)
    shin.loft(0x343341, [[405, 69, 77], [446, 72, 82], [481, 68, 78]], 20)
    if (s !== -1) continue
    if (d.battle) {
      // The shaft narrows inside the fist. Two polished jaws surround a
      // real opening so the spanner remains legible against the ground.
      held.box(mail, [0, 77, 0], [53, 417, 22], 8)
      held.box(coldiron, [0, 69, 12], [29, 317, 4], 2)
      held.loop(steel, [0, -142, 0], 37, 37, 13, 'xy', 18, 7)
      for (const side of sides)
        held.tube(steel, [[0, 272, 0, 27, 13], [side * 49, 291, 0, 22, 13],
          [side * 61, 334, 0, 21, 13], [side * 52, 389, 0, 13, 12]], 1, 9, { square: 0.65 })
      continue
    }
    held.tube(blackBoot, [[0, -97, -73], [0, 1, -58], [0, 1, 64], [0, -97, 81]], 13)
    held.box(0x463833, [0, -261, 0], [157, 358, 486], 19)
    for (const f of sides) {
      held.box(0x805d44, [0, -261, f * 125], [163, 368, 32], 6)
      held.box(brass, [0, -68, f * 125], [61, 17, 41], 3)
      for (const k of sides)
        held.box(steel, [-52, -261 + k * 139, f * 208], [64, 91, 82], 8)
    }
    held.box(0xb19068, [-87, -210, 0], [9, 59, 84], 3)
  }
}

function uniform({ h, t, skirt, pelvis, limbs }, d) {
  collar(t, navy, 75, steel, 84, 77)
  t.tube(steel, [[-63, 1006, 98], [-49, 1135, 97], [16, 1241, 115],
    [137, 1367, 84], [0, 1419, 89], [-14, 1462, 82]], 6)
  t.tube(steel, [[30, 1342, 114], [116, 1345, 81], [178, 1348, 31]], 4)
  studs(t, gold, [-55, 1036, 99], [81, 1341, 105], 4, 7)
  robe(skirt, blue, { hem: 431, radius: 229, gap: 0.11, opening: 0.27, stripe: 0x1a2944, seam: 3, lining: 0x213451 })
  belt(pelvis, d.body === 'f' ? 0x534437 : 0xa8a6a3, steel, 999, 49, 163, 119)
  for (const { s, arm, fore, hand, shin } of limbs) {
    arm.box(0x1c304c, [s * 10, 1404, 0], [91, 19, 68], 6, [0, 0, -s * 0.18])
    arm.box(brass, [0, 1415, 0], [73, 8, 41], 2, [0, 0, -s * 0.18])
    arm.ball(gold, [-s * 28, 1421, 0], [8, 5, 8])
    t.box(steel, [s * 46, 1435, 74], [25, 17, 9], 2, [0, 0.32 * s, 0])
    fore.loft(blue, [[791, 46, 54], [890, 49, 55]], 16)
    fore.loft(steel, [[878, 53, 59], [890, 53, 59]], 16)
    shin.loft(0x191d29, [[363, 73, 83, 0, -9], [408, 73, 81, 0, -7]], 18)
    if (d.id === 'alex-louis-armstrong') {
      lames(fore, coldiron, 790, 3, 52, 52, 4)
      knuckles(hand, s, steel, gold)
      fore.ball(steel, [s * 57, 895, 0], [17, 53, 46])
      fore.loop(ink, [s * 72, 895, 0], 31, 31, 3, 'yz')
    }
    if (d.id === 'roy-mustang') {
      hand.loop(0x9b393f, [s * 24, -52, 0], 22, 22, 2, 'yz', 18)
      for (const sign of sides)
        hand.tube(0x9b393f, [[s * 24, -52 + 19 * sign, 0], [s * 24, -52 - sign * 10, -16],
          [s * 24, -52 - sign * 10, 16], [s * 24, -52 + 19 * sign, 0]], 1.4, 5)
    }
  }
  for (let j = 0; j < 2; j++) {
    t.tube(brass, [[-129, 1404, 46], [-143, 1321, 84], [-124, 1246 - j * 15, 84],
      [-188, 1201 - j * 11, 39], [-195, 1313, -66], [-134, 1406, -62]], 5)
  }
  if (d.body === 'f') {
    if (d.battle) sidearm(limbs.find((l) => l.s < 0).held)
    h.ball(d.hair, [0, 59, -113], [77, 69, 65], null, 18)
    for (let j = -3; j <= 3; j++) h.tress(d.hair, [[j * 15, 39, -121, 25, 19],
      [j * 24, 86, -148, 29, 24], [j * 34, 146 - Math.abs(j) * 12, -164]])
    h.box(0x373344, [0, 57, -172], [119, 33, 18], 4)
    pouch(pelvis, 0x474035, [154, 935, 37], [95, 135, 51], 1.36, steel)
  }
  if (d.bald) {
    h.tress(0xf7dc7a, [[0, 119, 51, 17, 14], [0, 169, 67, 12, 14],
      [0, 157, 115, 12, 11], [0, 106, 118, 7, 8], [0, 113, 101]])
    for (const s of sides) h.tress(0xf9d776, [[0, -49, 97, 13, 10], [s * 31, -45, 89, 15, 12],
      [s * 53, -58, 85, 14, 12], [s * 72, -62, 78, 10, 10], [s * 81, -46, 76, 6, 6], [s * 75, -39, 77]])
  }
}

function ishvalan({ h, t, pelvis, limbs }, d) {
  collar(t, ivory, 78, 0xdac9ab, 111, 104)
  t.tube(0xd9c6ac, [[86, 1462, 70], [43, 1388, 112], [-114, 1232, 88]], 14)
  belt(pelvis, 0x793031, 0x4a3430, 995, 103, 162, 119)
  for (const { s, arm, fore, hand, shin } of limbs) {
    h.tress(d.hair, [[s * 24, 132, 48, 27, 12], [s * 31, 92, 91, 12, 8], [s * 54, 38, 83]])
    binding(shin, 0x47423c, 153, 288, 62, 4, { taper: 9 })
    if (s !== -1) continue
    const pigment = 0x342f35
    // The array wraps the exposed right arm. Rings turn with the forearm.
    for (const [part, y, r] of [[arm, 1176, 66], [arm, 1211, 70], [fore, 1040, 60],
      [fore, 1011, 60], [fore, 859, 43], [fore, 834, 42]]) part.loop(pigment, [0, y, 0], r, r + 4, 5, 'xz')
    for (let j = 0; j < 8; j++) {
      const p = (da, y, r) => [r * Math.sin((j + da) * tau / 8), y, (r + 4) * Math.cos((j + da) * tau / 8)]
      fore.tube(pigment, [p(0, 862, 43), p(1, 933, 55), p(0, 1012, 60)], 4, 6)
      fore.tube(pigment, [p(0, 862, 43), p(-1, 933, 55), p(0, 1012, 60)], 4, 6)
      arm.tube(pigment, [p(0, 1174, 64), p(0.5, 1129, 64), p(1, 1174, 64)], 5, 6)
    }
    hand.loop(pigment, [-22, -47, 4], 23, 24, 3, 'yz')
  }
}

function scar({ shape, line }, layer) {
  if (layer !== 'under') return
  shape('M-64 -93 L-29 -61 L-3 -24 L42 -70 L56 -68 L24 -17 L8 -2 L42 48 L5 17 L-4 13 L-45 42 L-18 0 L-44 -41 Z', '#954d3e')
  line('M-52 -71 L-3 -3 L32 35 M43 -61 L-3 -3 L-36 32', '#c87b57', 4)
}

function prince({ t, h, skirt, pelvis, limbs }, d) {
  const amber = 0xd99c37
  ponytail(h, d.hair, [0, -45, -107], 511, 52, 79, 0x252335, ivory, 36)
  h.tress(d.hair, [[27, 123, 78, 25, 16], [-33, 64, 109, 29, 12],
    [-80, -5, 79, 14, 12], [-104, -93, 69]])
  jacket(t, amber, { lapel: 0xc07f29, open: 1.74, hem: 1078, button: null, trim: gold })
  clasp(t, steel, 1382, 2, 35, 44)
  bandolier(t, carbon, -1, { width: 18, metal: brass, extra: 13 })
  gem(t, 0x276957, [-10, 1202, 139], 19, brass)
  belt(pelvis, ivory, steel, 994, 121, 161, 121)
  drape(skirt, ivory, [[643, 192, 172, 2.72], [852, 184, 133, 2.9], [1007, 158, 136, 3.07]],
    { fold: 3, lining: 0xc8bab2, wave: 13 })
  if (d.battle) blade(limbs.find((l) => l.s < 0).held,
    { trim: brass, grip: 0x5c3124, swept: 109, length: 782, guard: 77, dir: 1 })
  else sword(pelvis, { c: 0x26232b, grip: 0x5c3124, metal: brass, lean: 1.05, guard: 78, z: 49 })
  for (const { arm, fore, shin } of limbs) {
    arm.loft(amber, [[1141, 87, 93], [1186, 84, 90], [1248, 78, 84]], 18, { folds: 8, seam: 0.07 })
    binding(fore, ivory, 797, 1092, 43, 8, { taper: 21 })
    binding(shin, 0x342e31, 129, 217, 63, 3)
  }
}

const officer = { top: navy, pants: blue, glove, shoe: blackBoot, bootY: 394, tucked: 406, detail: uniform }
export const cast = [
  {
    id: 'edward-elric', name: 'Edward Elric', role: 'State Alchemist · Fullmetal', cm: 153,
    bangs: hair.ed, hair: 0xf1c458, skin: 0xffd1a3, fringe: 'parted', part: -6, length: 85, headSize: 1.08,
    jaw: 0.944, chin: 0.944, build: 0.956, nose: 0.82, volume: 1.042,
    face: { shout: 19, iris: 0xc38818, size: 10, width: 23.9, height: 11, tilt: 0.255, browY: 19, brow: 4.4,
      brows: 0x754626, fierce: 0.16, smile: -2, mouth: 19 },
    top: carbon, sleeves: vermilion, forearm: vermilion, rightGlove: steel, leftGlove: pearl, pants: carbon,
    shoe: 0x2a2020, bootY: 277, sole: 0x6e3426, armOut: 0.055, bend: 0.12, curlHand: [0.53, 0.2], detail: alchemist,
  },
  {
    id: 'alphonse-elric', name: 'Alphonse Elric', role: 'Alchemist · Bound armor', cm: 220, helmet: true,
    skin: coldiron, hair: coldiron, top: coldiron, pants: coldiron, glove: ink, shoe: coldiron, build: 1.28,
    bulk: 1.29, stance: 1.2, leg: 1.24, depth: 1.22, spread: 0.092, armOut: 0.101, curlHand: 0.42, detail: armor,
  },
  {
    id: 'winry-rockbell', name: 'Winry Rockbell', role: 'Automail mechanic · Resembool', cm: 163, body: 'f',
    bangs: hair.winry, equip: bladeGrip, hair: 0xf2c66b, skin: 0xffd7b6, part: -42, sweep: 0.64, length: 82, chin: 0.95, jaw: 0.942, headSize: 1.046,
    face: { smirk: -1.8, iris: 0x357aaa, height: 14.7, width: 24, size: 14, lashes: true, blush: 0.16, smile: 6, mouth: 21 },
    top: pearl, pants: 0x292536, sleeves: 0x742f40, shoe: ivory, sole: 0x49372e, bootY: 428, tucked: 442,
    armOut: 0.13, curlHand: [0.88, 0.1], pose: carry(-1, -0.2), detail: mechanic,
  },
  {
    ...officer, id: 'roy-mustang', name: 'Roy Mustang', role: 'Colonel · Flame Alchemist', cm: 173,
    bangs: hair.roy, hair: 0x171620, skin: 0xf2c5a3, length: 108, part: 28, sweep: -0.57, chin: 1.057, jaw: 1.035,
    face: { smirk: 2.1, iris: 0x393643, height: 8.4, width: 23, size: 8, brow: 5, tilt: 0.165, fierce: 0.14, smile: 3 },
    glove: pearl, build: 1.065, armOut: 0.052,
  },
  {
    ...officer, id: 'riza-hawkeye', name: 'Riza Hawkeye', role: 'First lieutenant · Eastern Command', cm: 168,
    body: 'f', bangs: hair.riza, equip: sidearmGrip, hair: 0xe4bf76, skin: 0xf6c9a4, fringe: 'parted', part: -44, sweep: 0.77, length: 63,
    face: { iris: 0x89523a, size: 9, height: 9.5, width: 24, brow: 3.2, tilt: 0.1, lashes: true, smile: -2 },
    jaw: 0.934, chin: 1.031, build: 0.941, armOut: 0.046,
  },
  {
    id: 'scar', name: 'Scar', role: 'Survivor · Ishval', cm: 188, skin: 0xc88962,
    tufts: {
      edge: [
        [-111, 47], [-134, 84], [-136, 122], [-103, 147], [-113, 172], [-63, 167], [-63, 186],
        [-25, 182, 36], [-10, 201], [23, 177], [42, 209, -61], [71, 182], [99, 180], [94, 156, 62],
        [126, 144], [119, 113, 8], [135, 99], [119, 59],
      ],
      back: [[171, -112, 28], [158, -154, 37], [104, -176, 12], [25, -158], [-31, -149]], width: 17, lean: 0.23, scatter: 0.78,
    },
    bangs: brush({ height: 71, peak: 7, tilt: 19, rise: 48, back: 46, rough: 1.35 }),
    hair: 0xe8e0d7, length: 49, volume: 0.997, spikes: 48, fringe: 'none', hairline: 71, sweep: -0.28,
    face: { iris: 0x8a242b, width: 23, size: 6.6, height: 8.2, brow: 6, brows: 0x50423b,
      tilt: 0.17, fierce: 0.2, smile: -4, mouth: 27, tired: true }, paint: scar,
    chin: 1.075, jaw: 1.126, nose: 1.27, build: 1.172, bulk: 1.282, leg: 1.055, stance: 1.12, drape: 0.4,
    top: ivory, sleeve: 'none', pants: 0x36403f, shoe: 0x352e2c, bootY: 284, spread: 0.098,
    baggy: 0.82, tucked: 302, curlHand: 0.68, armOut: 0.079, detail: ishvalan,
  },
  {
    id: 'ling-yao', name: 'Ling Yao', role: 'Twelfth prince · Xing', cm: 172,
    hair: 0x161623, skin: 0xf1bd8e, sweep: -0.74, part: 49, fringe: 'parted', length: 97, jaw: 0.94,
    face: { iris: 0x282126, width: 26, height: 3, size: 4.5, tilt: 0.089, brow: 3.9, smile: 9, mouth: 31 },
    top: 0xf1bd8e, athletic: 0.92, sleeves: 0xd99c37, forearm: ivory, pants: 0x292830, shoe: 0x232129,
    armOut: 0.12, spread: 0.073, baggy: 0.73, detail: prince, equip: bladeGrip,
  },
  {
    ...officer, id: 'alex-louis-armstrong', name: 'Alex Louis Armstrong', role: 'Major · Strong Arm Alchemist',
    cm: 212, bald: true, hair: 0xf7df91, skin: 0xebb990, bulk: 1.45, build: 1.345, depth: 1.15,
    headWidth: 1.091, jaw: 1.283, chin: 1.233, nose: 1.4, stance: 1.236, leg: 1.22,
    face: { iris: 0x6490a4, size: 6.5, height: 6.6, width: 19, tilt: -0.14, fierce: 0.19, brow: 3,
      brows: 0x725339, mouthY: 85, smile: -5, mouth: 32, tired: true },
    paint({ line }, layer) {
      if (layer === 'over') line('M0 89 L1 110 M-7 -20 L-13 -42 M7 -23 L18 -39', '#86543e', 2.1)
    },
    armOut: 0.082, spread: 0.108, curlHand: 0.66, glove: coldiron,
  },
]
