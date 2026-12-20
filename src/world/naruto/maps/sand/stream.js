import { Group } from 'three'
import { kit } from './kit.js'
import { furnish } from './quarters.js'
import { annexes } from './route.js'

// The building envelope remains visible. Furniture is built on the approach
// side only and unloaded beyond a wider radius to avoid doorway churn.
export function roomStream(scene, damage) {
  const stage = new Group()
  const builder = kit(stage, 840, undefined, 32)
  const live = new Map()
  function load(a) {
    builder.origin(a.x, 0, a.z, (-a.entry * Math.PI) / 2)
    furnish(builder, a)
    builder.finish()
    const group = new Group()
    group.name = a.venue.id
    for (const mesh of [...stage.children]) {
      mesh.castShadow = false
      group.add(mesh)
    }
    scene.add(group)
    live.set(a.id, group)
  }
  function release(id, group) {
    group.removeFromParent()
    // Instance buffers belong to the room. Geometry and material stay in the kit.
    for (const mesh of group.children) mesh.dispose()
    live.delete(id)
  }
  function update({ x, y, z }) {
    for (const a of annexes) {
      const dx = x - a.x,
        dz = z - a.z,
        d2 = dx * dx + dz * dz
      const group = live.get(a.id)
      if (damage?.broken.has(a.id)) {
        if (group) release(a.id, group)
        continue
      }
      if (group) {
        if (d2 > 35 ** 2 || y > 16) release(a.id, group)
        else group.visible = y < 6 && (d2 < 49 || -a.entry * dx > 0)
      } else if (y < 6 && (d2 < 49 || (-a.entry * dx > 0 && d2 < 22 ** 2)))
        load(a)
    }
  }
  function clear() {
    for (const [id, group] of live) release(id, group)
  }
  return { update, clear }
}
