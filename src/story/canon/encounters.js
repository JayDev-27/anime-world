import { canRecall, objectiveReady } from './route.js'
import { waterDome } from './rain-lines.js'

const { cos, sin, hypot, min, max, PI } = Math
const tau = PI * 2
export const six = ['deva', 'asura', 'human', 'animal', 'preta', 'naraka']
const water = 'Kakashi · Water Style'
const pin = 'Konan · Paper binding'
const formation = [
  ['deva', 'Push', 'wave'], ['asura', 'Missile barrage', 'burst'], ['human', 'Soul grasp', 'grasp'],
  ['animal', 'Summoning', 'summon'], ['preta', 'Absorption', 'drain'], ['naraka', 'Restoration', 'mend'],
]
export const powers = {
  crocodile: 'Sand blade', mahito: 'Idle Transfiguration', 'mahito-spirit': 'Soul blades',
  hiruko: 'Venom spike', third: 'Iron Sand', 'sasori-core': 'Puppet strings',
  kisame: 'Shark charge', tobi: 'Kamui', obito: 'Dimensional shear', enel: 'Lightning',
  ...Object.fromEntries(formation.map(([id, name]) => [id, name])),
}

// Survival phases have a time instead of hit points. Each transition has
// its own defensive rule, cast and ally tell, independent of render speed.
export const fights = {
  intruder: {
    actors: ['kakashi', 'gaara', 'sakura', 'naruto'],
    phases: [
      ['The Desert Intruder', 'crocodile', 64, 'water', 'blade', 'Attack while Kakashi soaks the sand.'],
    ],
  },
  rivals: {
    actors: ['gaara', 'naruto', 'kakashi'],
    phases: [
      ['Crossfire', ['crocodile', 'mahito', 'sasori'], 50, 'clash', 'blade', 'Strike the exposed rival when their attacks collide.'],
    ],
  },
  king: {
    actors: ['kakashi', 'gaara'], visitor: 'crocodile',
    phases: [
      ['Sandstorm', 'crocodile', -6, 'shelter', 'storm', 'Evade the storm while Gaara shields the village.'],
      ['The Desert King', 'crocodile', 87, 'water', 'blade', 'Kakashi can soak the sand for a few seconds.'],
      ['Last Stand', 'crocodile', 63, 'contain', 'storm', 'Gaara is holding back the sand. Attack now.'],
    ],
  },
  soul: {
    actors: ['naruto', 'gaara'], visitor: 'mahito',
    phases: [
      ['Idle Transfiguration', 'mahito', 70, 'soul', 'grasp', 'Avoid his hands. Use a power to expose his soul.'],
      ['True Form', 'mahito-spirit', 80, 'soul', 'cut', 'Strike the soul while the dimensional mark glows.'],
      ['Self-Embodiment of Perfection', 'mahito-spirit', 84, 'domain', 'domain', 'Interrupt the domain cast with a power or two blade hits.'],
    ],
  },
  puppets: {
    actors: ['sakura', 'chiyo'],
    phases: [
      ['Hiruko', 'hiruko', 69, 'armor', 'venom', 'Break the shell during Sakura’s strike.'],
      ['Third Kazekage', 'third', 85, 'strings', 'iron', 'Follow Chiyo’s threads to the exposed joints.'],
      ['The Hundred Puppets', 'sasori-core', -9, 'wave', 'swarm', 'Survive the barrage. Cut the closing strings.'],
      ['The Living Core', 'sasori-core', 63, 'core', 'iron', 'Break the last layer of armour. Spare the core.'],
    ],
  },
  extraction: {
    actors: ['kakashi', 'jiraiya'],
    phases: [
      ['The West Sluice', ['deva', 'human', 'animal'], -10, 'extraction', 'wave', 'Protect Jiraiya until Kakashi opens the sluice.'],
    ],
  },
  kisame: {
    actors: ['kakashi', 'itachi'],
    phases: [
      ['Flooded Works', 'kisame', 94, 'coast', 'shark', 'Sidestep Samehada and strike his flank.'],
      ['Water Prison', 'kisame', 115, 'dome', 'surge', 'Keep moving. Wait for an opening in the dome.'],
    ],
  },
  paths: {
    actors: ['kakashi'],
    phases: [
      ['Six Paths', six, 49, 'paths', 'wave', 'Defeat all six. Interrupt Naraka’s healing and strike Preta with a blade.'],
    ],
  },
  kamui: {
    actors: ['kakashi', 'konan'],
    phases: [
      ['Kamui', 'tobi', 102, 'counter', 'warp', 'Kakashi can counter Kamui. Wait for Konan’s paper binding.'],
    ],
  },
  ring: {
    actors: ['kakashi', 'konan'],
    phases: [
      ['The broken mask', 'obito', 112, 'shear', 'shear', 'Avoid the double rift and strike when Obito becomes solid.'],
    ],
  },
  lightning: {
    actors: ['kakashi', 'konan', 'itachi', 'jiraiya', 'nagato-hurt'], visitor: 'enel',
    phases: [
      ['The False God', 'enel', 95, 'conduct', 'bolt', 'Keep your insulated boots on the ground when lightning hits.'],
      ['Thundercloud', 'enel', 119, 'thunder', 'thunder', 'Use a power when the seals ground the lightning. Then strike.'],
    ],
  },
}

const hive = { actors: [], phases: [
  ['Ridge scorpions', ['burrow-1', 'burrow-2', 'burrow-3'], 34, 'burrow', 'venom', 'Break the shells to reopen the western watch road.'],
] }

export function encounterActors(id) {
  const { actors, phases } = fights[id]
  return [...new Set([...actors, ...phases.flatMap(p => p[1])])]
}
const zone = {
  // seconds of warning, radius, damage
  blade: [1.04, 1.36, 12], cut: [0.91, 1.89, 13], grasp: [1.08, 2.9, 19], storm: [1.41, 4.36, 18],
  domain: [2.28, 33, 28], venom: [1.26, 1.82, 12], iron: [1.12, 2.1, 15], swarm: [1.31, 3.04, 13],
  shark: [1.12, 2.42, 15], surge: [1.21, 3.9, 17], wave: [1.38, 5.24, 14], burst: [1.27, 2.71, 14],
  summon: [1.11, 3.23, 13], drain: [1.51, 4.18, 14], mend: [2.56, 4.2, 0], warp: [1.32, 3.07, 15],
  shear: [1.05, 2.11, 19], bolt: [1.21, 2.43, 18], thunder: [1.38, 3.67, 26],
}
const lineAttacks = new Set(['blade', 'cut', 'venom', 'shark', 'iron', 'shear'])
const fieldAttacks = new Set(['domain', 'mend', 'wave', 'drain'])
export function inZone(hit, player) {
  const x = player.x - hit.x, z = player.z - hit.z
  if (hit.line) {
    const l = x * sin(hit.angle) + z * cos(hit.angle)
    return l > -0.65 && l < hit.length + 0.31 && Math.abs(x * cos(hit.angle) - z * sin(hit.angle)) < hit.r + 0.22
  }
  return x * x + z * z <= (hit.r + 0.19) ** 2
}

const alive = foe => foe.hp > 0
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
const angle = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
const single = list => typeof list === 'string' ? [list] : list

// The simulation sees the real traveler and receives damage from the same
// hit test used by the other realms. It never allocates a renderer or a rig.
export function encounter(data, center, signal = () => {}) {
  const spec = data.id === 'watch' ? hive : fights[data.id]
  if (!spec) throw new RangeError('Unknown fight')
  if (data.id === 'lightning' && !objectiveReady({ ...data, id: 'insulation' }))
    throw new Error('Missing relay equipment')
  const state = {
    id: data.id, phase: 0, time: 0, age: 0, hp: 100, targets: [], warnings: [], goal: '',
    support: '', message: '', open: 0, mark: 0, strength: 0, progress: 0,
    won: false, failed: false, ready: false, focus: null, center, actors: spec.actors,
  }
  let fraction = 0
  let nextCast, attackIndex, nextAid, calls, cooldown, messageLeft, shift, hits, nextPair
  const tell = (message, duration = 1.52) => {
    state.message = message
    messageLeft = duration
  }
  function begin(index) {
    const [title, actors, health, rule, skill, goal] = spec.phases[index]
    const group = single(actors)
    const amount = Math.abs(health)
    Object.assign(state, { phase: index, name: title, rule, skill, goal, age: 0, open: 0, mark: 0, strength: amount,
      survival: health < 0, progress: 0, support: '', message: '', warnings: [], remaining: group.length })
    state.targets = group.map((id, i) => {
      const a = group.length === 3 ? (i - 1) * 0.99 : i * tau / group.length
      const r = group.length === 6 ? 10.1 : group.length === 3 ? 5 : 2.2
      return { id, x: center.x + r * sin(a), z: center.z - r * cos(a), y: center.y,
        hp: amount, max: amount, turn: -a, wind: 0, hit: 0, hurt: 0, run: 0, angle: a, index: i }
    })
    state.focus = state.targets[0]
    nextCast = rule === 'domain' ? 0.46 : 0.91
    nextAid = rule === 'dome' ? 6.58 : rule === 'soul' ? 3.71 : 2.36
    cooldown = 0.52
    attackIndex = shift = calls = messageLeft = hits = nextPair = 0
    signal('phase', state)
  }

  function finish() {
    if (state.won || state.ready || shift) return
    state.warnings.length = 0
    for (const t of state.targets) t.wind = 0
    if (state.phase < spec.phases.length - 1) {
      shift = 0.71
      signal('change', state)
    } else if (spec.visitor) {
      state.ready = canRecall(data, spec.visitor, 0)
      state.goal = 'Dimensional Recall is ready'
      state.message = ''
      signal('ready', state)
    } else {
      state.won = true
      signal('won', state)
    }
  }
  function recall() {
    if (!state.ready || state.won || state.failed || !canRecall(data, spec.visitor, 0)) return false
    state.ready = false
    state.won = true
    signal('won', state)
    return true
  }
  function target(player, range = Infinity, heading) {
    let best, score = Infinity
    for (const t of state.targets) {
      const d = distance(t, player)
      if (!alive(t) || d > range + 0.05) continue
      const weight = heading == null ? 0 : 1 - cos(angle(player, t) - heading)
      const value = d + weight * min(5.2, d)
      if (value < score) { score = value; best = t }
    }
    return best
  }
  function damage(t, amount, ally = false) {
    if (state.survival) return
    t.hp = max(ally ? 1 : 0, t.hp - amount)
    t.hurt = 0.28
    signal('hit', t)
    if (t.hp <= 0) {
      state.remaining--
      t.wind = t.run = 0
      for (const hit of state.warnings) if (hit.foe === t) hit.canceled = true
      if (state.rule === 'paths') signal('body', t)
      if (!state.remaining || state.rule === 'clash') finish()
    }
  }
  function strike(point, radius, slot) {
    if (state.failed || state.won || shift || state.ready || state.away || !Number.isFinite(radius) || radius < 0 ||
        !Number.isInteger(slot) || slot < 0 || slot > 4 || !point ||
        ![point.x, point.y, point.z].every(Number.isFinite)) return 0
    const power = slot > 0, rule = state.rule
    let count = 0
    for (const foe of state.targets) {
      if (!alive(foe) || distance(foe, point) > radius + 0.72 || Math.abs(point.y - foe.y) > 4.4) continue
      if (state.survival) {
        if (rule === 'wave') {
          state.progress = max(state.progress, min(state.strength - 0.5, state.progress + (power ? 0.56 : 0.29)))
          tell('Sakura · Strings severed')
        } else if (rule === 'extraction') {
          foe.hurt = 0.8
          cooldown = 0.73
          tell('Kakashi · Keep them back')
        } else tell('Gaara · Stay clear of the storm')
        continue
      }
      if (rule === 'water' && !state.open) { tell('Intangible · Wait for Water Style'); continue }
      if (rule === 'clash' && (!state.open || foe.index !== nextPair)) { tell('Wait for the rivals to clash'); continue }
      if ((rule === 'shear' || rule === 'counter') && !state.open) { tell('Kamui · Wait for the counter'); continue }
      if (rule === 'armor' && !state.open) { tell('Hiruko’s shell is closed'); continue }
      if (rule === 'dome' && !state.open) { tell('Dodge until Itachi breaks the current'); continue }
      if (rule === 'paths' && foe.id === 'preta' && power) { tell('Absorbed · Use the blade on Preta'); continue }
      if (rule === 'conduct' && !state.open) { tell('Wait for the charge to ground'); continue }
      if (rule === 'thunder' && !state.open) { tell('Seals recharging'); continue }
      if (rule === 'soul' || rule === 'thunder') {
        if (power) state.mark = 4.25
        if (state.mark <= 0) { tell(rule === 'thunder' ? 'Use a power on the grounded charge' : 'Use Q, E, Z or X to expose the soul'); continue }
      }
      if (rule === 'domain') {
        if (!state.open) {
          const cast = state.warnings.find(w => !w.canceled && w.foe === foe)
          if (!cast) { tell('Wait for the domain cast'); continue }
          hits += power ? 2 : 1
          if (hits < 2) { tell('Again · Break the domain'); continue }
          cast.canceled = true
          foe.wind = 0
          state.open = 3.71
          tell('Domain interrupted')
          signal('interrupt', foe)
        }
      }
      const heal = state.warnings.find(w => w.foe === foe && w.skill === 'mend' && !w.canceled)
      if (heal) {
        heal.canceled = true
        foe.wind = 0
        tell('Restoration interrupted')
      }
      let amount = [10, 23, 29, 34, 26][slot] ?? 12
      if (rule === 'strings' && !state.open) amount *= 0.38
      if (rule === 'soul' && state.phase === 1) amount *= 0.81
      if (rule === 'clash') amount *= 1.77
      damage(foe, amount)
      if (foe.hp) state.focus = foe
      count++
      if (shift || state.ready || state.won) break
    }
    return count
  }

  function ally(id, name, t, seconds = 0, amount = 0) {
    state.support = name
    state.open = seconds
    if (amount && t?.hp) damage(t, amount, true)
    signal('ally', { id, name, target: t })
  }
  function assist(player) {
    const t = target(player)
    calls++
    nextAid = state.age + 6.48
    switch (state.rule) {
      case 'water':
        ally('kakashi', water, t, 3.97)
        break
      case 'clash': {
        nextPair = calls % 3
        const rival = state.targets[nextPair]
        state.focus = rival
        state.exposed = rival
        state.open = 4.48
        state.support = ['Crocodile', 'Mahito', 'Sasori'][nextPair] + ' exposed'
        for (const other of state.targets) {
          if (other !== rival) {
            other.turn = angle(other, rival)
            other.hit = 0.39
          }
        }
        damage(rival, 12, true)
        signal('clash', rival)
        break
      }
      case 'shelter':
      case 'contain':
        ally('gaara', 'Gaara · Sand shield', t, 3.55)
        break
      case 'soul':
        if (calls % 2) ally('naruto', 'Naruto · Clone feint', t, 2.5, state.mark ? 9 : 0)
        else ally('gaara', 'Gaara · Sand restraint', t, 2.45)
        break
      case 'armor':
        ally('sakura', 'Sakura · Armour cracked', t, 3.61)
        break
      case 'strings':
        ally('chiyo', 'Chiyo · Strings caught', t, 3.38, 7)
        break
      case 'wave':
      case 'core':
        ally('sakura', 'Sakura · Clear a path', t, 2.6, 9)
        break
      case 'extraction':
        ally('kakashi', 'Kakashi · Lifting the gate', t, 2.97)
        break
      case 'coast':
        ally('kakashi', 'Kakashi · Lightning cutter', t, 2.37, 8)
        break
      case 'dome':
        ally('itachi', 'Itachi · Current broken', t, 5.85, 14)
        break
      case 'paths':
        ally('kakashi', 'Kakashi · Lightning cutter', t, 2, 10)
        nextAid = state.age + 4.86
        break
      case 'counter':
      case 'shear':
        signal('ally', { id: 'kakashi', name: 'Kamui counter', target: t })
        ally('konan', pin, t, state.rule === 'shear' ? 3.25 : 4.03)
        break
      case 'conduct':
      case 'thunder':
        ally('konan', 'Konan · Seal active', t, 4.28)
        signal('ally', { id: calls % 2 ? 'itachi' : 'kakashi', name: 'Sealing formation', target: t })
        break
    }
  }

  function warn(foe, skill, player, offset = 0) {
    const [duration, r, damage] = zone[skill]
    const line = lineAttacks.has(skill)
    const origin = line || fieldAttacks.has(skill) ? foe : player
    const a = angle(foe, player)
    const w = {
      foe, skill, line, angle: a, length: min(24, max(8, distance(player, foe) + 3.18)),
      x: origin.x + cos(a) * offset, z: origin.z - sin(a) * offset, y: center.y, r, damage, duration, age: 0,
    }
    foe.turn = a
    state.warnings.push(w)
    signal('warning', w)
  }

  function startCast(player) {
    if (state.rule === 'domain' && state.open) return
    if (state.rule === 'clash' && state.open && state.age < nextAid - 3.96) return
    const count = state.targets.length
    let t
    for (let i = 0; i < count; i++) {
      t = state.targets[attackIndex++ % count]
      if (alive(t) && !t.wind && !t.hurt) break
    }
    if (!t || !t.hp || t.wind || t.hurt) return
    let skill = state.skill
    if (state.rule === 'paths' || state.rule === 'extraction') skill = formation.find(p => p[0] === t.id)[2]
    if (state.rule === 'clash') skill = ['blade', 'grasp', 'iron'][t.index]
    const wait = count === 6 ? 1.23 : count === 3 ? 1.71 : state.rule === 'wave' ? 1.69 :
      state.rule === 'soul' && state.phase === 1 ? 1.94 : state.rule === 'shear' ? 2.14 : 2.81
    nextCast = state.age + max(wait, state.remaining === 1 ? zone[skill][0] + 0.38 : 0)
    hits = 0
    warn(t, skill, player)
    if (skill === 'shear') warn(t, skill, player, attackIndex % 2 ? 4.2 : -4.2)
    if (skill === 'thunder' || skill === 'swarm' || skill === 'storm') {
      warn(t, skill, player, rOf(skill))
      warn(t, skill, player, -rOf(skill))
    }
    if (state.rule === 'soul' && !state.phase) warn(t, 'summon', player, (attackIndex % 2 ? 1 : -1) * 3.6)
  }

  function impact(w, p) {
    w.foe.wind = 0
    w.foe.hit = 0.36
    signal('attack', w)
    if (w.skill === 'mend') {
      for (const t of state.targets) if (t.hp > 0) t.hp = min(t.max, t.hp + 12)
      tell('Naraka restored the surviving Paths')
      return
    }
    if (cooldown > 0 || !inZone(w, p) || (w.skill !== 'domain' && p.y > center.y + 1.41 && w.skill !== 'thunder' && w.skill !== 'bolt')) return
    cooldown = 0.56
    const insulated = ['thunder', 'bolt'].includes(w.skill) && p.y <= center.y + 0.4
    const shield = state.open && ['shelter', 'contain', 'wave', 'extraction'].includes(state.rule)
    const amount = Math.round(w.damage * (insulated ? 0.48 : shield ? 0.36 : 1))
    if (insulated) tell('Insulation · Reduced damage')
    else if (shield) tell('Protected by your allies')
    state.hp = max(0, state.hp - amount)
    signal('damage', amount)
    if (!state.hp) {
      state.failed = true
      signal('failed', state)
    }
  }

  function pursue(t, player, dt) {
    t.hit = max(0, t.hit - dt)
    t.hurt = max(0, t.hurt - dt)
    t.run = 0
    if (!t.hp || t.hit || t.wind) return
    const a = angle(t, player)
    t.turn += Math.atan2(sin(a - t.turn), cos(a - t.turn)) * 0.155
    const held = state.open && ['soul', 'clash', 'strings', 'water', 'counter', 'shear', 'armor', 'conduct', 'thunder'].includes(state.rule)
    const d = distance(t, player)
    const multi = state.targets.length > 1
    const desired = multi ? 2.7 + (t.index % 3) * 0.43 : state.rule === 'soul' ? 1.53 : 2.36
    const pace = state.rule === 'soul' && state.phase === 1 ? 5.57 : multi ? 2.76 : 3.81
    const speed = d < 1.42 ? -3.82 : held || t.hurt ? 0 : min(pace, max(0, (d - desired) * 2.51))
    const cross = held || t.hurt || state.rule === 'domain' ? 0 : sin(t.index * 1.7 + state.age * 1.45) * 0.94
    let vx = sin(a) * speed + cos(a) * cross, vz = cos(a) * speed - sin(a) * cross
    for (const other of state.targets) {
      if (t === other || !alive(other)) continue
      const gap = distance(t, other)
      if (gap < 2.08) {
        const force = (2.08 - gap) * 3 / max(0.01, gap)
        vx += (t.x - other.x) * force
        vz += (t.z - other.z) * force
      }
    }
    const x = t.x + vx * dt, z = t.z + vz * dt
    const scale = min(1, (center.radius ?? 12.2) / max(0.001, hypot(x - center.x, z - center.z)))
    const nx = center.x + (x - center.x) * scale, nz = center.z + (z - center.z) * scale
    t.run = hypot(nx - t.x, nz - t.z) / dt
    t.x = nx
    t.z = nz
  }

  const rOf = skill => zone[skill][1] * 2.18
  function tick(dt, p) {
    state.time += dt
    if (shift > 0) {
      shift -= dt
      if (shift <= 0) begin(state.phase + 1)
      return
    }
    state.age += dt
    cooldown = max(0, cooldown - dt)
    if (messageLeft > 0 && (messageLeft -= dt) <= 0) state.message = ''
    if (state.open && !(state.open = max(0, state.open - dt))) {
      state.support = ''
      state.exposed = null
      if (state.rule === 'thunder') state.mark = 0
    }
    if (state.mark) state.mark = max(0, state.mark - dt)
    for (const t of state.targets) pursue(t, p, dt)
    if (state.age >= nextAid) assist(p)
    if (state.rule === 'dome' && !calls) {
      const line = waterDome[Math.floor(state.age / 2.2)]
      if (line) tell(line.join('  ·  '), 0.08)
    }
    if (state.age >= nextCast) startCast(p)
    for (let i = state.warnings.length - 1; i >= 0; i--) {
      const w = state.warnings[i]
      if (!w.canceled) {
        w.age += dt
        if (w.age < w.duration) {
          w.foe.wind = w.age / w.duration
          continue
        }
        impact(w, p)
      }
      state.warnings.splice(i, 1)
      if (state.failed) return
    }
    if (!state.focus?.hp) state.focus = target(p)
    if (state.survival) {
      state.progress = min(state.strength, state.progress + dt)
      if (state.progress >= state.strength - 1e-7) finish()
    }
  }
  // Subdivide slow frames, preserving the remainder on 90, 120 and 144 Hz displays.
  function step(dt, player) {
    if (state.won || state.failed || state.ready || !Number.isFinite(dt) || dt <= 0) return
    state.away = distance(center, player) > (center.radius ?? 12.2) + 4.5 || Math.abs(player.y - center.y) > 3.72
    if (state.away) return
    fraction += min(0.25, dt)
    while (fraction + 1e-10 >= 1 / 60 && !state.won && !state.failed && !state.ready) {
      fraction -= 1 / 60
      tick(1 / 60, player)
    }
  }

  begin(0)
  return { state, strike, step, target, recall }
}
