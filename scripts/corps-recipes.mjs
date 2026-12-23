// Morphora recipes for the valley's thirteen fighters. Their colours and
// heights come from corps-cast.js. After slim-model.mjs, run blind-eyes.mjs on Gyomei,
// then build-physique.mjs on Gyomei and Inosuke. Their muscles are made there.
// node scripts/corps-recipes.mjs <example.json> <out-folder> [id ...]
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { corps } from '../src/world/demon-slayer/character/corps-cast.js'

const hex = (n) => '#' + n.toString(16).padStart(6, '0').toUpperCase()
const uniform = '#222337',
  paper = '#EFE8DA'
// A lock on both sides of the head, given for the left.
const pair = (points, width) => [
  { points, width },
  { points: points.map(([x, y, z]) => [-x, y, z]), width },
]
const plait = (x, z, from, length, width) =>
  Array.from({ length }, (_, i) => {
    const y = from - i * 4.2,
      s = i % 2 ? 1 : -1
    const back = z - Math.min(4, i)
    return {
      points: [
        [x + s * 1.6, y + 3, back],
        [x + s * 0.4, y, back + 1.4],
        [x - s * 1.4, y - 3.4, back],
      ],
      width: width * (1 - (0.35 * i) / length),
      // The last third is dyed.
      ...(i > length * 0.6 && { accent: true }),
    }
  })
// Every coat hangs open over the dark uniform. Socks up to the knee are the
// cloth leg wraps, over low shoes.
const coat = (more = {}) => ({
  kind: 'coat',
  accentColor: uniform,
  collar: 'none',
  collarHeight: 0,
  sleeve: 0.92,
  length: 0.1,
  fit: 0.28,
  closure: 'open',
  opening: 0.3,
  flare: 0.2,
  ...more,
})
const jacket = (more = {}) => ({
  kind: 'jacket',
  color: uniform,
  accentColor: '#4A4C68',
  collar: 'stand',
  collarHeight: 0.4,
  sleeve: 1,
  length: 0.3,
  fit: 0.3,
  closure: 'buttons',
  buttonColor: '#D9A845',
  ...more,
})
const hakama = (wrap = paper, more = {}) => ({
  kind: 'trousers',
  color: uniform,
  length: 0.12,
  fit: 0.6,
  flare: 0.1,
  sockColor: wrap,
  sockHeight: 0.35,
  ...more,
})
const zori = (color = '#2A2430') => ({ kind: 'dress', color, soleColor: '#8A6A48' })

const looks = {
  tanjiro: {
    hair: {
      style: 'spiky',
      fringe: 'swept',
      frontLength: 6,
      sideLength: 7,
      backLength: 9,
      volume: 0.5,
      spike: 0.6,
      tipBlend: 0.45,
      part: 0.35,
      tipColor: '#7E2B35',
    },
    face: { eyeSize: 0.25, eyeOpen: 0.2, browAngle: 0.2, browThickness: 0.3 },
    top: coat(),
    bottom: hakama(),
    shoes: zori(),
  },
  nezuko: {
    girl: true,
    hair: {
      style: 'long',
      fringe: 'curtain',
      frontLength: 11,
      sideLength: 34,
      backLength: 72,
      volume: 0.6,
      spike: 0.2,
      tipBlend: 0.55,
      part: 0.25,
    },
    face: { eyeSize: 0.35, eyeOpen: 0.3, irisSize: 0.2 },
    top: coat({
      closure: 'side',
      color: '#F0A0B6',
      accentColor: '#D9788F',
      length: 0.85,
      fit: 0.05,
      flare: 0,
      collar: 'stand',
      collarHeight: 0.15,
      sashColor: '#C5324A',
    }),
    bottom: {
      kind: 'trousers',
      color: '#E892A9',
      length: 0,
      fit: 0.1,
      flare: 0,
      sockColor: '#2F242B',
      sockHeight: 0.3,
    },
    shoes: zori('#4A2F38'),
  },
  zenitsu: {
    hair: {
      style: 'bob',
      fringe: 'swept',
      frontLength: 8.5,
      sideLength: 11,
      backLength: 9,
      lockWidth: 0.9,
      volume: 0.6,
      spike: 0.2,
      variation: 0.45,
      tipBlend: 0.5,
    },
    face: { eyeSize: 0.2, browAngle: -0.5, browThickness: 0.2 },
    top: coat(),
    bottom: hakama('#EDA125'),
    shoes: zori(),
  },
  inosuke: {
    hair: {
      style: 'bob',
      fringe: 'swept',
      frontLength: 6,
      sideLength: 6,
      backLength: 6,
      volume: 0.2,
      spike: 0.35,
      // Short and flat, so it stays inside the boar's head.
      tipBlend: 0.4,
      baseColor: '#1D2440',
      tipColor: '#3E72B5',
    },
    face: { eyeSize: 0.3, lashWeight: 0.6, irisColor: '#4F9E63' },
    morphs: { muscularity: 0.75, shoulderWidth: 0.3 },
    bottom: hakama('#8A6B55'),
    shoes: zori('#5A4436'),
  },
  flame: {
    hair: {
      style: 'wolf',
      fringe: 'swept',
      frontLength: 7,
      sideLength: 17,
      backLength: 22,
      lockWidth: 1.5,
      volume: 0.55,
      spike: 0.35,
      tipBlend: 0.5,
      locks: pair(
        [
          [4.5, 17, 7],
          [8, 18.4, 6],
          [11.5, 16.4, 3.5],
        ],
        2.4,
      ),
    },
    face: {
      eyeSize: 0.25,
      eyeOpen: 0.35,
      browAngle: 0.6,
      browThickness: 1,
      browColor: '#2A1B1B',
      mouthCurve: 0.5,
    },
    morphs: { muscularity: 0.45, shoulderWidth: 0.3 },
    top: coat({ length: 0.4 }),
    bottom: hakama('#D9502B'),
    shoes: zori(),
  },
  mist: {
    hair: {
      style: 'long',
      fringe: 'curtain',
      frontLength: 10,
      sideLength: 34,
      backLength: 56,
      volume: 0.5,
      spike: 0.35,
      tipBlend: 0.6,
      part: 0.1,
    },
    face: { eyeSize: 0.2, eyeOpen: -0.1, browAngle: -0.15, browThickness: -0.4 },
    top: jacket({ fit: 0.75, length: 0.5 }),
    bottom: hakama(paper, { length: 0.55, fit: 0.9, flare: 0.5 }),
    shoes: zori(),
  },
  sound: {
    hair: {
      style: 'layered',
      fringe: 'curtain',
      frontLength: 9,
      sideLength: 16,
      backLength: 14,
      volume: 0.3,
      spike: 0.1,
      tipBlend: 0.4,
    },
    face: { eyeTilt: 0.3, eyeOpen: -0.2, jawWidth: 0.25, chinLength: 0.2 },
    skin: '#E0AC86',
    morphs: { muscularity: 0.95, shoulderWidth: 0.7 },
    top: jacket({ sleeve: 0, collar: 'none', collarHeight: 0, closure: 'hidden' }),
    bottom: hakama('#3B3850'),
    shoes: zori(),
  },
  butterfly: {
    girl: true,
    hair: {
      style: 'bob',
      fringe: 'curtain',
      frontLength: 11,
      sideLength: 14,
      backLength: 10,
      volume: 0.45,
      spike: 0.15,
      tipBlend: 0.6,
    },
    face: { eyeSize: 0.3, eyeOpen: 0.25, irisSize: 0.45, mouthCurve: 0.5 },
    top: coat({ length: 0.25 }),
    bottom: hakama('#CDB8E2'),
    shoes: zori(),
  },
  love: {
    girl: true,
    hair: {
      style: 'layered',
      fringe: 'blunt',
      frontLength: 8,
      sideLength: 9,
      backLength: 9,
      volume: 0.55,
      spike: 0.1,
      tipBlend: 0.05,
      accentColor: '#9CC83F',
      locks: [...plait(10, 2, 2, 9, 4.8), ...plait(-10, 2, 2, 9, 4.8), ...plait(0, -11, 0, 11, 5)],
    },
    face: {
      eyeSize: 0.35,
      eyeOpen: 0.25,
      mouthCurve: 0.4,
      marks: [{ kind: 'mole', side: 'both', color: '#5B3A3A' }],
    },
    morphs: { muscularity: 0.2 },
    top: coat({ flare: 0.55, fit: 0.4 }),
    bottom: {
      kind: 'skirt',
      color: uniform,
      length: 0.12,
      fit: 0.3,
      flare: 0.2,
      sockColor: '#8FC24A',
      sockHeight: 0.55,
    },
    shoes: { kind: 'dress', color: '#5E4636', soleColor: '#3D2C22' },
  },
  serpent: {
    hair: {
      style: 'layered',
      fringe: 'curtain',
      frontLength: 13,
      sideLength: 19,
      backLength: 15,
      volume: 0.35,
      spike: 0.3,
      tipBlend: 0.25,
    },
    face: { eyeSize: 0.05, eyeTilt: 0.3 },
    top: coat({ length: 0.2 }),
    bottom: hakama(),
    shoes: zori(),
  },
  stone: {
    hair: {
      style: 'spiky',
      fringe: 'none',
      frontLength: 4,
      sideLength: 4,
      backLength: 7,
      volume: 0.35,
      spike: 0.6,
    },
    face: {
      // Heavy jaw, and brows drawn down over the white eyes.
      jawWidth: 0.9,
      chinLength: 0.5,
      chinWidth: 0.8,
      neckWidth: 0.9,
      browThickness: 1,
      browAngle: 0.85,
      irisColor: '#F2F0F2',
      eyeOpen: -0.15,
      eyeSize: -0.3,
      mouthCurve: -0.5,
    },
    skin: '#DDA683',
    morphs: { muscularity: 1, shoulderWidth: 0.95, chestWidth: 0.6, neckThickness: 0.7 },
    top: coat({ length: 0.2, fit: 0.7, flare: 0.4 }),
    bottom: hakama(paper, { fit: 0.2 }),
    shoes: zori(),
  },
  water: {
    hair: {
      style: 'ponytail',
      fringe: 'spikes',
      frontLength: 9,
      sideLength: 14,
      backLength: 30,
      volume: 0.55,
      spike: 0.6,
      tieHeight: 0.12,
      tipBlend: 0.4,
    },
    face: { eyeOpen: -0.25, browAngle: 0.1 },
    top: coat({ length: 0.18, fit: 0.35 }),
    bottom: hakama(paper, { fit: 0.4 }),
    shoes: zori(),
  },
  wind: {
    hair: {
      style: 'spiky',
      fringe: 'spikes',
      frontLength: 7,
      sideLength: 8,
      backLength: 12,
      volume: 0.75,
      spike: 0.85,
      tipBlend: 0.4,
    },
    face: {
      eyeOpen: 0.3,
      irisSize: -0.6,
      browAngle: 0.7,
      marks: [{ kind: 'scar', side: 'both', color: '#B77466' }],
    },
    morphs: { muscularity: 0.7, shoulderWidth: 0.35 },
    top: coat({ sleeve: 0.3, underlayer: 'none', opening: 0.75 }),
    bottom: hakama(),
    shoes: zori(),
  },
}

const [example, folder, ...only] = process.argv.slice(2)
const base = JSON.parse(fs.readFileSync(example, 'utf8'))
const kind = {
  male: ['body_male_alex_v2', 'male_lean', 'alex_crew_tee_v2', 'alex_shorts_v2'],
  female: ['body_female_anya_v2', 'female_slim', 'anya_crew_tee_v2', 'anya_shorts_v2'],
}
fs.mkdirSync(folder, { recursive: true })
for (const [id, one] of Object.entries(looks)) {
  if (only.length && !only.includes(id)) continue
  const [name, height, root, end, iris, cloth] = corps[id]
  const gender = one.girl ? 'female' : 'male'
  const [assetId, preset, tee, shorts] = kind[gender]
  const out = JSON.parse(JSON.stringify(base))
  Object.assign(out, { characterId: 'corps-' + id, name, gender })
  // The game scales the finished body. Very tall recipes stretch the cloth.
  Object.assign(out.body, { assetId, preset, height: Math.min(height, 1.9) })
  Object.assign(out.body.morphs, one.morphs)
  const look = out.appearance
  if (one.girl) delete look.alexEyes
  look.skinTone = one.skin ?? '#F3C8A6'
  Object.assign(
    look.hairDesign,
    { tipBlend: 0.2, locks: [], baseColor: hex(root), tipColor: hex(end) },
    one.hair,
  )
  look.faceDesign = {
    ...look.faceDesign,
    irisColor: hex(iris),
    browColor: look.hairDesign.baseColor,
    marks: [],
    ...one.face,
  }
  delete look.faceDesign.earrings
  delete look.faceDesign.eyesClosed
  look.outfitDesign = { version: 1, bottom: one.bottom, shoes: one.shoes }
  if (one.top) look.outfitDesign.top = { color: hex(cloth), ...one.top }
  out.slots.upperClothing = one.top ? { ...out.slots.upperClothing, assetId: tee } : null
  out.slots.lowerClothing.assetId = shorts
  out.pose.face = {}
  fs.writeFileSync(path.join(folder, id + '.json'), JSON.stringify(out, null, 1))
}
