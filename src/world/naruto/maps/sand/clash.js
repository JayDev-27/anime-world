// The sparring ring has no rewards or writes to the campaign journal.
export const arts = [
  {
    name: 'Gale lance',
    color: 0x42fff0,
    damage: 13,
    cooldown: 1.1,
    windup: 0.17,
  },
  {
    name: 'Sun wheel',
    color: 0xff9131,
    damage: 26,
    cooldown: 3.1,
    windup: 0.35,
  },
  {
    name: 'Glass thorn',
    color: 0xc599ff,
    damage: 34,
    cooldown: 5,
    windup: 0.42,
  },
  { name: 'Eclipse', color: 0xffcf64, damage: 65, cooldown: 9, windup: 0.76 },
  { name: 'Gale front', color: 0x89fddf, damage: 45, cooldown: 11, windup: 0.68 },
]
export function match() {
  return {
    hp: 100,
    enemy: 180,
    x: 0,
    time: 0,
    ready: arts.map(() => 0),
    cast: null,
    burst: null,
    beat: 0,
    target: 0,
    rivalX: 0,
    round: 0,
    leap: 0,
    result: '',
    hits: 0,
  }
}
export function cast(m, index) {
  const art = arts[index]
  if (
    !art ||
    m.result ||
    m.cast ||
    m.ready[index] > 0 ||
    (index === 3 && m.hits < 3)
  )
    return false
  m.cast = { index, age: 0, origin: m.x }
  m.ready[index] = art.cooldown
  if (index === 3) m.hits = 0
  return true
}
// The third beat slams the center of the ring instead of chasing the player.
export function hazard(m) {
  return m.round % 3 === 2
    ? { radius: 2.42, damage: 36, label: 'Quake · Move to either edge' }
    : { radius: 1.25, damage: 24, label: 'Firebolt · Step outside the ring' }
}
export function stepMatch(m, dt, direction, guard) {
  m.time += dt
  if (m.burst && (m.burst.age += dt) > 0.62) m.burst = null
  if (m.result) return
  m.x = Math.max(-4, Math.min(4, m.x + direction * dt * 6))
  m.beat += dt
  const attack = hazard(m)
  const quake = m.round % 3 === 2
  if (m.beat < 1.65) {
    m.target = quake ? 0 : m.x
    const sign = m.round % 2 ? 1 : -1
    m.rivalX +=
      ((quake ? 0 : sign * 2.7) - m.rivalX) * (1 - Math.exp(-dt * 2.75))
  }
  const leap = Math.max(0, Math.min(1, m.beat - 1.65))
  m.leap = quake ? 4 * leap * (1 - leap) * 2.75 : 0
  if (m.beat >= 2.65) {
    m.round++
    m.leap = 0
    const caught = Math.abs(m.target - m.x) < attack.radius
    m.burst = {
      age: 0,
      color: guard && caught ? 0x65feff : 0xff5231,
      x: m.target,
      z: 362,
      caught,
    }
    if (caught) {
      m.hp = Math.max(0, m.hp - (guard ? 3 : attack.damage))
    }
    m.beat -= 2.65
    if (!m.hp) {
      m.result = 'Defeated'
      m.cast = null
      return
    }
  }
  for (let i = 0; i < arts.length; i++) m.ready[i] = Math.max(0, m.ready[i] - dt)
  if (!m.cast) return
  const art = arts[m.cast.index]
  m.cast.age += dt
  if (m.cast.age >= art.windup + 0.32) {
    m.enemy = Math.max(0, m.enemy - art.damage)
    m.burst = {
      age: 0,
      color: art.color,
      x: m.rivalX,
      z: 352,
      art: m.cast.index,
      origin: m.cast.origin,
    }
    if (m.cast.index !== 3) m.hits++
    m.cast = null
    if (!m.enemy) m.result = 'Victory'
  }
}
