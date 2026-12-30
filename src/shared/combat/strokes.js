import { Color, MathUtils, Vector3 } from 'three'

// The strokes that attacks are drawn with. `s` is the running attack, as
// effects.js describes it.
export const { lerp, smoothstep: smooth } = MathUtils
export const pi = Math.PI
export const clamp = (n) => MathUtils.clamp(n, 0, 1)
export const v = new Vector3(),
  w = new Vector3()
export const c = (hex) => new Color(hex)
export const fade = (u, a = 0.12, b = 0.6) => smooth(u, 0, a) * (1 - smooth(u, b, 1))

export function gather(
  s,
  { tone = s.color, edge = '#ffffff', size = 0.5, end = s.wind, hand = 'hand' },
) {
  s.put('burst', 0.02, end, (u, _, m, f) => {
    m.position.copy(s[hand])
    Object.assign(f, { k: u, inward: 1, spread: size * 1.7, size: 0.09, alpha: fade(u, 0.2, 0.85) })
    f.tone.set(tone)
  })
  s.put('glow', 0, end, (u, _, m, f) => {
    m.position.copy(s[hand])
    m.scale.setScalar(size * (0.5 + 2.2 * u))
    s.face(m)
    f.alpha = 0.75 * smooth(u, 0, 0.5)
    f.tone.set(tone).lerp(c(edge), 0.2)
  })
}
// A flash, a dome, a wave over the ground, sparks and broken earth.
export function boom(
  s,
  at,
  r,
  { tone = s.color, edge = '#ffffff', t = s.hit, dirt = 1, dome = 1, crater = 1, flash = 1 } = {},
) {
  const lift = (m, y) => m.position.copy(at).setY(at.y + y)
  s.put('glow', t, t + 0.26, (u, _, m, f) => {
    lift(m, r * 0.2)
    m.scale.setScalar(r * (1.1 + 1.1 * u))
    s.face(m)
    // A wide blast is seen from inside. It must not hide the character.
    f.alpha = flash * Math.min(1, 3.4 / r) * (1 - u) ** 2
    f.hot = 0.9
    f.tone.set(tone)
  })
  if (dome)
    s.put('orb', t, t + 0.55, (u, _, m, f) => {
      lift(m, 0.1)
      m.scale.setScalar(r * 0.8 * (1 - (1 - u) ** 3))
      Object.assign(f, { alpha: 0.7 * dome * (1 - u) ** 1.5, hollow: 1, k: u, spin: 2 })
      f.tone.set(tone)
      f.edge.set(edge)
    })
  s.put('ring', t, t + 0.7, (u, _, m, f) => {
    lift(m, 0.09)
    m.scale.setScalar(r * 1.25)
    f.k = 1 - (1 - u) ** 2
    f.tone.set(tone)
  })
  s.put('burst', t, t + 0.75, (u, _, m, f) => {
    lift(m, 0.4)
    Object.assign(f, {
      k: u,
      spread: r * 0.95,
      size: 0.13 + r * 0.035,
      rise: r * 0.3,
      drop: r * 0.35,
    })
    f.tone.set(tone)
  })
  if (dirt)
    s.put('rubble', t, t + 1, (u, _, m, f) => {
      lift(m, 0.02)
      Object.assign(f, {
        k: u,
        spread: r * 0.8,
        rise: r * 1.7 * dirt,
        drop: r * 1.9 * dirt,
        size: 0.09 + r * 0.03,
        spin: 14,
      })
      f.tone.set(s.soil)
      f.edge.set(s.soil).multiplyScalar(0.55)
      f.hot = 0
      f.sway = 0
    })
  if (crater)
    s.put('crack', t, s.end, (u, age, m, f) => {
      lift(m, 0.035)
      m.scale.setScalar(r * 0.92)
      Object.assign(f, {
        k: 1 - (1 - clamp((age - t) / 0.16)) ** 2,
        alpha: 1 - smooth(u, 0.6, 1),
        hot: 0.95 * (1 - u) ** 2,
        seed: s.seed,
      })
      f.tone.set(tone)
    })
}
export function shockwave(s, at, tone, size = 0.9, t = s.hit) {
  s.put('glow', t, t + 0.16, (u, _, m, f) => {
    m.position.copy(at())
    m.scale.setScalar(size * (0.7 + u))
    s.face(m)
    f.alpha = 1 - u
    f.hot = 1
    f.tone.set(tone)
  })
  s.put('burst', t, t + 0.34, (u, _, m, f) => {
    m.position.copy(at())
    Object.assign(f, { k: u, spread: size * 1.2, size: 0.085, drop: 0.5 })
    f.tone.set(tone)
  })
  s.put('ring', t, t + 0.3, (u, _, m, f) => {
    m.position.copy(at())
    m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
    m.scale.setScalar(size * 0.95)
    f.k = u
    f.alpha = 0.8
    f.tone.set(tone)
  })
}
// One swing: tilt 0 is level, and turn starts it from the right or the left.
export function swing(
  s,
  { tone = s.color, r = 1.5, y = 1.1, tilt = 0, back = false, from = 0.07, to = 0.34, reach = 0 },
) {
  s.put('slash', from, to, (u, _, m, f) => {
    m.position.copy(s.feet)
    m.position.y += y
    m.position.addScaledVector(s.dir, reach)
    m.rotation.set(0, s.yaw, tilt, 'YXZ')
    m.scale.set(back ? r : -r, r, r)
    f.k = 1 - (1 - u) ** 1.6
    f.seed = s.seed
    f.tone.set(tone)
  })
}
export const mark =
  (s, y = 1.1) =>
  () =>
    v
      .copy(s.feet)
      .addScaledVector(s.dir, 1.05)
      .setY(s.feet.y + y)
// A straight thrust leaves one thin line of light.
export function lunge(s, tone) {
  s.put('bolt', s.hit - 0.05, s.hit + 0.24, (u, _, m, f) => {
    m.position.copy(s.hand)
    m.rotation.set(0, s.yaw, 0)
    Object.assign(f, { len: 2.9, wide: 0.055, sway: 0.015, alpha: 1 - u })
    f.tone.set(tone)
  })
}
export function trail(s, tone, until = s.hit) {
  // Light left behind by a body that covers ground too fast to follow.
  s.put('burst', 0.1, until + 0.2, (u, _, m, f) => {
    m.position.copy(s.feet).setY(s.feet.y + 0.9)
    Object.assign(f, { k: u, spread: 1.1, size: 0.12, alpha: fade(u, 0.2, 0.6) })
    f.tone.set(tone)
  })
}
export function palmStorm(s, { tone, edge = '#ffffff', arcs = 1.1, end = s.hit + 0.12 }) {
  gather(s, { tone, size: 0.45, end: s.wind * 0.6 })
  s.put('arcs', 0.12, end, (u, _, m, f) => {
    m.position.copy(s.hand)
    Object.assign(f, {
      fan: 1,
      len: arcs * (0.35 + 0.65 * smooth(u, 0, 0.45)),
      wide: 0.028,
      sway: 0.26,
      seed: s.seed,
    })
    f.tone.set(tone)
  })
  s.put('orb', 0.12, end, (u, _, m, f) => {
    m.position.copy(s.hand)
    m.scale.setScalar(0.17 * smooth(u, 0, 0.3))
    Object.assign(f, { spin: 16, hot: 1 })
    f.tone.set(tone)
    f.edge.set(edge)
  })
  s.put('glow', 0.12, end, (u, age, m, f) => {
    m.position.copy(s.hand)
    m.scale.setScalar((1.5 + 0.35 * Math.sin(age * 61)) * smooth(u, 0, 0.3))
    s.face(m)
    f.alpha = 0.85
    f.tone.set(tone)
  })
  // Sparks crawl over the ground under the hand.
  s.put('arcs', 0.3, end, (u, _, m, f) => {
    m.position.copy(s.hand).setY(s.feet.y + 0.06)
    m.scale.set(1, 0.08, 1)
    Object.assign(f, { fan: 1, len: 1.7, wide: 0.022, sway: 0.4, alpha: 0.7, seed: s.seed + 3 })
    f.tone.set(tone)
  })
}
export function petals(s, at, r, t, { tone = '#ff9ac4', edge = '#ffe2ee', high = 1 } = {}) {
  s.put('petals', t, s.end, (u, _, m, f) => {
    m.position.copy(at)
    Object.assign(f, {
      k: u,
      spread: r,
      rise: 6.5 * high,
      drop: 5.6 * high,
      size: 0.17,
      spin: 9,
      sway: 0.4,
      hot: 0.3,
    })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
export const strikeFrom = (s, high) => w.copy(s.to).setY(s.to.y + high)
export function thrown(s, name, i, side, spin) {
  const wait = Math.abs(i) * 0.014
  s.prop(name, s.wind * 0.4, s.hit + wait, (_, age, m) => {
    const go = clamp((age - s.wind - wait) / (s.hit - s.wind))
    if (go <= 0) m.position.copy(s.hand)
    else m.position.lerpVectors(s.release ?? s.hand, strikeFrom(s, 1), go)
    const bow = Math.sin(pi * go) * side
    m.position.x += s.dir.z * bow
    m.position.z -= s.dir.x * bow
    m.rotation.set(0, s.yaw + (spin ? age * spin : 0), spin ? 0.3 * i : 0, 'YXZ')
    m.scale.setScalar(spin ? 2 : 2.1)
  })
  s.put('slash', s.wind, s.hit, (u, _, m, f) => {
    m.position.lerpVectors(s.release ?? s.hand, strikeFrom(s, 1), u)
    const bow = Math.sin(pi * u) * side
    m.position.x += s.dir.z * bow
    m.position.z -= s.dir.x * bow
    m.rotation.set(0, s.yaw, spin ? 0.3 * i : pi / 2, 'YXZ')
    m.scale.set(0.2, 0.5, 1.3)
    Object.assign(f, { k: 0.6, alpha: 0.65 })
    f.tone.set(s.color)
  })
}
