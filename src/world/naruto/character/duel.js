// Arena metres relative to the centre of the exam ground. No campaign rewards.
const styles = {
  naruto: ['Cyclone', 0x55ecff, 'wind', 'Kite'],
  'sasuke-uchiha': ['Arc lance', 0xb697ff, 'arc', 'Scarab'],
  kakashi: ['Thunder fang', 0x6abfff, 'chain', 'Kite'],
  sakura: ['Fault line', 0xff99ad, 'quake', 'Scarab'],
  itachi: ['Night pyre', 0xed4966, 'burn', 'Kite'],
  ember: ['Coal bloom', 0xff8043, 'burn', 'Kite'],
  tide: ['Water arc', 0x6acfff, 'chain', 'Kite'],
  gale: ['Gale cut', 0xcbff81, 'wind', 'Kite'],
  eclipse: ['Nightfall', 0xbd90ff, 'arc', 'Scarab'],
  reed: ['Jade gust', 0x74ffca, 'wind', 'Scarab'],
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function duel(id) {
  const [name, color, trait, spirit] = styles[id] ?? styles.reed
  const skills = [
    { name, color, trait, delay: 0.3, flight: 0.34, cd: 1.15, power: 26 },
    { name: 'Firestorm', color: 0xff7838, delay: 0.49, flight: 0.45, cd: 4.8, power: 34 },
    { name: 'Skybolt', color: 0x87caff, delay: 0.32, flight: 0.18, cd: 3.3, power: 35 },
    { name: spirit, color: 0xffda70, delay: 0.46, flight: 1.03, cd: 10, power: 58 },
    { name: 'Breakthrough', color, delay: 0.62, flight: 0.61, cd: 13, power: 72 },
  ]
  return {
    skills,
    player: { x: 0, z: 8, hp: 100, y: 0, vy: 0 },
    boss: { x: 0, z: -3, hp: 260 },
    wards: [-5, 5].map((x) => ({ x, z: -6, hp: 58 })),
    cool: skills.map(() => 0),
    time: 0,
    attack: 2.6,
    round: 0,
    cloud: 0,
    shield: 0,
    scorch: 0,
    stun: 0,
    target: 0,
    flash: 0,
    hit: 0,
    ended: 0,
    events: [],
  }
}
export function clearGround(s, x, z) {
  return (
    Math.hypot(x, z) < 15.8 &&
    !s.wards.some((w) => w.hp > 0 && Math.abs(x - w.x) < 2.38 && Math.abs(z - w.z) < 2.25)
  )
}
function move(s, p, x, z) {
  const other = p === s.player ? s.boss : s.player
  const open = (X, Z) => clearGround(s, X, Z) && Math.hypot(X - other.x, Z - other.z) > 1.28
  if (open(p.x + x, p.z)) p.x += x
  if (open(p.x, p.z + z)) p.z += z
}
export function target(s) {
  const ward = s.wards[s.target - 1]
  return ward?.hp > 0 ? ward : s.boss
}
export function cycle(s) {
  for (let n = 0; n < 3; n++) {
    s.target = (s.target + 1) % 3
    if (!s.target || s.wards[s.target - 1].hp > 0) break
  }
}
export function invoke(s, i) {
  if (s.result || s.cast || !s.skills[i] || s.cool[i] > 0) return false
  const skill = s.skills[i]
  s.cool[i] = skill.cd
  s.cast = {
    i,
    skill,
    age: 0,
    from: { ...s.player },
    aim: target(s),
    charged: i === 2 && s.cloud > 0,
  }
  return true
}
function strike(s, c) {
  const { i, skill, aim, charged } = c
  const trait = skill.trait
  if (i === 1 || trait === 'burn') s.cloud = 6
  if (charged) {
    s.cloud = 0
    s.stun = 1.6
  }
  const affected = i === 3 || charged || trait === 'chain'
  const radius = i === 1 ? 6.7 : trait === 'quake' ? 6 : trait === 'wind' ? 4 : 2.5
  for (const w of s.wards) {
    if (!w.hp || (!affected && distance(w, aim) > radius)) continue
    w.hp = Math.max(0, w.hp - (charged ? 66 : skill.power))
    if (!w.hp) {
      w.fell = s.time
      s.events.push({ kind: 'collapse', ...w })
      if (s.wards[s.target - 1] === w) s.target = 0
    }
  }
  if (affected || distance(s.boss, aim) < radius) {
    const power = charged ? 84 : skill.power + (trait === 'arc' ? 12 : 0)
    const damage = Math.round(power * (1 - s.wards.filter((w) => w.hp).length * 0.31))
    s.boss.hp = Math.max(0, s.boss.hp - damage)
    s.hit = 0.24
    if (trait === 'burn') s.scorch = 2.5
    if (trait === 'quake') {
      s.stun = 0.63
      s.player.hp = Math.min(100, s.player.hp + 7)
    }
    if (trait === 'wind')
      move(s, s.boss, (s.boss.x - s.player.x) * 0.12, (s.boss.z - s.player.z) * 0.12)
    if (i === 3) {
      s.stun = 1.15
      if (skill.name === 'Scarab') s.shield = 15
      else s.scorch = 4
    }
    s.damage = { value: damage, at: s.time }
  }
  s.events.push({ kind: 'impact', color: skill.color, x: aim.x, z: aim.z, charged, trait, i })
}
function tick(s, dt, input) {
  s.time += dt
  const p = s.player,
    b = s.boss
  for (const k of ['flash', 'hit', 'cloud', 'stun']) s[k] = Math.max(0, s[k] - dt)
  if (s.result) {
    s.ended += dt
    return
  }
  for (let i = 0; i < s.cool.length; i++) s.cool[i] = Math.max(0, s.cool[i] - dt)
  if (input.jump && !p.y && !p.vy) p.vy = 7.7
  p.vy -= 20 * dt
  p.y = Math.max(0, p.y + p.vy * dt)
  if (!p.y) p.vy = 0
  const dx = input.x || 0,
    dz = input.z || 0
  const speed = (dt * 6.6) / Math.max(1, Math.hypot(dx, dz))
  move(s, p, dx * speed, dz * speed)
  if (s.scorch > 0) {
    b.hp = Math.max(0, b.hp - Math.min(s.scorch, dt) * 5)
    s.scorch -= dt
  }
  if (s.cast) {
    const c = s.cast
    c.age += dt
    if (!c.landed && c.age >= c.skill.delay + c.skill.flight) {
      c.landed = true
      strike(s, c)
    }
    if (c.age >= c.skill.delay + c.skill.flight + 0.15) s.cast = null
  }
  if (b.hp <= 0) {
    s.result = 'Victory'
    s.warning = null
    s.cast = null
    return
  }
  if (s.stun) {
    s.warning = null
    s.attack = Math.max(s.attack, 0.55)
    return
  }
  const range = distance(b, p)
  if (s.warning) {
    const w = s.warning
    w.life -= dt
    if (w.dash && w.life < 0.23) {
      const speed = (dt * 32) / Math.max(0.01, distance(b, w))
      if (distance(b, w) > 1.42) move(s, b, (w.x - b.x) * speed, (w.z - b.z) * speed)
    }
    if (w.life <= 0) {
      if (distance(w, p) < w.radius && p.y < 0.72) {
        const loss = w.heavy ? 31 : 19
        p.hp = Math.max(0, p.hp - Math.max(0, loss - s.shield))
        s.shield = Math.max(0, s.shield - loss)
        s.flash = 0.4
        if (!p.hp) {
          s.result = 'Defeat'
          s.cast = null
        }
      }
      s.events.push({ kind: 'enemy', x: w.x, z: w.z, heavy: w.heavy })
      s.warning = null
      s.attack = b.hp < 130 ? 0.88 : 1.43
    }
  } else {
    s.attack -= dt
    if (range > 3.1) {
      const speed = (dt * (b.hp < 130 ? 3.4 : 2.2)) / range
      move(s, b, (p.x - b.x) * speed, (p.z - b.z) * speed)
    } else if (range < 1.55) {
      move(s, b, (b.x - p.x) * dt * 3, (b.z - p.z) * dt * 3)
    }
    if (s.attack <= 0) {
      const heavy = ++s.round % 3 === 0
      const life = heavy ? 1.23 : 0.88
      const dash = s.round % 3 === 2
      s.warning = {
        x: p.x,
        z: p.z,
        radius: heavy ? 3.9 : dash ? 2 : 2.34,
        life,
        total: life,
        heavy,
        dash,
      }
    }
  }
}
export function advance(s, dt, input = {}) {
  s.events.length = 0
  const steps = Math.ceil(dt * 90)
  for (let k = 0; k < steps; k++) tick(s, dt / steps, input)
}
