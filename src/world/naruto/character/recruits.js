import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { belt, collar, ink, pearl, pouch, steel } from '../../../shared/cast/tailor.js'
import { binding, drape, robe } from '../../../shared/cast/layers.js'
import { spectacles, studs } from '../../../shared/cast/accessories.js'
import { carry } from '../../../shared/cast/arms.js'
import { sandals, sealHands, thighKit, wrap } from './field-gear.js'
import { obito as chapterObito } from './canon/rift.js'

const { sin, cos } = Math
const charcoal = 0x292739, plum = 0x49485e, ivory = 0xe0ded8, crimson = 0x9a2942
const field = {
  noShoes: true, bootY: 0, tucked: 362, leggings: wrap, pants: charcoal,
  armOut: 0.109, spread: 0.06, stance: 1.078, drape: 0.43,
}

function fieldLegs(limbs, skin, band = wrap) {
  for (const limb of limbs) {
    binding(limb.shin, band, 134, 363, 54, 8, { taper: 20, thread: tone(band, 0.71) })
    sandals(limb, skin, charcoal)
  }
}

export const obito = {
  // Retain the chapter portrait, scars and both eye painters. The shorter
  // combat uniform clears the hand seals and the high knee during a dash.
  ...chapterObito(false), ...field,
  id: 'obito-uchiha', role: 'Uchiha clan · Space–time ninjutsu', top: 0x39364b,
  equip: { ...sealHands }, curlHand: [0.71, 0.48],
  detail({ h, t, skirt, limbs }, d) {
    for (let i = -4; i <= 4; i++) {
      const x = i * 21
      h.tress(tone(d.hair, 1 + 0.15 * cos(i * 5)), [
        [x * 0.61, 122, 51, 23, 22], [x * 0.83, 90, 91 - i*i, 25, 19],
        [x, 68, 105 - 2*i*i, 16, 10], [x + 9, 45 + 12*sin(i * 1.28), 108 - 2*i*i],
      ])
    }
    drape(t, d.top, [[1363, 108, 103], [1402, 128, 122], [1466, 150, 139], [1472, 152, 140]],
      { gap: 0.14, lining: 0xc7bda6, trim: 0x242231, seam: 3 })
    robe(skirt, d.top, { hem: 596, waist: 166, radius: 217, opening: 0.49, gap: 0.019,
      lining: charcoal, stripe: 0x272536, seam: 3, wave: 4 })
    for (const s of sides) {
      t.tube(ink, [[s*142, 1390, 54, 23, 7], [s*104, 1332, 103, 22, 7],
        [s*49, 1254, 115, 19, 7], [0, 1198, 112, 18, 7],
        [-s*117, 1020, 73, 21, 7]], 1, 10, { square: 0.42 })
    }
    t.box(steel, [0, 1199, 119], [45, 48, 9], 5, [0, 0, 0.78])
    t.ball(ink, [0, 1199, 125], [13, 13, 3])
    t.box(pearl, [0, 1181, -105], [14, 94, 11], 4)
    t.ball(pearl, [0, 1260, -112], [65, 66, 12])
    t.ball(0xb52c3c, [0, 1281, -120], [64, 48, 10])
    belt(t, ink, steel, 1008, 59, 172, 127)
    pouch(t, 0x735e55, [-117, 963, -127], [138, 97, 64], -2.74)
    for (const { fore, s } of limbs) {
      binding(fore, charcoal, 810, 1043, 46, 7, { taper: 22 })
      for (let j = 0; j < 3; j++) {
        fore.box(0x696a79, [s*(45+j*6), 859+j*59, 0], [15, 56, 78+j*5], 6)
        fore.ball(steel, [s*(54+j*6), 859+j*59, 0], [3, 5, 5])
      }
    }
    fieldLegs(limbs, d.skin)
  },
}

// Three interleaved strands travel around the same ellipse. The projecting
// ends and loops terminate behind the knot, clear of the moving forearms.
function soundKnot(t) {
  const violet = [0x79639d, 0x9782bd, 0x8871ae]
  for (let j = 0; j < 3; j++) {
    const path = []
    for (let i = 0; i <= 144; i++) {
      const a = tau*i/144, spin = 13*a + tau*j/3
      path.push([(185+17*cos(spin))*sin(a), 1005+17*sin(spin), (139+17*cos(spin))*cos(a)])
    }
    t.tube(violet[j], path, 17, 7, { cap: false })
  }
  for (const s of sides) {
    t.tube(violet[1], [[0, 1001, -161], [s*106, 1098, -171], [s*172, 1091, -180],
      [s*188, 1046, -190], [s*137, 1014, -200], [0, 999, -180]], 25, 10)
    t.tube(violet[0], [[0, 1001, -168], [s*79, 949, -180], [s*114, 863, -187]], 22, 10)
  }
  t.ball(violet[2], [0, 1008, -191], [58, 62, 42])
  t.loop(violet[1], [0, 1008, -190], 56, 46, 9, 'xz')
}

function boneBlade(p) {
  p.loft(0xe8dec8, [[-106, 25, 21], [-73, 17, 16], [61, 18, 17], [88, 37, 26],
    [117, 41, 25], [246, 33, 22], [442, 18, 14], [596, 1, 1]], 12, { folds: 5, seam: 0.08 })
  for (let i = 0; i < 5; i++) {
    const line = []
    for (let j = 0; j <= 17; j++) {
      const u = j/17, a = i*tau/5 + u*3.8, r = 1-u
      line.push([40*r*sin(a), 103+491*u, 26*r*cos(a), 13*r+1, 11*r+1])
    }
    p.tube(i%2 ? ivory : pearl, line, 1, 7)
  }
}

export const kimimaro = {
  ...field, id: 'kimimaro', name: 'Kimimaro', role: 'Sound Five · Kaguya clan', cm: 166,
  skin: 0xefdccd, hair: 0xe0e3e0, top: ivory, sleeve: 'rolled', length: 267,
  fringe: 'none', hairline: 75, sideStart: 1.39, headWidth: 0.951, build: 0.932,
  face: { iris: 0x408374, pupil: 0.39, width: 28, height: 8.4, size: 9.2, tilt: 0.18,
    brow: 1.8, fierce: 0.24, smile: -1.7, mouth: 18, shout: 14 },
  paint({ oval, line }, layer) {
    if (layer !== 'over') return
    for (const s of sides) {
      oval(s*14, -43, 5.5, 5.5, crimson)
      line('M' + s*19 + ' 4 Q' + s*43 + ' 19 ' + s*72 + ' -7', 0x963042, 2.3)
    }
  },
  curlHand: [0.94, 0.36], pose: carry(-1, 0.57),
  equip: { grip: [1.18, 2.51], tip: [0, 0.596, 0], pose: carry(-1, 0.57, false) },
  detail({ h, t, skirt, limbs }, d) {
    for (const s of sides) {
      for (let j = 0; j < 4; j++) {
        const x = s*(74+j*6)
        h.tress(tone(d.hair, 0.77 + 0.083*j), [[s*(8+12*j), 143, 48, 23, 16],
          [s*(31+14*j), 99, 99-j*7, 19, 14], [x, 22, 90-j*5, 15, 13],
          [s*86, -61, 91, 10, 9], [x, -128, 103, 11, 9], [x+s*12, -221+12*j, 116]])
      }
      for (let i = 0; i < 3; i++) h.loop(crimson, [s*86, -60+i*9, 91], 22, 18, 5, 'xz')
      t.tube(0xc2bdb7, [[s*109, 1404, 66, 24, 10], [s*79, 1331, 109, 26, 10],
        [s*31, 1214, 107, 23, 8], [-s*44, 1054, 98, 21, 7]], 1, 10)
    }
    collar(t, ivory, 34, wrap, 83, 80)
    robe(skirt, charcoal, { hem: 449, radius: 242, opening: 0.36, lining: ink, wave: 8 })
    soundKnot(t)
    boneBlade(limbs[0].held)
    for (const { fore, arm } of limbs) {
      arm.loft(ivory, [[1063, 97, 111], [1072, 98, 113], [1177, 86, 94], [1282, 84, 89]], 22,
        { folds: 7, seam: 0.04 })
      binding(fore, wrap, 805, 921, 44, 5, { taper: 12 })
    }
    fieldLegs(limbs, d.skin)
  },
}

export const kabuto = {
  ...field, id: 'kabuto-yakushi', name: 'Kabuto Yakushi', role: 'Hidden Sound · Medical ninja',
  cm: 176, top: plum, hair: 0xc5c7d2, skin: 0xefd0b5, length: 0, fringe: 'none', hairline: 77,
  volume: 0.94, headWidth: 0.96, chin: 1.055, nose: 1.08, armOut: 0.15,
  face: { iris: 0x39303a, pupil: 0.68, size: 7.6, height: 7.7, width: 24, tilt: 0.17,
    brow: 2.7, smile: 1.4, smirk: 1.8, mouth: 19, shout: 12 },
  equip: { ...sealHands }, curlHand: [0.12, 0.31],
  detail({ t, h, limbs, skirt }, d) {
    spectacles(h, 0x626571, { width: 32, height: 29, square: 1, radius: 3.4 })
    for (const s of sides) for (let i = 0; i < 5; i++) {
      const y = 107-i*25
      h.tress(tone(d.hair, 0.75+i*0.052), [[s*55, y+19, 54, 17, 22],
        [s*96, y, 21, 18, 17], [s*91, y-11, -56, 22, 16],
        [s*51, y*0.56-34, -101, 19, 12], [0, -47, -123]], [0, 1, 0])
    }
    h.loop(ink, [0, -45, -121], 34, 31, 8)
    for (let i = -3; i <= 3; i++) {
      h.tress(tone(d.hair, 0.88+0.12*cos(i)), [[i*5, -43, -120, 13, 14],
        [i*12, -54, -169, 19, 20], [i*16, -71+7*sin(i), -219, 17, 14],
        [i*21, -103+17*cos(i), -265+9*i*i]], [1, 0, 0])
    }
    robe(skirt, plum, { hem: 343, gap: 0.07, opening: 0.57, radius: 243, stripe: charcoal, lining: ink, seam: 4 })
    drape(t, 0x54556d, [[1108, 288, 177, 0.27], [1120, 287, 176, 0.269],
      [1280, 275, 155, 0.2], [1373, 243, 132, 0.16], [1430, 139, 106, 0.14]],
    { trim: charcoal, lining: charcoal, seam: 4, wave: 5 })
    t.ball(plum, [0, 1383, -103], [144, 74, 92])
    t.loop(charcoal, [0, 1424, -28], 132, 137, 14, 'xz')
    t.box(steel, [0, 1348, 135], [111, 32, 12], 5)
    studs(t, charcoal, [-43, 1348, 142], [43, 1348, 142], 3, 5)
    belt(t, charcoal, steel, 1032, 57, 171, 127)
    pouch(t, 0x74645c, [134, 968, -119], [146, 110, 68], 2.69)
    for (const { fore, thigh, s } of limbs) {
      if (s < 0) thighKit(thigh)
      fore.loft(plum, [[820, 84, 91], [833, 87, 94], [1025, 76, 87], [1103, 69, 80]], 24,
        { folds: 7, seam: 0.036 })
      fore.loft(charcoal, [[815, 85, 92], [833, 88, 95]], 24)
    }
    fieldLegs(limbs, d.skin, 0xadaab3)
  },
}
