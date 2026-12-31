import { awakenings } from './awakenings.js'
import { disciplines } from '../cast/techniques.js'

// Timings in seconds. Reach, radius and travel are in world metres. A projectile
// has a travel time, even if it travels quickly, so targets can move or take cover.
const technique = (wind, fly, range, radius, release, hit, dash = 0, reach = 1.1) =>
  ({ wind, fly, range, radius, sound: [release, hit], dash, reach })
const motions = {
  fists: technique(0.16, 0, 2.8, 1.52, 'whoosh', 'punch', 0.62),
  palms: technique(0.17, 0, 2.9, 1.62, 'cloth', 'punch', 0.66),
  kicks: technique(0.19, 0, 3.1, 1.77, 'whoosh', 'punch', 0.77, 1.23),
  sword: technique(0.18, 0, 3.5, 1.91, 'whoosh', 'slash', 0.75, 1.35),
  twin: technique(0.16, 0, 3.26, 1.78, 'wire', 'slash', 0.84, 1.31),
  staff: technique(0.21, 0, 3.7, 2.1, 'cloth', 'slash', 0.62, 1.45),
  axe: technique(0.23, 0, 3.4, 2.15, 'whoosh', 'boom', 0.56, 1.25),
  shots: technique(0.14, 0.18, 16, 1.23, 'wire', 'punch'),
  bolts: technique(0.17, 0.25, 17, 1.44, 'chime', 'zap'),
  claws: technique(0.16, 0, 3.25, 1.86, 'cloth', 'slash', 0.91, 1.36),
  staffShots: technique(0.205, 0.205, 18, 1.35, 'chime', 'zap'),
  marksman: technique(0.21, 0.108, 22, 1.48, 'report', 'recoil'),
  paws: technique(0.185, 0, 3, 1.61, 'cloth', 'slash', 0.98),
  skyCast: technique(1.04, 0.72, 24, 6.82, 'gather', 'thunder'),
  temple: technique(0.76, 0.21, 29, 3.62, 'gather', 'zap'),
  wideBeam: technique(0.95, 0.39, 31, 6.36, 'gather', 'thunder'),
  dazzle: technique(0.37, 0, 6, 4.32, 'chime', 'zap', 0, 1.35),
  command: technique(0.74, 0.94, 19, 5.64, 'rumble', 'thunder'),
  swordDance: technique(0.97, 0, 9.7, 4.81, 'ringsteel', 'slash', 6.21, 1.35),
  chargeShield: technique(0.58, 0, 7.4, 3.33, 'whoosh', 'ringsteel', 4.37, 1.41),
  crossedSign: technique(0.82, 0.69, 19, 6.77, 'gather', 'pressure'),
  handSign: technique(0.82, 0.69, 19, 6.77, 'gather', 'pressure'),
  fingerShot: technique(0.51, 0.26, 24, 3.62, 'snap', 'boom'),
  recital: technique(0.44, 0.28, 18, 3.93, 'chime', 'pressure'),
  stagger: technique(0.48, 0, 6, 2.94, 'punch', 'zap', 3.28, 1.26),
  arrows: technique(0.23, 0.19, 23, 1.56, 'wire', 'zap'),
  longbow: technique(0.58, 0.26, 34, 3.74, 'gather', 'zap'),
  archRain: technique(0.72, 0.67, 27, 5.31, 'wire', 'thunder'),
  moonCut: technique(0.64, 0.51, 24, 4.61, 'gather', 'slash'),
  iceCrown: technique(0.92, 0.68, 23, 6.51, 'gather', 'crystal'),
  cleaverDrop: technique(0.93, 0, 8.2, 6.07, 'ringsteel', 'thunder', 4.81, 1.54),
  veil: technique(0.82, 0.43, 17, 6.45, 'cloth', 'pressure'),
  curveBall: technique(0.43, 0.55, 23, 2.95, 'blaze', 'boom'),
  fanPitch: technique(0.73, 0.73, 23, 5.15, 'blaze', 'boom'),
  chainCast: technique(0.76, 0.68, 18, 3.82, 'wire', 'ringsteel'),
  slingShots: technique(0.22, 0.17, 23, 1.46, 'wire', 'punch'),
  slingDraw: technique(0.63, 0.36, 29, 3.74, 'wire', 'poof'),
  slingArc: technique(0.71, 0.79, 24, 5.41, 'wire', 'boom'),
  airStep: technique(0.78, 0, 10, 3.62, 'jump', 'punch', 7.21, 1.47),
  hammerHeel: technique(0.91, 0, 8, 4.11, 'whoosh', 'boom', 5.37, 1.31),
  blueKick: technique(1.07, 0, 9, 5.87, 'blaze', 'thunder', 6.16, 1.44),
  crossedBloom: technique(0.58, 0.47, 18, 3.08, 'cloth', 'whoosh'),
  rocketArm: technique(0.51, 0.31, 23, 3.53, 'ringsteel', 'recoil'),
  surgePalm: technique(0.94, 0.52, 21, 6.11, 'splash', 'boom'),
  oilSeal: technique(0.73, 0.61, 22, 4.7, 'blaze', 'boom'),
  encase: technique(0.48, 0.54, 23, 2.74, 'rumble', 'pressure'),
  sandCrush: technique(0.93, 0.72, 22, 6.09, 'rumble', 'thunder'),
  tigerSeal: technique(0.57, 0.47, 21, 3.63, 'blaze', 'boom'),
  lionCombo: technique(0.93, 0, 8, 3.1, 'whoosh', 'punch', 5.15, 1.14),
  chidoriDash: technique(0.96, 0, 11, 3.81, 'birds', 'thunder', 8.42, 1.21),
  silkWard: technique(0.74, 0, 5, 3.69, 'wire', 'chime', 0, 0.08),
  sixtyFour: technique(1.45, 0, 7, 2.97, 'whoosh', 'pressure', 4.33, 1.04),
  lionPalms: technique(0.91, 0, 9, 4.11, 'gather', 'thunder', 6.77, 1.36),
  wallPalm: technique(0.79, 0.57, 22, 5.92, 'gather', 'pressure'),
  fallingHeel: technique(0.78, 0, 7, 4.31, 'whoosh', 'rumble', 3.41, 1.21),
  summonSeal: technique(0.85, 0, 8, 7.38, 'poof', 'chime', 0, 1.28),
  shadowSeal: technique(0.48, 0.54, 23, 2.74, 'cloth', 'pressure'),
  spiralThrust: technique(0.66, 0, 8, 3.31, 'gather', 'boom', 5.62, 1.37),
  bristle: technique(0.68, 0, 6, 4.95, 'wire', 'slash', 0, 0.13),
  risingHeel: technique(0.55, 0, 6.5, 2.81, 'jump', 'punch', 3.71, 1.13),
  primaryLotus: technique(1.06, 0, 8.9, 4.11, 'cloth', 'rumble', 6.2, 0.91),
  hiddenLotus: technique(1.33, 0, 12, 6.46, 'rumble', 'thunder', 9.41, 1.29),
  beam: technique(0.77, 0.34, 26, 4.2, 'gather', 'boom'),
  grapple: technique(0.61, 0, 10, 2.98, 'wire', 'slash', 7.14, 1.52),
  corkscrew: technique(0.94, 0, 11, 4.15, 'wire', 'ringsteel', 7.61, 1.64),
  transform: technique(0.6, 0.98, 21, 5.87, 'rumble', 'boom'),
  focus: technique(0.52, 0.24, 27, 2.8, 'chime', 'zap'),
  ward: technique(0.41, 0, 4, 2.91, 'chime', 'crystal', 0, 0.82),
  rest: technique(0.65, 0, 5, 4.67, 'gather', 'chime', 0, 0.3),
  raise: technique(0.81, 0.57, 21, 4.62, 'chime', 'thunder'),
  script: technique(0.54, 0.41, 16, 3.63, 'chime', 'crystal'),
  rain: technique(0.73, 0.73, 23, 5.15, 'gather', 'boom'),
  blade: technique(0.36, 0, 6, 2.62, 'whoosh', 'slash', 3.11, 1.63),
  draw: technique(0.46, 0, 9, 3, 'wire', 'slash', 6.2, 1.41),
  riposte: technique(0.43, 0, 5.2, 2.53, 'wire', 'slash', 1.77, 1.18),
  heavy: technique(0.58, 0, 5.45, 3.55, 'whoosh', 'boom', 1.75, 1.36),
  split: technique(0.86, 0, 9, 5.62, 'rumble', 'thunder', 5.04, 1.61),
  cut: technique(0.51, 0.43, 21, 3.62, 'whoosh', 'slash'),
  shoot: technique(0.245, 0.145, 25, 2.03, 'report', 'recoil'),
  snipe: technique(0.62, 0.155, 32, 2.87, 'report', 'ringsteel'),
  arrow: technique(0.5, 0.315, 27, 2.37, 'wire', 'slash'),
  pour: technique(0.46, 0.54, 19, 3.78, 'stroke', 'splash'),
  toss: technique(0.395, 0.515, 17, 3.23, 'whoosh', 'boom'),
  flash: technique(0.47, 0, 7, 3.3, 'poof', 'zap', 4.58),
  bolt: technique(0.44, 0.175, 22, 3.31, 'zap', 'thunder'),
  firestorm: technique(0.76, 0.51, 20, 5.73, 'blaze', 'boom'),
  howl: technique(0.69, 0.43, 18, 4.56, 'rumble', 'thunder'),
  unfold: technique(0.81, 0, 7, 5.45, 'rumble', 'boom', 0, 0.07),
  ritual: technique(0.84, 0.48, 14, 5.41, 'gather', 'crystal'),
  flick: technique(0.32, 0.26, 19, 2.46, 'whoosh', 'zap'),
  fire: technique(0.36, 0.24, 23, 2.35, 'blaze', 'boom'),
  pull: technique(0.4, 0.36, 15, 2.35, 'wire', 'punch'),
  wheel: technique(0.59, 0, 7, 2.95, 'whoosh', 'punch', 4.7),
  smash: technique(0.83, 0, 8, 5.76, 'rumble', 'boom', 2.1),
  clap: technique(0.46, 0, 5, 3.8, 'gather', 'boom', 0, 0.66),
  rush: technique(0.47, 0, 9, 2.62, 'whoosh', 'punch', 6),
  cyclone: technique(0.89, 0, 8.1, 5.26, 'rumble', 'boom', 3.6),
  plant: technique(0.53, 0.41, 16, 3.45, 'rumble', 'crystal'),
  palm: technique(0.41, 0.46, 17, 3.1, 'gather', 'boom'),
  spread: technique(0.79, 0, 6.1, 5.41, 'gather', 'thunder', 0, 0.38),
  bat: technique(0.45, 0, 5.6, 3.5, 'whoosh', 'boom', 1.51),
  clasp: technique(0.42, 0.68, 18, 3.82, 'chime', 'boom'),
  invoke: technique(0.93, 0.72, 22, 6.09, 'gather', 'thunder'),
  highKick: technique(0.48, 0, 5.8, 2.95, 'whoosh', 'punch', 3.23),
  drive: technique(0.5, 0.25, 14, 3.15, 'whoosh', 'boom'),
  cross: technique(0.57, 0, 6.5, 3.39, 'whoosh', 'slash', 3.94),
  stare: technique(0.69, 0.15, 17, 3.51, 'gather', 'zap'),
  spin: technique(0.57, 0, 5.9, 4.2, 'wire', 'slash', 0.85, 0.52),
  vanish: technique(0.47, 0, 10.5, 2.8, 'poof', 'slash', 7.5),
  pounce: technique(0.74, 0, 8, 3.8, 'whoosh', 'splash', 5.74),
}

// Click advances through these beats on successive presses. The last step
// uses a slightly wider accent in both the action and its effect.
export const chains = {
  slingShots: ['slingDraw', 'slingArc', 'slingDraw'],
  arrows: ['arrowFast', 'arrowWide', 'longbow'],
  fists: ['jab', 'hook', 'uppercut'],
  palms: ['palm', 'backhand', 'push'],
  kicks: ['lowKick', 'roundhouse', 'highKick'],
  sword: ['diagonal', 'reverse', 'thrust', 'cleave'],
  twin: ['reverse', 'diagonal', 'cross'],
  staff: ['sweep', 'reverse', 'thrust'],
  axe: ['diagonal', 'sweep', 'cleave'],
  shots: ['fire', 'fire', 'brace'],
  bolts: ['palm', 'backhand', 'spread'],
  claws: ['rake', 'reverse', 'cross'],
  staffShots: ['focus', 'staffLift', 'staffCast'],
  marksman: ['shoot', 'snap', 'snipe'],
  paws: ['lowKick', 'rake', 'rush'],
}

const accents = ['basic', 'first', 'second', 'third', 'final']
function compile({ id, color, attacks }) {
  return attacks.map(([name, motion, effect, symbol, note, extra], slot) => {
    const key = id + '-' + accents[slot]
    const profile = motions[motion]
    if (!profile) throw new Error('No movement profile for ' + motion)
    const chain = chains[motion]
    if (!!chain !== (slot === 0)) throw new Error('Combo must be first in ' + id)
    return {
      id: key, hero: id, slot, name, note, color, motion, effect, symbol,
      move: chain ? chain.map((_, n) => key + '-' + n) : key,
      cool: [0.05, 3.3, 5, 7.5, 12][slot],
      rest: [0.51, 0.87, 1.05, 1.12, 1.48][slot],
      ...profile, ...extra,
      sound: [extra?.cue ?? profile.sound[0], extra?.impact ?? profile.sound[1]],
    }
  })
}

export const castKits = Object.fromEntries(disciplines.map((d) => [d.id, compile(d)]))
// Forms have their own pose / effect ids but never become extra party members.
export const awakenedKits = {}
for (const form of awakenings) {
  if (!form.moves) continue
  const attacks = form.moves.map(([name, motion, effect, symbol, tuning], i) => {
    const profile = motions[motion]
    const reach = tuning?.reach ?? profile.reach
    const hold = tuning?.hold
    const range = tuning?.range ?? profile.range
    const radius = tuning?.radius ?? Math.max(i === 4 ? 5.8 : 0, profile.radius * (i ? 1.14 : 1.08))
    const speed = i === 0 ? 0.82 : i === 4 ? 1 : 0.91
    const detail = hold ? 'Bind for ' + hold + ' s' : i === 4 ? 'Ultimate' : i ? 'Special' : 'Chain'
    const note = detail + ' · ' + range.toFixed(1) + ' m range · ' + radius.toFixed(1) + ' m radius'
    return [name, motion, effect, symbol, note, {
      formId: form.id, hero: form.hero, edge: form.edge, awaken: true, reach, radius,
      wind: profile.wind * speed, damage: i === 4 ? 1.85 : 1.35, cool: [0.05, 2.2, 3.4, 5.3, 10][i],
      ...tuning,
    }]
  })
  awakenedKits[form.id] = compile({ ...form, id: 'awaken-' + form.id, attacks })
}
export const techniques = [...Object.values(castKits), ...Object.values(awakenedKits)].flat()
