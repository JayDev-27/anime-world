import { settle } from '../../black-clover/character/townsfolk.js'
import { shapeOf } from '../../black-clover/character/cast.js'
import { person } from '../../black-clover/character/figure.js'
import { barracks, blocked, districts, footing } from '../maps/plan.js'

// Everyone who lives in the Soul Society. Their bodies are generic people from
// the shared cast; no named character from the series appears here.
const { cos, sin, hypot, atan2, PI } = Math
const speakers = []
const spot = (who, x, z, yaw) => speakers.push({ id: 'soul' + speakers.length, who, x, z, yaw })
// Guards on the inside of each of the four gates.
for (const [x, z] of [
  [0, -400],
  [400, 0],
  [0, 400],
  [-400, 0],
])
  spot('guard', x, z, 0)
// One soldier in each barracks, facing its gate.
for (const b of barracks) spot('soldier', b.x - 14 * cos(b.a), b.z - 14 * sin(b.a), b.a + PI / 2)
// Two scholars in Central 46 and a noblewoman on the dry stone path beside the Kuchiki pond.
spot('scholar', -134, -152, PI / 2)
spot('scholar', -110, -120, -PI / 2)
spot('noblewoman', 139, 108, atan2(15, 6))
// Rukongai: a household in the yard of every fourth district.
const kinds = ['farmwife', 'elder', 'fisher', 'merchant']
districts.forEach((d, i) => {
  if (i % 4 === 0) spot(kinds[(i / 4) % kinds.length], d.x + 6, d.z + 6, d.a)
})

/** The people of the city: they can be hit, fall and come back, like everyone else. */
export function souls(scene, folk) {
  const list = speakers
    .filter((s) => !blocked(s.x, s.z, 0.5))
    .map((s) => ({ ...s, y: footing(s.x, s.z) }))
  const everyone = new Map(list.map((s) => [s.id, s]))
  const bodies = new Map()
  let budget = 0
  function body(p, now) {
    let held = bodies.get(p.id)
    if (!held) {
      if (budget < 1) return null
      budget -= 1
      const one = person(shapeOf(p.who), { height: 1 })
      scene.add(one.actor)
      held = { one, used: now }
      bodies.set(p.id, held)
    }
    held.used = now
    return held.one
  }
  return {
    at: (id) => everyone.get(id),
    get near() {
      return null
    },
    /** Draw the people near the traveler, and put down the ones out of sight. */
    update(t, dt, player) {
      budget = 1
      const near = list
        .map((s) => [hypot(s.x - player.x, s.z - player.z), s])
        .filter(([d]) => d < 120)
        .sort((a, b) => a[0] - b[0])
        .slice(0, 16)
      for (const [, s] of near) {
        const state = folk.meet(s.id, s.x, s.y, s.z)
        if (!state) continue
        const one = body(s, t)
        if (!one) continue
        one.show?.(1)
        const hurt = state.fall > 0 || state.still
        one.drive(dt, hurt ? 0 : 0.3, false)
        // The group stays at the origin and the root bone carries the place:
        // a moved group would be counted twice by the skinning and vanish.
        settle(one.actor, { x: 0, y: 0, z: 0, yaw: 0 }, state)
        one.bones.root.position.set(s.x, s.y, s.z)
        one.bones.root.rotation.set(0, s.yaw, 0)
      }
      for (const [, held] of bodies) held.one.actor.visible = t - held.used < 2
    },
    get count() {
      return {
        residents: list.length,
        bodies: bodies.size,
        shown: [...bodies.values()].filter((h) => h.one.actor.visible).length,
      }
    },
  }
}
