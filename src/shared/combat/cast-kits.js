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
    }
  })
}

export const castKits = Object.fromEntries(disciplines.map((d) => [d.id, compile(d)]))
export const techniques = Object.values(castKits).flat()
