import fit from './alex-fit.json' with { type: 'json' }

// Six body measures for each training fighter, for scripts/author-swordsmith-alex.mjs.
const profiles = {
  tanjiro: [0.26, 0.54, 0.49, 0.47, 0.22, 0.21],
  nezuko: [0.11, 0.08, 0.09, 0.18, 0.08, 0.23],
  zenitsu: [0.14, 0.23, 0.27, 0.24, 0.14, 0.15],
  inosuke: [0.39, 0.84, 0.77, 0.75, 0.26, 0.28],
  flame: [0.36, 0.72, 0.67, 0.66, 0.37, 0.29],
  mist: [0.09, 0.17, 0.15, 0.16, 0.09, 0.11],
  sound: [0.54, 0.92, 0.88, 0.85, 0.47, 0.42],
  butterfly: [0.12, 0.16, 0.13, 0.15, 0.08, 0.2],
  love: [0.23, 0.31, 0.25, 0.33, 0.15, 0.35],
  serpent: [0.16, 0.32, 0.28, 0.23, 0.12, 0.14],
  stone: [0.67, 0.99, 0.94, 0.92, 0.71, 0.55],
  water: [0.29, 0.57, 0.52, 0.45, 0.25, 0.21],
  wind: [0.33, 0.76, 0.71, 0.67, 0.29, 0.26],
}
export function appearance(id) {
  return Object.fromEntries(fit.channels.map((key, i) => [key, profiles[id][i]]))
}
