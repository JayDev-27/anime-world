import { MathUtils, Vector3 } from 'three'

// The realm solves the arm length, roof clearance and climb angle. During
// a cast, leave that arm in place and try a short sideways slide. Look back
// down the same firing line. The simulation, input yaw and aim stay put.
export function fighterFraming() {
  const base = new Vector3(), side = new Vector3()
  const frame = { widen: 0, tilt: 0, offset: 0 }
  function room(camera, distance, blocked) {
    const p = camera.position
    const margin = Math.max(0.087, camera.near * 1.42)
    // Sweep the near edge of the lens, then check the diagonal back to
    // the body. On stairs or at a railing prefer the realm's original arm.
    for (let i = 0; i < 4; i++) {
      const w = (distance + margin) * (i + 1) / 4
      if (blocked(p.x + w * side.x, p.z + w * side.z)) return false
    }
    for (let i = 1; i <= 6; i++) {
      const t = i / 7
      if (blocked(base.x + (p.x + side.x * distance - base.x) * t,
        base.z + (p.z + side.z * distance - base.z) * t)) return false
    }
    return true
  }
  return (camera, model, dt, strength, steady, blocked) => {
    const tall = model ? MathUtils.smoothstep(model.eye, 1.86, 2.86) : 0
    const shoulders = Math.abs(model?.rig.limbs[0]?.arm.position.x || 0) * (model?.size || 1)
    const broad = Math.max(tall, MathUtils.smoothstep(shoulders, 0.26, 0.53))
    const approach = 1 - Math.exp(-Math.min(0.1, Math.max(0, dt)) * 11)
    const extend = tall * 9
    frame.widen = MathUtils.lerp(frame.widen, extend, approach)
    frame.tilt = MathUtils.lerp(frame.tilt, tall * 0.072, approach)
    if (extend === 0 && frame.widen < 0.001) frame.widen = frame.tilt = 0
    if (!model || !blocked || steady || (!strength && frame.offset < 0.002)) {
      frame.offset = 0
      return frame
    }
    model.actor.getWorldPosition(base)
    const depth = Math.hypot(camera.position.x - base.x, camera.position.z - base.z)
    if (depth < 1.74 || depth > 10) {
      frame.offset = 0
      return frame
    }
    const width = depth * camera.aspect * Math.tan(camera.fov * Math.PI / 360)
    const goal = Math.min(0.87 + 1.59 * broad, width * 0.62) * strength
    side.set(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize()
    // Check the whole intended slide up front. Testing the next few
    // centimeters alone causes a repeating ease-in and snap-back at walls.
    const allowed = room(camera, Math.max(goal, frame.offset), blocked)
    frame.offset = allowed ? MathUtils.lerp(frame.offset, goal, approach) : 0
    if (frame.offset) {
      camera.position.addScaledVector(side, frame.offset)
      camera.rotateY(Math.atan2(frame.offset, depth + 6.3))
    }
    return frame
  }
}
