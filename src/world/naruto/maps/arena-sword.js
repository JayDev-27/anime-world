import * as T from 'three'
import { katana, sheathPose } from '../../../shared/combat/katana.js'
import { kitFor } from '../../../shared/combat/kits.js'
import { lengthOf, strike } from '../../../shared/combat/poses.js'
import { bones } from '../../../shared/combat/stage.js'

const ease = T.MathUtils.smoothstep
// A short ribbon swept between the actual edge positions, in arena space.
function edgeTrail(root, tint) {
  const count = 7
  const mesh = new T.BufferGeometry()
  const position = new T.BufferAttribute(new Float32Array(count * 6), 3)
  const colors = new Float32Array(count * 6), triangles = []
  for (let i = 0; i < count; i++) {
    const brightness = (1 - i / (count - 1)) ** 2
    colors.fill(brightness * 0.18, i * 6, i * 6 + 3)
    colors.fill(brightness, i * 6 + 3, i * 6 + 6)
    const j = i * 2
    if (i) triangles.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  mesh.setAttribute('position', position.setUsage(T.DynamicDrawUsage))
  mesh.setAttribute('color', new T.BufferAttribute(colors, 3))
  mesh.setIndex(triangles)
  const ribbon = new T.Mesh(mesh, new T.MeshBasicMaterial({
    side: T.DoubleSide, vertexColors: true, color: tint, transparent: true,
    depthWrite: false, blending: T.AdditiveBlending,
  }))
  ribbon.visible = ribbon.frustumCulled = false
  root.add(ribbon)
  const point = new T.Vector3()
  let last
  return (sword, cut, flashes) => {
    ribbon.visible = !!cut && !cut.art && cut.age > 0.045 && cut.age < 0.32
    if (!ribbon.visible) { last = null; return }
    ribbon.material.opacity = (flashes ? 0.94 : 0.42) * (1 - ease(cut.age, 0.19, 0.32))
    position.array.copyWithin(6, 0, position.array.length - 6)
    for (let i = 0; i < 2; i++) {
      point.set(0, i ? 0.05 : 0.005, i ? 0.72 : 0.16).applyMatrix4(sword.matrix)
      point.toArray(position.array, i * 3)
    }
    // Never draw from a stale tip on the first frame of another sweep.
    if (cut !== last) for (let i = 1; i < count; i++) position.array.copyWithin(i * 6, 0, 6)
    position.needsUpdate = true
    last = cut
  }
}

export function arenaSword(root, player, slot) {
  const rig = bones(player.rig)
  const hand = rig.limbs.find(l => l.s < 0).fore
  const kit = kitFor(slot)[0]
  const blade = katana(slot)
  blade.name = 'Drawn traveler katana'
  root.add(blade)
  const trail = edgeTrail(root, kit.color)
  const hip = new T.Matrix4(), local = new T.Matrix4()
  const origin = new T.Vector3(), scale = new T.Vector3(), tilt = new T.Quaternion()
  const grip = new T.Quaternion().setFromEuler(new T.Euler(0.86, 0, 0))
  const stow = player.actor.getObjectByName('hilt')
  let guard = 0
  return (s, dt, flashes) => {
    blade.visible = !!s
    if (stow) stow.visible = !s
    if (!s) { trail(blade); return }
    const dodge = Math.sin(Math.PI * s.dodge / 0.71)
    const hurt = Math.sin(Math.PI * s.knockback / 0.29)
    const cut = s.strike
    guard += (Number(s.block > 0 && !cut) - guard) * (1 - Math.exp(-dt * 19))
    const actor = player.actor
    const strafe = T.MathUtils.clamp((s.vx * Math.cos(actor.rotation.y) - s.vz * Math.sin(actor.rotation.y)) / 5, -1, 1)
    rig.chest.rotation.z -= strafe * (0.16 + dodge * 0.38)
    rig.chest.rotation.x += 0.1 + dodge * 0.39 - hurt * 0.38
    rig.hips.position.y -= dodge * 0.15 + guard * 0.053
    rig.hips.rotation.y += strafe * 0.36
    rig.chest.rotation.y -= strafe * 0.31
    const channel = cut?.art ? Math.sin(Math.PI * cut.age / cut.duration) : 0
    for (const l of rig.limbs) {
      const armed = l.s < 0
      const reach = armed ? 0 : channel
      l.arm.rotation.x = l.arm.rotation.x * 0.24 - (armed ? 0.48 : 0.24) - 0.68 * guard - 1.39 * reach
      l.arm.rotation.z += l.s * ((armed ? 0.19 : 0.1) + dodge * 0.35)
      l.arm.rotation.y += l.s * (0.16 + 0.58 * guard)
      l.fore.rotation.x = (armed ? -0.52 : -0.66) - guard * 0.63 + reach * 0.52
    }
    if (cut && !cut.art) {
      const move = kit.move[(s.combo - 1) % kit.move.length]
      const release = (cut.age - cut.contact) / (cut.duration - cut.contact)
      const age = cut.age < cut.contact ? cut.age : kit.wind + release * (lengthOf(move) - kit.wind)
      const pose = strike(rig, move, age)
      actor.rotation.y += Math.PI * 2 * pose.spin
      actor.position.y += pose.lift
    }
    actor.updateWorldMatrix(true, true)
    local.copy(root.matrixWorld).invert()
    // The sword follows the existing forearm, without changing the traveler's rig.
    blade.position.set(0, -0.355, 0.028).applyMatrix4(hand.matrixWorld).applyMatrix4(local)
    hand.getWorldQuaternion(blade.quaternion).multiply(grip)
    const out = ease(s.clock, 0, 0.23)
    if (out < 1) {
      sheathPose(rig.hips, hip).premultiply(local).decompose(origin, tilt, scale)
      blade.position.lerpVectors(origin, blade.position, out)
      blade.quaternion.slerpQuaternions(tilt, blade.quaternion, out)
    }
    blade.updateMatrix()
    trail(blade, cut, flashes)
  }
}
