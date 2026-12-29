import { chains, techniques } from './cast-kits.js'

// Pose keys for a +Z forward skeleton. Each line describes the wind-up and
// contact of a particular action. The generator below times the preparation,
// recoil and recovery to the actual release and flight time of that attack.
const low = [0.16, 0.13, 0.04, 0.37]
const ready = [0.62, 0.23, 0, 1.82]
const back = [-0.69, 0.48, -0.19, 0.42]
const point = [1.52, 0.03, 0, 0.06]
const high = [2.93, 0.25, 0.13, 0.3]
const open = [0.44, 1.41, -0.31, 0.12]
const guard = [0.27, 0.14, 0.48]
const step = [0.39, 0.26, 0.62]
const brace = [-0.12, 0.24, 0.21]
const bend = [0.93, 0.29, 1.51]
const body = (turn, R, L, tilt = 0.07, r = brace, l = step, lift = 0, spin = 0) =>
  ({ chest: [tilt, turn, -0.095 * turn], R, L, r, l, lift, spin })

const coil = body(-0.72, [0.1, 0.47, -0.2, 1.92], ready, 0.2, step, guard)
const punch = body(0.59, point, [0.1, 0.52, 0.2, 1.71], 0.24)
const highGuard = body(-0.52, [2.74, 0.34, -0.52, 1.1], ready, -0.18, step, brace)
const over = body(0.23, high, [2.92, 0.2, -0.12, 0.32], -0.19, guard, guard)
const hands = body(0, [0.66, -0.19, 0.68, 1.26], [0.66, -0.19, 0.68, 1.26], 0.12, step, step)
const thrust = body(0.06, [1.38, -0.21, 0, 0.18], [1.38, -0.21, 0, 0.18], 0.23)
const gather = body(-0.99, [0.01, 0.11, -0.83, 1.36], [1.08, -0.8, 0, 0.77], 0.11, step, step)
const dive = body(0.4, [1.06, 0.18, -0.4, 0.11], back, 0.85, brace, bend)
const spring = body(-0.37, back, ready, 0.55, bend, step)
const spread = body(0, open, open, -0.15, step, step)
const draw = body(-0.89, [-0.3, 0.16, -0.43, 1.65], point, 0.09)
const aim = body(0.39, point, [1.2, -0.5, 0.37, 0.35])
const slash = body(0.75, [1.14, -0.62, 0.42, 0.14], back, 0.3)
const twist = body(-1.09, ready, [1.19, 0.5, -0.31, 0.41], 0.13, step, guard)
const airborne = body(-0.51, high, open, -0.2, [1.25, 0.45, 1.73], [0.27, 0.34, 1.36], 0.81)
const reverse = (p) => ({
  ...p, R: p.L, L: p.R, r: p.l, l: p.r, spin: -p.spin,
  chest: [p.chest[0], -p.chest[1], -p.chest[2]],
})
const kick = (height, side, lift = 0, spin = 0) =>
  body(-0.55, back, ready, -0.19, [height, side, 0.13], guard, lift, spin)
const shapes = {
  jab: [coil, punch],
  hook: [reverse(coil), body(-0.8, ready, [1.37, 0.22, 0.82, 1.19], 0.29, step, brace)],
  uppercut: [spring, body(0.81, [1.94, -0.07, 0, 0.67], low, -0.25, step, brace, 0.15)],
  palm: [draw, body(0.69, point, low, 0.18)],
  backhand: [reverse(twist), reverse(slash)],
  push: [hands, thrust],
  lowKick: [coil, kick(0.93, 0.22)],
  roundhouse: [reverse(spring), reverse(kick(1.47, 0.53, 0.11))],
  highKick: [spring, kick(2.03, 0.22, 0.23)],
  diagonal: [highGuard, slash],
  reverse: [reverse(highGuard), reverse(slash)],
  sweep: [twist, body(0.87, open, back, 0.24)],
  thrust: [draw, punch],
  cleave: [over, dive],
  brace: [hands, aim],
  rake: [body(-0.8, open, ready), slash],
  flick: [body(-0.56, [1.2, 0.38, 0, 1.67], ready), punch],
  fire: [hands, aim],
  pull: [twist, body(0.68, point, open, 0.32), draw],
  wheel: [spring, kick(1.76, 0.63, 0.47, 1), airborne],
  smash: [highGuard, dive, airborne],
  clap: [spread, thrust],
  rush: [spring, body(0.42, back, [0.7, 0.31, 0, 1.69], 0.7, brace, step)],
  cyclone: [twist, body(0.64, open, open, 0.29, step, step, 0.14, 2), airborne],
  plant: [highGuard, dive],
  spread: [hands, spread],
  bat: [twist, body(0.92, [1.4, -0.47, 0, 0.16], [1.29, 0.03, 0, 0.37], 0.19)],
  clasp: [over, hands],
  invoke: [hands, over],
  drive: [coil, punch],
  cross: [spread, body(0, [1.53, -0.77, 0, 0.1], [1.28, -0.77, 0, 0.1], 0.34)],
  stare: [hands, body(0, low, low, 0.27, step, step)],
  spin: [twist, body(0.19, open, open, 0.14, guard, step, 0.06, 1)],
  vanish: [spring, slash],
  pounce: [spring, body(0, open, open, 0.78, bend, bend), airborne],
  beam: [gather, thrust],
}

function pose(p, mirror, spin = p.spin) {
  const q = mirror ? reverse(p) : p
  const [bend, turn] = q.chest
  return {
    ...q, spin: mirror ? -spin : spin,
    hips: [0, turn * 0.27, 0],
    head: [-bend * 0.76, -turn * 0.74, 0.08 * turn],
  }
}

function motion(attack, style) {
  const [start, contact, mid] = shapes[style]
  const { wind, fly, hand, slot } = attack
  const mirror = hand === 'off'
  const rise = mid && contact.spin === 0 && style !== 'pull'
  const guard = pose(start, mirror)
  const impact = pose(contact, mirror)
  const frames = [[0, guard], [wind * (mid ? 0.23 : 0.45), guard]]
  if (mid) frames.push([wind * 0.65, pose(mid, mirror, contact.spin * 0.56)])
  frames.push([wind, impact])
  if (fly) frames.push([wind + fly * 0.78, style === 'pull' ? pose(draw, mirror) : impact])
  const end = wind + fly + (slot ? 0.39 : 0.26)
  frames.push([end - 0.15, { ...impact, lift: 0, chest: [rise ? 0.22 : 0, impact.chest[1] * 0.34, 0],
    r: step, l: guard.l, R: style === 'pull' ? ready : low, L: ready }])
  frames.push([end, pose(body(0, low, low, 0, step, step), mirror, contact.spin)])
  return frames
}

// Generate a clip only when a fighter is used. The pose sampler in poses.js
// also compiles joint curves on demand so the landing screen stays light.
export const castMoves = {}
for (const a of techniques) {
  const combo = chains[a.motion]
  const keys = combo ? a.move : [a.move]
  keys.forEach((key, i) => {
    let frames
    Object.defineProperty(castMoves, key, { enumerable: true,
      get: () => (frames ??= motion(a, combo ? combo[i] : a.motion)) })
  })
}
