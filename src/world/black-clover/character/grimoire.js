import * as T from 'three/webgpu'
import { Kit } from '../maps/kit.js'
import { places } from '../maps/plan.js'
import { damp } from './ease.js'

const key = 'aw:grimoire'
const covers = { male: 0x23304f, female: 0x6b2434 }
/** A thick book with a clover on its cover, open pages up. */
function book(tone) {
  const k = new Kit()
  for (const s of [-1, 1]) {
    k.box('cloth', tone, s * 0.115, 0, 0, 0.225, 0.02, 0.31, { rz: s * 0.2 })
    for (let i = 0; i < 5; i++)
      k.box(
        'cloth',
        i % 2 ? 0xf1e7cd : 0xe2d3ae,
        s * 0.108,
        0.02 + i * 0.011,
        0,
        0.2 - i * 0.012,
        0.01,
        0.285,
        { rz: s * (0.2 - i * 0.02) },
      )
    for (const v of [-0.14, 0.14])
      k.box('metal', 0xd6a943, s * 0.21, 0.038, v, 0.04, 0.03, 0.04, { rz: s * 0.2 })
  }
  k.box('cloth', tone, 0, -0.012, 0, 0.05, 0.03, 0.31)
  return k.build()
}
/** The tower gives one grimoire to each traveler. It follows from then on. */
export function grimoire(scene, material, glow, slot) {
  const mesh = new T.Mesh(book(covers[slot]), material)
  mesh.castShadow = true
  mesh.name = 'Grimoire'
  const light = new T.Mesh(new T.IcosahedronGeometry(0.42, 4), glow)
  const tint = new Float32Array(light.geometry.attributes.position.count * 3)
  for (let i = 0; i < tint.length; i += 3) tint.set([0.75, 0.52, 0.16], i)
  light.geometry.setAttribute('color', new T.BufferAttribute(tint, 3))
  mesh.add(light)
  scene.add(mesh)
  let owned = false,
    fall = 0
  try {
    owned = sessionStorage.getItem(key + ':' + slot) === '1'
  } catch {
    /* Session only */
  }
  mesh.visible = owned
  const goal = new T.Vector3()
  return {
    get owned() {
      return owned
    },
    offered: (x, z) => !owned && Math.hypot(x - places.tower.x, z - places.tower.z) < 3.4,
    receive({ x, y, z }) {
      owned = mesh.visible = true
      fall = 1
      mesh.position.set(x, y + 9, z + 0.4)
      try {
        sessionStorage.setItem(key + ':' + slot, '1')
      } catch {
        /* Session only */
      }
    },
    update(dt, t, body, hidden) {
      mesh.visible = owned && !hidden
      if (!mesh.visible) return
      const side = body.yaw + 2.2
      goal.set(
        body.x + Math.sin(side) * 0.62,
        body.y + 1.18 + 0.05 * Math.sin(t * 1.9),
        body.z + Math.cos(side) * 0.62,
      )
      fall = Math.max(0, fall - dt / 2.6)
      const rate = fall ? 1.7 : 7
      const p = mesh.position
      if (p.distanceTo(goal) > 14 && !fall) p.copy(goal)
      p.set(damp(p.x, goal.x, rate, dt), damp(p.y, goal.y, rate, dt), damp(p.z, goal.z, rate, dt))
      mesh.rotation.set(0.42, body.yaw + 0.3 + fall * 9, 0.06 * Math.sin(t * 1.3), 'YXZ')
      light.scale.setScalar(0.8 + 2.4 * fall)
    },
  }
}
