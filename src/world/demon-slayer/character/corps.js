import * as T from 'three/webgpu'
import { dress } from '../../../shared/figure.js'
import { makeProp } from '../../../shared/combat/props.js'
import { styles } from '../../../shared/combat/katana.js'
import { joint } from '../../naruto/character/sculpt.js'
import { skeleton } from '../../naruto/character/shinobi.js'
import { corps, corpsFit } from './corps-cast.js'
import { gear } from './gear.js'

export { corps, guests } from './corps-cast.js'

// The fighters who live in the valley. They wear the same Morphora bodies as in
// the party, on the same joints. Here they breathe, talk and take a guard.
const V = (...a) => new T.Vector3(...a)
const angles = (x, y, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
// Sternum height above the hips. A guard is held in front of it.
const sternum = 0.28
const prayer = angles(-2.75, 0)
const names = Object.keys(corps)

// Where the hands rest: metres to the side, above the hips and to the front,
// then where the elbow points.
const relaxed = [0.27, -0.075, 0.05, 0.35, -1, -0.7]
const stances = {
  tanjiro: [0.26, -0.08, 0.08, 0.42, -1, -0.45],
  zenitsu: [0.24, -0.047, 0.145, 0.23, -1, -0.45],
  flame: [0.29, -0.058, 0.063, 0.63, -1, -0.4],
  mist: [0.245, -0.084, 0.042, 0.11, -1, -0.6],
  serpent: [0.242, -0.044, 0.11, 0.25, -1, -0.55],
  wind: [0.297, -0.04, 0.11, 0.8, -1, -0.6],
  inosuke: [0.2, 0.09, 0.07, 1, -0.4, -0.5],
  sound: [0.2, 0.09, 0.07, 1, -0.4, -0.5],
  // Hands together in prayer.
  stone: [0.035, 0.31, 0.27, 0.8, -1, 0],
  // Hands folded in front.
  butterfly: [0.045, 0.05, 0.2, 0.8, -1, -0.2],
  nezuko: [0.05, 0.03, 0.21, 0.8, -1, -0.2],
  love: [0.05, 0.24, 0.24, 0.8, -1, -0.1],
}

/**
 * Bend one limb so that its end reaches `offset` from the upper joint. Both
 * bones hang along -y at rest. Returns how the lower bone ends up turned.
 */
function solve(upper, lower, a, b, offset, bend) {
  const d = T.MathUtils.clamp(offset.length(), Math.abs(a - b) + 0.0001, a + b - 0.0001)
  const axis = offset.clone().normalize()
  const along = (d * d + a * a - b * b) / (2 * d)
  const elbow = bend
    .addScaledVector(axis, -axis.dot(bend))
    .normalize()
    .multiplyScalar(Math.sqrt(Math.max(0, a * a - along * along)))
    .addScaledVector(axis, along)
  upper.quaternion.setFromUnitVectors(lower.position.clone().normalize(), elbow.clone().normalize())
  const fore = new T.Quaternion().setFromUnitVectors(
    V(0, -1, 0),
    axis.multiplyScalar(d).sub(elbow).normalize(),
  )
  lower.quaternion.copy(upper.quaternion).invert().multiply(fore)
  return fore
}

/** The weapon in the hands. Fists still leave a short trail. */
function armed(rig, id) {
  const grip = joint(rig.body, 0, sternum, 0, 'Weapon')
  const name = styles[id]
    ? 'katana-' + id
    : { inosuke: 'jagged-blade', sound: 'cleaver', stone: 'war-axe' }[id]
  if (name) grip.add(makeProp(name))
  return { grip, size: name ? 1 : 0.4 }
}

export function makeCorps(root, id) {
  const [name, height] = corps[id]
  const { ankle, standing } = corpsFit(id)
  root.name = name
  const rig = skeleton({ id, size: height / 1.72 })
  const { hip, body, head, limbs } = rig
  root.add(rig.actor)
  const { grip, size } = armed(rig, id)
  const phase = names.indexOf(id) * 0.419
  const stance = stances[id] ?? relaxed
  const twin = id === 'inosuke' || id === 'sound'
  let second = null
  if (twin) {
    second = joint(body, 0, sternum, 0, 'Second weapon')
    second.add(makeProp(id === 'sound' ? 'cleaver' : 'jagged-blade'))
  }
  let figure = null,
    worn = null,
    hands = null,
    reach = 0.262

  // Keep the mask and back weapons in silhouette. Hide smaller ornaments
  // with the full-detail body rather than drawing every stud across the valley.
  const ornaments = []
  function wear(model, scale) {
    worn = gear(id, rig, false)
    for (const joint of [hip, head, body.getObjectByName('Body gear'), ...limbs.map((l) => l.arm)]) {
      if (id === 'inosuke' && joint === head) continue
      for (const mesh of joint.children) if (mesh.name === 'garment') ornaments.push(mesh)
    }
    hands = Object.fromEntries(
      [1, -1].map((s) => [s, model.getObjectByName((s > 0 ? 'Left' : 'Right') + 'Hand')]),
    )
    let own = scale
    for (let node = hands[1].parent; node && node !== model; node = node.parent) own *= node.scale.x
    reach = hands[1].position.length() * own
  }

  function pose(t, d, a, speech = 0, clock = t, storm = 0, action = null) {
    const { ready = 0, guard = 0, cut = 0, side = 1, flinch = 0, step = 0 } = action ?? {}
    const active = !!action
    const breath = Math.sin(t * 2.6 + phase)
    // Heights count from the hips. A fitted body has its chest joint above them.
    const rise = body.position.y
    const crouch = active ? 0.047 + 0.041 * cut + 0.022 * flinch : 0.006 + 0.002 * breath
    hip.position.set(0, standing - crouch, active ? 0.068 * cut - 0.032 * flinch : 0)
    const turn = active
      ? side * (0.39 * ready - 0.56 * cut - 0.23 * guard)
      : 0.038 * Math.sin(t + phase)
    body.quaternion
      .copy(angles(0.027 + 0.117 * cut - 0.16 * flinch, 0.39 * turn))
      .multiply(angles(0.047 * cut - 0.028 * ready, 0.61 * turn, 0.077 * side * (ready - cut)))
    head.rotation.set(
      0.021 * breath + speech * (0.044 + 0.036 * Math.sin(4 * clock)) - 0.055 * flinch,
      -0.79 * turn + (active ? 0 : 0.127 * Math.sin(0.71 * t + phase) * (1 - speech)),
      0.023 * Math.sin(t * 0.92 + phase),
    )
    rig.wind = { time: t, pace: 0.12 + 1.4 * storm + cut }
    const hold = V(
      side * (0.05 * ready - 0.041 * cut + 0.058 * guard),
      sternum - rise - 0.036 + 0.265 * ready + 0.077 * guard - 0.021 * flinch,
      0.353 + 0.088 * cut - 0.044 * flinch,
    )
    const aim = angles(
      -0.75 - 1.12 * ready + 0.88 * cut,
      side * (0.29 * cut - 0.16 * ready - 0.96 * guard),
      side * 0.07 * guard,
    )
    for (const [weapon, s] of second
      ? [
          [grip, -1],
          [second, 1],
        ]
      : [[grip, 0]]) {
      weapon.position.copy(hold)
      weapon.position.x += s * 0.13
      weapon.quaternion.copy(aim)
      if (s) weapon.quaternion.multiply(angles(0, s * 0.3))
      weapon.visible = active
      weapon.scale.setScalar(size)
    }
    rig.actor.userData.grip = active ? 1 : 0
    if (worn) {
      // Whatever is in the hand is not on the hip or on the back.
      const hung = worn.getObjectByName('hilt') ?? worn
      hung.visible = !active
    }
    for (const { s, thigh, shin, foot, arm, elbow } of limbs) {
      const stride = active
        ? s * (0.134 + 0.036 * cut) + s * 0.064 * step * Math.sin(t * 10)
        : s * 0.033
      const lift = active ? 0.038 * step * Math.max(0, s * Math.cos(t * 10)) : 0
      const sole = solve(
        thigh,
        shin,
        -shin.position.y,
        -foot.position.y,
        V(s * (active ? 0.07 : 0.018), ankle + lift - hip.position.y, stride - hip.position.z),
        V(s * 0.18, 0, 1),
      )
      foot.quaternion
        .copy(sole)
        .invert()
        .multiply(angles(0, s * 0.14))
      const gesture = s > 0 ? speech * (0.5 + 0.5 * Math.sin(clock * 2.71 + phase)) : 0
      const tool = second && s > 0 ? second : grip
      const palm = active
        ? tool.quaternion.clone().multiply(angles(-0.16 * cut, 0, -s * 0.31))
        : null
      // The fist closes 7 cm below the wrist. The left hand takes the pommel.
      const wrist = active
        ? V(0, 0, s < 0 || second ? -0.05 : -0.17)
            .applyQuaternion(tool.quaternion)
            .add(tool.position)
            .sub(V(-s * 0.02, -0.075, 0).applyQuaternion(palm))
        : V(s * stance[0], stance[1] - rise + 0.004 * breath, stance[2] + 0.012 * breath).lerp(
            V(s * 0.27, 0.12 - rise, 0.29),
            0.85 * gesture,
          )
      const fore = solve(
        arm,
        elbow,
        elbow.position.length(),
        reach,
        wrist.sub(arm.position),
        active ? V(s * 0.78, -1, -0.46) : V(s * stance[3], stance[4], stance[5]),
      )
      if (!hands) continue
      if (palm) hands[s].quaternion.copy(fore).invert().multiply(palm)
      else if (id === 'stone') hands[s].quaternion.copy(fore).invert().multiply(prayer)
      else hands[s].quaternion.identity()
    }
    root.updateMatrixWorld()
    return grip
  }
  pose(0)
  return {
    pose,
    body: {
      distance(away, shadow) {
        figure?.distance(away, shadow)
        for (const mesh of ornaments) mesh.visible = !away
      },
    },
    get dressed() {
      return !!hands
    },
    /** Ask for the body. The files are large, so only people nearby get one. */
    dress() {
      figure ??= dress(id, rig, wear, true)
    },
    place: () => root.updateMatrixWorld(),
  }
}
