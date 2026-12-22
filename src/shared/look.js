// Every part of a traveler that the player can design. `null` and 'original'
// keep the authored art. One schema drives the creator, saves and the rig.
const key = 'anime-world:look'
const version = 2
const swatch = (list) => list.map(([value, name]) => ({ value, name }))
const pick = (list) => list.map(([value, name]) => ({ value, name }))

const hairColors = swatch([
  [null, 'Original violet'],
  ['#23202b', 'Ink'],
  ['#4a2f27', 'Espresso'],
  ['#7a4a2c', 'Chestnut'],
  ['#c98a3c', 'Honey'],
  ['#ecdcb2', 'Pale gold'],
  ['#b8433b', 'Ember'],
  ['#e07a52', 'Coral'],
  ['#e79ab4', 'Blossom'],
  ['#7650a8', 'Violet'],
  ['#3f62ad', 'Cobalt'],
  ['#2f8f92', 'Lagoon'],
  ['#5f9360', 'Fern'],
  ['#8c93a3', 'Ash'],
  ['#dfe3ec', 'Silver'],
])
const irisColors = swatch([
  [null, 'Original amber'],
  ['#6b4428', 'Hazel'],
  ['#3a7bd0', 'Sky'],
  ['#27459c', 'Deep blue'],
  ['#2f9b72', 'Emerald'],
  ['#7fae3e', 'Lime'],
  ['#8a55c7', 'Amethyst'],
  ['#d04a4a', 'Garnet'],
  ['#e278a4', 'Rose'],
  ['#37aeb8', 'Aqua'],
  ['#8790a5', 'Steel'],
  ['#d9a02e', 'Gold'],
])
const cloth = [
  ['#1f2026', 'Black'],
  ['#e8dfcd', 'Cream'],
  ['#8d8f99', 'Ash'],
  ['#a93f45', 'Crimson'],
  ['#d9743b', 'Tangerine'],
  ['#d49a3f', 'Marigold'],
  ['#6e8a55', 'Moss'],
  ['#2d6f73', 'Teal'],
  ['#5d9cc4', 'Sky'],
  ['#3f568f', 'Indigo'],
  ['#7b5a8c', 'Plum'],
  ['#d58aa0', 'Rose'],
  ['#6d4634', 'Umber'],
]
const dye = (original) => swatch([[null, original], ...cloth])

export const choices = {
  skin: {
    label: 'Skin tone',
    colors: swatch([
      [null, 'Original'],
      ['#ffe6d6', 'Porcelain'],
      ['#fbd9bd', 'Ivory'],
      ['#f0c19c', 'Peach'],
      ['#dfa87c', 'Honey'],
      ['#c68a5e', 'Amber'],
      ['#a66b45', 'Bronze'],
      ['#84513a', 'Umber'],
      ['#603a2c', 'Cocoa'],
      ['#4f3226', 'Espresso'],
    ]),
  },
  eyes: {
    label: 'Eye shape',
    options: pick([
      ['original', 'Original'],
      ['bright', 'Bright'],
      ['cool', 'Cool'],
      ['round', 'Round'],
      ['almond', 'Almond'],
      ['sharp', 'Sharp'],
      ['gentle', 'Gentle'],
      ['sleepy', 'Sleepy'],
      ['fierce', 'Fierce'],
      ['smiling', 'Smiling'],
    ]),
  },
  iris: { label: 'Left iris', colors: irisColors },
  irisRight: {
    label: 'Right iris',
    colors: [{ value: null, name: 'Match left' }, ...irisColors.slice(1)],
  },
  pupil: {
    label: 'Pupil',
    options: pick([
      ['oval', 'Oval'],
      ['dot', 'Small'],
      ['slit', 'Slit'],
      ['ring', 'Ring'],
      ['star', 'Star'],
      ['none', 'Clear'],
    ]),
  },
  brows: {
    label: 'Brows',
    options: pick([
      ['original', 'Original'],
      ['arched', 'Arched'],
      ['straight', 'Straight'],
      ['bold', 'Bold'],
      ['angled', 'Angled'],
      ['soft', 'Soft'],
      ['short', 'Short'],
    ]),
  },
  nose: {
    label: 'Nose',
    options: pick([
      ['original', 'Original'],
      ['line', 'Line'],
      ['shadow', 'Shadow'],
      ['button', 'Button'],
      ['bare', 'Bare'],
    ]),
  },
  mouth: {
    label: 'Mouth',
    options: pick([
      ['original', 'Original'],
      ['smile', 'Smile'],
      ['calm', 'Calm'],
      ['smirk', 'Smirk'],
      ['grin', 'Grin'],
      ['fang', 'Fang'],
      ['curl', 'Curled'],
      ['open', 'Open'],
      ['pout', 'Pout'],
    ]),
  },
  lips: {
    label: 'Lip colour',
    colors: swatch([
      [null, 'Natural'],
      ['#d9747a', 'Rose'],
      ['#b63a4c', 'Berry'],
      ['#e08a62', 'Coral'],
      ['#7d3350', 'Wine'],
      ['#44304f', 'Dusk'],
    ]),
  },
  mark: {
    label: 'Markings',
    options: pick([
      ['none', 'None'],
      ['freckles', 'Freckles'],
      ['mole', 'Beauty mark'],
      ['scar', 'Cheek scar'],
      ['eyescar', 'Eye scar'],
      ['stripes', 'War paint'],
      ['tears', 'Tear lines'],
      ['star', 'Star'],
      ['bandage', 'Bandage'],
      ['brow', 'Forehead mark'],
    ]),
  },
  markColor: {
    label: 'Marking colour',
    colors: swatch([
      [null, 'Natural'],
      ['#a93f45', 'Crimson'],
      ['#27458f', 'Indigo'],
      ['#23202b', 'Ink'],
      ['#2d8a80', 'Jade'],
      ['#e2a83c', 'Gold'],
      ['#f4efe4', 'White'],
      ['#7d4fa5', 'Violet'],
    ]),
  },
  style: {
    label: 'Hairstyle',
    options: pick([
      ['original', 'Original'],
      ['crop', 'Crop'],
      ['spikes', 'Spikes'],
      ['windswept', 'Windswept'],
      ['crest', 'Crest'],
      ['curls', 'Curls'],
      ['bob', 'Bob'],
      ['layers', 'Layers'],
      ['long', 'Long'],
      ['ponytail', 'Ponytail'],
      ['twintails', 'Twin tails'],
      ['bun', 'Top knot'],
      ['braids', 'Braids'],
      ['shaved', 'Buzz cut'],
    ]),
  },
  fringe: {
    label: 'Fringe',
    options: pick([
      ['natural', 'Natural'],
      ['parted', 'Parted'],
      ['swept', 'Side swept'],
      ['blunt', 'Blunt'],
      ['long', 'Between eyes'],
      ['none', 'Swept back'],
    ]),
  },
  hair: { label: 'Hair colour', colors: hairColors },
  tips: {
    label: 'Tips',
    colors: [{ value: null, name: 'Same as hair' }, ...hairColors.slice(1)],
  },
  browColor: {
    label: 'Brow colour',
    colors: [{ value: null, name: 'Original' }, ...hairColors.slice(1)],
  },
  topStyle: {
    label: 'Hoodie design',
    options: pick([
      ['plain', 'Plain'],
      ['sleeves', 'Sleeves'],
      ['band', 'Chest band'],
      ['split', 'Split'],
      ['hem', 'Dipped hem'],
      ['stripes', 'Stripes'],
    ]),
  },
  top: { label: 'Hoodie', colors: dye('Original black') },
  accent: {
    label: 'Accent',
    colors: swatch([[null, 'Cream'], ...cloth.filter(([, name]) => name !== 'Cream')]),
  },
  bottomStyle: {
    label: 'Bottoms design',
    options: pick([
      ['plain', 'Plain'],
      ['side', 'Side stripe'],
      ['cuff', 'Cuffs'],
      ['split', 'Split'],
    ]),
  },
  bottom: { label: 'Bottoms', colors: dye('Original charcoal') },
  shoes: { label: 'Shoes', colors: dye('Original navy') },
  extra: {
    label: 'Accessory',
    options: pick([
      ['none', 'None'],
      ['round', 'Round glasses'],
      ['square', 'Square glasses'],
      ['headband', 'Headband'],
      ['earrings', 'Earrings'],
      ['flower', 'Flower clip'],
      ['patch', 'Eye patch'],
      ['ears', 'Cat ears'],
      ['halo', 'Star halo'],
    ]),
  },
  extraColor: {
    label: 'Accessory colour',
    colors: swatch([
      ['#d9a441', 'Gold'],
      ['#d5dbe5', 'Silver'],
      ['#23202b', 'Ink'],
      ['#a93f45', 'Crimson'],
      ['#2d6f73', 'Teal'],
      ['#3f568f', 'Indigo'],
      ['#e59ab3', 'Rose'],
      ['#f1ebdd', 'White'],
    ]),
  },
}

// Sliders run from -1 to 1 around the authored shape unless they add a feature.
const slider = (label, low, high, min = -1) => ({ label, low, high, min })
export const sliders = {
  faceWidth: slider('Face width', 'Narrow', 'Wide'),
  jaw: slider('Jaw', 'Pointed', 'Square'),
  chin: slider('Chin', 'Short', 'Long'),
  cheeks: slider('Cheeks', 'Lean', 'Full'),
  ears: slider('Ear point', 'Round', 'Pointed', 0),
  eyeSize: slider('Eye size', 'Small', 'Large'),
  eyeWidth: slider('Eye width', 'Narrow', 'Wide'),
  eyeSpace: slider('Eye spacing', 'Close', 'Apart'),
  eyeHeight: slider('Eye height', 'Low', 'High'),
  eyeTilt: slider('Eye tilt', 'Down', 'Up'),
  irisSize: slider('Iris size', 'Small', 'Large'),
  browHeight: slider('Brow height', 'Low', 'High'),
  browTilt: slider('Brow tilt', 'Worried', 'Stern'),
  browWeight: slider('Brow weight', 'Thin', 'Thick'),
  noseSize: slider('Nose bridge', 'Flat', 'Strong'),
  noseHeight: slider('Nose height', 'Low', 'High'),
  mouthWidth: slider('Mouth width', 'Small', 'Wide'),
  mouthHeight: slider('Mouth height', 'Low', 'High'),
  blush: slider('Blush', 'None', 'Rosy', 0),
  hairLength: slider('Length', 'Short', 'Long'),
  hairVolume: slider('Volume', 'Sleek', 'Full'),
  bodyMass: slider('Build', 'Slim', 'Heavy'),
  muscularity: slider('Muscle', 'Soft', 'Defined'),
  shoulderWidth: slider('Shoulders', 'Narrow', 'Broad'),
  chestWidth: slider('Chest', 'Narrow', 'Broad'),
  waistWidth: slider('Waist', 'Narrow', 'Wide'),
  hipWidth: slider('Hips', 'Narrow', 'Wide'),
  neckThickness: slider('Neck', 'Slender', 'Thick'),
}
export const bodySliders = [
  'bodyMass',
  'muscularity',
  'shoulderWidth',
  'chestWidth',
  'waistWidth',
  'hipWidth',
  'neckThickness',
]

export const listOf = (name) => choices[name].colors ?? choices[name].options
export const original = Object.freeze({
  ...Object.fromEntries(Object.keys(choices).map((name) => [name, listOf(name)[0].value])),
  ...Object.fromEntries(Object.keys(sliders).map((name) => [name, 0])),
})
const hex = /^#[0-9a-f]{6}$/i

// Accept listed shapes, real colours and finite sliders only. An older or
// damaged save falls back one field at a time and can never break the rig.
export function cleanLook(value) {
  const look = { ...original }
  if (!value || typeof value !== 'object') return look
  for (const name of Object.keys(choices)) {
    const v = value[name]
    if (choices[name].colors ? hex.test(v ?? '') : listOf(name).some((o) => o.value === v))
      look[name] = v
  }
  for (const [name, { min }] of Object.entries(sliders)) {
    const v = value[name]
    if (typeof v === 'number' && Number.isFinite(v)) look[name] = Math.max(min, Math.min(1, v))
  }
  return look
}

export function randomLook(random = Math.random) {
  const look = {}
  for (const name of Object.keys(choices)) {
    const list = listOf(name)
    look[name] = list[Math.floor(random() * list.length)].value
  }
  // Keep surprises wearable: rarer marks and accessories, matching eyes and
  // brows, and gentle proportions instead of every slider at its limit.
  if (random() < 0.85) look.irisRight = null
  if (random() < 0.6) look.mark = 'none'
  if (random() < 0.55) look.extra = 'none'
  if (random() < 0.7) look.tips = null
  if (random() < 0.7) look.lips = null
  look.browColor = look.hair
  for (const [name, { min }] of Object.entries(sliders)) {
    const v = random() + random() - 1
    look[name] = min < 0 ? v * 0.75 : random() < 0.5 ? 0 : random() * 0.7
  }
  if (random() < 0.85) look.ears = 0
  return cleanLook(look)
}

let looks
const listeners = new Set()
const slotOf = (slot) => (slot === 'female' ? 'female' : 'male')
function load() {
  if (looks) return looks
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(key))
  } catch {
    /* Private tab, no storage or a damaged entry */
  }
  looks = { male: cleanLook(saved?.male), female: cleanLook(saved?.female) }
  return looks
}
export const readLook = (slot) => ({ ...load()[slotOf(slot)] })

// Show a change on every worn copy. `keep` writes it to this browser.
export function setLook(slot, change, keep = true) {
  const id = slotOf(slot)
  load()[id] = cleanLook({ ...load()[id], ...change })
  if (keep)
    try {
      localStorage.setItem(key, JSON.stringify({ version, ...looks }))
    } catch {
      /* The look lasts for this visit */
    }
  for (const listen of [...listeners]) listen(id, readLook(id))
}
export function onLook(listen) {
  listeners.add(listen)
  return () => listeners.delete(listen)
}
