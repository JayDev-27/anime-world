import { Color, MathUtils, Vector3 } from 'three'

// What each attack looks like, second by second. `s` is the running attack:
// s.wind and s.hit are the release and the moment it lands, s.put() shows one
// piece between two times and hands back 0 to 1.
const { lerp, smoothstep: smooth } = MathUtils
const pi = Math.PI
const clamp = (n) => MathUtils.clamp(n, 0, 1)
const v = new Vector3(),
  w = new Vector3()
const c = (hex) => new Color(hex)
const fade = (u, a = 0.12, b = 0.6) => smooth(u, 0, a) * (1 - smooth(u, b, 1))

function gather(s, { tone = s.color, edge = '#ffffff', size = 0.5, end = s.wind, hand = 'hand' }) {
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
function boom(
  s,
  at,
  r,
  { tone = s.color, edge = '#ffffff', t = s.hit, dirt = 1, dome = 1, crater = 1 } = {},
) {
  const lift = (m, y) => m.position.copy(at).setY(at.y + y)
  s.put('glow', t, t + 0.26, (u, _, m, f) => {
    lift(m, r * 0.2)
    m.scale.setScalar(r * (1.1 + 1.1 * u))
    s.face(m)
    // A wide blast is seen from inside. It must not hide the character.
    f.alpha = Math.min(1, 3.4 / r) * (1 - u) ** 2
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
function shockwave(s, at, tone, size = 0.9, t = s.hit) {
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
function swing(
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
const mark =
  (s, y = 1.1) =>
  () =>
    v
      .copy(s.feet)
      .addScaledVector(s.dir, 1.05)
      .setY(s.feet.y + y)
// A straight thrust leaves one thin line of light.
function lunge(s, tone) {
  s.put('bolt', s.hit - 0.05, s.hit + 0.24, (u, _, m, f) => {
    m.position.copy(s.hand)
    m.rotation.set(0, s.yaw, 0)
    Object.assign(f, { len: 2.9, wide: 0.055, sway: 0.015, alpha: 1 - u })
    f.tone.set(tone)
  })
}
function trail(s, tone, until = s.hit) {
  // Light left behind by a body that covers ground too fast to follow.
  s.put('burst', 0.1, until + 0.2, (u, _, m, f) => {
    m.position.copy(s.feet).setY(s.feet.y + 0.9)
    Object.assign(f, { k: u, spread: 1.1, size: 0.12, alpha: fade(u, 0.2, 0.6) })
    f.tone.set(tone)
  })
}
function palmStorm(s, { tone, edge = '#ffffff', arcs = 1.1, end = s.hit + 0.12 }) {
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
function petals(s, at, r, t, { tone = '#ff9ac4', edge = '#ffe2ee', high = 1 } = {}) {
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
const strikeFrom = (s, high) => w.copy(s.to).setY(s.to.y + high)

export const effects = {
  'realm-blade'(s) {
    const tone = s.color
    s.saber('katana-male', 0, s.end)
    if (s.step === 2) lunge(s, tone)
    else {
      const [tilt, back, y] = [[0.85, false, 1.2], [-0.75, true, 1.15], [], [1.5, false, 1.25]][
        s.step
      ]
      swing(s, { r: 1.75, y, tilt, back })
      swing(s, { tone: '#ffffff', r: 1.58, y, tilt, back, from: 0.1, to: 0.3 })
    }
    if (s.step === 3)
      s.put('crack', s.hit, s.hit + 0.7, (u, _, m, f) => {
        m.position.copy(mark(s, 0.035)())
        m.scale.setScalar(1.3)
        Object.assign(f, { k: 1, alpha: 1 - u, hot: 0.8 * (1 - u) ** 2, seed: s.seed })
        f.tone.set(tone)
      })
    shockwave(s, mark(s, s.step === 3 ? 0.6 : 1.15), tone, s.step === 3 ? 1.1 : 0.8)
  },
  'wind-cutter'(s) {
    s.saber('katana-male', 0, s.hit + 0.45)
    gather(s, { size: 0.55 })
    swing(s, { r: 1.6, y: 1.15, from: s.wind - 0.05, to: s.wind + 0.22 })
    for (let i = -1; i <= 1; i++)
      s.put('slash', s.wind + 0.03 * Math.abs(i), s.hit + 0.1, (u, _, m, f) => {
        m.position.lerpVectors(s.from, s.to, u)
        m.position.y += 1.05 + 0.16 * i
        m.position.x += s.dir.z * i * 0.95 * Math.sin(pi * u)
        m.position.z -= s.dir.x * i * 0.95 * Math.sin(pi * u)
        m.rotation.set(0, s.yaw, i * 0.75 + 0.18, 'YXZ')
        m.scale.setScalar(0.9 + 1.2 * u)
        Object.assign(f, { k: 0.62, alpha: fade(u, 0.08, 0.86), seed: i })
        f.tone.set(s.color)
      })
    s.put('column', s.hit, s.hit + 0.6, (u, _, m, f) => {
      m.position.copy(s.to)
      m.scale.set(0.8 + 1.7 * u, 3.4, 0.8 + 1.7 * u)
      m.rotation.y = -u * 9
      Object.assign(f, { alpha: 0.55 * (1 - u), hot: 0.4 })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dome: 0.5, crater: 0 })
  },
  'storm-hawk'(s) {
    gather(s, { size: 0.7, edge: '#ffe9a8' })
    s.put('spirit', s.wind * 0.55, s.hit, (u, age, m, f) => {
      const a = Math.min(1, u * 2.2),
        dive = smooth(u, 0.4, 1)
      v.copy(s.from).setY(s.from.y + 2 + 3.6 * a)
      m.position.lerpVectors(v, strikeFrom(s, 0.9), dive * dive)
      m.position.y += 1.2 * Math.sin(pi * dive)
      const flap = Math.sin(age * 13) * (1 - dive) * 0.5
      m.rotation.set(lerp(-0.35, 0.75, dive), s.yaw, flap * 0.35, 'YXZ')
      m.scale.set(2.5 - 1.1 * dive, 2.6 + 2 * flap, 2.6).multiplyScalar(smooth(u, 0, 0.18))
      f.alpha = 0.95
      f.tone.set('#1c86c9')
      f.edge.set('#d9fbff')
    })
    s.put('arcs', s.wind * 0.7, s.hit, (u, _, m, f) => {
      const dive = smooth(u, 0.4, 1)
      v.copy(s.from).setY(s.from.y + 2 + 3.6 * Math.min(1, u * 2.2))
      m.position.lerpVectors(v, strikeFrom(s, 0.9), dive * dive)
      Object.assign(f, { fan: 1, len: 2.8, wide: 0.05, sway: 0.5, alpha: 0.8 })
      f.tone.set(s.color)
    })
    s.put('bolt', s.hit - 0.03, s.hit + 0.4, (u, _, m, f) => {
      m.position.copy(s.to)
      m.rotation.x = -pi / 2
      Object.assign(f, { len: 11, wide: 0.16, sway: 0.8, alpha: 1 - u * u })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius)
  },
  'earth-titan'(s) {
    gather(s, { size: 0.6, edge: '#fff2b0' })
    s.put('crack', s.wind * 0.8, s.end, (u, _, m, f) => {
      m.position.copy(s.at(1.6)).y += 0.04
      m.scale.setScalar(3.4)
      Object.assign(f, {
        k: clamp(u * 5),
        hot: 0.9 * (1 - u),
        alpha: 1 - smooth(u, 0.7, 1),
        seed: 4,
      })
      f.tone.set(s.color)
    })
    s.prop('golem', s.wind * 0.8, s.hit + 0.95, (u, age, m) => {
      const up = smooth(age, s.wind * 0.8, s.wind + 0.4),
        down = smooth(age, s.hit + 0.4, s.hit + 0.95)
      m.position.copy(s.at(Math.max(1.6, s.span - 3.4)))
      m.position.y += -4.6 * (1 - up) - 4.8 * down
      m.rotation.set(
        0.42 * smooth(age, s.hit - 0.24, s.hit),
        s.yaw,
        0.02 * Math.sin(age * 47) * (1 - up),
        'YXZ',
      )
      m.scale.setScalar(0.95)
      const blow = smooth(age, s.hit - 0.26, s.hit)
      m.userData.arms.forEach((arm, i) => {
        arm.rotation.x = lerp(-0.4 - 2.4 * up, -0.95, blow)
        arm.rotation.z = (i ? -1 : 1) * (0.32 - 0.2 * blow)
      })
    })
    s.put('rubble', s.wind * 0.8, s.wind + 0.9, (u, _, m, f) => {
      m.position.copy(s.at(Math.max(1.6, s.span - 3.4)))
      Object.assign(f, {
        k: u,
        spread: 3,
        rise: 5,
        drop: 5.4,
        size: 0.34,
        spin: 9,
        sway: 0,
        hot: 0,
      })
      f.tone.set(s.soil)
      f.edge.set(s.soil).multiplyScalar(0.5)
    })
    boom(s, s.to, s.radius, { dirt: 1.2 })
  },

  'dusk-waltz'(s) {
    s.saber('katana-female', 0, s.end)
    if (s.step === 3) {
      lunge(s, '#ff9d5c')
      trail(s, s.color)
    } else {
      const [tilt, back, y, to] = [
        [-0.35, true, 1.1, 0.3],
        [0.3, false, 1.2, 0.32],
        [0.08, true, 1.1, 0.42],
      ][s.step]
      swing(s, { r: 1.75, y, tilt, back, tone: '#ff9d5c', to })
      swing(s, { r: 1.4, y, tilt, back, tone: '#ffe3ab', from: 0.1, to })
      // The turn carries the blade all the way round.
      if (s.step === 2) swing(s, { r: 1.75, y, tilt: pi - 0.08, back, tone: '#ff9d5c', to })
    }
    petals(s, mark(s, 1.1)().clone(), 1.1, s.hit - 0.05, { tone: '#ffb27a', high: 0.32 })
    shockwave(s, mark(s, 1.15), s.color, 0.8)
  },
  meteor(s) {
    gather(s, { edge: '#ffd27a', size: 0.6 })
    gather(s, { edge: '#ffd27a', size: 0.6, hand: 'off' })
    s.put('ring', 0.15, s.hit, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.08
      m.scale.setScalar(s.radius * (1.1 - 0.35 * u))
      f.k = 0.78
      f.alpha = 1.7 * smooth(u, 0, 0.3)
      f.tone.set(s.color)
    })
    const fall = (u) => {
      const k = u ** 1.7
      return v
        .copy(s.to)
        .addScaledVector(s.dir, -9 * (1 - k))
        .setY(s.to.y + 0.7 + 19 * (1 - k))
    }
    s.put('rock', s.wind * 0.75, s.hit + 0.02, (u, age, m, f) => {
      m.position.copy(fall(u))
      m.rotation.set(age * 7, age * 3, 0)
      m.scale.setScalar(1.25 * smooth(u, 0, 0.15))
      f.hot = 1
      f.tone.set('#ff4a12')
    })
    s.put('flame', s.wind * 0.75, s.hit + 0.12, (u, _, m, f) => {
      m.position.copy(fall(u))
      Object.assign(f, { spread: 1.15, rise: 5.5, size: 2.3 })
      f.tone.set('#ff4a12')
      f.edge.set('#ffe08a')
    })
    s.put('flame', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        spread: s.radius * 0.55,
        rise: 2.6 * (1 - u),
        size: 1.7 * (1 - 0.7 * u),
        alpha: 1 - smooth(u, 0.55, 1),
      })
      f.tone.set('#ff4a12')
      f.edge.set('#ffd874')
    })
    boom(s, s.to, s.radius, { dirt: 1.2 })
  },
  'glass-thorn'(s) {
    s.saber('katana-female', 0, s.hit + 0.5)
    gather(s, { size: 0.6 })
    for (let i = 0; i < 7; i++) {
      const side = (i - 3) * 0.42,
        wait = Math.abs(i - 3) * 0.022
      s.put('crystal', 0.08 + wait, s.hit + wait, (u, age, m, f) => {
        const go = clamp((age - s.wind - wait) / (s.hit - s.wind))
        const y = 1.5 + 0.75 * Math.cos(side * 0.95)
        v.copy(s.feet)
        v.x += -s.dir.x * 0.35 + s.dir.z * side * 1.5
        v.z += -s.dir.z * 0.35 - s.dir.x * side * 1.5
        v.y += y
        w.copy(s.to)
        w.x += s.dir.z * side * 0.8
        w.z -= s.dir.x * side * 0.8
        m.position.lerpVectors(v, w, go * go)
        m.lookAt(w)
        m.rotateX(pi / 2)
        m.scale.set(0.24, 1.05, 0.24)
        f.k = smooth(u, 0, 0.3)
        f.tone.set(s.color)
      })
      s.put('crystal', s.hit + wait, s.end, (u, _, m, f) => {
        const a = i * 2.4,
          r = i ? 0.55 + 0.13 * i : 0
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r
        m.position.z += Math.sin(a) * r
        m.rotation.set(Math.sin(a) * 0.32, a, -Math.cos(a) * 0.32)
        m.scale.set(0.75, 2.3 - 0.16 * i, 0.75)
        f.k = smooth(u, 0, 0.12) * (1 - smooth(u, 0.75, 1))
        f.tone.set(s.color)
      })
    }
    s.put('shards', s.hit, s.hit + 0.9, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        k: u,
        spread: s.radius,
        rise: 6,
        drop: 6,
        size: 0.22,
        spin: 16,
        hot: 0.7,
        sway: 0,
      })
      f.tone.set(s.color)
      f.edge.set('#ffffff')
    })
    boom(s, s.to, s.radius, { dome: 0.4, dirt: 0 })
  },
  eclipse(s) {
    gather(s, { size: 0.8, edge: '#fff4c4' })
    const above = () => strikeFrom(s, 3.4)
    s.put('corona', s.wind * 0.35, s.hit + 0.12, (u, age, m, f) => {
      m.position.copy(above())
      const shut = smooth(age, s.hit - 0.12, s.hit + 0.1)
      m.scale.setScalar(6.8 * smooth(u, 0, 0.35) * (1 - 0.9 * shut))
      s.face(m)
      f.tone.set(s.color)
    })
    s.put('burst', s.wind * 0.6, s.hit, (u, _, m, f) => {
      m.position.copy(above())
      Object.assign(f, { k: u * 1.4, inward: 1, spread: 6, size: 0.24, alpha: fade(u, 0.2, 0.9) })
      f.tone.set(s.color)
    })
    s.put('column', s.hit - 0.05, s.hit + 0.9, (u, _, m, f) => {
      m.position.copy(s.to)
      m.scale.set(s.radius * 0.42 * (1 - 0.6 * u), 15, s.radius * 0.42 * (1 - 0.6 * u))
      Object.assign(f, { alpha: 1.1 * (1 - u) ** 1.4, hot: 0.8 })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dirt: 0.8 })
  },

  'clone-barrage'(s) {
    const [side, move] = [
      [-1, 'hook'],
      [1, 'cross'],
      [-1, 'roundhouse'],
    ][s.step]
    s.clone(0, -0.04, 0.48, side, move)
    if (s.step === 2) s.clone(1, -0.04, 0.48, 1, 'cross')
    shockwave(s, () => s.hand, s.color, 0.85)
    if (s.step === 2) shockwave(s, mark(s), '#ffd27a', 1.35, s.hit + 0.05)
  },
  rasengan(s) {
    s.clone(0, 0, s.wind * 0.46, -1, 'seals', 0.45)
    gather(s, { size: 0.6, end: s.wind * 0.6 })
    const grown = (age) => smooth(age, 0.08, s.wind * 0.5)
    s.put('orb', 0.08, s.hit + 0.3, (_, age, m, f) => {
      const out = smooth(age, s.hit, s.hit + 0.3)
      m.position.copy(s.hand).addScaledVector(s.dir, 0.16 * grown(age))
      m.rotation.set(age * 6, age * 11, age * 4)
      m.scale.setScalar(0.27 * grown(age) + 1.7 * out)
      Object.assign(f, { spin: 22, hot: 0.95, alpha: 1.25 * (1 - out) })
      f.tone.set('#2f8dff')
      f.edge.set('#e8fbff')
    })
    s.put('orb', 0.14, s.hit + 0.1, (_, age, m, f) => {
      m.position.copy(s.hand).addScaledVector(s.dir, 0.16)
      m.rotation.set(-age * 9, age * 5, 1)
      m.scale.setScalar(0.36 * grown(age))
      Object.assign(f, { spin: -17, hollow: 1, alpha: 0.65 })
      f.tone.set('#79cdff')
    })
    s.put('glow', 0.1, s.hit + 0.1, (_, age, m, f) => {
      m.position.copy(s.hand).addScaledVector(s.dir, 0.16)
      m.scale.setScalar(1.8 * grown(age))
      s.face(m)
      f.alpha = 0.7
      f.tone.set(s.color)
    })
    trail(s, s.color)
    // The sphere drills on after the hand has stopped.
    s.put('slash', s.hit, s.hit + 0.42, (u, _, m, f) => {
      m.position.copy(s.hand).addScaledVector(s.dir, 0.4 + 1.6 * u)
      m.rotation.set(pi / 2, s.yaw, u * 14, 'YXZ')
      m.scale.setScalar(0.7 + 1.5 * u)
      Object.assign(f, { k: 0.75, alpha: 1 - u })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius)
  },
  rasenshuriken(s) {
    gather(s, { size: 0.9 })
    const place = (age, m) => {
      const go = clamp((age - s.wind) / (s.hit - s.wind))
      if (go <= 0) m.position.copy(s.hand).setY(s.hand.y + 0.42)
      else m.position.lerpVectors(s.release ?? s.hand, strikeFrom(s, 1.2), go)
      return go
    }
    s.prop('windmill', 0.2, s.hit, (_, age, m) => {
      const go = place(age, m)
      const open = smooth(age, 0.2, s.wind * 0.8)
      m.rotation.set(0.16 * (1 - go), s.yaw + age * 34, 0.1, 'YXZ')
      m.scale.setScalar(0.62 * open + 0.3 * go)
      const f = m.userData.lights[0].userData.fx
      f.alpha = 0.9
      f.tone.set('#7fd3ff')
      f.edge.set('#ffffff')
    })
    s.put('orb', 0.1, s.hit, (_, age, m, f) => {
      place(age, m)
      m.scale.setScalar(0.34 * smooth(age, 0.1, s.wind * 0.7))
      Object.assign(f, { spin: 24, hot: 1, alpha: 1.2 })
      f.tone.set('#4aa8ff')
    })
    s.put('ring', 0.4, s.hit, (_, age, m, f) => {
      place(age, m)
      m.scale.setScalar(1.7)
      f.k = (age * 3.2) % 1
      f.tone.set(s.color)
    })
    // Thousands of small cuts inside one dome.
    s.put('orb', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      const grow = 1 - (1 - clamp(u * 2.4)) ** 3
      m.scale.setScalar(s.radius * grow * (1 - 0.15 * smooth(u, 0.7, 1)))
      Object.assign(f, { spin: 13, hollow: 0.72, alpha: 0.95 * (1 - smooth(u, 0.6, 1)), k: u * 3 })
      f.tone.set('#69bfff')
    })
    for (let i = 0; i < 5; i++)
      s.put('slash', s.hit + 0.05 * i, s.hit + 1, (u, age, m, f) => {
        m.position.copy(s.to).y += 0.6 + i * 0.75
        m.rotation.set(0.5 * Math.sin(i * 2.1), age * (13 + i) + i * 1.3, 0.5 * Math.cos(i * 1.7))
        m.scale.setScalar(s.radius * (0.9 - 0.1 * i))
        Object.assign(f, { k: 0.72, alpha: 0.85 * fade(u, 0.15, 0.5), seed: i })
        f.tone.set(s.color)
      })
    boom(s, s.to, s.radius, { dome: 0 })
  },
  'toad-crash'(s) {
    s.put('ring', s.wind * 0.75, s.wind + 0.6, (u, _, m, f) => {
      m.position.copy(s.hand).setY(s.feet.y + 0.07)
      m.scale.setScalar(2.4)
      f.k = u
      f.tone.set(s.color)
    })
    const poof = (at, r, t) =>
      s.put('flame', t, t + 0.8, (u, _, m, f) => {
        m.position.copy(at())
        Object.assign(f, { spread: r, rise: 1.6, size: r * 1.2, alpha: 0.2 * fade(u, 0.08, 0.3) })
        f.tone.set('#c9c4bb')
        f.edge.set('#ffffff')
      })
    poof(() => v.copy(s.hand).setY(s.feet.y + 0.1), 1.3, s.wind * 0.75)
    poof(() => strikeFrom(s, 7), 2.4, s.wind)
    s.prop('toad', s.wind, s.end, (u, age, m) => {
      const fall = clamp((age - s.wind) / (s.hit - s.wind))
      const squash = Math.sin(pi * clamp((age - s.hit) / 0.34)) * 0.3
      const gone = smooth(u, 0.86, 0.95)
      m.position.copy(s.to)
      m.position.y += 7 * (1 - fall ** 2)
      // It lands turned, so its face shows past the coat.
      m.rotation.set(0.24 * (1 - fall), s.yaw + 2.15, 0, 'YXZ')
      m.scale
        .set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5)
        .multiplyScalar(1.4 * smooth(u, 0, 0.08) * (1 - gone))
      m.visible = gone < 1
    })
    poof(() => strikeFrom(s, 0.4), 2.4, s.end - 0.34)
    boom(s, s.to, s.radius, { dirt: 1.25, dome: 0.5, tone: '#ffb26b' })
  },

  kusanagi(s) {
    s.hold('katana', 0, 0.75)
    if (s.step < 2) swing(s, { r: 1.65, y: 1.12, tilt: s.step ? -0.45 : 0.5, back: !!s.step })
    else
      s.put('bolt', s.hit - 0.04, s.hit + 0.26, (u, _, m, f) => {
        m.position.copy(s.hand)
        m.rotation.set(0, s.yaw, 0)
        Object.assign(f, { len: 3.1, wide: 0.07, sway: 0.16, alpha: 1 - u })
        f.tone.set(s.color)
      })
    s.put('arcs', 0.05, 0.42, (u, _, m, f) => {
      m.position.copy(s.hand).addScaledVector(s.dir, 0.4)
      Object.assign(f, { fan: 1, len: 0.65, wide: 0.018, sway: 0.2, alpha: fade(u) })
      f.tone.set(s.color)
    })
    shockwave(s, mark(s), s.color, 0.85)
  },
  chidori(s) {
    palmStorm(s, { tone: '#6f9cff' })
    trail(s, s.color)
    s.put('bolt', s.hit, s.hit + 0.35, (u, _, m, f) => {
      m.position.copy(s.hand)
      m.rotation.set(0, s.yaw, 0)
      Object.assign(f, { len: 4.5, wide: 0.11, sway: 0.5, alpha: 1 - u })
      f.tone.set('#7fa6ff')
    })
    s.put('arcs', s.hit, s.hit + 0.5, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.8
      Object.assign(f, { fan: 1, len: 3.2, wide: 0.06, sway: 0.6, alpha: 1 - u })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius)
  },
  'great-fireball'(s) {
    const lips = () => v.copy(s.eye).addScaledVector(s.dir, 0.22)
    s.put('flame', s.wind - 0.1, s.hit, (u, _, m, f) => {
      m.position.copy(lips()).addScaledVector(s.dir, 0.4)
      m.position.y -= 0.2
      Object.assign(f, { spread: 0.24, rise: 0.4, size: 0.75, alpha: fade(u, 0.1, 0.7) })
      f.tone.set('#ff5a18')
      f.edge.set('#ffe89a')
    })
    const path = (age) => clamp((age - s.wind) / (s.hit - s.wind))
    const spot = (go) => w.lerpVectors(lips(), v.copy(s.to).setY(s.to.y + 1.7), go)
    s.put('orb', s.wind, s.hit + 0.08, (_, age, m, f) => {
      const go = path(age)
      m.position.copy(spot(go))
      m.scale.setScalar(0.3 + 1.75 * smooth(go, 0, 0.55))
      Object.assign(f, { spin: 6, hot: 1, alpha: 1.3 })
      f.tone.set('#ff4a10')
      f.edge.set('#ffdf80')
    })
    for (const [size, spread, rise] of [
      [2.5, 1.5, 1.4],
      [1.6, 1.8, 2.6],
    ])
      s.put('flame', s.wind, s.hit + 0.15, (_, age, m, f) => {
        const go = path(age),
          grow = 0.16 + 0.84 * smooth(go, 0, 0.55)
        m.position.copy(spot(go))
        m.position.y -= 1.05 * grow
        Object.assign(f, { spread: spread * grow, rise: rise * grow, size: size * grow })
        f.tone.set('#ff4a10')
        f.edge.set('#ffd768')
      })
    s.put('flame', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        spread: s.radius * 0.75,
        rise: 3.6 * (1 - 0.6 * u),
        size: 2.3 * (1 - 0.6 * u),
        alpha: 1 - smooth(u, 0.5, 1),
      })
      f.tone.set('#ff4a10')
      f.edge.set('#ffd768')
    })
    boom(s, s.to, s.radius)
  },
  kirin(s) {
    palmStorm(s, { tone: '#7fb0ff', arcs: 0.8, end: s.wind })
    const sky = () => strikeFrom(s, 13)
    s.put('swirl', 0.1, s.hit + 0.5, (u, _, m, f) => {
      m.position.copy(sky()).y += 1
      m.rotation.x = pi / 2
      m.scale.setScalar(17)
      Object.assign(f, { k: 0.25, alpha: 0.75 * fade(u, 0.3, 0.8) })
      f.tone.set('#45619c')
    })
    s.put('arcs', 0.25, s.hit, (u, _, m, f) => {
      m.position.copy(sky())
      m.scale.y = 0.3
      Object.assign(f, { fan: 1, len: 7, wide: 0.09, sway: 1, alpha: fade(u, 0.3, 1) })
      f.tone.set(s.color)
    })
    s.put('storm', s.wind - 0.5, s.hit + 0.2, (_, age, m, f) => {
      const dive = clamp((age - s.wind) / (s.hit - s.wind))
      v.copy(sky()).addScaledVector(s.dir, -4)
      m.position.copy(v)
      m.lookAt(w.copy(s.to))
      const span = v.distanceTo(w)
      Object.assign(f, {
        k: 1.12,
        len: lerp(6, span, dive * dive),
        size: 0.85,
        sway: 0.85 * (1 - 0.5 * dive),
        alpha: 1.15 * smooth(age, s.wind - 0.5, s.wind) * (1 - smooth(age, s.hit, s.hit + 0.2)),
      })
      f.tone.set('#3f7dff')
      f.edge.set('#f2faff')
    })
    s.put('bolt', s.hit - 0.05, s.hit + 0.6, (u, _, m, f) => {
      m.position.copy(s.to)
      m.rotation.x = -pi / 2
      Object.assign(f, { len: 15, wide: 0.32, sway: 1.1, alpha: 1 - u * u })
      f.tone.set(s.color)
    })
    s.put('column', s.hit, s.hit + 0.5, (u, _, m, f) => {
      m.position.copy(s.to)
      m.scale.set(2.2 * (1 - u), 17, 2.2 * (1 - u))
      Object.assign(f, { alpha: 1.2 * (1 - u), hot: 1 })
      f.tone.set(s.color)
    })
    s.put('arcs', s.hit, s.hit + 1, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.1
      m.scale.y = 0.25
      Object.assign(f, { fan: 1, len: s.radius, wide: 0.08, sway: 0.9, alpha: 1 - u })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dirt: 1.2 })
  },

  'chakra-fists'(s) {
    s.put('glow', 0, s.hit + 0.1, (u, _, m, f) => {
      m.position.copy(s.hand)
      m.scale.setScalar(0.75)
      s.face(m)
      f.alpha = 0.8 * smooth(u, 0, 0.4)
      f.tone.set(s.color)
    })
    shockwave(s, () => s.hand, s.color, 1.05)
    if (s.step === 2) petals(s, s.feet, 1.6, s.hit, { high: 0.45 })
  },
  'blossom-impact'(s) {
    gather(s, { size: 0.6 })
    s.put('orb', 0.05, s.hit, (u, _, m, f) => {
      m.position.copy(s.hand)
      m.scale.setScalar(0.24 * smooth(u, 0, 0.4))
      f.spin = 12
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dirt: 1.5, dome: 0.6 })
    petals(s, s.to, s.radius * 0.95, s.hit, { high: 1 })
  },
  'heavenly-foot'(s) {
    s.put('ring', 0.06, 0.55, (u, _, m, f) => {
      m.position.copy(s.from).y += 0.07
      m.scale.setScalar(2.4)
      f.k = u
      f.tone.set(s.color)
    })
    s.put('glow', 0.4, s.hit, (u, _, m, f) => {
      m.position.copy(s.heel)
      m.scale.setScalar(0.5 + 1.2 * u)
      s.face(m)
      f.alpha = u
      f.tone.set(s.color)
    })
    s.put('slash', s.hit - 0.18, s.hit + 0.16, (u, _, m, f) => {
      m.position.copy(s.to).setY(s.to.y + 1.5)
      m.rotation.set(0, s.yaw, pi / 2, 'YXZ')
      m.scale.setScalar(2.2)
      f.k = u
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dirt: 1.6 })
    petals(s, s.to, s.radius * 0.8, s.hit, { high: 0.8 })
  },
  'hundred-seal'(s) {
    s.put('burst', 0.05, s.wind, (u, _, m, f) => {
      m.position.copy(s.eye)
      Object.assign(f, { k: u, inward: 1, spread: 1.7, size: 0.1, alpha: fade(u, 0.2, 0.9) })
      f.tone.set(s.color)
    })
    s.put('glow', 0.1, s.wind + 0.2, (u, age, m, f) => {
      m.position.copy(s.eye).addScaledVector(s.dir, 0.14).y += 0.09
      m.scale.setScalar(0.5 + 0.8 * u + 0.08 * Math.sin(age * 25))
      s.face(m)
      f.alpha = 1.1 * u
      f.tone.set('#c58cff')
    })
    for (let i = 0; i < 2; i++)
      s.put('orb', s.wind * 0.4, s.end, (u, _, m, f) => {
        m.position.copy(s.feet).y += 0.95
        m.scale.set(0.72 + 0.2 * i, 1.22 + 0.15 * i, 0.72 + 0.2 * i)
        Object.assign(f, { spin: i ? -3 : 4, hollow: 1, alpha: 0.4 * fade(u, 0.15, 0.7) })
        f.tone.set(i ? '#ff9ac4' : s.color)
      })
    s.put('column', s.hit - 0.05, s.end, (u, _, m, f) => {
      m.position.copy(s.feet)
      m.scale.set(1.5 + u, 5, 1.5 + u)
      Object.assign(f, { alpha: 0.2 * (1 - u), hot: 0.2 })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dirt: 0.9, dome: 0.4 })
    petals(s, s.to, s.radius * 0.7, s.hit, { tone: '#a6ffd6', edge: '#ffb8d6', high: 0.9 })
  },

  kunai(s) {
    for (let i = -1; i <= 1; i++) thrown(s, 'kunai', i, 0.55 * i, 0)
    shockwave(s, () => strikeFrom(s, 1), s.color, 0.8)
  },
  'lightning-blade'(s) {
    palmStorm(s, { tone: '#3fc4ff', arcs: 1.35 })
    trail(s, s.color)
    // The hound: a low body of lightning that leads the run.
    s.put('storm', s.wind * 0.42, s.hit + 0.12, (u, age, m, f) => {
      const lead = smooth(age, s.wind * 0.45, s.hit)
      m.position.copy(s.from).addScaledVector(s.dir, -0.6 + lead * (s.span - 1.6))
      m.position.y += 0.75 + 0.16 * Math.sin(age * 21)
      m.rotation.set(0, s.yaw, 0)
      Object.assign(f, {
        k: 1.12,
        len: 2.6,
        size: 0.36,
        sway: 0.2,
        alpha: 1.1 * fade(u, 0.15, 0.85),
      })
      f.tone.set('#2f9dff')
      f.edge.set('#eaffff')
    })
    s.put('arcs', s.hit, s.hit + 0.55, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.8
      Object.assign(f, { fan: 1, len: 3.6, wide: 0.065, sway: 0.6, alpha: 1 - u })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius)
  },
  'water-dragon'(s) {
    s.put('petals', 0.2, s.wind + 0.3, (u, _, m, f) => {
      m.position.copy(s.at(0.8))
      Object.assign(f, {
        k: u,
        spread: 2,
        rise: 4.4,
        drop: 4,
        size: 0.11,
        hot: 0.2,
        spin: 2,
        sway: 0,
      })
      f.tone.set('#58b9f2')
      f.edge.set('#e9fbff')
    })
    s.put('column', 0.3, s.wind + 0.3, (u, _, m, f) => {
      m.position.copy(s.at(0.8))
      m.scale.set(0.85, 3.4 * smooth(u, 0, 0.5), 0.85)
      Object.assign(f, { alpha: 0.7 * fade(u, 0.2, 0.7), hot: 0.5 })
      f.tone.set(s.color)
    })
    s.put('water', s.wind - 0.28, s.hit + 0.28, (_, age, m, f) => {
      const go = clamp((age - s.wind + 0.28) / (s.hit - s.wind + 0.28))
      v.copy(s.at(1.2, 3.4 - 1.2 * go)).y += 0.3 + 3 * smooth(go, 0, 0.4)
      w.copy(s.to).setY(s.to.y + 0.7 + 2.6 * Math.sin(pi * clamp(go * 0.9)))
      m.position.copy(v)
      m.lookAt(w)
      Object.assign(f, {
        k: 1.12,
        len: Math.max(1.4, v.distanceTo(w) * smooth(go, 0, 1)),
        size: 0.62 * smooth(go, 0, 0.25),
        sway: 0.8,
        alpha: 1 - smooth(age, s.hit, s.hit + 0.28),
      })
      f.tone.set('#1c6fb8')
      f.edge.set('#dff8ff')
    })
    for (const [r, size] of [
      [1, 0.2],
      [0.55, 0.34],
    ])
      s.put('petals', s.hit, s.end, (u, _, m, f) => {
        m.position.copy(s.to)
        Object.assign(f, {
          k: u,
          spread: s.radius * r,
          rise: 9 * (1.3 - r * 0.5),
          drop: 9,
          size,
          spin: 3,
          hot: 0.22,
          sway: 0.05,
          alpha: 0.85,
        })
        f.tone.set('#5fbdf5')
        f.edge.set('#f2fdff')
      })
    boom(s, s.to, s.radius, { dirt: 0, crater: 0.4 })
  },
  kamui(s) {
    s.put('glow', 0.1, s.hit, (u, _, m, f) => {
      m.position.copy(s.eye).addScaledVector(s.dir, 0.15)
      m.position.x += s.dir.z * 0.04
      m.position.z -= s.dir.x * 0.04
      m.scale.setScalar(0.36)
      s.face(m)
      f.alpha = fade(u, 0.15, 0.85)
      f.tone.set('#ff4338')
    })
    const core = () => strikeFrom(s, 1.5)
    s.put('swirl', s.wind, s.hit + 0.05, (u, age, m, f) => {
      m.position.copy(core())
      s.face(m)
      m.scale.setScalar(8 * smooth(u, 0, 0.25) * (1 - smooth(age, s.hit - 0.22, s.hit + 0.04)))
      Object.assign(f, { k: 0.4 + 1.6 * u, alpha: smooth(u, 0, 0.12) })
      f.tone.set(s.color)
    })
    s.put('burst', s.wind, s.hit, (u, _, m, f) => {
      m.position.copy(core())
      Object.assign(f, {
        k: u * 2,
        inward: 1,
        spread: s.radius * 0.75,
        size: 0.17,
        alpha: fade(u, 0.1, 0.95),
      })
      f.tone.set(s.color)
    })
    s.put('rubble', s.wind, s.hit, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        k: 1 - u,
        spread: s.radius * 0.55,
        rise: 3,
        drop: 0.6,
        size: 0.24,
        spin: 12,
        sway: 0,
        hot: 0,
      })
      f.tone.set(s.soil)
      f.edge.set(s.soil).multiplyScalar(0.5)
    })
    boom(s, s.to, s.radius, { dirt: 0, dome: 0.8 })
  },

  shuriken(s) {
    for (let i = -2; i <= 2; i++) thrown(s, 'shuriken', i, 1.1 * i, 38)
    shockwave(s, () => strikeFrom(s, 1), '#ff9a8a', 0.8)
  },
  'crow-genjutsu'(s) {
    const cloud = (t0, t1, at, more) =>
      s.put('crows', t0, t1, (u, _, m, f) => {
        m.position.copy(at())
        m.rotation.y = s.yaw
        Object.assign(f, { k: u, size: 0.5, alpha: 1 - smooth(u, 0.88, 1) }, more)
        f.tone.set(s.color)
      })
    s.put('glow', 0.05, s.hit, (u, _, m, f) => {
      m.position.copy(s.eye).addScaledVector(s.dir, 0.15)
      m.scale.setScalar(0.42)
      s.face(m)
      f.alpha = fade(u, 0.15, 0.8)
      f.tone.set('#ff2020')
    })
    s.fadeBody(s.wind * 0.8, s.hit + 0.15)
    cloud(s.wind * 0.55, s.hit + 0.1, () => v.copy(s.from).setY(s.from.y + 1.1), {
      len: s.span,
      spread: 1.5,
      rise: 0.4,
    })
    cloud(s.wind * 0.7, s.hit + 0.35, () => v.copy(s.from).setY(s.from.y + 0.9), {
      len: s.span,
      spread: 2.4,
      rise: 1.2,
      size: 0.38,
    })
    cloud(s.hit - 0.15, s.end, () => strikeFrom(s, 1), {
      len: 0,
      spread: 2.6,
      inward: 1,
      rise: 2.4,
    })
    s.put('burst', s.hit, s.hit + 0.6, (u, _, m, f) => {
      m.position.copy(strikeFrom(s, 1))
      Object.assign(f, { k: u, spread: 3, size: 0.18 })
      f.tone.set('#ff2f2f')
    })
    s.put('ring', s.hit, s.hit + 0.6, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.08
      m.scale.setScalar(s.radius)
      f.k = u
      f.tone.set('#ff2f2f')
    })
  },
  amaterasu(s) {
    s.put('glow', 0.05, s.hit + 0.2, (u, _, m, f) => {
      m.position.copy(s.eye).addScaledVector(s.dir, 0.15)
      m.scale.setScalar(0.45)
      s.face(m)
      f.alpha = fade(u, 0.2, 0.8)
      f.tone.set('#ff1f2f')
    })
    s.put('blackflame', s.hit - 0.05, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      const grow = smooth(u, 0, 0.16)
      Object.assign(f, {
        spread: s.radius * 0.55 * grow,
        rise: 4.4 * grow,
        size: 2 * grow,
        alpha: 1 - smooth(u, 0.75, 1),
      })
      f.tone.set('#6a35c9')
    })
    s.put('blackflame', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      const grow = smooth(u, 0.05, 0.3)
      Object.assign(f, {
        spread: s.radius * grow,
        rise: 1.7 * grow,
        size: 1.25 * grow,
        alpha: 1 - smooth(u, 0.7, 1),
      })
      f.tone.set('#8b3fe0')
    })
    s.put('crack', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.035
      m.scale.setScalar(s.radius)
      Object.assign(f, {
        k: smooth(u, 0, 0.15),
        hot: 0.5 * (1 - u),
        alpha: 1 - smooth(u, 0.7, 1),
        seed: s.seed,
      })
      f.tone.set('#7a2fe0')
    })
    s.put('ring', s.hit, s.hit + 0.6, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.08
      m.scale.setScalar(s.radius * 1.2)
      f.k = u
      f.tone.set('#8b3fe0')
    })
  },
  totsuka(s) {
    gather(s, { size: 0.7, tone: '#ff4326' })
    s.put('flame', 0.1, s.end - 0.2, (u, _, m, f) => {
      m.position.copy(s.feet)
      Object.assign(f, { spread: 1.5, rise: 3.6, size: 1, alpha: 0.5 * fade(u, 0.2, 0.75) })
      f.tone.set('#ff2a12')
      f.edge.set('#ffb067')
    })
    s.prop('susanoo', 0.12, s.end - 0.1, (u, age, m) => {
      const on = smooth(u, 0, 0.22) * (1 - smooth(u, 0.82, 1))
      m.position.copy(s.feet)
      m.rotation.y = s.yaw
      m.scale.setScalar(0.6 + 0.4 * on)
      const { arm, lights, spirit } = m.userData
      spirit.visible = on > 0.03
      spirit.position.y = 2.1 + 0.06 * Math.sin(age * 3)
      const cut = smooth(age, s.wind, s.hit + 0.08)
      arm.rotation.set(-0.18 + 0.3 * cut, lerp(-1.75, 1.35, cut), 0, 'YXZ')
      for (const light of lights) {
        light.userData.fx.alpha = on
        light.userData.fx.tone.set('#ff3a1c')
        light.userData.fx.edge.set('#ffd58c')
      }
    })
    s.put('slash', s.wind, s.hit + 0.34, (u, _, m, f) => {
      m.position.copy(s.feet).y += 2.1
      m.rotation.set(0.24, s.yaw, 0, 'YXZ')
      m.scale.set(-9, 9, 9)
      f.k = 1 - (1 - u) ** 1.4
      f.tone.set(s.color)
    })
    s.put('flame', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        spread: s.radius * 0.5,
        rise: 2.2 * (1 - u),
        size: 1.5 * (1 - 0.6 * u),
        alpha: 1 - smooth(u, 0.4, 1),
      })
      f.tone.set('#ff2a12')
      f.edge.set('#ffc77a')
    })
    boom(s, s.to, s.radius * 0.8, { dome: 0.5 })
  },

  'low-kick'(s) {
    swing(s, {
      r: 1.5,
      y: [0.42, 1.05, 1.65][s.step],
      tilt: [0.05, 0.12, 0.3][s.step],
      back: true,
      tone: '#cfe9ff',
    })
    shockwave(s, mark(s, [0.45, 1.1, 1.6][s.step]), s.color, 0.95)
  },
  'wire-dash'(s) {
    s.hold('cutter', 0.1, s.end)
    s.hold('cutter', 0.1, s.end, true)
    for (const side of [-1, 1])
      s.put('bolt', 0.06, s.wind * 0.8, (u, _, m, f) => {
        v.copy(s.feet).y += 1
        v.x += s.dir.z * side * 0.22
        v.z -= s.dir.x * side * 0.22
        w.copy(s.to).y += 2.6
        w.x += s.dir.z * side * 1.8
        w.z -= s.dir.x * side * 1.8
        m.position.copy(v)
        m.lookAt(w)
        Object.assign(f, {
          len: v.distanceTo(w) * smooth(u, 0, 0.18),
          wide: 0.014,
          sway: 0,
          alpha: 2 * (1 - smooth(u, 0.8, 1)),
        })
        f.tone.set('#dfe9f2')
      })
    s.put('burst', 0.12, s.hit, (u, _, m, f) => {
      m.position.copy(s.feet).addScaledVector(s.dir, -0.5)
      m.position.y += 0.9
      Object.assign(f, { k: u, spread: 1.3, size: 0.34, alpha: 0.55 * (1 - u) })
      f.tone.set('#dce8f0')
    })
    for (let i = 0; i < 3; i++)
      s.put('slash', s.wind * 0.55 + i * 0.09, s.wind * 0.55 + i * 0.09 + 0.3, (u, _, m, f) => {
        m.position.copy(s.feet).y += 1.1
        m.rotation.set(0, s.yaw + i * 1.9, 0.5 - i * 0.55, 'YXZ')
        m.scale.setScalar(1.9)
        Object.assign(f, { k: u, seed: i })
        f.tone.set('#eaf6ff')
      })
    boom(s, s.to, s.radius, { dome: 0, crater: 0, dirt: 0.5 })
  },
  'crystal-fist'(s) {
    gather(s, { size: 0.6 })
    s.put('crystal', 0.12, s.hit + 0.3, (u, _, m, f) => {
      m.position.copy(s.hand)
      m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
      m.scale.set(0.36, 0.4, 0.36)
      f.k = fade(u, 0.3, 0.8)
      f.tone.set(s.color)
    })
    const count = 11
    for (let i = 0; i < count; i++) {
      const u0 = (i + 1) / count
      s.put('crystal', s.wind + u0 * (s.hit - s.wind), s.end, (u, _, m, f) => {
        const side = Math.sin(i * 2.7) * (0.3 + 0.55 * u0)
        m.position.copy(s.at(0.7 + u0 * (s.span - 0.7), side))
        m.position.y -= 0.12
        m.rotation.set(0.35 * Math.sin(i * 4), i * 1.9, 0.42 * Math.sin(i * 2.7))
        const h = (0.8 + 2.1 * u0) * (0.8 + 0.25 * Math.sin(i * 5))
        m.scale.set(0.55 + 0.6 * u0, h, 0.55 + 0.6 * u0)
        f.k = smooth(u, 0, 0.09) * (1 - smooth(u, 0.8, 1))
        f.tone.set(s.color)
      })
    }
    s.put('shards', s.hit, s.hit + 0.9, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        k: u,
        spread: s.radius,
        rise: 6,
        drop: 6,
        size: 0.2,
        spin: 15,
        sway: 0,
        hot: 0.6,
      })
      f.tone.set(s.color)
      f.edge.set('#ffffff')
    })
    boom(s, s.to, s.radius, { dome: 0.35, dirt: 0.8 })
  },
  'female-titan'(s) {
    s.put('glow', 0.3, s.wind, (u, _, m, f) => {
      m.position.copy(s.hand)
      m.scale.setScalar(0.3 + 0.8 * u)
      s.face(m)
      f.alpha = u
      f.tone.set(s.color)
    })
    const spot = s.at(Math.max(1.8, s.span - 5.2), 0).clone()
    // Transformation: one yellow bolt out of a clear sky.
    s.put('bolt', s.wind - 0.05, s.wind + 0.4, (u, _, m, f) => {
      m.position.copy(spot)
      m.rotation.x = -pi / 2
      Object.assign(f, { len: 20, wide: 0.42, sway: 1.2, alpha: 1 - u * u })
      f.tone.set(s.color)
    })
    s.put('column', s.wind - 0.05, s.wind + 0.45, (u, _, m, f) => {
      m.position.copy(spot)
      m.scale.set(2.8 * (1 - u), 20, 2.8 * (1 - u))
      Object.assign(f, { alpha: 1.3 * (1 - u), hot: 0.9 })
      f.tone.set(s.color)
    })
    s.put('arcs', s.wind, s.wind + 0.8, (u, _, m, f) => {
      m.position.copy(spot).y += 3.5
      Object.assign(f, { fan: 1, len: 6, wide: 0.1, sway: 0.9, alpha: 1 - u })
      f.tone.set(s.color)
    })
    const steam = (t0, t1, alpha) =>
      s.put('flame', t0, t1, (u, _, m, f) => {
        m.position.copy(spot).y += 0.4
        Object.assign(f, { spread: 2.2, rise: 7, size: 2.8, alpha: alpha * fade(u, 0.15, 0.5) })
        f.tone.set('#b9ae9a')
        f.edge.set('#fff6df')
      })
    steam(s.wind, s.hit, 0.3)
    s.fadeBody(s.wind, s.end - 0.12)
    s.prop('giant', s.wind + 0.02, s.end - 0.05, (u, age, m) => {
      const t = clamp((age - s.wind) / (s.hit - s.wind))
      const gone = smooth(age, s.end - 0.5, s.end - 0.05)
      const size = 0.78 * (0.5 + 0.5 * smooth(t, 0, 0.18)) * (1 - 0.5 * gone)
      const swing = smooth(t, 0.66, 0.98)
      m.userData.move(age, 1, swing, t * 1.04 + Math.max(0, age - s.hit) * 0.7)
      // Its own root stands a metre to the side and seven ahead.
      m.rotation.y = s.yaw
      m.position.copy(spot)
      m.position.x -= (s.dir.x * 7.4 - s.dir.z * 1) * size
      m.position.z -= (s.dir.z * 7.4 + s.dir.x * 1) * size
      m.position.y -= 7 * gone
      m.scale.setScalar(size)
    })
    steam(s.end - 0.7, s.end, 0.6)
    boom(s, spot.clone(), 5, { t: s.wind, dome: 0.8, dirt: 0.8 })
    boom(s, s.to, s.radius, { dirt: 1.5 })
  },

  // The fifth power of each character.
  'sky-rift'(s) {
    const tone = s.color
    s.saber('katana-male', 0, s.end)
    trail(s, tone)
    // The cut stays in the air, then opens.
    s.put('bolt', s.wind * 0.42, s.hit + 0.5, (u, _, m, f) => {
      m.position.copy(s.from).y += 1.15
      m.rotation.set(0, s.yaw, 0)
      Object.assign(f, {
        len: s.span + 1.5,
        wide: 0.03 + 0.05 * u,
        sway: 0.03,
        alpha: 0.7 * fade(u, 0.1, 0.35),
      })
      f.tone.set(tone)
    })
    for (let i = 0; i < 7; i++)
      s.put('slash', s.hit + 0.045 * i, s.hit + 0.045 * i + 0.4, (u, _, m, f) => {
        m.position.lerpVectors(s.from, s.to, (i + 0.5) / 7).y += 1.1 + 0.4 * Math.sin(i * 2)
        m.rotation.set(0.4 * Math.sin(i * 3), s.yaw + i * 1.1, 0.7 * Math.cos(i * 2.3), 'YXZ')
        m.scale.setScalar(2.1 + 0.5 * Math.sin(i))
        Object.assign(f, { k: 1 - (1 - u) ** 2, seed: i })
        f.tone.set(i % 2 ? '#ffffff' : tone)
      })
    boom(s, s.to, s.radius, { dome: 0.5 })
  },
  'ember-dance'(s) {
    s.saber('katana-female', 0, s.end)
    for (let i = 0; i < 3; i++)
      s.put('slash', 0.1 + i * 0.13, s.hit + 0.25 + i * 0.1, (u, age, m, f) => {
        m.position.copy(s.feet).y += 0.6 + i * 0.5
        m.rotation.set(0.12 * (i - 1), s.yaw - age * 15 + i * 2.1, 0, 'YXZ')
        m.scale.setScalar(1.7 + i * 0.35 + 1.2 * u)
        Object.assign(f, { k: 0.8, alpha: fade(u, 0.15, 0.6), seed: i })
        f.tone.set(i === 1 ? '#ffd27a' : s.color)
      })
    // Twelve fires walk outward in a ring.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * pi
      s.put('flame', s.hit - 0.12 + 0.012 * i, s.end, (u, _, m, f) => {
        const r = s.radius * (0.3 + 0.62 * (1 - (1 - clamp(u * 2.2)) ** 2))
        const turn = a + u * 1.3
        m.position.copy(s.to)
        m.position.x += Math.cos(turn) * r
        m.position.z += Math.sin(turn) * r
        Object.assign(f, {
          spread: 0.55,
          rise: 2.4 * (1 - 0.6 * u),
          size: 1.15 * (1 - 0.6 * u),
          alpha: 0.9 * (1 - smooth(u, 0.5, 1)),
        })
        f.tone.set('#ff4f16')
        f.edge.set('#ffe08a')
      })
    }
    boom(s, s.to, s.radius, { dome: 0.35, dirt: 0.6 })
  },
  'beast-bomb'(s) {
    const above = (m) => m.copy(s.hand).setY(s.hand.y + 0.75)
    const place = (age, m) => {
      const go = clamp((age - s.wind) / (s.hit - s.wind))
      if (go <= 0) above(m)
      else m.lerpVectors(above(v), strikeFrom(s, 1.4), go)
    }
    for (const [tone, spread, seed] of [
      ['#ff4b5c', 2.6, 0],
      ['#5b8cff', 2.1, 9],
    ])
      s.put('burst', 0.04, s.wind, (u, _, m, f) => {
        above(m.position)
        Object.assign(f, {
          k: (u * 2) % 1,
          inward: 1,
          spread,
          size: 0.17,
          seed,
          alpha: fade(u, 0.15, 0.9),
        })
        f.tone.set(tone)
      })
    s.put('orb', 0.1, s.hit, (_, age, m, f) => {
      place(age, m.position)
      m.rotation.set(age * 5, age * 8, 0)
      m.scale.setScalar(0.42 * smooth(age, 0.1, s.wind * 0.85))
      Object.assign(f, { spin: 14, hot: 0.12, alpha: 1.4 })
      f.tone.set('#2a1048')
      f.edge.set('#c79bff')
    })
    s.put('orb', 0.2, s.hit, (_, age, m, f) => {
      place(age, m.position)
      m.scale.setScalar(0.54 * smooth(age, 0.2, s.wind))
      Object.assign(f, { spin: -9, hollow: 1, alpha: 0.8 })
      f.tone.set('#ff5470')
    })
    s.put('arcs', 0.35, s.hit, (_, age, m, f) => {
      place(age, m.position)
      Object.assign(f, { fan: 1, len: 0.95, wide: 0.03, sway: 0.4, alpha: 0.9, seed: s.seed })
      f.tone.set(s.color)
    })
    s.put('column', s.hit, s.hit + 0.9, (u, _, m, f) => {
      m.position.copy(s.to)
      m.scale.set(s.radius * 0.5 * (1 - 0.7 * u), 24, s.radius * 0.5 * (1 - 0.7 * u))
      Object.assign(f, { alpha: 1.1 * (1 - u) ** 1.5, hot: 0.7 })
      f.tone.set('#a86bff')
    })
    for (let i = 0; i < 3; i++)
      s.put('ring', s.hit + 0.1 * i, s.hit + 0.9 + 0.1 * i, (u, _, m, f) => {
        m.position.copy(s.to).y += 0.3 + i * 1.6
        m.scale.setScalar(s.radius * (1.5 - 0.3 * i))
        f.k = 1 - (1 - u) ** 2
        f.tone.set(i % 2 ? '#ff6b86' : s.color)
      })
    boom(s, s.to, s.radius, { dirt: 1.4, tone: '#a86bff', edge: '#ffd5e4' })
  },
  'chidori-stream'(s) {
    s.put('burst', 0.02, s.wind, (u, _, m, f) => {
      m.position.copy(s.feet).y += 1
      Object.assign(f, { k: u, inward: 1, spread: 2, size: 0.1, alpha: fade(u, 0.2, 0.9) })
      f.tone.set(s.color)
    })
    for (let i = 0; i < 4; i++)
      s.put('arcs', s.wind * 0.35 + i * 0.05, s.end, (u, _, m, f) => {
        m.position.copy(s.feet).y += 0.15 + 0.5 * i
        m.scale.y = i ? 0.45 : 0.08
        Object.assign(f, {
          fan: 1,
          len: s.radius * (0.25 + 0.8 * smooth(u, 0.05, 0.35)) * (1 - 0.12 * i),
          wide: 0.05,
          sway: 0.75,
          alpha: 1 - smooth(u, 0.45, 1),
          seed: s.seed + i * 7,
        })
        f.tone.set(i % 2 ? '#ffffff' : '#7fa2ff')
      })
    s.put('orb', s.wind * 0.5, s.hit + 0.35, (u, _, m, f) => {
      m.position.copy(s.feet).y += 0.95
      m.scale.set(0.8 + 1.4 * u, 1.3 + u, 0.8 + 1.4 * u)
      Object.assign(f, { spin: 18, hollow: 1, alpha: 0.6 * fade(u, 0.2, 0.6) })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dirt: 0.5, dome: 0.4 })
  },
  'boulder-throw'(s) {
    const lift = (age) => smooth(age, s.wind * 0.18, s.wind * 0.7)
    s.put('crack', s.wind * 0.15, s.end, (u, age, m, f) => {
      m.position.copy(s.from).y += 0.035
      m.scale.setScalar(1.9)
      Object.assign(f, { k: clamp(age / 0.3), alpha: 1 - smooth(u, 0.6, 1), hot: 0.2 })
      f.tone.set(s.color)
    })
    s.put('rock', s.wind * 0.18, s.hit, (_, age, m, f) => {
      const go = clamp((age - s.wind) / (s.hit - s.wind))
      const up = w.copy(s.hand).setY(lerp(s.feet.y - 0.6, s.hand.y + 1.05, lift(age)))
      if (go > 0) up.lerp(v.copy(s.to).setY(s.to.y + 0.8), go).y += 2.2 * Math.sin(pi * go)
      m.position.copy(up)
      m.rotation.set(go * 7 + age, age * 0.7, go * 3)
      m.scale.setScalar(0.42 * smooth(age, s.wind * 0.18, s.wind * 0.45))
      f.hot = 0
      f.tone.set('#5b4632')
    })
    s.put('rubble', s.wind * 0.2, s.wind + 0.6, (u, _, m, f) => {
      m.position.copy(s.from)
      Object.assign(f, {
        k: u,
        spread: 1.7,
        rise: 4,
        drop: 4.5,
        size: 0.13,
        spin: 12,
        hot: 0,
        sway: 0,
      })
      f.tone.set(s.soil)
      f.edge.set(s.soil).multiplyScalar(0.55)
    })
    boom(s, s.to, s.radius, { dirt: 1.7, dome: 0.25 })
    petals(s, s.to, s.radius * 0.5, s.hit, { high: 0.5 })
  },
  'purple-lightning'(s) {
    palmStorm(s, { tone: '#a26bff', edge: '#f4e6ff', arcs: 1.2, end: s.hit + 0.3 })
    for (let i = 0; i < 3; i++)
      s.put('bolt', s.wind + 0.02 * i, s.hit + 0.4 + 0.05 * i, (u, _, m, f) => {
        const start = s.release ?? s.hand
        m.position.copy(start)
        m.lookAt(strikeFrom(s, 0.9))
        Object.assign(f, {
          len: Math.max(1, start.distanceTo(s.to)),
          wide: i ? 0.07 : 0.2,
          sway: i ? 0.8 : 0.16,
          alpha: 1 - u * u,
          seed: s.seed + i * 5,
        })
        f.tone.set(i ? s.color : '#efe0ff')
      })
    s.put('arcs', s.hit, s.hit + 0.8, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.6
      Object.assign(f, { fan: 1, len: s.radius, wide: 0.07, sway: 0.8, alpha: 1 - u })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius)
  },
  'phoenix-fire'(s) {
    const lips = (m) => m.copy(s.eye).addScaledVector(s.dir, 0.25)
    for (let i = 0; i < 6; i++) {
      const side = (i % 2 ? 1 : -1) * (0.8 + 0.7 * (i >> 1))
      const t0 = s.wind - 0.2 + i * 0.045,
        t1 = s.hit - 0.1 + i * 0.04
      const a = i * 1.9
      const spot = (u, m) => {
        lips(m)
        w.copy(s.to).y += 0.9
        w.x += Math.cos(a) * s.radius * 0.36
        w.z += Math.sin(a) * s.radius * 0.36
        m.lerp(w, u)
        const bow = Math.sin(pi * u) * side * 1.7
        m.x += s.dir.z * bow
        m.z -= s.dir.x * bow
        m.y += Math.sin(pi * u) * (0.8 + 0.3 * i)
      }
      s.put('orb', t0, t1, (u, _, m, f) => {
        spot(u, m.position)
        m.scale.setScalar(0.18 + 0.2 * smooth(u, 0, 0.3))
        Object.assign(f, { spin: 9, hot: 1, alpha: 1.3 })
        f.tone.set('#ff5a18')
        f.edge.set('#ffe69a')
      })
      s.put('flame', t0, t1 + 0.55, (u, age, m, f) => {
        const go = clamp((age - t0) / (t1 - t0))
        spot(go, m.position)
        const out = clamp((age - t1) / 0.55)
        Object.assign(f, {
          spread: 0.28 + 0.9 * out,
          rise: 0.9 + out,
          size: 0.75 + 0.9 * out,
          alpha: 1 - out,
        })
        f.tone.set('#ff4a10')
        f.edge.set('#ffd768')
      })
    }
    boom(s, s.to, s.radius, { dome: 0.4 })
  },
  'crystal-bloom'(s) {
    gather(s, { size: 0.7 })
    gather(s, { size: 0.7, hand: 'off' })
    for (let i = 0; i < 26; i++) {
      const ring = i < 9 ? 0 : 1
      const a = ring ? ((i - 9) / 17) * 2 * pi : (i / 9) * 2 * pi
      const r = ring ? 0.8 : 0.42
      const at = s.hit - 0.1 + 0.1 * ring + 0.004 * i
      s.put('crystal', at, s.end, (u, _, m, f) => {
        const jag = Math.sin(i * 5.3)
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * s.radius * (r + 0.05 * jag)
        m.position.z += Math.sin(a) * s.radius * (r + 0.05 * jag)
        m.position.y -= 0.15
        // Each spike leans away from her.
        m.rotation.set(0.6 * Math.sin(a), 0, -0.6 * Math.cos(a))
        const size = 0.55 + 0.3 * ring + 0.15 * jag
        m.scale.set(size, 1.7 + 1.1 * ring + 0.6 * jag, size)
        f.k = smooth(u, 0, 0.08) * (1 - smooth(u, 0.8, 1))
        f.tone.set(s.color)
      })
    }
    s.put('shards', s.hit, s.hit + 1, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        k: u,
        spread: s.radius,
        rise: 7,
        drop: 7,
        size: 0.22,
        spin: 14,
        sway: 0,
        hot: 0.6,
      })
      f.tone.set(s.color)
      f.edge.set('#ffffff')
    })
    boom(s, s.to, s.radius, { dome: 0.3, dirt: 0.8 })
  },
}

function thrown(s, name, i, side, spin) {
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
