import { cliff } from './collision.js'
import { city } from './basin.js'
import { wardRoutes } from './routine.js'
import { advance } from './route.js'
// Damage by slot, from the quick attack to the finisher.
export const powers = [
  {
    name: 'Wind cutter',
    damage: 42,
    range: 42,
    radius: 2.6,
    delay: 0.33,
    cool: 1,
    color: 0x52ffec,
  },
  {
    name: 'Meteor',
    damage: 100,
    range: 55,
    radius: 6,
    delay: 0.78,
    cool: 3,
    color: 0xff6a24,
  },
  {
    name: 'Storm hawk',
    damage: 160,
    range: 70,
    radius: 11,
    delay: 1.3,
    cool: 7,
    color: 0x69daff,
  },
  {
    name: 'Earth titan',
    damage: 270,
    range: 50,
    radius: 16,
    delay: 1.55,
    cool: 12,
    color: 0xffca50,
  },
  {
    name: 'Fourth art',
    damage: 210,
    range: 50,
    radius: 12,
    delay: 1.3,
    cool: 10,
    color: 0xff9ad2,
  },
]
export function patrols() {
  const routes = [
    [
      [1, -6],
      [1, 18],
    ],
    [
      [-2, 26],
      [-2, 44],
    ],
    [
      [1, -24],
      [1, -60],
    ],
    [
      [-9, -455],
      [9, -455],
    ],
    ...wardRoutes()
      .filter((p) => [0, 2, 4, 7].includes(p.index))
      .map((p) => [p.start, p.end]),
  ]
  return routes.map(([a, b], i) => ({
    id: i,
    a,
    b,
    x: a[0],
    z: a[1],
    y: 0,
    yaw: 0,
    hp: 100,
    next: b,
    wait: 0,
    wind: 0,
    turn: 0,
    spell: 0,
    cast: null,
    burst: 0,
    stun: 0,
    respawn: 0,
    move: false,
  }))
}
// First intersection with a facade, not the center behind it.
export function aim(x, y, z, yaw, range, units, broken) {
  const dx = -Math.sin(yaw),
    dz = -Math.cos(yaw)
  let result = { d: range }
  function hit(a, r, enemy) {
    const u = a.x - x,
      v = a.z - z,
      d = u * dx + v * dz,
      side = u * dz - v * dx
    if (d <= 0 || Math.abs(side) > r) return
    const near = enemy ? d : d - Math.sqrt(r * r - side * side)
    if (near < 0 || near >= result.d) return
    result = enemy ? { d: near, enemy: a } : { d: near, building: a }
  }
  for (const a of city)
    if (a.h > y + 0.75 && !broken.has(a.id)) hit(a, a.r, false)
  for (const e of units)
    if (e.hp > 0 && Math.abs(y - e.y) < 5) hit(e, 1.6, true)
  for (let d = 0.5; d < result.d; d += 0.5) {
    if (cliff(x + d * dx, z + d * dz)) {
      result = { d, rock: true }
      break
    }
  }
  return {
    ...result,
    x: result.enemy?.x ?? x + result.d * dx,
    z: result.enemy?.z ?? z + result.d * dz,
  }
}
const strike = {
  name: 'Strike',
  radius: 1.6,
  damage: 16,
  duration: 0.89,
  cool: 2.3,
}
export const techniques = [
  { name: 'Amber barrage', radius: 1.95, damage: 21, duration: 1.4, cool: 2.1 },
  {
    name: 'Ember scorpion',
    radius: 2.65,
    damage: 32,
    duration: 2.06,
    cool: 3.25,
  },
  { name: 'Glass cobra', radius: 2.28, damage: 27, duration: 1.78, cool: 2.76 },
]
// Sample at less than a wall thickness. Recheck at impact because an
// intact wall may have been restored since the cast started.
function clear(e, x, z, world) {
  const steps = Math.ceil(Math.hypot(x - e.x, z - e.z) / 0.28)
  for (let i = 1; i < steps; i++) {
    const u = e.x + ((x - e.x) * i) / steps,
      v = e.z + ((z - e.z) * i) / steps
    if (world.blocked(u, v, e.y) || world.sample(u, v, e.y) > e.y + 0.7)
      return false
  }
  return true
}
export function patrolStep(e, dt, player, world) {
  if (!e.hp) {
    e.respawn -= dt
    if (e.respawn <= 0 && Math.hypot(e.a[0] - player.x, e.a[1] - player.z) > 25)
      Object.assign(e, {
        x: e.a[0],
        z: e.a[1],
        y: 0,
        hp: 100,
        wait: 0,
        wind: 0,
        turn: 0,
        spell: 0,
        cast: null,
        burst: 0,
        next: e.b,
      })
    return 0
  }
  const distance = Math.hypot(player.x - e.x, player.z - e.z)
  const alert = player.open && distance < 14 && Math.abs(e.y - player.y) < 2.4
  e.wait = Math.max(0, e.wait - dt)
  e.burst = Math.max(0, e.burst - dt)
  e.move = false
  if (e.stun > 0) {
    e.stun -= dt
    return 0
  }
  if (e.wind > 0) {
    e.wind = Math.max(0, e.wind - dt)
    if (e.wind === 0) {
      const cast = e.cast
      e.wait = cast.cool
      if (!clear(e, e.tx, e.tz, world)) return 0
      e.burst = 0.46
      if (
        player.open &&
        Math.abs(e.y - player.y) < 2.4 &&
        Math.hypot(player.x - e.tx, player.z - e.tz) < cast.radius &&
        (cast !== strike || distance < 3.2) &&
        clear(e, player.x, player.z, world)
      )
        return player.guard ? Math.ceil(cast.damage / 8) : cast.damage
    }
    return 0
  }
  const [tx, tz] = alert ? [player.x, player.z] : e.next
  const d = Math.hypot(tx - e.x, tz - e.z)
  e.yaw = Math.atan2(tx - e.x, tz - e.z)
  if (alert && !e.wait && clear(e, tx, tz, world)) {
    const melee = d < 2.45 && e.turn % 2 === 0
    e.cast = melee ? strike : techniques[(e.id + e.spell++) % techniques.length]
    e.turn++
    e.wind = e.cast.duration
    e.tx = tx
    e.tz = tz
    e.ty = world.sample(tx, tz, e.y)
  } else if (alert && d < 2.45) {
    return 0
  } else if (d < 0.36) e.next = e.next === e.a ? e.b : e.a
  else {
    const step = Math.min(d, dt * (alert ? 3.1 : 1.36))
    const p = advance(
      e.x,
      e.z,
      e.y,
      step * Math.sin(e.yaw),
      step * Math.cos(e.yaw),
      false,
      world.blocked,
      world.sample,
    )
    e.move = Math.hypot(p.x - e.x, p.z - e.z) > 0.001
    if (!e.move && !alert) e.next = e.next === e.a ? e.b : e.a
    e.x = p.x
    e.z = p.z
    e.y = world.sample(p.x, p.z, p.y)
  }
  return 0
}
export function impact(shot, units, damage, collapse, player) {
  const { power, x, z, building } = shot
  if (shot.rock) return { kills: 0, walls: 0 }
  let kills = 0,
    walls = 0
  for (const e of units) {
    if (!e.hp || Math.hypot(x - e.x, z - e.z) > power.radius) continue
    e.hp = Math.max(0, e.hp - power.damage)
    e.stun = 0.65
    e.wind = 0
    e.burst = 0
    if (!e.hp) {
      kills++
      e.respawn = 55
    }
  }
  for (const a of city) {
    if (
      a !== building &&
      (power.radius < 10 ||
        Math.hypot(x - a.x, z - a.z) > a.r + power.radius * 0.57)
    )
      continue
    if (
      !damage.broken.has(a.id) &&
      collapse.breakWall(a, player.x, player.z, x, z)
    )
      walls++
  }
  return { kills, walls }
}
