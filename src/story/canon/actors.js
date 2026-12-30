import * as T from 'three/webgpu'
import { contactShade } from '../../render/contact.ts'
import { original } from '../../shared/original.js'
import { prepareFigure } from '../../shared/figure.js'
import { cast } from '../../world/naruto/character/shinobi.js'
import { wayfarer } from '../../world/naruto/character/wayfarer.js'
import { chapterModel, designs } from '../../world/naruto/character/canon/cast.js'

const { sin, cos, max, min, abs } = Math
const stock = { 'resident-sumi': { id: 'resident-sumi', name: 'Caravan driver', size: 0.95 },
  ...Object.fromEntries(cast.map(hero => [hero.id, hero])) }
const base = (id, slot) => id === 'mc' ? wayfarer(slot) :
  Object.hasOwn(designs, id) ? chapterModel(id) : original(stock[id])

export function company(scene, slot, custom) {
  const group = new T.Group()
  group.name = 'Campaign cast'
  scene.add(group)
  const pool = new Map()
  const shade = contactShade(0x0b0814, 0.54), foot = new T.CircleGeometry(0.47, 24)
  let closed = false
  let sequence = 0
  async function prepare(ids) {
    const stamp = ++sequence
    await Promise.all(ids.filter(id => Object.hasOwn(stock, id)).map(id => prepareFigure(id)))
    if (closed || stamp !== sequence) return
    const keep = new Set(ids)
    // Nearby cuts often share a cast. Retain them briefly, but never keep
    // another village's NPCs, a defeated party or every boss in memory.
    for (const [id, m] of pool) {
      if (keep.has(id) || id === 'mc') continue
      if (m.last + 2 >= stamp && pool.size + ids.filter(k => !pool.has(k)).length <= 13) continue
      m.dispose()
      m.actor.removeFromParent()
      pool.delete(id)
    }
    for (const id of keep) {
      if (!pool.has(id)) {
        const m = custom?.(id) ?? base(id, slot)
        m.actor.name = 'Story · ' + id
        m.actor.visible = false
        m.actor.traverse(node => { node.castShadow = false })
        if (!m.contact) {
          m.contact = new T.Mesh(foot, shade)
          m.contact.rotation.x = -Math.PI / 2
          m.contact.scale.y = 0.81
          m.actor.add(m.contact)
        }
        m.size ??= m.actor.scale.x
        m.eye ??= (id === 'mc' ? (slot === 'female' ? 1.51 : 1.62) : 1.61) * m.size
        m.eyeWorld = new T.Vector3()
        m.id = id
        group.add(m.actor)
        pool.set(id, m)
      }
      pool.get(id).last = stamp
    }
  }
  const reset = () => {
    for (const m of pool.values()) m.actor.visible = false
  }
  function pose(id, dt, x, y, z, turn, options = {}) {
    const m = pool.get(id)
    if (!m) return
    const { actor, rig, expression } = m
    const { age = 0, speed = 0, wind = 0, hit = 0, hurt = 0, far = false, speaking = false,
      gaze = 0, focus = false, lift = 0, scale = 1, injured = false, brace = 0, hand = 0 } = options
    actor.visible = scale > 0.002
    actor.position.set(x, y + lift, z)
    actor.rotation.set(0, turn, 0)
    actor.scale.setScalar(m.size * max(scale, 0.0001))
    if (m.contact) {
      m.contact.visible = lift < 0.15 && scale > 0.65
      m.contact.position.y = (y < -2.1 ? 0.245 : 0.027) / m.size - lift
    }
    m.distance?.(far, false)
    const emphatic = focus || hit > 0.11 || wind > 0.41
    if (m.emphatic !== emphatic || speaking !== m.speaking) {
      expression?.focus(emphatic)
      m.emphatic = emphatic
      m.speaking = speaking
    }
    if (id === 'sakura') actor.userData.grip = min(1, wind * 1.36 + hit * 3)
    m.animate(dt, speed, false)
    if (y < -2.1) for (const uniform of m.damp ?? []) uniform.value.set(-2, 0.72, age * 1.37)
    const { body, head, limbs } = rig
    const nod = speaking ? sin(age * 7.2) * 0.03 + sin(age * 3.3) * 0.026 : sin(age * 2.51 + x) * 0.014
    head.rotation.y += min(0.42, max(-0.42, gaze))
    head.rotation.x += nod - hurt * 0.23
    if (speaking || emphatic) {
      const syllable = speaking ? (age * 1.12 + 0.032 * sin(9.6 * age)) % 0.43 : max(0, (wind - 0.51) * 0.35 + (hit ? 0.47 - hit : 0))
      expression?.articulate?.(syllable, 0.117, 0.155)
    }
    body.rotation.z += min(1, hurt * 3.57) * 0.15
    body.rotation.x += wind * 0.23 - min(0.32, hurt) * 0.94 + hit * 0.6
    if (injured) {
      body.rotation.x += 0.28
      body.rotation.z -= 0.14
      head.rotation.x += 0.19
    }
    for (const { s, arm, elbow } of limbs) {
      if (injured && s > 0) {
        arm.rotation.z -= 0.36
        elbow.rotation.x -= 1.09
        elbow.rotation.z -= 0.79
      }
      if (speaking && s < 0 && !injured && !designs[id]?.seated) {
        const gesture = (1 - cos(min(1, age / 2.1) * Math.PI * 2)) * 0.5
        elbow.rotation.x -= 0.71 * gesture
        arm.rotation.x -= 0.2 * gesture
        arm.rotation.z += s * 0.09 * gesture
      }
      const push = s < 0 ? hand : 0
      if (wind || hit || brace || push) {
        arm.rotation.x -= wind * (s < 0 ? 1.66 : 0.94) + hit * (s < 0 ? 3.8 : 1.55) + 0.72 * brace + push * 1.26
        arm.rotation.z += s * (0.45 * wind + 0.16 * brace - push * 0.128)
        elbow.rotation.x -= 0.86 * wind + 0.86 * brace + push * 0.24
        elbow.rotation.z -= s * brace * 0.59
      }
    }
    return m
  }
  function face(id) {
    const m = pool.get(id)
    if (!m?.actor.visible) return null
    const pt = m.eyeWorld
    if (m.eyeOffset) m.rig.head.localToWorld(pt.copy(m.eyeOffset))
    else {
      pt.copy(m.actor.position)
      pt.y += m.eye * (m.actor.scale.y / m.size)
      pt.x += 0.081 * sin(m.actor.rotation.y)
      pt.z += 0.081 * cos(m.actor.rotation.y)
    }
    return pt
  }
  function obstruction(from, to, skip) {
    const dx = from.x - to.x, dz = from.z - to.z
    const len = dx * dx + dz * dz
    let cost = 0
    for (const [id, m] of pool) {
      if (id === skip || !m.actor.visible) continue
      const p = m.actor.position
      const a = ((p.x - to.x) * dx + (p.z - to.z) * dz) / max(0.001, len)
      if (a < 0.09 || a > 1.29 || abs(p.y + m.eye - (to.y + (from.y - to.y) * a)) > 1.31) continue
      const miss = Math.hypot(p.x - to.x - dx * a, p.z - to.z - dz * a)
      cost += max(0, 0.72 * m.size - miss)
    }
    return cost
  }
  function dispose() {
    closed = true
    group.removeFromParent()
    for (const m of pool.values()) m.dispose()
    pool.clear()
    shade.dispose()
    foot.dispose()
  }
  return { group, reset, prepare, face, pose, get: id => pool.get(id), obstruction, dispose }
}
