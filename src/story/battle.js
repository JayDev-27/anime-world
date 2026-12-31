import { clamp } from '../shared/math.js'
export const keysFor = { Click: 'attack', KeyQ: 'art', KeyF: 'block', Space: 'dodge' }
const smooth = (value) => {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}
export function encounter(type, sound = () => {}) {
  const boss = type === 'titan'
  const hp = boss ? 150 : 60
  const s = {
    boss, hp, max: hp, health: 100, chakra: 50,
    x: 0, z: 4.45, speed: 0, vx: 0, vz: 0,
    enemyX: 0, enemyZ: 1.65,
    strike: null, buffered: null, landed: 0, knockback: 0,
    fallen: null, finish: 0,
    clock: 0, period: boss ? 4.2 : 5, cycle: 0,
    cooldown: 0, hit: 0, dodge: 0, block: 0, combo: 0, chain: 0,
    art: 0, flash: 0, ally: 0, allyWait: 2.7, mark: 0,
    done: false, failed: false, goals: new Set(), wave: boss ? 1 : 2,
  }
  const weak = () => !boss || (s.cycle >= 1.65 && s.cycle < 3.78)
  function act(action) {
    if (s.done || s.failed || s.finish) return
    if (action === 'dodge' && s.dodge <= 0) {
      s.direction = s.x > 0 ? -1 : 1
      s.dodge = 0.71
      s.buffered = null
      s.goals.add('dodge')
      sound('whoosh')
    }
    if (action === 'block') {
      s.block = 0.89
      s.goals.add('block')
    }
    if (action !== 'attack' && action !== 'art') return
    if (s.cooldown > 0 || s.dodge > 0.36) {
      // One late input survives recovery. Never replay a burst of clicks.
      if (s.cooldown <= 0.18 && s.dodge < 0.54) s.buffered = action
      return
    }
    const art = action === 'art'
    if (art && s.chakra < 25) return
    const dx = s.enemyX - s.x
    const dz = s.enemyZ - s.z
    const distance = Math.hypot(dx, dz)
    const travel = art || distance > 3.65 ? 0 : clamp(distance - 1.19, 0, 1.93)
    s.cooldown = art ? 0.59 : 0.39
    s.hit = s.cooldown
    s.strike = {
      art, age: 0, duration: s.cooldown, contact: art ? 0.32 : 0.17,
      dx: travel * dx / (distance || 1), dz: travel * dz / (distance || 1),
      applied: false,
    }
    if (art) {
      s.art = s.cooldown
      s.chakra -= 25
      s.goals.add('art')
      sound('gather')
    } else {
      s.combo = s.chain > 0 ? (s.combo % 4) + 1 : 1
      s.chain = 1.15
      sound('slash')
    }
  }
  function impact(cut) {
    cut.applied = true
    if (!weak() || (!cut.art && Math.hypot(s.x - s.enemyX, s.z - s.enemyZ) > 2.04)) {
      s.landed = 0
      return
    }
    if (!cut.art) {
      s.chakra = Math.min(100, s.chakra + 13)
      s.goals.add('attack')
      if (++s.landed >= 2) s.goals.add('combo')
    }
    sound(cut.art ? 'boom' : 'punch')
    s.flash = 0.23
    s.hp = Math.max(0, s.hp - (cut.art ? 26 : s.combo * 6 + 5))
    if (s.hp > 0) return
    if (s.wave > 1) {
      s.fallen = { x: s.enemyX, z: s.enemyZ, age: 0 }
      s.wave--
      s.hp = hp
      s.cycle = 0
      s.flash = 0
    } else s.finish = 0.38
  }
  function step(dt, keys, thumb = { x: 0, y: 0 }) {
    if (s.done || s.failed) return
    if (s.fallen && (s.fallen.age += dt) >= 0.54) s.fallen = null
    if (s.finish) {
      s.finish = Math.max(0, s.finish - dt)
      s.done = !s.finish
      s.flash = Math.max(0, s.flash - dt)
      if (s.strike) s.strike.age = Math.min(s.strike.age + dt, s.strike.duration)
      return
    }
    if (!s.cooldown && s.buffered && s.dodge <= 0.36) {
      const next = s.buffered
      s.buffered = null
      act(next)
    }
    const dx = Number(keys.has('KeyD') || keys.has('ArrowRight')) -
      Number(keys.has('KeyA') || keys.has('ArrowLeft')) + thumb.x
    const dz = Number(keys.has('KeyS') || keys.has('ArrowDown')) -
      Number(keys.has('KeyW') || keys.has('ArrowUp')) - thumb.y
    const v = Math.hypot(dx, dz)
    if (v) s.goals.add('move')
    const fast = s.dodge > 0.36
    const cut = s.strike
    let advance = 0
    if (cut) {
      const prev = smooth(cut.age / cut.contact)
      cut.age += dt
      if (!fast) advance = smooth(cut.age / cut.contact) - prev
      if (cut.age >= cut.duration) s.strike = null
    }
    const pace = (fast ? 6.4 : advance ? 0.55 : 3.6) / Math.max(1, v)
    const ease = 1 - Math.exp(-dt * (fast ? 36 : 17))
    s.vx += ((fast && !v ? s.direction : dx) * pace - s.vx) * ease
    s.vz += (dz * pace - s.vz) * ease
    const x = s.x, z = s.z
    s.x = clamp(x + s.vx * dt + (cut?.dx ?? 0) * advance, -2.52, 2.52)
    s.z = clamp(z + s.vz * dt + (cut?.dz ?? 0) * advance, 2.68, 5.8)
    const speed = dt ? Math.min(6.4, Math.hypot(s.x - x, s.z - z) / dt) : 0
    // Brake on release even if the foot cadence was still catching up.
    s.speed = !v && !fast && !advance
      ? Math.min(speed, s.speed * Math.exp(-dt * 12))
      : s.speed + (speed - s.speed) * (1 - Math.exp(-dt * 24))
    for (const k of ['cooldown', 'dodge', 'block', 'hit', 'chain', 'art', 'flash', 'ally',
      'allyWait', 'knockback']) s[k] = Math.max(0, s[k] - dt)
    if (!s.chain) s.landed = 0
    if (keys.has('KeyF')) {
      s.block = 0.24
      s.goals.add('block')
    }
    s.chakra = Math.min(100, s.chakra + dt * 5)
    s.clock += dt
    if (s.cycle === 0) s.mark = s.x
    const last = s.cycle
    s.cycle += dt
    // Rendering and collision use the same moving target.
    const dash = boss ? 0 : Math.sin(Math.PI * smooth((s.cycle - 1.05) / 1.04))
    const enter = s.fallen ? 1 - smooth(s.fallen.age / 0.5) : 0
    s.enemyX = boss ? s.mark : dash * s.mark + 1.67 * enter
    s.enemyZ = 1.65 + dash * Math.max(0, s.z - 2.56) - 2.16 * enter
    if (cut && !cut.applied && cut.age >= cut.contact) {
      impact(cut)
      if (s.finish || s.cycle === 0) return
    }
    if (
      last < 1.55 &&
      s.cycle >= 1.55 &&
      Math.abs(s.x - s.mark) < 1.19 &&
      s.dodge <= 0.17 &&
      s.block <= 0
    ) {
      s.health = Math.max(0, s.health - (boss ? 24 : 11))
      s.failed = !s.health
      s.knockback = 0.29
      sound('punch')
    }
    if (s.cycle >= s.period) s.cycle = 0
    if (!s.failed && !s.allyWait && weak()) {
      s.ally = 0.52
      sound('whoosh')
      s.allyWait = 2.38
      // The player's own strike ends each wave.
      s.hp = Math.max(1, s.hp - 6)
    }
  }
  // The keys to show, then what they do. Touch screens leave the keys out.
  function tip() {
    if (s.failed) return ['', 'Knocked down']
    if (s.done) return ['', 'Clear']
    if (boss && !weak())
      return s.cycle < 1.55 ? ['Space', 'Dodge out of the red lane'] : ['', 'Stay clear of her arm']
    if (boss) return ['Click', 'Strike the exposed wrist']
    return (
      [
        ['move', 'W A S D', 'Move or click to close the gap'],
        ['block', 'F', 'Guard against a blow'],
        ['dodge', 'Space', 'Dodge sideways'],
        ['attack', 'Click', 'Strike at close range'],
        ['combo', 'Click Click', 'Chain two hits to build chakra'],
        ['art', 'Q', 'Release ninjutsu for 25 chakra'],
      ]
        .find(([k]) => !s.goals.has(k))
        ?.slice(1) ?? ['', 'Defeat the remaining demons with Naruto']
    )
  }
  return { state: s, act, step, tip, weak }
}
