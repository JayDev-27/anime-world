import { tailoring } from './costume.js'
import { actRole } from './acting.js'
import { skeleton } from '../leaf/cast/shinobi.js'
import { joint, studio, tau } from '../leaf/cast/sculpt.js'
import { portrait } from '../leaf/cast/portrait.js'
import { outfit } from '../leaf/cast/outfit.js'
import { clips, strideDriver } from '../leaf/stride.js'

// Original stage designs for the roles without supplied character models.
const wardrobe = {
  Hinata: [0x883d30, 0xd77148, 0x15717a, 0xf9dbac, 0x30978f, 0.925],
  Tsunade: [0x666073, 0xd9cddb, 0x782946, 0xfac674, 0x754837, 1.01],
  Annie: [0x764229, 0xe9a256, 0x966539, 0xd8caba, 0x6896a2, 0.939],
  Shinobi: [0x242438, 0x494059, 0x394a43, 0xafb7a0, 0x785241, 0.99],
  Demon: [0x31172c, 0x862e46, 0x342339, 0xff6547, 0xe33918, 1.09],
}
export function performer(name) {
  const [hair, shine, coat, trim, iris, size] = wardrobe[name]
  const witness = name === 'Hinata',
    chief = name === 'Tsunade',
    demon = name === 'Demon',
    scout = name === 'Shinobi'
  const hero = {
    id: 'resident',
    hair,
    coat,
    skin: demon ? 0xb7a6b3 : scout ? 0xbd8564 : chief ? 0xd69873 : 0xffc19c,
    iris,
    size,
    role: witness ? 'witness' : chief ? 'commander' : name === 'Annie' ? 'survivor' : undefined,
    soft: witness || name === 'Annie',
  }
  const rig = skeleton(hero),
    { actor, body, head, limbs } = rig
  actor.name = name
  const s = studio(),
    { ball, lock, rings, seam } = s
  const face = portrait(s, head, hero)
  outfit(s, rig, hero)
  const brass = 0xe7aa5a,
    ink = 0x292036
  const tail = joint(head, 0, 0.199, -0.11, 'hair ribbon')
  ball(head, hair, 0, 0.185, -0.012, 0.134, 0.123, 0.146)
  ball(head, hair, 0, 0.111, -0.06, 0.13, 0.122, 0.102)
  for (let j = 0; j < 38; j++) {
    const a = (tau * j) / 38,
      x = Math.sin(a),
      z = Math.cos(a)
    const cut =
      (z > 0.35 ? 0.163 + 0.024 * Math.cos(a * 5) : chief ? 0.045 : witness ? -0.036 : -0.002) +
      0.024 * Math.sin(j * 11.3)
    const edge = [x * 0.131 - 0.013, cut, z * 0.132 - 0.006]
    const mid = [x * 0.165, 0.227, z * 0.175]
    const start = [chief ? 0 : -0.042, 0.302, -0.009]
    lock(head, j % 5 ? hair : shine, start, mid, edge, 0.028, 0.013, [z, 0, -x])
    if (!scout)
      lock(
        head,
        shine,
        [start[0], 0.29, 0],
        [x * 0.169, 0.236, z * 0.189],
        [edge[0], cut + 0.036, edge[2]],
        0.0024,
        0.002,
        [z, 0, -x],
      )
  }
  if (witness || chief) {
    ball(head, hair, 0, chief ? 0.309 : 0.209, -0.121, 0.096, 0.088, 0.08)
    for (let j = 0; j < 10; j++) {
      const a = (tau * j) / 10
      if (chief)
        ball(
          head,
          j % 3 ? hair : shine,
          Math.sin(a) * 0.068,
          0.308,
          -0.12 + Math.cos(a) * 0.066,
          0.036,
          0.086,
          0.043,
        )
      else
        lock(
          tail,
          j % 3 ? hair : shine,
          [0, 0.023, 0],
          [Math.sin(a) * 0.116, -0.122, -0.21],
          [Math.sin(a) * 0.04, -0.474 + 0.062 * Math.sin(j * 12), -0.149 + 0.049 * Math.cos(a)],
          0.031,
          0.023,
        )
    }
    for (const sign of [-1, 1]) {
      seam(
        head,
        brass,
        [
          [0, 0.232, -0.139],
          [sign * 0.118, 0.263, -0.122],
          [sign * 0.164, 0.292, -0.121],
        ],
        0.005,
      )
      ball(head, trim, sign * 0.165, 0.292, -0.121, 0.013, 0.013, 0.013)
      ball(head, brass, sign * 0.128, 0.051, 0.019, 0.007, 0.015, 0.008)
      ball(head, coat, sign * 0.128, 0.034, 0.019, 0.009, 0.012, 0.009)
    }
  }
  for (const sign of [-1, 1]) {
    if (!scout && !demon)
      for (let i = 0; i < 8; i++) {
        const p = i / 7
        lock(
          head,
          i === 5 ? shine : hair,
          [sign * 0.018, 0.281, 0.05],
          [sign * (0.123 + 0.043 * p), 0.214, 0.153],
          [sign * (0.094 + p * 0.035), 0.065 - 0.12 * p, 0.08 - 0.034 * p],
          0.015,
          0.009,
        )
      }
    if (demon) {
      lock(
        head,
        trim,
        [sign * 0.085, 0.22, 0.061],
        [sign * 0.178, 0.297, 0.072],
        [sign * 0.13, 0.465, 0.031],
        0.038,
        0.038,
      )
      for (let i = 0; i < 3; i++)
        seam(
          head,
          0x52233c,
          [
            [sign * 0.04, 0.086 - i * 0.012, 0.112],
            [sign * 0.074, 0.074 - i * 0.015, 0.088],
            [sign * 0.091, 0.097 - i * 0.012, 0.067],
          ],
          0.003,
        )
    }
    if (chief)
      for (let i = 0; i < 2; i++)
        seam(
          head,
          0x965846,
          [
            [sign * 0.066, 0.095 - i * 0.006, 0.102],
            [sign * 0.09, 0.088 - i * 0.007, 0.075],
          ],
          0.0014,
        )
    const lapel = [
      [sign * 0.078, 0.512, 0.081],
      [sign * 0.145, 0.421, 0.127],
      [sign * 0.11, 0.252, 0.143],
      [sign * 0.075, 0.11, 0.148],
    ]
    seam(body, ink, lapel, 0.025)
    seam(
      body,
      trim,
      lapel.map(([x, y, z]) => [x, y, z + 0.022]),
      0.007,
    )
    for (let i = 0; i < 6; i++)
      ball(body, brass, sign * (0.094 + 0.009 * i), 0.15 + 0.042 * i, 0.165, 0.006, 0.006, 0.006)
    if (chief || scout) {
      for (let i = 0; i < 4; i++)
        ball(body, i % 2 ? ink : coat, sign * 0.18, 0.439 - i * 0.026, 0, 0.11, 0.042, 0.119)
    }
  }
  rings(body, ink, [
    [0.01, 0.21, 0.163],
    [0.098, 0.202, 0.16],
    [0.112, 0.195, 0.153],
  ])
  for (let i = 0; i < 3; i++)
    rings(body, i === 1 ? coat : trim, [
      [0.023 + i * 0.033, 0.211, 0.165],
      [0.03 + i * 0.033, 0.211, 0.165],
    ])
  for (const { s: side, arm, elbow, shin } of limbs) {
    for (const [part, base, r] of [
      [arm, -0.257, 0.082],
      [elbow, -0.248, 0.06],
      [shin, -0.356, 0.065],
    ]) {
      for (let i = 0; i < 5; i++)
        rings(part, i === 1 || i === 4 ? trim : coat, [
          [base + i * 0.018, r + i * 0.001],
          [base + (i + 1) * 0.018, r + (i + 1) * 0.001],
        ])
    }
    if (demon)
      for (let f = 0; f < 4; f++)
        lock(
          elbow,
          0xe5ceae,
          [0, -0.335, (f - 1.5) * 0.019],
          [0.04 * side, -0.433, (f - 1.5) * 0.03],
          [0, -0.53, (f - 1.5) * 0.035],
          0.011,
          0.01,
        )
  }
  // Layered wrap collar with a knotted cord and two brass toggles.
  for (let i = 0; i < 5; i++)
    rings(body, i === 4 ? trim : i % 2 ? coat : ink, [
      [0.431 + i * 0.015, 0.113, 0.129],
      [0.458 + i * 0.015, 0.119, 0.13],
    ])
  if (hero.role !== 'survivor')
    for (let j = 0; j < 3; j++) {
      const y = 0.379 - j * 0.05
      seam(
        body,
        trim,
        [
          [-0.101, y, 0.147],
          [0, y - 0.028, 0.17],
          [0.101, y, 0.147],
        ],
        0.004,
      )
      ball(body, brass, 0, y - 0.026, 0.171, 0.014, 0.011, 0.008)
    }
  const fringe = hero.role ? tailoring(s, rig, hero, trim) : null
  s.bake()
  const walk = strideDriver(rig)
  let clock = 0
  function animate(dt, speed = 0, jump = false, clip = -1, motion) {
    clock += dt
    if (fringe) {
      const follow = 1 - Math.exp(-dt * 10)
      fringe.rotation.x +=
        (-0.22 * head.rotation.x + 0.032 * Math.sin(clock * 3) - fringe.rotation.x) * follow
      fringe.rotation.z +=
        (-0.16 * head.rotation.y + 0.025 * Math.cos(clock * 2.8) - fringe.rotation.z) * follow
    }
    walk(dt, speed, jump, clip, motion)
    if (!rig.directed) face(clock, false, 0)
    const lag = 1 - Math.exp(-9 * dt)
    tail.rotation.x +=
      (0.067 * Math.sin(clock * 2) + Math.min(0.62, speed * 0.11) - tail.rotation.x) * lag
    tail.rotation.y += (0.09 * Math.sin(clock * 3) - tail.rotation.y) * lag
    tail.rotation.z += (-0.22 * body.rotation.y - tail.rotation.z) * lag
  }
  return {
    actor,
    role: hero.role,
    rig,
    face,
    animate,
    size,
    name,
    id: name.toLowerCase(),
    clips,
    color: trim,
    transform() {},
    dispose() {
      actor.removeFromParent()
      const owned = new Set()
      actor.traverse((o) => {
        if (o.isMesh) {
          owned.add(o.geometry)
          owned.add(o.material)
        }
      })
      owned.forEach((o) => o.dispose())
    },
  }
}

// Text-paced jaw and brows. Punctuation introduces actual rests, and
// listening actors follow the speaker independently of the talk cycle.
export function perform(model, t, { age = 0, speaker, line = '', beat, dt = 1 / 60 }, index = 0) {
  const { rig, face, name } = model
  if (!face) return
  if (model.role) {
    rig.directed = true
    return actRole(model, t + index * 0.78, { age, speaker, line, beat, dt })
  }
  const speaking = speaker === name
  const phase = t + index * 0.78
  const at = age * 15.5
  const syllable = line[Math.floor(at)]
  const voice = speaking && syllable && !/[\s.,!?…—]/.test(syllable)
  const mouth = voice ? 0.27 + 0.68 * (0.5 + 0.5 * Math.sin(at * 2.02)) : 0
  const alarm = beat.id === 'blast' || name === 'Shinobi' || beat.id === 'question-8'
  const accent = Math.sin(Math.min(1, age / 0.89) * Math.PI)
  const reacting = alarm || speaking
  const target = [
    mouth,
    alarm ? 0.95 : speaking && line.includes('!') ? 0.77 : 0.06,
    speaking ? 0.16 : 0.04,
    alarm ? 1 : 0,
    reacting ? 0 : Math.sin(phase) * 0.5,
    reacting ? 1 : 0,
  ]
  const state = (rig.expression ??= target.map(() => 0))
  for (let i = 0; i < target.length; i++)
    state[i] += (target[i] - state[i]) * (1 - Math.exp(-dt * (i ? 10 : 29)))
  const [open, tension, concern, widen, gaze, weight] = state
  face(phase, false, 0, {
    open,
    tension,
    concern,
    widen,
    gaze,
  })
  rig.head.rotation.x += 0.077 + 0.036 * Math.sin(phase * 1.85) + weight * 0.083 * accent
  rig.head.rotation.y += 0.23 * gaze + weight * 0.06 * Math.sin(phase * 4)
  rig.head.rotation.z += 0.045 * Math.cos(phase * 2)
  rig.body.rotation.x += 0.077 * weight + accent * 0.056 * weight
  rig.body.rotation.y += weight * 0.087 * Math.cos(phase * 1.7)
  for (const { s, elbow, arm } of rig.limbs) {
    const gesture = weight * (alarm || s === 1 ? 1 : 0.24)
    arm.rotation.x -= gesture * (0.36 + 0.48 * accent)
    arm.rotation.z += s * gesture * (0.15 + 0.11 * accent)
    elbow.rotation.x -= gesture * (0.83 + 0.32 * Math.sin(phase * 3))
  }
}
