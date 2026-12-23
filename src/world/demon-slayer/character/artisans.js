import { lay } from '../../../shared/combat/bystanders.js'
import { dress, prepareFigure } from '../../../shared/figure.js'
import * as nodes from './material-nodes.js'
import { makeCorps, guests } from './corps.js'
import { courts, point } from './practice.js'
import * as T from 'three/webgpu'
import alex from './alex-fit.json' with { type: 'json' }
import { walkers, smithId } from './conversation.js'
import { buildings, ground } from '../maps/route.js'

const ebony = 0x211921,
  leather = 0x67362a,
  linen = 0xffe8c3,
  copper = 0xc89349
const blue = 0x1c2a41,
  lacquer = 0xb13327,
  iron = 0x393b44
const dyes = [0x394662, 0x9d4931, 0x325651, 0x573c56, 0x7c603a]
const pi = Math.PI

function joint(parent, x, y, z, rx = 0, ry = 0, rz = 0) {
  const obj = new T.Object3D()
  obj.position.set(x, y, z)
  obj.rotation.set(rx, ry, rz)
  parent.add(obj)
  return obj
}

/** Which way somebody faces. `rotation.y` alone reads as zero after a half turn. */
export function heading(root) {
  const ahead = root.getWorldDirection(new T.Vector3())
  return Math.atan2(ahead.x, ahead.z)
}

const clamp = T.MathUtils.clamp
const ease = (v) => v * v * (3 - 2 * v)

// Flatten the temples and taper the chin. A pronounced upper cheek follows
// the painted stripe, with a shallow saddle between brow and nose.
function carving() {
  const shape = new T.SphereGeometry(0.5, 24, 16)
  const pos = shape.attributes.position
  for (let n = 0; n < pos.count; n++) {
    const x = pos.getX(n),
      y = pos.getY(n),
      z = pos.getZ(n)
    const ridge = Math.exp(-55 * x * x - 16 * y * y)
    const cheek = Math.exp(-100 * (y + 0.08) ** 2 - 65 * (Math.abs(x) - 0.29) ** 2)
    pos.setXYZ(n, x * (1 + 0.5 * Math.min(0, y)), y, z * (1 + 0.123 * ridge + 0.067 * cheek))
  }
  shape.computeVertexNormals()
  return shape
}

// k=0 is heel contact. For the first 54% of a stride the boot travels
// backwards relative to the hips at exactly the forward speed of the walker.
function step({ leg, knee, foot, s }, phase, stride, height, legs) {
  const k = (phase + (s > 0 ? 0.5 : 0)) % 1
  const swing = clamp((k - 0.54) / 0.46, 0, 1)
  const forward = stride * (0.27 - k + ease(swing))
  const lift = 0.115 * Math.sin(pi * swing) ** 2
  const { thigh, shin, ankle, sink } = legs
  const down = height - sink - ankle - lift
  const bend = Math.acos(
    clamp(
      (down * down + forward * forward - thigh * thigh - shin * shin) / (2 * thigh * shin),
      -1,
      1,
    ),
  )
  leg.position.y = height
  leg.rotation.x =
    -Math.atan2(forward, down) - Math.atan2(shin * Math.sin(bend), thigh + shin * Math.cos(bend))
  knee.rotation.x = bend
  foot.rotation.x = -leg.rotation.x - bend + 0.17 * Math.sin(2 * pi * swing)
}

// Keep a stable passing side as the traveler walks across the path.
export function walkingRoute(i, t, player, avoid = 0) {
  const radius = 2.15,
    end = 37
  const half = 2 * end + pi * radius
  const distance = t * 1.29 + 0.72 * Math.sin(t * 0.135 + i)
  const dist = (distance + (i * half) / 3) % (2 * half)
  const side = dist >= half ? -1 : 1
  const u = dist % half
  const angle = Math.max(0, u - 2 * end) / radius
  const yaw = (side > 0 ? 0 : pi) - angle
  const nx = Math.cos(yaw),
    nz = -Math.sin(yaw)
  let x = side * radius * Math.cos(angle),
    z = side * (Math.min(u, 2 * end) - end + radius * Math.sin(angle))
  let attention = 0
  if (player) {
    const dx = player.x - x,
      dz = player.z - z
    const across = dx * nx + dz * nz,
      forward = -dx * nz + dz * nx
    const range = Math.hypot(dx, dz)
    if (Math.abs(across) < 1.55 && Math.abs(forward) < 2.9) {
      avoid = avoid || (across > 0 ? -1 : 1)
      const offset =
        avoid *
        1.03 *
        ease(clamp((2.9 - Math.abs(forward)) / 2.2, 0, 1)) *
        ease(clamp((1.55 - Math.abs(across)) / 0.78, 0, 1))
      x += nx * offset
      z += nz * offset
    } else avoid = 0
    attention =
      clamp(Math.atan2(across, forward), -0.85, 0.85) *
      ease(clamp((4.9 - range) / 2.3, 0, 1)) *
      ease(clamp((forward + 0.2) / 1.3, 0, 1))
  } else avoid = 0
  return { x, z, yaw, distance, attention, avoid }
}

// Where a tool sits on a Morphora body. The joint keeps its place in the simple
// figure, and takes the place of the bone once a body has arrived.
const spots = {
  // A carved mask, hung from the sash so the face is free.
  mask: ['Hips', [0.115, 0.02, 0.125], [0.12, 0.5, -0.16], 0.5],
  hammer: ['RightHand', [0, -0.06, 0.02]],
}
const stance = 0.8985
const grown = { thigh: alex.lengths.thigh, shin: alex.lengths.shin, ankle: 0.072, sink: 0 }

// Animate small joint trees first, then submit a single instanced batch per shape.
function outfit(root, i, smith, part, uniform, figure) {
  const coat = uniform ?? dyes[i % dyes.length],
    scarf = dyes[(i + 2) % dyes.length]
  // Canonical V1 has no mid-torso rings. Tailor the garment between
  // measured hip, waist and collar sections, leaving space for the sleeves.
  const fit = alex.fits[smith ? 2 : [0, 3, 1, 0, 1, 3][i % 6]]
  const [hip, belt, waist, collar] = fit.profile
  const shoulder = alex.lengths.shoulder + 0.02 + 0.03 * fit.weights[2]
  const pelvis = joint(root, 0, stance, 0)
  const frame = joint(pelvis, 0, -stance, 0)
  const chest = joint(frame, 0, 0.88, 0)
  const pack = joint(chest, 0, 0, 0)
  const legsOf = { ...grown }
  const tool = (...args) => (part(...args).keep = true)
  part(chest, 'coat', coat, 0, 0.275, 0, 2 * shoulder + 0.032, 0.51, 2 * waist[2] + 0.095)
  part(chest, 'tube', blue, 0, 0.005, 0, 2 * hip[1] + 0.12, 0.25, 2 * hip[2] + 0.1)
  part(chest, 'tube', leather, 0, 0.112, 0, 2 * belt[1] + 0.13, 0.142, 0.34)
  part(chest, 'tube', copper, 0, 0.108, 0, 2 * belt[1] + 0.137, 0.024, 0.345)
  part(chest, 'box', leather, 0.05, 0.08, -0.185, 0.137, 0.12, 0.085, 0.15, 0.17, 0.26)
  part(chest, 'tube', leather, 0, 0.552, 0, 2 * collar[1] + 0.01, 0.156, 2 * collar[2] + 0.035)
  if (smith) part(chest, 'box', leather, 0, 0.084, 0.18, 0.34, 0.472, 0.041, -0.118)
  part(chest, 'tube', scarf, 0, 0.522, 0, 0.256, 0.072, 0.243)
  part(chest, 'tube', linen, 0, 0.552, 0, 0.241, 0.011, 0.242)
  if (uniform) {
    // Woven edging and a different knot pattern for each instructor.
    for (const side of [-1, 1]) {
      part(
        chest,
        'box',
        scarf,
        side * 0.133,
        0.31,
        -0.125,
        0.035,
        0.37,
        0.02,
        0,
        side * 0.44,
        side * 0.14,
      )
      part(
        chest,
        'box',
        linen,
        side * 0.13,
        0.31,
        -0.136,
        0.008,
        0.36,
        0.01,
        0,
        side * 0.44,
        side * 0.14,
      )
    }
    for (let j = 0; j < 3 + (i % 4); j++) {
      const a = (j * 2 * pi) / (3 + (i % 4))
      part(
        chest,
        'box',
        copper,
        0.046 * Math.sin(a),
        0.32 + 0.046 * Math.cos(a),
        -0.166,
        0.02,
        0.055,
        0.012,
        0,
        0,
        -a,
      )
    }
    part(chest, 'oval', linen, 0, 0.32, -0.165, 0.038, 0.038, 0.017)
  }
  const head = joint(chest, 0, 0.717, 0.022)
  head.scale.set(0.915, 0.925, 0.915)
  const mask = joint(head, 0, 0, 0)
  const glaze = i % 3 === 1 ? 0xe9ad76 : linen
  part(head, 'oval', scarf, 0, 0.033, -0.036, 0.337, 0.38, 0.325)
  tool(mask, 'mask', glaze, 0, 0, 0.069, 0.289, 0.341, 0.221)
  part(head, 'tube', scarf, 0, 0.142, -0.011, 0.344, 0.07, 0.326)
  part(head, 'tube', linen, 0, 0.112, -0.011, 0.346, 0.015, 0.327)
  part(head, 'oval', scarf, 0, 0.06, -0.211, 0.097, 0.093, 0.104)
  tool(mask, 'box', lacquer, 0, 0.083, 0.173, 0.034, 0.034, 0.013, 0, 0, 0.785)
  tool(mask, 'oval', 0xc9885c, 0, -0.021, 0.181, 0.047, 0.077, 0.057)
  tool(mask, 'oval', ebony, 0, -0.077, 0.166, 0.078, 0.025, 0.025)
  tool(mask, 'oval', lacquer, 0, -0.094, 0.158, 0.044, 0.014, 0.021)
  // Oversized eye rims and painted lower lids give each carving a different expression.
  const ink = [lacquer, blue, leather][i % 3]
  const tails = []
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.307
    tool(
      mask,
      'tube',
      ink,
      0.173 * Math.sin(a),
      0.148,
      -0.011 + 0.165 * Math.cos(a),
      0.016,
      0.008,
      0.016,
      pi / 2,
      a,
    )
  }
  for (const side of [-1, 1]) {
    tool(
      mask,
      'oval',
      ink,
      side * 0.064,
      0.015,
      0.157,
      0.103,
      0.064,
      0.036,
      0,
      side * 0.395,
      side * ((i % 3) - 1) * 0.29,
    )
    tool(
      mask,
      'oval',
      linen,
      side * 0.061,
      0.018,
      0.166,
      0.093,
      0.049,
      0.034,
      0,
      side * 0.375,
      side * ((i % 3) - 1) * 0.28,
    )
    tool(mask, 'oval', ebony, side * 0.061, 0.017, 0.173, 0.047, 0.035, 0.032, 0, side * 0.392)
    tool(mask, 'oval', copper, side * 0.059, 0.02, 0.185, 0.018, 0.023, 0.012, 0, side * 0.371)
    tool(mask, 'box', linen, side * 0.058, 0.028, 0.192, 0.009, 0.009, 0.007)
    tool(
      mask,
      'box',
      ink,
      side * 0.057,
      0.063,
      0.175,
      0.079,
      0.015,
      0.011,
      0,
      side * 0.357,
      side * ((i % 3) - 1) * 0.332,
    )
    tool(
      mask,
      'oval',
      ink,
      side * 0.085,
      -0.049,
      0.151,
      0.055,
      0.02,
      0.018,
      0,
      side * 0.54,
      side * 0.55,
    )
    tool(mask, 'oval', 0xc8925e, side * 0.018, -0.035, 0.196, 0.038, 0.021, 0.024)
    tool(mask, 'oval', leather, side * 0.018, -0.04, 0.206, 0.015, 0.008, 0.008)
    // Rolled hem, cord fasteners and working apron
    part(
      chest,
      'box',
      scarf,
      -side * 0.037,
      0.407,
      0.131 + side * 0.009,
      0.066,
      0.264,
      0.024,
      0,
      0,
      side * 0.61,
    )
    part(
      chest,
      'box',
      copper,
      side * 0.152,
      0.148,
      0.122,
      0.023,
      0.022,
      0.038,
      0,
      side * 0.3,
      0.785,
    )
    if (smith) {
      part(
        chest,
        'box',
        leather,
        side * 0.119,
        0.375,
        0.16,
        0.036,
        0.279,
        0.027,
        0,
        0,
        side * 0.087,
      )
      part(chest, 'box', copper, side * 0.123, 0.303, 0.179, 0.022, 0.022, 0.014)
      part(chest, 'box', 0x875638, side * 0.149, 0.085, 0.204, 0.01, 0.45, 0.011, -0.118)
    }
  }
  if (smith) {
    part(chest, 'box', 0x834c35, 0, 0.048, 0.202, 0.211, 0.112, 0.024, -0.118)
    part(chest, 'box', copper, 0, 0.091, 0.22, 0.182, 0.008, 0.01, -0.118)
  }
  const legs = [],
    arms = []
  const grip = new T.Object3D()
  for (const s of [-1, 1]) {
    part(
      chest,
      'box',
      linen,
      -s * 0.022,
      0.399,
      0.145 + s * 0.009,
      0.036,
      0.256,
      0.022,
      0,
      0,
      s * 0.61,
    )
    const tail = joint(head, s * 0.031, 0.06, -0.221, 0.42, 0, s * 0.33)
    tails.push(tail)
    part(tail, 'box', scarf, 0, -0.116, 0, 0.061, 0.235, 0.024)
    part(tail, 'box', linen, 0, -0.213, 0, 0.062, 0.012, 0.026)
    for (let j = 0; j < 2; j++)
      tool(
        mask,
        'box',
        lacquer,
        s * 0.087,
        -0.02 - 0.024 * j,
        0.151 - 0.004 * j,
        0.045,
        0.011,
        0.014,
        0,
        s * 0.51,
        s * 0.43,
      )
    const leg = joint(frame, s * 0.109, 0.8985, 0, 0, 0, smith ? s * 0.137 : 0)
    part(leg, 'coat', blue, 0, -0.194, 0, 0.239, 0.421, 0.26)
    const knee = joint(leg, 0, -alex.lengths.thigh, 0)
    part(knee, 'coat', 0x403637, 0, -0.184, 0, 0.147, 0.389, 0.145)
    for (let j = 0; j < 5; j++)
      part(
        knee,
        'tube',
        j % 2 ? 0xdbbc93 : linen,
        0,
        -0.108 - j * 0.052,
        0,
        0.148 - j * 0.008,
        0.053,
        0.16 - j * 0.01,
        0.093,
      )
    const foot = joint(knee, 0, -alex.lengths.shin, 0)
    part(foot, 'oval', ebony, 0, 0.007, 0.052, 0.147, 0.121, 0.27)
    part(foot, 'box', leather, 0, -0.05, 0.049, 0.146, 0.044, 0.277)
    part(foot, 'box', linen, 0, 0.038, 0.077, 0.145, 0.037, 0.052, 0.118, 0, 0.05)
    part(leg, 'tube', blue, 0, -0.342, 0.008, 0.207, 0.103, 0.232, 0.116)
    part(leg, 'tube', scarf, 0, -0.399, 0, 0.178, 0.039, 0.193, -0.049)
    part(foot, 'box', 0xb78552, 0, -0.033, 0.05, 0.149, 0.019, 0.279)
    for (const side of [-1, 1])
      part(
        foot,
        'box',
        leather,
        0.034 * side,
        0.04,
        0.102,
        0.018,
        0.026,
        0.132,
        0.128,
        -side * 0.46,
      )
    legs.push({ leg, knee, foot, s })
    const arm = joint(chest, s * shoulder, 0.42, 0, 0, 0, s * 0.158)
    part(arm, 'oval', coat, 0, 0, 0, 0.196, 0.214, 0.232)
    part(arm, 'tube', coat, 0, -alex.lengths.arm / 2, 0, 0.205, alex.lengths.arm, 0.233)
    part(arm, 'tube', scarf, 0, -0.239, 0, 0.221, 0.063, 0.237)
    if (uniform) {
      for (let row = 0; row < 2; row++) {
        part(arm, 'tube', row ? copper : linen, 0, -0.176 - 0.024 * row, 0, 0.212, 0.009, 0.241)
      }
      for (let k = 0; k < 2 + (i % 3); k++) {
        part(arm, 'box', linen, s * 0.103, -0.065 - k * 0.028, 0, 0.014, 0.018, 0.018, 0.785)
      }
    }
    const elbow = joint(arm, 0, -alex.lengths.arm, 0)
    part(elbow, 'coat', leather, 0, -0.104, 0, 0.132, 0.263, 0.145)
    part(elbow, 'tube', linen, 0, -0.19, 0, 0.113, 0.055, 0.128)
    const hand = joint(elbow, 0, -alex.lengths.forearm, 0)
    part(hand, 'oval', smith ? 0x402323 : 0xc9835c, 0, 0, 0, 0.115, 0.167, 0.121)
    part(arm, 'tube', linen, 0, -0.23, 0, 0.223, 0.012, 0.24)
    part(elbow, 'tube', ebony, 0, -0.153, 0, 0.129, 0.038, 0.147)
    for (let n = 0; n < 4; n++)
      part(
        hand,
        'box',
        smith ? 0x593222 : 0xc9835c,
        -s * 0.039,
        -0.048 + n * 0.03,
        0.025,
        0.043,
        0.027,
        0.077,
        0,
        s * 0.22,
      )
    part(
      hand,
      'oval',
      smith ? 0x644132 : 0xc88361,
      -s * 0.035,
      0.026,
      0.043,
      0.046,
      0.083,
      0.054,
      -0.49,
    )
    arms.push({ arm, elbow, hand, s })
  }
  const embers = []
  if (smith) {
    for (let j = 0; j < 9; j++) {
      const spark = joint(root, -0.23, 0.905, 0.82)
      tool(spark, 'box', j % 2 ? 0xffeb9f : 0xff9031, 0, 0, 0, 0.011, 0.013, 0.072)
      embers.push(spark)
    }
    const hammer = grip
    tool(hammer, 'tube', 0x965431, 0, -0.11, 0, 0.047, 0.474, 0.046)
    tool(hammer, 'box', iron, 0, -0.313, 0, 0.119, 0.129, 0.225)
    tool(hammer, 'box', 0x877671, 0, -0.313, -0.107, 0.125, 0.134, 0.029)
  } else if (i % 2) {
    tool(pack, 'box', leather, 0, 0.293, -0.28, 0.358, 0.472, 0.243)
    for (let n = 0; n < 5; n++) {
      tool(
        pack,
        'tube',
        n % 2 ? 0x976338 : 0xb17848,
        -0.14 + n * 0.069,
        0.515 + (n % 3) * 0.05,
        -0.28,
        0.068,
        0.421,
        0.074,
        0.042,
        0,
        (2 - n) * 0.079,
      )
    }
    for (const s of [-1, 1]) {
      tool(pack, 'box', ebony, s * 0.115, 0.293, -0.28, 0.035, 0.489, 0.255)
      tool(pack, 'box', leather, s * 0.141, 0.361, 0.121, 0.041, 0.34, 0.048)
    }
  }
  // Anchor the oiled-paper canopy at the posed palm. The other arm
  // remains free for speech gestures, with the pole tilted over the head.
  const canopy = joint(root, 0, 0, 0)
  if (!smith) {
    tool(canopy, 'tube', leather, 0, 0.51, 0, 0.026, 1.38, 0.026)
    tool(canopy, 'shade', i % 2 ? lacquer : blue, 0, 1.035, 0, 1.61, 0.31, 1.61)
    tool(canopy, 'tube', copper, 0, 1.2, 0, 0.084, 0.077, 0.084)
    for (let k = 0; k < 24; k++) {
      const rib = joint(canopy, 0, 1.18, 0, 0, (k * pi) / 12, 0)
      tool(rib, 'box', leather, 0, -0.153, 0.402, 0.014, 0.013, 0.865, 0.36)
      tool(rib, 'box', linen, 0, -0.3, 0.801, 0.21, 0.019, 0.016)
    }
  }
  const rig = {
    hip: pelvis,
    body: chest,
    head,
    limbs: legs.map(({ leg, knee, foot, s }) => {
      const { arm, elbow } = arms.find((a) => a.s === s)
      return { s, thigh: leg, shin: knee, foot, arm, elbow }
    }),
  }
  arms[0].hand.add(grip)
  const seat = {
    quaternion: pelvis.quaternion,
    position: new T.Vector3(),
    userData: { rest: stance },
  }
  let holders = null,
    palm = null
  // The body reads the joints above. The tools then follow its bones.
  function wear(model, scale) {
    const spot = new T.Vector3()
    // It may arrive in the middle of a stride. Measure it at rest.
    const joints = [
      pelvis,
      chest,
      head,
      ...rig.limbs.flatMap((l) => Object.values(l).filter((j) => j.isObject3D)),
    ]
    const posed = joints.map((j) => j.quaternion.clone())
    for (const j of joints) j.quaternion.identity()
    seat.position.set(0, stance, 0)
    root.updateMatrixWorld(true)
    const base = root.getWorldPosition(spot).y,
      size = root.scale.y
    const at = (name) => (model.getObjectByName(name).getWorldPosition(spot).y - base) / size
    const [thigh, shin, ankle] = ['LeftUpperLeg', 'LeftLowerLeg', 'LeftFoot'].map(at)
    Object.assign(legsOf, { thigh: thigh - shin, shin: shin - ankle, ankle, sink: stance - thigh })
    const hold = (node, name, offset, turn = [0, 0, 0], small = 1) => ({
      node,
      bone: model.getObjectByName(name),
      offset: new T.Matrix4().compose(
        spot.set(...offset).divideScalar(scale),
        new T.Quaternion().setFromEuler(new T.Euler(...turn)),
        new T.Vector3().setScalar(small / scale),
      ),
    })
    holders = [hold(pack, 'Chest', [0, 0.88 - at('Chest'), 0.02]), hold(mask, ...spots.mask)]
    joints.forEach((j, i) => j.quaternion.copy(posed[i]))
    palm = model.getObjectByName('RightHand')
    if (smith) {
      holders.push(hold(grip, ...spots.hammer))
      root.userData.grip = 1
    }
  }
  const body = figure ? dress(figure, { ...rig, actor: root, hip: seat }, wear) : null
  const animate = (t, distance = 0, attention = 0, speech = 0, clock = t, storm = 0) => {
    const stride = 1.093 + i * 0.006
    const phase = (distance / (stride * root.scale.y) + i * 0.278) % 1
    const beat = phase * 2 * pi
    const swing = Math.cos(beat - 0.12)
    const cycle = (t * (0.585 + i * 0.037) + i * 0.275) % 1
    const lift =
      cycle < 0.16
        ? 0.074 * Math.sin((cycle / 0.16) * pi) ** 2
        : cycle < 0.735
          ? ease((cycle - 0.16) / 0.575)
          : 1 - ((cycle - 0.735) / 0.265) ** 2
    const height = 0.82 + 0.048 * Math.sin(beat) ** 2
    chest.rotation.x = smith ? 0.228 - 0.148 * lift : 0.05 + 0.016 * Math.sin(2 * beat)
    chest.rotation.y = smith ? 0.16 + 0.08 * lift : -0.11 * swing
    chest.rotation.z = smith ? 0.022 * lift : 0.035 * Math.sin(beat)
    chest.position.y = smith ? 0.88 : height - 0.008
    chest.position.x = smith ? 0 : 0.022 * Math.sin(beat)
    head.rotation.x = smith
      ? 0.32 - 0.159 * lift
      : 0.025 * Math.sin(beat * 2) + 0.012 * Math.cos(2 * t)
    head.rotation.y = smith ? 0.065 * Math.sin(t * 2.2) : attention + 0.166 * Math.sin(0.72 * t + i)
    for (let j = 0; j < tails.length; j++)
      tails[j].rotation.x = 0.43 + 0.118 * Math.sin((smith ? t * 6 : beat) + j)
    for (const { leg, knee, foot, s } of legs) {
      if (!smith) step({ leg, knee, foot, s }, phase, stride, height, legsOf)
    }
    const breath = Math.sin(clock * 2 + i)
    const nod = Math.sin(clock * 4.2 + i) * (0.55 + 0.45 * Math.cos(clock * 1.3))
    if (speech > 0) {
      const blend = (a, b) => a + (b - a) * speech
      chest.rotation.x = blend(chest.rotation.x, 0.047 + 0.016 * breath)
      chest.rotation.y = blend(chest.rotation.y, 0.038 * nod)
      chest.rotation.z = blend(chest.rotation.z, 0.017 * breath)
      chest.position.y = blend(chest.position.y, 0.878 + 0.004 * breath)
      chest.position.x *= 1 - speech
      head.rotation.x = blend(head.rotation.x, (smith ? 0.15 : 0.035) + 0.084 * nod)
      head.rotation.y = blend(head.rotation.y, 0.064 * breath)
      for (const tail of tails) tail.rotation.x = blend(tail.rotation.x, 0.42 + 0.077 * breath)
      for (const { leg, knee, foot } of legs) {
        leg.position.y = blend(leg.position.y, 0.8924)
        leg.rotation.x = blend(leg.rotation.x, -0.122)
        knee.rotation.x = blend(knee.rotation.x, 0.244)
        foot.rotation.x = blend(foot.rotation.x, -0.122)
      }
    } else if (smith) {
      for (const { leg, knee, foot } of legs) {
        leg.position.y = 0.8985
        leg.rotation.x = knee.rotation.x = foot.rotation.x = 0
      }
    }
    for (let n = 0; n < embers.length; n++) {
      const spark = embers[n],
        a = n * 2.4 + i
      const dt = cycle / (0.585 + i * 0.037)
      const size = Math.max(0.001, 1 - dt * 3.9)
      spark.position.set(
        -0.23 + dt * 1.7 * Math.sin(a),
        0.905 + dt * (1.64 + 0.42 * Math.cos(a * 2) - 5 * dt),
        0.82 + dt * 1.31 * Math.cos(a),
      )
      spark.rotation.set(dt * 7 - 1, a, 0)
      spark.scale.setScalar(size * (1 - speech))
    }
    const open = ease(clamp((storm - 0.12) / 0.48, 0, 1))
    for (const { arm, elbow, hand, s } of arms) {
      hand.rotation.x = 0
      if (smith) {
        arm.rotation.x = s < 0 ? -0.91 - 1.24 * lift : -0.425
        elbow.rotation.x = s < 0 ? -0.549 - 0.81 * lift : -0.85
        hand.rotation.x = -0.38 + 0.91 * lift
      } else {
        arm.rotation.x = -s * 0.319 * swing + 0.131
        elbow.rotation.x = -0.42 - 0.096 * s * Math.cos(beat)
      }
      if (speech > 0) {
        // Lower the hammer and leave the opposite hand free to gesture.
        const gesture = s > 0 ? 0.5 + 0.5 * nod : 0
        arm.rotation.x += (-0.11 - 0.35 * gesture - arm.rotation.x) * speech
        elbow.rotation.x += (-0.19 - 1.18 * gesture - elbow.rotation.x) * speech
        hand.rotation.x += (0.2 * gesture - hand.rotation.x) * speech
      }
      if (!smith && s < 0) {
        arm.rotation.x += (-0.24 - arm.rotation.x) * open
        elbow.rotation.x += (-1.63 - elbow.rotation.x) * open
        canopy.scale.setScalar(Math.max(0.00001, open))
        ;(palm ?? hand).getWorldPosition(canopy.position)
        root.worldToLocal(canopy.position)
        canopy.rotation.set(-0.28 + 0.027 * breath, 0, -0.205)
      }
    }
  }
  return {
    animate,
    rig,
    body,
    get dressed() {
      return !!holders
    },
    /** World positions of the joints, and of the tools the body carries. */
    place() {
      seat.position.set(chest.position.x, legs[0].leg.position.y, 0)
      if (palm && smith) palm.quaternion.copy(arms[0].hand.quaternion)
      root.updateMatrixWorld()
      for (const { node, bone, offset } of holders ?? []) {
        node.matrixWorld.multiplyMatrices(bone.matrixWorld, offset)
        for (const child of node.children)
          child.matrixWorld.multiplyMatrices(node.matrixWorld, child.matrix)
      }
    },
  }
}

// Two villagers share a name with somebody in another realm, but not a body.
const bodyOf = (id) => ({ ren: 'lanternist', suzu: 'apprentice' })[id] ?? id
// The simple figures stand in for anybody whose body has not arrived yet.
export const dressing = () =>
  Promise.all([...walkers, 'gen', 'jin', 'uta', 'suzu'].map((id) => prepareFigure(bodyOf(id))))

export function buildArtisans(scene, camera, folk) {
  const shapes = {
    shade: new T.CylinderGeometry(0.021, 0.5, 1, 24),
    mask: carving(),
    box: new T.BoxGeometry(),
    oval: new T.SphereGeometry(0.5, 12, 8),
    coat: new T.CylinderGeometry(0.5, 0.356, 1, 10),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  }
  const groups = { shade: [], mask: [], box: [], oval: [], coat: [], tube: [] }
  function part(parent, shape, color, x, y, z, w, h, d, rx, ry, rz) {
    const obj = joint(parent, x, y, z, rx, ry, rz)
    obj.scale.set(w, h, d)
    obj.updateMatrix()
    obj.matrixAutoUpdate = false
    const piece = { obj, color: new T.Color(color), actor: actors.length }
    groups[shape].push(piece)
    return piece
  }
  const actors = []
  let fight = null
  function register(root, id, animate, routeIndex, figure) {
    const fixedYaw = heading(root)
    const home = root.position.clone()
    const size = root.scale.clone()
    let previous = 0,
      paused = 0,
      blend = 0,
      turn = 0,
      avoid = 0,
      route
    // Fixed bounds cover the entire patrol even as walkers round the bends.
    const bounds =
      routeIndex === undefined
        ? new T.Sphere(root.position.clone().add(new T.Vector3(0, 1, 0)), 2.5)
        : new T.Sphere(new T.Vector3(0, 1, 0), 42)
    actors.push({
      bounds,
      id,
      position: root.position,
      get dressed() {
        return !!figure?.dressed
      },
      update(t, player, activeId, storm) {
        const dt = Math.max(0, t - previous)
        previous = t
        const talking = activeId === id
        blend = clamp(blend + (talking ? 1 : -1) * dt * 3.3, 0, 1)
        // Freeze each resident's personal clock, including their return
        // turn. A long exchange must never advance their patrol off-screen.
        const held = talking || blend > 0 || ['stagger', 'down'].includes(folk?.state(id))
        if (held) paused += dt
        if (routeIndex !== undefined && !held) {
          route = walkingRoute(routeIndex, t - paused, player, avoid)
          avoid = route.avoid
          home.set(route.x, 0, route.z)
        }
        root.position.copy(home)
        root.scale.copy(size)
        if (fight?.id === id) {
          root.visible = true
          root.position.copy(fight.position)
          root.rotation.y = fight.yaw
          const sword = animate(t, 0, 0, 0, t, storm, fight.combat)
          root.updateMatrixWorld()
          fight.trail(sword.matrixWorld, t, fight.combat.cut)
          return
        }
        const yaw = route?.yaw ?? fixedYaw
        if (talking && player) {
          const target = Math.atan2(player.x - root.position.x, player.z - root.position.z)
          turn = Math.atan2(Math.sin(target - yaw), Math.cos(target - yaw))
        }
        const speech = ease(blend)
        // A fall slides the body, so the routine's own spot is what counts.
        const laid = folk?.meet(id, home.x, home.y, home.z)
        if (laid === null) this.visible = false
        root.visible = this.visible
        if (!this.visible) return
        lay(root, yaw + turn * speech, laid)
        root.scale.multiplyScalar(laid?.scale ?? 1)
        animate(t - paused, route?.distance, route?.attention, speech, t, storm)
        if (!figure) return root.updateMatrixWorld()
        figure.place()
      },
      detail(distance) {
        if (distance < 95) figure?.dress?.()
        if (!figure?.dressed) return
        if (!root.parent) scene.add(root)
        figure.body.distance(distance > 22, distance < 34)
      },
      root,
    })
  }
  for (const b of buildings.filter((b) => b.kind === 'forge')) {
    const root = new T.Object3D()
    root.position.set(b.x, b.y + 0.384, b.z)
    root.rotation.y = b.yaw
    root.translateX(Math.max(3.04, b.w * 0.26) - 1.94)
    root.translateZ(b.d * 0.5 - 0.6)
    root.rotateY(pi / 2)
    const id = smithId(b)
    const figure = outfit(root, actors.length, true, part, null, bodyOf(id))
    register(root, id, figure.animate, undefined, figure)
  }
  for (let i = 0; i < 6; i++) {
    const root = new T.Object3D()
    const figure = outfit(root, i + 4, false, part, null, bodyOf(walkers[i]))
    const size = [0.91, 1.05, 0.98, 1.087, 0.947, 1.019][i]
    root.scale.set(size * (1 + 0.09 * Math.cos(i * 3)), size, size)
    register(root, walkers[i], figure.animate, i, figure)
  }
  const cast = new T.Group()
  cast.name = 'Training cast'
  scene.add(cast)
  function trainer(id, x, y, z, yaw) {
    const root = new T.Group()
    root.position.set(x, y, z)
    root.rotation.y = yaw
    cast.add(root)
    const figure = makeCorps(root, id)
    register(root, id, figure.pose, undefined, figure)
  }
  for (const b of courts) {
    const p = point(b, 2.04, 10)
    trainer(b.id, p.x, b.y + 0.03, p.z, b.yaw - pi / 2)
  }
  for (const [id, x, z] of guests) trainer(id, x, ground(x, z), z, x < -20 ? 1.19 : -1.19)
  const cloth = new T.MeshLambertNodeMaterial()
  const batches = Object.entries(groups).map(([shape, parts]) => {
    const mesh = new T.InstancedMesh(shapes[shape], cloth, parts.length)
    mesh.name = 'Artisans / ' + shape
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    mesh.count = 0
    scene.add(mesh)
    return (changed) => {
      let count = 0
      for (const { obj, color, actor, keep } of parts) {
        if (!actors[actor].visible || (!keep && actors[actor].dressed)) continue
        mesh.setMatrixAt(count, obj.matrixWorld)
        if (changed) mesh.setColorAt(count, color)
        count++
      }
      mesh.count = count
      mesh.visible = count > 0
      if (!count) return
      if (changed) mesh.instanceColor.needsUpdate = true
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, count * 16)
      mesh.instanceMatrix.needsUpdate = true
    }
  })
  const shade = new T.MeshBasicNodeMaterial({
    color: 0x271823,
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
  })
  nodes.floorOcclusion(shade)
  const shadows = new T.InstancedMesh(
    new T.PlaneGeometry(1.08, 0.77).rotateX(-pi / 2),
    shade,
    actors.length,
  )
  shadows.frustumCulled = false
  shadows.name = 'Artisan foot contact'
  scene.add(shadows)
  const matrix = new T.Matrix4()
  const frustum = new T.Frustum()
  const update = (t, night, player, activeId, storm = 0) => {
    if (camera) {
      camera.updateWorldMatrix(true, false)
      frustum.setFromProjectionMatrix(
        matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
        camera.coordinateSystem,
      )
    }
    let changed = false
    for (const actor of actors) {
      // Keep off-camera casters around the moving 64 m shadow square.
      const visible =
        !camera ||
        actor.id === activeId ||
        actor.bounds.distanceToPoint(camera.position) < 64 ||
        frustum.intersectsSphere(actor.bounds)
      const before = actor.seen
      actor.visible = visible
      actor.update(t, player, activeId, storm)
      if (camera) actor.detail(actor.position.distanceTo(camera.position))
      actor.seen = actor.visible ? 1 + Number(actor.dressed) : 0
      if (before !== actor.seen) changed = true
    }
    for (const apply of batches) apply(changed)
    shadows.count = 0
    actors.forEach(({ position: p, visible }) => {
      if (!visible) return
      const offset = p.y === 0 && p.z < -28 ? 0.043 : 0.009
      shadows.setMatrixAt(shadows.count++, matrix.makeTranslation(p.x, p.y + offset, p.z))
    })
    shadows.instanceMatrix.needsUpdate = true
  }
  update.fight = (state) => {
    fight = state
  }
  update.speaker = (id) => actors.find((actor) => actor.id === id)?.position
  update.nearest = (x, z) => {
    let nearest = null,
      range = (z < -65 ? 3.1 : 2.65) ** 2
    for (const { position, id } of actors) {
      if (folk && !folk.speaks(id)) continue
      const distance = (x - position.x) ** 2 + (z - position.z) ** 2
      if (distance < range) {
        nearest = id
        range = distance
      }
    }
    return nearest
  }
  update(0)
  return update
}
