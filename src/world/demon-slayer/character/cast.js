import { castModel } from '../../../shared/cast/model.js'
import { fringe } from '../../../shared/cast/fringe.js'
import { brush } from '../../../shared/cast/tufts.js'
import { mix, sides, tau } from '../../../shared/cast/sculpt.js'
import { belt, collar, gold, pearl, steel } from '../../../shared/cast/tailor.js'
import { obi, sandals } from '../../../shared/cast/eastern.js'
import { robe } from '../../../shared/cast/layers.js'
import {
  boarMask, butterflyClip, gyomeiGear, hanafudaEarrings, haori,
  heldKatana, inosukeGear, mitsuriBraids, mitsuriDetails,
  nezukoBox, nezukoDetails, nichirin, obanaiGear, tengenGear,
} from './slayer-gear.js'

const { sin, cos, abs, floor, max } = Math
const min1 = (v) => (v > 1 ? 1 : v)

// 1. Tanjiro Kamado — Ichimatsu jade/charcoal haori, swept burgundy-tipped tufts, forehead scar, earrings, box
const tanjiroCheck = (a, y) => ((floor((a + Math.PI) / 0.34) + floor(y / 118)) & 1) === 0 ? 0x189f78 : 0x1d1c24
const tanjiro = {
  id: 'tanjiro', name: 'Tanjiro Kamado', cm: 165,
  skin: 0xfad2b6, hair: 0x3b1822, tips: 0x992638,
  length: 0, volume: 1.03, hairline: 62,
  top: 0x2a1d24, pants: 0x2a1d24, shoe: 0x5c3c28, bootY: 110, baggy: 0.55,
  build: 0.96, stance: 1.04,
  tufts: {
    width: 24, lean: 0.14, bend: 0.25, scatter: 1.05,
    edge: [
      [-146, 8, -28], [-158, 52, -18], [-146, 102, -8], [-128, 148, 0],
      [-94, 182, 8], [-44, 198, 16], [12, 206, 18], [62, 188, 14],
      [112, 164, 4], [142, 122, -6], [156, 68, -16], [146, 12, -26],
    ],
    back: [[164, -158, -14, 10], [108, -176, 10, 12], [44, -174, -10, 12], [-22, -158, 0, 10]],
  },
  bangs: brush({ height: 52, peak: 8, tilt: 12, rise: 42, back: 22, rough: 1.0 }),
  face: {
    iris: 0x8d2a3d, width: 28, height: 15.5, size: 14, roundness: 0.92,
    brow: 4.2, brows: 0x2c141c, browY: 25, tilt: 0.04, smile: 5.5, mouth: 23,
  },
  paint({ shape, line }, layer) {
    if (layer !== 'over') return
    // Iconic flame-shaped Demon Slayer forehead scar above left brow (viewer right)
    shape('M26 -62 L40 -78 L52 -58 L70 -68 L62 -46 L76 -36 L52 -34 L44 -18 L34 -36 L20 -32 L28 -50 Z', '#8f2936', '#4d141d', 1.4)
    line('M36 -54 L54 -44 M50 -62 L40 -36', '#c44650', 2.0)
  },
  detail(parts) {
    haori(parts, tanjiroCheck, {
      hem: 530, gap: 0.25, wide: 1.02, inner: 0x2a1d24,
      sleeveShade: (a, y) => ((floor(a / 0.72) + floor(y / 118)) & 1) === 0 ? 0x189f78 : 0x1d1c24,
      legWrap: pearl, legWrapDark: 0x4b4250, sandalStrap: 0x9c2e3b,
    })
    hanafudaEarrings(parts.h)
    nezukoBox(parts.t)
    nichirin(parts.t, { sheath: 0x1b1a22, hilt: 0x1d1c24, wrap: 0x8f2432, guard: 0x21212a })
  },
}

// 2. Nezuko Kamado — Black-to-flame hair, pink asanoha kimono, checkered obi, dark haori, bamboo
const nezukoFringe = fringe(0, [
  [-86, -68, -10, 16, 10], [-66, -34, -8, 16, 14], [-38, 22, -16, 14, 10],
  [38, 22, 16, 14, 10], [66, -34, 8, 16, 14], [86, -68, 10, 16, 10],
])
const nezuko = {
  id: 'nezuko', name: 'Nezuko Kamado', body: 'f', cm: 155,
  skin: 0xfde0cf, hair: 0x1e1824, tips: 0xd95626,
  length: 470, wave: 0.65, curl: 26, sideStart: 1.12, hairBack: 112,
  top: 0xeba0b4, pants: 0x352936, shoe: 0x5c3c28, bootY: 110, build: 0.85,
  face: {
    iris: 0xf276ab, width: 28, height: 15.8, size: 14.5, roundness: 0.94,
    lashes: true, lash: 4.0, brow: 2.6, brows: 0x221a26, blush: 0.24, smile: 1.2,
  },
  paintEye({ oval, x, y, rx, size }) {
    oval(x, y, rx * 0.64, size * 0.64, '#ffd4e6')
    oval(x, y - size * 0.1, rx * 0.3, size * 0.3, '#f05c9a')
  },
  bangs: nezukoFringe,
  detail(parts) {
    robe(parts.skirt, 0xeba0b4, { hem: 265, radius: 222, waist: 154, y: 1030, stripe: 0x30242e, band: 24, depth: 0.032 })
    for (let row = 0; row < 4; row++) {
      const y = 390 + row * 145
      for (const s of sides) {
        parts.skirt.tube(0xc76985, [[s * 92, y - 55, 148 + row * -6], [0, y, 165 + row * -6], [-s * 92, y + 55, 148 + row * -6]], 2.2, 5)
      }
    }
    obi(parts.t, 0x99253e, 0xe8b54c, { y: 1055, h: 132, bow: true })
    for (let i = -3; i <= 3; i++) {
      for (let j = 0; j < 2; j++) {
        if ((i + j) % 2 === 0) parts.t.box(pearl, [i * 42, 1024 + j * 56, 134 - abs(i) * 5], [38, 46, 14], 2)
      }
    }
    haori(parts, () => 0x322831, {
      hem: 390, gap: 0.33, wide: 1.0, buttons: false,
      sleeveColor: 0x322831, legWrap: 0x352936, legWrapDark: null, sandalStrap: 0xd96e8c,
    })
    nezukoDetails(parts)
  },
}

// 3. Zenitsu Agatsuma — Sharp choppy yellow-to-orange layered bob, triangle gradient haori
const zenitsuFringe = fringe(0, [
  [-96, -18, -10, 26, 14], [-70, -4, -6, 26, 18], [-42, 10, -4, 24, 18],
  [-14, 14, 2, 22, 16], [14, 14, -2, 22, 16], [42, 10, 4, 24, 18],
  [70, -4, 6, 26, 18], [96, -18, 10, 26, 14],
])
const zenitsuTri = (a, y, f) => {
  const grad = mix(0xffcf33, 0xf26c1d, max(0, min1((1380 - y) / 860)))
  const cellA = ((a + Math.PI) / 0.44) % 1
  const cellY = (y / 128) % 1
  if (cellA > 0.32 && cellA < 0.72 && cellY > 0.25 && cellY < 0.25 + (cellA - 0.32) * 1.45 && f >= 0) return pearl
  return grad
}
const zenitsu = {
  id: 'zenitsu', name: 'Zenitsu Agatsuma', cm: 164.5,
  skin: 0xfad3b5, hair: 0xf4c838, tips: 0xeb6e1e,
  length: 120, volume: 1.04, sideStart: 1.15, curl: 18,
  top: 0x2a1f24, pants: 0x2a1f24, shoe: 0x5c3c28, bootY: 110, baggy: 0.55,
  tufts: {
    width: 28, lean: 0, bend: -0.1, scatter: 0.65,
    edge: [
      [-148, -32, -16], [-156, 8, -10], [-146, 56, -4], [-128, 108, 4],
      [-92, 152, 10], [-42, 174, 14], [0, 180, 14], [42, 174, 14],
      [92, 152, 10], [128, 108, 4], [146, 56, -4], [156, 8, -10], [148, -32, -16],
    ],
    back: [[142, -148, -8, 10], [72, -164, 6, 12], [-18, -158, 0, 12]],
  },
  bangs: zenitsuFringe,
  face: {
    iris: 0xc97b24, width: 29, height: 15.5, size: 13.5, roundness: 0.92,
    brow: 4.5, brows: 0xd99220, browY: 26, tilt: -0.05, smile: 2.0, mouth: 22,
  },
  detail(parts) {
    haori(parts, (a, y, _u, _s, f) => zenitsuTri(a, y, f), {
      hem: 525, gap: 0.25, wide: 1.02, inner: 0x2a1f24,
      sleeveShade: (a, y) => zenitsuTri(a, y, 0.5),
      legWrap: 0xf2a528, legWrapDark: 0x4b4250, sandalStrap: pearl,
    })
    nichirin(parts.t, { sheath: pearl, hilt: pearl, wrap: 0xe3a82c, guard: 0xf2f0e6 })
  },
}

// 4. Inosuke Hashibira — Fierce boar mask, bare muscular torso, fur waist pelt, twin jagged swords
const inosuke = {
  id: 'inosuke', name: 'Inosuke Hashibira', cm: 164, helmet: true,
  skin: 0xf3be9c, hair: 0x2b2d42, top: 0xf3be9c, bare: true, athletic: 1.35,
  pants: 0x252b3b, shoe: 0x5c3c28, bootY: 110, baggy: 0.65,
  build: 1.08, bulk: 1.12, stance: 1.08,
  equip: { grip: [1.18, 2.51], dualGrip: true, tip: [0, 0.9, 0] },
  detail(parts) {
    boarMask(parts.h)
    inosukeGear(parts)
    heldKatana(parts.limbs[0].held, { edge: 0x7b98b8, spine: 0x3b485c, hilt: 0xe6dfd2, wrap: pearl, guard: 0x87745c, length: 780 })
    heldKatana(parts.limbs[1].held, { edge: 0x7b98b8, spine: 0x3b485c, hilt: 0xe6dfd2, wrap: pearl, guard: 0x87745c, length: 780 })
  },
}

// 5. Kyojuro Rengoku — Blazing golden-to-crimson flame mane, thick forked black eyebrows, flame haori
const flameHaori = (a, y) => {
  const wave = sin(a * 9) * 58 + cos(a * 17) * 32
  if (y < 600 + wave) return 0xd42b26
  if (y < 690 + wave) return 0xf28222
  return 0xf7f2e8
}
const flame = {
  id: 'flame', name: 'Kyojuro Rengoku', cm: 177,
  skin: 0xfad2b4, hair: 0xf4c63a, tips: 0xd92d26,
  length: 230, sideStart: 1.18, curl: 38, hairBack: 108, volume: 1.08,
  top: 0x261d22, pants: 0x261d22, shoe: 0x5c3c28, bootY: 110, baggy: 0.6,
  build: 1.07, bulk: 1.08,
  tufts: {
    width: 30, lean: 0, bend: 0.28, scatter: 1.1,
    edge: [
      [-168, 4, -22], [-182, 58, -12], [-174, 118, -4], [-148, 174, 4],
      [-104, 212, 12], [-50, 224, 16], [0, 232, 18], [50, 224, 16],
      [104, 212, 12], [148, 174, 4], [174, 118, -4], [182, 58, -12], [168, 4, -22],
    ],
    back: [[176, -172, 0, 12], [116, -196, 12, 12], [44, -198, -12, 12], [-46, -192, 0, 12]],
  },
  bangs: brush({ height: 58, peak: 6, tilt: 0, rise: 58, back: 28, rough: 0.9 }),
  face: {
    iris: 0xeda028, width: 29, height: 15.5, size: 14, roundness: 0.94,
    brow: 6.2, brows: 0x16141a, browY: 26, tilt: 0.1, smile: 8.5, mouth: 28, fierce: 0.18,
  },
  paint({ shape }, layer) {
    if (layer !== 'over') return
    for (const s of sides) {
      shape(`M${s * 18} -24 L${s * 54} -36 L${s * 84} -48 L${s * 72} -31 L${s * 88} -24 L${s * 50} -24 L${s * 20} -14 Z`, '#151218')
    }
  },
  paintEye({ oval, x, y, rx, size }) {
    oval(x, y, rx * 0.66, size * 0.66, '#d93524')
    oval(x, y, rx * 0.36, size * 0.36, '#ffd24c')
  },
  detail(parts) {
    haori(parts, flameHaori, {
      hem: 470, gap: 0.25, wide: 1.08, inner: 0x261d22,
      sleeveShade: (_a, y) => (y < 865 ? 0xd42b26 : y < 925 ? 0xf28222 : 0xf7f2e8),
      legWrap: 0xc92c28, legWrapDark: 0x3b2d30, sandalStrap: 0xd93524,
    })
    nichirin(parts.t, { sheath: pearl, hilt: pearl, wrap: 0xe68422, guard: 0xd93524, guardR: 54 })
  },
}

// 6. Muichiro Tokito — Long sleek black-to-mint hair, dreamy cyan eyes, oversized slate-teal uniform
const mistFringe = fringe(0, [
  [-88, -32, -6, 16, 12], [-58, -14, -4, 17, 15], [-28, 12, 2, 16, 16],
  [0, 6, 0, 14, 16], [28, 12, -2, 16, 16], [58, -14, 4, 17, 15], [88, -32, 6, 16, 12],
])
const mist = {
  id: 'mist', name: 'Muichiro Tokito', cm: 160,
  skin: 0xfbe0ce, hair: 0x171d29, tips: 0x62cfc5,
  length: 440, sideStart: 1.1, hairBack: 108,
  top: 0x1e2c34, pants: 0x1e2c34, shoe: 0x383a44, bootY: 110, baggy: 1.25, drape: 1.05,
  build: 0.88,
  face: {
    iris: 0x56c7cc, width: 28, height: 14.5, size: 13.5, roundness: 0.92,
    brow: 2.8, brows: 0x1e2430, tilt: -0.02, smile: 0, mouth: 17,
  },
  bangs: mistFringe,
  detail(parts) {
    haori(parts, () => 0x1e2c34, {
      hem: 410, gap: 0.08, wide: 1.16, inner: 0x1e2c34,
      sleeveColor: 0x1e2c34, legWrap: null, sandalStrap: 0x26323c,
    })
    collar(parts.t, 0x1e2c34, 58, pearl, 82, 80, 1411)
    belt(parts.t, pearl, steel, 996, 52, 164, 118)
    nichirin(parts.t, { sheath: 0x1c2026, hilt: 0x1c2026, wrap: 0x4caea8, guard: 0xe6c35a, guardR: 50 })
  },
}

// 7. Tengen Uzui — Muscular 198 cm, white swept tufts, jeweled headband, eye tattoo, twin chained cleavers
const sound = {
  id: 'sound', name: 'Tengen Uzui', cm: 198,
  skin: 0xf6c9ab, hair: 0xf2f0f7, top: 0x1e2432, pants: 0x222938,
  length: 0, volume: 1.04,
  sleeve: 'none', athletic: 1.2, build: 1.14, bulk: 1.18, shoe: 0x3a2e44, bootY: 110, baggy: 0.65,
  tufts: {
    width: 24, lean: 0.1, bend: 0.15, scatter: 0.95,
    edge: [
      [-144, 58, -12], [-152, 102, -4], [-132, 146, 4], [-92, 178, 10],
      [-44, 194, 14], [0, 200, 16], [44, 194, 14], [92, 178, 10],
      [132, 146, 4], [152, 102, -4], [144, 58, -12], [0, 188, -22],
    ],
    back: [[160, -158, -10, 10], [108, -172, 10, 12], [44, -168, -8, 12], [-22, -152, 0, 10]],
  },
  bangs: brush({ height: 84, peak: 0, tilt: 6, rise: 36, back: 28, rough: 0.7 }),
  face: {
    iris: 0xb8295c, width: 26, height: 10.5, size: 10.5,
    brow: 4.4, brows: 0x8d8999, tilt: 0.14, smile: 6.5, mouth: 25, fierce: 0.16,
  },
  paint({ oval }, layer) {
    if (layer !== 'over') return
    for (let i = 0; i < 6; i++) {
      const a = i * tau / 6
      oval(46 + cos(a) * 32, 0 + sin(a) * 28, 6.5, 6.5, '#c42e52')
    }
    oval(78, 18, 8.5, 8.5, '#c42e52')
  },
  detail(parts) {
    collar(parts.t, 0x1e2432, 58, pearl, 82, 80, 1411)
    parts.t.box(pearl, [-70, 1326, 112], [32, 9, 6], 1)
    for (const y of [1356, 1272, 1188, 1104]) parts.t.ball(gold, [0, y, 120], [9, 9, 5], null, 10)
    belt(parts.t, pearl, steel, 996, 52, 162, 116)
    for (const { shin, foot } of parts.limbs) {
      shin.loft(0x7c2544, [[108, 46, 54], [260, 62, 70], [410, 68, 76]], 18)
      sandals(foot, 0x453548, pearl)
    }
    tengenGear(parts)
  },
}

// 8. Shinobu Kocho — Updo black-to-violet hair, butterfly clip, wing-patterned haori
const shinobuFringe = fringe(0, [
  [-84, -36, -10, 16, 14], [-58, -16, -8, 16, 18], [-28, 22, -14, 14, 12],
  [28, 22, 14, 14, 12], [58, -16, 8, 16, 18], [84, -36, 10, 16, 14],
])
const butterflyShade = (_a, y) => {
  if (y < 595) return 0x201d28
  if (y < 685) return 0xeb84a6
  if (y < 775) return 0x8de0c4
  return 0xf5f2eb
}
const butterfly = {
  id: 'butterfly', name: 'Shinobu Kocho', body: 'f', cm: 151,
  skin: 0xfde2d2, hair: 0x1e1a30, tips: 0x7b4ab8,
  length: 105, build: 0.84,
  top: 0x261f33, pants: 0x261f33, shoe: 0x3b2c44, bootY: 110, baggy: 0.55,
  face: {
    iris: 0x7d4cb8, width: 28, height: 15, size: 13.5, roundness: 0.94,
    lashes: true, lash: 4.0, brow: 2.5, brows: 0x221b33, blush: 0.16, smile: 4.2,
  },
  bangs: shinobuFringe,
  detail(parts) {
    parts.h.ball(0x201a33, [0, 38, -124], [54, 48, 48], null, 14)
    butterflyClip(parts.h)
    haori(parts, butterflyShade, {
      hem: 535, gap: 0.25, wide: 1.05, inner: 0x261f33,
      sleeveShade: (_a, y) => (y < 835 ? 0x201d28 : y < 885 ? 0xeb84a6 : y < 940 ? 0x8de0c4 : 0xf5f2eb),
      legWrap: 0xf2f0eb, legWrapDark: 0xeb84a6, sandalStrap: 0x6f439e,
    })
    nichirin(parts.t, { sheath: pearl, hilt: 0x2f7d6e, wrap: 0xe6844e, guard: 0x8de0c4, guardR: 46 })
  },
}

// 9. Mitsuri Kanroji — Iconic 3 thick pink->lime braids, beauty marks, white haori, lime socks
const mitsuriFringe = fringe(0, [
  [-86, -24, -12, 18, 12], [-56, 4, -8, 20, 16], [-24, 18, -2, 18, 16],
  [8, 16, 4, 18, 16], [42, 6, 8, 20, 16], [76, -18, 12, 18, 12],
])
const love = {
  id: 'love', name: 'Mitsuri Kanroji', body: 'f', cm: 167,
  skin: 0xfee0ce, hair: 0xf27da8, tips: 0x9cd856,
  length: 0, build: 0.9,
  top: 0x33202e, pants: 0x33202e, shoe: 0xf27da8, bootY: 110,
  face: {
    iris: 0x82c949, width: 29, height: 15.8, size: 14.5, roundness: 0.94,
    lashes: true, lash: 4.2, brow: 2.8, brows: 0xcf638b, blush: 0.35, smile: 6.5,
  },
  paint({ oval }, layer) {
    if (layer !== 'over') return
    for (const s of sides) oval(s * 44, 30, 3.2, 3.2, '#2a1822')
  },
  bangs: mitsuriFringe,
  detail(parts) {
    mitsuriBraids(parts.h)
    mitsuriDetails(parts)
    haori(parts, () => 0xf7f3ec, {
      hem: 620, gap: 0.32, wide: 1.06, inner: 0x33202e,
      sleeveColor: 0xf7f3ec, legWrap: null, sandalStrap: null,
    })
    nichirin(parts.t, { sheath: pearl, hilt: 0x2a6c64, wrap: 0xf27da8, guard: 0xe69ec0, guardR: 48 })
  },
}

// 10. Obanai Iguro — Heterochromia (gold/turquoise), mouth bandages, Kaburamaru, striped haori
const obanaiFringe = fringe(0, [
  [-92, -32, -8, 18, 14], [-62, -16, -6, 18, 16], [-32, -2, -2, 18, 18],
  [2, 2, 0, 18, 18], [32, -6, 4, 18, 16], [62, -22, 6, 18, 14], [92, -36, 8, 18, 12],
])
const stripeHaori = (a) => (floor((a + Math.PI) / 0.24) & 1) === 0 ? 0xf4f2eb : 0x1b1922
const serpent = {
  id: 'serpent', name: 'Obanai Iguro', cm: 162,
  skin: 0xfbe2d4, hair: 0x181722, length: 190, sideStart: 1.15, hairBack: 108,
  top: 0x1e2030, pants: 0x1e2030, shoe: 0x34344e, bootY: 110, baggy: 0.55, build: 0.92,
  face: {
    iris: 0xf0c22e, right: 0x28c7b8,
    width: 26, height: 11.5, size: 11.5, brow: 3.4, brows: 0x181722, tilt: 0.08,
  },
  bangs: obanaiFringe,
  detail(parts) {
    haori(parts, stripeHaori, {
      hem: 515, gap: 0.26, wide: 1.04, inner: 0x1e2030,
      sleeveShade: (a, y) => (y < 860 && (floor(y / 28) & 1) === 0 ? pearl : (floor(a / 0.52) & 1) === 0 ? pearl : 0x1b1922),
      legWrap: pearl, legWrapDark: 0x2e2e40, sandalStrap: 0x2b3460,
    })
    obanaiGear(parts)
    nichirin(parts.t, { sheath: 0x1d1c26, hilt: 0x5c3c8c, wrap: pearl, guard: 0xd9a84c, guardR: 50 })
  },
}

// 11. Gyomei Himejima — Towering giant, blind white eyes, forehead scar, ruby prayer beads, white stole
const stone = {
  id: 'stone', name: 'Gyomei Himejima', cm: 220,
  skin: 0xf2c29d, hair: 0x181724,
  length: 0, volume: 1.02, hairline: 68,
  top: 0x1d1f26, pants: 0x1d1f26, shoe: 0x45352b, bootY: 110, baggy: 0.72,
  build: 1.24, bulk: 1.26, stance: 1.12,
  tufts: {
    width: 22, lean: 0, bend: 0.05, scatter: 0.7,
    edge: [
      [-128, 32, -14], [-134, 78, -6], [-122, 126, 2], [-86, 162, 10],
      [-40, 178, 14], [0, 184, 16], [40, 178, 14], [86, 162, 10],
      [122, 126, 2], [134, 78, -6], [128, 32, -14], [0, 172, -18],
    ],
    back: [[146, -146, 0, 10], [92, -158, 0, 10], [34, -152, 0, 10]],
  },
  bangs: brush({ height: 74, peak: 0, tilt: 0, rise: 26, back: 22, rough: 0.6 }),
  face: {
    iris: 0xf9f7f2, sclera: 0xf9f7f2, matte: true, pupil: 0,
    width: 26, height: 11.5, size: 11.5, brow: 6.0, brows: 0x181724, browY: 26, tilt: 0.08, smile: -2.0,
  },
  paint({ line }, layer) {
    if (layer !== 'over') return
    line('M-84 -42 L-58 -50 L-34 -38 L-6 -50 L22 -38 L48 -50 L82 -40', '#9e5848', 4.6)
    line('M-84 -40 L-58 -48 L-34 -36 L-6 -48 L22 -36 L48 -48 L82 -38', '#f2cfba', 1.6)
  },
  detail(parts) {
    haori(parts, () => 0x6b7032, {
      hem: 475, gap: 0.28, wide: 1.12, inner: 0x1d1f26,
      sleeveColor: 0x6b7032, legWrap: pearl, legWrapDark: 0x3b3532, sandalStrap: 0x3d332c,
    })
    gyomeiGear(parts)
  },
}

// 12. Giyu Tomioka — Layered dark navy spikes w/ low spiky ponytail, split crimson/geometric haori
const giyuFringe = fringe(0, [
  [-92, -14, -10, 22, 14], [-66, 2, -8, 22, 16], [-36, 12, -4, 22, 18],
  [-8, 16, 4, 20, 16], [24, 14, 2, 22, 18], [56, 4, 8, 22, 16], [88, -14, 12, 20, 12],
])
const giyuPattern = (a, y, _u, side) => {
  if (side < 0) return 0x87233b
  const gx = floor(((a + Math.PI) % Math.PI) / 0.32)
  const gy = floor(y / 118)
  const k = (gx + gy) % 3
  return k === 0 ? 0x1f7a53 : k === 1 ? 0xe0a630 : 0xc44f28
}
const water = {
  id: 'water', name: 'Giyu Tomioka', cm: 176,
  skin: 0xfad2b6, hair: 0x161c2e, tips: 0x263452,
  length: 130, sideStart: 1.2, volume: 1.04,
  top: 0x1f222e, pants: 0x1f222e, shoe: 0x3b3c4d, bootY: 110, baggy: 0.6,
  build: 1.01,
  tufts: {
    width: 24, lean: 0.08, bend: 0.16, scatter: 0.9,
    edge: [
      [-152, -16, -24], [-162, 34, -14], [-152, 86, -6], [-132, 136, 2],
      [-92, 174, 10], [-42, 188, 14], [0, 194, 16], [42, 188, 14],
      [92, 174, 10], [132, 136, 2], [152, 86, -6], [162, 34, -14], [152, -16, -24],
    ],
    back: [[158, -162, -8, 10], [102, -180, 10, 12], [38, -182, -10, 12], [-28, -172, 0, 10]],
  },
  bangs: giyuFringe,
  face: {
    iris: 0x2d58a8, width: 26, height: 10.5, size: 10.5,
    brow: 3.6, brows: 0x151b2b, tilt: 0.06, smile: -0.6, mouth: 19,
  },
  detail(parts) {
    // Low spiky ponytail at nape
    for (let i = -2; i <= 2; i++) {
      parts.h.tress(0x161c2e, [[i * 18, -36, -124, 22, 16], [i * 34, -102, -172, 18, 13], [i * 46, -166, -214, 2, 2]], [0, 1, 0], 8)
    }
    haori(parts, giyuPattern, {
      hem: 520, gap: 0.25, wide: 1.04, inner: 0x1f222e,
      sleeveShade: (a, y, s) => (s < 0 ? 0x87233b : giyuPattern(a, y, 0, 1)),
      legWrap: pearl, legWrapDark: 0x3d3b4d, sandalStrap: 0x2c3c6b,
    })
    nichirin(parts.t, { sheath: 0x181b24, hilt: pearl, wrap: 0x2c569e, guard: 0x87233b, guardR: 50 })
  },
}

// 13. Sanemi Shinazugawa — Wild platinum tufts, diagonal scars, open chest & white haori
const sanemiFringe = fringe(0, [
  [-94, -12, -14, 22, 12], [-66, 10, -10, 24, 16], [-34, 20, -4, 24, 18],
  [0, 6, 0, 18, 14], [34, 20, 4, 24, 18], [66, 10, 10, 24, 16], [94, -12, 14, 22, 12],
])
const wind = {
  id: 'wind', name: 'Sanemi Shinazugawa', cm: 179,
  skin: 0xf7cbb0, hair: 0xf2eef2, tips: 0xd0c9d4,
  length: 0, volume: 1.06,
  top: 0xf7cbb0, bare: true, athletic: 1.25,
  pants: 0x222624, shoe: 0x383d3a, bootY: 110, baggy: 0.65,
  build: 1.08, bulk: 1.08,
  tufts: {
    width: 26, lean: 0, bend: 0.24, scatter: 1.15,
    edge: [
      [-158, 10, -18], [-172, 62, -10], [-164, 118, -2], [-138, 168, 6],
      [-94, 204, 12], [-44, 218, 16], [6, 224, 18], [52, 214, 14],
      [98, 200, 10], [140, 164, 4], [164, 114, -4], [172, 58, -12], [158, 8, -18],
    ],
    back: [[170, -166, 0, 12], [112, -186, 12, 12], [44, -186, -12, 12], [-26, -172, 0, 10]],
  },
  bangs: sanemiFringe,
  face: {
    iris: 0x7c5a8a, width: 28, height: 14, size: 12.5, roundness: 0.94,
    brow: 4.0, brows: 0xc2bcc9, browY: 25, tilt: 0.14, smile: 6.5, mouth: 28, fierce: 0.24,
  },
  paint({ line }, layer) {
    if (layer !== 'over') return
    // Subtle diagonal battle scars matching anime placement
    line('M-78 -28 L-16 -2 L56 -16', '#9e5c52', 3.4)
    line('M-78 -26 L-16 0 L56 -14', '#e8c4b2', 1.1)
    line('M-52 8 L-10 26', '#9e5c52', 2.6)
    line('M24 12 L68 32', '#9e5c52', 2.8)
  },
  detail(parts) {
    for (const s of sides) {
      parts.t.tube(0x1f2622, [[s * 54, 1435, 86, 34, 14], [s * 86, 1280, 118, 36, 14], [s * 74, 1065, 116, 34, 14]], 1, 8, { square: 0.4 })
    }
    parts.t.tube(0xa1554c, [[-82, 1310, 116], [76, 1190, 114]], 5.5, 6)
    parts.t.tube(0xa1554c, [[82, 1302, 116], [-72, 1182, 114]], 5.5, 6)
    parts.t.tube(0xa1554c, [[-58, 1138, 112], [68, 1068, 112]], 4.8, 6)
    haori(parts, () => 0xf4f0e8, {
      hem: 530, gap: 0.44, wide: 1.06, inner: 0x1f2622, buttons: false,
      sleeveColor: 0xf4f0e8, legWrap: pearl, legWrapDark: 0x383d3a, sandalStrap: 0x456e52,
    })
    belt(parts.t, pearl, steel, 996, 48, 155, 110)
    nichirin(parts.t, { sheath: pearl, hilt: pearl, wrap: 0x3c7d4d, guard: 0x3c7d4d, guardR: 52 })
  },
}

export const slayersCast = [
  tanjiro, nezuko, zenitsu, inosuke, flame, mist, sound,
  butterfly, love, serpent, stone, water, wind,
]

const byId = new Map(slayersCast.map((d) => [d.id, d]))
export const isSlayer = (id) => byId.has(id)

export function slayerModel(id) {
  const design = byId.get(id)
  if (!design) return null
  const model = castModel({ ...design, battle: true })
  model.appearance = model.id
  model.id = id
  model.contact.visible = false
  return model
}
