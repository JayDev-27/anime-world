import { stretch } from '../../world/one-piece/character/captain-effects.js'
import { bind, fall, field, pressure, rail, ridge, veil } from './cast-elements.js'
import { common, crescent, lightning, sphere, spray, whirl } from './cast-common.js'
import { charge, converge, saucer, stream, trace } from './cast-flight.js'
import { arcs, aura, beam, dash, effectHand, flame, pillar, seal, shock, sparks, strike, whirlwind } from './cast-strokes.js'
import { boom, trail } from './strokes.js'

// Reuse the live stage pool. Hand-bound charges follow the rig until release,
// then travel to the same floor and hit time that resolve the attack.
const ash = '#201932'
const white = '#fff9ef'
function blast(s, tone = s.color, edge = s.attack.edge) {
  boom(s, s.to, s.radius, { tone, edge, flash: 0.46, dirt: 0.27, dome: 0.24 })
}
function spiral(s, hand = effectHand(s), size = 0.53) {
  charge(s, { hand, size, spin: 21, edge: s.attack.edge })
  arcs(s, hand, s.color, size, 0, s.wind)
}
function plane(s, tone, width, tilt) {
  crescent(s, tone, tilt, width)
  crescent(s, s.attack.edge, tilt + 0.03, width * 0.91, 0.036)
}
function crash(s, height, count, width, tone = s.color) {
  ridge(s, { height, count, width, tone, radial: true })
  shock(s, tone, s.radius * 0.79, 0.37)
}
function sweep(s, reach = 1.24) {
  strike(s, { reach, edge: s.attack.edge })
  aura(s, effectHand(s), 0.25, s.color, 0, s.hit + 0.14)
}
function rift(s) {
  whirl(s, s.attack.edge, 0.17)
  sphere(s, { radius: Math.min(2.5, s.radius * 0.48), edge: ash, high: 1.1 })
}
function ribbon(s, tone, roll, spread, size) {
  stream(s, { tone, roll, spread, size, spin: 13, sway: 0.81, edge: s.attack.edge })
}
function rain(s, count, size, radius, tone = s.color) {
  converge(s, { count, size, radius, lift: 3.28, orbit: 0.54, edge: s.attack.edge, tone })
  sparks(s, tone, 'burst', s.radius)
}
function flare(s) {
  pillar(s, { height: 7.7, width: 0.25 * s.radius, from: s.hit - 0.095 })
  blast(s)
}
function apparition(s, dark) {
  veil(s, dark)
  for (let n = 0; n < 3; n++) {
    const t = n * s.wind / 4
    trace(s, [1.62 - n * 1.33, 0.7 + n * 0.5, -2.1], [0, 1, 0], {
      from: t, until: s.hit + 0.28, tone: dark, width: 0.069, speed: 0.16,
    })
  }
}
export const awakenedEffects = {
  pulse(s) { sweep(s); pressure(s, s.color, 1, 2 + s.step) },
  reach(s) { bind(s, { width: 0.16, count: 1, wave: 0.09, flat: 0.95 }); sweep(s, 1.6) },
  pummel(s) { sweep(s); dash(s, s.attack.edge, 0.83 + s.step * 0.22, 2) },
  rake(s) { sweep(s); for (let i = -1; i <= 1; i++) crescent(s, s.color, i * 0.19 - 0.51, 0.51, i * 0.019) },
  blade(s) { sweep(s, 1.78); crescent(s, s.color, (s.step % 2 ? -1 : 1) * 0.55, 0.86) },
  surge(s) { sweep(s, 1.38); arcs(s, effectHand(s), s.attack.edge, 0.72); trail(s, s.color) },
  tentacle(s) { bind(s, { width: 0.12, sweep: 1.33, count: 2, edge: s.attack.edge }); sweep(s) },
  twins(s) { spiral(s, 'hand'); spiral(s, 'off'); blast(s) },
  spiral(s) { spiral(s, effectHand(s), 0.74); whirl(s); blast(s) },
  fans(s) { dash(s); crescent(s, s.color, -0.65); crescent(s, s.color, 0.65); shock(s, s.attack.edge, 2.4) },
  twister(s) { whirlwind(s, s.color, 1.02, 6); whirl(s, s.attack.edge, 0.21) },
  quake: common.quake,
  disc(s) { saucer(s, s.color, { size: 1.91 }); saucer(s, white, { size: 1.28, tilt: -0.58 }); blast(s) },
  bomb(s) { charge(s, { size: 0.85, tone: '#523969', edge: s.color, growth: 2.13 }); blast(s, '#55399d', s.color) },
  orbs(s) { converge(s, { tone: ash, edge: s.color, twist: 1.68, count: 7, size: 0.35 }); shock(s, s.color, 2.32) },
  lava(s) { saucer(s, '#ffa151', { size: 1.5 }); flame(s, { radius: 3.72 }); blast(s) },
  prison(s) { field(s, { edge: s.attack.edge, count: 8 }); crash(s, 1.92, 9, 0.51) },
  sunfall(s) { charge(s, { hand: 'palms', lift: 4.64, size: 1.58 }); rain(s, 9, 0.4, 5.2, '#98eeff'); flare(s) },
  blink: common.blink,
  tether(s) { bind(s, { count: 6, edge: s.attack.edge, width: 0.088, wave: 0.47 }); whirl(s) },
  phoenix(s) { trail(s, s.color); dash(s); flame(s, { radius: s.radius * 0.66 }); pressure(s, white, 1.03, 4) },
  nova(s) { whirl(s, ash, 0.11); arcs(s, 'feet', s.color, 1.35); flame(s, { edge: s.attack.edge }); flare(s) },
  inferno: common.inferno,
  lance(s) { arcs(s, 'off', s.color, 1.31); trail(s, ash); lightning(s, s.attack.edge, 4, 5.3); blast(s) },
  blackfire(s) { flame(s, { dark: true, tone: ash, edge: s.color }); seal(s, ash, 'to', s.radius, 0.1, s.end, 3) },
  arrow(s) { rail(s, ash, s.color, 0.16); flame(s, { dark: true, edge: s.color }); shock(s, s.color, 2.4) },
  greatCut(s) { plane(s, s.color, 1.92, 1.37); ridge(s, { height: 1.25, width: 0.52 }); blast(s) },
  storm(s) { lightning(s, s.attack.edge, 6, 13); arcs(s, 'hand', s.color, 0.94); blast(s) },
  rain(s) { rain(s, 11, 0.18, 4.7); arcs(s, 'to', s.attack.edge, 2.11) },
  indra(s) { rail(s, s.attack.edge, s.color, 0.52, true); lightning(s, '#a7e9ff', 5, 10); flare(s) },
  cage(s) { field(s, { count: 6, rot: 0.09 }); crash(s, 3.9, 7, 0.56); seal(s, s.color, 'to', s.radius * 0.51) },
  helix(s) { for (let i = 0; i < 2; i++) ribbon(s, i ? ash : s.color, i * Math.PI, 1.07, 0.48); plane(s, ash, 1.52, 0.56); blast(s) },
  warp(s) { rift(s); veil(s, s.color) },
  wheels(s) { for (const side of [-1, 1]) saucer(s, s.color, { side, tilt: side * 0.53 }); rift(s) },
  vortex(s) { rift(s); bind(s, { hand: 'eye', wave: 0.1, width: 0.04 }); shock(s, s.color, s.radius) },
  warpBlade(s) { rift(s); dash(s, s.color, 1, 2); beam(s, { from: s.wind * 0.37, nerves: true }); blast(s) },
  shuriken(s) { for (let i = 0; i < 3; i++) saucer(s, s.color, { tilt: i * Math.PI / 3, size: 2 }); rift(s); blast(s) },
  dunes(s) { ridge(s, { width: 1.71, height: 2.5 }); whirl(s); blast(s) },
  sandstorm(s) { stream(s, { size: 0.58, spread: 1.76, spin: 22 }); pressure(s, '#e8bc83'); whirl(s); crash(s, 1.62, 12, 1.52) },
  needles(s) { spray(s, { count: 10, width: 0.034, spread: 0.68 }); sparks(s, s.color, 'shards') },
  chorus(s) { pressure(s, s.color, 1.1, 6); field(s, { tone: s.attack.edge, count: 3 }) },
  furnace(s) { whirl(s, '#e5924c'); flame(s, { edge: '#fff17b' }); pillar(s, { height: 6.4, width: 2.1 }); blast(s) },
  spines(s) { crash(s, 2.1, 12, 0.52); ridge(s, { height: 1.24, count: 7, width: 0.42 }) },
  whiteRage(s) { ribbon(s, s.color, 0.4, 1.13, 0.31); sphere(s, { tone: white, edge: s.color, radius: 2.36 }); lightning(s, white, 3, 5.3); blast(s) },
  drill(s) { trail(s, s.attack.edge); ribbon(s, s.color, 0.15, 0.63, 0.18); pressure(s, s.color, 1.1, 4); shock(s, s.color, 1.9) },
  forest(s) { crash(s, 4.1, 14, 0.64); ridge(s, { height: 3.2, count: 13, width: 0.55, wall: true }); blast(s) },
  tiger(s) { pressure(s, s.color, 1.03, 5); shock(s, white, 2.41); sparks(s, s.color) },
  dragon(s) { dash(s); ribbon(s, s.color, 0.6, 1.41, 0.38); flame(s, { tone: s.attack.edge, radius: 2.75 }); blast(s) },
  shadow(s) { apparition(s, s.attack.edge); sweep(s) },
  fang(s) { beam(s, { hand: 'eye', tone: s.attack.edge, width: 0.089 }); sparks(s, s.attack.edge) },
  meteors(s) { fall(s, { count: 11, from: 13, tone: s.attack.edge }); sphere(s, { tone: ash, edge: s.color, high: 5.2, radius: 2.61 }); blast(s) },
  goldStep(s) { apparition(s, s.color); arcs(s, 'hand', white, 0.69); blast(s) },
  twinSun(s) { for (const side of [-1, 1]) charge(s, { size: 0.98, lift: 3.4, side: side * 1.5, tone: side < 0 ? s.color : s.attack.edge }); flare(s) },
  ink(s) { bind(s, { tone: ash, wave: 1.32 }); whirl(s, ash); sparks(s, ash) },
  barrage(s) { rain(s, 8, 0.48, 5.47, ash); blast(s, s.attack.edge) },
  timber(s) { ridge(s, { height: 3.37, width: 1.22, count: 6, tone: '#bb6041', wall: true }); field(s, { count: 4 }) },
  grove(s) { crash(s, 3.6, 12, 1.12, '#915330'); fall(s, { count: 7, from: 4.6, rock: '#338e5b' }); whirl(s) },
  thousand(s) { rain(s, 15, 0.41, 5.71); pressure(s, s.attack.edge, 1.32, 6); blast(s) },
  jet(s) { beam(s, { width: 0.43 }); dash(s); blast(s) },
  cannons(s) { for (const hand of ['off', 'hand', 'palms']) beam(s, { hand, width: 0.28, nerves: true }); rain(s, 5, 0.31, 3.61); blast(s) },
  tunnel(s) { stream(s, { tone: white, size: 0.32, spin: 21, rise: 1.16 }); whirl(s); pressure(s, white, 1.2, 3) },
  moonfall(s) { plane(s, s.color, 2.27, 1.5); beam(s, { width: 0.41, edge: white }); ridge(s, { height: 2, width: 0.36 }); flare(s) },
  divine(s) { beam(s, { hand: 'palms', width: 0.53, nerves: true, edge: white }); charge(s, { hand: 'palms', until: s.wind, size: 0.52 }); pressure(s, s.color, 1, 4); blast(s) },
  rubber(s) { stretch(s, effectHand(s), { size: 1.19, high: 1.37, arc: 0.3 }); shock(s, s.color, 1.65); sparks(s, '#ffe474') },
  catch(s) { arcs(s, 'hand', '#af99ff', 0.78); rail(s, '#ab94ff', white, 0.11, true); lightning(s, '#ac9bff', 4, 9) },
  spring(s) { stretch(s, 'hand', { size: 1.94, arc: 0.65 }); trail(s, s.color); pressure(s, s.color); blast(s) },
  stomp(s) { aura(s, 'heel', 0.83, white); crash(s, 1.21, 11, 0.63); blast(s) },
  bajrang(s) {
    stretch(s, 'hand', { start: s.wind * 0.35, size: 9.5, arc: 5.3, high: 1.31, returnTime: 0.52, armor: true })
    lightning(s, '#ff6554', 4, 7.45)
    pressure(s, s.color, 1.18, 5)
    blast(s, '#f45d42')
  },
  shadowCut(s) { plane(s, ash, 1.32, -0.6); sparks(s, s.color, 'shards') },
  eclipse(s) { field(s, { tone: ash, edge: s.color }); whirl(s, ash); pressure(s, s.color) },
  mugetsu(s) {
    plane(s, '#100b23', 2.45, 1.47)
    ribbon(s, '#160c24', 0.1, 0.76, 0.38)
    trace(s, [0, 8, 0], [0, 0.1, 0], { width: 0.39, tone: ash, edge: s.color, until: s.hit + 0.76 })
    flame(s, { tone: ash, dark: true, edge: s.color, radius: s.radius * 0.74 })
    whirl(s, ash)
  },
}
