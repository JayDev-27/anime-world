import * as nodes from './material-nodes.js'
import { dressTraveler } from '../../../shared/wayfarer.js'
import * as T from 'three/webgpu'
import alex from './alex-fit.json' with { type: 'json' }
import { divePose, mantlePose } from '../../../shared/mantle.js'
import { climbing } from './climbing.js'

const ink = 0x151726,
  brass = 0xdba552,
  skin = 0xd89b74,
  cloth = 0xffecd1
const pi = Math.PI
// Bones never join the draw scene. Each shape is submitted in a single batch.
export function company(scene) {
  const groups = new Map(),
    mat = new T.MeshStandardNodeMaterial({ roughness: 0.76 })
  const box = new T.BoxGeometry(),
    round = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    coat = new T.CylinderGeometry(0.38, 0.5, 1, 14),
    ball = new T.SphereGeometry(0.5, 12, 9),
    lock = new T.ConeGeometry(0.5, 1, 7)
  function joint(parent, x, y, z) {
    const o = new T.Object3D()
    o.position.set(x, y, z)
    parent.add(o)
    return o
  }
  function part(parent, g, c, x, y, z, w, h, d, rx = 0, rz = 0, ry = 0) {
    const o = joint(parent, x, y, z)
    o.rotation.set(rx, ry, rz)
    o.scale.set(w, h, d)
    o.updateMatrix()
    o.matrixAutoUpdate = false
    if (!groups.has(g)) groups.set(g, [])
    groups.get(g).push([o, c])
    return o
  }
  function recruit(dye, variant = 0, slot = null) {
    const start = new Map([...groups].map(([g, list]) => [g, list.length]))
    // The two students use distinct Morphora fits. The traveler keeps
    // the joint spacing used by the existing sixteen-tread solver.
    const student = variant === 2 || variant === 3
    const fit = alex.fits[variant === 2 ? 1 : 0]
    const {
      thigh: upper,
      shin: lower,
      arm: reachArm,
      forearm,
      shoulder,
    } = student
      ? alex.lengths
      : { thigh: 0.394, shin: 0.404, arm: 0.283, forearm: 0.26, shoulder: 0.219 }
    const shoulderX = student ? shoulder + 0.012 + 0.038 * fit.weights[2] : shoulder
    const eyes = []
    const root = new T.Group(),
      hips = joint(root, 0, 0.85, 0),
      chest = joint(hips, 0, 0.11, 0),
      head = joint(chest, 0, 0.615, 0)
    const hair = [0x201823, 0x483025, 0x181927, 0x38202b][variant % 4]
    part(chest, coat, ink, 0, 0.185, 0, 0.429, 0.501, 0.296, pi)
    part(
      chest,
      coat,
      dye,
      0,
      0.231,
      -0.02,
      student ? 2 * shoulderX + 0.04 : 0.481,
      0.425,
      student ? 2 * fit.profile[2][2] + 0.13 : 0.345,
      pi,
    )
    part(chest, round, skin, 0, 0.48, 0, 0.135, 0.14, 0.136)
    part(chest, round, ink, 0, 0.447, 0, 0.262, 0.109, 0.243)
    part(chest, round, brass, 0, 0.494, 0, 0.266, 0.009, 0.249)
    for (const s of [-1, 1]) {
      part(chest, box, cloth, s * 0.066, 0.343, 0.143, 0.044, 0.217, 0.036, 0, -s * 0.55)
      part(chest, box, ink, s * 0.097, 0.343, 0.141, 0.028, 0.239, 0.04, 0, -s * 0.55)
      part(chest, box, brass, s * 0.17, 0.271, -0.142, 0.012, 0.287, 0.022, 0, -s * 0.177)
      for (let k = 0; k < 3; k++)
        part(
          chest,
          box,
          brass,
          s * (0.041 + k * 0.022),
          0.28,
          -0.195,
          0.018,
          0.143 - k * 0.029,
          0.011,
          0,
          -s * 0.65,
        )
    }
    part(chest, box, cloth, 0, 0.296, -0.195, 0.066, 0.066, 0.012, 0, 0.785)
    for (let k = 0; k < 4; k++)
      part(chest, ball, brass, 0, 0.085 + k * 0.058, 0.159, 0.018, 0.018, 0.013)
    part(hips, round, ink, 0, 0.092, 0, 0.441, 0.128, 0.352)
    for (const y of [0.046, 0.133]) part(hips, round, brass, 0, y, 0, 0.447, 0.011, 0.356)
    part(hips, box, brass, 0, 0.09, 0.178, 0.093, 0.065, 0.022)
    part(hips, box, ink, 0, 0.09, 0.19, 0.066, 0.044, 0.015)
    const contact = new T.Mesh(
      new T.PlaneGeometry(0.93, 0.65).rotateX(-pi / 2),
      new T.MeshBasicNodeMaterial({
        color: 0x241723,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      }),
    )
    nodes.groundContact(contact.material)
    scene.add(contact)
    const cheek = ball.clone()
    const contour = cheek.attributes.position
    for (let j = 0; j < contour.count; j++) {
      const v = contour.getY(j)
      contour.setX(j, contour.getX(j) * (0.74 + 0.26 * T.MathUtils.smoothstep(v, -0.47, -0.07)))
    }
    cheek.computeVertexNormals()
    const face = part(head, cheek, skin, 0, 0.013, 0.019, 0.333, 0.395, 0.32)
    face.name = 'Face'
    part(head, ball, hair, 0, 0.082, -0.027, 0.394, 0.412, 0.371)
    const fringe = joint(head, 0, 0, 0)
    for (let k = 0; k < 21; k++) {
      const a = k * 2.39996,
        l = 0.19 + 0.119 * (0.5 + 0.5 * Math.sin(17 * k)),
        front = Math.cos(a)
      part(
        fringe,
        lock,
        k % 5 === 0 ? (variant === 3 ? 0x653c38 : 0x372c43) : hair,
        0.154 * Math.sin(a),
        front > 0.53 ? 0.153 : 0.056,
        0.149 * front - 0.016,
        0.125,
        front > 0.53 ? l * 0.76 : l,
        0.129,
        pi + 0.27 * front,
        0.26 * Math.sin(a) + 0.22,
      )
    }
    part(head, round, dye, 0, 0.16, 0.001, 0.398, 0.043, 0.367)
    part(head, box, brass, 0, 0.163, 0.187, 0.041, 0.041, 0.009, 0, pi / 4)
    if (variant === 3) {
      for (let k = 0; k < 7; k++) {
        const x = (k - 3) * 0.046
        part(
          head,
          lock,
          hair,
          x,
          -0.038,
          -0.139 + 0.7 * x * x,
          0.104,
          0.34 - 0.37 * Math.abs(x),
          0.106,
          pi - 0.3,
          x,
        )
      }
    } else {
      part(head, ball, hair, 0, 0.263, -0.1, 0.218, 0.182, 0.218)
      part(head, round, brass, 0, 0.208, -0.101, 0.168, 0.031, 0.167)
    }
    for (const s of [-1, 1]) {
      part(head, ball, skin, s * 0.158, 0, 0, 0.052, 0.09, 0.057)
      const eye = joint(head, s * 0.062, 0.02, 0.163)
      eyes.push(eye)
      part(eye, ball, cloth, 0, 0, 0, 0.086, 0.049, 0.019)
      part(eye, ball, variant === 3 ? 0x80523d : 0x324667, -s * 0.001, 0, 0.01, 0.043, 0.049, 0.012)
      part(eye, ball, ink, -s * 0.001, 0, 0.014, 0.023, 0.041, 0.01)
      part(eye, ball, cloth, -s * 0.006, 0.012, 0.02, 0.011, 0.011, 0.008)
      part(head, box, hair, s * 0.062, 0.042, 0.173, 0.083, 0.007, 0.01, 0, s * 0.092)
      part(head, box, hair, s * 0.065, 0.063, 0.165, 0.081, 0.012, 0.014, 0, s * 0.23)
      part(head, ball, brass, s * 0.166, -0.051, 0.019, 0.024, 0.034, 0.017)
    }
    part(head, ball, 0xd18a68, 0, -0.022, 0.176, 0.021, 0.038, 0.021)
    for (const side of [-1, 1]) {
      part(head, ball, 0xab604e, side * 0.163, -0.004, 0.019, 0.03, 0.051, 0.025)
      part(
        head,
        box,
        0xb77259,
        side * 0.091,
        -0.018,
        0.149,
        0.039,
        0.006,
        0.007,
        0,
        0.08 * side,
        -side * 0.41,
      )
      for (let k = 0; k < 3; k++) {
        part(
          chest,
          box,
          brass,
          side * 0.167,
          0.167 + 0.041 * k,
          -0.163,
          0.012,
          0.023,
          0.014,
          0,
          side * 0.5,
        )
      }
    }
    part(head, box, 0x803e39, 0, -0.063, 0.164, 0.059, 0.008, 0.012)
    const limbs = [],
      tails = []
    for (const s of [-1, 1]) {
      const thigh = joint(hips, s * 0.108, 0, 0),
        knee = joint(thigh, 0, -upper, 0),
        foot = joint(knee, 0, -lower, 0)
      const arm = joint(chest, s * shoulderX, 0.386, 0),
        fore = joint(arm, 0, -reachArm, 0),
        hand = joint(fore, 0, -forearm, 0)
      limbs.push({ s, thigh, knee, foot, arm, fore, hand })
      part(thigh, coat, ink, 0, -0.19, 0, 0.248, 0.444, 0.28)
      for (let i = -1; i <= 1; i++)
        part(thigh, box, 0x303148, i * 0.05, -0.19, -0.119, 0.018, 0.382, 0.019, 0.08, 0.062 * i)
      part(knee, coat, ink, 0, -0.069, 0, 0.212, 0.186, 0.211, pi)
      part(knee, coat, 0x343145, 0, -0.243, 0, 0.129, 0.32, 0.137, pi)
      for (let j = 0; j < 7; j++)
        part(
          knee,
          round,
          j === 0 ? brass : 0xefe0c4,
          0,
          -0.161 - j * 0.032,
          0,
          0.147 - j * 0.005,
          0.024,
          0.154 - j * 0.005,
          0.07 * s,
        )
      part(foot, ball, ink, 0, -0.024, 0.052, 0.153, 0.119, 0.303)
      part(foot, box, 0x503527, 0, -0.072, 0.061, 0.142, 0.024, 0.287)
      part(foot, box, dye, 0, 0.015, 0.113, 0.141, 0.029, 0.049, 0.31)
      part(arm, ball, dye, 0, -0.019, 0, 0.207, 0.235, 0.234)
      part(arm, coat, dye, 0, -0.148, 0, 0.204, 0.294, 0.224)
      for (const y of [-0.218, -0.258]) part(arm, round, brass, 0, y, 0, 0.206, 0.013, 0.223)
      part(fore, coat, ink, 0, -0.104, 0, 0.143, 0.259, 0.149, pi)
      for (let i = 0; i < 4; i++)
        part(fore, round, 0x6c392c, 0, -0.143 - i * 0.023, 0, 0.136, 0.018, 0.14)
      part(hand, ball, skin, 0, 0, 0, 0.111, 0.149, 0.124)
      const flap = joint(hips, s * 0.123, 0.059, -0.093)
      part(flap, box, dye, 0, -0.221, 0, 0.244, 0.445, 0.036)
      part(flap, box, brass, 0, -0.407, -0.021, 0.244, 0.017, 0.008)
      part(flap, box, ink, s * 0.098, -0.221, -0.021, 0.024, 0.43, 0.006)
      tails.push(flap)
    }
    if (slot) {
      // Keep the valley's existing terrain and two-handed sword solvers.
      for (const [geo, list] of groups) {
        list.length = start.get(geo) ?? 0
        if (!list.length) groups.delete(geo)
      }
      dressTraveler({root, hips, chest, head, limbs}, slot, upper + lower + 0.077, true)
      scene.add(root)
    }
    const sheath = joint(hips, -0.226, 0.075, 0)
    part(sheath, round, 0x342433, 0, 0, -0.31, 0.064, 1.04, 0.069, pi / 2)
    for (const z of [-0.81, 0.18]) part(sheath, round, brass, 0, 0, z, 0.072, 0.046, 0.077, pi / 2)
    sheath.rotation.x = -0.47
    // The traveler already carries a katana of their own.
    if (slot) sheath.scale.setScalar(0.00001)
    const hand = limbs[1].hand,
      sword = joint(hand, 0, 0, 0)
    part(sword, round, 0xb68149, 0, 0, 0.427, 0.049, 1.21, 0.047, pi / 2)
    part(sword, round, brass, 0, 0, 0.12, 0.14, 0.037, 0.14, pi / 2)
    for (let k = 0; k < 8; k++)
      part(sword, round, ink, 0, 0, 0.084 - k * 0.032, 0.055, 0.022, 0.054, pi / 2)
    // Solve both elbows against the same moving handle in chest space.
    const grip = new T.Vector3(),
      aim = new T.Quaternion(),
      bladeRotation = new T.Quaternion()
    const handGoal = new T.Vector3(),
      axis = new T.Vector3(),
      elbow = new T.Vector3(),
      down = new T.Vector3(0, -1, 0)
    const bend = new T.Vector3(),
      rotation = new T.Quaternion(),
      angles = new T.Euler()
    function holdSword({ cut = 0, guard = 0, ready = 0, side = 1, flinch = 0 }, blend) {
      const target = handGoal.set(
        0.024 + side * (0.068 * ready - 0.065 * cut) + 0.06 * guard,
        0.228 + 0.316 * ready + 0.115 * cut + 0.093 * guard - 0.055 * flinch,
        0.319 + 0.088 * cut - 0.059 * flinch,
      )
      grip.lerp(target, blend)
      aim.setFromEuler(
        angles.set(
          -0.71 - 1.22 * ready + 0.9 * cut - 0.14 * guard,
          -0.12 + 0.32 * side * (cut - ready) - 0.89 * guard,
          0,
          'YXZ',
        ),
      )
      bladeRotation.slerp(aim, blend)
      for (const { arm, fore, s } of limbs) {
        handGoal
          .set(0, 0, s > 0 ? 0 : -0.134)
          .applyQuaternion(bladeRotation)
          .add(grip)
        axis.subVectors(handGoal, arm.position)
        const d = T.MathUtils.clamp(
          axis.length(),
          Math.abs(reachArm - forearm) + 0.001,
          reachArm + forearm - 0.001,
        )
        axis.normalize()
        const along = (d * d + reachArm ** 2 - forearm ** 2) / (2 * d)
        bend.set(s * 0.72, -1, -0.24)
        bend.addScaledVector(axis, -bend.dot(axis)).normalize()
        elbow
          .copy(axis)
          .multiplyScalar(along)
          .addScaledVector(bend, Math.sqrt(Math.max(0, reachArm ** 2 - along ** 2)))
        arm.quaternion.setFromUnitVectors(down, bend.copy(elbow).normalize())
        rotation.setFromUnitVectors(down, axis.multiplyScalar(d).sub(elbow).normalize())
        fore.quaternion.copy(arm.quaternion).invert().multiply(rotation)
        if (s > 0) sword.quaternion.copy(rotation).invert().multiply(bladeRotation)
      }
    }
    let holding = false
    const moving = [chest, head, sword, ...limbs.flatMap((l) => [l.arm, l.fore])]
    const last = moving.map(() => new T.Quaternion())
    let heading,
      prev = 0
    const pose = (p, t) => {
      const dt = Math.min(0.1, t - prev)
      prev = t
      const { gait: rawG = 0, run: rawR = 0, stride: a = 0, swim = 0, air: rawAir = 0, flying = false } = p
      const air = flying ? 1 : rawAir
      const g = rawG * (1 - air)
      const r = rawR * (1 - air)
      if (heading === undefined || p.reset || p.tread != null) heading = p.yaw
      heading +=
        Math.atan2(Math.sin(p.yaw - heading), Math.cos(p.yaw - heading)) * (1 - Math.exp(-dt * 18))
      const blink = (t + variant * 1.07) % 4.37
      for (const eye of eyes)
        eye.scale.y = 1 - 0.96 * Math.max(0, 1 - Math.abs(blink - 2.1) / 0.085)
      root.position.set(p.x, p.y, p.z)
      root.rotation.set(0, heading, 0)
      contact.visible = swim < 0.05 && p.tread == null
      contact.position.set(p.x, p.y - (p.altitude ?? 0) + 0.027, p.z)
      contact.rotation.set(-Math.atan(p.grade || 0), heading, 0, 'YXZ')
      contact.material.opacity = 0.56 - 0.29 * air
      // Walking vaults over the planted leg. Running sinks into it.
      const bob = Math.cos(2 * a) * (0.038 * r - 0.013 * (1 - r)) * g
      hips.position.set(
        0.022 * Math.sin(a) * g,
        upper + lower + 0.077 - (0.034 + 0.034 * r) * g - bob + 0.003 * Math.sin(t * 3),
        0,
      )
      hips.rotation.set(0, 0, 0)
      chest.rotation.set(
        0.04 + 0.26 * r + 0.1 * air,
        0.135 * Math.sin(a) * g,
        0.034 * Math.cos(a) * g,
      )
      head.rotation.set(-0.72 * chest.rotation.x, -0.5 * chest.rotation.y, 0)
      // A guest copies these angles onto longer legs. Solve in its own units
      // so each planted shoe reaches the same floor as the local traveler.
      const guest = slot && root.children.find((node) => node.userData.corpsFit)
      const size = guest ? guest.scale.y : 1
      const thighLength = guest ? 0.443 : upper
      const shinLength = guest ? 0.444 : lower
      const restDrop = guest ? 0.957 - guest.userData.corpsFit.ankle : upper + lower - 0.007
      for (const [i, l] of limbs.entries()) {
        const { s, arm, fore, thigh, knee, foot } = l
        const phase = a + (s < 0 ? pi : 0),
          swing = Math.sin(phase)
        // Measure the rearward stance sweep in metres per cycle. The
        // recovery leg follows a cubic curve and lifts clear of the floor.
        const duty = 0.42 - 0.15 * r
        const progress = (((phase / (2 * pi) - 0.25) % 1) + 1) % 1
        const recovery = T.MathUtils.clamp((progress - duty) / (1 - duty), 0, 1)
        const arc = Math.sin(pi * recovery)
        const length = (2 * pi) / (3.32 - 1.26 * r)
        const reach =
          (duty * 0.5 - progress + recovery * recovery * (3 - 2 * recovery)) * length * g / size
        const drop = restDrop + (hips.position.y - (upper + lower + 0.077) - arc * (0.085 + 0.2 * r) * g) / size
        const bend = Math.acos(
          T.MathUtils.clamp(
            (drop * drop + reach * reach - thighLength ** 2 - shinLength ** 2) / (2 * thighLength * shinLength),
            -1,
            1,
          ),
        )
        thigh.rotation.set(
          -Math.atan2(reach, drop) -
            Math.atan2(shinLength * Math.sin(bend), thighLength + shinLength * Math.cos(bend)) -
            (s > 0 ? 0.92 : 0.02) * air,
          0,
          s * 0.038,
        )
        knee.rotation.set(bend + (s > 0 ? 1.12 : 0.74) * air, 0, 0)
        foot.rotation.set(-thigh.rotation.x - knee.rotation.x + arc * g * 0.44, 0, 0)
        arm.rotation.set(0.052 + g * (0.54 + 0.52 * r) * swing, 0, s * (0.145 + 0.3 * air))
        fore.rotation.set(-0.21 - 0.91 * r - 0.21 * g, 0, 0)
        tails[i].rotation.set(
          0.34 + 0.72 * r + 0.18 * g * Math.cos(phase) + 0.059 * Math.sin(t * 4 + i),
          0,
          s * 0.108,
        )
      }
      if (!swim) climbing({ limbs, hips, chest, head }, p)
      if (swim) {
        hips.position.y += swim * (0.043 + 0.048 * Math.sin(t * 4))
        hips.rotation.x = swim * (1.14 * g + 0.21)
        head.rotation.x = -0.86 * hips.rotation.x
        for (const { s, arm, fore, thigh, knee, foot } of limbs) {
          const stroke = t * 5 + (s * pi) / 2
          arm.rotation.x = T.MathUtils.lerp(
            arm.rotation.x,
            -1.1 + 1.95 * Math.sin(stroke) * g,
            swim,
          )
          arm.rotation.z = s * swim * (0.5 + 0.24 * g + (0.24 + 0.33 * g) * Math.cos(stroke))
          fore.rotation.x = -0.61 * swim
          thigh.rotation.x = 0.31 * Math.cos(2 * stroke + s * 1.4) * swim
          knee.rotation.x = 0.21 + 0.18 * Math.cos(stroke)
          foot.rotation.x = 0.52
        }
      }
      if (p.mantle !== undefined)
        mantlePose({ hips, chest, head, limbs }, p.mantle, upper + lower + 0.077)
      if (p.plunge !== undefined) divePose({ hips, chest, head, limbs }, p.plunge)
      const combat = p.combat
      root.userData.grip = combat ? 1 : 0
      sword.scale.setScalar(combat ? 1 : 0.00001)
      if (combat) {
        const { cut = 0, flinch = 0, ready = 0 } = combat
        const side = combat.side ?? 1
        chest.rotation.y = 0.24 + side * (0.28 * ready - 0.74 * cut)
        chest.rotation.z += side * (0.13 * ready - 0.14 * cut)
        hips.position.z += 0.14 * cut - 0.09 * flinch - 0.04 * ready
        head.rotation.y = -0.65 * chest.rotation.y
        chest.rotation.x = 0.09 + 0.18 * cut - 0.27 * flinch
      }
      for (const [i, bone] of moving.entries()) {
        const blend = p.reset || !prev ? 1 : 1 - Math.exp(-dt * (combat ? 26 : 31))
        bone.quaternion.copy(last[i].slerp(bone.quaternion, blend))
      }
      if (combat) holdSword(combat, !holding || p.reset ? 1 : 1 - Math.exp(-dt * 34))
      if (combat) for (const [i, bone] of moving.entries()) last[i].copy(bone.quaternion)
      holding = !!combat
      fringe.rotation.x =
        0.028 * Math.sin(3.7 * t + variant) + 0.055 * r + 0.046 * (combat?.cut ?? 0)
      fringe.rotation.z = 0.019 * Math.sin(2.6 * t + variant) + 0.018 * g * Math.sin(a)
      root.updateMatrixWorld()
      return combat ? sword.matrixWorld : null
    }
    pose.rig = { root, hips, chest, head, limbs }
    return pose
  }
  function seal() {
    const draws = []
    for (const [geo, parts] of groups) {
      const mesh = new T.InstancedMesh(geo, mat, parts.length)
      mesh.frustumCulled = false
      mesh.castShadow = mesh.receiveShadow = true
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      parts.forEach(([, color], i) => mesh.setColorAt(i, new T.Color(color)))
      scene.add(mesh)
      draws.push(() => {
        parts.forEach(([o], i) => mesh.setMatrixAt(i, o.matrixWorld))
        mesh.instanceMatrix.needsUpdate = true
      })
    }
    return () => draws.forEach((fn) => fn())
  }
  return { recruit, seal }
}
