import * as T from 'three/webgpu'
import { visitors } from '../../../shared/cast/visitors.js'
import { footing } from '../maps/plan.js'
import { encounters } from './encounters.js'
import { lay } from '../../../shared/combat/bystanders.js'
import { person } from '../../black-clover/character/figure.js'
import { greetings, locals } from './community.js'
import { uniform, variantCount } from './wardrobe.js'

const { sin, cos, atan2, hypot } = Math
const cap = 16
function contacts() {
  const geo = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2)
  const colors = []
  for (let i = 0; i < geo.attributes.position.count; i++)
    colors.push(0.03, 0.02, 0.06, i ? 0 : 0.58)
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  const shadow = new T.InstancedMesh(
    geo,
    new T.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false }),
    cap,
  )
  shadow.frustumCulled = false
  shadow.count = 0
  return shadow
}

export function souls(scene, folk) {
  const guests = visitors(scene, folk, 'bleach', encounters, footing)
  const list = locals.map((s, i) => ({ ...s, phase: i * 2.4, angle: s.yaw }))
  const everyone = new Map(list.map((s) => [s.id, s]))
  // Sew during loading so the first flight into a district never builds a costume.
  const styles = new Map()
  const counts = new Map()
  for (const s of list) {
    const index = counts.get(s.role) ?? 0
    counts.set(s.role, index + 1)
    const variant = index % variantCount(s.role)
    s.height = (s.role === 'student' ? 0.93 : 1) + 0.035 * sin(index * 7.5 + s.z)
    s.style = s.role + variant
    if (!styles.has(s.style))
      styles.set(s.style, {
        near: uniform(s.role, true, variant),
        far: uniform(s.role, false, variant),
      })
  }
  const pool = []
  const shadow = contacts(),
    transform = new T.Matrix4()
  scene.add(shadow)
  let near = null
  // Each role shares both levels of geometry. Keep one rig per visible person,
  // and reassign idle rigs after a crossing instead of retaining whole districts.
  function acquire(s) {
    if (s.rig) return s.rig
    const shape = styles.get(s.style)
    let rig = pool.find((r) => !r.owner)
    if (!rig) {
      const one = person(shape)
      rig = { one, meshes: one.actor.children.filter((m) => m.isSkinnedMesh) }
      scene.add(one.actor)
      pool.push(rig)
    }
    rig.owner = s
    rig.meshes[0].geometry = shape.near
    rig.meshes[1].geometry = shape.far
    s.rig = rig
    return rig
  }
  return {
    at: (id) => everyone.get(id),
    get near() {
      return near
    },
    update(t, dt, player) {
      near = guests.update(t, dt, player) ?? null
      shadow.count = 0
      const nearby = []
      for (const s of list) {
        s.distance = hypot(s.x - player.x, s.z - player.z, s.y - player.y)
        if (s.distance < 125) nearby.push(s)
      }
      nearby.sort((a, b) => a.distance - b.distance)
      if (nearby.length > cap) nearby.length = cap
      for (const rig of pool) {
        rig.one.show(0)
        if (rig.owner && !nearby.includes(rig.owner)) {
          rig.owner.rig = null
          rig.owner = null
        }
      }
      for (const s of nearby) {
        const span = hypot(s.dx, s.dz)
        const u = sin(s.phase)
        const a = s.x + s.dx * u,
          b = s.z + s.dz * u
        const { x, z } = folk.pin(s.id, a, b) ?? { x: a, z: b }
        const state = folk.meet(s.id, x, s.y, z)
        if (!state) continue
        const d = hypot(player.x - x, player.z - z, player.y - s.y)
        const listening = d < 3.5 && folk.speaks(s.id)
        if (listening && (!near || d < near.distance))
          near = { id: s.id, message: greetings[s.role], distance: d }
        const { one } = acquire(s)
        one.show(d < 32 ? 1 : 2)
        const { root, head, eyes } = one.bones
        const moving = span > 0 && !listening && !state.still && !state.fall
        const speed = moving ? cos(s.phase) * 1.45 : 0
        if (moving) s.phase += (dt * 1.45) / span
        const angle = listening
          ? atan2(player.x - x, player.z - z)
          : moving
            ? atan2(s.dx * Math.sign(speed), s.dz * Math.sign(speed))
            : s.yaw
        const turn = angle - s.angle
        s.angle += atan2(sin(turn), cos(turn)) * (1 - Math.exp(-dt * 7))
        one.drive(dt, Math.abs(speed), false)
        root.position.set(x, s.y, z)
        root.scale.setScalar(s.height * (state.scale ?? 1))
        lay(root, s.angle, state)
        head.rotation.x += listening ? 0.09 + 0.045 * sin(t * 3) : 0
        for (const eye of eyes) eye.scale.y = sin(t * 1.7 + s.x) > 0.998 ? 0.08 : 1
        const width = state.fall ? 0.7 : 0.45
        transform
          .makeScale(width, 1, width * 0.77)
          .setPosition(root.position.x, s.y + 0.025, root.position.z)
        shadow.setMatrixAt(shadow.count++, transform)
      }
      shadow.instanceMatrix.needsUpdate = true
    },
    get count() {
      return { residents: list.length, bodies: pool.length, shown: shadow.count }
    },
    dispose() {
      guests.dispose()
      shadow.removeFromParent()
      shadow.dispose()
      shadow.geometry.dispose()
      shadow.material.dispose()
      for (const { one } of pool) one.dispose()
      for (const shape of styles.values()) {
        shape.near.dispose()
        shape.far.dispose()
      }
    },
  }
}
