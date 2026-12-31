import { plain } from '../../../entry/touch.js'
import { clickAttack } from '../../../entry/click.js'
import { glyphs, skill } from '../../../entry/skills.js'
import {impact as hitSurface} from '../../../render/reactions.ts'
import * as T from 'three'
import { corps } from './corps.js'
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
    side: 1,
    rebound: 0,
    hurt: 0,
    phase: 'Measure',
    done: false,
  }
  function tick(dt, range, attack = false, parry = false) {
    if (s.done) {
      s.cut = Math.max(0, s.cut - dt)
      s.stun = Math.max(0, s.stun - dt)
      s.hurt = Math.max(0, s.hurt - dt)
      return
    }
    for (const k of ['guard', 'lock', 'stun', 'cut', 'rebound', 'hurt'])
      s[k] = Math.max(0, s[k] - dt)
    s.age += dt
    if (s.age >= 2.4) {
      s.age -= 2.4
      s.side *= -1
    }
    if (!s.lock && !s.hurt) {
      if (parry) {
        s.guard = 0.42
        s.lock = 0.54
      } else if (attack) {
        s.cutSide = -s.side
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
        s.hurt = 0.32
        s.phase = 'Hit'
        s.cut = 0
      }
    }
    if (s.cut > 0 && s.cut <= 0.23 && s.cut + dt > 0.23 && range <= 1.66) {
      if (s.stun || s.age > 1.56) {
        s.wins++
        s.side *= -1
        s.stun = 0.4
        s.age = 0
      } else {
        s.rebound = 0.22
        s.cut = 0
      }
    }
    if (s.hurt) s.phase = 'Hit'
    else if (s.rebound) s.phase = 'Blocked'
    else if (s.stun) s.phase = s.stun > 0.4 ? 'Counter now' : 'Recover'
    if (s.wins === 3 || s.hits === 3) {
      s.done = true
      s.phase = s.wins === 3 ? 'Victory' : 'Round lost'
    }
  }
  return { s, tick }
}
// Connect the actual animated practice blade at successive instants. A jump,
// pause or missed frame must never draw a ribbon across the courtyard.
export function bladeTrail(group, color) {
  const geometry = new T.BufferGeometry()
  const vertices = new T.BufferAttribute(new Float32Array(18 * 3), 3).setUsage(T.DynamicDrawUsage)
  const shades = [],
    indices = []
  for (let i = 0; i < 9; i++) {
    const a = i * 2
    shades.push(1, 1, 1, 0, 1, 1, 1, (1 - i / 8) * 0.67)
    if (i) indices.push(a - 2, a - 1, a, a, a - 1, a + 1)
  }
  geometry.setAttribute('position', vertices)
  geometry.setAttribute('color', new T.Float32BufferAttribute(shades, 4))
  geometry.setIndex(indices)
  const mesh = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      color,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: T.AdditiveBlending,
    }),
  )
  mesh.frustumCulled = false
  mesh.visible = false
  group.add(mesh)
  const point = new T.Vector3()
  let previous = -1,
    samples = 0
  return (matrix, t, cut) => {
    if (!matrix || t - previous > 0.09 || t <= previous) samples = 0
    mesh.visible = false
    if (!matrix) return
    const dt = t - previous
    previous = t
    vertices.array.copyWithin(6, 0, 48)
    for (let i = 0; i < 2; i++) {
      point.set(0, 0, i ? 1.03 : 0.34).applyMatrix4(matrix)
      vertices.setXYZ(i, point.x, point.y, point.z)
    }
    samples = Math.min(samples + 1, 9)
    if (cut < 0.04 || samples < 2) return
    const count = Math.min(samples - 1, Math.max(1, Math.round(0.105 / dt)))
    geometry.setDrawRange(0, count * 6)
    mesh.material.opacity = cut
    mesh.visible = true
    vertices.needsUpdate = true
  }
}
export function sparring(scene, ui, artisans) {
  const group = new T.Group()
  scene.add(group)
  const playerTrail = bladeTrail(group, 0x87ddff)
  const rivalTrail = bladeTrail(group, 0xffbb71)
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
  const students = new T.Group()
  group.add(students)
  const team = company(students),
    first = team.recruit(0x365977, 2),
    second = team.recruit(0x963e37, 3),
    flush = team.seal()
  const start = ui.querySelector('#spar'),
    hud = ui.querySelector('#bout'),
    score = (prompt) => {
      if (hud.textContent !== prompt) hud.textContent = prompt
    }
  const attack = skill('Click', 'Cut', glyphs.sword, '#8fd8ff', ui.querySelector('#strike')),
    guard = skill('K', 'Guard', glyphs.shield, '#ffd98a', ui.querySelector('#guard'))
  let near,
    match,
    hit = false,
    protect = false,
    foe,
    partner
  let challenger
  const reset = () => {
    artisans.fight(null)
    challenger = null
    playerTrail(null)
    rivalTrail(null)
    impact = -1
    match = null
    hit = protect = false
    hud.hidden = guard.hidden = attack.hidden = true
    start.textContent = plain('B · Spar')
  }
  reset()
  start.onclick = () => {
    if (match) {
      reset()
      return
    }
    if (!near) return
    challenger = near.id
    const mark = artisans.speaker(challenger)
    foe = { x: mark.x, z: mark.z }
    partner = null
    match = bout()
    match.s.opponent = challenger
    hud.hidden = guard.hidden = attack.hidden = false
    start.textContent = plain('B · Leave')
  }
  attack.onclick = () => {
    hit = true
  }
  guard.onclick = () => {
    protect = true
  }
  clickAttack(document.querySelector('body > canvas'), () => {
    if (match) hit = true
  }, { always: true })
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
    if (e.code === 'KeyK') protect = true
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
    const anchor = court && point(court, 0, 11)
    const closest = enabled && artisans.nearest(x, z)
    const selected = Object.hasOwn(corps, closest)
      ? closest
      : court && Math.hypot(x - anchor.x, z - anchor.z) < 5.1
        ? court.id
        : null
    if (match && (!enabled || Math.hypot(x - foe.x, z - foe.z) > 5.6)) reset()
    near = match ? { id: challenger } : selected ? { id: selected } : null
    start.hidden = !near
    burst.visible = false
    group.visible = !!(court || match)
    students.visible = !!court && !match
    if (!court && !match) {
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
    if (!match) {
      partner = point(court, -3.18, 12.4)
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
      wasStunned = s.stun,
      wasBlocked = s.rebound
    match.tick(dt, Math.hypot(x - foe.x, z - foe.z), hit, protect)
    if (before !== s.wins + s.hits || (!wasStunned && s.stun) || (!wasBlocked && s.rebound)) {
      impact = t
      contact.set((x + foe.x) / 2, ground(x, z) + 1.29, (z + foe.z) / 2)
      hitSurface(scene,contact,'metal')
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
    const swing = (v, a, b, c, d) =>
      T.MathUtils.smoothstep(v, a, b) * (1 - T.MathUtils.smoothstep(v, c, d))
    const cut = s.done || s.stun ? 0 : swing(s.age, 1.22, 1.34, 1.42, 1.65)
    const guarding = s.rebound
      ? 1
      : (1 - T.MathUtils.smoothstep(s.age, 0.59, 0.87)) * (s.stun ? 0 : 1)
    artisans.fight({
      id: challenger,
      position: new T.Vector3(foe.x, ground(foe.x, foe.z) + 0.012, foe.z),
      yaw: Math.atan2(x - foe.x, z - foe.z),
      trail: rivalTrail,
      combat: {
        ready: s.done || s.stun ? 0 : swing(s.age, 0.73, 1.06, 1.21, 1.34),
        cut,
        side: s.side,
        guard: guarding,
        step: advance > 0 ? 1 : 0,
        flinch: Math.min(1, s.stun * 4),
      },
    })
    score(
      'You ' +
        s.wins +
        '   ·   ' +
        s.phase +
        '   ·   ' +
        corps[challenger][0].split(' ')[0] +
        ' ' +
        s.hits,
    )
    return {
      yaw: Math.atan2(foe.x - x, foe.z - z),
      combat: {
        guard: s.guard ? 1 : 0,
        flinch: Math.min(1, s.hurt * 5 + s.rebound * 3),
        side: s.cutSide,
        ready: swing(0.42 - s.cut, 0, 0.075, 0.105, 0.2),
        cut: swing(0.42 - s.cut, 0.092, 0.196, 0.24, 0.42),
      },
    }
  }
  return {
    update,
    key,
    reset,
    playerTrail,
    get state() {
      return match?.s
    },
    blocked(x, z) {
      return [foe, partner].some((p) => p && Math.hypot(x - p.x, z - p.z) < 0.49)
    },
  }
}
