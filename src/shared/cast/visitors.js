import { lay } from '../combat/bystanders.js'
import { loadCast } from './roster.js'
import { activeAlly } from '../allies.js'

// Keep named models independent from the ordinary crowd. The library is
// lazy and a realm switch can cancel it before it touches the scene. At
// most one new skin is constructed per tick, nearest first. A short buffer
// beyond the visible radius prevents repeated rebuilds at a street corner.
export function visitors(scene, folk, realm, rows, floor = () => 0, load = loadCast) {
  const list = rows.map(([name, x, z, line, y = floor(x, z), design, yaw = 0]) => ({
    name, x, y, z, line, design, yaw, angle: yaw, id: realm + ':cast:' + design,
    message: name + ' · ' + line, elapsed: 0,
  }))
  let closed = false, loading = false, source, near
  function acquire() {
    loading = true
    load(realm).then((value) => {
      if (!closed) source = value
    }).catch((error) => console.warn('Could not prepare ' + realm + ' cast', error))
  }
  function update(t, dt, player, hidden = false) {
    near = undefined
    if (closed || !list.length) return
    let pending, next = 65, range = 3.4
    const hero = activeAlly()
    // Cache the distance for both selection and rendering.
    for (const s of list) {
      const d = hidden || hero === s.design || (hero === 'annie' && s.design === 'annie-leonhart') ? Infinity : Math.hypot(player.x - s.x, player.y - s.y, player.z - s.z)
      s.distance = d
      if (!s.model && !s.failed && d < next) {
        pending = s
        next = d
      } else if (s.model && d > 115 && !hidden) {
        s.model.dispose()
        s.model = null
      }
    }
    if (pending && !loading) acquire()
    if (pending && source) {
      try {
        pending.model = source.create(pending.design)
        scene.add(pending.model.actor)
      } catch (error) {
        pending.failed = true
        console.warn('Could not load ' + pending.name, error)
      }
    }
    for (const s of list) {
      if (!s.model) continue
      const { x, y, z, distance: d, id, model } = s
      const { actor, rig } = model
      const state = d < 54 ? folk.meet(id, x, y, z) : null
      actor.visible = !!state
      if (!state) continue
      const listening = d < 3.4 && folk.speaks(id)
      if (listening && d < range) {
        near = s
        range = d
      }
      s.heed = (s.heed ?? 0) + ((listening ? 1 : 0) - (s.heed ?? 0)) * (1 - Math.exp(-dt * 6))
      const turn = (listening ? Math.atan2(player.x - x, player.z - z) : s.yaw) - s.angle
      s.angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 7))
      actor.position.set(x, y, z)
      actor.scale.setScalar(model.size * (state.scale ?? 1))
      lay(actor, s.angle, state)
      // The contact patch travels with the resident. The map's shadow
      // texture is static and must never capture a transient actor.
      model.distance(d > 23, false)
      s.elapsed += dt
      if (d > 23 && s.elapsed < 1 / 24) continue
      model.animate(s.elapsed, 0)
      s.elapsed = 0
      rig.head.rotation.x += Math.sin(t * 1.61 + x) * 0.032
      rig.head.rotation.y += 0.16 * Math.sin(turn) * s.heed + 0.12 * Math.sin(t * 0.72 + z) * (1 - s.heed)
    }
    return near
  }
  function dispose() {
    if (closed) return
    closed = true
    source = near = null
    for (const s of list) {
      s.model?.dispose()
      s.model = null
    }
  }
  const blocks = (x, z, y) =>
    list.some((s) => s.model?.actor.visible && folk.speaks(s.id) &&
      Math.abs(s.y - y) < 1.7 && Math.hypot(s.x - x, s.z - z) < 0.42)
  return { update, dispose, blocks, get near() { return near } }
}
