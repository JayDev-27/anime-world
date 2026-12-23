import {
  boom,
  clamp,
  fade,
  gather,
  lunge,
  mark,
  petals,
  pi,
  shockwave,
  smooth,
  strikeFrom,
  swing,
  trail,
  v,
} from './strokes.js'

// Attacks of the original cast, written like the ones in effects.js.
// A point beside the line of attack: `ahead` runs from the character to the
// target, `side` is in metres to their right.
function along(s, m, ahead, side = 0, up = 0) {
  m.position.lerpVectors(s.from, s.to, ahead)
  m.position.x += s.dir.z * side
  m.position.z -= s.dir.x * side
  m.position.y += up
  return m
}
// Where a thrown thing is on its way, with an arc of `high` metres.
function flying(s, m, age, high = 1.6) {
  const go = clamp((age - s.wind) / (s.hit - s.wind))
  if (go <= 0) m.position.copy(s.hand)
  else {
    m.position.lerpVectors(s.release ?? s.hand, strikeFrom(s, 0.15), go)
    m.position.y += high * 4 * go * (1 - go)
  }
  return go
}
// A soft cloud: mist, spray, dust or smoke.
function cloud(
  s,
  at,
  r,
  t0,
  t1,
  { tone = '#d9dee6', edge = '#ffffff', alpha = 0.22, rise = 1.4 } = {},
) {
  s.put('flame', t0, t1, (u, _, m, f) => {
    m.position.copy(at)
    Object.assign(f, {
      spread: r * (0.6 + 0.4 * smooth(u, 0, 0.4)),
      rise,
      size: r * 0.62,
      alpha: alpha * fade(u, 0.1, 0.45),
    })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
function spray(
  s,
  at,
  r,
  t,
  { tone, edge = '#ffffff', size = 0.12, rise = 6, span = 0.9, hot = 0.4 },
) {
  s.put('shards', t, t + span, (u, _, m, f) => {
    m.position.copy(at)
    Object.assign(f, { k: u, spread: r, rise, drop: rise * 1.2, size, spin: 9, sway: 0, hot })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
function flask(s, name, high = 1.8) {
  s.prop(name, 0.04, s.hit, (_, age, m) => {
    const go = flying(s, m, age, high)
    m.rotation.set(go * 11, s.yaw, go * 4)
    m.scale.setScalar(1.7)
  })
  s.put('bolt', s.wind, s.hit, (u, age, m, f) => {
    flying(s, m, age - 0.05, high)
    m.rotation.set(0, s.yaw + pi, 0)
    Object.assign(f, { len: 0.6, wide: 0.05, sway: 0.03, alpha: 0.5 * fade(u) })
    f.tone.set(s.color)
  })
  spray(s, strikeFrom(s, 0.2).clone(), 1.4, s.hit, {
    tone: '#dff6f2',
    size: 0.07,
    rise: 3,
    span: 0.6,
  })
}

// Thin rings of sound, one inside the other. `flat` lays them on the ground plane.
function ringing(s, at, r, t, n = 3, flat = false) {
  for (let i = 0; i < n; i++)
    s.put('ring', t + 0.07 * i, t + 0.55 + 0.07 * i, (u, _, m, f) => {
      m.position.copy(at)
      if (!flat) m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
      m.scale.setScalar(r * (1 + 0.35 * i))
      Object.assign(f, { k: 1 - (1 - u) ** 2, alpha: (1 - u) * (1 - 0.2 * i) })
      f.tone.set(i % 2 ? '#ffe9df' : s.color)
    })
}

export const originalEffects = {
  // Ren carries the road lamps of the valley.
  'lantern-arc'(s) {
    s.hold('lantern', 0, 0.85)
    const back = s.step === 1
    const tilt = [0.35, -0.3, 1.45][s.step]
    swing(s, { r: 2.1, y: 1.15, tilt, back })
    swing(s, { tone: '#fff0c4', r: 1.85, y: 1.17, tilt: tilt + 0.05, back, from: 0.1, to: 0.32 })
    s.put('burst', 0.08, s.hit + 0.35, (u, _, m, f) => {
      m.position.copy(s.hand).addScaledVector(s.dir, 0.7)
      Object.assign(f, { k: u, spread: 1.3, size: 0.09, rise: 0.8, alpha: 1 - u })
      f.tone.set('#ff9a3c')
    })
    shockwave(s, mark(s, 1.05), s.color, 0.85)
  },
  'moth-swarm'(s) {
    gather(s, { size: 0.5, edge: '#fff0c4' })
    for (let i = 0; i < 4; i++)
      s.put('crows', s.wind + 0.06 * i, s.hit + 0.05 * i, (u, _, m, f) => {
        m.position.copy(s.from).setY(s.from.y + 0.8 + 0.5 * i)
        m.rotation.y = s.yaw
        const alpha = 1 - smooth(u, 0.9, 1)
        Object.assign(f, { k: u, len: s.span, spread: 1 + 0.5 * i, rise: 0.8, size: 0.2, alpha })
        f.tone.set(i % 2 ? '#ffe3a1' : s.color)
      })
    // They settle on the target and go up like sparks.
    s.put('petals', s.hit - 0.05, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, { k: u, spread: 2.4, rise: 4, drop: 1.6, size: 0.12, spin: 14, hot: 0.8 })
      f.tone.set(s.color)
      f.edge.set('#fff3cf')
    })
    s.put('flame', s.hit, s.hit + 0.9, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, { spread: s.radius * 0.4, rise: 2.4, size: 1.1 * (1 - 0.6 * u) })
      f.alpha = 1 - smooth(u, 0.4, 1)
      f.tone.set('#ff7a1c')
      f.edge.set('#ffe7a6')
    })
    boom(s, s.to, s.radius * 0.8, { dome: 0.3, crater: 0, dirt: 0 })
  },
  'noon-flash'(s) {
    gather(s, { size: 0.9, edge: '#ffffff' })
    s.hold('lantern', 0, s.end - 0.4)
    s.put('orb', s.wind * 0.3, s.hit + 0.25, (u, age, m, f) => {
      m.position.copy(s.from).y += 2.5
      m.scale.setScalar(0.5 * smooth(u, 0, 0.7) + 0.5 * smooth(age, s.hit - 0.05, s.hit + 0.1))
      Object.assign(f, { spin: 8, hot: 1, alpha: 1 - smooth(u, 0.85, 1) })
      f.tone.set(s.color)
      f.edge.set('#ffffff')
    })
    // Sixteen beams, like the spokes of a wheel.
    for (let i = 0; i < 16; i++)
      s.put('bolt', s.hit, s.hit + 0.55, (u, _, m, f) => {
        m.position.copy(s.from).y += 2.5
        m.rotation.set(0.24, (i / 16) * 2 * pi, 0, 'YXZ')
        const len = s.radius * 1.35 * smooth(u, 0, 0.15)
        Object.assign(f, { len, wide: 0.16 * (1 - u), sway: 0, alpha: 1 - u })
        f.tone.set(i % 2 ? s.color : '#fff4d6')
      })
    boom(s, s.to, s.radius, { dome: 0.7, crater: 0, dirt: 0.3 })
  },
  'long-shadow'(s) {
    gather(s, { tone: '#5b3a78', edge: s.color, size: 0.5 })
    // The lamp goes behind Ren and their shadow runs out ahead.
    s.prop('road-lamp', 0.1, s.hit + 0.3, (u, _, m) => {
      m.position.copy(s.from).addScaledVector(s.dir, -0.8)
      m.position.y += 1.7
      m.scale.setScalar(smooth(u, 0, 0.15) * (1 - smooth(u, 0.9, 1)))
    })
    for (let i = 0; i < 7; i++) {
      const at = i / 6
      const t = s.wind + at * (s.hit - s.wind)
      s.put('blackflame', t, t + 0.75, (u, _, m, f) => {
        along(s, m, at, 0.35 * Math.sin(i * 2.3))
        Object.assign(f, { spread: 0.35 + 0.5 * at, rise: 1.1 + 1.6 * at, size: 0.85 + 0.6 * at })
        f.alpha = fade(u, 0.1, 0.5)
        f.tone.set('#6d3fa0')
      })
    }
    // At the end it stands up, taller than anyone.
    s.put('blackflame', s.hit - 0.05, s.end - 0.2, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, { spread: s.radius * 0.35, rise: 6, size: 2.2, alpha: fade(u, 0.1, 0.6) })
      f.tone.set('#7a48b8')
    })
    boom(s, s.to, s.radius, { tone: '#8b5cc4', edge: s.color, dome: 0.5 })
  },
  'lamp-road'(s) {
    gather(s, { size: 0.5, edge: '#fff0c4' })
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1.5 : -1.5
      const at = 0.18 + 0.82 * (Math.floor(i / 2) / 2)
      const lit = s.wind * (0.3 + 0.1 * i)
      const pop = s.hit + 0.07 * i
      const spot = along(s, { position: s.from.clone() }, at, side * (1 - 0.35 * at), 1.35).position
      s.prop('road-lamp', lit, pop, (u, age, m) => {
        m.position.copy(spot).y += 0.12 * Math.sin(age * 3 + i)
        m.rotation.set(0, age * 0.8, 0.12 * Math.sin(age * 4 + i))
        m.scale.setScalar(smooth(u, 0, 0.18))
      })
      s.put('glow', lit, pop, (u, _, m, f) => {
        m.position.copy(spot)
        m.scale.setScalar(1.3 * smooth(u, 0, 0.3))
        s.face(m)
        f.alpha = 0.5
        f.tone.set(s.color)
      })
      s.put('flame', pop, pop + 0.6, (u, _, m, f) => {
        m.position.copy(spot).y -= 0.9
        Object.assign(f, { spread: 0.9, rise: 2.2, size: 1.3 * (1 - 0.5 * u), alpha: 1 - u })
        f.tone.set('#ff7a1c')
        f.edge.set('#ffe7a6')
      })
      s.put('burst', pop, pop + 0.6, (u, _, m, f) => {
        m.position.copy(spot)
        Object.assign(f, { k: u, spread: 1.9, size: 0.14, drop: 0.8 })
        f.tone.set(s.color)
      })
    }
    boom(s, s.to, s.radius * 0.85, { dome: 0.4, dirt: 0.6 })
  },

  // Suzu fights with sound. Every hit leaves rings in the air.
  'ring-cut'(s) {
    s.hold('ring-blade', 0, 0.75)
    s.hold('ring-blade', 0, 0.75, true)
    if (s.step === 2)
      for (const y of [0.85, 1.3]) {
        swing(s, { r: 1.7, y, to: 0.36 })
        swing(s, { r: 1.7, y, back: true, to: 0.36, tone: '#ffe2d8' })
      }
    else swing(s, { r: 1.6, y: 1.15, tilt: s.step ? -0.5 : 0.5, back: !!s.step })
    ringing(s, mark(s, 1.15)().clone(), 0.9, s.hit, 3)
    shockwave(s, mark(s, 1.15), s.color, 0.75)
  },
  'echo-step'(s) {
    s.hold('ring-blade', 0, s.end - 0.1)
    s.hold('ring-blade', 0, s.end - 0.1, true)
    trail(s, s.color)
    // The same step again and again, each fainter than the last.
    for (let i = 0; i < 5; i++) {
      const at = i / 4
      const t = s.wind * (0.35 + 0.55 * at)
      const spot = along(s, { position: s.from.clone() }, at, 0, 1).position
      ringing(s, spot, 0.8 + 0.15 * i, t, 2, true)
      s.put('slash', t, t + 0.4, (u, _, m, f) => {
        m.position.copy(spot)
        m.rotation.set(0, s.yaw, i % 2 ? 0.7 : -0.7, 'YXZ')
        m.scale.set(i % 2 ? 1.5 : -1.5, 1.5, 1.5)
        Object.assign(f, { k: u, seed: i, alpha: 0.45 + 0.13 * i })
        f.tone.set(i % 2 ? '#ffe2d8' : s.color)
      })
    }
    boom(s, s.to, s.radius, { dome: 0.35, crater: 0, dirt: 0.4 })
  },
  'still-air'(s) {
    gather(s, { size: 0.5, tone: '#ffffff', edge: s.color })
    s.put('orb', s.wind * 0.6, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      m.scale.setScalar(s.radius * (1 - (1 - smooth(u, 0, 0.3)) ** 2))
      Object.assign(f, { hollow: 1, spin: 0.15, k: 0.25, alpha: 0.5 * fade(u, 0.15, 0.75) })
      f.tone.set('#ffd9cc')
      f.edge.set('#ffffff')
    })
    // Dust and petals hang where they were until the bell lets go.
    s.put('petals', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      const k = 0.32 + 0.05 * u + 0.6 * smooth(u, 0.72, 1)
      Object.assign(f, {
        k,
        spread: s.radius * 0.95,
        rise: 6,
        drop: 5,
        size: 0.15,
        spin: 1,
        hot: 0.3,
      })
      f.tone.set(s.color)
      f.edge.set('#ffffff')
    })
    for (let i = 0; i < 4; i++)
      ringing(
        s,
        strikeFrom(s, 0.15 + 0.7 * i).clone(),
        s.radius * (0.9 - 0.14 * i),
        s.hit + 0.08 * i,
        1,
        true,
      )
  },
  'great-bell'(s) {
    gather(s, { size: 0.6 })
    s.prop('bell', s.wind * 0.6, s.end, (u, age, m) => {
      const fall = clamp((age - s.wind) / (s.hit - s.wind))
      const since = Math.max(0, age - s.hit)
      m.position.copy(s.to).y += 6.5 * (1 - fall * fall)
      const shake = Math.sin(since * 34) * 0.06 * Math.exp(-since * 4)
      m.rotation.set(shake, s.yaw, shake * 0.7)
      m.scale.setScalar(1.35 * smooth(u, 0, 0.1) * (1 - smooth(u, 0.9, 0.99)))
    })
    s.put('glow', s.wind * 0.6, s.wind + 0.15, (u, _, m, f) => {
      m.position.copy(strikeFrom(s, 7.8))
      m.scale.setScalar(5)
      s.face(m)
      f.alpha = 0.6 * fade(u)
      f.tone.set(s.color)
    })
    // One stroke, heard as rings that climb and widen.
    for (let i = 0; i < 6; i++)
      ringing(
        s,
        strikeFrom(s, 0.2 + 0.5 * i).clone(),
        s.radius * (0.7 + 0.12 * i),
        s.hit + 0.09 * i,
        1,
        true,
      )
    boom(s, s.to, s.radius, { dirt: 1.2, dome: 0.5, edge: '#ffe0a0' })
  },
  'ribbon-dance'(s) {
    s.hold('ring-blade', 0, 0.8)
    s.hold('ring-blade', 0, 0.8, true)
    for (let i = 0; i < 10; i++) {
      const t = 0.06 + 0.05 * i
      s.put('slash', t, t + 0.42, (u, _, m, f) => {
        m.position.copy(s.feet).y += 0.5 + 0.17 * i
        m.rotation.set(0.12 * Math.sin(i), s.yaw + i * 1.3, 0.22 * Math.cos(i * 2), 'YXZ')
        const r = s.radius * (0.45 + 0.055 * i)
        m.scale.set(i % 2 ? r : -r, r, r)
        Object.assign(f, { k: u, seed: i, alpha: 0.85 })
        f.tone.set(i % 3 ? s.color : '#ffe2d8')
      })
    }
    ringing(s, s.to.clone().setY(s.to.y + 1), s.radius, s.hit, 3)
    petals(s, s.to, s.radius * 0.8, s.hit - 0.1, { tone: s.color, edge: '#ffffff', high: 0.8 })
    boom(s, s.to, s.radius, { dome: 0, crater: 0, dirt: 0.5 })
  },

  // Isolde brings the harbour along.
  'anchor-swing'(s) {
    s.hold('anchor-staff', 0, 0.95)
    const tilt = [0.15, -0.35, 1.5][s.step]
    swing(s, { r: 2.2, y: 1.1, tilt, back: s.step === 1, to: 0.4 })
    swing(s, { r: 1.95, y: 1.1, tilt, back: s.step === 1, tone: '#eafff9', from: 0.1, to: 0.34 })
    const at = mark(s, s.step === 2 ? 0.2 : 1.1)
    spray(s, at().clone(), 1.6, s.hit, { tone: s.color, size: 0.08, rise: 4, span: 0.7 })
    if (s.step === 2) boom(s, at().clone(), 1.6, { dome: 0, dirt: 0.8 })
    shockwave(s, at, s.color, 1)
  },
  'tide-wall'(s) {
    gather(s, { size: 0.7, edge: '#eafff9' })
    // A wall of water runs from the captain to the target and breaks there.
    for (let i = 0; i < 9; i++) {
      const side = (i - 4) / 4
      s.put('column', s.wind, s.hit + 0.35, (u, age, m, f) => {
        const go = clamp((age - s.wind) / (s.hit - s.wind))
        along(s, m, 0.08 + 0.92 * go, side * 2.7, -0.1)
        m.position.addScaledVector(s.dir, -0.7 * side * side)
        const high = (3.3 - 1.1 * side * side) * smooth(u, 0, 0.25) * (1 - smooth(u, 0.75, 1))
        m.scale.set(0.62, Math.max(0.01, high + 0.3 * Math.sin(age * 9 + i)), 0.62)
        Object.assign(f, { alpha: 1.5, hot: 0.55, seed: i })
        f.tone.set(i % 2 ? '#2fa7a0' : s.color)
      })
    }
    s.put('burst', s.wind, s.hit, (u, _, m, f) => {
      along(s, m, 0.1 + 0.9 * u, 0, 2.6)
      Object.assign(f, { k: (u * 3) % 1, spread: 2.8, size: 0.2, drop: 1.5, alpha: 0.8 })
      f.tone.set('#eafff9')
    })
    cloud(s, s.to, s.radius * 0.7, s.hit - 0.08, s.hit + 0.9, { tone: '#9fe6da', alpha: 0.4 })
    spray(s, s.to, s.radius, s.hit, { tone: '#8be8da', size: 0.16, rise: 8 })
    boom(s, s.to, s.radius, { edge: '#eafff9', dirt: 0.4, crater: 0, dome: 0.4 })
  },
  'chain-haul'(s) {
    const spot = (age) => {
      const out = clamp((age - s.wind) / (s.hit - s.wind))
      const home = smooth(age, s.hit + 0.18, s.end - 0.12)
      return out * (1 - 0.86 * home)
    }
    s.prop('anchor', s.wind * 0.5, s.end - 0.08, (_, age, m) => {
      m.position.lerpVectors(s.hand, strikeFrom(s, 0.8), spot(age))
      m.rotation.set(0, s.yaw, age * 7 * (1 - clamp((age - s.hit) * 9)), 'YXZ')
      m.scale.setScalar(0.9)
    })
    s.prop('chain', s.wind, s.end - 0.08, (_, age, m) => {
      const end = v.lerpVectors(s.hand, strikeFrom(s, 0.8), spot(age))
      m.position.copy(s.hand)
      const far = m.position.distanceTo(end)
      m.lookAt(end)
      m.scale.set(1.4, 1.4, Math.max(0.05, far - 0.5))
    })
    s.put('ring', s.hit + 0.15, s.end - 0.1, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.08
      m.scale.setScalar(s.radius * (1.2 - u))
      Object.assign(f, { k: 0.9, alpha: 0.8 * fade(u) })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dome: 0.25 })
  },
  broadside(s) {
    s.hold('anchor-staff', 0, s.end - 0.5)
    for (let i = 0; i < 5; i++) {
      const side = i - 2
      const from = s.from.clone()
      from.x += s.dir.z * side * 1.35 - s.dir.x * 1.2
      from.z += -s.dir.x * side * 1.35 - s.dir.z * 1.2
      from.y += 1.9 + 0.25 * Math.abs(side)
      const wait = 0.07 * ((i * 2) % 5)
      const to = s.to.clone()
      to.x += s.dir.z * side * 0.95 + 0.4 * Math.sin(i * 4)
      to.z += -s.dir.x * side * 0.95 + 0.4 * Math.cos(i * 4)
      // A gun port opens in the air: ring, smoke, fire.
      s.put('ring', s.wind * 0.25 + 0.05 * i, s.wind + wait + 0.35, (u, _, m, f) => {
        m.position.copy(from)
        m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
        m.scale.setScalar(0.62)
        Object.assign(f, { k: 0.85, alpha: fade(u, 0.2, 0.8) })
        f.tone.set(s.color)
      })
      s.put('glow', s.wind + wait, s.wind + wait + 0.2, (u, _, m, f) => {
        m.position.copy(from).addScaledVector(s.dir, 0.4)
        m.scale.setScalar(2 * (1 - 0.4 * u))
        s.face(m)
        Object.assign(f, { alpha: 1 - u, hot: 1 })
        f.tone.set('#ffb04a')
      })
      cloud(s, from, 0.8, s.wind + wait, s.wind + wait + 0.8, {
        tone: '#c9c6bf',
        alpha: 0.24,
        rise: 0.8,
      })
      s.prop('cannonball', s.wind + wait, s.hit + wait, (u, age, m) => {
        m.position.lerpVectors(from, to, u)
        m.position.y += 3.2 * u * (1 - u)
        m.rotation.set(age * 8, 0, age * 3)
      })
      boom(s, to, s.radius * 0.45, {
        tone: '#ffb04a',
        edge: '#fff0c9',
        t: s.hit + wait,
        dome: 0.4,
        crater: i === 0 ? 1 : 0,
        dirt: 0.8,
      })
    }
    s.put('ring', s.hit, s.hit + 0.8, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.1
      m.scale.setScalar(s.radius * 1.2)
      f.k = u
      f.tone.set(s.color)
    })
  },
  maelstrom(s) {
    gather(s, { size: 0.6 })
    s.put('swirl', s.wind * 0.8, s.end, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.09
      m.rotation.x = -pi / 2
      m.scale.setScalar(s.radius * 2.6 * smooth(u, 0, 0.25))
      Object.assign(f, { k: 0.45 + 0.3 * u, alpha: 0.85 * fade(u, 0.1, 0.75) })
      f.tone.set('#36b8aa')
    })
    for (let i = 0; i < 6; i++)
      s.put('slash', s.hit - 0.15 + 0.08 * i, s.end - 0.2, (u, age, m, f) => {
        m.position.copy(s.to).y += 0.3 + 0.42 * i
        m.rotation.y = -age * (5.5 - 0.4 * i) + i * 2.1
        const r = s.radius * (0.35 + 0.11 * i)
        m.scale.set(r, r * 0.8, r)
        Object.assign(f, { k: 0.55, seed: i, alpha: 0.8 * fade(u, 0.12, 0.7) })
        f.tone.set(i % 2 ? s.color : '#c9fff4')
      })
    s.put('column', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      const r = s.radius * 0.42
      m.scale.set(r, 6 * smooth(u, 0, 0.2), r)
      Object.assign(f, { alpha: 0.8 * fade(u, 0.1, 0.6), hot: 0.5 })
      f.tone.set(s.color)
    })
    spray(s, s.to, s.radius, s.hit, { tone: '#8be8da', size: 0.17, rise: 9, span: 1.2 })
    boom(s, s.to, s.radius, { edge: '#eafff9', dome: 0.3, crater: 0, dirt: 0.4 })
  },

  // Pip works a rig that is mostly rope.
  'line-whip'(s) {
    for (let i = 0; i < 3; i++)
      s.put('bolt', 0.05 + 0.02 * i, s.hit + 0.24, (u, _, m, f) => {
        m.position.copy(s.hand)
        const from = s.step === 1 ? 1.2 : -1.2
        m.rotation.set(
          s.step === 2 ? -0.7 + 0.9 * u : 0,
          s.yaw + from * (1 - 1.7 * u) * (s.step < 2),
          0,
          'YXZ',
        )
        Object.assign(f, { len: 2.9 * smooth(u, 0, 0.35), wide: 0.035, sway: 0.3 * (1 - u) })
        f.alpha = 1 - smooth(u, 0.7, 1)
        f.tone.set(['#c9ab74', s.color, '#fff4d8'][i])
      })
    swing(s, {
      r: 1.95,
      y: 1.05,
      tilt: [0.25, -0.25, 1.4][s.step],
      back: s.step === 1,
      tone: '#ffe9bb',
    })
    shockwave(s, mark(s, 1.05), s.color, 0.8)
  },
  'sail-glide'(s) {
    s.prop('sail', 0.08, s.hit + 0.1, (u, age, m) => {
      m.position.copy(s.feet)
      m.rotation.set(0.12 * Math.sin(age * 9), s.yaw, 0, 'YXZ')
      m.scale.setScalar(smooth(u, 0, 0.22) * (1 - smooth(u, 0.86, 1)))
    })
    trail(s, '#fff4d8')
    for (let i = 0; i < 3; i++)
      s.put('bolt', 0.15, s.hit, (u, _, m, f) => {
        m.position.copy(s.feet).y += 0.6 + 0.6 * i
        m.position.x += s.dir.z * (i - 1) * 0.9
        m.position.z -= s.dir.x * (i - 1) * 0.9
        m.rotation.set(0, s.yaw + pi, 0)
        Object.assign(f, { len: 2.6, wide: 0.03, sway: 0.08, alpha: 0.5 * fade(u) })
        f.tone.set('#ffffff')
      })
    boom(s, s.to, s.radius, { dirt: 1.1, dome: 0.25 })
  },
  'net-drop'(s) {
    s.prop('net', s.wind, s.end, (u, age, m) => {
      const go = flying(s, m, age, 3.2)
      const open = smooth(go, 0.15, 0.9)
      const since = clamp((age - s.hit) * 5)
      if (go >= 1) m.position.copy(s.to)
      m.rotation.set(0, s.yaw + go * 4, 0)
      const wide = (0.12 + 0.88 * open) * (s.radius / 2.6)
      m.scale.set(wide, (1.5 - 0.6 * since) * (0.3 + 0.7 * open), wide)
      m.visible = u < 0.97
    })
    s.put('ring', s.hit, s.hit + 0.6, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.08
      m.scale.setScalar(s.radius * 1.1)
      f.k = u
      f.tone.set(s.color)
    })
    cloud(s, s.to, s.radius * 0.8, s.hit, s.hit + 0.8, { tone: '#cbb48c', alpha: 0.24, rise: 0.8 })
    boom(s, s.to, s.radius * 0.7, { dome: 0, crater: 0, dirt: 0.8 })
  },
  'mast-fall'(s) {
    // It goes up beside Pip and comes down along the line of the attack.
    s.prop('mast', s.wind * 0.25, s.end, (u, age, m) => {
      const fall = clamp((age - s.wind) / (s.hit - s.wind)) ** 2.4
      const since = Math.max(0, age - s.hit)
      const bounce = 0.06 * Math.abs(Math.sin(since * 14)) * Math.exp(-since * 6)
      m.position.copy(s.from)
      m.position.x += s.dir.z * 1.1
      m.position.z -= s.dir.x * 1.1
      m.position.y -= 9 * 0.9 * (1 - smooth(age, s.wind * 0.25, s.wind * 0.8)) - 0.2 * fall
      m.rotation.set((pi / 2) * (fall - bounce), s.yaw, 0, 'YXZ')
      const size = (Math.max(s.span, 5) + 1.5) / 9
      m.scale.setScalar(size * (1 - smooth(u, 0.92, 1)))
    })
    s.put('rubble', s.wind * 0.25, s.wind + 0.4, (u, _, m, f) => {
      m.position.copy(s.from).addScaledVector(s.dir, 0.2)
      Object.assign(f, {
        k: u,
        spread: 1.4,
        rise: 3,
        drop: 3.6,
        size: 0.1,
        spin: 9,
        hot: 0,
        sway: 0,
      })
      f.tone.set(s.soil)
      f.edge.set(s.soil).multiplyScalar(0.55)
    })
    for (const at of [0.4, 0.7, 1])
      cloud(s, along(s, { position: s.from.clone() }, at).position, 1.8, s.hit, s.hit + 1, {
        tone: '#c7b08a',
        alpha: 0.26,
      })
    boom(s, s.to, s.radius, { dirt: 1.6, dome: 0.3 })
  },
  'crate-rain'(s) {
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4
      const r = i ? s.radius * (0.35 + 0.1 * i) : 0
      const wait = 0.08 * i
      const spot = s.to.clone()
      spot.x += Math.cos(a) * r
      spot.z += Math.sin(a) * r
      s.prop('crate', s.wind * 0.5 + wait, s.hit + wait, (_, age, m) => {
        const go = clamp((age - s.wind - wait) / (s.hit - s.wind))
        const swingBy = 0.35 * Math.sin(age * 5 + i) * (1 - go)
        m.position.copy(spot).y += 0.4 + 6.5 * (1 - go * go)
        m.position.x += swingBy
        m.rotation.set(go * 1.2 + swingBy * 0.4, i, swingBy)
      })
      // The rope each crate hung on, cut at the release.
      s.put('bolt', s.wind * 0.5 + wait, s.wind + wait + 0.15, (u, _, m, f) => {
        m.position.copy(spot).y += 7.3
        m.rotation.set(-pi / 2, 0, 0)
        Object.assign(f, { len: 4, wide: 0.025, sway: 0.05, alpha: fade(u, 0.1, 0.85) })
        f.tone.set('#c9ab74')
      })
      s.put('rubble', s.hit + wait, s.hit + wait + 0.9, (u, _, m, f) => {
        m.position.copy(spot)
        Object.assign(f, {
          k: u,
          spread: 1.7,
          rise: 5,
          drop: 5.5,
          size: 0.2,
          spin: 12,
          hot: 0,
          sway: 0,
        })
        f.tone.set('#8b5f3a')
        f.edge.set('#6b4630')
      })
      boom(s, spot, s.radius * 0.4, { t: s.hit + wait, dome: 0, crater: 0, dirt: 0 })
    }
    s.put('crack', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.035
      m.scale.setScalar(s.radius)
      Object.assign(f, {
        k: smooth(u, 0, 0.2),
        alpha: 1 - smooth(u, 0.6, 1),
        hot: 0.1,
        seed: s.seed,
      })
      f.tone.set(s.color)
    })
  },

  // Thessaly mixes first and measures never.
  'glass-toss'(s) {
    flask(s, 'flask-tonic', 0.35)
    s.put('burst', s.hit, s.hit + 0.5, (u, _, m, f) => {
      m.position.copy(strikeFrom(s, 1))
      Object.assign(f, { k: u, spread: 1.6, size: 0.12, drop: 1.4 })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dome: 0.35, crater: 0, dirt: 0 })
  },
  tonic(s) {
    gather(s, { size: 0.5 })
    s.prop('flask-tonic', 0, s.wind, (u, _, m) => {
      m.position.copy(s.hand)
      m.rotation.set(-1.6 * smooth(u, 0.3, 0.8), s.yaw, 0, 'YXZ')
      m.scale.setScalar(1.5)
    })
    for (let i = 0; i < 3; i++)
      s.put('slash', s.hit - 0.1 + 0.1 * i, s.end - 0.2 + 0.05 * i, (u, age, m, f) => {
        m.position.copy(s.feet).y += 0.2 + 2 * u + 0.25 * i
        m.rotation.y = age * 5 + i * 2.1
        const r = s.radius * (0.4 + 0.15 * i)
        m.scale.set(r, r * 0.6, r)
        Object.assign(f, { k: 0.5, seed: i, alpha: 0.8 * fade(u, 0.1, 0.5) })
        f.tone.set(i === 1 ? '#eafff6' : s.color)
      })
    s.put('column', s.hit - 0.05, s.end, (u, _, m, f) => {
      m.position.copy(s.feet)
      m.scale.set(1.1, 4 * smooth(u, 0, 0.2), 1.1)
      Object.assign(f, { alpha: 0.6 * fade(u, 0.1, 0.5), hot: 0.6 })
      f.tone.set(s.color)
    })
    petals(s, s.to, s.radius * 0.8, s.hit, { tone: '#9be86a', edge: '#eafff6', high: 0.6 })
    boom(s, s.to, s.radius, { dome: 0.5, crater: 0, dirt: 0 })
  },
  'fog-flask'(s) {
    flask(s, 'flask-fog')
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05
      const spot = s.to.clone()
      if (i) {
        spot.x += Math.cos(a) * s.radius * 0.5
        spot.z += Math.sin(a) * s.radius * 0.5
      }
      cloud(s, spot, s.radius * 0.55, s.hit + 0.06 * i, s.end, {
        tone: '#b9c4c9',
        edge: '#eef5f4',
        alpha: 0.3,
        rise: 1.1,
      })
    }
    s.put('burst', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(strikeFrom(s, 0.6))
      Object.assign(f, { k: 0.5 + 0.4 * u, spread: s.radius, size: 0.11, alpha: 0.8 * fade(u) })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius * 0.8, { tone: '#cfdcdc', dome: 0.2, crater: 0, dirt: 0 })
  },
  'frost-flask'(s) {
    flask(s, 'flask-frost')
    for (let i = 0; i < 18; i++) {
      const a = i * 2.39996
      const r = s.radius * 0.85 * Math.sqrt(i / 18)
      const high = 1.1 + 1.5 * (1 - r / s.radius) + 0.5 * Math.sin(i * 7)
      s.put('crystal', s.hit + 0.025 * i, s.end, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r
        m.position.z += Math.sin(a) * r
        m.position.y -= 0.12
        const lean = 0.5 * (r / s.radius)
        m.rotation.set(Math.sin(a) * lean, a, -Math.cos(a) * lean)
        m.scale.set(0.55, high, 0.55)
        f.k = smooth(u, 0, 0.1) * (1 - smooth(u, 0.8, 1))
        f.tone.set(i % 3 ? '#9fdcff' : '#e6f8ff')
      })
    }
    spray(s, s.to, s.radius, s.hit, { tone: '#bfeaff', size: 0.14, rise: 5 })
    cloud(s, s.to, s.radius * 0.8, s.hit, s.end, { tone: '#cfeeff', alpha: 0.22, rise: 0.6 })
    boom(s, s.to, s.radius, { tone: '#9fdcff', dome: 0.35, dirt: 0 })
  },
  'storm-flask'(s) {
    flask(s, 'flask-storm', 2.4)
    // A cloud no bigger than a room, with its own weather.
    cloud(s, strikeFrom(s, 4.4).clone(), s.radius * 0.75, s.hit, s.end, {
      tone: '#4d5866',
      edge: '#aab8c4',
      alpha: 0.55,
      rise: 0.9,
    })
    for (let i = 0; i < 7; i++) {
      const t = s.hit + 0.12 + 0.14 * i
      const a = i * 2.4
      const r = s.radius * 0.6 * Math.sqrt(i / 7)
      const spot = s.to.clone()
      spot.x += Math.cos(a) * r
      spot.z += Math.sin(a) * r
      s.put('bolt', t, t + 0.2, (u, _, m, f) => {
        m.position.copy(spot).y += 4.8
        m.rotation.set(pi / 2, i, 0)
        Object.assign(f, { len: 4.9, wide: 0.1, sway: 0.5, alpha: 1 - u, seed: i })
        f.tone.set(i % 2 ? '#ffe98a' : '#fffbe0')
      })
      s.put('glow', t, t + 0.18, (u, _, m, f) => {
        m.position.copy(spot).y += 0.3
        m.scale.setScalar(1.8)
        s.face(m)
        Object.assign(f, { alpha: 1 - u, hot: 1 })
        f.tone.set('#ffe98a')
      })
    }
    s.put('arcs', s.hit, s.end - 0.2, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.12
      m.scale.y = 0.12
      Object.assign(f, { fan: 1, len: s.radius * 0.9, wide: 0.04, sway: 0.5, alpha: fade(u) })
      f.tone.set('#ffe98a')
    })
    boom(s, s.to, s.radius, { tone: '#ffe98a', dome: 0.3, dirt: 0.4 })
  },

  // Odo shapes glass.
  'shard-fist'(s) {
    for (const hand of s.step === 2 ? ['hand', 'off'] : [s.step ? 'off' : 'hand'])
      for (let i = 0; i < 5; i++)
        s.put('crystal', 0.02 + 0.015 * i, s.hit + 0.3, (u, _, m, f) => {
          m.position.copy(s[hand])
          m.rotation.set(
            pi / 2 + 0.35 * Math.sin(i * 1.26),
            s.yaw + 0.35 * Math.cos(i * 1.26),
            0,
            'YXZ',
          )
          m.scale.set(0.2, i ? 0.42 : 0.65, 0.2)
          f.k = smooth(u, 0, 0.2) * (1 - smooth(u, 0.75, 1))
          f.tone.set(i % 2 ? '#e8f9ff' : s.color)
        })
    spray(s, mark(s, 1.15)().clone(), 1.3, s.hit, {
      tone: s.color,
      size: 0.08,
      rise: 2.6,
      span: 0.6,
    })
    shockwave(s, mark(s, 1.15), s.color, 0.9)
  },
  'prism-wall'(s) {
    gather(s, { size: 0.6 })
    const hues = ['#ff9a9a', '#ffd28a', '#fff3a0', '#a6f0b4', '#9fd8ff', '#b7b0ff', '#f0b0ea']
    for (let i = 0; i < 7; i++) {
      const side = i - 3
      s.put('crystal', s.wind + 0.035 * Math.abs(side), s.end, (u, _, m, f) => {
        along(s, m, 1, side * 0.95, -0.2)
        m.position.addScaledVector(s.dir, -0.12 * side * side)
        m.rotation.set(0, s.yaw + 0.16 * side, 0)
        m.scale.set(0.95, 3.6 - 0.22 * side * side, 0.95)
        f.k = smooth(u, 0, 0.1) * (1 - smooth(u, 0.86, 1))
        f.tone.set(s.color)
      })
      // White light goes in and seven colours come out behind it.
      s.put('bolt', s.hit + 0.05, s.end - 0.15, (u, _, m, f) => {
        along(s, m, 1, side * 0.15, 1.4)
        m.rotation.set(0, s.yaw - side * 0.13, 0)
        Object.assign(f, {
          len: 5 * smooth(u, 0, 0.2),
          wide: 0.12,
          sway: 0,
          alpha: 0.8 * fade(u, 0.1, 0.5),
        })
        f.tone.set(hues[i])
      })
    }
    spray(s, s.to, s.radius * 0.8, s.hit, { tone: '#e8f9ff', size: 0.12, rise: 5 })
    boom(s, s.to, s.radius, { dome: 0, dirt: 0.7 })
  },
  lens(s) {
    const at = (m) =>
      m.position
        .copy(s.from)
        .addScaledVector(s.dir, 1.5)
        .setY(s.from.y + 1.45)
    gather(s, { size: 0.5 })
    s.put('orb', 0.08, s.hit + 0.5, (u, _, m, f) => {
      at(m)
      m.rotation.set(0, s.yaw, 0)
      const r = 0.95 * smooth(u, 0, 0.25) * (1 - smooth(u, 0.88, 1))
      m.scale.set(r, r, 0.16)
      Object.assign(f, { hollow: 1, spin: 0.6, k: 0.1, alpha: 0.9 })
      f.tone.set(s.color)
      f.edge.set('#ffffff')
    })
    // Loose light falls into the glass, and one line leaves it.
    for (let i = 0; i < 8; i++)
      s.put('bolt', 0.2, s.wind + 0.3, (u, _, m, f) => {
        const a = (i / 8) * 2 * pi
        at(m)
        m.position.x += -s.dir.x * 1.2 + s.dir.z * Math.cos(a) * 1.1
        m.position.z += -s.dir.z * 1.2 - s.dir.x * Math.cos(a) * 1.1
        m.position.y += Math.sin(a) * 1.1
        at({ position: v })
        m.lookAt(v)
        Object.assign(f, {
          len: 1.6 * smooth(u, 0, 0.5),
          wide: 0.03,
          sway: 0,
          alpha: 0.7 * fade(u, 0.2, 0.8),
        })
        f.tone.set('#fff6cf')
      })
    for (const wide of [0.3, 0.12])
      s.put('bolt', s.wind, s.hit + 0.45, (u, _, m, f) => {
        at(m)
        m.lookAt(strikeFrom(s, 0.5))
        Object.assign(f, {
          len: s.span * smooth(u, 0, 0.12),
          wide: wide * (1 - 0.7 * u),
          sway: 0.02,
          alpha: 1 - smooth(u, 0.55, 1),
        })
        f.tone.set(wide > 0.2 ? s.color : '#ffffff')
      })
    s.put('flame', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, {
        spread: s.radius * 0.3,
        rise: 2,
        size: 1.1 * (1 - 0.6 * u),
        alpha: 1 - smooth(u, 0.4, 1),
      })
      f.tone.set('#ffb04a')
      f.edge.set('#ffffff')
    })
    boom(s, s.to, s.radius, { edge: '#fff6cf' })
  },
  cathedral(s) {
    gather(s, { size: 0.8 })
    const hues = [s.color, '#ffb3c4', '#ffe08f', '#a9f0c4', '#c4b8ff']
    // Two rings of piers and a tall spire over the middle.
    for (let i = 0; i < 21; i++) {
      const ring = i < 1 ? 0 : i < 9 ? 1 : 2
      const n = [1, 8, 12][ring]
      const a = (i / n) * 2 * pi + ring * 0.3
      const r = [0, 0.5, 0.92][ring] * s.radius
      s.put('crystal', s.hit - 0.12 + 0.07 * (2 - ring) + 0.008 * i, s.end, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r
        m.position.z += Math.sin(a) * r
        m.position.y -= 0.2
        m.rotation.set(-Math.sin(a) * 0.1 * ring, a, Math.cos(a) * 0.1 * ring)
        const wide = [1.7, 0.95, 0.7][ring]
        m.scale.set(wide, [8.5, 4.6, 2.9][ring], wide)
        f.k = smooth(u, 0, 0.12) * (1 - smooth(u, 0.85, 1))
        f.tone.set(hues[i % 5])
      })
    }
    s.put('column', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      m.scale.set(s.radius * 0.8, 10, s.radius * 0.8)
      Object.assign(f, { alpha: 0.35 * fade(u, 0.15, 0.6), hot: 0.7 })
      f.tone.set('#fff3cf')
    })
    boom(s, s.to, s.radius, { edge: '#fff3cf', dome: 0.3, dirt: 1.2 })
  },
  skylight(s) {
    gather(s, { size: 0.5 })
    const above = strikeFrom(s, 7).clone()
    // A pane forms overhead and comes down in pieces.
    s.put('ring', s.wind * 0.3, s.wind + 0.1, (u, _, m, f) => {
      m.position.copy(above)
      m.scale.setScalar(s.radius)
      Object.assign(f, { k: 0.9 * smooth(u, 0, 0.6), alpha: fade(u, 0.2, 0.85) })
      f.tone.set(s.color)
    })
    for (let i = 0; i < 20; i++) {
      const a = i * 2.39996
      const r = s.radius * 0.9 * Math.sqrt(i / 20)
      const wait = 0.02 * ((i * 7) % 20)
      s.put('crystal', s.wind * 0.5, s.hit + wait + 0.5, (u, age, m, f) => {
        const go = clamp((age - s.wind - wait) / (s.hit - s.wind))
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r
        m.position.z += Math.sin(a) * r
        m.position.y += 7.6 * (1 - go * go) + 0.9
        m.rotation.set(pi + 0.15 * Math.sin(i), a, 0.15 * Math.cos(i * 3))
        m.scale.set(0.4, 1.3, 0.4)
        f.k = smooth(u, 0, 0.15) * (1 - smooth(age, s.hit + wait + 0.25, s.hit + wait + 0.5))
        f.tone.set(['#e8f9ff', s.color, '#ffd9e4'][i % 3])
      })
    }
    for (let i = 0; i < 3; i++)
      spray(s, s.to, s.radius, s.hit + 0.13 * i, { tone: '#e8f9ff', size: 0.13, rise: 4 + i })
    boom(s, s.to, s.radius, { dome: 0.25, dirt: 0.6 })
  },

  // Linnea asks, and something green answers.
  'thorn-lash'(s) {
    const tilt = [0.45, -0.45, 1.45][s.step]
    swing(s, { r: 1.85, y: 1.05, tilt, back: s.step === 1 })
    swing(s, { r: 1.65, y: 1.08, tilt, back: s.step === 1, tone: '#7d5634', from: 0.1, to: 0.36 })
    s.put('bolt', 0.05, s.hit + 0.22, (u, _, m, f) => {
      m.position.copy(s.hand)
      m.rotation.set(0, s.yaw + (s.step === 1 ? 1 : -1) * (0.9 - 1.5 * u) * (s.step < 2), 0)
      Object.assign(f, { len: 2.4, wide: 0.06, sway: 0.24, alpha: 1 - smooth(u, 0.7, 1) })
      f.tone.set('#8a6238')
    })
    petals(s, mark(s, 0.8)().clone(), 1, s.hit, { tone: s.color, edge: '#e9ffd0', high: 0.35 })
    shockwave(s, mark(s, 1.05), s.color, 0.8)
  },
  'root-run'(s) {
    gather(s, { size: 0.5, edge: '#c79a5a' })
    for (let i = 0; i < 7; i++) {
      const at = (i + 2.2) / 8.2
      const t = s.wind + at * (s.hit - s.wind) - 0.05
      s.prop('roots', t, s.end - 0.05 * (6 - i), (u, _, m) => {
        along(s, m, at, 0.45 * Math.sin(i * 2.2))
        const up = smooth(u, 0, 0.14) * (1 - smooth(u, 0.8, 1))
        m.position.y -= 1.9 * (1 - up)
        m.rotation.set(0, s.yaw + 0.5 * Math.sin(i * 5), 0)
        m.scale.setScalar(0.75 + 0.75 * at)
      })
      s.put('rubble', t, t + 0.6, (u, _, m, f) => {
        along(s, m, at)
        Object.assign(f, {
          k: u,
          spread: 1,
          rise: 3,
          drop: 3.6,
          size: 0.13,
          spin: 11,
          hot: 0,
          sway: 0,
        })
        f.tone.set(s.soil)
        f.edge.set(s.soil).multiplyScalar(0.55)
      })
    }
    boom(s, s.to, s.radius, { dome: 0.2, dirt: 1.3 })
  },
  bloom(s) {
    gather(s, { size: 0.6, edge: '#ffd0e4' })
    s.put('ring', s.wind * 0.4, s.end, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.08
      m.scale.setScalar(s.radius)
      Object.assign(f, { k: smooth(u, 0, 0.4), alpha: 0.7 * fade(u, 0.1, 0.6) })
      f.tone.set(s.color)
    })
    // Flowers open outward, ring after ring. Each is five leaning petals.
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39996
      const r = s.radius * 0.85 * Math.sqrt((i + 0.6) / 9)
      const t = s.hit - 0.1 + 0.05 * i
      s.put('petals', t, s.end, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r
        m.position.z += Math.sin(a) * r
        const k = 0.45 * smooth(u, 0, 0.3) + 0.5 * smooth(u, 0.55, 1)
        Object.assign(f, {
          k,
          spread: 1.3,
          rise: 3.6,
          drop: 2.6,
          size: 0.16,
          spin: 3,
          sway: 0.3,
          hot: 0.35,
        })
        f.tone.set(['#ff9ac4', '#ffe08a', '#ffffff'][i % 3])
        f.edge.set(i % 2 ? '#fff2f8' : s.color)
      })
    }
    boom(s, s.to, s.radius, { dome: 0.35, crater: 0, dirt: 0.3, edge: '#ffd0e4' })
  },
  'old-oak'(s) {
    gather(s, { size: 0.6, edge: '#c79a5a' })
    s.prop('oak', s.wind * 0.8, s.end, (u, age, m) => {
      const up = smooth(age, s.wind * 0.8, s.hit + 0.1)
      const back = 1 + 0.12 * Math.sin(pi * clamp((age - s.hit) / 0.45))
      const gone = smooth(u, 0.88, 0.99)
      m.position.copy(s.to).y -= 0.2 + 6 * gone
      m.rotation.set(0.05 * Math.sin(age * 2.2), s.yaw + 0.5 * (1 - up), 0.05 * Math.sin(age * 1.7))
      const wide = 0.95 * up * (2 - back)
      m.scale.set(wide, 0.95 * up * back, wide)
    })
    s.put('petals', s.hit, s.end, (u, _, m, f) => {
      m.position.copy(strikeFrom(s, 4))
      Object.assign(f, {
        k: u,
        spread: 4,
        rise: 2.5,
        drop: 7,
        size: 0.17,
        spin: 6,
        sway: 0.7,
        hot: 0.1,
      })
      f.tone.set('#7fae4c')
      f.edge.set('#d9c04e')
    })
    boom(s, s.to, s.radius, { dome: 0.3, dirt: 1.8 })
  },
  'seed-storm'(s) {
    gather(s, { size: 0.6 })
    for (let i = 0; i < 5; i++)
      s.put('slash', s.wind + 0.06 * i, s.hit + 0.5, (u, age, m, f) => {
        along(s, m, smooth(age, s.wind, s.hit), 0, 0.4 + 0.45 * i)
        m.rotation.y = age * (9 - i) + i * 1.9
        const r = s.radius * (0.3 + 0.1 * i)
        m.scale.set(r, r * 0.8, r)
        Object.assign(f, { k: 0.55, seed: i, alpha: 0.7 * fade(u, 0.15, 0.7) })
        f.tone.set(i % 2 ? '#e9ffd0' : s.color)
      })
    s.put('petals', s.wind, s.end, (u, age, m, f) => {
      along(s, m, smooth(age, s.wind, s.hit))
      Object.assign(f, {
        k: u,
        spread: s.radius * 0.7,
        rise: 6,
        drop: 4.5,
        size: 0.13,
        spin: 12,
        sway: 1.1,
        hot: 0.4,
      })
      f.tone.set('#fff6df')
      f.edge.set(s.color)
    })
    s.put('burst', s.wind, s.hit + 0.6, (u, age, m, f) => {
      along(s, m, smooth(age, s.wind, s.hit), 0, 1.2)
      Object.assign(f, { k: u, spread: s.radius * 0.8, size: 0.13, alpha: fade(u) })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dome: 0.4, crater: 0, dirt: 0.8 })
  },

  // Maren writes in violet ink and gold leaf.
  'ink-blade'(s) {
    if (s.step === 2) lunge(s, s.color)
    else {
      const back = s.step === 1
      const tilt = back ? -0.55 : 0.6
      // Three hairs of the same brush, one after another.
      for (let i = 0; i < 3; i++)
        swing(s, {
          tone: ['#5a34c8', s.color, '#ffd778'][i],
          r: 1.72 - 0.16 * i,
          y: 1.12 + 0.05 * i,
          tilt: tilt + 0.08 * i,
          back,
          from: 0.07 + 0.025 * i,
          to: 0.36 + 0.03 * i,
        })
    }
    s.put('shards', s.hit - 0.04, s.hit + 0.6, (u, _, m, f) => {
      m.position.copy(mark(s, 1.1)())
      Object.assign(f, { k: u, spread: 0.9, rise: 1.6, drop: 3.4, size: 0.07, spin: 6, hot: 0.2 })
      f.tone.set('#5a34c8')
      f.edge.set(s.color)
    })
    shockwave(s, mark(s, 1.15), s.color, 0.75)
  },
  'paper-birds'(s) {
    gather(s, { size: 0.42 })
    // A loose sheet for every bird, thrown up before it folds.
    s.put('petals', 0.05, s.hit, (u, _, m, f) => {
      m.position.copy(s.hand)
      Object.assign(f, { k: u, spread: 1.3, rise: 3.4, drop: 1.8, size: 0.2, spin: 7, sway: 0.5 })
      f.tone.set(s.color)
      f.edge.set('#ffd778')
    })
    for (const [wait, high, wide] of [
      [0, 1.2, 1.1],
      [0.08, 1.9, 1.9],
      [0.16, 0.9, 2.6],
    ])
      s.put('crows', s.wind + wait * 0.6, s.hit + wait, (u, _, m, f) => {
        m.position.copy(s.from).setY(s.from.y + high)
        m.rotation.y = s.yaw
        Object.assign(f, {
          k: u,
          len: s.span,
          spread: wide,
          rise: 0.7,
          size: 0.42,
          alpha: 1 - smooth(u, 0.9, 1),
        })
        f.tone.set(s.color)
      })
    boom(s, strikeFrom(s, 0.2).clone(), s.radius * 0.7, { edge: '#ffd778', dome: 0.4, crater: 0 })
    petals(s, s.to, s.radius * 0.6, s.hit, { tone: '#fff1cf', edge: '#ffd778', high: 0.7 })
  },
  blot(s) {
    gather(s, { tone: '#5a34c8', edge: '#ffd778', size: 0.6 })
    s.put('orb', s.wind, s.hit, (u, _, m, f) => {
      m.position.copy(strikeFrom(s, 5.5 * (1 - u * u) + 0.2))
      m.scale.set(0.5 - 0.12 * u, 0.55 + 0.35 * u, 0.5 - 0.12 * u)
      Object.assign(f, { spin: 3, hot: 0.2 })
      f.tone.set('#5a34c8')
      f.edge.set('#ffd778')
    })
    // The stain runs outward in lobes and stays until it dries.
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39996
      const r = i ? 0.3 + 0.42 * ((i * 0.618) % 1) : 0
      s.put('orb', s.hit + 0.02 * i, s.end, (u, _, m, f) => {
        const out = 1 - (1 - smooth(u, 0, 0.22)) ** 2
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r * s.radius * out
        m.position.z += Math.sin(a) * r * s.radius * out
        m.position.y += 0.05
        const wide = (i ? 0.34 : 0.6) * s.radius * out
        m.scale.set(wide, 0.05 + 0.03 * (i % 3), wide)
        Object.assign(f, { spin: 0.4, hot: 0.05, alpha: 0.85 * (1 - smooth(u, 0.72, 1)) })
        f.tone.set(i % 3 ? '#4a28b0' : '#6a45d8')
        f.edge.set('#ffd778')
      })
    }
    s.put('shards', s.hit, s.hit + 0.9, (u, _, m, f) => {
      m.position.copy(s.to)
      Object.assign(f, { k: u, spread: s.radius, rise: 6, drop: 8, size: 0.16, spin: 3, hot: 0.1 })
      f.tone.set('#5a34c8')
      f.edge.set(s.color)
    })
    s.put('ring', s.hit, s.hit + 0.7, (u, _, m, f) => {
      m.position.copy(s.to).y += 0.09
      m.scale.setScalar(s.radius * 1.15)
      f.k = 1 - (1 - u) ** 2
      f.tone.set(s.color)
    })
  },
  'living-page'(s) {
    gather(s, { edge: '#5a34c8', size: 0.6 })
    // Lines rise from the ground until they make one tall brush stroke of a figure.
    for (let i = 0; i < 7; i++) {
      const side = (i - 3) / 3
      s.put('bolt', s.wind * 0.45 + 0.03 * i, s.hit + 0.25, (u, _, m, f) => {
        m.position.copy(s.from).addScaledVector(s.dir, 1.4)
        m.position.x += s.dir.z * side * 1.5
        m.position.z -= s.dir.x * side * 1.5
        m.rotation.set(-pi / 2 + 0.25 * side * side, s.yaw, 0, 'YXZ')
        Object.assign(f, {
          len: (5.2 - 1.6 * side * side) * smooth(u, 0, 0.45),
          wide: 0.1,
          sway: 0.12,
          alpha: fade(u, 0.1, 0.8),
        })
        f.tone.set(i % 2 ? '#7a55e0' : s.color)
      })
    }
    // Its arm comes down as a stroke far wider than the mage.
    for (let i = 0; i < 3; i++)
      s.put('slash', s.hit - 0.24 + 0.03 * i, s.hit + 0.16 + 0.03 * i, (u, _, m, f) => {
        m.position.copy(s.from).addScaledVector(s.dir, 2.2)
        m.position.y += 2.6
        m.rotation.set(0, s.yaw, pi / 2 - 0.2, 'YXZ')
        m.scale.setScalar(5 - 0.5 * i)
        f.k = 1 - (1 - u) ** 1.7
        f.seed = s.seed + i
        f.tone.set(['#5a34c8', s.color, '#fff1cf'][i])
      })
    boom(s, s.to, s.radius * 0.8, { edge: '#7a55e0', dirt: 1.1 })
  },
  'gilded-script'(s) {
    gather(s, { size: 0.55 })
    gather(s, { size: 0.55, hand: 'off' })
    // Circles written one inside the other, then lit together.
    for (let i = 0; i < 4; i++)
      s.put('ring', 0.06 + 0.09 * i, s.end - 0.2, (u, age, m, f) => {
        m.position.copy(s.to).y += 0.07 + 0.012 * i
        m.scale.setScalar(s.radius * (0.34 + 0.22 * i))
        const lit = smooth(age, s.hit - 0.05, s.hit + 0.05)
        f.k = 0.62 + 0.3 * lit
        f.alpha = (0.45 + 0.5 * lit) * fade(u, 0.1, 0.7)
        f.tone.set(i % 2 ? '#b893ff' : s.color)
      })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * pi
      s.put('bolt', s.hit + 0.018 * i, s.hit + 0.6 + 0.018 * i, (u, _, m, f) => {
        const r = s.radius * (i % 2 ? 0.55 : 0.88)
        m.position.copy(s.to)
        m.position.x += Math.cos(a) * r
        m.position.z += Math.sin(a) * r
        m.rotation.set(-pi / 2, 0, 0)
        Object.assign(f, {
          len: (i % 2 ? 4.4 : 2.9) * smooth(u, 0, 0.2),
          wide: 0.12,
          sway: 0.04,
          alpha: 1 - smooth(u, 0.35, 1),
        })
        f.tone.set(i % 3 ? s.color : '#ffffff')
      })
    }
    boom(s, s.to, s.radius, { edge: '#b893ff', dome: 0.45, dirt: 0.5 })
  },
}
