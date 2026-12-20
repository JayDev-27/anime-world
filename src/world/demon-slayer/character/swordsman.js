import * as T from 'three'
import { climbing } from './climbing.js'

const ink = 0x151726,
  brass = 0xdba552,
  skin = 0xd89b74,
  cloth = 0xffecd1
const pi = Math.PI
// Bones never join the draw scene. Each shape is submitted in a single batch.
export function company(scene) {
  const groups = new Map(),
    mat = new T.MeshStandardMaterial({ roughness: 0.76 })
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
  function recruit(dye, variant = 0) {
    const root = new T.Group(),
      hips = joint(root, 0, 0.85, 0),
      chest = joint(hips, 0, 0.11, 0),
      head = joint(chest, 0, 0.615, 0)
    const hair = [0x201823, 0x483025, 0x181927, 0x38202b][variant % 4]
    part(chest, coat, ink, 0, 0.185, 0, 0.429, 0.501, 0.296, pi)
    part(chest, coat, dye, 0, 0.231, -0.02, 0.481, 0.425, 0.345, pi)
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
      new T.MeshBasicMaterial({
        color: 0x241723,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      }),
    )
    contact.material.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec2 st;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nst=uv-.5;')
      s.fragmentShader =
        'varying vec2 st;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          'diffuseColor.a*=1.-smoothstep(.09,.5,length(st));\n#include <opaque_fragment>',
        )
    }
    scene.add(contact)
    const face = part(head, ball, skin, 0, 0.013, 0.019, 0.333, 0.395, 0.32)
    face.name = 'Face'
    part(head, ball, hair, 0, 0.082, -0.027, 0.394, 0.412, 0.371)
    for (let k = 0; k < 21; k++) {
      const a = k * 2.39996,
        l = 0.19 + 0.119 * (0.5 + 0.5 * Math.sin(17 * k)),
        front = Math.cos(a)
      part(
        head,
        lock,
        hair,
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
    part(head, ball, hair, 0, 0.263, -0.1, 0.218, 0.182, 0.218)
    part(head, round, brass, 0, 0.208, -0.101, 0.168, 0.031, 0.167)
    for (const s of [-1, 1]) {
      part(head, ball, skin, s * 0.158, 0, 0, 0.052, 0.09, 0.057)
      part(head, ball, cloth, s * 0.062, 0.02, 0.163, 0.086, 0.049, 0.019)
      part(head, ball, ink, s * 0.061, 0.02, 0.173, 0.038, 0.049, 0.012)
      part(head, ball, cloth, s * 0.056, 0.032, 0.179, 0.011, 0.011, 0.008)
      part(head, box, hair, s * 0.065, 0.063, 0.165, 0.081, 0.012, 0.014, 0, s * 0.23)
      part(head, ball, brass, s * 0.166, -0.051, 0.019, 0.024, 0.034, 0.017)
    }
    part(head, box, 0x803e39, 0, -0.063, 0.164, 0.059, 0.008, 0.012)
    const limbs = [],
      tails = []
    for (const s of [-1, 1]) {
      const thigh = joint(hips, s * 0.108, 0, 0),
        knee = joint(thigh, 0, -0.394, 0),
        foot = joint(knee, 0, -0.404, 0)
      const arm = joint(chest, s * 0.219, 0.386, 0),
        fore = joint(arm, 0, -0.283, 0),
        hand = joint(fore, 0, -0.26, 0)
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
    const sheath = joint(hips, -0.226, 0.075, 0)
    part(sheath, round, 0x342433, 0, 0, -0.31, 0.064, 1.04, 0.069, pi / 2)
    for (const z of [-0.81, 0.18]) part(sheath, round, brass, 0, 0, z, 0.072, 0.046, 0.077, pi / 2)
    sheath.rotation.x = -0.47
    const hand = limbs[1].hand,
      sword = joint(hand, 0, 0, 0)
    part(sword, round, 0xb68149, 0, 0, 0.427, 0.049, 1.21, 0.047, pi / 2)
    part(sword, round, brass, 0, 0, 0.12, 0.14, 0.037, 0.14, pi / 2)
    for (let k = 0; k < 8; k++)
      part(sword, round, ink, 0, 0, 0.084 - k * 0.032, 0.055, 0.022, 0.054, pi / 2)
    const moving = [chest, head, sword, ...limbs.flatMap((l) => [l.arm, l.fore])]
    const last = moving.map(() => new T.Quaternion())
    let heading,
      prev = 0
    return (p, t) => {
      const dt = Math.min(0.1, t - prev)
      prev = t
      const { gait: g = 0, run: r = 0, stride: a = 0, swim = 0, air = 0 } = p
      if (heading === undefined || p.reset || p.tread != null) heading = p.yaw
      heading +=
        Math.atan2(Math.sin(p.yaw - heading), Math.cos(p.yaw - heading)) * (1 - Math.exp(-dt * 18))
      root.position.set(p.x, p.y, p.z)
      root.rotation.set(0, heading, 0)
      contact.visible = swim < 0.05 && p.tread == null
      contact.position.set(p.x, p.y - (p.altitude ?? 0) + 0.027, p.z)
      contact.rotation.set(-Math.atan(p.grade || 0), heading, 0, 'YXZ')
      contact.material.opacity = 0.56 - 0.29 * air
      const bob = Math.cos(2 * a) * (0.019 + 0.026 * r) * g
      hips.position.set(
        0.022 * Math.sin(a) * g,
        0.875 - 0.058 * g - bob + 0.003 * Math.sin(t * 3),
        0,
      )
      hips.rotation.set(0, 0, 0)
      chest.rotation.set(
        0.04 + 0.26 * r + 0.1 * air,
        0.135 * Math.sin(a) * g,
        0.034 * Math.cos(a) * g,
      )
      head.rotation.set(-0.72 * chest.rotation.x, -0.5 * chest.rotation.y, 0)
      for (const [i, l] of limbs.entries()) {
        const { s, arm, fore, thigh, knee, foot } = l
        const phase = a + (s < 0 ? pi : 0),
          swing = Math.sin(phase)
        // Measure the rearward stance sweep in metres per cycle. The
        // recovery leg follows a cubic curve and lifts clear of the floor.
        const duty = 0.49 - 0.19 * r
        const progress = (((phase / (2 * pi) - 0.25) % 1) + 1) % 1
        const recovery = T.MathUtils.clamp((progress - duty) / (1 - duty), 0, 1)
        const arc = Math.sin(pi * recovery)
        const length = (2 * pi) / (3.32 - 1.26 * r)
        const reach =
          (duty * 0.5 - progress + recovery * recovery * (3 - 2 * recovery)) * length * g
        const drop = hips.position.y - 0.084 - arc * (0.17 + 0.165 * r) * g
        const bend = Math.acos(
          T.MathUtils.clamp(
            (drop * drop + reach * reach - 0.394 ** 2 - 0.404 ** 2) / (2 * 0.394 * 0.404),
            -1,
            1,
          ),
        )
        thigh.rotation.set(-Math.atan2(reach, drop) - 0.507 * bend - 0.39 * air, 0, s * 0.038)
        knee.rotation.set(bend + 0.58 * air, 0, 0)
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
        head.rotation.x = -0.95 * swim
        for (const { s, arm, fore, thigh, knee, foot } of limbs) {
          const stroke = t * 5 + (s * pi) / 2
          arm.rotation.x = T.MathUtils.lerp(
            arm.rotation.x,
            -1.1 + 1.95 * Math.sin(stroke) * g,
            swim,
          )
          arm.rotation.z = s * swim * (0.74 + 0.57 * Math.cos(stroke))
          fore.rotation.x = -0.61 * swim
          thigh.rotation.x = 0.31 * Math.cos(2 * stroke + s * 1.4) * swim
          knee.rotation.x = 0.21 + 0.18 * Math.cos(stroke)
          foot.rotation.x = 0.52
        }
      }
      const combat = p.combat
      sword.scale.setScalar(combat ? 1 : 0.00001)
      if (combat) {
        const { cut = 0, guard = 0, flinch = 0, ready = 0 } = combat
        chest.rotation.y = 0.34 - 0.7 * cut
        chest.rotation.x = 0.09 + 0.18 * cut - 0.27 * flinch
        const { arm, fore } = limbs[1]
        arm.rotation.x = -0.77 - 1.57 * ready - 0.69 * cut - 0.38 * guard
        arm.rotation.z = 0.21 + 0.21 * guard
        fore.rotation.x = -0.68 + 0.55 * cut
        sword.rotation.x =
          -0.82 - 1.12 * ready + 0.96 * cut - 0.24 * guard - arm.rotation.x - fore.rotation.x
        sword.rotation.y = -1.29 * guard - 0.24 + 0.21 * cut
        limbs[0].arm.rotation.x = -0.56 - 0.42 * guard
        limbs[0].fore.rotation.x = -0.94
      }
      for (const [i, bone] of moving.entries()) {
        const blend = p.reset || !prev ? 1 : 1 - Math.exp(-dt * (combat ? 26 : 31))
        bone.quaternion.copy(last[i].slerp(bone.quaternion, blend))
      }
      root.updateMatrixWorld()
    }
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
