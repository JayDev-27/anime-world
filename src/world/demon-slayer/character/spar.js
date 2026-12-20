import * as T from 'three'
import { company } from './swordsman.js'
import { courts, point } from './practice.js'
import { ground, blocked } from '../maps/route.js'

export function bout() {
  const s = {
    wins: 0,
    hits: 0,
    age: 0,
    guard: 0,
    lock: 0,
    stun: 0,
    cut: 0,
    phase: 'Measure',
    done: false,
  }
  function tick(dt, range, attack = false, parry = false) {
    if (s.done) return
    for (const k of ['guard', 'lock', 'stun', 'cut']) s[k] = Math.max(0, s[k] - dt)
    s.age += dt
    if (s.age > 2.4) s.age = 0
    if (!s.lock) {
      if (parry) {
        s.guard = 0.42
        s.lock = 0.54
      } else if (attack) {
        s.cut = 0.42
        s.lock = 0.58
      }
    }
    s.phase =
      s.age < 0.76 ? 'Measure' : s.age < 1.33 ? 'Guard now' : s.age < 1.6 ? 'Strike' : 'Recover'
    if (s.age >= 1.33 && s.age - dt < 1.33 && range < 1.71 && !s.stun) {
      if (s.guard) {
        s.stun = 0.85
        s.lock = 0
        s.phase = 'Parried'
      } else {
        s.hits++
        s.phase = 'Hit'
        s.cut = 0
      }
    }
    if (s.cut > 0 && s.cut <= 0.23 && s.cut + dt > 0.23 && range <= 1.66) {
      if (s.stun || s.age > 1.56) {
        s.wins++
        s.stun = 0.4
        s.age = 0
      } else s.phase = 'Blocked'
    }
    if (s.stun) s.phase = 'Counter now'
    if (s.wins === 3 || s.hits === 3) {
      s.done = true
      s.phase = s.wins === 3 ? 'Victory' : 'Round lost'
    }
  }
  return { s, tick }
}
export function sparring(scene, ui) {
  const group = new T.Group()
  scene.add(group)
  const burst = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: 0xffde82 }),
    15,
  )
  const shard = new T.Object3D(),
    contact = new T.Vector3()
  let impact = -1
  burst.frustumCulled = false
  group.add(burst)
  const team = company(group),
    first = team.recruit(0x365977, 2),
    second = team.recruit(0x963e37, 3),
    flush = team.seal()
  const start = ui.querySelector('#spar'),
    hud = ui.querySelector('#bout'),
    score = (prompt) => {
      if (hud.textContent !== prompt) hud.textContent = prompt
    }
  const attack = ui.querySelector('#strike'),
    guard = ui.querySelector('#guard')
  let near,
    match,
    hit = false,
    protect = false,
    foe,
    partner
  const reset = () => {
    match = null
    hit = protect = false
    hud.hidden = guard.hidden = attack.hidden = true
    start.textContent = 'B · Spar'
  }
  reset()
  start.onclick = () => {
    if (match) {
      reset()
      return
    }
    if (!near) return
    match = bout()
    hud.hidden = guard.hidden = attack.hidden = false
    start.textContent = 'B · Leave'
  }
  attack.onclick = () => {
    hit = true
  }
  guard.onclick = () => {
    protect = true
  }
  function key(e) {
    if (!near || e.repeat) return false
    if (e.code === 'KeyB') {
      start.click()
      return true
    }
    if (!match) return false
    if (e.code === 'Escape') {
      reset()
      return true
    }
    if (e.code === 'KeyJ') hit = true
    else if (e.code === 'KeyK') protect = true
    else return ['KeyT', 'KeyF'].includes(e.code)
    return true
  }
  function update(x, z, t, dt, enabled) {
    const court =
      enabled &&
      courts.find((b) => {
        const c = point(b, 0, 11)
        return Math.hypot(x - c.x, z - c.z) < 14
      })
    burst.visible = false
    group.visible = !!court
    const c = court && point(court, 0, 11)
    const prev = near
    near = court && Math.hypot(x - c.x, z - c.z) < 5.1 ? court : null
    if (prev !== near) reset()
    start.hidden = !near
    if (!court) {
      foe = partner = null
      return
    }
    const face = (p, q, combat, gait = 0) => ({
      x: p.x,
      z: p.z,
      y: ground(p.x, p.z),
      yaw: Math.atan2(q.x - p.x, q.z - p.z),
      combat,
      gait,
      stride: t * 10,
    })
    const cycle = t % 3.2
    const pose = (a) => ({
      ready: Math.max(0, 1 - Math.abs(a - 0.51) * 3),
      cut: Math.max(0, 1 - Math.abs(a - 0.88) * 4),
      guard: a > 2.14 && a < 2.73 ? 1 : 0,
    })
    partner = point(court, -3.18, 12.4)
    if (!match) {
      foe = point(court, -3.18, 10.78 + 0.17 * Math.sin(t * 3.927))
      first(face(foe, partner, pose(cycle)), t)
      second(face(partner, foe, pose((cycle + 1.6) % 3.2)), t)
      flush()
      return
    }
    const s = match.s
    if (s.done) {
      hit = protect = false
      attack.hidden = guard.hidden = true
    }
    const distance = Math.hypot(x - foe.x, z - foe.z)
    const advance = s.stun || s.done ? 0 : Math.min(dt * 2.55, Math.max(0, distance - 1.36))
    const nx = foe.x + ((x - foe.x) * advance) / (distance || 1),
      nz = foe.z + ((z - foe.z) * advance) / (distance || 1)
    if (!blocked(nx, nz)) {
      foe.x = nx
      foe.z = nz
    }
    const before = s.wins + s.hits,
      wasStunned = s.stun
    match.tick(dt, distance, hit, protect)
    if (before !== s.wins + s.hits || (!wasStunned && s.stun)) {
      impact = t
      contact.set((x + foe.x) / 2, ground(x, z) + 1.29, (z + foe.z) / 2)
    }
    const f = (t - impact) * 4
    if (f >= 0 && f < 1) {
      burst.visible = true
      for (let i = 0; i < burst.count; i++) {
        const a = i * 2.4
        shard.position.copy(contact).addScaledVector(shard.up, 0.41 * f - 0.63 * f * f)
        shard.position.x += 0.47 * Math.cos(a) * f
        shard.position.z += 0.47 * Math.sin(a) * f
        shard.position.y += 0.34 * Math.sin(i * 5) * f
        shard.scale.set(0.012, 0.089, 0.012).multiplyScalar(1 - f)
        shard.rotation.set(0.73, a, 0.97)
        shard.updateMatrix()
        burst.setMatrixAt(i, shard.matrix)
      }
      burst.instanceMatrix.needsUpdate = true
    }
    hit = protect = false
    first(
      face(
        foe,
        { x, z },
        {
          ready: !s.done && s.age > 0.76 && s.age < 1.29 ? 1 : 0,
          cut: s.age >= 1.29 && s.age < 1.57 ? 1 : 0,
          guard: s.age < 0.76 && !s.stun ? 1 : 0,
          flinch: s.stun ? 1 : 0,
        },
        advance > 0 ? 0.75 : 0,
      ),
      t,
    )
    second(face(partner, foe, null), t)
    flush()
    score('You ' + s.wins + '   ·   ' + s.phase + '   ·   Rival ' + s.hits)
    return {
      yaw: Math.atan2(foe.x - x, foe.z - z),
      combat: {
        guard: s.guard ? 1 : 0,
        ready: s.cut > 0.28 ? 1 : 0,
        cut: !s.done && s.cut > 0 && s.cut <= 0.28 ? 1 : 0,
      },
    }
  }
  return {
    update,
    key,
    reset,
    get state() {
      return match?.s
    },
    blocked(x, z) {
      return [foe, partner].some((p) => p && Math.hypot(x - p.x, z - p.z) < 0.49)
    },
  }
}
