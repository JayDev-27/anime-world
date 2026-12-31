import { captain } from './captain.js'
import { fringe } from '../../../shared/cast/fringe.js'
import { sides, tone, tau } from '../../../shared/cast/sculpt.js'
import { gold, steel, belt, ink, pearl } from '../../../shared/cast/tailor.js'
import { jacket, studs } from '../../../shared/cast/accessories.js'
import { bandolier, binding, cape, robe } from '../../../shared/cast/layers.js'
import { blade, carry, sword } from '../../../shared/cast/arms.js'
import { shirt, suit } from '../../../shared/cast/street.js'
import { brassPlate, coils, goggles, trousers } from './pirate-gear.js'
import { chopper } from './doctor.js'
import { franky } from './shipwright.js'
import { brook } from './musician.js'
import { jinbe } from './helmsman.js'

const jade = 0x315342, lime = 0x69873c, mulberry = 0x8f223f, black = 0x181725
const brass = 0xc0914c, brown = 0x6a3b28, navy = 0x213755, white = 0xf1f2f4, blonde = 0xeacc69

// The white hilt is held at the lips instead of being parented to a
// wrist. The shallow curve rises clear of both shoulders as the head turns.
function jawSword(h) {
  const at = (x, y = 0, z = 0, ...w) => [x, -61 + x * 0.054 + y, 85 + z + x * 0.08, ...w]
  h.tube(white, [at(-151), at(146)], 14, 13)
  for (let i = -5; i <= 5; i++) {
    const x = i * 25
    h.tube(0x9a865f, [at(x - 2), at(x + 2)], 15.4, 10)
    h.box(0x504648, at(x, 0, 14), [8, 8, 2], 0, [0, 0, 0.78])
  }
  h.tube(brass, [at(-161), at(-146)], 19)
  h.tube(brass, [at(143), at(155)], 63, 26)
  h.tube(0x685439, [at(155), at(159)], 46, 20)
  h.tube(brass, [at(159), at(196)], 19)
  const steel = [], edge = [], ridge = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, width = i < 12 ? 16.5 - 3.8 * t : 0.51
    const x = 187 + 826 * t, y = 36 * t * t
    steel.push(at(x, y, 0, width, Math.min(5, width)))
    edge.push(at(x, y - width * 0.77, 0, width * 0.29, 3.42))
    ridge.push(at(x, y + width * 0.41, 4.5))
  }
  h.tube(0x8297ac, steel, 1, 9, { axis: [0, 1, 0], square: 1.71 })
  h.tube(pearl, edge, 1, 8, { axis: [0, 1, 0] })
  h.tube(0x445777, ridge, 1.4, 5)
}

function shortCut(h, d) {
  // With short hair the root should meet the scalp almost tangentially.
  // A shallow widow's peak, sharp temples, and bristles swept to the back.
  for (let i = -10; i <= 10; i++) {
    const t = i * 0.103, x = Math.sin(t), z = Math.cos(t)
    const front = Math.abs(t)
    const y = 62 + 14 * Math.sin(front * 3.53) - 46 * front ** 6 + 7 * Math.sin(i * 4.29)
    const axis = [z, 0, -x]
    h.tress(tone(d.hair, 0.96 + 0.063 * Math.cos(i * 1.78)), [
      [x * 114 + 11 * Math.sin(i * 1.6), y - 8, z * 112 - 9, 0.52, 0.73],
      [x * 109, 0.69 * y + 34, z * 115 - 9, 8, 5],
      [x * 107, 99 + 4 * Math.sin(i), z * 110 - 8, 12, 7],
      [x * 102 - 7 * x, 128 + 8 * Math.sin(i * 2.2), z * 108 - 28, 8, 8],
      [x * 96 - 14, 136 + 11 * Math.cos(i * 1.3), z * 96 - 33, 0.5, 0.5]], axis, 7)
  }
  for (let j = 0; j < 5; j++) {
    const count = [11, 19, 24, 23, 24][j]
    for (let i = 0; i < count; i++) {
      const a = (i + j * 0.57) * tau / count, x = Math.sin(a), z = Math.cos(a)
      if (z > [1, 1, 1, 0.54, 0.27][j]) continue
      const seed = Math.sin(i * 3.89 + j * 5.46)
      const y = [145, 129, 97, 49, 2][j] + 7 * Math.sin(1.63 * i)
      const r = [33, 68, 93, 104, 101][j]
      const path = (l, hi, lean, w, deep) =>
        [(r + l) * x - lean * z, y + hi, (r + l) * z + lean * x - 9 - 8 * Math.max(0, -z), w, deep]
      const lift = [23, 22, 18, 11, -17][j] + 10 * seed
      const spread = 16 + j * 1.7 + 7 * Math.sin(i * 6.98 + 5 * j)
      h.tress(tone(d.hair, 0.94 + 0.071 * seed + 0.031 * (2 - j)),
        [path(-16, -21, 4, 16, 13), path(1, -3, 0, 18, 13), path(spread * 0.46, lift * 0.45, 4, 13, 8),
          path(spread, lift, 9 + 9 * Math.cos(i * 8.64), 0.56, 0.4)], [z, 0, -x], 8)
    }
  }
}

function threeSwords({ t, skirt, limbs, h }, d) {
  const combat = d.battle && d.drawn
  // The sheaths fan out in depth. Both guards and pommels have clear
  // separation in the quarter view and follow the same hip rotation.
  for (let i = 0; i < (d.drawn && !d.battle ? 2 : 3); i++) {
    const c = [0x6f282b, black, 0xddd6c9][i]
    sword(t, { s: -1, c, x: 172 + i * 17, z: 171 - 129 * i, y: 982 + 38 * i, lean: 0.682 + 0.26 * i,
      h: 841 + 53 * i, metal: brass, grip: c, guard: 74, empty: combat })
  }
  if (combat) {
    blade(limbs[0].held, { dir: 1, width: 24, swept: 58, length: 885, grip: mulberry, trim: brass })
    blade(limbs[1].held, { dir: 1, width: 25, swept: -62, length: 837, grip: black, trim: brass })
    jawSword(h)
  } else if (d.drawn) blade(limbs[0].held, { dir: 1, width: 26, edge: 0x8ba1b9, inlay: pearl,
    swept: 61, length: 885, grip: white, trim: brass })
  robe(skirt, jade, { radius: 239, hem: 296, gap: 0.02, opening: 0.142, stripe: 0x243c33, band: 9 })
  jacket(t, jade, { open: 1.32, lapel: 0x2d4b3c, lining: 0x223d36, trim: 0x213b33 })
  t.loft(lime, [[1028, 157, 129], [1204, 167, 123]], 24, { folds: 18, seam: 0.025 })
  for (let i = -4; i <= 4; i++) {
    const x = 28 * i
    t.tube(0x324824, [[x, 1053, 131 - x * x * 0.00274], [x, 1205, 127 - x * x * 0.00238]], 2.2)
  }
  for (let j = 0; j < 3; j++)
    belt(t, tone(mulberry, 0.85 + 0.084 * j), null, 965 + 32 * j, 42, 183 + j * 2, 138)
  skirt.tube(mulberry, [[145, 1017, 102, 45, 32], [171, 927, 138, 34, 17],
    [206, 826, 149, 38, 13], [198, 586, 199, 38, 12]], 1, 10, { square: 0.44 })
  for (let i = 0; i < 4; i++) {
    const x = -92 + 7 * i, y = 424 + i * 104
    skirt.box(brass, [x, y, 157 - i * 10], [43, 21, 11], 5)
    skirt.ball(gold, [x, y, 166 - i * 10], [9, 11, 7])
  }
  for (const { fore } of limbs)
    fore.loft(jade, [[914, 69, 84], [958, 83, 89], [1088, 72, 79]], 19, { folds: 6, seam: 0.041 })
  limbs[1].arm.loft(black, [[1104, 72, 83], [1191, 79, 86]], 20)
  t.tube(0xae6c53, [[-34, 1363, 117], [0, 1302, 123], [31, 1254, 114]], 4)
  for (let j = 0; j < 3; j++) {
    const x = 98 + j * 8
    h.loop(gold, [x, -39, 7], 5, 6, 2, 'xy', 9)
    h.tube(gold, [[x, -44, 7], [x + j * 3, -78 - 6 * j, 9]], 3.5)
  }
}

function navigator({ t, h, skirt, limbs }, d) {
  robe(skirt, d.classic ? 0xe79728 : white, { hem: 697, y: 1007, radius: 208,
    stripe: d.classic ? 0xf4d65c : 0xe2e1e7, wave: 5, band: 16 })
  if (d.classic) {
    for (const y of [1042, 1092, 1234, 1267, 1301]) {
      const width = 141 + (y - 1042) * 0.16
      belt(t, navy, null, y, 31, width, width * 0.67)
    }
    for (const { s, arm } of limbs) {
      arm.loft(navy, [[1209, 71, 79], [1237, 71, 78]], 18)
      t.tube(navy, [[s * 72, 1421, 66], [s * 51, 1379, 98], [0, 1324, 116]], 9)
    }
    return
  }
  belt(skirt, brown, steel, 947, 72, 181, 141)
  skirt.loop(steel, [-69, 956, 136], 37, 37, 10, 'xy')
  for (let i = 0; i < 13; i++) {
    const a = tau * i / 13
    skirt.ball(steel, [185 * Math.sin(a), 949, 145 * Math.cos(a)], [6, 7, 6])
  }
  for (const { s, fore } of limbs) {
    h.tress(d.hair, [[s * 74, 63, 55, 21, 16], [s * 99, -104, 66, 21, 15],
      [s * 113, -174, 99, 11, 7], [s * 82, -258, 117]])
    fore.loft(white, [[778, 68, 71], [817, 67, 76], [907, 56, 59]], 19)
    fore.loop(steel, [0, 805, 0], 67, 79, 5, 'xz')
  }
  const p = limbs[0].held
  p.loft(0xbc7631, [[-661, 16], [839, 16]], 12)
  for (let i = -1; i <= 1; i++) {
    const y = i * 419 + 89
    p.loft(gold, [[y - 62, 21], [y - 37, 22], [y + 39, 23], [y + 61, 19]], 14)
  }
  for (const y of [-664, 839]) p.ball(gold, [0, y, 0], [26, 38, 26])
  const fore = limbs[1].fore
  fore.loop(0xd48631, [0, 788, 0], 68, 81, 8, 'xz')
  fore.ball(0x6dbcdd, [61, 797, 44], [23, 23, 23])
}

function sniper({ h, t, limbs }, d) {
  const yellow = 0xebbc50, ivory = 0xf8e8cd
  h.tube(d.skin, [[0, -8, 91, 16], [0, -15, 137, 12], [0, -26, 211, 11]], 1, 14)
  h.ball(d.skin, [0, -26, 211], [12, 13, 13])
  for (let i = 0; i < 25; i++) {
    const a = 1.23 + 3.82 * i / 24
    const center = [Math.sin(a) * (118 + 16 * Math.sin(i * 7)),
      15 + Math.sin(i * 3.46) * 64, 151 * Math.cos(a) - 26]
    h.ball(0x251d23, center, [48, 54, 58], null, 11)
    coils(h, 0x32232b, center, 54, [Math.sin(a), center[1] / 71, Math.cos(a) + 0.17], i, 4)
  }
  h.loft(ivory, [[51, 119, 123], [98, 129, 127], [139, 111, 117], [178, 62, 84]], 25)
  h.loft(0x78924c, [[41, 116, 127], [76, 124, 128]], 24)
  goggles(h, 0x75b5c6, 0x885232, { y: 104, z: 121 })
  for (const { s, arm, fore, ...limb } of limbs) {
    h.ball(0xcc803a, [s * 106, -12, 1], [37, 67, 61])
    h.ball(ivory, [s * 126, -12, 7], [24, 57, 49])
    for (let j = 0; j < 5; j++) h.ball(ink, [s * 142, -49 + j * 16, 33], [4, 4, 4], null, 7)
    trousers({ ...limb, s }, yellow, ivory, true)
    t.tube(0xc96037, [[s * 86, 994, 108, 22, 11], [s * 104, 1286, 92, 21, 11],
      [s * 126, 1406, 61, 19, 13], [s * 127, 1423, -36, 19, 13], [s * 115, 1246, -99, 21, 11],
      [s * 87, 969, -114, 21, 11]], 1, 9)
    if (s === 1) binding(fore, navy, 792, 921, 48, 5, { taper: 9, thread: pearl })
    arm.loop(brown, [0, 1182, 0], 58, 66, 6, 'xz')
  }
  bandolier(t, ivory, -1, { width: 29, extra: 26 })
  belt(t, ivory, null, 1017, 84, 174, 125)
  t.box(brown, [0, 961, 131], [102, 211, 33], 13)
  for (const y of [904, 956, 1009]) t.ball(gold, [0, y, 153], [8, 8, 5])
  t.ball(0xaa4c2e, [189, 898, -119], [124, 136, 113], null, 18)
  const p = limbs[0].held
  p.loft(0x392424, [[-355, 15], [205, 19]], 12)
  for (const s of sides) p.tube(0x456838, [[0, 172, 0], [s * 92, 237, 0], [s * 123, 359, 0]], 15)
  const cord = p.start()
  p.tube(0xc7a57a, [[-123, 359, 0], [0, 274, -19], [123, 359, 0]], 3.5, 5)
  // The live elastic replaces the resting line while the off hand draws it.
  if (d.battle) p.fold(cord, (x, y, z) => [x * 0.017, 170 + (y - 274) * 0.036, z * 0.1])
}

function cook(parts, d) {
  const { h, t, limbs } = parts
  if (d.white) {
    shirt(t, white, 0x9a9284)
    belt(parts.pelvis, 0x292131, brass, 971, 46, 163, 116)
  } else {
    suit(parts, black, 0x24405f, { lapel: 0x222133, lining: 0xa9c3ce, button: 0xba8d52 })
    for (const s of sides)
      studs(t, gold, [s * 72, 977, 111], [s * 69, 1177, 106], 3, 11)
  }
  for (let i = 0; i < 6; i++) {
    const w = 1 - i * 0.11
    h.tress(tone(blonde, 0.82 + 0.037 * i), [[23 - i * 7, 132, 37, 22, 21],
      [-48 + 9 * i, 87, 83, 31, 22], [-82 + 14 * i, 27, 69 + i * 11, 17, 13],
      [-106 + i * 15, -98 * w, 19 + i * 17]])
  }
  for (const { fore } of limbs)
    fore.loft(d.top, [[d.white ? 1018 : 783, 53, 64], [d.white ? 1110 : 858, 58, 64]], 18)
}

function history({ t, h, limbs, skirt, cloak }, d) {
  const purple = 0x7c68ad
  if (d.shades) goggles(h, 0xbd4e30, brass, { y: 83, z: 112 })
  else {
    cape(cloak, 0x574b93, { lining: 0x44356d, width: 342, hem: 704, wind: 64, opening: 1.47 })
    for (let j = 0; j < 30; j++) {
      const a = 0.614 + (tau - 1.228) * j / 29
      const x = Math.sin(a), z = Math.cos(a), y = 1367 - 56 * z
      const color = tone(purple, 0.88 + 0.17 * Math.sin(j * 7))
      t.lock(color, [[x * 144, y + 48, z * 112, 45, 36], [x * 224, y - 28, z * 156, 51, 42],
        [x * (289 + Math.cos(3 * j) * 23), y - 98, z * 208, 31, 34], [x * 331, y - 156, z * 209]])
    }
  }
  shirt(t, d.top, 0x455876)
  skirt.loft(d.top, [[913, 175, 127], [1008, 154, 105], [1034, 146, 101]], 24)
  robe(skirt, d.skirtColor, { y: 955, hem: d.shades ? 269 : 508, radius: 259, gap: 0.02,
    opening: 0.12, stripe: d.shades ? 0xe59864 : 0x253658, wave: 12, band: 15, fold: 12 })
  belt(skirt, 0x433449, brass, 946, 66, 186, 144)
  for (let j = 0; j < 16; j++) {
    const a = tau * j / 16
    skirt.ball(steel, [187 * Math.sin(a), 946, 147 * Math.cos(a)], [6, 8, 6])
  }
  for (const { fore } of limbs) for (const y of [794, 841]) fore.loop(brass, [0, y, 0], 43, 51, 6, 'xz')
  if (d.shades) for (let j = 0; j < 6; j++)
    brassPlate(skirt, [111 + 11 * j, 764 - 77 * j, 91 + Math.cos(j) * 13], 0.71, pearl)
}

const rightGrip = carry(-1, 0.78), leftGrip = carry(1, 0.78)
const zoro = {
  id: 'roronoa-zoro', name: 'Roronoa Zoro', role: 'Swordsman · Straw Hat Pirates', cm: 181,
  equip: { grip: [1.18, 2.51], tip: [0.048, 1.019, 0.033], otherTip: [-0.051, 0.971, -0.035],
    dualGrip: true, curlHand: [0.94, 0.93], pose(rig, motion) {
      rightGrip(rig, motion)
      leftGrip(rig, motion)
    } },
  skin: 0xe1a47f, hair: 0x83c27d, crop: shortCut, hairline: 75,
  volume: 0.965, jaw: 1.121, chin: 1.099, nose: 1.238, build: 1.188, bulk: 1.164, armOut: 0.18,
  stance: 1.122, spread: 0.076, depth: 1.117, curlHand: 0.572,
  face: { smirk: -2.4, iris: 0x42464a, width: 22.9, height: 7, size: 5.9, brow: 4.9, brows: 0x292622, tilt: 0.173,
    angular: true, browY: 16, fierce: 0.094, smile: -1.8, mouth: 26 },
  paint({ shape, line, dark, skin }, layer) {
    if (layer !== 'over') return
    shape('M13 -10 L72 -22 L78 16 L21 19 Z', skin)
    line('M21 2 Q46 5 68 -6', dark, 3.2)
    line('M49 -81 L43 -18 L42 4 L35 47', '#95583e', 3.8)
    line('M15 -10 L69 -32', dark, 4.8)
  },
  top: jade, shirt: 0xe1a47f, sleeve: 'rolled', pants: black, shoe: black,
  bootY: 459, form: 'Three swords', detail: threeSwords,
}
const nami = {
  id: 'nami', name: 'Nami', role: 'Navigator · Straw Hat Pirates', cm: 170, body: 'f',
  bangs: fringe(20, [
    [-92, -53, 6, 12], [-85, -13, 10, 15], [-88, 28, 23, 20], [-74, 26, 29, 19],
    [-67, 37, 24, 23], [-47, 49, 12, 21], [-22, 54, 11, 19], [8, 12, -15, 14, 4],
    [56, 41, -22, 23], [72, 21, -18, 21], [80, 2, -6, 16], [91, -47, -7, 14],
  ]),
  hair: 0xe87926, skin: 0xffcdac, fringe: 'parted', part: 29, length: 491, curl: 39, wave: 0.771, sweep: -0.42,
  sideStart: 1.131, jaw: 0.941, headSize: 1.016, armOut: 0.097,
  face: { smirk: -2.6, iris: 0x81512b, width: 28, size: 14, height: 15.3, tilt: 0.161, brow: 2.9, browY: 23,
    lashes: true, smile: 6, mouth: 24, brows: 0x793b26 }, top: white, pants: 0x284579, shoe: 0x6e402e,
  equip: { grip: [0.425, 2.38], tip: [0, 0.872, 0] },
  bootY: 354, pose: carry(-1, 0.025), curlHand: [0.904, 0.287], form: 'Clima-Tact', detail: navigator,
}
const sanji = {
  id: 'sanji', name: 'Sanji', role: 'Cook · Straw Hat Pirates', cm: 180,
  bangs: fringe(36, [
    [-99, -79, 9, 18], [-84, -68, 16, 14], [-78, -49, 8, 21], [-53, -51, -6, 17],
    [-42, -35, -10, 23], [-27, -37, -9, 22], [-23, -15, 1, 16], [-2, -18, -17, 16],
    [15, 31, 4, 16], [46, 41, -3, 17], [68, 29, -11, 24], [81, -14, -7, 18],
    [91, -56, -6, 14],
  ]),
  hair: blonde, skin: 0xf5bd91, part: 48, sweep: -0.66, fringe: 'parted', length: 114, sideStart: 1.23,
  chin: 1.128, jaw: 1.048, headWidth: 0.915, nose: 1.274, build: 0.939, leg: 0.849, stance: 1.061,
  face: { smirk: 3.1, iris: 0x364158, width: 24, size: 6.4, height: 8.2, tilt: 0.157, brow: 0,
    browY: 19, stubble: true, smile: 4.1, mouth: 24 },
  paint({ line, dark }, layer) {
    if (layer !== 'over') return
    line('M70 -27 Q44 -24 23 -14 C8 -6 1 -23 12 -26 Q22 -28 17 -18', dark, 3.8)
    line('M-8 99 L-3 108 M0 95 L0 112 M7 99 L5 107', '#4b2b25', 3.6)
  },
  top: black, shirt: 0xb0c6d7, pants: black, shoe: 0x1c1921, sole: 0x281d1d, form: 'Double-breasted suit', detail: cook,
}
const robin = {
  id: 'nico-robin', name: 'Nico Robin', role: 'Archaeologist · Straw Hat Pirates', cm: 188,
  bangs: fringe(1, [
    [-96, -38, 2, 16], [-89, 21, 9, 15], [-70, 37, 3, 16], [-53, 36, 5, 15],
    [-47, 40, -1, 14], [-23, 33, -4, 18], [-7, 35, -7, 15], [-2, 40, 3, 13],
    [22, 34, -7, 19], [37, 35, -4, 16], [58, 34, -7, 17], [62, 38, 4, 13],
    [76, 35, -4, 15], [87, 13, -4, 14], [97, -62, -4, 13],
  ]),
  body: 'f', skin: 0xf8c9b0, hair: 0x191a33, length: 253, sideStart: 1.18, part: 3, fringe: 'straight',
  bangY: 11, headWidth: 0.952, chin: 1.072, jaw: 0.956, nose: 1.209, armOut: 0.131, headSize: 0.992,
  face: { smirk: 2, lipTint: 0.16, iris: 0x3e789d, width: 26.4, height: 11.2, size: 11.2, lashes: true, browY: 20, brow: 2.9,
    tilt: 0.107, mouth: 22.8, smile: 4.7 }, top: 0xdae0f3, skirtColor: navy,
  pants: 0x20213c, sleeves: 0x7965a2, shoe: 0x20182b, bootY: 456, sleeve: 'short', form: 'Purple collar', detail: history,
}

export const cast = [
  captain,
  { ...zoro, alternate: { ...zoro, id: 'zoro-drawn', form: 'Wado Ichimonji', drawn: true,
    pose: carry(-1, 0.66), curlHand: [0.97, 0.44] } },
  { ...nami, alternate: { ...nami, id: 'nami-sailor', form: 'Sailor stripes', classic: true,
    length: 112, curl: 7, wave: 0.2, sleeve: 'short', pose: undefined, curlHand: 0.22 } },
  {
    id: 'usopp', name: 'Usopp', role: 'Sniper · Straw Hat Pirates', cm: 176, hair: 0x231c21, skin: 0xbd7852,
    length: 84, wave: 0.94, fringe: 'none', chin: 1.123, jaw: 1.107, nose: 0, armOut: 0.145,
    build: 0.982, leg: 1.025, stance: 1.14, spread: 0.091, focusZ: 77, portraitDistance: 1.803,
    face: { iris: black, width: 22, height: 17.4, size: 6.1, brow: 6, browY: 26, roundness: 1,
      mouth: 43, smile: 9, tilt: 0.081 },
    paint({ line, shape, dark }, layer) {
      if (layer !== 'over') return
      const mouth = 'M-58 51 Q0 73 58 51 Q58 82 0 81 Q-57 81 -58 51 Z'
      shape(mouth, '#d48d79', '#794132', 1.8)
      line('M-52 60 Q0 80 52 60', '#703329', 2.2)
      shape('M-20 111 L0 87 L21 111 Z', dark)
    },
    top: 0xd99749, pants: 0xebbc50, sleeve: 'none', shoe: 0x81503a, leggings: 0xbd7852,
    equip: { grip: [0.549, 1.83], tip: [0, 0.274, -0.019] },
    curlHand: [0.892, 0.283], pose: carry(-1, 0.149), detail: sniper,
  },
  { ...sanji, alternate: { ...sanji, id: 'sanji-white', form: 'Kitchen whites', white: true,
    top: white, shirt: white, sleeve: 'rolled' } },
  chopper,
  { ...robin, alternate: { ...robin, id: 'robin-shades', form: 'Sunglasses', shades: true,
    length: 537, fringe: 'none', top: 0x2a417a, sleeves: 0x2a417a, skirtColor: 0xc95b50 } },
  franky, brook, jinbe,
]
