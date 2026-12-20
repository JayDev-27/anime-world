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
]
export function match() {
  return {
    hp: 100,
    enemy: 180,
    x: 0,
    time: 0,
    ready: [0, 0, 0, 0],
    cast: null,
    burst: null,
    beat: 0,
    target: 0,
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
  m.cast = { index, age: 0 }
  m.ready[index] = art.cooldown
  if (index === 3) m.hits = 0
  return true
}
export function stepMatch(m, dt, direction, guard) {
  m.time += dt
  if (m.burst && (m.burst.age += dt) > 0.62) m.burst = null
  if (m.result) return
  m.x = Math.max(-4, Math.min(4, m.x + direction * dt * 6))
  m.beat += dt
  if (m.beat < 1.65) m.target = m.x
  if (m.beat >= 2.65) {
    if (Math.abs(m.target - m.x) < 1.25) {
      m.hp = Math.max(0, m.hp - (guard ? 3 : 24))
      m.burst = { age: 0, color: guard ? 0x65feff : 0xff5231, x: m.x, z: 362 }
    }
    m.beat -= 2.65
    if (!m.hp) {
      m.result = 'Defeated'
      m.cast = null
      return
    }
  }
  for (let i = 0; i < 4; i++) m.ready[i] = Math.max(0, m.ready[i] - dt)
  if (!m.cast) return
  const art = arts[m.cast.index]
  m.cast.age += dt
  if (m.cast.age >= art.windup + 0.32) {
    m.enemy = Math.max(0, m.enemy - art.damage)
    m.burst = { age: 0, color: art.color, x: 0, z: 352 }
    if (m.cast.index !== 3) m.hits++
    m.cast = null
    if (!m.enemy) m.result = 'Victory'
  }
}
