import { clamp } from '../shared/math.js'
export const keysFor = { Click: 'attack', KeyQ: 'art', KeyF: 'block', Space: 'dodge' }
export function encounter(type) {
  const boss = type === 'titan'
  const hp = boss ? 150 : 60
  const state = {
    boss,
    hp,
    max: hp,
    health: 100,
    chakra: 50,
    x: 0,
    z: 4.45,
    speed: 0,
    clock: 0,
    period: boss ? 4.2 : 5,
    cycle: 0,
    cooldown: 0,
    hit: 0,
    dodge: 0,
    block: 0,
    combo: 0,
    chain: 0,
    art: 0,
    flash: 0,
    ally: 0,
    allyWait: 2.7,
    mark: 0,
    done: false,
    failed: false,
    goals: new Set(),
    wave: boss ? 1 : 2,
  }
  const s = state
  const weak = () => !boss || (s.cycle >= 1.65 && s.cycle < 3.78)
  function act(action) {
    if (s.done || s.failed) return
    if (action === 'dodge' && s.dodge <= 0) {
      s.direction = s.x > 0 ? -1 : 1
      s.dodge = 0.71
      s.goals.add('dodge')
    }
    if (action === 'block') {
      s.block = 0.89
      s.goals.add('block')
    }
    if (s.cooldown > 0 || !['attack', 'art'].includes(action)) return
    const art = action === 'art'
    if (art && s.chakra < 25) return
    s.cooldown = art ? 0.59 : 0.29
    s.hit = s.cooldown
    if (art) {
      s.art = 0.59
      s.chakra -= 25
      s.goals.add('art')
    } else {
      s.combo = s.chain > 0 ? (s.combo % 3) + 1 : 1
      s.chain = 1.15
      s.goals.add('attack')
      if (s.combo >= 2) s.goals.add('combo')
    }
    if (!weak() || (!art && Math.hypot(s.x - (boss ? s.mark : 0), s.z - 1.65) > 2.24)) return
    if (!art) s.chakra = Math.min(100, s.chakra + 13)
    s.flash = 0.23
    damage(art ? 26 : s.combo * 6 + 5)
  }
  function damage(amount) {
    s.hp = Math.max(0, s.hp - amount)
    if (s.hp > 0) return
    if (--s.wave) {
      s.hp = hp
      s.cycle = 0
      s.flash = 0
    } else s.done = true
  }
  function step(dt, keys, thumb = { x: 0, y: 0 }) {
    if (s.done || s.failed) return
    const dx =
        Number(keys.has('KeyD') || keys.has('ArrowRight')) -
        Number(keys.has('KeyA') || keys.has('ArrowLeft')) +
        thumb.x,
      dz =
        Number(keys.has('KeyS') || keys.has('ArrowDown')) -
        Number(keys.has('KeyW') || keys.has('ArrowUp')) -
        thumb.y
    const v = Math.hypot(dx, dz)
    s.speed = v ? 3.6 : 0
    if (v) s.goals.add('move')
    const fast = s.dodge > 0.36
    s.x = clamp(
      s.x + ((fast && !v ? s.direction : dx) * (fast ? 6 : 3.6) * dt) / Math.max(1, v),
      -2.52,
      2.52,
    )
    s.z = clamp(s.z + (dz * (fast ? 6 : 3.6) * dt) / Math.max(1, v), 2.46, 5.8)
    for (const k of [
      'cooldown',
      'dodge',
      'block',
      'hit',
      'chain',
      'art',
      'flash',
      'ally',
      'allyWait',
    ])
      s[k] = Math.max(0, s[k] - dt)
    if (keys.has('KeyF')) {
      s.block = 0.24
      s.goals.add('block')
    }
    s.chakra = Math.min(100, s.chakra + dt * 5)
    s.clock += dt
    if (s.cycle === 0) s.mark = s.x
    const last = s.cycle
    s.cycle += dt
    if (
      last < 1.55 &&
      s.cycle >= 1.55 &&
      Math.abs(s.x - s.mark) < 1.19 &&
      s.dodge <= 0.17 &&
      s.block <= 0
    ) {
      s.health = Math.max(0, s.health - (boss ? 24 : 11))
      s.failed = !s.health
    }
    if (s.cycle >= s.period) s.cycle = 0
    if (!s.failed && !s.allyWait && weak()) {
      s.ally = 0.52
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
        ['move', 'W A S D', 'Move closer'],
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
