import * as T from 'three'

export const ease = (v) => T.MathUtils.smootherstep(v, 0, 1)
const lateral = new T.Vector3(),
  front = new T.Vector3(),
  basis = new T.Matrix4()
const axis = new T.Vector3(),
  target = new T.Vector3()
// Solve against a pole in the rig's own space. Limit reach before
// computing the cosine, so a long goal never elongates a forearm.
export function limb(a, b, mid, upper, lower, length, poleX, poleY, poleZ) {
  const distance = Math.min(2 * length - 0.001, a.distanceTo(b))
  axis.subVectors(b, a).normalize()
  b.copy(a).addScaledVector(axis, distance)
  mid.set(poleX, poleY, poleZ)
  mid.addScaledVector(axis, -mid.dot(axis)).normalize()
  mid
    .multiplyScalar(Math.sqrt(length * length - (distance * distance) / 4))
    .add(a)
    .addScaledVector(axis, distance / 2)
  segment(upper, a, mid, length)
  segment(lower, mid, b, length)
}
function segment(part, a, b, length) {
  part.position.lerpVectors(a, b, 0.5)
  part.scale.y = length
  // Fixed forward reference prevents the limb rolling through 180
  // degrees when the knee passes directly below its hip.
  axis.subVectors(b, a).normalize()
  lateral.set(axis.y, -axis.x, 0)
  if (lateral.lengthSq() < 0.00001) lateral.set(1, 0, 0)
  lateral.normalize()
  front.crossVectors(lateral, axis)
  part.quaternion.setFromRotationMatrix(basis.makeBasis(lateral, axis, front))
}
export function movement({ titan, torso, head, hair, arms, legs, eyes, fingers }) {
  return (time, rise, swing, t = 0) => {
    const breath = Math.sin(time * 1.84) * (1 - swing)
    const load = ease(t / 0.44) - ease((t - 0.48) / 0.42)
    const follow = ease((t - 1.04) / 0.27) - ease((t - 1.34) / 0.88)
    const settle = Math.sin(Math.PI * rise)
    const step = ease((rise - 0.15) / 0.64)
    const twist = -0.14 - 0.36 * load + 0.73 * swing + 0.23 * follow
    const crouch = 0.18 * load + 0.54 * swing + 0.18 * follow + 0.37 * settle
    titan.visible = rise > 0
    // Walk forward from behind the collapsing storefront instead of
    // translating the skeleton vertically through the street.
    titan.position.set(-1 + 0.19 * settle, 0, 7.4 - 2.38 * (1 - rise))
    torso.position.set(
      0.08 * breath - 0.43 * load + 0.45 * swing,
      4.36 - crouch + 0.033 * breath,
      0.09 + 0.79 * swing - 0.24 * load,
    )
    torso.rotation.set(
      0.129 + 0.025 * breath - 0.15 * load + 0.704 * swing + 0.08 * follow,
      twist,
      0.12 * load - 0.145 * swing,
      'YXZ',
    )
    head.rotation.set(
      0.281 + 0.16 * load - 0.48 * swing - 0.12 * settle,
      0.19 - twist * 0.7 + 0.065 * Math.sin(time * 0.94),
      0.044 * breath + 0.15 * swing,
      'YXZ',
    )
    const blink = ease(((time % 4.23) - 3.88) / 0.085) - ease(((time % 4.23) - 3.97) / 0.12)
    eyes.scale.y = (1 - 0.93 * blink) * (1 - 0.21 * load)
    hair.rotation.set(
      -0.09 * settle - 0.27 * swing + 0.36 * follow + 0.02 * Math.sin(time * 3),
      -0.09 * load + 0.12 * swing - 0.16 * follow,
      0.05 * Math.cos(time * 2.8),
    )
    for (const [i, { base, tip }] of fingers.entries()) {
      const curl = 0.09 + 0.07 * i + 0.28 * load + 0.68 * swing - 0.17 * follow
      base.rotation.set(curl, 0, (i - 1.5) * 0.091 * (1 - swing))
      tip.rotation.x = 0.22 + curl * 0.99
    }
    for (const { s, ankle, knee, thigh, shin } of legs) {
      const front = s > 0
      const lift = front ? step : ease((rise - 0.51) / 0.49)
      const stride = front ? 2.62 : 1.46
      // Subtract the root motion in local space to plant each foot.
      ankle.position.set(
        s * 0.91,
        0.215 + 0.46 * Math.sin(Math.PI * lift),
        (front ? 1.06 : -0.82) - stride * (1 - lift) + 2.38 * (1 - rise),
      )
      ankle.rotation.set(0.27 * Math.sin(2 * Math.PI * lift), s * 0.22, 0)
      target
        .set(s * 0.555, 0, 0)
        .applyQuaternion(torso.quaternion)
        .add(torso.position)
      limb(target, ankle.position, knee.position, thigh, shin, 2.25, s * 0.31, 0, 1)
    }
    for (const { s, upper, lower, hand, elbow } of arms) {
      target
        .set(s * 1.39, 2.303, 0.025)
        .applyQuaternion(torso.quaternion)
        .add(torso.position)
      const wrist = hand.position
      if (s < 0) {
        const arc = Math.sin(Math.PI * swing)
        const guard = ease((rise - 0.23) / 0.77)
        wrist.set(
          -2.11 - 0.71 * load + 2.62 * swing + 1.17 * follow - 1.17 * arc,
          3.35 +
            4.36 * guard +
            0.12 * breath +
            0.34 * load -
            5.51 * swing -
            0.34 * follow +
            0.6 * arc,
          1.17 + 0.89 * guard - 1.06 * load + 2.19 * swing + 0.53 * arc,
        )
        hand.rotation.set(-0.21 + 0.47 * swing, 0.25 - 0.61 * swing, 0.65 - 0.91 * swing, 'YXZ')
      } else {
        wrist.set(
          2.06 + 0.56 * swing - 0.38 * load,
          3.09 + 0.14 * breath + 1.77 * load + 0.66 * swing,
          1.43 + 1.17 * load - 0.76 * swing,
        )
        hand.rotation.set(-0.26 + 0.28 * load, 0.36 + swing * 0.28, 0.19 - 0.4 * swing)
      }
      limb(target, wrist, elbow.position, upper, lower, 2.12, s, -0.28, -1.19)
    }
  }
}
