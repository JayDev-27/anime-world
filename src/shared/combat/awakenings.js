import { shinobiForms } from '../../world/naruto/character/awakenings.js'

// These seven techniques are projections worn by the player's own traveler.
// They deliberately have no hero model, inventory slot, or story identity.
const projections = [
  {
    id: 'eight-gates', name: 'Eight Gates', color: '#ff503a', edge: '#ffb052', seconds: 24,
    note: 'Eight pressure points ignite in sequence. Sprint into a high-impact finishing kick.',
    moves: [
      ['Gate Rush', 'kicks', 'pummel', 'kick', { dash: 1.2 }],
      ['Morning Peacock', 'primaryLotus', 'phoenix', 'phoenix'],
      ['Daytime Tiger', 'howl', 'tiger', 'fang', { color: '#91dfff' }],
      ['Evening Elephant', 'drive', 'pulse', 'pressureMark'],
      ['Night Guy', 'hiddenLotus', 'dragon', 'dragon', { hand: 'heel', damage: 2.25 }],
    ],
  },
  {
    id: 'ten-tails', name: 'Ten-Tails Jinchūriki Mode', color: '#f1eafa', edge: '#7866b7',
    note: 'A halo of dark satellites attacks from the blind side and calls down a falling sky.',
    moves: [
      ['Scepter Sweep', 'staff', 'blade', 'spear'],
      ['Limbo', 'flash', 'shadow', 'shadowHost'],
      ['Light Fang', 'fingerShot', 'fang', 'raikiri', { hand: 'eye' }],
      ['Shadow Lightning', 'spread', 'storm', 'chidori'],
      ['Planetary Devastation', 'command', 'meteors', 'meteor'],
    ],
  },
  {
    id: 'nine-tails', name: 'Nine-Tails Chakra Mode', color: '#ffe667', edge: '#fa682a',
    note: 'Blink through open spaces, then detonate a concentrated spiral.',
    moves: [
      ['Flash Strikes', 'fists', 'pulse', 'kunai'],
      ['Flying Thunder God', 'flash', 'goldStep', 'blinkIcon'],
      ['Spiraling Palm', 'spiralThrust', 'spiral', 'rasengan'],
      ['Barrier Seal', 'ritual', 'cage', 'seal', { hold: 3.2 }],
      ['Twin Sun Bomb', 'skyCast', 'twinSun', 'sunLens', { overhead: true }],
    ],
  },
  {
    id: 'eight-tails', name: 'Eight-Tails Mode', color: '#c56977', edge: '#ffe9b7',
    note: 'Eight swirling tendrils catch distant targets and throw them into the ink.',
    moves: [
      ['Tentacle Strike', 'twin', 'tentacle', 'whip'],
      ['Lariat', 'chargeShield', 'surge', 'fists'],
      ['Ink Bind', 'shadowSeal', 'ink', 'blot', { hold: 3.7 }],
      ['Eightfold Spin', 'cyclone', 'twister', 'whirlwindIcon'],
      ['Tailed Beast Bomb • Barrage', 'fanPitch', 'barrage', 'spirit'],
    ],
  },
  {
    id: 'forest-sage', name: 'Sage Mode • Deep Forest', color: '#76e498', edge: '#d5b562',
    note: 'Call up a layered canopy and force the opponent into the roots.',
    moves: [
      ['Wood Palm', 'palms', 'reach', 'palmWard'],
      ['Wood Dragon', 'corkscrew', 'dragon', 'dragon'],
      ['Gracious Deity Gates', 'encase', 'timber', 'gateBloom', { hold: 4 }],
      ['Deep Forest Emergence', 'raise', 'grove', 'roots'],
      ['True Thousand Hands', 'crossedSign', 'thousand', 'oak'],
    ],
  },
  {
    id: 'sage-change', name: 'Sage Transformation', color: '#ea9359', edge: '#544472',
    note: 'Energy vents propel one armored arm into a series of short shockwaves.',
    moves: [
      ['Carapace Claw', 'claws', 'rake', 'fang'],
      ['Piston Smash', 'smash', 'quake', 'glassfist'],
      ['Jet Dash', 'drive', 'jet', 'blinkIcon'],
      ['Burst Lance', 'rocketArm', 'drill', 'piercer'],
      ['Multiple Lotus Cannons', 'wideBeam', 'cannons', 'ki'],
    ],
  },
  {
    id: 'tenseigan', name: 'Tenseigan Chakra Mode', color: '#5ef6dd', edge: '#ffe983',
    note: 'An orbit of lunar lights forms a wind tunnel or a single long blade of light.',
    moves: [
      ['Lunar Palm', 'palms', 'surge', 'palmWard'],
      ['Rebirth Spheres', 'fingerShot', 'orbs', 'disc'],
      ['Attraction', 'pull', 'vortex', 'infiniteField', { hold: 2.4 }],
      ['Silver Wheel', 'fanPitch', 'tunnel', 'whirlwindIcon'],
      ['Golden Wheel Reincarnation', 'moonCut', 'moonfall', 'sword', { color: '#ffdc59' }],
    ],
  },
]
const travelers = projections.map(f => ({ ...f, hero: 'traveler' }))

const visitors = [
  {
    id: 'ultra-instinct', hero: 'son-goku', name: 'Ultra Instinct', color: '#ade0ff', edge: '#8785fd',
    note: 'Silver afterimages trail fast counters. Build a two-handed beam for the finish.',
    moves: [
      ['Silver Flurry', 'fists', 'pummel', 'fists', { dash: 1.15 }],
      ['Instinctive Counter', 'flash', 'shadow', 'blinkIcon'],
      ['Soaring Split', 'risingHeel', 'fans', 'kick', { hand: 'heel' }],
      ['Air Fist', 'temple', 'tiger', 'pressureMark'],
      ['Divine Kamehameha', 'wideBeam', 'divine', 'ki', { hand: 'palms' }],
    ],
  },
  {
    id: 'gear-five', hero: 'monkey-d-luffy', name: 'Gear 5 Awakening', color: '#fff2fa', edge: '#bb7dfe',
    note: 'Stretch, ricochet and catch lightning. Inflate a giant fist above the target.',
    moves: [
      ['White Star Gun', 'fists', 'rubber', 'fists', { reach: 2.85, radius: 2.24 }],
      ['Gum-Gum Lightning', 'bolt', 'catch', 'chidori', { wind: 0.53, fly: 0.31 }],
      ['Dawn Rocket', 'airStep', 'spring', 'grapple'],
      ['Gum-Gum Giant', 'hammerHeel', 'stomp', 'heel', { hand: 'heel' }],
      ['Bajrang Gun', 'skyCast', 'bajrang', 'glassfist', { overhead: true, impact: 'thunder' }],
    ],
  },
  {
    id: 'final-getsuga', hero: 'ichigo-kurosaki', name: 'Final Getsuga Tenshō', color: '#8594c5', edge: '#19142a', seconds: 20,
    note: 'Strike unarmed through a shroud of pressure and cut a black path with Mugetsu.',
    moves: [
      ['Black Edge', 'palms', 'blade', 'sword'],
      ['Moonless Arc', 'cut', 'shadowCut', 'fangMoon'],
      ['Shadow Step', 'flash', 'shadow', 'blinkIcon'],
      ['Shroud of Pressure', 'clap', 'eclipse', 'pressureMark'],
      ['Mugetsu', 'moonCut', 'mugetsu', 'eclipse', { radius: 7.65, wind: 1.15, damage: 2.5 }],
    ],
  },
]

// Combat alternate looks wired directly to each character's built-in
// Morphora-derived alternate model. No extra party slots or timer drain.
const alternateForms = [
  { hero: 'reze', id: 'reze-hybrid', name: 'Bomb Hybrid', swapAlt: true, aura: true, color: '#ff685c', edge: '#ffd28c', note: 'Deploy the torpedo-fin bomb helmet, armored gauntlets and fuse apron.' },
  { hero: 'tsunade', id: 'tsunade-seal', name: 'Strength of a Hundred', swapAlt: true, aura: true, color: '#62ffd4', edge: '#fff2b2', note: 'Release the forehead seal and fighting markings across the face.' },
  { hero: 'satoru-gojo', id: 'gojo-uncovered', name: 'Six Eyes Uncovered', swapAlt: true, aura: true, color: '#78d8ff', edge: '#e4f7ff', note: 'Lower the blindfold to unveil the Six Eyes.' },
  { hero: 'toge-inumaki', id: 'toge-speaking', name: 'Cursed Speech', swapAlt: true, aura: true, color: '#b79cff', edge: '#e8d8ff', note: 'Pull down the collar to unleash the snake-eyes seal.' },
  { hero: 'ken-kaneki', id: 'kaneki-student', name: 'Student Form', swapAlt: true, color: '#e32953', edge: '#ff96a8', note: 'Switch between Rinkaku ghoul and Anteiku student.' },
  { hero: 'sung-jinwoo', id: 'jinwoo-early', name: 'First Gate', swapAlt: true, color: '#9b78ff', edge: '#d5c6ff', note: 'Switch between Shadow Monarch and early hunter attire.' },
  { hero: 'yoruichi-shihoin', id: 'yoruichi-flash', name: 'Shunpo', swapAlt: true, aura: true, color: '#d88bff', edge: '#ffe696', note: 'Cast off the white mantle for high-speed combat.' },
  { hero: 'asta', id: 'asta-robe', name: 'Squad Robe', swapAlt: false, color: '#ff5b42', edge: '#2a2232', note: 'Switch between Demon-Slayer Sword and Black Bulls robe.' },
  { hero: 'yuno-grinberryall', id: 'yuno-robe', name: 'Golden Dawn', swapAlt: false, color: '#68f0b8', edge: '#fff3a8', note: 'Switch between four-leaf grimoire and Golden Dawn robe.' },
  { hero: 'noelle-silva', id: 'noelle-robe', name: 'Squad Robe', swapAlt: false, color: '#68c8ff', edge: '#e0f4ff', note: 'Switch between Valkyrie Dress and Black Bulls robe.' },
  { hero: 'luck-voltia', id: 'luck-robe', name: 'Squad Robe', swapAlt: false, color: '#ffd447', edge: '#7ee6ff', note: 'Switch between Lightning Armor and Black Bulls robe.' },
  { hero: 'uryu-ishida', id: 'uryu-cloak', name: 'Sternritter', swapAlt: false, color: '#80d4ff', edge: '#ffffff', note: 'Switch between Spirit Bow and Sternritter cloak.' },
  { hero: 'yasutora-sado', id: 'chad-street', name: 'Karakura', swapAlt: false, color: '#ff8c42', edge: '#ffe2bd', note: 'Switch between armored Right Arm and street look.' },
  { hero: 'choi-jong-in', id: 'choi-guild', name: 'Guild Mantle', swapAlt: false, color: '#ff6e38', edge: '#ffd280', note: 'Switch between flame mantle and Hunters Guild suit.' },
  { hero: 'roronoa-zoro', id: 'zoro-coat', name: 'Sheathed Stance', swapAlt: false, color: '#69e891', edge: '#d8ffe5', note: 'Switch between Three Swords drawn and sheathed stance.' },
]

// Original Leaf techniques stay available in every realm. Their existing
// shaders and move sets already own their animation and effects.
const classic = [
  { hero: 'sakura', id: 'hundred', name: 'Strength of a Hundred', legacy: 1, color: '#62ffd4', note: 'Release the seal for stronger strikes.' },
  { hero: 'itachi', id: 'mangekyo', name: 'Mangekyō Sharingan', legacy: 1, color: '#ff6261', note: 'Unleash the crow illusion.' },
  { hero: 'itachi', id: 'crimson-susanoo', name: 'Susanoo', legacy: 2, color: '#ff8b52', giant: true, note: 'A red guardian rises at your back.' },
]
export const awakenings = [...shinobiForms, ...travelers, ...visitors, ...classic, ...alternateForms].map(f => ({
  ...f, edge: f.edge || '#ffcfab', seconds: f.seconds ?? 30,
}))
const byHero = new Map()
for (const form of awakenings) {
  if (!byHero.has(form.hero)) byHero.set(form.hero, [])
  byHero.get(form.hero).push(form)
}
const none = []
export function formsFor(id) {
  return byHero.get(id === 'male' || id === 'female' ? 'traveler' : id) ?? none
}
export const formFor = (hero, n) => formsFor(hero)[n - 1]

// No saved form or extra slot. Each activation belongs to one living actor.
// A committed strike finishes before automatic release or a requested change.
export function awakeningClock({ timed = true } = {}) {
  let owner, form, mode = 0, until = 0, pending
  const set = (index, now) => {
    if (!Number.isInteger(index) || index < 0 || index > formsFor(owner).length) return false
    if (index === mode) return false
    mode = index
    form = formFor(owner, mode)
    until = form ? (timed ? now + form.seconds : Infinity) : 0
    return true
  }
  return {
    get owner() { return owner },
    get mode() { return mode },
    get active() { return form },
    get timed() { return timed },
    get list() { return formsFor(owner) },
    get requested() { return pending ?? mode },
    remaining(now) { return !timed || !form ? 0 : Math.max(0, until - now) },
    wear(hero) {
      if (hero === owner) return
      owner = hero
      pending = undefined
      set(0, 0)
    },
    request(index, now, held) {
      if (index > formsFor(owner).length || index < 0 || !Number.isInteger(index)) return false
      pending = held ? index : undefined
      return !held && set(index, now)
    },
    tick(now, held) {
      if (held) return false
      const index = pending ?? (timed && mode && until <= now ? 0 : mode)
      pending = undefined
      return set(index, now)
    },
  }
}
