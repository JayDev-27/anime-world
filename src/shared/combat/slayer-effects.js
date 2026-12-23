import {
  boom,
  c,
  clamp,
  fade,
  gather,
  lerp,
  lunge,
  mark,
  petals,
  pi,
  shockwave,
  smooth,
  swing,
  trail,
  v,
  w,
} from './strokes.js'

// What the valley's thirteen fighters do, written like effects.js. Every
// fighter has an element. The strokes below draw it, and each attack arranges
// them: wheels round the body, crescents that fly, beasts that chase.
const feet = (s) => s.feet
const goal = (s) => s.to
// Beside the line of attack: `ahead` 0 to 1, `side` in metres to the right.
const along = (s, m, ahead, side = 0, up = 0) => {
  m.position.lerpVectors(s.from, s.to, ahead)
  m.position.x += s.dir.z * side
  m.position.z -= s.dir.x * side
  m.position.y += up
}

// Water drops, embers, petals or splinters thrown from one place.
function spray(
  s,
  at,
  r,
  t,
  { tone, edge = '#ffffff', size = 0.11, rise = 5, span = 0.9, hot = 0.35 },
) {
  s.put('shards', t, t + span, (u, _, m, f) => {
    m.position.copy(at(s))
    m.position.y += 0.3
    Object.assign(f, { k: u, spread: r, rise, drop: rise * 1.25, size, spin: 7, sway: 0, hot })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
function blaze(
  s,
  at,
  r,
  t0,
  t1,
  { tone = s.color, edge = '#ffc23c', rise = 2.4, size = 1.3, alpha = 1 } = {},
) {
  s.put('flame', t0, t1, (u, _, m, f) => {
    m.position.copy(at(s))
    Object.assign(f, {
      spread: r * smooth(u, 0, 0.2),
      rise: rise * (1 - 0.6 * u),
      size: size * (1 - 0.5 * u),
      alpha: alpha * fade(u, 0.08, 0.5),
    })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
const fog = (s, at, r, t0, t1, tone = '#cfe9ea', alpha = 0.2) =>
  blaze(s, at, r, t0, t1, { tone, edge: '#ffffff', rise: 1.1, size: r * 0.6, alpha })
function sparks(s, at, r, t0, t1, tone = s.color, wide = 0.05) {
  s.put('arcs', t0, t1, (u, _, m, f) => {
    m.position.copy(at(s))
    m.position.y += 0.7
    Object.assign(f, { fan: 1, len: r, wide, sway: 0.6, alpha: 1 - u * u, seed: s.seed })
    f.tone.set(tone)
  })
}

// Arcs that keep turning. `tilt` 0 lies level, a quarter turn stands upright.
function wheel(
  s,
  {
    at = feet,
    n = 3,
    r = 2,
    y = 1.1,
    tilt = 0,
    fan = 0,
    turns = 14,
    t0 = 0.1,
    t1 = s.hit + 0.3,
    tones = [s.color, '#ffffff'],
    k = 0.72,
    alpha = 1.3,
    grow = 0,
    climb = 0,
  },
) {
  // Two bands of light to every arc, so it reads as a body and not as a line.
  for (let i = 0; i < 2 * n; i++) {
    const arc = i >> 1,
      inner = i % 2
    s.put('slash', t0 + 0.02 * arc, t1, (u, age, m, f) => {
      m.position.copy(at(s))
      m.position.y += y + climb * arc
      m.rotation.set(0, s.yaw, tilt + fan * (arc - (n - 1) / 2), 'YXZ')
      m.rotateY(age * turns * (climb && arc % 2 ? 1.2 : 1) + (arc * 2 * pi) / n - 0.12 * inner)
      m.scale.setScalar(r * (1 - 0.05 * arc) * (inner ? 0.84 : 1) * (1 + grow * u))
      Object.assign(f, {
        k,
        alpha: alpha * (inner ? 0.75 : 1) * fade(u, 0.1, 0.7),
        seed: i + s.seed,
      })
      f.tone.set(tones[(arc + inner) % tones.length])
    })
  }
}
// Crescents that leave the blade.
function crescents(
  s,
  { n = 3, gap = 0.9, r = 1.4, lean = 0.7, tones = [s.color], y = 1.05, wait = 0.03, grow = 1 },
) {
  for (let i = 0; i < n; i++) {
    const side = i - (n - 1) / 2
    s.put('slash', s.wind + wait * i, s.hit + 0.12, (u, _, m, f) => {
      along(s, m, u, side * gap * Math.sin(pi * (0.25 + 0.5 * u)), y)
      m.rotation.set(0, s.yaw, side * lean + 0.2, 'YXZ')
      m.scale.setScalar(r * (0.6 + grow * u))
      Object.assign(f, { k: 0.62, alpha: fade(u, 0.08, 0.88), seed: i })
      f.tone.set(tones[i % tones.length])
    })
  }
}
// Many cuts where the target stands, one after the other.
function flurry(
  s,
  {
    at = goal,
    n = 6,
    r = s.radius * 0.6,
    t = s.hit - 0.05,
    span = 0.5,
    tones = [s.color, '#ffffff'],
    y = 1,
  },
) {
  for (let i = 0; i < n; i++) {
    const t0 = t + (span * i) / n
    s.put('slash', t0, t0 + 0.24, (u, _, m, f) => {
      const a = i * 2.4 + s.seed
      m.position.copy(at(s))
      m.position.x += 0.25 * r * Math.cos(a)
      m.position.z += 0.25 * r * Math.sin(a)
      m.position.y += y + 0.3 * Math.sin(i * 1.9)
      m.rotation.set(0.5 * Math.sin(a), a, 1.1 * Math.cos(i * 1.7), 'YXZ')
      m.scale.set(i % 2 ? r : -r, r, r)
      Object.assign(f, { k: 1 - (1 - u) ** 1.6, seed: i })
      f.tone.set(tones[i % tones.length])
    })
  }
}
// The line a body leaves when it is too fast to see.
function rush(s, { tone = s.color, wide = 0.12, sway = 0.05, t0 = s.wind - 0.12, y = 1 }) {
  s.put('bolt', t0, s.hit + 0.4, (u, age, m, f) => {
    m.position.copy(s.from).setY(s.from.y + y)
    m.rotation.set(0, s.yaw, 0)
    const go = clamp((age - t0) / (s.hit - t0))
    Object.assign(f, {
      len: Math.max(0.3, (s.span + 1) * go),
      wide,
      sway,
      alpha: 1 - smooth(u, 0.4, 1),
    })
    f.tone.set(tone)
  })
  trail(s, tone)
}
// A long body of water, fire, lightning or scales that swims to the target.
function beast(
  s,
  {
    kind = 'water',
    tone,
    edge = '#ffffff',
    size = 0.5,
    side = 0,
    high = 1.6,
    bend = 1,
    t0 = s.wind - 0.25,
    t1 = s.hit + 0.25,
  },
) {
  s.put(kind, t0, t1, (_, age, m, f) => {
    const go = clamp((age - t0) / (s.hit - t0))
    const tail = Math.max(0, go * 1.25 - 0.6)
    const spot = (q, k) => {
      q.lerpVectors(s.from, s.to, k)
      const out = side * Math.sin(pi * k)
      q.x += s.dir.z * out
      q.z -= s.dir.x * out
      q.y += 0.9 + high * Math.sin(pi * k) * (0.7 + 0.3 * Math.sin(age * 9))
      return q
    }
    spot(v, tail)
    spot(w, go)
    m.position.copy(v)
    m.lookAt(w)
    Object.assign(f, {
      k: 1.12,
      len: Math.max(1.2, v.distanceTo(w)),
      size: size * smooth(go, 0, 0.2),
      sway: 0.75 * bend,
      alpha: 1 - smooth(age, s.hit, t1),
    })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
// One coil that stands round a place and closes.
function coil(
  s,
  { at = goal, r = 3, n = 5, t0, t1, tones, shut = 0.7, y = 0.3, climb = 0.4, turns = 9 },
) {
  for (let i = 0; i < n; i++)
    s.put('slash', t0 + 0.04 * i, t1, (u, age, m, f) => {
      m.position.copy(at(s))
      m.position.y += y + climb * i
      m.rotation.set(0.14, age * turns + i * 1.25, 0.1, 'YXZ')
      m.scale.setScalar(r * (1 - shut * smooth(u, 0, 0.8)) * (1 - 0.05 * i))
      Object.assign(f, { k: 0.78, alpha: fade(u, 0.1, 0.8), seed: i })
      f.tone.set(tones[i % tones.length])
    })
}
function whirlwind(
  s,
  {
    at = goal,
    r = s.radius * 0.5,
    high = 5,
    t0 = s.hit - 0.1,
    t1 = s.end,
    tone = s.color,
    alpha = 0.5,
  },
) {
  for (const k of [1, 0.6])
    s.put('column', t0, t1, (u, age, m, f) => {
      m.position.copy(at(s))
      m.scale.set(r * k * (0.6 + 0.5 * u), high * smooth(u, 0, 0.18), r * k * (0.6 + 0.5 * u))
      m.rotation.y = -age * (10 + 6 * k)
      Object.assign(f, { alpha: alpha * fade(u, 0.1, 0.6), hot: 0.35 })
      f.tone.set(tone)
    })
  wheel(s, {
    at,
    n: 6,
    r: r * 1.15,
    y: 0.3,
    climb: high / 7,
    t0,
    t1,
    tones: [tone, '#ffffff'],
    turns: -15,
    alpha: 0.75,
  })
}
const pool = (s, at, r, t0, t1, tone) =>
  s.put('ring', t0, t1, (u, _, m, f) => {
    m.position.copy(at(s))
    m.position.y += 0.07
    m.scale.setScalar(r)
    Object.assign(f, { k: 0.2 + 0.8 * u, alpha: fade(u, 0.1, 0.5) })
    f.tone.set(tone)
  })
// Small wings of light that rise and scatter.
function butterflies(s, at, r, t0, t1, n) {
  for (let i = 0; i < n; i++)
    s.prop('butterfly', t0 + 0.03 * i, t1, (u, age, m) => {
      const a = i * 2.4 + s.seed + age * (i % 2 ? 1.6 : -1.3),
        out = r * (0.35 + 0.65 * ((i * 0.37) % 1)) * (0.4 + 0.8 * smooth(u, 0, 0.6))
      m.position.copy(at(s))
      m.position.x += Math.cos(a) * out
      m.position.z += Math.sin(a) * out
      m.position.y += 0.3 + 1.5 * u + 0.16 * Math.sin(age * 9 + i)
      m.rotation.set(-0.7, -a, 0.3 * Math.sin(age * 5 + i), 'YXZ')
      const open = 0.25 + 0.75 * Math.abs(Math.sin(age * 15 + i))
      m.scale.set(open, 1, 1).multiplyScalar(0.3 * fade(u, 0.12, 0.7))
    })
}
// Explosive notes and beads.
function burst(s, x, z, r, t, tone = s.color) {
  const at = s.to.clone()
  at.x += x
  at.z += z
  boom(s, at, r, { tone, edge: '#fff2c8', t, dirt: 0.6, crater: 0 })
  blaze(s, () => at, r * 0.4, t, t + 0.5, { tone: '#ff6a10', size: r * 0.5, rise: 1.6 })
}

// Three or more sword cuts, the element behind them and a mark where they land.
const angles = {
  kesa: [0.85, false, 1.2],
  gyaku: [-0.75, true, 1.15],
  karatake: [1.5, false, 1.25],
  tsumuji: [0.06, true, 1.1],
  hirameki: [-0.3, false, 1.15],
  iai: [0.1, true, 1.1],
  cutRight: [0.6, false, 1.2],
  cutLeft: [-0.6, true, 1.15],
  overhead: [1.5, false, 1.3],
}
function cuts(s, id, { r = 1.75, white = '#ffffff', layers = 1, tone = s.color } = {}) {
  const move = s.attack.move[s.step % s.attack.move.length]
  if (id) s.saber('katana-' + id, 0, s.end)
  if (move === 'tsuki' || move === 'thrust') {
    lunge(s, tone)
    trail(s, tone)
  } else {
    const [tilt, back, y] = angles[move] ?? angles.kesa
    for (let i = 0; i < layers; i++)
      swing(s, {
        r: r * (1 - 0.1 * i),
        y: y - 0.05 * i,
        tilt: tilt + 0.13 * i,
        back,
        tone,
        from: 0.07 + 0.025 * i,
      })
    swing(s, { tone: white, r: r * 0.88, y, tilt, back, from: 0.1, to: 0.3 })
    if (move === 'tsumuji') swing(s, { r, y, tilt: pi - 0.06, back, tone, to: 0.42 })
  }
  shockwave(s, mark(s, move === 'karatake' || move === 'overhead' ? 0.7 : 1.1), tone, 0.8)
  return move
}
const front = (s) => mark(s, 1)()
const draw = (s, id, to = s.end) => s.saber('katana-' + id, 0, to)
const pair = (s, name, to = s.end) => {
  s.hold(name, 0, to, false, true)
  s.hold(name, 0, to, true, true)
}

// Shared by everybody who bends water.
function wet(s, at = goal, r = s.radius) {
  spray(s, at, r * 0.8, s.hit, { tone: '#5fb4ff', edge: '#eaffff', rise: 5.5 })
  fog(s, at, r * 0.5, s.hit, s.end, '#a9d8ff', 0.16)
  pool(s, at, r, s.hit, s.hit + 0.9, '#9fdcff')
}
const deep = ['#1f6fd0', '#5fc0ff', '#f0ffff']
const fire = ['#ff4200', '#ff8a14', '#ffe08a']
const pink = ['#ff3f8f', '#ff9acb', '#fff0f7']
const gale = ['#4fc96a', '#b8f5b0', '#ffffff']
const violet = ['#7a4fe0', '#c39bff', '#f6eaff']
const scales = ['#8a5fd6', '#efe2ff', '#a5f0d8']

export const slayerEffects = {
  // ---------------------------------------------------------------- Tanjiro
  'water-surface'(s) {
    cuts(s, 'tanjiro', { tone: '#2f8fe8', white: '#e6fbff', layers: 2 })
    spray(s, front, 1, s.hit - 0.04, { tone: '#6fc0ff', size: 0.07, rise: 3, span: 0.5 })
  },
  'water-wheel'(s) {
    draw(s, 'tanjiro')
    wheel(s, { n: 4, r: 1.9, y: 1.15, tilt: pi / 2, tones: deep, turns: 17, t0: 0.08, k: 0.8 })
    wheel(s, {
      n: 2,
      r: 1.35,
      y: 1.15,
      tilt: pi / 2 + 0.12,
      tones: ['#ffffff'],
      turns: 21,
      alpha: 0.7,
    })
    wet(s)
    boom(s, s.to, s.radius, { edge: '#eaffff', dirt: 0.3 })
  },
  'ripple-thrust'(s) {
    draw(s, 'tanjiro')
    gather(s, { size: 0.4, edge: '#eaffff' })
    s.put('bolt', s.wind, s.hit + 0.3, (u, _, m, f) => {
      m.position.copy(s.hand)
      m.rotation.set(0, s.yaw, 0)
      Object.assign(f, { len: s.span + 0.6, wide: 0.14, sway: 0.03, alpha: 1 - u * u })
      f.tone.set('#6fc6ff')
    })
    // Rings stand in the air where the point passed.
    for (let i = 0; i < 5; i++)
      s.put('ring', s.wind + 0.03 * i, s.wind + 0.5 + 0.05 * i, (u, _, m, f) => {
        along(s, m, (i + 1) / 5.5, 0, 1.15)
        m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
        m.scale.setScalar(0.5 + 0.16 * i)
        Object.assign(f, { k: 0.3 + 0.7 * u, alpha: 1 - u })
        f.tone.set(i % 2 ? '#e6fbff' : '#4fb8ff')
      })
    wet(s)
    shockwave(s, () => v.copy(s.to).setY(s.to.y + 1.1), '#bfeaff', 1.5)
  },
  'fire-wheel'(s) {
    draw(s, 'tanjiro')
    gather(s, { edge: '#fff0b0' })
    wheel(s, { n: 5, r: 2.1, y: 1.2, tilt: pi / 2, tones: fire, turns: -16, k: 0.84 })
    blaze(s, (q) => v.copy(q.feet).setY(q.feet.y + 0.8), 1, 0.15, s.hit + 0.2, {
      tone: '#ff4c00',
      size: 0.9,
    })
    blaze(s, goal, s.radius * 0.6, s.hit, s.end, { tone: '#ff4200', rise: 3, size: 1.8 })
    boom(s, s.to, s.radius, { edge: '#fff0b0' })
  },
  'halo-dragon'(s) {
    draw(s, 'tanjiro')
    wheel(s, { n: 4, r: 2, tones: fire, fan: 0.35, turns: 15, t1: s.wind + 0.35, k: 0.8 })
    beast(s, { tone: '#ff4800', edge: '#fff0b0', size: 0.6, side: 2.2, high: 2.2, t1: s.hit + 0.3 })
    s.put('flame', s.wind - 0.1, s.hit + 0.2, (_, age, m, f) => {
      const go = clamp((age - s.wind + 0.1) / (s.hit - s.wind + 0.1))
      along(s, m, go, 2.2 * Math.sin(pi * go), 0.8 + 2.2 * Math.sin(pi * go))
      Object.assign(f, { spread: 0.8, rise: 1.4, size: 1.3 })
      f.tone.set('#ff4200')
      f.edge.set('#ffc23c')
    })
    coil(s, { r: s.radius * 0.9, t0: s.hit - 0.05, t1: s.end - 0.2, tones: fire, shut: 0.35 })
    blaze(s, goal, s.radius * 0.6, s.hit, s.end, { rise: 3.4, size: 2 })
    boom(s, s.to, s.radius, { edge: '#fff0b0', dirt: 1.2 })
  },

  // ----------------------------------------------------------------- Nezuko
  'claw-kick'(s) {
    if (s.step === 1)
      for (let i = 0; i < 4; i++)
        swing(s, {
          r: 1.45,
          y: 0.85 + 0.17 * i,
          tilt: 0.55,
          tone: i % 2 ? '#ffd0e6' : '#ff5fa0',
          from: 0.07 + 0.012 * i,
        })
    else swing(s, { r: 1.7, y: s.step ? 1.5 : 1.1, tilt: s.step ? 1.1 : 0.15, tone: '#ff8fc0' })
    shockwave(s, () => (s.step === 1 ? s.hand : s.heel), '#ff7fb4', 0.95)
  },
  'exploding-blood'(s) {
    for (let i = 0; i < 9; i++) {
      const side = (i - 4) * 0.4,
        high = 0.5 + 0.5 * Math.sin(i * 2.6)
      s.put('orb', s.wind, s.hit, (u, _, m, f) => {
        along(s, m, u, side * u * 1.2, 1.1 + high * Math.sin(pi * u) - 0.6 * u)
        m.scale.setScalar(0.07 + 0.03 * (i % 3))
        Object.assign(f, { spin: 9, hot: 0.5 })
        f.tone.set('#d8123f')
        f.edge.set('#ffb0cc')
      })
    }
    blaze(s, goal, s.radius * 0.6, s.hit, s.end, {
      tone: '#ff3f97',
      edge: '#ffd9ee',
      rise: 3.2,
      size: 1.9,
    })
    boom(s, s.to, s.radius, { tone: '#ff4f9f', edge: '#ffe2f1' })
    petals(s, s.to, s.radius * 0.7, s.hit, { tone: '#ff5fa8', edge: '#ffd9ee', high: 0.9 })
  },
  'moon-heel'(s) {
    s.put('slash', s.wind - 0.35, s.hit + 0.15, (u, _, m, f) => {
      m.position.copy(s.feet).addScaledVector(s.dir, 0.5)
      m.position.y += 1.2
      m.rotation.set(0, s.yaw, pi / 2, 'YXZ')
      m.scale.set(-2.6, 2.6, 2.6)
      f.k = u
      f.tone.set('#ffc2dd')
    })
    blaze(s, (q) => q.heel, 0.3, s.wind - 0.4, s.hit, {
      tone: '#ff3f97',
      edge: '#ffd9ee',
      size: 0.6,
      rise: 0.8,
    })
    blaze(s, goal, s.radius * 0.5, s.hit, s.end, {
      tone: '#ff3f97',
      edge: '#ffd9ee',
      rise: 2,
      size: 1.4,
    })
    boom(s, s.to, s.radius, { tone: '#ff7fb4', edge: '#ffe2f1', dirt: 1.3 })
  },
  'blood-thread'(s) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * pi * 2
      s.put('bolt', s.wind * 0.4 + 0.02 * i, s.hit + 0.1, (u, _, m, f) => {
        const r = s.radius * (1.1 - 0.35 * u)
        m.position.copy(s.to)
        m.position.x += r * Math.cos(a)
        m.position.z += r * Math.sin(a)
        m.position.y += 0.3 + 1.6 * ((i * 0.37) % 1)
        m.lookAt(w.copy(s.to).setY(s.to.y + 1))
        Object.assign(f, {
          len: 2 * r,
          wide: 0.02,
          sway: 0.05,
          alpha: fade(u, 0.15, 0.95),
          seed: i,
        })
        f.tone.set('#ff2f66')
      })
    }
    blaze(s, goal, s.radius * 0.6, s.hit, s.end, {
      tone: '#ff3f97',
      edge: '#ffd9ee',
      rise: 3,
      size: 1.7,
    })
    boom(s, s.to, s.radius, { tone: '#ff3f77', edge: '#ffd9ee', dirt: 0.5 })
  },
  'bamboo-bloom'(s) {
    gather(s, { tone: '#ff6f9f', edge: '#ffd9ee', size: 0.7 })
    s.put('column', s.hit - 0.05, s.end, (u, _, m, f) => {
      m.position.copy(s.feet)
      m.scale.set(2.2 + 2 * u, 6, 2.2 + 2 * u)
      Object.assign(f, { alpha: 0.45 * (1 - u), hot: 0.3 })
      f.tone.set('#ff5fa0')
    })
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * pi * 2
      blaze(
        s,
        (q) => {
          v.copy(q.feet)
          v.x += s.radius * 0.62 * Math.cos(a)
          v.z += s.radius * 0.62 * Math.sin(a)
          return v
        },
        0.8,
        s.hit + 0.02 * i,
        s.end,
        { tone: '#ff3f97', edge: '#ffd9ee', rise: 3, size: 1.3 },
      )
    }
    boom(s, s.to, s.radius, { tone: '#ff6f9f', edge: '#ffe2f1' })
    petals(s, s.to, s.radius * 0.8, s.hit, { tone: '#ff6fa8', edge: '#ffe2f1' })
  },

  // ---------------------------------------------------------------- Zenitsu
  'rice-spirit'(s) {
    cuts(s, 'zenitsu', { tone: '#ffcf2e', white: '#fffbe0', layers: 3 })
    sparks(s, front, 1.1, 0.12, 0.42, '#ffe45c', 0.02)
  },
  thunderclap(s) {
    draw(s, 'zenitsu')
    gather(s, { size: 0.45, edge: '#fffbe0', end: s.wind * 0.9 })
    s.put('arcs', 0.1, s.wind, (u, _, m, f) => {
      m.position.copy(s.feet).y += 0.08
      m.scale.y = 0.12
      Object.assign(f, { fan: 1, len: 2 * u, wide: 0.03, sway: 0.5, alpha: 0.9 })
      f.tone.set('#ffe45c')
    })
    rush(s, { tone: '#ffe45c', wide: 0.26, sway: 0.55 })
    rush(s, { tone: '#ffffff', wide: 0.08, sway: 0.35 })
    swing(s, { r: 2.4, y: 1.1, tilt: 0.05, from: s.hit - 0.05, to: s.hit + 0.28, tone: '#fff6b0' })
    sparks(s, goal, s.radius, s.hit, s.hit + 0.6, '#ffe45c', 0.06)
    boom(s, s.to, s.radius, { edge: '#fffbe0', dirt: 0.5 })
  },
  'thunder-swarm'(s) {
    draw(s, 'zenitsu')
    wheel(s, { n: 4, r: 2.4, fan: 0.4, tones: ['#ffcf2e', '#fff6b0'], turns: 18, grow: 0.9 })
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * pi * 2 + s.seed
      s.put('bolt', s.hit + 0.03 * i, s.hit + 0.4 + 0.03 * i, (u, _, m, f) => {
        m.position.copy(s.feet).y += 0.9
        m.rotation.set(-0.12, a, 0, 'YXZ')
        Object.assign(f, { len: s.radius, wide: 0.1, sway: 0.7, alpha: 1 - u, seed: i })
        f.tone.set('#ffd84a')
      })
    }
    boom(s, s.to, s.radius, { edge: '#fffbe0', dirt: 0.5 })
  },
  'distant-thunder'(s) {
    draw(s, 'zenitsu', s.hit + 0.5)
    gather(s, { size: 0.6, edge: '#fffbe0' })
    s.put('orb', s.wind * 0.5, s.hit + 0.3, (_, age, m, f) => {
      const go = clamp((age - s.wind) / (s.hit - s.wind)),
        out = smooth(age, s.hit, s.hit + 0.3)
      along(s, m, go, 0, 1.2)
      m.scale.setScalar(0.5 + 0.4 * go + 1.6 * out)
      Object.assign(f, { spin: 19, hot: 1, alpha: 1.2 * (1 - out) })
      f.tone.set('#ffd02e')
      f.edge.set('#fffbe0')
    })
    s.put('arcs', s.wind * 0.5, s.hit, (u, age, m, f) => {
      along(s, m, clamp((age - s.wind) / (s.hit - s.wind)), 0, 1.2)
      Object.assign(f, { fan: 1, len: 1.7, wide: 0.035, sway: 0.5, alpha: smooth(u, 0, 0.2) })
      f.tone.set('#fff08a')
    })
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + s.seed
      s.put('bolt', s.hit + 0.05 * i, s.hit + 0.35 + 0.05 * i, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * s.radius * 0.5
        m.position.z += Math.sin(a) * s.radius * 0.5
        m.rotation.x = -pi / 2
        Object.assign(f, { len: 9, wide: 0.13, sway: 0.8, alpha: 1 - u * u, seed: i })
        f.tone.set('#ffe45c')
      })
    }
    sparks(s, goal, s.radius, s.hit, s.hit + 0.7, '#ffe45c', 0.07)
    boom(s, s.to, s.radius, { edge: '#fffbe0' })
  },
  'thunder-god'(s) {
    draw(s, 'zenitsu')
    gather(s, { size: 0.7, edge: '#fff0b0', end: s.wind * 0.9 })
    rush(s, { tone: '#ffb52e', wide: 0.4, sway: 0.5 })
    beast(s, {
      kind: 'storm',
      tone: '#ff9a1f',
      edge: '#fffbe0',
      size: 0.8,
      high: 1.1,
      t0: s.wind - 0.16,
      t1: s.hit + 0.55,
    })
    blaze(s, goal, s.radius * 0.6, s.hit, s.end, { tone: '#ff7a1f', rise: 3.6, size: 1.9 })
    s.put('bolt', s.hit, s.hit + 0.5, (u, _, m, f) => {
      m.position.copy(s.to)
      m.rotation.x = -pi / 2
      Object.assign(f, { len: 15, wide: 0.3, sway: 0.9, alpha: 1 - u * u })
      f.tone.set('#ffd84a')
    })
    sparks(s, goal, s.radius, s.hit, s.hit + 0.9, '#ffe45c', 0.09)
    boom(s, s.to, s.radius, { edge: '#fffbe0', dirt: 1.3 })
  },

  // ---------------------------------------------------------------- Inosuke
  'fang-slice'(s) {
    pair(s, 'jagged-blade')
    const tilts = [
      [0.75, -0.75],
      [1.35, 1.75],
      [-0.5, -0.9],
    ][s.step]
    for (const [i, tilt] of tilts.entries()) {
      swing(s, { r: 1.75, tilt, back: !!i, tone: '#6fc0ff' })
      swing(s, { r: 1.5, tilt: tilt + 0.09, back: !!i, tone: '#e4f4ff', from: 0.1, to: 0.3 })
    }
    shockwave(s, mark(s), '#9fd8ff', 0.95)
  },
  'fang-devour'(s) {
    pair(s, 'jagged-blade')
    rush(s, { tone: '#8fd0ff', wide: 0.16, t0: 0.04 })
    // Two rows of teeth shut on the target.
    for (const up of [1, -1])
      for (let i = 0; i < 6; i++) {
        const a = (i - 2.5) * 0.36
        s.put('crystal', s.hit - 0.1, s.hit + 0.5, (u, _, m, f) => {
          const shut = smooth(u, 0, 0.35)
          along(s, m, 1, a * 1.5, 1.1 + up * (1.6 - 1.15 * shut))
          m.rotation.set(up > 0 ? pi : 0, s.yaw, 0, 'YXZ')
          m.scale.set(0.24, 0.9, 0.24)
          f.k = fade(u, 0.1, 0.6)
          f.tone.set('#cfeaff')
        })
      }
    flurry(s, { n: 3, r: 1.6, tones: ['#6fc0ff', '#ffffff'], span: 0.2 })
    boom(s, s.to, s.radius, { edge: '#eaf6ff', dirt: 0.8 })
  },
  'fang-frenzy'(s) {
    pair(s, 'jagged-blade')
    flurry(s, {
      at: feet,
      n: 14,
      r: s.radius * 0.62,
      t: 0.12,
      span: 0.8,
      tones: ['#6fc0ff', '#e4f4ff', '#3f8fe0'],
      y: 1.3,
    })
    boom(s, s.to, s.radius, { edge: '#eaf6ff', dirt: 1.1 })
  },
  'fang-whirl'(s) {
    pair(s, 'jagged-blade')
    wheel(s, {
      n: 4,
      r: 2.3,
      y: 1.25,
      tones: ['#8fb8d0', '#ffffff'],
      turns: 24,
      t1: s.end - 0.15,
      grow: 0.7,
      k: 0.8,
    })
    wheel(s, { n: 2, r: 1.6, y: 0.7, tones: ['#6fc0ff'], turns: -20, t1: s.end - 0.2, grow: 0.7 })
    boom(s, s.to, s.radius, { edge: '#eaf6ff', dirt: 1 })
  },
  'fang-throw'(s) {
    for (const k of [1, -1]) {
      s.hold('jagged-blade', 0, s.wind, k < 0, true)
      const back = s.hit + 0.6
      const spot = (m, age) => {
        const go =
          age < s.hit
            ? clamp((age - s.wind) / (s.hit - s.wind))
            : 1 - smooth(age, s.hit + 0.1, back)
        along(s, m, go, -k * 1.6 * Math.sin(pi * go), 1.2)
        return go
      }
      s.prop('jagged-blade', s.wind, back, (_, age, m) => {
        spot(m, age)
        m.rotation.set(0, age * 26 * k, 0)
        m.scale.setScalar(1.5)
      })
      s.put('slash', s.wind, back, (u, age, m, f) => {
        spot(m, age)
        m.rotation.set(0, age * 26 * k, 0)
        m.scale.setScalar(1.25)
        Object.assign(f, { k: 0.8, alpha: 0.8 * fade(u, 0.05, 0.85) })
        f.tone.set(k > 0 ? '#6fc0ff' : '#e4f4ff')
      })
    }
    flurry(s, { n: 5, r: 2, tones: ['#6fc0ff', '#ffffff'], span: 0.3 })
    boom(s, s.to, s.radius, { edge: '#eaf6ff' })
  },

  // ---------------------------------------------------------------- Rengoku
  'rising-sun'(s) {
    cuts(s, 'flame', { tone: '#ff4c00', white: '#ffe9a0', layers: 2, r: 1.85 })
    blaze(s, front, 0.7, 0.1, s.hit + 0.4, { tone: '#ff4200', size: 0.75, rise: 1.6 })
  },
  'unknowing-fire'(s) {
    draw(s, 'flame')
    gather(s, { edge: '#fff0b0' })
    rush(s, { tone: '#ff6a2a', wide: 0.3, sway: 0.08 })
    // The path burns after he has passed.
    for (let i = 0; i < 6; i++)
      blaze(
        s,
        (q) => v.lerpVectors(q.from, q.to, (i + 0.5) / 6),
        0.45,
        s.wind - 0.1 + 0.03 * i,
        s.end,
        { tone: '#ff4200', rise: 1.9, size: 0.95 },
      )
    swing(s, { r: 2.5, tilt: 0.06, from: s.hit - 0.05, to: s.hit + 0.3, tone: '#ff8a3c' })
    boom(s, s.to, s.radius, { edge: '#fff0b0' })
  },
  'flame-undulation'(s) {
    draw(s, 'flame')
    wheel(s, {
      n: 5,
      r: 2.6,
      y: 0.7,
      climb: 0.25,
      tones: fire,
      turns: 14,
      t1: s.end - 0.2,
      grow: 0.8,
      k: 0.85,
    })
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * pi * 2
      blaze(
        s,
        (q) => {
          v.copy(q.feet)
          v.x += s.radius * 0.6 * Math.cos(a)
          v.z += s.radius * 0.6 * Math.sin(a)
          return v
        },
        0.6,
        s.wind * 0.6 + 0.03 * i,
        s.end,
        { tone: '#ff4200', rise: 2.6, size: 1.15 },
      )
    }
    boom(s, s.to, s.radius, { edge: '#fff0b0', dirt: 0.6 })
  },
  'flame-tiger'(s) {
    draw(s, 'flame')
    const path = (age) => clamp((age - s.wind) / (s.hit - s.wind))
    // A head, two eyes, two rows of fangs and a body of fire, in one bound.
    const place = (m, age, side, up, ahead) => {
      const go = path(age)
      along(s, m, go, side, 0.95 + 1.5 * Math.sin(pi * go) + up)
      m.position.addScaledVector(s.dir, ahead)
    }
    for (const [ahead, up, spread, size] of [
      [0, 0, 0.75, 1.5],
      [-1.2, -0.1, 0.8, 1.35],
      [-2.3, -0.2, 0.6, 1.05],
    ])
      s.put('flame', s.wind, s.hit + 0.15, (u, age, m, f) => {
        place(m, age, 0, up - 0.5, ahead)
        Object.assign(f, { spread, rise: 1.1, size: size * smooth(u, 0, 0.2) })
        f.tone.set('#ff4200')
        f.edge.set('#ffbe38')
      })
    for (const side of [-1, 1]) {
      s.put('glow', s.wind + 0.05, s.hit, (_, age, m, f) => {
        place(m, age, side * 0.34, 0.45, 0.9)
        m.scale.setScalar(0.42)
        s.face(m)
        f.hot = 1
        f.tone.set('#fff6c0')
      })
      s.put('crystal', s.wind + 0.05, s.hit, (_, age, m, f) => {
        place(m, age, side * 0.5, 0.95, 0.2)
        m.rotation.set(-0.3, s.yaw, side * -0.35, 'YXZ')
        m.scale.set(0.26, 0.55, 0.2)
        f.k = 1
        f.tone.set('#ff8a2e')
      })
      for (const up of [1, -1])
        s.put('crystal', s.wind + 0.05, s.hit + 0.1, (_, age, m, f) => {
          const jaw = 0.32 + 0.22 * (1 - smooth(age, s.hit - 0.15, s.hit))
          place(m, age, side * 0.26, up * jaw - 0.05, 1.15)
          m.rotation.set(up > 0 ? pi : 0, s.yaw, 0, 'YXZ')
          m.scale.set(0.13, 0.42, 0.13)
          f.k = 1
          f.tone.set('#fff0c8')
        })
    }
    flurry(s, { n: 4, r: 2.4, tones: ['#ff6a1f', '#ffe9a0'], span: 0.25 })
    blaze(s, goal, s.radius * 0.6, s.hit, s.end, { rise: 3.6, size: 2 })
    boom(s, s.to, s.radius, { edge: '#fff0b0', dirt: 1.1 })
  },
  purgatory(s) {
    draw(s, 'flame')
    gather(s, { edge: '#fff0b0', size: 0.9 })
    blaze(s, feet, 0.8, 0.05, s.wind, { tone: '#ff3600', rise: 3.2, size: 1.3 })
    rush(s, { tone: '#ff4800', wide: 0.55, sway: 0.1 })
    beast(s, {
      tone: '#ff3600',
      edge: '#ffc23c',
      size: 0.85,
      high: 0.6,
      bend: 0.6,
      t0: s.wind - 0.2,
      t1: s.hit + 0.4,
    })
    wheel(s, {
      at: goal,
      n: 4,
      r: 3,
      y: 1.6,
      tilt: pi / 2,
      tones: fire,
      turns: -13,
      t0: s.hit - 0.1,
      t1: s.hit + 0.6,
      k: 0.86,
    })
    blaze(s, goal, s.radius * 0.6, s.hit, s.end, { tone: '#ff3600', rise: 5, size: 2.6 })
    s.put('column', s.hit, s.hit + 0.9, (u, _, m, f) => {
      m.position.copy(s.to)
      m.scale.set(2.4 * (1 - 0.5 * u), 11, 2.4 * (1 - 0.5 * u))
      Object.assign(f, { alpha: 0.9 * (1 - u), hot: 0.6 })
      f.tone.set('#ff4c00')
    })
    boom(s, s.to, s.radius, { edge: '#fff0b0', dirt: 1.4 })
  },

  // --------------------------------------------------------------- Muichiro
  'eight-mist'(s) {
    cuts(s, 'mist', { tone: '#8fe5dc', white: '#ffffff', layers: 4 })
    fog(s, front, 0.8, 0.08, s.end, '#d4f4f2', 0.2)
  },
  'distant-haze'(s) {
    draw(s, 'mist')
    rush(s, { tone: '#d8fffb', wide: 0.12, t0: 0.06 })
    for (let i = 0; i < 4; i++)
      fog(
        s,
        (q) => v.lerpVectors(q.from, q.to, (i + 0.5) / 4),
        0.9,
        0.05 + 0.03 * i,
        s.end,
        '#cfeeec',
        0.24,
      )
    shockwave(s, mark(s), '#c8f6f2', 1.4)
    boom(s, s.to, s.radius, { dirt: 0.3, crater: 0 })
  },
  'mist-splash'(s) {
    draw(s, 'mist')
    wheel(s, {
      n: 5,
      r: 2.4,
      fan: 0.22,
      tones: ['#7fded4', '#ffffff', '#c8f6f2'],
      turns: 13,
      t1: s.end - 0.3,
      grow: 0.9,
    })
    fog(s, feet, s.radius * 0.7, 0.15, s.end, '#d4f4f2', 0.28)
    boom(s, s.to, s.radius, { dirt: 0.3, crater: 0 })
  },
  'cloud-sea'(s) {
    draw(s, 'mist', s.hit + 0.6)
    s.put('flame', s.wind, s.end, (u, age, m, f) => {
      along(s, m, clamp((age - s.wind) / (s.hit - s.wind)), 0, 0)
      Object.assign(f, {
        spread: 1 + s.radius * 0.6 * smooth(u, 0, 0.4),
        rise: 1.2,
        size: 2.4,
        alpha: 0.32 * fade(u, 0.1, 0.6),
      })
      f.tone.set('#cfeeec')
      f.edge.set('#ffffff')
    })
    crescents(s, { n: 3, gap: 1.1, tones: ['#8fe5dc', '#ffffff'], lean: 0.25 })
    flurry(s, { n: 10, r: 2.4, span: 0.9, tones: ['#8fe5dc', '#ffffff', '#5fcfc6'] })
    boom(s, s.to, s.radius, { dirt: 0.3, crater: 0, dome: 0.5 })
  },
  'obscuring-haze'(s) {
    draw(s, 'mist')
    fog(s, feet, 1.6, 0, s.wind + 0.4, '#dff8f6', 0.5)
    s.fadeBody?.(0.25, s.hit)
    // Shapes of him, everywhere but the right place.
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + s.seed
      s.put('slash', 0.25 + 0.08 * i, 0.55 + 0.08 * i, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * s.radius * 0.6
        m.position.z += Math.sin(a) * s.radius * 0.6
        m.position.y += 1.1
        m.rotation.set(0, a, 0.6 * Math.cos(i * 2), 'YXZ')
        m.scale.setScalar(1.5)
        Object.assign(f, { k: u, alpha: 0.7 })
        f.tone.set('#c8f6f2')
      })
    }
    fog(s, goal, s.radius * 0.7, 0.2, s.end, '#cfeeec', 0.38)
    flurry(s, { n: 7, r: 3, t: s.hit, span: 0.35, tones: ['#7ad8d2', '#ffffff'] })
    boom(s, s.to, s.radius, { dirt: 0.5 })
  },

  // ----------------------------------------------------------------- Tengen
  'twin-cleavers'(s) {
    pair(s, 'cleaver')
    const tilts = [
      [0.7, -0.7],
      [0.5, 0.75],
      [1.35, 1.75],
    ][s.step]
    for (const [i, tilt] of tilts.entries())
      swing(s, { r: 2, tilt, back: s.step === 0 && !!i, tone: i ? '#ffe0a0' : '#ff9f4a' })
    blaze(s, front, 0.5, s.hit - 0.03, s.hit + 0.35, { tone: '#ff7a2e', size: 0.9, rise: 1.2 })
    shockwave(s, mark(s, 0.9), '#ffc46b', 1.15)
  },
  'sound-roar'(s) {
    pair(s, 'cleaver')
    wheel(s, {
      n: 2,
      r: 2.1,
      y: 1.4,
      tilt: pi / 2,
      tones: ['#ff9f4a', '#ffe0a0'],
      turns: -13,
      t1: s.hit + 0.1,
    })
    for (let i = 0; i < 4; i++)
      pool(
        s,
        goal,
        s.radius * (0.5 + 0.22 * i),
        s.hit + 0.08 * i,
        s.hit + 0.6 + 0.08 * i,
        i % 2 ? '#fff2c8' : '#ffb35c',
      )
    for (const k of [-1, 0, 1])
      burst(s, s.dir.z * k * 2.2, -s.dir.x * k * 2.2, 2.6, s.hit + 0.05 * Math.abs(k), '#ffb35c')
    boom(s, s.to, s.radius, { edge: '#fff2c8', dirt: 1.4, dome: 0.6 })
  },
  'resounding-slashes'(s) {
    pair(s, 'cleaver')
    wheel(s, {
      n: 5,
      r: 2.6,
      y: 0.9,
      climb: 0.18,
      tones: ['#ff9f4a', '#ffe0a0', '#ff6f5c'],
      turns: 21,
      t1: s.end - 0.2,
      grow: 0.7,
      k: 0.82,
    })
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + s.seed
      burst(
        s,
        Math.cos(a) * s.radius * 0.62,
        Math.sin(a) * s.radius * 0.62,
        1.7,
        s.hit + 0.09 * i,
        i % 2 ? '#ff8f5c' : '#ffd27a',
      )
    }
  },
  'string-performance'(s) {
    s.hold('cleaver', 0, s.end, true, true)
    s.hold('cleaver', 0, s.wind, false, true)
    // The second blade flies on its chain and turns like a wheel.
    s.prop('cleaver', s.wind, s.hit + 0.5, (_, age, m) => {
      const go =
        clamp((age - s.wind) / (s.hit - s.wind)) * (1 - smooth(age, s.hit + 0.12, s.hit + 0.5))
      along(s, m, go, 0, 1.2)
      m.rotation.set(age * 24, s.yaw, 0, 'YXZ')
      m.scale.setScalar(1.35)
    })
    for (let i = 0; i < 3; i++)
      s.put('bolt', s.wind, s.hit + 0.5, (u, _, m, f) => {
        m.position.copy(s.hand)
        m.rotation.set(0, s.yaw, 0)
        Object.assign(f, {
          len: s.span * Math.min(1, u * 2.4),
          wide: 0.02,
          sway: 0.25 + 0.12 * i,
          alpha: fade(u, 0.05, 0.6),
          seed: i,
        })
        f.tone.set(['#ffe0a0', '#ff9f6b', '#ffffff'][i])
      })
    for (let i = 0; i < 6; i++)
      burst(
        s,
        -s.dir.x * (5 - i) * s.span * 0.13,
        -s.dir.z * (5 - i) * s.span * 0.13,
        1.6 + 0.35 * i,
        s.wind + 0.12 + 0.075 * i,
        i % 2 ? '#ffd27a' : '#ff8f5c',
      )
    boom(s, s.to, s.radius, { edge: '#fff2c8' })
  },
  'final-score'(s) {
    pair(s, 'cleaver')
    // Five lines of music and the notes on them.
    for (let i = 0; i < 5; i++)
      s.put('bolt', 0.05, s.hit + 0.35, (u, _, m, f) => {
        m.position.copy(s.from).setY(s.from.y + 0.7 + 0.32 * i)
        m.rotation.set(0, s.yaw, 0)
        Object.assign(f, {
          len: (s.span + 2) * smooth(u, 0, 0.35),
          wide: 0.022,
          sway: 0.02,
          alpha: fade(u, 0.1, 0.75),
        })
        f.tone.set('#ffd9a0')
      })
    for (let i = 0; i < 9; i++)
      s.put('orb', 0.08 + 0.04 * i, s.hit + 0.04 * i, (u, _, m, f) => {
        along(s, m, (i + 1) / 10, 0, 0.75 + 0.32 * ((i * 3) % 5))
        m.scale.setScalar(0.17 * smooth(u, 0, 0.25))
        Object.assign(f, { spin: 5, hot: 0.8 })
        f.tone.set(i % 2 ? '#ff6f8a' : '#ffd27a')
      })
    wheel(s, { n: 4, r: 2.4, tones: ['#ff6f8a', '#ffe0a0'], turns: 20, k: 0.8 })
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4
      const r = s.radius * 0.24 * Math.sqrt(i)
      burst(
        s,
        Math.cos(a) * r,
        Math.sin(a) * r,
        2.3,
        s.hit + 0.085 * i,
        i % 2 ? '#ff6f8a' : '#ffd27a',
      )
    }
    boom(s, s.to, s.radius, { edge: '#fff2c8', dirt: 1.2, t: s.hit + 0.6 })
  },

  // ---------------------------------------------------------------- Shinobu
  'insect-caprice'(s) {
    cuts(s, 'butterfly', { tone: '#a77bff', white: '#f6eaff' })
    butterflies(s, front, 0.7, 0.05, s.end, 4)
  },
  'true-flutter'(s) {
    draw(s, 'butterfly')
    rush(s, { tone: '#e3a7ff', wide: 0.07, t0: 0.05 })
    // Four wings open behind the thrust.
    for (const k of [-1, 1])
      for (const [r, tilt] of [
        [1.6, 0.75],
        [1.1, -0.5],
      ])
        s.put('slash', 0.05, s.hit + 0.5, (u, _, m, f) => {
          m.position.copy(s.feet).addScaledVector(s.dir, -0.35)
          m.position.y += 1.25
          m.rotation.set(0, s.yaw + pi, k * tilt, 'YXZ')
          m.scale.set(k * r, r, r)
          Object.assign(f, { k: 0.5 + 0.2 * Math.sin(u * 20), alpha: 0.8 * fade(u, 0.2, 0.6) })
          f.tone.set(tilt > 0 ? '#c39bff' : '#86e0d0')
        })
    shockwave(s, mark(s), '#e3a7ff', 1.2)
    boom(s, s.to, s.radius, { tone: '#b87bff', dirt: 0.2, crater: 0 })
  },
  'compound-eye'(s) {
    draw(s, 'butterfly')
    const corner = (i, m, ahead) => {
      const a = (i / 6) * pi * 2 + pi / 6
      along(s, m, ahead, 0.95 * Math.cos(a), 1.2 + 0.95 * Math.sin(a))
    }
    for (let i = 0; i < 6; i++) {
      const t = s.wind + 0.05 * i
      s.put('bolt', t, t + 0.4, (u, _, m, f) => {
        corner(i, m, 1)
        v.copy(m.position)
        m.position.copy(s.hand)
        m.lookAt(v)
        Object.assign(f, { len: s.hand.distanceTo(v), wide: 0.045, sway: 0.02, alpha: 1 - u })
        f.tone.set('#c8b4ff')
      })
      s.put('glow', t + 0.05, s.end, (u, _, m, f) => {
        corner(i, m, 1)
        m.scale.setScalar(0.6 * (1 - 0.6 * u))
        s.face(m)
        f.alpha = 1 - u
        f.hot = 0.8
        f.tone.set('#9f86ff')
      })
      s.put('bolt', s.hit + 0.12, s.end - 0.2, (u, _, m, f) => {
        corner((i + 1) % 6, m, 1)
        v.copy(m.position)
        corner(i, m, 1)
        m.lookAt(v)
        Object.assign(f, { len: 0.95, wide: 0.03, sway: 0, alpha: fade(u, 0.15, 0.6) })
        f.tone.set('#e7dcff')
      })
    }
    boom(s, s.to, s.radius, { tone: '#9f86ff', dirt: 0.2, crater: 0, t: s.hit + 0.2 })
  },
  zigzag(s) {
    draw(s, 'butterfly')
    const n = 7
    const corner = (q, i) => {
      along(s, { position: q }, i / n, i % n ? (i % 2 ? 1.5 : -1.5) : 0, 0.5)
      return q
    }
    for (let i = 0; i < n; i++) {
      const t = s.wind - 0.2 + (0.22 * i) / n
      s.put('bolt', t, s.hit + 0.5, (u, _, m, f) => {
        corner(m.position, i)
        m.lookAt(corner(w, i + 1))
        Object.assign(f, {
          len: m.position.distanceTo(corner(w, i + 1)),
          wide: 0.11,
          sway: 0.06,
          alpha: 1 - smooth(u, 0.4, 1),
        })
        f.tone.set(i % 2 ? '#e7b8ff' : '#b76bff')
      })
      s.put('crack', t, s.end, (u, _, m, f) => {
        corner(m.position, i)
        m.position.y += -0.46
        m.scale.setScalar(1.1)
        Object.assign(f, { k: clamp(u * 9), alpha: 1 - smooth(u, 0.6, 1), hot: 1 - u, seed: i })
        f.tone.set('#b76bff')
      })
    }
    trail(s, '#d2a8ff')
    shockwave(s, mark(s), '#e3a7ff', 1.6)
    boom(s, s.to, s.radius, { tone: '#b76bff' })
  },
  'wisteria-bloom'(s) {
    draw(s, 'butterfly', s.hit + 0.4)
    wheel(s, { n: 3, r: 2, tones: violet, turns: 11, grow: 1.4, t1: s.hit + 0.6 })
    petals(s, s.to, s.radius * 0.9, s.wind * 0.6, { tone: '#b48aff', edge: '#efe2ff', high: 1.1 })
    petals(s, s.to, s.radius * 0.6, s.hit, { tone: '#d9b6ff', edge: '#ffffff', high: 0.7 })
    fog(s, goal, s.radius * 0.75, s.wind, s.end, '#c39bff', 0.26)
    butterflies(s, goal, s.radius * 0.6, s.wind * 0.5, s.end, 12)
    boom(s, s.to, s.radius, { tone: '#b98aff', dirt: 0, crater: 0 })
  },

  // ---------------------------------------------------------------- Mitsuri
  'first-love'(s) {
    cuts(s, 'love', { tone: '#ff5fa0', white: '#ffe6f1', r: 2.7, layers: 2 })
    petals(s, front(s).clone(), 1.3, s.hit - 0.05, { tone: '#ff9acb', edge: '#ffe6f1', high: 0.35 })
  },
  'love-pangs'(s) {
    draw(s, 'love')
    wheel(s, { n: 5, r: 3, fan: 0.3, tones: pink, turns: 13, t1: s.end - 0.3, grow: 0.5, k: 0.88 })
    petals(s, s.to, s.radius * 0.7, s.hit, { tone: '#ff7fb8', edge: '#ffe6f1', high: 0.8 })
    boom(s, s.to, s.radius, { tone: '#ff6fae', dirt: 0.3, crater: 0 })
  },
  'cat-shower'(s) {
    draw(s, 'love')
    // Curved cuts fall like rain.
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = 0.27 * s.radius * Math.sqrt(i * 0.9)
      const t = s.wind - 0.1 + 0.035 * i
      s.put('slash', t, t + 0.3, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r
        m.position.z += Math.sin(a) * r
        m.position.y += lerp(4.2, 0.7, u)
        m.rotation.set(0.2, a, pi / 2, 'YXZ')
        m.scale.setScalar(1.35)
        Object.assign(f, { k: 0.3 + 0.7 * u, alpha: fade(u, 0.1, 0.85), seed: i })
        f.tone.set(pink[i % 3])
      })
    }
    petals(s, s.to, s.radius * 0.7, s.hit, { tone: '#ff9acb', edge: '#ffffff', high: 0.7 })
    boom(s, s.to, s.radius, { tone: '#ff8fbf', dirt: 0.7 })
  },
  'love-wildclaw'(s) {
    draw(s, 'love')
    wheel(s, { n: 3, r: 2.4, tilt: pi / 2, y: 1.6, tones: pink, turns: 15, t1: s.wind + 0.15 })
    crescents(s, { n: 5, gap: 0.9, r: 1.7, lean: 0.12, tones: pink, wait: 0.02 })
    // Five long claws in the ground.
    for (let i = -2; i <= 2; i++)
      s.put('bolt', s.hit - 0.05, s.end, (u, _, m, f) => {
        along(s, m, 1, i * 0.85, 0.08)
        m.position.addScaledVector(s.dir, -s.radius * 0.7)
        m.rotation.set(0, s.yaw + i * 0.07, 0)
        Object.assign(f, {
          len: s.radius * 1.5,
          wide: 0.12,
          sway: 0.03,
          alpha: 1 - smooth(u, 0.35, 1),
        })
        f.tone.set('#ff5c9d')
      })
    boom(s, s.to, s.radius, { tone: '#ff6fae' })
  },
  'love-winds'(s) {
    draw(s, 'love')
    wheel(s, {
      n: 7,
      r: 3.2,
      fan: 0.34,
      y: 1.5,
      tones: pink,
      turns: 15,
      t1: s.end - 0.4,
      grow: 0.7,
      k: 0.86,
    })
    whirlwind(s, {
      at: feet,
      r: s.radius * 0.45,
      high: 5,
      t0: s.wind * 0.6,
      tone: '#ff9acb',
      alpha: 0.3,
    })
    petals(s, s.to, s.radius * 0.9, s.hit, { tone: '#ff6fae', edge: '#ffffff', high: 1.2 })
    boom(s, s.to, s.radius, { tone: '#ff8fbf', dirt: 1 })
  },

  // ----------------------------------------------------------------- Obanai
  'winding-serpent'(s) {
    cuts(s, 'serpent', { tone: '#a77be8', white: '#f3eaff', layers: 2, r: 1.85 })
    s.put('water', 0.04, s.hit + 0.3, (u, _, m, f) => {
      m.position.copy(s.feet).y += 1
      m.rotation.set(0, s.yaw + (s.step === 1 ? 0.4 : -0.4), 0)
      Object.assign(f, {
        k: 1.12,
        len: 2.6 * smooth(u, 0, 0.5),
        size: 0.16,
        sway: 0.35,
        alpha: 0.9 * fade(u, 0.1, 0.6),
      })
      f.tone.set('#efe2ff')
      f.edge.set('#ffffff')
    })
  },
  'narrow-fangs'(s) {
    draw(s, 'serpent')
    rush(s, { tone: '#c8a6ff', wide: 0.1, sway: 0.28, t0: 0.04 })
    for (const k of [-1, 1])
      s.put('crystal', s.hit - 0.08, s.hit + 0.55, (u, _, m, f) => {
        along(s, m, 1, k * 0.3, 2.3 - 1.0 * smooth(u, 0, 0.3))
        m.rotation.set(pi, s.yaw, k * 0.12, 'YXZ')
        m.scale.set(0.24, 1.35, 0.24)
        f.k = fade(u, 0.1, 0.6)
        f.tone.set('#efe2ff')
      })
    spray(s, goal, 1.8, s.hit, { tone: '#8fe07a', edge: '#e2ffd0', size: 0.08, rise: 3 })
    boom(s, s.to, s.radius, { tone: '#b58cff', dirt: 0.4 })
  },
  'coil-choke'(s) {
    draw(s, 'serpent', s.hit + 0.5)
    coil(s, {
      r: s.radius * 1.2,
      n: 7,
      t0: s.wind,
      t1: s.hit + 0.6,
      tones: scales,
      shut: 0.78,
      climb: 0.3,
    })
    beast(s, {
      tone: '#efe2ff',
      edge: '#ffffff',
      size: 0.34,
      side: 2.4,
      high: 0.4,
      t0: s.wind - 0.1,
    })
    boom(s, s.to, s.radius, { tone: '#cda6ff', dirt: 0.5, t: s.hit + 0.35 })
  },
  'twin-reptile'(s) {
    draw(s, 'serpent')
    beast(s, {
      tone: '#efe2ff',
      edge: '#ffffff',
      size: 0.48,
      side: 3,
      high: 0.7,
      t0: s.wind - 0.08,
    })
    beast(s, {
      tone: '#6fdcb8',
      edge: '#eafff6',
      size: 0.48,
      side: -3,
      high: 0.7,
      t0: s.wind - 0.08,
    })
    flurry(s, { n: 4, r: 2.2, tones: scales, span: 0.24 })
    boom(s, s.to, s.radius, { tone: '#b9a0f0' })
  },
  'slithering-serpent'(s) {
    draw(s, 'serpent')
    for (let i = 0; i < 9; i++) {
      const t = s.wind - 0.2 + 0.03 * i
      s.put('slash', t, t + 0.42, (u, _, m, f) => {
        along(s, m, (i + 0.5) / 9, 1.1 * Math.sin(i * 1.5), 0.9)
        m.rotation.set(0, s.yaw + 0.7 * Math.cos(i * 1.5), (i % 2 ? 1 : -1) * 0.5, 'YXZ')
        m.scale.set(i % 2 ? 1.7 : -1.7, 1.7, 1.7)
        Object.assign(f, { k: 1 - (1 - u) ** 1.6, seed: i })
        f.tone.set(scales[i % 3])
      })
    }
    beast(s, {
      tone: '#d7b2ff',
      edge: '#ffffff',
      size: 0.62,
      high: 0.3,
      bend: 1.7,
      t0: s.wind - 0.2,
      t1: s.hit + 0.5,
    })
    trail(s, '#d7b2ff')
    flurry(s, { n: 5, r: 2.8, t: s.hit + 0.1, span: 0.3, tones: scales })
    boom(s, s.to, s.radius, { tone: '#c79dff', t: s.hit + 0.12 })
  },

  // ----------------------------------------------------------------- Gyomei
  'stone-skin'(s) {
    s.hold('war-axe', 0, s.end, false, true)
    cuts(s, null, { r: 2.1, tone: '#d8c08a', white: '#fff6dc' })
    s.put('rubble', s.hit - 0.02, s.end + 0.2, (u, _, m, f) => {
      m.position.copy(front(s)).setY(s.feet.y + 0.05)
      Object.assign(f, {
        k: u,
        spread: 1.3,
        rise: 4,
        drop: 5,
        size: 0.17,
        spin: 12,
        sway: 0,
        hot: 0,
      })
      f.tone.set('#9a9484')
      f.edge.set('#5c574c')
    })
    if (s.step === 2)
      s.put('crack', s.hit, s.end + 0.3, (u, _, m, f) => {
        m.position.copy(mark(s, 0.035)())
        m.scale.setScalar(1.6)
        Object.assign(f, { k: 1, alpha: 1 - u, hot: 0.4 * (1 - u), seed: s.seed })
        f.tone.set('#ffd98a')
      })
  },
  bipolar(s) {
    s.hold('war-axe', 0, s.end, true, true)
    ball(s, (m, age) => {
      const go =
        clamp((age - s.wind) / (s.hit - s.wind)) * (1 - smooth(age, s.hit + 0.25, s.hit + 0.6))
      along(s, m, go, 0, 1.2)
      return go
    })
    boom(s, s.to, s.radius, { tone: '#d8c08a', dirt: 1.7 })
    pillars(s, 5)
  },
  'upper-smash'(s) {
    s.hold('war-axe', 0, s.end, true, true)
    ball(s, (m, age) => {
      const go = clamp((age - s.wind) / (s.hit - s.wind))
      along(s, m, go, 0, 1.3 + 7 * 4 * go * (1 - go) * 0.6 - 0.6 * go)
      return go
    })
    s.put('ring', s.wind, s.hit, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.07
      m.scale.setScalar(s.radius * (1.1 - 0.5 * u))
      Object.assign(f, { k: 0.8, alpha: smooth(u, 0, 0.3) })
      f.tone.set('#d8c08a')
    })
    boom(s, s.to, s.radius, { tone: '#e2c890', dirt: 2.1 })
    pillars(s, 7)
  },
  'volcanic-rock'(s) {
    s.hold('war-axe', 0, s.end, true, true)
    ball(
      s,
      (m, age) => {
        const out = smooth(age, 0.1, s.hit) * (1 - smooth(age, s.end - 0.45, s.end - 0.1))
        const a = s.yaw + age * 10
        m.position.copy(s.feet)
        m.position.x += Math.sin(a) * s.radius * 0.72 * out
        m.position.z += Math.cos(a) * s.radius * 0.72 * out
        m.position.y += 1.1
        return out
      },
      0.1,
      s.end - 0.1,
    )
    wheel(s, {
      n: 3,
      r: s.radius * 0.72,
      y: 1.1,
      tones: ['#ff9a5c', '#ffe0b0'],
      turns: 10,
      t1: s.end - 0.3,
      k: 0.7,
    })
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05
      blaze(
        s,
        (q) => {
          v.copy(q.feet)
          v.x += Math.cos(a) * s.radius * 0.7
          v.z += Math.sin(a) * s.radius * 0.7
          return v
        },
        0.6,
        s.hit + 0.09 * i,
        s.end,
        { tone: '#ff4c00', rise: 1.8, size: 1 },
      )
    }
    boom(s, s.to, s.radius, { tone: '#ff9a5c', dirt: 1.8 })
  },
  'arcs-of-justice'(s) {
    s.hold('war-axe', 0, s.wind, false, true)
    // The axe from the left, the flail from the right, and then the heel.
    s.prop('war-axe', s.wind, s.hit + 0.3, (_, age, m) => {
      const go = clamp((age - s.wind) / (s.hit - s.wind))
      along(s, m, go, -4 * Math.sin(pi * go), 1.4 + 2.2 * Math.sin(pi * go))
      m.rotation.set(age * 17, s.yaw, 0, 'YXZ')
      m.scale.setScalar(1.9)
    })
    ball(
      s,
      (m, age) => {
        const go = clamp((age - s.wind) / (s.hit - s.wind))
        along(s, m, go, 4 * Math.sin(pi * go), 1.4 + 2.2 * Math.sin(pi * go))
        return go
      },
      s.wind,
      s.hit + 0.4,
      2,
    )
    for (let i = 0; i < 3; i++)
      boom(s, s.to, s.radius * (0.6 + 0.2 * i), {
        tone: '#ffd98a',
        t: s.hit + 0.17 * i,
        dirt: 1.6,
        dome: i === 2 ? 1 : 0.4,
        crater: i === 2 ? 1 : 0,
      })
    pillars(s, 9)
  },

  // ------------------------------------------------------------------- Giyu
  'striking-tide'(s) {
    cuts(s, 'water', { tone: '#1f6fd0', white: '#d8f4ff', layers: 3 })
    spray(s, front, 1.1, s.hit - 0.04, { tone: '#6fc0ff', size: 0.07, rise: 3, span: 0.5 })
  },
  'twisted-whirlpool'(s) {
    draw(s, 'water')
    wheel(s, {
      n: 7,
      r: 2.7,
      y: 0.25,
      climb: 0.27,
      tones: deep,
      turns: 14,
      t1: s.end - 0.2,
      grow: 0.6,
      k: 0.84,
    })
    s.put('swirl', s.wind * 0.4, s.end, (u, _, m, f) => {
      m.position.copy(s.feet).y += 0.1
      m.rotation.x = -pi / 2
      m.scale.setScalar(s.radius * 2 * smooth(u, 0, 0.3))
      Object.assign(f, { k: 0.4 + u, alpha: 0.8 * fade(u, 0.15, 0.6) })
      f.tone.set('#3f9cf0')
    })
    wet(s)
    boom(s, s.to, s.radius, { tone: '#4fb0ff', dirt: 0.2, crater: 0 })
  },
  'constant-flux'(s) {
    draw(s, 'water')
    wheel(s, { n: 4, r: 2, tones: deep, fan: 0.3, turns: 18, t1: s.wind + 0.6, k: 0.82 })
    beast(s, {
      tone: '#1c6fc8',
      edge: '#dff8ff',
      size: 0.8,
      high: 2.6,
      side: -1.6,
      t1: s.hit + 0.35,
    })
    wet(s)
    s.put('column', s.hit, s.hit + 0.8, (u, _, m, f) => {
      m.position.copy(s.to)
      m.scale.set(2 + u, 5 * (1 - u * u), 2 + u)
      Object.assign(f, { alpha: 0.7 * (1 - u), hot: 0.4 })
      f.tone.set('#6fc0ff')
    })
    boom(s, s.to, s.radius, { tone: '#4fb0ff', edge: '#eaffff' })
  },
  'waterfall-basin'(s) {
    draw(s, 'water')
    wheel(s, { n: 2, r: 2.2, y: 1.5, tilt: pi / 2, tones: deep, turns: -11, t1: s.hit + 0.1 })
    for (let i = 0; i < 6; i++)
      s.put('column', s.hit - 0.12 + 0.02 * i, s.end, (u, age, m, f) => {
        along(s, m, 1, (i - 2.5) * 0.72, 0)
        m.scale.set(0.55, 6.5 * smooth(u, 0, 0.1) * (1 - 0.5 * u), 0.55)
        m.rotation.y = age * 5 + i
        Object.assign(f, { alpha: 0.75 * fade(u, 0.05, 0.4), hot: 0.45 })
        f.tone.set(deep[i % 2])
      })
    wet(s)
    boom(s, s.to, s.radius, { tone: '#6fc6ff', edge: '#eaffff', dirt: 0.8 })
  },
  'dead-calm'(s) {
    draw(s, 'water')
    // A sheet of still water. Then hundreds of cuts that nobody saw begin.
    s.put('orb', 0.1, s.end - 0.3, (u, _, m, f) => {
      m.position.copy(s.feet)
      const grow = smooth(u, 0, 0.45)
      m.scale.set(s.radius * grow, 0.09, s.radius * grow)
      Object.assign(f, { spin: 0.4, hollow: 0.5, alpha: 0.5 * fade(u, 0.15, 0.7) })
      f.tone.set('#3f8fd8')
      f.edge.set('#eaffff')
    })
    for (let i = 0; i < 4; i++)
      pool(s, feet, s.radius * 0.95, 0.15 + 0.2 * i, 0.95 + 0.2 * i, '#cfeeff')
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4,
        r = s.radius * 0.22 * Math.sqrt(i)
      const t = s.hit + 0.02 * i
      s.put('bolt', t, t + 0.3, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r - 1.1 * Math.cos(a * 1.7)
        m.position.z += Math.sin(a) * r - 1.1 * Math.sin(a * 1.7)
        m.position.y += 0.6 + 1.1 * ((i * 0.37) % 1)
        m.rotation.set(0.5 * Math.sin(i * 3), a * 1.7, 0, 'YXZ')
        Object.assign(f, { len: 2.6, wide: 0.035, sway: 0, alpha: 1 - u })
        f.tone.set(i % 2 ? '#ffffff' : '#9fd8ff')
      })
    }
    boom(s, s.to, s.radius, { tone: '#9fd8ff', dirt: 0, crater: 0, t: s.hit + 0.35, dome: 0.5 })
  },

  // ----------------------------------------------------------------- Sanemi
  'purifying-claws'(s) {
    const move = cuts(s, 'wind', { tone: '#5fd47a', white: '#f2fff0', r: 1.9 })
    const [tilt, back, y] = angles[move]
    for (let i = 0; i < 3; i++)
      swing(s, {
        r: 1.75,
        y: y + 0.24 * (i - 1),
        tilt: tilt + 0.05 * i,
        back,
        tone: gale[i % 2],
        from: 0.09 + 0.012 * i,
        reach: 0.45,
      })
  },
  'dust-whirlwind'(s) {
    draw(s, 'wind')
    trail(s, '#9df0a4')
    // The cyclone lies down and runs ahead of him.
    for (const k of [1, 0.6])
      s.put('column', s.wind - 0.2, s.hit + 0.45, (u, age, m, f) => {
        m.position.copy(s.from).setY(s.from.y + 1.1)
        m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
        m.rotateY(age * 14 * k)
        m.scale.set(1.25 * k, (s.span + 1) * smooth(u, 0, 0.3), 1.25 * k)
        Object.assign(f, { alpha: 0.5 * fade(u, 0.1, 0.5), hot: 0.3 })
        f.tone.set('#7fe08a')
      })
    for (let i = 0; i < 14; i++)
      s.put('slash', s.wind - 0.22 + 0.016 * i, s.hit + 0.4, (u, age, m, f) => {
        along(s, m, (i + 0.5) / 14, 0, 1.1)
        m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
        m.rotateY(age * 16 + i * 0.9)
        m.scale.setScalar(1.35 + 0.1 * i)
        Object.assign(f, { k: 0.72, alpha: 1.4 * fade(u, 0.08, 0.65), seed: i })
        f.tone.set(gale[i % 3])
      })
    s.put('rubble', s.wind, s.end, (u, _, m, f) => {
      m.position.lerpVectors(s.from, s.to, 0.6)
      Object.assign(f, { k: u, spread: 3, rise: 5, drop: 6, size: 0.14, spin: 14, sway: 0, hot: 0 })
      f.tone.set(s.soil)
      f.edge.set(s.soil).multiplyScalar(0.55)
    })
    boom(s, s.to, s.radius, { tone: '#9df0a4', dirt: 1.2 })
  },
  'rising-dust'(s) {
    draw(s, 'wind')
    crescents(s, { n: 4, gap: 0.8, r: 1.3, lean: 0.15, tones: gale, y: 0.5 })
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05
      s.put('slash', s.hit + 0.03 * i, s.hit + 0.55 + 0.03 * i, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * 1.4
        m.position.z += Math.sin(a) * 1.4
        m.position.y += 0.4 + 4.5 * u
        m.rotation.set(0, a, pi / 2, 'YXZ')
        m.scale.setScalar(1.7)
        Object.assign(f, { k: 0.75, alpha: fade(u, 0.1, 0.6), seed: i })
        f.tone.set(gale[i % 3])
      })
    }
    whirlwind(s, { r: s.radius * 0.42, high: 6, tone: '#8fe89a', alpha: 0.34 })
    boom(s, s.to, s.radius, { tone: '#9df0a4', dirt: 1.7, dome: 0.4 })
  },
  'cold-mountain'(s) {
    draw(s, 'wind')
    for (let i = 0; i < 5; i++)
      s.put('slash', s.wind - 0.16 + 0.05 * i, s.hit + 0.35 + 0.05 * i, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.y += lerp(4 - 0.4 * i, 0.4, u)
        m.rotation.set(0.12, s.yaw + i * 1.2, 0.12, 'YXZ')
        m.scale.setScalar(s.radius * (0.35 + 0.6 * u))
        Object.assign(f, { k: 0.86, alpha: fade(u, 0.08, 0.75), seed: i })
        f.tone.set(['#8fe8dc', '#e6fffb', '#6fd8a0'][i % 3])
      })
    fog(s, goal, s.radius * 0.6, s.hit, s.end, '#d4f4ee', 0.2)
    boom(s, s.to, s.radius, { tone: '#a8efe0', dirt: 1.1 })
  },
  'idaten-typhoon'(s) {
    draw(s, 'wind')
    wheel(s, { n: 5, r: 2.6, fan: 0.4, y: 1.6, tones: gale, turns: 16, t1: s.hit + 0.2 })
    crescents(s, { n: 5, gap: 1.2, r: 1.8, lean: 0.35, tones: gale })
    whirlwind(s, { r: s.radius * 0.55, high: 9, tone: '#7fe08a', alpha: 0.4 })
    s.put('rubble', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        k: u,
        spread: s.radius,
        rise: 11,
        drop: 9,
        size: 0.3,
        spin: 13,
        sway: 0,
        hot: 0,
      })
      f.tone.set(s.soil)
      f.edge.set(s.soil).multiplyScalar(0.55)
    })
    boom(s, s.to, s.radius, { tone: '#8fe89a', dirt: 1.6 })
  },
}

// Gyomei's flail on its chain. `path` moves the ball and says how far out it is.
function ball(s, path, t0 = s.wind * 0.25, t1 = s.hit + 0.6, size = 1.4) {
  const at = v.clone()
  const place = (m, age) => {
    if (t0 < s.wind && t0 !== 0.1 && age < s.wind) {
      // It turns over his head first.
      const a = s.yaw + age * 15
      m.position.copy(s.hand)
      m.position.x += Math.sin(a) * 1.1
      m.position.z += Math.cos(a) * 1.1
      m.position.y += 0.25
    } else path(m, age)
  }
  s.prop('spiked-ball', t0, t1, (_, age, m) => {
    place(m, age)
    at.copy(m.position)
    m.rotation.set(age * 9, age * 4, 0)
    m.scale.setScalar(size)
  })
  for (let i = 0; i < 3; i++)
    s.prop('links', t0, t1, (_, __, m) => {
      const from = w.lerpVectors(s.hand, at, i / 3)
      m.position.copy(from)
      m.lookAt(at)
      const long = s.hand.distanceTo(at) / 3
      m.scale.set(1.2, 1.2, Math.max(0.05, long))
    })
  s.put('glow', t0, t1, (u, _, m, f) => {
    m.position.copy(at)
    m.scale.setScalar(1.5 * size)
    s.face(m)
    f.alpha = 0.35 * fade(u, 0.1, 0.7)
    f.tone.set('#ffd98a')
  })
}
// Slabs of rock pushed up round the blow.
function pillars(s, n) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * pi * 2 + s.seed
    s.put('rock', s.hit + 0.02 * i, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      m.position.x += Math.cos(a) * s.radius * 0.6
      m.position.z += Math.sin(a) * s.radius * 0.6
      m.position.y += lerp(-0.7, 0.25, smooth(u, 0, 0.1)) - 1.4 * smooth(u, 0.75, 1)
      m.rotation.set(0.4 * Math.sin(a), a, 0.4 * Math.cos(a))
      m.scale.set(0.45, 0.95 + 0.3 * Math.sin(i * 3), 0.45)
      f.hot = 0.25 * (1 - u)
      f.tone.copy(c('#8d8676'))
    })
  }
}
