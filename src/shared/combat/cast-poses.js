import { chains, techniques } from './cast-kits.js'
import { captainMotion } from '../../world/one-piece/character/captain-poses.js'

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

const nock = body(-0.49, [0.83, 0.12, -1.03, 1.12], [1.2, 0.48, 0.09, 0.32], 0.07)
const fireArrow = body(-0.87, [0.64, 1.19, -1.23, 1.71], [1.55, 0.98, 0.15, 0.11], -0.01, guard, step)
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
// Solved against each build's actual index fingertip. The Sannin has
// considerably broader shoulders than the younger Uchiha.
const joined = (hand, tilt, stance = step) => body(0, hand, hand, tilt, stance, stance)
const seal = [0.38, -0.348, -0.377, 2.161]
const readySeal = body(0, [0.36, 0.51, 0.1, 1.04], [0.36, 0.51, 0.1, 1.04], 0.17)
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
  skyCast: [over, body(0, [1.23, 0.31, 0, 0.18], [1.23, 0.31, 0, 0.18], 0.49, step, step),
    body(0, [2.75, 0.55, 0, 0.18], [2.75, 0.55, 0, 0.18], -0.24, guard, guard, 0.25)],
  temple: [body(-0.43, [1.02, -0.42, 0.29, 2.23], low, 0.22, step, guard),
    body(0.41, point, back, 0.31)],
  wideBeam: [spread, thrust, body(-0.01, [1.29, 0.66, 0.13, 0.11], [1.29, 0.66, 0.13, 0.11], -0.17, guard, guard)],
  dazzle: [hands, body(0, [0.52, 0.44, -0.62, 2.49], [0.52, 0.44, -0.62, 2.49], -0.11, guard, guard)],
  command: [body(0.12, [0.25, 0.27, -0.33, 1.09], low, 0.28, step, guard),
    body(0.33, [1.41, -0.08, 0.06, 0.11], low, 0.13, guard, step),
    body(0, [0.61, 0.17, 0.12, 0.57], low, -0.06, guard, guard)],
  swordDance: [body(-0.73, high, open, 0.18, step, bend),
    body(0.92, [1.17, -0.36, -0.41, 0.19], open, 0.13, guard, step, 0.08, 1),
    body(-0.63, open, [0.18, 1.12, 0, 1.21], -0.19, [1.17, 0.23, 2.1], brace, 0.69)],
  chargeShield: [body(-0.19, back, [0.21, 0.13, 0, 1.89], 0.34, bend, brace),
    body(-0.77, back, [0.93, 0.21, 0.7, 1.48], 0.47, step, guard)],
  crossedSign: [hands, body(0, [1.12, -0.082, -0.132, 2.02], low, 0.01, guard, guard),
    body(0.13, [0.82, -0.31, -0.18, 2.06], [0.39, 0.28, 0.4, 1.22], 0.06, step, guard)],
  handSign: [hands, body(-0.12, [1.02, -0.49, 0.53, 2.14], low, 0.01, guard, guard),
    body(0, [0.66, -0.18, 1.02, 1.66], [0.66, -0.18, 1.02, 1.66], 0.11, step, step)],
  fingerShot: [body(-0.53, [0.71, 0.12, 0.53, 2.06], low), body(0.34, point, low, -0.05)],
  recital: [body(-0.21, [0.39, -0.19, 0.11, 2.37], low, 0.27, step, step),
    body(0.02, [0.51, 0.58, 0.14, 1.19], back, 0.04, guard, brace)],
  stagger: [coil, punch, body(-0.83, [0.67, 0.54, 0.41, 1.44], point, 0.26, bend, step)],
  longbow: [nock, fireArrow],
  archRain: [nock, body(-0.83, [0.76, 0.99, -1.27, 1.98], [2.21, 1.03, 0, 0.08], -0.23, brace, guard)],
  arrowFast: [nock, body(-0.72, [0.64, 1.16, -1.29, 1.71], [1.44, 0.82, 0.28, 0.17], 0.04)],
  arrowWide: [draw, body(-0.83, [0.7, 1.1, -1.22, 1.81], [1.55, 0.82, 0.1, 0.19], 0.1)],
  moonCut: [body(-1.01, [1.07, 1.04, -1.46, 1.29], ready, 0.09, brace, bend),
    body(0.7, [1.28, -0.35, -0.16, 0.31], back, 0.31, bend, step), over],
  iceCrown: [body(0.33, point, high, -0.11), body(-0.44, high, open, -0.15, guard, guard), hands],
  cleaverDrop: [spring, body(0.12, [0.94, -0.17, 0.07, 0.15], ready, 0.51, bend, brace),
    body(-0.62, high, [2.71, -0.42, 0.17, 0.71], -0.19, step, step, 1.21)],
  veil: [body(0, open, open, -0.09), body(0.39, back, back, 0.13, guard, guard),
    body(0, [1.26, -0.47, -0.19, 0.39], [1.26, -0.47, -0.19, 0.39], 0.07)],
  curveBall: [body(-1.04, [-0.37, 1.03, -0.32, 0.47], point, 0.11, guard, bend),
    body(0.82, [1.41, 0.43, 0.08, 0.18], back, 0.39, brace, step),
    body(-0.49, [2.65, 0.85, -0.07, 0.87], ready, -0.23, guard, guard)],
  fanPitch: [body(-0.78, [0.14, 0.64, 0.27, 1.53], point, 0.11, guard, bend),
    body(0.69, [2.27, 0.67, -0.18, 0.11], open, 0.17, step, brace),
    body(-0.26, [2.48, 0.93, -0.1, 0.78], ready, -0.32, step, step)],
  chainCast: [body(-0.77, [-0.39, 0.41, 0.13, 0.91], point, 0.31, guard, step),
    body(-0.29, [1.34, 0.81, -0.03, 0.12], [0.83, 0.18, -1, 1.17], 0.21, guard, brace),
    body(-1.21, [1.59, 1.56, 0.13, 1.41], point, -0.08, guard, step)],
  slingDraw: [reverse(nock), reverse(fireArrow), reverse(body(-0.96, [0.68, 0.86, -1, 1.4],
    [1.49, 1.11, 0.15, 0.11], 0.03, guard, step))],
  slingArc: [reverse(nock), body(0.62, [1.71, 0.72, 0, 0.16], open, -0.36, step, brace),
    reverse(fireArrow)],
  airStep: [spring, kick(1.37, 0.44, 0.59), reverse(kick(1.68, 0.41, 1.03, 0))],
  hammerHeel: [spring, kick(0.94, 0.11), airborne],
  blueKick: [twist, kick(1.77, 0.32, 0.42, 1), reverse(kick(1.34, 0.65, 0.89))],
  crossedBloom: [body(-0.27, [0.98, -0.56, 0.61, 1.07], [0.79, -0.48, -0.55, 1.13]),
    body(0.06, [1.38, 0.96, 0, 0.47], [1.38, 0.96, 0, 0.47], -0.17, guard, guard),
    body(0, [1.26, -0.57, 1.04, 1.02], [1.08, -0.49, -1.08, 1.26], -0.19)],
  rocketArm: [body(-0.84, back, ready, 0.13, guard, bend),
    body(0.29, [1.56, 0.32, 0, 0.06], [0.41, 0.54, 0.19, 1.04], 0.23)],
  surgePalm: [body(-0.82, ready, [1.3, 0.28, 0, 0.08], 0.16, bend, guard),
    body(0.43, [1.36, -0.14, 0.15, 0.19], [1.24, -0.09, 0, 0.41], 0.32, step, bend),
    body(-0.28, [0.54, 1.08, 0.72, 1.64], [0.86, 1.08, -0.71, 1.22], -0.16, bend, guard)],
  tigerSeal: [hands, joined([0.525, -0.393, -0.446, 2.262], -0.11), joined(seal, 0.13)],
  oilSeal: [hands, joined([0.663, -0.63, -0.521, 2.217], -0.11),
    joined([0.58, -0.55, -0.45, 2.21], 0.13, guard)],
  lionCombo: [spring, kick(0.88, 0.16, 0.09, 1), reverse(kick(2.05, 0.34, 1.01))],
  chidoriDash: [body(-0.71, [0.36, 0.56, 0.15, 0.21], [0.49, -0.6, 0, 1.11], 0.62, bend, bend),
    body(0.59, point, back, 0.39, brace, step),
    body(-0.53, [-0.58, 0.73, -0.25, 0.16], [0.57, 0.21, 0, 1.13], 0.63, bend, guard)],
  silkWard: [hands, body(0.62, open, high, 0.11, guard, step, 0.08, 1),
    body(-0.7, high, open, -0.19, step, guard, 0.18)],
  lionPalms: [body(-0.33, ready, ready, 0.19, step, guard),
    body(0.05, [1.44, 0.08, 0, 0.11], [1.44, 0.08, 0, 0.11], 0.24, brace, step),
    body(-0.64, [0.02, 0.67, -0.33, 1.32], [1.39, -0.15, 0.1, 0.41], 0.34, step, guard)],
  wallPalm: [body(-0.43, low, point, 0.07, bend, guard), thrust, spread],
  fallingHeel: [spring, kick(0.43, 0.21), kick(2.63, 0.33, 0.36)],
  summonSeal: [hands, body(0.41, [0.27, 0.14, -0.12, 0.13], back, 0.99, bend, bend), highGuard],
  shadowSeal: [readySeal, joined([0.536, -0.4, -0.37, 2.178], 0.22)],
  encase: [body(-0.48, open, ready, 0.07, step, guard), body(0.43, [1.17, 0.07, -0.11, 0.24], low)],
  sandCrush: [body(-0.19, point, ready, 0.12), body(0.51, [0.66, 0.35, -0.86, 1.13], low, 0.29),
    body(0.06, [2.38, 0.73, -0.29, 0.14], open, -0.21, guard, step)],
  spiralThrust: [body(-0.65, [0.21, 0.55, 0, 1.19], ready, 0.18, step, guard), punch, draw],
  bristle: [spread, joined([0.671, -0.583, -0.431, 2.125], 0.34, bend)],
  risingHeel: [coil, kick(2.39, 0.19, 0.42), body(-0.43, low, back, 0.4, bend, guard)],
  beam: [gather, thrust],
  grapple: [body(-0.27, point, ready, 0.43, bend, step),
    body(0.75, [1.34, -0.36, 0.93, 0.23], back, 0.32, brace, step, 0.25), airborne],
  corkscrew: [spring, body(0.72, open, [1.1, -0.72, -0.4, 0.17], 0.22, brace, step, 0.29, 2),
    body(-0.16, open, open, 0.62, [1.16, 0.08, 1.77], bend, 1.37)],
  transform: [body(0.37, [0.39, -0.31, 0.64, 2.61], low, 0.35, step, bend),
    body(0, back, back, -0.22, step, step)],
  focus: [body(-0.37, [0.13, 0.27, -0.19, 1.21], low),
    body(0.24, [1.17, 0.11, 0.13, 0.42], [0.16, 0.62, 0.31, 0.37])],
  staffLift: [twist, body(0.44, [0.81, -0.21, 0.1, 0.9], low, 0.14)],
  staffCast: [body(-0.74, [1.65, 0.35, 0.46, 1.35], ready, -0.22),
    body(0.57, [1.41, 0.17, 0, 0.29], back, 0.17)],
  ward: [body(-0.32, ready, [0.94, -0.43, 0.45, 1.23], 0.13),
    body(-0.47, [0.25, 0.44, 0.12, 1.11], point, 0.06, step, brace)],
  rest: [body(0, [0.11, -0.31, 0.76, 2.27], [0.11, -0.31, 0.76, 2.27], 0.27, step, step),
    body(0, [0.81, 0.8, 0, 0.11], [0.81, 0.8, 0, 0.11], -0.09, guard, guard)],
  raise: [body(-0.59, ready, open, 0.23), body(0.19, high, low, -0.22, guard, brace)],
  script: [body(-0.57, open, low), body(0.38, [1.42, 0.08, 0.16, 0.29], ready, 0.07), highGuard],
  rain: [spread, thrust, over],
  blade: [body(-1.08, [1.32, 1.06, -1.4, 1.23], low), slash],
  draw: [body(-1.05, [0.36, -0.27, 1.14, 0.87], back, 0.41, step, bend),
    body(0.99, [0.9, 1.39, -0.67, 0.09], back, 0.37, brace, step)],
  riposte: [body(-0.07, [0.85, -0.52, 0, 1.36], ready, 0.18, step, step), punch],
  heavy: [over, body(0.43, [1.26, -0.23, -0.38, 0.15], [0.98, -0.14, 0.47, 0.34], 0.69, brace, bend)],
  split: [spring, dive, body(-0.35, high, high, -0.21, bend, step, 1.28)],
  cut: [twist, slash, body(-0.85, high, back, 0.07, brace, step)],
  shoot: [draw, aim],
  snap: [coil, body(0.21, [1.6, -0.13, -0.12, 0.12], ready, 0.17)],
  snipe: [body(-0.17, [0.94, 0.44, 0.15, 1.61], ready, 0.17, bend, step),
    body(0.18, [1.42, -0.11, 0, 0.29], [1.26, -0.44, 0, 0.44], 0.25, bend, step)],
  arrow: [hands, body(-1.13, [0.54, 1.52, 0.11, 1.97], [1.5, 0.93, 0.26, 0.08], -0.06, guard, step)],
  pour: [twist, body(0.84, [1.16, 0.39, -0.19, 0.24], open, 0.12, step, step)],
  toss: [highGuard, body(0.69, point, back, 0.49)],
  flash: [spring, body(0.48, point, back, 0.51, guard, step)],
  bolt: [body(-0.55, high, point, -0.21), aim],
  firestorm: [gather, body(0.28, point, [1.46, -0.25, -0.15, 0.37], 0.25), spread],
  howl: [body(0, ready, ready, -0.18, step, step), body(0, back, back, 0.51, bend, step)],
  unfold: [body(0, ready, ready, 0.31, step, step), body(0, open, open, -0.22, guard, guard, 0.13), hands],
  ritual: [body(0, [0.72, -0.24, 0.68, 1.45], [0.92, -0.16, -0.44, 1.73], 0.19),
    body(-0.36, [1.41, -0.29, 0.12, 0.83], point, -0.047, step, guard)],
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
  if (style === 'sixtyFour') {
    // Two, four, eight, sixteen, thirty-two and sixty-four. Lead each
    // set with a different palm. The point field takes over at high speed.
    const frames = [[0, pose(spread, false)], [attack.wind * 0.12, pose(draw, false)]]
    for (let i = 0; i < 12; i++) {
      const reach = [1.32 + Math.sin(i * 1.83) * 0.27, -0.11, -0.09, 0.16]
      const palm = pose(body(0.34, reach, ready, 0.17, guard, step), i % 2 === 1)
      frames.push([attack.wind * (0.2 + i * 0.067), palm])
    }
    frames.push([attack.wind, pose(thrust, false)], [attack.wind + 0.1, pose(thrust, false)],
      [attack.wind + 0.38, pose(hands, false)])
    return frames
  }
  if (style === 'hiddenLotus') {
    const t = attack.wind
    return [
      [0, pose(spring, false)], [0.22 * t, pose(body(0, back, back, -0.2, step, step), false)],
      [0.41 * t, pose(kick(2.01, 0.13, 0.41), false)],
      [0.55 * t, pose(body(0.31, point, ready, 0.18, step, bend, 0.88), true)],
      [0.7 * t, pose(kick(1.51, 0.59, 1.4, 0.61), false)],
      [0.83 * t, pose(body(-0.47, high, ready, 0.28, bend, step, 1.23, 1), false)],
      [t, pose({ ...dive, spin: 1 }, false)],
      [t + 0.39, pose({ ...hands, spin: 1 }, false)],
    ]
  }
  if (attack.roll || style === 'primaryLotus') {
    const tuck = [1.91, 0.31, 2.16], paws = [1.22, 0.17, 0.11, 1.72]
    const folded = pose(body(0, paws, paws, 0.43, tuck, tuck, 1.06), false)
    delete folded.hips
    const land = pose(body(0.23, point, ready, 0.32, brace, bend), false)
    // One continuous rotation track avoids easing to a halt upside down.
    return [[0, pose(spring, false)], [attack.wind * 0.13, pose(spring, false)],
      [attack.wind * 0.38, folded],
      [attack.wind * 0.71, folded],
      [attack.wind, { ...land, hips: [Math.PI * 2, 0, 0] }],
      [attack.wind + 0.33, { ...pose(body(0, low, low, 0, step, step), false), hips: [Math.PI * 2, 0, 0] }]]
  }
  const [start, contact, mid] = shapes[style]
  const { wind, fly, hand, slot } = attack
  const mirror = hand === 'off' && !attack.bow
  const rise = mid && contact.spin === 0 && style !== 'pull'
  const initial = pose(start, mirror)
  const impact = pose(contact, mirror)
  const frames = [[0, initial], [wind * (mid ? 0.23 : 0.45), initial]]
  if (mid) frames.push([wind * 0.65, pose(mid, mirror, contact.spin * 0.56)])
  frames.push([wind, impact])
  if (fly) frames.push([wind + fly * 0.78, style === 'pull' ? pose(draw, mirror) : impact])
  const end = wind + fly + (slot ? 0.39 : 0.26)
  frames.push([end - 0.15, { ...impact, lift: 0, chest: [rise ? 0.22 : 0, impact.chest[1] * 0.34, 0],
    r: step, l: initial.l, R: style === 'pull' ? ready : low, L: ready }])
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
      get: () => (frames ??= !a.formId && a.hero === 'monkey-d-luffy'
        ? captainMotion(a, i)
        : motion(a, combo ? combo[i] : a.motion)) })
  })
}
