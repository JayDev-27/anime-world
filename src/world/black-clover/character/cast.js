import { Body, face, gold } from './figure.js'
import * as g from './garments.js'

// Everyone who lives in the Clover Kingdom. Named people follow the reference
// sheets listed in docs/black-clover-study.md. Townspeople are original.
const black = 0x26252d,
  leather = 0x6d4128,
  linen = 0xf0ebe0
const squad = (tint, trim, points, o = {}) => ({
  tint,
  trim,
  crest: g.badge(o.badge ?? tint, points),
  ...o,
})
/** The nine squads of the Magic Knights and the robe of each. */
export const squads = {
  bulls: { tint: black, trim: gold, crest: g.bull, lining: 0x2c2a33 },
  dawn: squad(0xe5d9ba, gold, 8, { fur: 0x3e5fae, badge: 0x34509a, hood: false }),
  eagles: squad(0xa9bdd4, 0xe9eef5, 5, { fur: 0xf2f4f8, badge: 0x7d9bc0, hood: false }),
  lions: squad(0xa92f2b, gold, 6, { badge: 0x7c1c1c }),
  roses: squad(0x2f6fb0, 0xdfe8f4, 7, { badge: 0x1f4b86 }),
  mantis: squad(0x4f8a45, 0xc9dc8a, 4, { badge: 0x2e5a2b }),
  peacocks: squad(0xd9749f, 0xf7dfe8, 9, { badge: 0xa93f72 }),
  orcas: squad(0x5a4387, 0xd2c5ea, 5, { badge: 0x3a2a60 }),
  deer: squad(0x2f9a93, 0xd6efe9, 6, { badge: 0x1d6965 }),
}
const wear = (b, name, o = {}) => g.robe(b, squads[name].tint, { ...squads[name], ...o })
const bulls = (b, o) => wear(b, 'bulls', o)

export const cast = {
  // ---- The Black Bulls ----
  asta: {
    height: 0.89,
    sex: 'm',
    shoulder: 0.19,
    limb: 1.12,
    look: {
      hair: 0xb9bcae,
      brow: 0x8f9286,
      iris: 0x4f9a63,
      stern: false,
      mouth: 'grin',
      jaw: 1.02,
    },
    draw(b) {
      g.hair.ash(b, 0xc3c5b6)
      // The black band keeps his fringe out of his eyes.
      b.rings('head', 0x25242b, [
        [0.186, 0.127, 0.132, -0.006],
        [0.218, 0.124, 0.129, -0.008],
      ])
      g.shirt(b, 'm', linen, { hem: 0.12 })
      g.sleeves(b, 0x2f4763, { to: 0.34, loose: 0.02, flare: 0.012, cuff: linen })
      g.belt(b, 'm', 0xa8763e, { y: 0.02, tall: 0.06, grow: 0.034 })
      g.sash(b, 0x8a5a30, 0.04, 0.014)
      g.trousers(b, 0x2f4d70, { to: 0.68, loose: 0.032, gather: true, cuff: 0x263c58 })
      g.boots(b, 0x26262c, { top: 0.17, cuff: 0.012, sole: 0xe6e4dc })
      for (const s of [-1, 1])
        b.sleeve(s, 0x5a4030, [
          [0.44, 0.043],
          [0.45, 0.046],
          [0.51, 0.041],
          [0.52, 0.037],
        ])
      g.grimoire(b, 1, 0x211f24)
      bulls(b)
    },
    legs: true,
  },
  noelle: {
    height: 0.9,
    sex: 'f',
    shoulder: 0.168,
    look: {
      hair: 0xd5dbe8,
      brow: 0x9aa3b8,
      iris: 0xc779a8,
      soft: true,
      tone: 0xf8dcc8,
      mouth: 'small',
    },
    draw(b) {
      g.hair.silver(b, 0xdbe1ed)
      g.shirt(b, 'f', 0xf4f1f3, { to: 0.46 })
      g.sleeves(b, 0xf4f1f3, { to: 0.5, loose: 0.008, cuff: gold })
      g.trousers(b, 0x7a4d8a, { to: 0.1, loose: 0.004 })
      // Her dress opens in front and falls behind her like a fin.
      const back = (from, tint, grow) =>
        b.sheet(
          'hips',
          tint,
          b.fine ? 26 : 10,
          b.fine ? 10 : 4,
          (u, v) => {
            const a = from + (Math.PI * 2 - from * 2) * u,
              y = 0.02 - 0.62 * v * (0.55 + 0.45 * Math.sin(u * Math.PI)),
              r = 0.158 + grow + 0.13 * v
            const f = 1 + 0.05 * v * Math.cos(a * 10)
            return [r * Math.sin(a) * f, y, (r * 0.84 + 0.02) * Math.cos(a) * f]
          },
          {
            weigh: (x, y) => {
              const k = Math.min(0.8, Math.max(0, (0.96 - y) * 1.7)),
                l = Math.min(1, Math.max(0, (x + 0.1) * 5))
              return [
                ['hips', 1 - k],
                ['thighL', k * l],
                ['thighR', k * (1 - l)],
              ]
            },
          },
        )
      back(0.7, 0xf6f4f8, 0.012)
      back(0.7, 0xa9bcdc, 0.004)
      g.belt(b, 'f', 0x9c3f3a, { y: 0.02, tall: 0.03, grow: 0.026 })
      g.sash(b, 0x9c3f3a, -0.05, 0.01)
      for (const s of [-1, 1]) {
        b.leg(s, 0xf4f1f3, [
          [0.46, 0.058, 0.061],
          [0.55, 0.062, 0.067, -0.006],
          [0.7, 0.056, 0.06, -0.006],
          [0.83, 0.05, 0.056],
        ])
        b.leg(s, gold, [
          [0.455, 0.06, 0.063],
          [0.475, 0.061, 0.064],
        ])
      }
      g.grimoire(b, -1, 0x4f76b8, 0x8c2f35)
      bulls(b)
    },
    legs: true,
    sandals: [0xb98a4a, 2],
  },
  yami: {
    height: 1.07,
    sex: 'm',
    shoulder: 0.24,
    limb: 1.42,
    look: {
      hair: 0x23222a,
      iris: 0x3d3a3a,
      stern: true,
      tone: 0xdba982,
      mouth: 'smirk',
      jaw: 1.1,
      beard: 'stubble',
    },
    draw(b) {
      g.hair.storm(b, 0x26252e)
      g.torso(b, 'm', 0xf1efec, { from: 0.0, to: 0.45, grow: 0.022, girth: 1.12, fold: 0.012 })
      for (const s of [-1, 1])
        b.seam(
          'chest',
          0xf1efec,
          [
            [s * 0.1, 0.43, 0.115],
            [s * 0.13, 0.5, 0.03],
            [s * 0.11, 0.45, -0.1],
          ],
          0.021,
        )
      g.belt(b, 'm', 0x5a3a26, { y: -0.02, tall: 0.07, grow: 0.05 })
      g.sash(b, 0x7a4e30, 0.03, 0.02)
      g.trousers(b, 0x2f2d36, { to: 0.3, loose: 0.03 })
      g.trousers(b, 0x5b4636, { to: 0.6, loose: 0.036, cuff: 0x46362a })
      g.boots(b, 0x26262c, { top: 0.4, cuff: 0.012, trim: 0x8b8e96, heel: 1, loose: 0.01 })
      // Katana through the belt on his left, wrist wraps on both arms.
      for (const s of [-1, 1])
        b.sleeve(s, 0x2e2c33, [
          [0.47, 0.034],
          [0.48, 0.037],
          [0.55, 0.034],
          [0.555, 0.03],
        ])
      b.box('hips', 0x23222a, 0.23, -0.04, -0.16, 0.026, 0.04, 0.8, [0.42, 0.1, 0])
      b.box('hips', gold, 0.2, 0.145, 0.228, 0.04, 0.062, 0.012, [0.42, 0.1, 0])
      b.box('hips', 0xe9e6dc, 0.19, 0.2, 0.34, 0.024, 0.034, 0.22, [0.42, 0.1, 0])
      if (b.fine) {
        b.seam(
          'head',
          0xf7f4ea,
          [
            [0.012, 0.045, 0.108],
            [0.03, 0.038, 0.172],
          ],
          0.0046,
        )
        b.ball('head', 0xe8743a, 0.0305, 0.0375, 0.174, 0.005)
      }
      g.grimoire(b, -1, 0x1d1a22)
      bulls(b, { long: 0.32, wide: 0.02, slit: -0.62 })
    },
    bare: true,
  },
  magna: {
    height: 0.99,
    sex: 'm',
    shoulder: 0.2,
    look: { hair: 0x23253a, brow: 0x23253a, iris: 0x6a4a3a, stern: true, mouth: 'grin' },
    draw(b) {
      g.hair.crest(b, 0x23253a)
      // Round dark glasses with thin rims.
      for (const s of [-1, 1]) {
        b.ball('head', 0x352b52, s * 0.047, 0.112, 0.121, 0.03, 0.022, 0.006, [0, s * 0.32, 0])
        b.seam(
          'head',
          0x7d6bb0,
          [
            [s * 0.076, 0.118, 0.106],
            [s * 0.118, 0.12, 0.0],
          ],
          0.003,
        )
      }
      b.seam(
        'head',
        0x7d6bb0,
        [
          [-0.018, 0.118, 0.13],
          [0.018, 0.118, 0.13],
        ],
        0.003,
      )
      b.lock('head', 0x23253a, [0, 0.02, 0.092], [0, 0.0, 0.11], [0, -0.022, 0.1], 0.014, 0.007)
      g.shirt(b, 'm', 0x3a4866, { to: 0.47 })
      g.sleeves(b, 0x3a4866, { to: 0.36, loose: 0.014, cuff: 0x8fa2c4 })
      g.belt(b, 'm', 0xe7e6e2, { y: 0.0, tall: 0.085, grow: 0.026, buckle: null })
      g.belt(b, 'm', 0x26262c, { y: -0.03, tall: 0.035, grow: 0.028 })
      g.trousers(b, 0x2d3350, { to: 0.62, loose: 0.02 })
      g.boots(b, 0x22222a, { top: 0.44, heel: 1, loose: 0.006 })
      for (const s of [-1, 1])
        b.sleeve(s, 0x26262c, [
          [0.5, 0.033],
          [0.51, 0.037],
          [0.56, 0.036],
          [0.58, 0.034],
        ])
      g.grimoire(b, 1, 0xa33527)
      bulls(b)
    },
  },
  luck: {
    height: 0.93,
    sex: 'm',
    shoulder: 0.18,
    limb: 0.95,
    look: { hair: 0xeac25a, brow: 0xb98f35, iris: 0x4a86c9, mouth: 'grin', soft: false },
    draw(b) {
      g.hair.sunny(b, 0xf0c862)
      g.shirt(b, 'm', 0x9fd6bf, { hem: 0.34, grow: 0.02 })
      g.sleeves(b, 0x9fd6bf, { to: 0.4, loose: 0.02, flare: 0.045 })
      g.trousers(b, 0x2b5663, { to: 0.62, loose: 0.018 })
      if (b.fine)
        for (const s of [-1, 1])
          for (let i = 0; i < 4; i++)
            b.ball(
              s < 0 ? 'thighR' : 'thighL',
              0xe0a63e,
              s * 0.088,
              -0.36 - i * 0.055,
              0.012,
              0.008,
              0.019,
              0.016,
            )
      g.boots(b, 0xb5a04b, { top: 0.2, cuff: 0.022, trim: 0x8c7a34, sole: 0x5a4c22 })
      g.grimoire(b, -1, 0x3fae9c)
      bulls(b, { long: 0.28 })
    },
    legs: true,
  },
  gauche: {
    height: 1.0,
    sex: 'm',
    shoulder: 0.2,
    look: { hair: 0x8a7f92, brow: 0x5f5768, iris: 0xb58a6a, stern: true, mouth: 'frown' },
    draw(b) {
      g.hair.veil(b, 0x8f8496)
      g.shirt(b, 'm', 0x625a94, { to: 0.47 })
      g.collar(b, 0x9a93b4)
      g.sleeves(b, 0x625a94, { to: 0.53, loose: 0.012, cuff: 0x4c4576 })
      for (const s of [-1, 1])
        b.sleeve(s, 0x6d4634, [
          [0.33, 0.052],
          [0.34, 0.056],
          [0.42, 0.053],
          [0.43, 0.049],
        ])
      g.belt(b, 'm', 0x5d3b2c, { y: 0.02, tall: 0.09, grow: 0.03, buckle: 0xb9b2a4 })
      g.trousers(b, 0x7d6e58, { to: 0.62, loose: 0.012 })
      g.boots(b, 0x74503a, { top: 0.33, cuff: 0.022, trim: 0x5c3d2b })
      g.grimoire(b, 1, 0x9aa3b8)
      bulls(b)
    },
  },
  finral: {
    height: 1.0,
    sex: 'm',
    shoulder: 0.19,
    look: { hair: 0xa9773f, brow: 0x7d5328, iris: 0x7a5aa0, mouth: 'smile' },
    draw(b) {
      g.hair.breeze(b, 0xb07d45)
      g.shirt(b, 'm', 0x7f9a4d, { to: 0.47 })
      g.sleeves(b, 0x7f9a4d, { to: 0.53, loose: 0.013, cuff: 0x5f7a37 })
      // A long green coat with a split tail over dark trousers.
      b.sheet(
        'hips',
        0x74903f,
        b.fine ? 22 : 9,
        6,
        (u, v) => {
          const a = 0.95 + (Math.PI * 2 - 1.9) * u,
            r = 0.166 + 0.075 * v
          return [r * Math.sin(a), 0.04 - 0.56 * v, r * 0.82 * Math.cos(a)]
        },
        {
          weigh: (x, y) => {
            const k = Math.min(0.75, Math.max(0, (0.97 - y) * 1.6)),
              l = Math.min(1, Math.max(0, (x + 0.1) * 5))
            return [
              ['hips', 1 - k],
              ['thighL', k * l],
              ['thighR', k * (1 - l)],
            ]
          },
        },
      )
      g.belt(b, 'm', 0x8a3f33, { y: 0.02, tall: 0.05, grow: 0.026 })
      g.trousers(b, 0x4a3530, { to: 0.6 })
      g.boots(b, 0x5b7a3e, { top: 0.44, cuff: 0.01, trim: 0x486230, heel: 1 })
      if (b.fine)
        for (const s of [-1, 1])
          for (let i = 0; i < 5; i++)
            b.seam(
              s < 0 ? 'shinR' : 'shinL',
              0xd9cf9a,
              [
                [-0.024, -0.12 - i * 0.055, 0.062],
                [0.024, -0.145 - i * 0.055, 0.062],
              ],
              0.0035,
            )
      g.bag(b, 1, 0x8a5a34, { size: 0.8, y: -0.1, strap: false })
      g.scarf(b, black)
      bulls(b, { hood: false })
    },
  },
  charmy: {
    height: 0.76,
    sex: 'f',
    shoulder: 0.165,
    limb: 1.12,
    head: 1.16,
    look: {
      hair: 0x201e26,
      iris: 0x4a8a78,
      soft: true,
      child: true,
      mouth: 'smile',
      tone: 0xf6cfae,
      brow: 0x201e26,
    },
    draw(b) {
      g.hair.bun(b, 0x24222b)
      g.shirt(b, 'f', 0xcfe0f2, { grow: 0.02, girth: 1.12 })
      b.skirt(0xcfe0f2, [
        [-0.33, 0.27, 0.235],
        [-0.2, 0.245, 0.21],
        [-0.06, 0.205, 0.17],
        [0.06, 0.165, 0.125],
      ])
      b.skirt(0xf3f6fb, [
        [-0.335, 0.274, 0.239],
        [-0.3, 0.269, 0.234],
      ])
      g.sleeves(b, 0xcfe0f2, { to: 0.4, loose: 0.016, flare: 0.03 })
      g.trousers(b, 0x4d3950, { to: 0.6, loose: 0.02, gather: true })
      g.shoes(b, 0xc98f3e)
      g.bag(b, 1, 0x3f7fc0, { size: 1.05, y: -0.14 })
      bulls(b, { long: 0.27 })
    },
    legs: true,
  },
  gordon: {
    height: 1.02,
    sex: 'm',
    shoulder: 0.19,
    limb: 0.92,
    look: {
      hair: 0x3a3c46,
      brow: 0x3a3c46,
      iris: 0x77788a,
      stern: true,
      tone: 0xe9e4e4,
      mouth: 'calm',
      lips: 0x2a2229,
      lash: 0x17131a,
    },
    draw(b) {
      g.hair.short(b, 0x3f414c, { long: 0.05, high: 0.2 })
      g.hats.peaked(b, 0x3b3f4c)
      // Shadows painted round his eyes.
      g.shirt(b, 'm', 0x3b4456, { to: 0.48, hem: 0.16 })
      g.sleeves(b, 0x3b4456, { to: 0.53, cuff: 0x9c2f33 })
      g.belt(b, 'm', 0x1f1f25, { y: 0.03, tall: 0.04, grow: 0.026, buckle: 0xb9bcc4 })
      b.skirt(
        0x9c2f33,
        [
          [-0.162, 0.188, 0.148],
          [-0.15, 0.187, 0.147],
        ],
        { from: 0.03, span: Math.PI * 2 },
      )
      g.trousers(b, 0x3b4456, { to: 0.6 })
      g.boots(b, 0x1d1d23, { top: 0.44, heel: 1 })
      g.grimoire(b, 1, 0x55306a)
      bulls(b)
    },
  },
  vanessa: {
    height: 0.99,
    sex: 'f',
    shoulder: 0.176,
    look: {
      hair: 0xd98ba6,
      brow: 0xa85b78,
      iris: 0x8a5fb0,
      soft: true,
      tone: 0xf7d3bd,
      mouth: 'smile',
      lips: 0xc0455a,
    },
    draw(b) {
      g.hair.waves(b, 0xdc90aa)
      g.hats.witch(b, 0x4a2347, 0xd8b45a)
      g.torso(b, 'f', 0xa8354d, { from: 0.0, to: 0.4, grow: 0.012 })
      g.torso(b, 'f', 0xd8b45a, { from: 0.198, to: 0.21, grow: 0.015 })
      g.sleeves(b, 0x5b2a5c, { to: 0.54, loose: 0.004 })
      b.skirt(0x7a2c50, [
        [-0.3, 0.225, 0.19],
        [-0.16, 0.198, 0.158],
        [0.02, 0.158, 0.12],
      ])
      g.sash(b, 0xd8b45a, 0.03, 0.009)
      for (const s of [-1, 1]) {
        b.leg(s, 0x3b2140, [
          [0.24, 0.079, 0.084],
          [0.34, 0.068, 0.073],
          [0.44, 0.056, 0.06],
          [0.55, 0.058, 0.063, -0.008],
          [0.7, 0.049, 0.053, -0.007],
          [0.86, 0.037, 0.043],
        ])
      }
      g.boots(b, 0x4a2347, { top: 0.16, heel: 1, cuff: 0.01 })
      g.grimoire(b, -1, 0xb24568)
      bulls(b, { long: 0.26 })
    },
    chest: true,
    legs: true,
  },
  grey: {
    height: 0.88,
    sex: 'f',
    shoulder: 0.165,
    look: {
      hair: 0x74c6e6,
      brow: 0x4d97b8,
      iris: 0x4f7fae,
      soft: true,
      tone: 0xf9ddcb,
      mouth: 'small',
    },
    draw(b) {
      g.hair.heart(b, 0x7ccbea)
      g.shirt(b, 'f', 0xf3f0ee, { to: 0.47 })
      g.sleeves(b, 0xf3f0ee, { to: 0.14, loose: 0.02, puff: 0.014 })
      g.torso(b, 'f', 0x3f74b4, { from: -0.04, to: 0.17, grow: 0.02 })
      // Balloon trousers gathered under the knee.
      b.skirt(
        0x4a80c0,
        [
          [-0.55, 0.1, 0.09],
          [-0.53, 0.2, 0.18],
          [-0.42, 0.262, 0.236],
          [-0.26, 0.252, 0.22],
          [-0.08, 0.2, 0.16],
          [0.05, 0.142, 0.112],
        ],
        { fold: 0.05 },
      )
      g.belt(b, 'f', gold, { y: 0.05, tall: 0.055, grow: 0.026, buckle: 0xc0524a })
      g.sash(b, 0xb24a44, 0.05, 0.009)
      g.shoes(b, 0x2f5f9c)
      g.grimoire(b, 1, 0x3f74b4, 0x9c3f3a)
      bulls(b, { long: 0.27 })
    },
    legs: true,
  },
  henry: {
    height: 1.03,
    sex: 'm',
    shoulder: 0.186,
    limb: 0.82,
    look: { hair: 0xdff0f4, brow: 0xaac4cc, iris: 0x9ab7c0, tone: 0xf4e3d8, mouth: 'smile' },
    draw(b) {
      g.hair.mane(b, 0xcfe8ef)
      g.shirt(b, 'm', 0xf4f2f4, { hem: 0.12 })
      g.sleeves(b, 0xf4f2f4, { to: 0.53, loose: 0.02 })
      g.trousers(b, 0xefedf1, { to: 0.85, loose: 0.012 })
      bulls(b)
    },
    feet: true,
  },
  zora: {
    height: 1.02,
    sex: 'm',
    shoulder: 0.2,
    look: {
      hair: 0xb8342b,
      brow: 0x7a201b,
      iris: 0x8b7f55,
      stern: true,
      mouth: 'calm',
      tone: 0xe9b993,
    },
    draw(b) {
      g.hair.flame(b, 0xc23a30)
      // The mask: black, over nose and jaw, with a painted row of teeth.
      const mask = [
        [-0.02, 0.058, 0.066, 0.03],
        [0.012, 0.062, 0.08, 0.03],
        [0.04, 0.09, 0.1, 0.02],
        [0.07, 0.108, 0.118, 0.008],
        [0.09, 0.115, 0.122, 0.002],
      ]
      b.rings('head', 0x202027, mask)
      b.rings('chest', 0x202027, [
        [0.47, 0.07, 0.068],
        [0.56, 0.062, 0.062, 0.006],
      ])
      if (b.fine)
        for (let i = 0; i < 11; i++) {
          const t = i / 5 - 1,
            x = 0.062 * t,
            y = 0.048 + 0.012 * t * t
          const z = 0.02 + 0.106 * Math.sqrt(1 - (x / 0.098) ** 2)
          for (const s of [-1, 1])
            b.lock(
              'head',
              0xf2efe4,
              [x, y, z],
              [x, y + s * 0.006, z + 0.004],
              [x, y + s * 0.0135, z + 0.001],
              0.0062,
              0.003,
            )
        }
      g.robe(b, 0x222128, { trim: 0x8b8e96, long: 0.13, hood: false, slit: 0 })
      g.trousers(b, 0x28272e, { to: 0.58, loose: 0.012 })
      g.belt(b, 'm', 0x1f1e24, { y: -0.03, tall: 0.05, grow: 0.022, buckle: 0xa8abb4 })
      const rng = (i) => ((i * 0.618) % 1) - 0.5
      for (let i = 0; i < (b.fine ? 58 : 20); i++) {
        const a = Math.PI + rng(i) * 3.9,
          y = 0.02 - 0.34 * ((i * 0.37) % 1),
          s = Math.sin(a),
          c = Math.cos(a),
          r = 0.175 - y * 0.12
        b.lock(
          'hips',
          i % 3 ? 0x222128 : 0x33323c,
          [s * r * 0.9, y + 0.05, c * r * 0.8],
          [s * r * 1.14, y + 0.01, c * r * 1.06],
          [s * r * 1.24, y - 0.12, c * r * 1.14],
          0.036,
          0.014,
          {
            weigh: () => [
              ['hips', 0.6],
              [s < 0 ? 'thighR' : 'thighL', 0.4],
            ],
          },
        )
      }
      g.boots(b, 0x222128, { top: 0.46, trim: 0x8b8e96, heel: 1, cuff: 0.008 })
      for (const s of [-1, 1])
        b.sleeve(s, 0x222128, [
          [0.49, 0.034],
          [0.5, 0.038],
          [0.53, 0.037],
          [0.54, 0.032],
        ])
      g.grimoire(b, 1, 0x8f8a7a)
    },
    chest: true,
  },
  secre: {
    height: 0.87,
    sex: 'f',
    shoulder: 0.158,
    limb: 0.88,
    look: {
      hair: 0x4a4f86,
      brow: 0x3a3e6a,
      iris: 0xb04a62,
      soft: true,
      tone: 0xf6ddd0,
      mouth: 'calm',
    },
    draw(b) {
      g.hair.raven(b, 0x535993)
      g.torso(b, 'f', 0x2a3050, { from: -0.03, to: 0.39, grow: 0.01 })
      for (const s of [-1, 1])
        b.seam(
          'chest',
          0x2a3050,
          [
            [s * 0.075, 0.385, 0.105],
            [s * 0.09, 0.47, 0.03],
            [s * 0.075, 0.4, -0.085],
          ],
          0.0055,
        )
      // Three tiers of feathers for a skirt.
      for (let tier = 0; tier < 3; tier++) {
        const y = 0.04 - tier * 0.07,
          r = 0.145 + tier * 0.045
        b.skirt(
          tier % 2 ? 0x2f365a : 0x262b48,
          [
            [y - 0.12, r + 0.09, r + 0.07],
            [y, r, r * 0.8],
          ],
          { fold: 0.05 },
        )
        const n = b.fine ? 20 : 9
        for (let i = 0; i < n; i++) {
          const a = ((i + tier * 0.5) / n) * Math.PI * 2,
            s = Math.sin(a),
            c = Math.cos(a),
            q = r + 0.085
          b.lock(
            'hips',
            tier % 2 ? 0x363d66 : 0x2a3050,
            [s * r, y - 0.01, c * r * 0.84],
            [s * q, y - 0.07, c * q * 0.86],
            [s * (q + 0.024), y - 0.185, c * (q + 0.02) * 0.86],
            0.036,
            0.008,
            {
              weigh: () => [
                ['hips', 0.55],
                [s < 0 ? 'thighR' : 'thighL', 0.45],
              ],
            },
          )
          if (b.fine && tier === 1 && i % 2)
            b.lock(
              'hips',
              0xe4dcc0,
              [s * (q - 0.006), y - 0.09, c * q * 0.87],
              [s * (q + 0.012), y - 0.12, c * (q + 0.016) * 0.88],
              [s * (q + 0.02), y - 0.15, c * (q + 0.02) * 0.88],
              0.013,
              0.004,
            )
        }
      }
      g.trousers(b, 0x262b48, { to: 0.05 })
    },
    chest: true,
    legs: true,
    feet: true,
  },

  // ---- Others with a name ----
  yuno: {
    height: 1.01,
    sex: 'm',
    shoulder: 0.19,
    look: { hair: 0x24242c, iris: 0xd09a3a, stern: true, mouth: 'calm' },
    draw(b) {
      g.hair.night(b, 0x26262f)
      g.shirt(b, 'm', 0x2b3348, { to: 0.5 })
      g.sleeves(b, 0x2b3348, { to: 0.4, loose: 0.01, cuff: 0xc9783c })
      g.belt(b, 'm', 0xb8713a, { y: 0.02, tall: 0.05, grow: 0.026 })
      g.sash(b, 0xb8713a, 0.05, 0.016)
      g.trousers(b, 0x8a6a74, { to: 0.74, loose: 0.014 })
      g.boots(b, 0x2b2a33, { top: 0.26, cuff: 0.024, trim: 0xd9a55c })
      g.grimoire(b, -1, 0x6f9a4a)
      wear(b, 'dawn')
    },
  },
  vangeance: {
    height: 1.03,
    sex: 'm',
    shoulder: 0.186,
    look: { hair: 0xf0e8dc, iris: 0x9a7ac0, mouth: 'smile', tone: 0xf6dcc9 },
    draw(b) {
      // A mask over the brow, half red and half blue, under white plumes.
      b.rings(
        'head',
        0x8a2f2a,
        [
          [0.09, 0.123, 0.127, 0.002],
          [0.16, 0.128, 0.132, 0],
          [0.22, 0.128, 0.133, -0.006],
          [0.27, 0.09, 0.094, -0.01],
          [0.29, 0.002, 0.002, -0.01],
        ],
        { from: Math.PI, span: Math.PI },
      )
      b.rings(
        'head',
        0x2b3d70,
        [
          [0.09, 0.123, 0.127, 0.002],
          [0.16, 0.128, 0.132, 0],
          [0.22, 0.128, 0.133, -0.006],
          [0.27, 0.09, 0.094, -0.01],
          [0.29, 0.002, 0.002, -0.01],
        ],
        { from: 0, span: Math.PI },
      )
      for (const s of [-1, 1]) {
        b.patch(
          'head',
          0xf4ead8,
          [
            [-0.026, 0],
            [0, 0.012],
            [0.026, 0.002],
            [0, -0.01],
          ],
          (x, y) => [s * (0.046 + x), 0.113 + y, 0.131 - 0.6 * (x + 0.03) ** 2 * 8],
        )
        b.ball('head', 0x8a5fb0, s * 0.046, 0.113, 0.129, 0.009, 0.009, 0.004)
        for (let i = 0; i < 6; i++)
          b.ball(
            'head',
            0xf2eee4,
            s * (0.13 + 0.012 * (i % 2)),
            0.07 + i * 0.024,
            -0.02 - 0.01 * i,
            0.03,
          )
      }
      for (let i = 0; i < 5; i++)
        b.lock(
          'head',
          0xf6f4ee,
          [0.02 * (i - 2), 0.27, -0.03],
          [0.03 * (i - 2), 0.42, -0.02],
          [0.055 * (i - 2) + 0.03, 0.5 + 0.02 * (i % 2), -0.12],
          0.032,
          0.01,
        )
      g.gown(b, 'm', 0xf1ede4, { hem: 0.5, wide: 0.06, trim: gold })
      g.belt(b, 'm', 0x26262c, { y: 0.03, tall: 0.05 })
      g.sleeves(b, 0xc79a46, { to: 0.54, loose: 0.012 })
      g.trousers(b, 0xf1ede4, { to: 0.62, loose: 0.02 })
      g.boots(b, 0x26262c, { top: 0.42, trim: gold, cuff: 0.012 })
      g.cloak(b, 0xa3302c, { long: 1.3, lining: 0x6d1d1d, wide: 0.06 })
      wear(b, 'dawn', { slit: -0.2 })
    },
  },
  julius: {
    height: 1.04,
    sex: 'm',
    shoulder: 0.2,
    look: { hair: 0xe3b95c, brow: 0xb4893a, iris: 0x6a66b8, mouth: 'smile', tone: 0xf5cfab },
    draw(b) {
      g.hair.short(b, 0xe8bf63, { long: 0.055, sweep: [0.05, 0.05, -0.1], drop: 0.21 })
      // The star on his brow.
      b.patch(
        'head',
        0x3f6fc4,
        Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2,
            r = i % 2 ? 0.006 : 0.014
          return [0.03 + r * Math.sin(a), 0.196 + r * Math.cos(a)]
        }),
        (x, y) => [x, y, 0.1235 - 0.9 * x * x * 4],
      )
      g.shirt(b, 'm', 0x2c3f7c, {})
      g.collar(b, 0x26262c, { tall: 0.08 })
      g.sleeves(b, 0xf2efe8, { to: 0.53, cuff: gold, only: 1 })
      g.trousers(b, 0xf0ece4, { to: 0.62 })
      g.boots(b, 0x33241f, { top: 0.42, trim: gold })
      const fur = 0xf7f4ec
      g.gown(b, 'm', 0xa52a32, { hem: 0.09, wide: 0.13, trim: fur, fold: 0.045 })
      g.sleeves(b, 0xa52a32, { to: 0.42, loose: 0.03, flare: 0.06, cuff: fur, only: -1 })
      for (const s of [-1, 1])
        b.seam(
          'hips',
          fur,
          [
            [s * 0.05, 0.1, 0.12],
            [s * 0.055, -0.3, 0.183],
            [s * 0.06, -0.84, 0.262],
          ],
          0.026,
          false,
          {
            weigh: (x, y) => {
              const k = Math.min(0.8, Math.max(0, (0.94 - y) * 1.8))
              return [
                ['hips', 1 - k],
                ['thighL', k * 0.5],
                ['thighR', k * 0.5],
              ]
            },
          },
        )
      g.robe(b, fur, { trim: null, long: 0.16, hood: false, fur, slit: 0 })
      if (b.fine) {
        b.seam(
          'chest',
          gold,
          Array.from({ length: 9 }, (_, i) => {
            const t = i / 4 - 1
            return [t * 0.16, 0.36 + 0.07 * t * t, 0.205 - 0.05 * t * t]
          }),
          0.007,
        )
        b.ball('chest', 0x4f9a5a, 0.15, 0.42, 0.17, 0.02, 0.02, 0.01)
        b.ball('chest', 0x8a5fb0, -0.15, 0.42, 0.17, 0.016, 0.016, 0.01)
      }
    },
  },
  marx: {
    height: 0.98,
    sex: 'm',
    shoulder: 0.176,
    look: { hair: 0x8fd0c4, brow: 0x5fa094, iris: 0x4a7a9a, mouth: 'frown' },
    draw(b) {
      // Hair cut like the cap of a mushroom.
      b.ball('head', 0x8fd0c4, 0, 0.196, -0.012, 0.158, 0.112, 0.16)
      b.rings('head', 0x7cbfb3, [
        [0.146, 0.11, 0.118, -0.012],
        [0.152, 0.156, 0.158, -0.012],
        [0.19, 0.159, 0.161, -0.012],
      ])
      g.gown(b, 'm', 0xe9e6dc, { hem: 0.12, wide: 0.07, trim: 0x34599d })
      g.sleeves(b, 0xe9e6dc, { to: 0.53, loose: 0.018, flare: 0.02, cuff: 0x34599d })
      g.belt(b, 'm', 0x34599d, { y: 0.05, tall: 0.05 })
      g.shoes(b, 0x3a2f2b)
      g.robe(b, 0x34599d, { trim: gold, long: 0.2, hood: false, slit: 0 })
    },
  },
  lily: {
    height: 0.94,
    sex: 'f',
    shoulder: 0.168,
    look: {
      hair: 0x3a3a4a,
      brow: 0x3a3a4a,
      iris: 0x4a92b0,
      soft: true,
      mouth: 'smile',
      tone: 0xf8dac4,
    },
    draw(b) {
      g.hats.veil(b, 0x2c2c34)
      for (const s of [-1, 1])
        b.lock(
          'head',
          0x3a3a4a,
          [s * 0.02, 0.21, 0.108],
          [s * 0.075, 0.205, 0.112],
          [s * 0.104, 0.12, 0.07],
          0.016,
          0.006,
        )
      g.gown(b, 'f', 0x2e2e36, { hem: 0.1, wide: 0.12 })
      g.sleeves(b, 0x2e2e36, { to: 0.5, loose: 0.012, flare: 0.012, cuff: linen })
      g.torso(b, 'f', linen, { from: 0.36, to: 0.485, grow: 0.02 })
      b.seam(
        'chest',
        0x8a6a3a,
        [
          [-0.07, 0.47, 0.05],
          [0, 0.33, 0.158],
          [0.07, 0.47, 0.05],
        ],
        0.0035,
      )
      b.box('chest', gold, 0, 0.29, 0.158, 0.01, 0.062, 0.008)
      b.box('chest', gold, 0, 0.3, 0.158, 0.036, 0.01, 0.008)
      g.boots(b, 0x7a5a48, { top: 0.2 })
    },
  },
  orsi: {
    height: 1.0,
    sex: 'm',
    shoulder: 0.198,
    look: {
      hair: 0xd9dad6,
      brow: 0xb9bab6,
      iris: 0x5a6a78,
      stern: true,
      mouth: 'smile',
      age: 1.2,
      beard: 'stubble',
      jaw: 1.08,
      tone: 0xe3b48c,
    },
    draw(b) {
      g.hair.slick(b, 0xdcddd8)
      g.gown(b, 'm', 0x2c2c33, { hem: 0.05, wide: 0.1, trim: linen })
      g.sleeves(b, 0x2c2c33, { to: 0.5, loose: 0.016, flare: 0.012, cuff: linen })
      g.robe(b, linen, { trim: null, long: 0.24, hood: false, slit: Math.PI })
      g.collar(b, linen, { open: 0.1 })
      b.seam(
        'chest',
        0x6a4a2a,
        [
          [-0.09, 0.47, 0.06],
          [0, 0.27, 0.215],
          [0.09, 0.47, 0.06],
        ],
        0.004,
      )
      b.box('chest', gold, 0, 0.225, 0.222, 0.012, 0.08, 0.008)
      b.box('chest', gold, 0, 0.24, 0.222, 0.046, 0.012, 0.008)
      g.shoes(b, 0x232329)
    },
  },
}

// ---- Knights of the other squads ----
const knight = (name, sex, hair, tone, iris, cloth, o = {}) => ({
  height: o.height ?? (sex === 'm' ? 1.0 : 0.94),
  sex,
  shoulder: sex === 'm' ? 0.194 : 0.162,
  look: {
    hair: tone,
    brow: g.darker(tone, 0.6),
    iris,
    soft: sex === 'f',
    stern: !!o.stern,
    tone: o.skin,
    mouth: o.mouth ?? 'calm',
  },
  draw(b) {
    g.hair[hair](b, tone, o.cut)
    g.shirt(b, sex, cloth, { hem: sex === 'f' ? 0.22 : 0.08 })
    g.collar(b, g.darker(cloth, 0.8))
    g.sleeves(b, cloth, { to: 0.53, cuff: squads[name].trim })
    g.belt(b, sex, leather, { y: 0.03, tall: 0.045, grow: 0.027 })
    g.trousers(b, o.legs ?? 0xe5dfd2, { to: 0.62, loose: 0.01 })
    g.boots(b, 0x3a2b26, { top: 0.42, trim: squads[name].trim, heel: 1 })
    g.grimoire(b, sex === 'm' ? 1 : -1, squads[name].tint)
    wear(b, name)
  },
})
Object.assign(cast, {
  dawnA: knight('dawn', 'f', 'long', 0xc9a05a, 0x4a7a5a, 0x34446e),
  dawnB: knight('dawn', 'm', 'slick', 0x6a4a34, 0x5a4634, 0x34446e, { stern: true }),
  eagle: knight('eagles', 'm', 'long', 0xe6e9f0, 0x7a86b0, 0x4a5a78, {
    stern: true,
    cut: { to: -0.12, side: 0.02 },
  }),
  lion: knight('lions', 'm', 'flame', 0xd9742f, 0x8a4a2a, 0x3a2f35, { mouth: 'grin' }),
  rose: knight('roses', 'f', 'knot', 0xe9cf7a, 0x3f79b0, 0xe9edf4, { legs: 0x34446e }),
  mantis: knight('mantis', 'm', 'short', 0x5a7a3a, 0x7a8a3a, 0x3c4a36, {
    mouth: 'smirk',
    stern: true,
  }),
  peacock: knight('peacocks', 'f', 'plait', 0x8a4a7a, 0xb05a8a, 0xf3e6ea, { cut: { two: true } }),
  orca: knight('orcas', 'm', 'slick', 0x3a3050, 0x7a5a9a, 0x2f2a44, { skin: 0xd8a57c }),
  deer: knight('deer', 'f', 'long', 0x7a4a2e, 0x3f8a80, 0xeef2ee, {
    skin: 0xc98f66,
    cut: { to: -0.2 },
  }),
})

// ---- Townspeople ----
const folk = (o) => ({ height: 1, ...o, shoulder: o.shoulder ?? (o.sex === 'm' ? 0.192 : 0.16) })
Object.assign(cast, {
  farmer: folk({
    sex: 'm',
    height: 0.99,
    limb: 1.1,
    look: {
      hair: 0x6a4a30,
      brow: 0x5a3c26,
      iris: 0x5a6a3a,
      tone: 0xd9a274,
      mouth: 'smile',
      age: 0.8,
      beard: 'stubble',
    },
    draw(b) {
      g.hair.short(b, 0x6a4a30, { high: 0.21 })
      g.hats.straw(b)
      g.shirt(b, 'm', 0xe6dcc3, { girth: 1.06 })
      g.sleeves(b, 0xe6dcc3, { to: 0.3, loose: 0.022, cuff: 0xd5c9ab })
      g.vest(b, 'm', 0x7a5a6a, { girth: 1.06, buttons: null })
      g.trousers(b, 0x8a7350, { to: 0.7, loose: 0.028, cuff: 0x9a8562 })
      g.boots(b, 0x5a4030, { top: 0.24, cuff: 0.014 })
    },
  }),
  farmwife: folk({
    sex: 'f',
    height: 0.94,
    look: {
      hair: 0x8a5a34,
      brow: 0x6a4226,
      iris: 0x4a7a4a,
      soft: true,
      tone: 0xe9b88f,
      mouth: 'smile',
    },
    draw(b) {
      g.hair.plait(b, 0x8a5a34)
      g.hats.kerchief(b, 0xc9574a)
      g.shirt(b, 'f', 0xf0e6cf, {})
      g.sleeves(b, 0xf0e6cf, { to: 0.34, loose: 0.02, puff: 0.012, cuff: 0xe0d3b4 })
      g.gown(b, 'f', 0x5f7f96, { hem: 0.16, wide: 0.13 })
      g.apron(b, 'f', 0xf4ecd8, { long: 0.55, flare: 0.13 })
      g.shoes(b, 0x6a4a34)
    },
  }),
  elder: folk({
    sex: 'm',
    height: 0.93,
    look: {
      hair: 0xe4e0d6,
      brow: 0xd0ccc0,
      iris: 0x6a6a5a,
      tone: 0xd8a883,
      mouth: 'smile',
      age: 1.5,
      beard: 'long',
    },
    draw(b) {
      g.hair.bald(b, 0xe4e0d6)
      g.gown(b, 'm', 0x7a6a50, { hem: 0.1, wide: 0.09, trim: 0x5c4e3a })
      g.sleeves(b, 0x7a6a50, { to: 0.52, loose: 0.022, flare: 0.02 })
      g.sash(b, 0xb9973f, 0.0, 0.015)
      g.shoes(b, 0x4a382c)
      g.robe(b, 0x5a6a52, { trim: null, long: 0.2, slit: 0 })
    },
  }),
  baker: folk({
    sex: 'm',
    height: 0.98,
    limb: 1.18,
    look: {
      hair: 0x4a3426,
      brow: 0x3a281d,
      iris: 0x5a3f2a,
      tone: 0xe2ac80,
      mouth: 'smile',
      beard: 'full',
      jaw: 1.12,
    },
    draw(b) {
      g.hair.short(b, 0x4a3426)
      b.rings(
        'head',
        0xf7f3e8,
        [
          [0.22, 0.128, 0.134, -0.01],
          [0.27, 0.13, 0.136, -0.012],
          [0.31, 0.158, 0.16, -0.014],
          [0.345, 0.13, 0.134, -0.016],
          [0.36, 0.002, 0.002, -0.016],
        ],
        { fold: 0.04 },
      )
      g.shirt(b, 'm', 0xf3ecdc, { girth: 1.34 })
      g.sleeves(b, 0xf3ecdc, { to: 0.26, loose: 0.026, cuff: 0xe4d9bf })
      g.trousers(b, 0x57483c, { loose: 0.014 })
      g.apron(b, 'm', 0xfaf6ec, { long: 0.5, girth: 1.34 })
      g.shoes(b, 0x3f2f26)
    },
  }),
  merchant: folk({
    sex: 'm',
    height: 0.97,
    look: {
      hair: 0x3a2a20,
      brow: 0x2e2019,
      iris: 0x7a5a34,
      tone: 0xdaa67c,
      mouth: 'grin',
      beard: 'full',
      age: 0.6,
    },
    draw(b) {
      g.hair.short(b, 0x3a2a20, { high: 0.2 })
      g.hats.feather(b, 0x7c2f3c)
      g.shirt(b, 'm', 0xf0e8d6, { girth: 1.22 })
      g.gown(b, 'm', 0x2f6f6a, { hem: 0.42, wide: 0.09, trim: gold })
      g.vest(b, 'm', 0x3a857e, { girth: 1.2, from: -0.02 })
      g.sleeves(b, 0x2f6f6a, { to: 0.52, loose: 0.022, flare: 0.016, cuff: 0xf0e8d6 })
      g.belt(b, 'm', leather, { y: 0.02, tall: 0.05, girth: 1.22, grow: 0.034 })
      g.trousers(b, 0x4a3a34, {})
      g.boots(b, 0x54382a, { top: 0.24, cuff: 0.014 })
      g.bag(b, 1, 0x9a6a3a, { size: 0.7, y: -0.09, strap: false })
      g.scarf(b, 0xd9a441)
    },
  }),
  barmaid: folk({
    sex: 'f',
    height: 0.96,
    look: {
      hair: 0xb8562f,
      brow: 0x8a3d20,
      iris: 0x4f8a5a,
      soft: true,
      tone: 0xf3c9a5,
      mouth: 'smile',
    },
    draw(b) {
      g.hair.long(b, 0xc05c33, { wave: 0.02, to: -0.22, side: 0.0 })
      g.shirt(b, 'f', 0xf7f1e2, { to: 0.45 })
      g.sleeves(b, 0xf7f1e2, { to: 0.2, loose: 0.026, puff: 0.02, cuff: 0xe9dfc6 })
      g.gown(b, 'f', 0x6a3f4a, { hem: 0.3, wide: 0.14, trim: 0xd9b48a })
      g.torso(b, 'f', 0x3a2a34, { from: 0.02, to: 0.25, grow: 0.022 })
      g.apron(b, 'f', 0xf4ecd8, { bib: false, long: 0.38, flare: 0.13 })
      g.boots(b, 0x4a332a, { top: 0.26 })
    },
    legs: true,
  }),
  smith: folk({
    sex: 'm',
    height: 1.03,
    limb: 1.4,
    shoulder: 0.225,
    look: {
      hair: 0x2c2624,
      brow: 0x2c2624,
      iris: 0x4a3a2e,
      stern: true,
      tone: 0xc78c62,
      mouth: 'calm',
      jaw: 1.12,
      beard: 'full',
    },
    draw(b) {
      g.hair.bald(b, 0x2c2624)
      g.torso(b, 'm', 0xb9a98c, { to: 0.45, grow: 0.018, girth: 1.12 })
      g.trousers(b, 0x4a4540, { loose: 0.02 })
      g.apron(b, 'm', 0x6d4630, { long: 0.6, girth: 1.12 })
      g.boots(b, 0x33291f, { top: 0.28, cuff: 0.012 })
      for (const s of [-1, 1])
        b.sleeve(s, 0x5c3b28, [
          [0.4, 0.05],
          [0.41, 0.054],
          [0.54, 0.046],
          [0.55, 0.04],
        ])
    },
    bare: true,
  }),
  scholar: folk({
    sex: 'f',
    height: 0.93,
    look: { hair: 0x4a3a5a, brow: 0x3a2d48, iris: 0x7a5a9a, soft: true, mouth: 'calm' },
    draw(b) {
      g.hair.knot(b, 0x554467)
      for (const s of [-1, 1])
        b.seam(
          'head',
          gold,
          Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2
            return [
              s * 0.047 + 0.03 * Math.cos(a),
              0.111 + 0.026 * Math.sin(a),
              0.124 - 0.24 * Math.max(0, 0.03 * Math.cos(a) * s),
            ]
          }),
          0.0018,
          true,
        )
      g.gown(b, 'f', 0x3f5a50, { hem: 0.12, wide: 0.1, trim: 0xd9c48a })
      g.sleeves(b, 0x3f5a50, { to: 0.5, loose: 0.018, flare: 0.03, cuff: 0xd9c48a })
      g.collar(b, linen)
      g.shoes(b, 0x3a2b26)
      g.grimoire(b, 1, 0x7a2f2f)
      g.robe(b, 0x6a4f7a, { trim: gold, long: 0.18, hood: false, slit: 0 })
    },
  }),
  nobleman: folk({
    sex: 'm',
    height: 1.02,
    look: { hair: 0x8a6a3e, brow: 0x6a4f2c, iris: 0x4a6a9a, mouth: 'smirk', tone: 0xf3d0b0 },
    draw(b) {
      g.hair.slick(b, 0x96744a)
      g.shirt(b, 'm', 0xf6f2ea, {})
      g.gown(b, 'm', 0x3a3f7a, { hem: 0.44, wide: 0.08, trim: gold })
      g.vest(b, 'm', 0xc7a24c, { from: 0.0 })
      g.sleeves(b, 0x3a3f7a, { to: 0.5, loose: 0.02, flare: 0.024, cuff: 0xf6f2ea })
      b.lock('chest', 0xfaf7f0, [0, 0.49, 0.07], [0, 0.42, 0.15], [0, 0.31, 0.145], 0.05, 0.02)
      g.trousers(b, 0xefe9dc, { to: 0.62 })
      g.boots(b, 0x33241f, { top: 0.4, trim: gold, heel: 1 })
      g.cloak(b, 0x2a2c55, { long: 0.95, lining: 0xb8963f })
      b.seam(
        'chest',
        gold,
        [
          [-0.12, 0.45, 0.1],
          [0, 0.4, 0.15],
          [0.12, 0.45, 0.1],
        ],
        0.006,
      )
    },
  }),
  noblewoman: folk({
    sex: 'f',
    height: 0.97,
    look: {
      hair: 0xe6cf9a,
      brow: 0xb79c62,
      iris: 0x4a8a9a,
      soft: true,
      tone: 0xfbe0cf,
      mouth: 'small',
      lips: 0xc25a62,
    },
    draw(b) {
      g.hair.knot(b, 0xe6cf9a)
      g.hair.long(b, 0xe6cf9a, { to: -0.12, side: -0.06, wave: 0.02 })
      g.hats.circlet(b)
      g.gown(b, 'f', 0xa9486a, { hem: 0.02, wide: 0.3, trim: gold, fold: 0.05 })
      g.torso(b, 'f', 0xf3e4ea, { from: 0.02, to: 0.24, grow: 0.022, gap: 5.1 })
      g.sleeves(b, 0xa9486a, { to: 0.4, loose: 0.018, flare: 0.05, cuff: 0xf7eef2, puff: 0.01 })
      b.ball('chest', 0x3f79c9, 0, 0.43, 0.098, 0.011, 0.014, 0.007)
      g.shoes(b, 0xd9c48a)
    },
    chest: true,
  }),
  duchess: folk({
    sex: 'f',
    height: 0.98,
    look: {
      hair: 0x9aa7c4,
      brow: 0x6f7b98,
      iris: 0x7a6ab0,
      soft: true,
      tone: 0xf8dfd2,
      mouth: 'calm',
      lips: 0xa94a5a,
    },
    draw(b) {
      g.hair.long(b, 0xa7b4d0, { to: -0.34 })
      g.hats.circlet(b, 0xdfe6f0)
      g.gown(b, 'f', 0x5f7fb5, { hem: 0.02, wide: 0.27, trim: 0xf3f5fa, fold: 0.045 })
      g.sleeves(b, 0xe9eef7, { to: 0.52, loose: 0.012, cuff: gold })
      g.belt(b, 'f', gold, { y: 0.03, tall: 0.025, buckle: null })
      g.shoes(b, 0xe9eef7)
      g.robe(b, 0xf3f5fa, { trim: gold, long: 0.13, hood: false, fur: 0xffffff, slit: 0 })
    },
  }),
  guard: folk({
    sex: 'm',
    height: 1.02,
    limb: 1.12,
    look: { hair: 0x4a3626, brow: 0x3a2a1d, iris: 0x4a5a6a, stern: true, mouth: 'calm' },
    draw(b) {
      g.hats.helm(b)
      g.shirt(b, 'm', 0x8c96a2, { hem: 0.18 })
      g.torso(b, 'm', 0xb9c0c8, { from: 0.06, to: 0.45, grow: 0.026 })
      g.torso(b, 'm', 0x34549a, { from: -0.05, to: 0.42, grow: 0.034, gap: 4.7 })
      g.sleeves(b, 0x8c96a2, { to: 0.5, loose: 0.01 })
      for (const s of [-1, 1]) {
        const k = s < 0 ? 'armR' : 'armL'
        for (let i = 0; i < 3; i++)
          b.ball(
            k,
            0xb9c0c8,
            s * 0.012,
            0.012 - i * 0.045,
            0,
            0.078 - i * 0.006,
            0.05,
            0.084 - i * 0.006,
          )
        b.sleeve(s, 0xb9c0c8, [
          [0.34, 0.052],
          [0.35, 0.056],
          [0.52, 0.046],
          [0.53, 0.04],
        ])
      }
      g.belt(b, 'm', leather, { y: 0.0, tall: 0.05, grow: 0.044 })
      g.trousers(b, 0x4a5262, {})
      g.boots(b, 0xa9b0b9, { top: 0.44, trim: gold })
    },
  }),
  soldier: folk({
    sex: 'f',
    height: 0.96,
    look: {
      hair: 0x7a4a30,
      brow: 0x5c3522,
      iris: 0x4a7a6a,
      soft: true,
      tone: 0xe2ac83,
      mouth: 'calm',
    },
    draw(b) {
      g.hair.plait(b, 0x7a4a30)
      g.shirt(b, 'f', 0x8c96a2, { hem: 0.16 })
      g.torso(b, 'f', 0xb9c0c8, { from: 0.08, to: 0.43, grow: 0.024 })
      g.sleeves(b, 0x4f7048, { to: 0.52, cuff: leather })
      g.belt(b, 'f', leather, { y: 0.02, tall: 0.05, grow: 0.03 })
      g.trousers(b, 0x5a5648, { to: 0.62 })
      g.boots(b, 0x54382a, { top: 0.4, cuff: 0.01 })
      g.cloak(b, 0x4f7048, { long: 0.8 })
    },
  }),
  fisher: folk({
    sex: 'm',
    height: 1.0,
    limb: 1.12,
    look: {
      hair: 0x3a2c24,
      brow: 0x3a2c24,
      iris: 0x3f7a8a,
      tone: 0xb87d52,
      mouth: 'grin',
      beard: 'stubble',
    },
    draw(b) {
      g.hair.short(b, 0x3a2c24, { long: 0.075, seed: 77 })
      b.rings('head', 0xd9573f, [
        [0.196, 0.129, 0.134, -0.008],
        [0.222, 0.127, 0.132, -0.01],
      ])
      g.vest(b, 'm', 0xf2ecdc, { from: -0.06, to: 0.45, buttons: null, gap: 0.9 })
      g.trousers(b, 0x3f7a96, { to: 0.5, loose: 0.036, cuff: 0x336680 })
      g.belt(b, 'm', 0xd9573f, { y: 0.0, tall: 0.06, grow: 0.03, buckle: null })
    },
    chest: true,
    legs: true,
    sandals: [0x7a5434, 0],
  }),
  islander: folk({
    sex: 'f',
    height: 0.95,
    look: {
      hair: 0x2f2430,
      brow: 0x2f2430,
      iris: 0x5a8a5a,
      soft: true,
      tone: 0xc68d62,
      mouth: 'smile',
    },
    draw(b) {
      g.hair.long(b, 0x35283a, { to: -0.36, wave: 0.025 })
      b.ball('head', 0xf06a5a, 0.115, 0.2, 0.04, 0.032, 0.03, 0.022)
      b.ball('head', 0xf7d25a, 0.13, 0.2, 0.056, 0.01)
      g.torso(b, 'f', 0xf0a04a, { from: 0.18, to: 0.385, grow: 0.012 })
      b.skirt(
        0xf0a04a,
        [
          [-0.62, 0.225, 0.195],
          [-0.3, 0.2, 0.165],
          [0.0, 0.162, 0.122],
        ],
        { fold: 0.05 },
      )
      b.skirt(
        0xf7e3b5,
        [
          [-0.63, 0.23, 0.2],
          [-0.59, 0.228, 0.198],
        ],
        { fold: 0.05 },
      )
      g.belt(b, 'f', 0x3f9a94, { y: -0.01, tall: 0.045, grow: 0.02, buckle: null })
    },
    chest: true,
    legs: true,
    sandals: [0x7a5434, 1],
  }),
  traveller: folk({
    sex: 'm',
    height: 1.0,
    look: {
      hair: 0x5a5048,
      brow: 0x4a413a,
      iris: 0x5a7a8a,
      tone: 0xe6b88f,
      mouth: 'calm',
      beard: 'stubble',
    },
    draw(b) {
      g.hats.hood(b, 0x5a4632)
      g.hair.short(b, 0x5a5048, { n: 20 })
      g.shirt(b, 'm', 0xcbbf9f, { hem: 0.12 })
      g.sleeves(b, 0xcbbf9f, { to: 0.52, loose: 0.014 })
      g.belt(b, 'm', leather, {})
      g.trousers(b, 0x4f4a44, { to: 0.62 })
      g.boots(b, 0x54382a, { top: 0.36, cuff: 0.014 })
      g.cloak(b, 0x5a4632, { long: 1.02, from: 0.7 })
      g.bag(b, -1, 0x8a6238, { size: 1.1, y: -0.06 })
    },
  }),
  boy: folk({
    sex: 'm',
    height: 0.66,
    shoulder: 0.166,
    head: 1.24,
    look: {
      hair: 0x7a5230,
      brow: 0x5c3c22,
      iris: 0x5a7a4a,
      child: true,
      mouth: 'open',
      tone: 0xf0c39b,
    },
    draw(b) {
      g.hair.short(b, 0x7a5230, { long: 0.075, lift: 0.8, seed: 13 })
      g.shirt(b, 'm', 0xd9c79a, { grow: 0.018 })
      g.sleeves(b, 0xd9c79a, { to: 0.28, loose: 0.022 })
      g.vest(b, 'm', 0x5f7f5a, { buttons: null })
      g.trousers(b, 0x6a5a48, { to: 0.56, loose: 0.026 })
      g.shoes(b, 0x6a4a34)
    },
    legs: true,
  }),
  girl: folk({
    sex: 'f',
    height: 0.62,
    shoulder: 0.158,
    head: 1.26,
    look: {
      hair: 0xd99a4a,
      brow: 0xa8712f,
      iris: 0x4a7aa8,
      child: true,
      soft: true,
      mouth: 'smile',
      tone: 0xf7cfae,
    },
    draw(b) {
      g.hair.plait(b, 0xdfa050, { two: true })
      g.gown(b, 'f', 0xd9766a, { hem: 0.34, wide: 0.12, trim: 0xf6e3cf })
      g.sleeves(b, 0xf6efe0, { to: 0.22, loose: 0.018, puff: 0.014 })
      g.apron(b, 'f', 0xfaf4e6, { long: 0.34, flare: 0.12 })
      g.shoes(b, 0x6a4030)
    },
    legs: true,
  }),
  lad: folk({
    sex: 'm',
    height: 0.8,
    shoulder: 0.176,
    head: 1.1,
    look: { hair: 0x2f2b30, brow: 0x2f2b30, iris: 0x7a4a3a, tone: 0xe0aa7e, mouth: 'grin' },
    draw(b) {
      g.hair.short(b, 0x36323a, { long: 0.09, lift: 0.9, seed: 33, sweep: [0, 0.25, 0] })
      g.shirt(b, 'm', 0xa9b58a, { hem: 0.1 })
      g.sleeves(b, 0xa9b58a, { to: 0.4, loose: 0.018, cuff: 0x8a966c })
      g.scarf(b, 0xb8412f)
      g.belt(b, 'm', leather, { buckle: null })
      g.trousers(b, 0x5a4a3e, { to: 0.62, loose: 0.018 })
      g.boots(b, 0x54382a, { top: 0.24, cuff: 0.012 })
    },
  }),
})
// The wool sheep that Charmy's magic sends into the kitchen.
cast.sheep = {
  height: 0.62,
  sex: 'm',
  shoulder: 0.2,
  head: 1.25,
  look: {
    hair: 0xf6f1e6,
    brow: 0x3a3036,
    iris: 0x2a2430,
    tone: 0x5a4a52,
    child: true,
    mouth: 'smile',
  },
  draw(b) {
    const wool = [0xf8f4ea, 0xece5d6, 0xfffdf6]
    for (let i = 0; i < 32; i++) {
      const y = 1 - (2 * (i + 0.5)) / 32,
        a = i * 2.39996,
        q = Math.sqrt(1 - y * y)
      const low = y < -0.1
      b.ball(
        low ? 'hips' : 'chest',
        wool[i % 3],
        Math.cos(a) * q * 0.23,
        0.2 + y * 0.33,
        Math.sin(a) * q * 0.21,
        0.105,
        0.1,
        0.105,
      )
    }
    for (let i = 0; i < 22; i++) {
      const a = i * 2.39996,
        r = Math.sqrt((i + 0.5) / 22)
      b.ball(
        'head',
        wool[i % 3],
        Math.cos(a) * r * 0.125,
        0.235 - r * 0.07,
        Math.sin(a) * r * 0.12 - 0.02,
        0.055,
      )
    }
    for (const s of [-1, 1]) {
      b.ball('head', 0x5a4a52, s * 0.16, 0.13, -0.01, 0.06, 0.024, 0.035, [0, 0, -s * 0.5])
      const side = s < 0 ? 'R' : 'L'
      for (const y of [-0.05, -0.14, -0.22]) b.ball('arm' + side, wool[1], 0, y, 0, 0.07)
      for (const y of [-0.08, -0.2, -0.32, -0.42]) b.ball('thigh' + side, wool[0], 0, y, 0, 0.11)
      b.ball('shin' + side, wool[1], 0, -0.1, 0, 0.1, 0.12, 0.1)
      b.ball('shin' + side, 0x4a3e46, 0, -0.27, 0, 0.045, 0.19, 0.045)
      b.ball('foot' + side, 0x3a3036, 0, -0.045, 0.035, 0.05, 0.05, 0.085)
    }
    // A cook's hat and a red scarf.
    b.rings('head', 0xffffff, [
      [0.27, 0.085, 0.085],
      [0.35, 0.082, 0.082],
      [0.37, 0.12, 0.12],
      [0.43, 0.125, 0.125],
      [0.47, 0.07, 0.07],
      [0.475, 0.001, 0.001],
    ])
    g.scarf(b, 0xc2423a)
  },
}
export const bullsRoster = [
  'yami',
  'asta',
  'noelle',
  'magna',
  'luck',
  'gauche',
  'finral',
  'charmy',
  'gordon',
  'vanessa',
  'grey',
  'henry',
  'zora',
  'secre',
]
const made = new Map()
/** Both models of one person, sewn the first time somebody needs them. */
export function shapeOf(id) {
  let shape = made.get(id)
  if (shape) return shape
  const who = cast[id]
  const sew = (fine) => {
    const b = new Body({ fine, shoulder: who.shoulder, limb: who.limb ?? 1 })
    g.flesh(b, who.sex, who.look.tone ?? 0xf3c9a5, {
      legs: !!who.legs,
      feet: !!who.feet,
      chest: !!who.chest || !!who.bare,
    })
    face(b, who.look)
    who.draw(b)
    if (who.sandals) g.sandals(b, who.look.tone ?? 0xf3c9a5, ...who.sandals)
    return b.build()
  }
  shape = { near: sew(true), far: sew(false), shoulder: who.shoulder, head: who.head ?? 1 }
  made.set(id, shape)
  return shape
}
export function release() {
  for (const { near, far } of made.values()) {
    near.dispose()
    far.dispose()
  }
  made.clear()
}
