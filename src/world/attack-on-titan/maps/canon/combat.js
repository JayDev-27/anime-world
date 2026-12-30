import { operation, operations, opponents } from './freedom-combat.js'

// No renderer or input dependencies. Positions are in metres. Hostile shifters
// retreat at zero resistance. Their identity is not a reward or an unlock.
const { sin, cos, hypot, min, max } = Math
export const enemies = {
  ...opponents,
  pure: { title: 'Pure Titan', height: 6.4, hp: 60, speed: 1.36, attack: 'Heel drop', radius: 2.3, damage: 13 },
  demon: { title: 'Regenerating demon', height: 2.12, hp: 80, speed: 3.15, attack: 'Raking claws', radius: 2, damage: 16 },
  shell: { title: 'Mannequin Soldier', height: 1.97, hp: 69, speed: 2.13, attack: 'Piercing rush', radius: 1.58, damage: 12 },
  armored: { title: 'Armoured Titan', height: 15, hp: 142, speed: 1.12, attack: 'Battering ram', radius: 3.35, damage: 22 },
  female: { title: 'Female Titan', height: 14, hp: 125, speed: 1.48, attack: 'Sweeping kick', radius: 3.14, damage: 19 },
}
export const encounters = {
  defence: [['pure', 'pure']],
  patrol: [['pure']],
  trail: [['pure'], ['demon'], ['shell', 'shell']],
  siege: [['armored', 'female']],
  ...operations,
}
const flat = (a, b) => hypot(a.x - b.x, a.z - b.z)
const large = t => t.height > 4
const living = t => t.hp > 0
const dec = (v, dt) => max(0, v - dt)
export function defence(id, origin, floor, signal = () => {}) {
  if (Object.hasOwn(operations,id)) return operation(id,origin,floor,signal)
  const waves = encounters[id]
  const line = id === 'siege' || id === 'defence'
  const sign = id === 'siege' ? -1 : 1
  const state = {
    id, phase: 0, rule: '', hp: 100, guard: 100, age: 0, warnings: [], targets: [],
    away: false, failed: false, won: false, message: '', action: '', open: 0, mark: 0,
    light: 0, approach: 0, pull: null, delay: 0, flash: null,
  }
  function wave() {
    const group = waves[state.phase]
    state.rule = group[0]
    state.warnings.length = 0
    state.targets = group.map((kind, i) => {
      const offset = i - (group.length - 1) / 2
      const x = origin.x + offset * (id === 'siege' ? 10 : 4.5)
      const z = origin.z - sign * (id === 'siege' ? 6.8 : 4.1)
      const d = enemies[kind]
      return { ...d, height: kind === 'pure' && i ? 5.48 : d.height, id: kind, index: i, x, z, y: floor(x, z, origin.level), max: d.hp,
        yaw: origin.yaw, cool: 3.5 + i * 1.75, hurt: 0, open: 0, idle: 0, broken: 0,
        recovering: 0, recoil: 0, gait: 0, retreat: 0, stagger: 0, wind: 0, swing: 0 }
    })
    state.name = id === 'siege' ? 'Armoured Titan  ·  Female Titan' :
      state.targets[0].title + (group.length > 1 ? 's' : '')
    state.light = state.delay = state.open = 0
    state.goal = large(state.targets[0]) ? 'Stagger with attacks, then grapple the exposed nape.' :
      state.rule === 'demon' ? 'Open the reflector. Strike while sunlight stops regeneration.' :
        'Break the soldiers’ shells with powers. Finish with close strikes.'
    state.message = state.action = ''
  }
  wave()
  function target(p, range, facing) {
    let best, cost = Infinity
    for (const t of state.targets) {
      if (!living(t)) continue
      const d = flat(t, p)
      const gaze = (sin(facing) * (t.x - p.x) + cos(facing) * (t.z - p.z)) / max(0.01, d)
      const score = d - gaze * 2.5
      if (d > range + (large(t) ? 0.8 : 0) || (gaze < -0.16 && d > 3.5) || score >= cost) continue
      best = t
      cost = score
    }
    return best
  }
  function cancel(t) {
    t.wind = 0
    t.cool = 2.82
    for (const w of state.warnings) if (w.foe === t) w.canceled = true
  }
  function damage(t, hp, nape = false) {
    const limit = !nape && (large(t) || (t.id === 'demon' && !state.light)) ? 1 : 0
    t.hp = max(limit, t.hp - hp)
    t.hurt = 0.26
    t.idle = 0
    if (!t.hp) cancel(t)
    signal('hit', t)
    if (!t.hp && !state.targets.some(living)) {
      state.delay = 1.36
      state.action = ''
      state.warnings.length = 0
    }
  }
  const active = () => !(state.away || state.failed || state.won || state.delay || state.pull)
  function strike(point, radius, slot) {
    if (!active()) return 0
    let hits = 0
    for (const t of state.targets) {
      if (!living(t) || flat(point, t) > radius + (large(t) ? 0.92 : 0.22)) continue
      hits++
      const impact = [14, 23, 30, 32, 35][slot] ?? 14
      if (large(t)) {
        t.stagger += slot ? 2 : 1
        if (t.stagger >= 2 && !t.open) {
          t.open = 4.4
          t.stagger = 0
          cancel(t)
          signal('expose', t)
        }
        damage(t, Math.round(impact * (t.id === 'armored' ? 0.32 : 0.64)))
      } else if (t.id === 'shell') {
        if (slot) t.broken = 4.7
        damage(t, t.broken ? impact : 3)
      } else damage(t, state.light ? Math.round(impact * 1.45) : Math.round(impact * 0.48))
    }
    return hits
  }
  function grapple(p) {
    if (!active()) return false
    if (state.rule === 'demon' && !state.light) {
      state.light = 7.4
      signal('light')
      return true
    }
    const t = exposed(p)
    if (!t) return false
    state.pull = { age: 0, t, from: { ...p }, struck: false }
    cancel(t)
    signal('hook', t)
    return true
  }
  function exposed(p) {
    let found
    for (const t of state.targets)
      if (living(t) && t.open && flat(p, t) <= 23 && (!found || flat(p, t) < flat(p, found))) found = t
    return found
  }
  function stepTarget(t, dt, p) {
    t.moving = false
    if (!t.hp) { t.retreat += dt; return }
    t.idle += dt
    for (const k of ['hurt','open','broken','swing','recovering']) t[k] = dec(t[k], dt)
    if (t.idle > 1.24 && !t.open && !state.light) {
      const regen = t.id === 'demon' ? 20 : large(t) ? 3.5 : 0
      t.hp = min(t.max, t.hp + regen * dt)
    }
    if (t.open) return
    if (t.wind || t.recovering) return
    const d = flat(t, p)
    const dx = p.x - t.x, dz = p.z - t.z
    t.yaw = Math.atan2(dx, dz)
    const desired = t.height > 9 ? 5.25 : large(t) ? 2.55 : 1.22
    const pace = min(t.speed * dt, max(0, d - desired))
    if (pace && !t.hurt) {
      const left = t.x + dx / d * pace, front = t.z + dz / d * pace
      const gap = t.height > 9 ? 6 : large(t) ? 2.15 : 0.93
      if (!state.targets.some(other => other !== t && other.hp && hypot(left - other.x, front - other.z) < gap)) {
        t.x = left
        t.z = front
        t.y = floor(t.x, t.z, origin.level)
        t.gait += pace
        t.moving = true
      }
    }
    t.cool -= dt
    if (t.cool > 0 || (d > desired + 2 && !line)) return
    const wall = line && (d > desired + 2 || state.approach++ % 3 === 2)
    const x = wall ? origin.x + (t.index ? 4 : -4) : p.x
    const z = wall ? origin.z + sign * 3.6 : p.z
    state.warnings.push({ foe: t, skill: t.attack, duration: wall ? 2.6 : large(t) ? 1.9 : 1.16,
      age: 0, x, y: floor(x, z, origin.level), z, wall, r: t.radius, canceled: false })
    t.wind = 0.001
  }
  function resolve(w, dt, p) {
    const t = w.foe
    if (w.canceled || !t.hp) return false
    w.age += dt
    t.wind = min(1, w.age / w.duration)
    if (w.age < w.duration) return true
    t.wind = 0
    t.swing = 0.57
    t.cool = large(t) ? 3.74 : 2.15
    t.recovering = 0.92
    if (large(t)) t.open = 3.4
    if (w.wall) state.guard = max(0, state.guard - t.damage)
    const hit = flat(p, w) < w.r && p.y < w.y + 1.05
    if (hit) state.hp = max(0, state.hp - t.damage)
    state.flash = { ...w, age: 0 }
    signal(hit || w.wall ? 'hurt' : 'miss', w)
    if (!state.guard || !state.hp) state.failed = true
    return false
  }
  function step(dt, p) {
    if (state.failed || state.won) return
    state.away = flat(p, origin) > (id === 'siege' ? 12.5 : 10.6) || Math.abs(p.y - origin.y) > 6
    if (state.away) return
    state.age += dt
    if (state.flash && (state.flash.age += dt) > 0.48) state.flash = null
    if (state.pull) {
      const a = state.pull
      a.age += dt
      if (!a.struck && a.age >= 0.68) {
        a.struck = true
        a.t.open = a.t.stagger = 0
        damage(a.t, a.t.height > 9 ? 48 : 64, true)
        signal('slash', a.t)
      }
      if (a.age > 1.42) state.pull = null
      state.action = ''
      return
    }
    if (state.delay) {
      for (const t of state.targets) t.retreat += dt
      state.delay = dec(state.delay, dt)
      if (!state.delay) {
        if (state.phase + 1 < waves.length) {
          state.phase++
          wave()
        } else state.won = true
      }
      return
    }
    state.light = dec(state.light, dt)
    for (const t of state.targets) stepTarget(t, dt, p)
    if (state.warnings.length) state.warnings = state.warnings.filter(w => resolve(w, dt, p))
    const w = state.warnings.find(w => !w.canceled)
    const open = exposed(p)
    const demon = state.rule === 'demon'
    state.heading = line ? 'Civilians & Scouts  ·  ' + state.guard + '% safe' : undefined
    state.action = open ? 'ODM  ·  Strike nape' : demon && !state.light ? 'Open reflector' : ''
    state.open = state.mark = open?.open ?? state.light
    state.message = open ? open.title + '  ·  Nape exposed ' + open.open.toFixed(1) + ' s' :
      w ? (w.wall ? 'Intercept at the barricade' : w.skill + '  ·  Dodge') + '  ' + (w.duration - w.age).toFixed(1) + ' s' :
        state.light ? 'Sunlight  ·  ' + state.light.toFixed(1) + ' s' :
          state.targets.filter(living).map(t => t.title + '  ' + Math.ceil(t.hp)).join('    /    ')
  }
  return { state, step, strike, target, grapple }
}
