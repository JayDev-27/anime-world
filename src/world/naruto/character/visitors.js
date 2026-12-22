import { lay } from '../../../shared/combat/bystanders.js'
import { contactShade } from '../../../render/contact.ts'
import * as T from 'three'
import { groundLevel } from '../maps/city.js'

// Short encounters from the altered timeline. Keep the centre of the road,
// door approaches and water entry clear in both directions.
export const meetings = [
  {
    id: 'naruto',
    x: 3.22,
    z: 15.54,
    yaw: -1.8,
    line: 'I ordered two bowls. The cook says I already ate mine this morning. I just got here.',
  },
  {
    id: 'kakashi',
    x: -47.62,
    z: -42.1,
    yaw: 0.47,
    line: 'Follow the road east past the hospital. There are three bridges. Count them again on your way back.',
  },
  {
    id: 'sakura',
    x: 47.73,
    z: -42.5,
    yaw: -0.54,
    line: 'Someone washed up by the middle bridge. He knew my name, but he’d never heard of the Leaf.',
  },
  {
    id: 'sasuke',
    x: 92.81,
    z: 11.9,
    yaw: -0.4,
    line: 'See those ripples? They’re moving against the current. Something crossed here before you.',
  },
  {
    id: 'itachi',
    x: 134.33,
    z: -65.45,
    yaw: 0.85,
    line: 'The shrine is east of here. If the road seems familiar, look again at the shadows.',
  },
]
export function encounters(scene, folk) {
  let elapsed = 0
  const caption = document.getElementById('conversation')
  const pool = meetings.map((a) => ({ ...a, heading: a.yaw }))
  const shadow = new T.CircleGeometry(0.48, 22).rotateX(-Math.PI / 2)
  const ink = contactShade(0x291f23, 0.53)
  const portrait = new T.PerspectiveCamera()
  let near, speaking
  function frame(view) {
    if (!speaking) return view
    const { model, x, z, yaw } = speaking
    const scale = model.size
    const distance = scale * Math.max(1.27, 0.875 / view.aspect)
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    portrait.copy(view, false)
    portrait.position.set(x + dx * distance, 1.6 * scale, z + dz * distance)
    portrait.lookAt(x, 1.48 * scale, z)
    return portrait
  }
  function clear(x, z) {
    return !pool.some((a) => a.present && (a.x - x) ** 2 + (a.z - z) ** 2 < 0.53 ** 2)
  }
  function talk() {
    if (!near) return
    if (speaking === near) api.onBond?.(near.id)
    speaking = speaking === near ? null : near
    caption.hidden = !speaking
    if (speaking) {
      caption.textContent = speaking.line
      caption.dataset.speaker = speaking.model.name
    }
  }
  function update(pos, dt, follow) {
    near = null
    elapsed += dt
    const visible = []
    for (const a of pool) {
      const distance = pos ? Math.hypot(a.x - pos.x, a.z - pos.z) : Infinity
      // Changing heroes while standing on a meeting point must never
      // surround the player with a newly spawned collision circle.
      a.present = a.id !== follow.hero && distance < 30 && distance >= 0.53
      if (!a.present) {
        a.shade?.removeFromParent()
        if (a.id !== follow.hero) a.model?.actor.removeFromParent()
        continue
      }
      // Reuse the portrait rig. Only one actor of each identity exists.
      if (!a.model) {
        a.model = follow.companion(a.id)
        a.shade = new T.Mesh(shadow, ink)
        a.shade.scale.z = 0.64
      }
      const { actor, animate } = a.model
      if (actor.parent !== scene) scene.add(actor)
      if (!a.shade.parent) scene.add(a.shade)
      const at = 'visitor-' + a.id
      a.laid = folk?.meet(at, a.x, groundLevel(a.x, a.z), a.z)
      if (distance < 3.05 && (!folk || folk.speaks(at))) near = a
      visible.push(a.id)
      const face = distance < 5.6 ? Math.atan2(pos.x - a.x, pos.z - a.z) : a.heading
      const turn = face - a.yaw
      a.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 6))
      actor.position.set(a.x, groundLevel(a.x, a.z), a.z)
      lay(actor, a.yaw, a.laid)
      actor.visible = a.shade.visible = a.laid !== null
      actor.scale.setScalar(a.laid?.scale ?? 1)
      a.shade.position.copy(actor.position)
      a.shade.position.y += 0.029
      animate(dt, 0, false)
      if (speaking === a && a.model.face) {
        a.model.face(elapsed, false, 0, {
          open: 0.35 + 0.32 * Math.sin(elapsed * 17),
          smile: 0.56,
          gaze: 0.14 * Math.sin(elapsed * 2),
        })
        a.model.rig.head.rotation.x += 0.074 * Math.sin(elapsed * 3.1)
        a.model.rig.limbs[1].arm.rotation.x -= 0.49 + 0.16 * Math.cos(elapsed * 3)
        a.model.rig.limbs[1].elbow.rotation.x -= 0.71
      }
    }
    if (speaking !== near) {
      speaking = null
      caption.hidden = true
    }
    const ids = visible.join(' ')
    if (caption.dataset.nearby !== ids) caption.dataset.nearby = ids
  }
  const api = {
    update,
    clear,
    talk,
    frame,
    get speaking() {
      return speaking
    },
    get prompt() {
      return near ? 'E  ·  ' + (speaking ? 'Finish talking' : 'Talk to ' + near.model.name) : ''
    },
  }
  return api
}
