import { blocksView } from './follow.js'
import { advanceDuty, behindOffice, clearDuty, dutyRoster } from './duty.js'
import { courtX, departments } from './precinct.js'
import { shopActivity, shopRoute } from './shopLife.js'
import { workday } from './workday.js'
import { cuts, costumeMaterial, portrait, wardrobe } from './tailor.js'
import {
  occupation,
  onBreak,
  shopProfile,
  homeProfile,
  streetProfile,
  routeTime,
  period,
} from './routine.js'
import * as T from 'three'
import { axis, streetHeight, rings, walkable } from './route.js'
import { gold, cream, iron, pi } from './kit.js'

export function neighbourhood() {
  const routes = []
  function lane(x, z, dx, dz, count, roles) {
    const length = Math.hypot(dx, dz)
    for (let i = 0; i < count; i++)
      routes.push({
        x,
        z,
        dx,
        dz,
        length,
        phase: (i + 0.34) / count,
        role: roles[i % roles.length],
      })
  }
  for (const s of [-1, 1]) {
    lane(13.46 * s, 1, 0, 73, 6, ['merchant', 'porter', 'sailor', 'passenger'])
    lane(31 * s, 2, 0, 69, 5, ['carpenter', 'sailor', 'carpenter'])
    lane(49 * s, 2, 0, 69, 5, ['merchant', 'passenger', 'sailor'])
    lane(71 * s, 1, 0, 73, 5, ['carpenter', 'merchant', 'passenger'])
    lane(89 * s, 2, 0, 67, 4, ['passenger', 'porter'])
    lane(109 * s, 2, 0, 72, 4, ['sailor', 'carpenter'])
  }
  for (const z of [5, 38, 69]) lane(-9, z + 0.78, 18, 0, 2, ['passenger', 'merchant'])
  lane(-92, 80, 186, 0, 14, ['carpenter', 'porter', 'sailor', 'passenger'])
  lane(-62, 86, 39, 0, 5, ['carpenter', 'porter'])
  lane(25, 88, 30, 0, 4, ['passenger', 'sailor'])
  for (const { radius } of [...rings, { radius: 242 }]) {
    const count = Math.round(radius * 0.25)
    for (let j = 0; j < count; j++)
      routes.push({
        radius,
        phase: (j + 0.23) / count,
        role: ['merchant', 'porter', 'passenger', 'sailor', 'carpenter'][j % 5],
      })
  }
  return routes
}

export function patrol(route, t, idx, out = {}) {
  const speed = 1.05 + (idx % 5) * 0.098
  if (route.radius) {
    const r = route.radius
    const dir = idx % 2 ? 1 : -1
    const a = 2 * pi * route.phase + (dir * t * 1.19) / r
    out.x = Math.sin(a) * (r + dir * 0.76)
    out.z = axis + Math.cos(a) * (r + dir * 0.76)
    out.yaw = a + (dir * pi) / 2
    out.gait = 1
  } else {
    const span = route.length / speed + 2.4
    const u = (t + route.phase * span * 2) % (span * 2)
    const v = u % span
    const along = Math.min(1, (v * speed) / route.length)
    const direction = u < span ? 1 : -1
    const phase = direction === 1 ? along : 1 - along
    const turn = T.MathUtils.smoothstep(v, span - 1.85, span)
    const shift = 0.59 * direction * Math.cos(pi * turn)
    out.x = route.x + phase * route.dx + (shift * route.dz) / route.length
    out.z = route.z + phase * route.dz - (shift * route.dx) / route.length
    out.yaw = Math.atan2(route.dx, route.dz) + (direction < 0 ? pi : 0) + pi * turn
    out.gait = Math.min(1, v * 3, Math.max(0, (span - 2.4 - v) * 3))
  }
  out.y = streetHeight(out.x, out.z)
  return out
}

function rig(index, role, close = false, civic = false) {
  let seed = index * 797 + 234
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const choose = (xs) => xs[Math.floor(random() * xs.length)]
  const hair = choose([0x2f2331, 0x6a3925, 0xc18037, 0x462d23, 0x293550, 0x90372e])
  const skin = choose([0xf6bb89, 0xc17751, 0xe29865, 0x93523a, 0xffc796])
  const uniform = role === 'watch'
  const dye = uniform
    ? 0x17437d
    : choose([0x137d77, 0x3876a6, 0xbb4a3c, 0xa44b6d, 0x7e74a7, 0xd98b32, 0x417060])
  const worker = role === 'carpenter' || role === 'porter'
  const sailor = role === 'sailor' || uniform
  const apron = role === 'merchant'
  const shirt = sailor ? cream : worker ? choose([cream, dye, iron]) : dye
  const belt = 0x542c27
  const trousers = choose([0x25354b, 0x574437, 0x334955, 0x372942])
  const broad = worker
    ? 1.04 + random() * 0.387 + (index % 3 === 2 ? 0.21 : 0)
    : 0.79 + random() * 0.23 + (index % 7 === 0 ? 0.145 : 0)
  const pieces = []
  const root = new T.Object3D()
  root.scale.setScalar((worker ? 0.963 : 0.906) + random() * 0.143)
  function joint(parent, x, y, z) {
    const bone = new T.Object3D()
    bone.position.set(x, y, z)
    parent.add(bone)
    return bone
  }
  function shape(parent, geometry, color, x, y, z, w, h, d, rz = 0, rx = 0) {
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, 0, rz))
    m.scale(new T.Vector3(w, h, d)).setPosition(x, y, z)
    pieces.push({ parent, geometry, color: new T.Color(color), m })
  }
  const oval = (p, c, ...v) => shape(p, 'oval', c, ...v)
  const tube = (p, c, ...v) => shape(p, 'tube', c, ...v)
  const box = (p, c, ...v) => shape(p, 'box', c, ...v)
  const hips = joint(root, 0, 0.89, 0),
    chest = joint(hips, 0, 0.04, 0)
  const head = joint(chest, 0, 0.67, 0.008)
  const limbs = []
  const tools = { joint, shape, oval, tube, box }
  const look = {
    index,
    profile: index % 6,
    uniform,
    worker,
    apron,
    sailor,
    dye,
    skin,
    hair,
    shirt,
    belt,
    trousers,
    close,
    broad,
  }
  const coat = wardrobe(tools, { ...look, chest, hips })
  if (uniform) {
    for (const side of [-1, 1]) {
      box(chest, dye, side * 0.172, 0.49, 0.031, 0.136, 0.041, 0.223)
      for (let i = -1; i <= 1; i++)
        box(chest, gold, side * 0.164, 0.515, 0.04 + i * 0.044, 0.118, 0.014, 0.013)
    }
    shape(chest, close ? 'wave' : 'oval', dye, 0, 0.401, 0.189, 0.065, 0.237, 0.026, 0.13)
    box(chest, dye, 0.137, 0.356, 0.154, 0.074, 0.039, 0.018)
    for (let i = -1; i <= 1; i++)
      box(chest, gold, 0.137 + i * 0.017, 0.357, 0.17, 0.009, 0.028, 0.008)
  }
  if (civic && close) {
    // Individually fastened shoulder cords, chain and lapel insignia.
    const accent = [0xefbc43, 0xeb6452, 0x6bd2d4][index % 3]
    if (sailor) {
      for (let j = 0; j < 9; j++) {
        const t = j / 8
        oval(
          chest,
          j % 2 ? gold : cream,
          -0.193 + 0.125 * t,
          0.455 - 0.128 * Math.sin(t * Math.PI * 0.85),
          0.119 + 0.058 * t,
          0.023,
          0.026,
          0.022,
        )
      }
      oval(chest, iron, -0.077, 0.393, 0.183, 0.054, 0.055, 0.017)
      oval(chest, accent, -0.077, 0.394, 0.194, 0.037, 0.039, 0.012)
      for (const s of [-1, 1]) {
        box(chest, dye, s * 0.084, 0.406, -0.119, 0.17, 0.18, 0.037)
        box(chest, cream, s * 0.084, 0.332, -0.143, 0.151, 0.009, 0.009)
      }
    }
    if (worker) {
      // Set of brass gauges and a dark leather keeper on the tool belt.
      for (const s of [-1, 1]) {
        box(hips, belt, s * 0.164, 0.054, 0.105, 0.069, 0.129, 0.064)
        oval(hips, gold, s * 0.164, 0.087, 0.141, 0.024, 0.024, 0.013)
      }
      if (role === 'carpenter') {
        for (const s of [-1, 1]) {
          shape(head, 'hoop', belt, s * 0.077, 0.222, 0.139, 0.137, 0.132, 0.038)
          oval(head, 0x29586a, s * 0.077, 0.222, 0.146, 0.116, 0.11, 0.033)
          oval(head, 0xabe1ee, s * 0.077 - 0.021, 0.242, 0.164, 0.045, 0.018, 0.003)
        }
        box(head, gold, 0, 0.222, 0.153, 0.056, 0.019, 0.02)
      }
    }

    if (uniform) {
      // Rank bars on a folded lapel, brass buttons and a belt pouch.
      for (const s of [-1, 1]) {
        box(chest, dye, s * 0.086, 0.439, 0.158, 0.054, 0.203, 0.031, -s * 0.49)
        for (let j = 0; j < 3; j++)
          oval(chest, gold, s * 0.079, 0.116 + j * 0.071, 0.167, 0.028, 0.029, 0.017)
      }
      box(hips, belt, 0.16, 0.038, 0.128, 0.114, 0.137, 0.086)
      box(hips, 0x96552f, 0.16, 0.079, 0.17, 0.118, 0.061, 0.022)
      oval(hips, gold, 0.16, 0.064, 0.185, 0.024, 0.024, 0.014)
    } else if (role === 'passenger') {
      // Leather mailbag with a folded flap and a wax seal.
      box(chest, belt, 0.013, 0.273, 0.185, 0.051, 0.61, 0.026, -0.61)
      box(hips, belt, -0.15, 0.021, 0.144, 0.236, 0.198, 0.092)
      box(hips, 0xa55b35, -0.15, 0.062, 0.194, 0.242, 0.102, 0.023)
      oval(hips, gold, -0.15, 0.039, 0.218, 0.052, 0.051, 0.023)
      if (index % 2 === 0) {
        for (const s of [-1, 1])
          shape(head, 'hoop', iron, 0.084 * s, 0.114, 0.174, 0.137, 0.123, 0.021)
        box(head, iron, 0, 0.122, 0.177, 0.053, 0.011, 0.012)
      }
    } else if (worker) {
      for (const s of [-1, 1])
        box(chest, 0xa56739, s * 0.138, 0.286, 0.16, 0.044, 0.423, 0.036, -s * 0.127)
      if (role === 'porter') {
        for (const s of [-1, 1]) box(chest, iron, s * 0.221, 0.042, 0.37, 0.032, 0.419, 0.497)
        box(chest, cream, 0, 0.068, 0.617, 0.165, 0.112, 0.016)
        oval(chest, 0xba3532, 0.046, 0.061, 0.631, 0.061, 0.061, 0.013)
      }
    }
  }
  const { eyes, mouth, brows, hairTie, pupils } = portrait(tools, { ...look, head })
  for (const s of [-1, 1]) {
    const arm = joint(chest, s * 0.239 * broad, 0.437, 0)
    arm.rotation.z = s * 0.124
    const fore = joint(arm, 0, -0.315, 0)
    const muscle = worker ? 0.162 : 0.113
    shape(arm, close ? 'limb' : 'oval', skin, 0, -0.157, 0, muscle, 0.39, muscle)
    const wide = worker ? 0.19 : 0.137
    shape(
      arm,
      close ? 'sleeve' : 'tube',
      coat,
      0,
      worker ? -0.047 : -0.097,
      0,
      wide,
      worker ? 0.258 : 0.369,
      wide,
    )
    tube(
      arm,
      worker ? iron : cream,
      0,
      worker ? -0.144 : -0.252,
      0,
      wide * 0.946,
      0.042,
      wide * 0.971,
    )
    shape(fore, close ? 'limb' : 'oval', skin, 0, -0.144, 0, muscle * 0.943, 0.381, muscle * 0.94)
    tube(fore, worker ? belt : cream, 0, -0.243, 0, 0.119, 0.068, 0.127)
    oval(fore, skin, 0, -0.336, 0.018, 0.115, 0.161, 0.13)
    if (close) {
      if (!worker && index % 2) {
        for (let i = 0; i < 3; i++)
          tube(
            arm,
            i === 1 ? dye : cream,
            0,
            -0.105 + i * 0.033,
            0,
            wide * 1.038,
            0.017,
            wide * 1.034,
          )
      } else {
        oval(arm, iron, s * wide * 0.481, -0.06, 0.012, 0.027, 0.093, 0.089)
        oval(arm, gold, s * wide * 0.516, -0.06, 0.012, 0.026, 0.066, 0.061)
        oval(arm, dye, s * wide * 0.57, -0.06, 0.012, 0.023, 0.045, 0.04)
      }
      for (let j = -1; j <= 2; j++)
        oval(fore, skin, 0, -0.389 - 0.011 * Math.cos(j), j * 0.026, 0.071, 0.095, 0.027)
      oval(fore, skin, -s * 0.046, -0.337, 0.063, 0.045, 0.086, 0.048, -s * 0.31)
      tube(fore, gold, 0, -0.227, 0, 0.124, 0.018, 0.128)
      tube(arm, gold, 0, worker ? -0.116 : -0.22, 0, wide, 0.009, wide)
    }
    if (close && worker) {
      for (let j = 0; j < 5; j++) {
        tube(
          fore,
          j % 2 ? 0xb39076 : cream,
          0,
          -0.132 - j * 0.021,
          0,
          0.147 - j * 0.004,
          0.023,
          0.149 - j * 0.004,
          0.076 * Math.sin(j + index),
        )
      }
      for (let j = 0; j < 4; j++)
        oval(arm, 0x944934, s * 0.071, -0.208 - 0.012 * j, 0.03, 0.018, 0.006, 0.042, 0, -0.466)
    }
    const thigh = joint(hips, 0.113 * s * broad, -0.018, 0)
    const knee = joint(thigh, 0, -0.394, 0)
    shape(
      thigh,
      close ? 'leg' : 'tube',
      trousers,
      0,
      -0.181,
      0,
      worker ? 0.238 : 0.192,
      0.476,
      0.222,
    )
    oval(thigh, trousers, 0, -0.378, 0, 0.174, 0.18, 0.179)
    shape(knee, close ? 'leg' : 'tube', trousers, 0, -0.131, 0, 0.177, 0.36, 0.185)
    tube(knee, belt, 0, -0.318, 0, 0.161, 0.21, 0.178)
    tube(knee, worker ? 0x9f653c : trousers, 0, -0.231, 0, 0.185, 0.069, 0.201)
    const foot = joint(knee, 0, -0.404, 0)
    oval(foot, belt, 0, 0, 0.054, 0.184, 0.137, 0.318)
    box(foot, 0x251a21, 0, -0.047, 0.056, 0.176, 0.038, 0.283)
    if (close)
      for (let j = 0; j < 3; j++)
        box(foot, 0xcaa577, 0, 0.061 - j * 0.008, 0.066 + j * 0.033, 0.148, 0.012, 0.016)
    limbs.push({ s, thigh, knee, arm, fore, foot })
  }
  const hands = workday(tools, limbs, role, close, dye)
  if (role === 'porter') {
    box(chest, 0x975d31, 0, 0.043, 0.373, 0.67, 0.4, 0.416)
    for (let j = 0; j < 3; j++) box(chest, 0xe5aa6e, 0, -0.08 + j * 0.132, 0.59, 0.66, 0.105, 0.033)
  }
  const moving = [head, chest, ...limbs.flatMap(({ arm, fore }) => [arm, fore])]
  const previous = moving.map(() => new T.Quaternion())
  let posed
  function pose(t, p, seated = false) {
    const task = p.task ?? 'walk'
    const localTime = t + index * 1.31
    const wave = (p.stride ?? t * 6.2) / root.scale.x + index * 43
    root.position.set(p.x, p.y, p.z)
    // Take the short way around when facing a speaker or returning to the route.
    if (p.lastPose === undefined || t - p.lastPose > 0.38) p.heading = p.yaw
    const delta = p.yaw - p.heading
    const lag = Math.exp(-Math.max(0, t - (p.lastPose ?? t)) * (p.talking ? 14 : 9))
    p.heading += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - lag)
    p.lastPose = t
    root.rotation.y = p.heading
    const speaking = p.talking || p.speech ? 1 : 0
    const work = 1 - p.gait
    const beat = Math.sin(t * 3.4 + index)
    const rest = task === 'drink' ? 1 : 0
    const sip = rest * (0.5 + 0.5 * Math.sin(t * 1.68 + index)) ** 3
    const watch = p.shift === 3 && !speaking && !rest
    brows.position.y = 0.171 + speaking * (0.006 + 0.009 * Math.sin(t * 4.16 + index))
    brows.rotation.z = speaking * 0.069 * Math.sin(t * 1.73)
    mouth.scale.x = 1 + (p.speech ? 0.27 * Math.sin(t * 9.6) : 0)
    const working = work * (1 - speaking) * (1 - rest) * (watch ? 0.25 : 1)
    const attending = [
      'write',
      'stamp',
      'read',
      'paint',
      'knead',
      'plane',
      'splice',
      'hammer',
      'stitch',
      'pour',
    ].includes(task)
    const lean =
      working * (attending ? 0.153 + 0.043 * beat : task === 'brace' ? 0.176 : 0.044 + 0.027 * beat)
    const surprise = p.mood === 'news' ? 1 : 0
    const smile = p.mood === 'welcome' || p.mood === 'the mandolin'
    brows.position.y += 0.021 * surprise + 0.005 * Number(smile)
    mouth.position.y = 0.013 - (p.speech ? 0.004 * (1 + Math.sin(t * 13.8)) : 0.0)
    mouth.rotation.z = 0.038 * Math.sin(index) + 0.065 * Number(smile) * Math.sin(t * 2.13)
    mouth.scale.x *= smile ? 1.23 : surprise ? 0.83 : 1
    head.rotation.z = speaking * (0.06 * Math.sin(localTime * 1.23) + 0.063 * surprise)
    // Swimming pitches the pelvis and splays the thighs. Restore the
    // land pose before applying any motion on this frame.
    hips.rotation.x = 0
    hips.rotation.y = -Math.cos(wave) * 0.057 * p.gait
    chest.rotation.z = -0.042 * Math.cos(wave) * p.gait + 0.033 * Math.sin(localTime) * work
    hips.position.y = 0.886 - 0.027 * Math.cos(wave) ** 2 * p.gait - 0.046 * lean
    hips.position.x = 0.025 * Math.cos(wave) * p.gait
    chest.rotation.y = Math.cos(wave) * 0.117 * p.gait + working * 0.074 * beat - hips.rotation.y
    chest.rotation.x = lean + 0.014 * Math.sin(t * 2) + p.gait * 0.031
    chest.position.y = 0.04 + 0.005 * Math.sin(t * 2.2 + index)
    hips.rotation.z = 0.025 * Math.sin(wave) * p.gait + 0.016 * work * Math.sin(localTime * 1.67)
    hips.position.x += 0.024 * work * Math.sin(localTime * 1.67)
    const glance = Math.sin(Math.floor(localTime * 1.23) * 2.31)
    pupils.position.x = 0.0043 * glance + 0.007 * (p.look ?? 0)
    pupils.position.y = attending ? -0.0034 : 0.0017 * Math.sin(localTime)
    brows.scale.x = 1 - 0.05 * surprise + 0.018 * beat
    head.rotation.y = speaking ? 0.035 * beat : Math.sin(t * 1.1 + index) * 0.214 + (p.look ?? 0)
    head.rotation.x =
      (attending ? 0.216 : task === 'lookout' ? -0.17 : lean * 0.57) -
      sip * 0.174 +
      speaking * 0.058 * Math.sin(t * 5.1)
    hairTie.rotation.x = 0.08 * beat + 0.1 * p.gait * Math.sin(wave - 0.53)
    hairTie.rotation.z = 0.122 * Math.sin(0.98 * t + index) + 0.043 * Math.sin(wave)
    eyes.scale.y =
      (1 + surprise * 0.17) *
      Math.max(0.055, Math.min(1, Math.abs(((t + index * 0.67) % 4.18) - 0.12) * 12))
    const phrase = 0.5 + 0.5 * Math.sin(localTime * 3.41 + 0.63 * Math.cos(t * 6.7))
    const syllable =
      Math.max(0, Math.sin(t * 18.1 + 1.27 * Math.sin(t * 5.1)) * 0.48 + 0.44) *
      (0.51 + 0.49 * phrase)
    mouth.scale.y = 1 + (p.speech ? syllable * 5.92 : surprise * 0.43)
    if (p.speech) {
      mouth.scale.x *= 1 - 0.21 * syllable
      head.rotation.x += 0.042 * phrase
      brows.position.y += 0.007 * syllable
    }
    for (const { s, arm, fore, thigh, knee, foot } of limbs) {
      // Solve the two leg lengths against a moving contact and a lifted return.
      const phase = (((wave + (s < 0 ? Math.PI : 0)) % (Math.PI * 2)) + 2 * pi) % (2 * pi)
      const step = phase / Math.PI
      const travel = step < 1 ? 1 - 2 * step : -Math.cos((step - 1) * Math.PI)
      const height = step < 1 ? 0 : 0.113 * Math.sin((step - 1) * Math.PI)
      const dz = 0.285 * travel * p.gait
      const dy = hips.position.y - 0.089 - height * p.gait
      const bend = Math.acos(
        T.MathUtils.clamp(
          (dy * dy + dz * dz - 0.394 ** 2 - 0.404 ** 2) / (2 * 0.394 * 0.404),
          -1,
          1,
        ),
      )
      thigh.rotation.z = 0
      thigh.rotation.x = -Math.atan2(dz, dy) - bend * 0.502
      knee.rotation.x = bend
      foot.rotation.x =
        -knee.rotation.x - thigh.rotation.x + 0.36 * height * p.gait * Math.sin(wave * 2)
      arm.rotation.x = role === 'porter' ? -0.19 : 0.379 * travel * p.gait
      fore.rotation.x = role === 'porter' ? -1.23 : -0.247 + 0.11 * travel * p.gait
      arm.rotation.z = s * 0.124
      arm.rotation.y = 0
    }
    hands(task, localTime, lean, wave, sip)
    if (p.sitting) {
      const bend = p.sitting
      hips.position.y = T.MathUtils.lerp(hips.position.y, 0.599, bend)
      chest.rotation.x += 0.19 * Math.sin(Math.PI * bend)
      for (const { thigh, knee, foot, arm, fore } of limbs) {
        thigh.rotation.x = T.MathUtils.lerp(thigh.rotation.x, -1.46, bend)
        knee.rotation.x = T.MathUtils.lerp(knee.rotation.x, 1.51, bend)
        foot.rotation.x = T.MathUtils.lerp(foot.rotation.x, -0.05, bend)
        arm.rotation.x = T.MathUtils.lerp(arm.rotation.x, -0.37, bend)
        fore.rotation.x = T.MathUtils.lerp(fore.rotation.x, -0.89, bend)
      }
    }
    if (p.chair) {
      hips.position.y = 0.589
      for (const { thigh, knee, foot } of limbs) {
        thigh.rotation.x = -1.47
        knee.rotation.x = 1.514
        foot.rotation.x = -0.044
      }
      head.rotation.y += p.glance
    }
    if (seated) {
      hips.position.y = 0.19
      for (const { thigh, knee, arm, fore } of limbs) {
        thigh.rotation.x = -1.43
        knee.rotation.x = 1.44
        arm.rotation.x = -0.41
        fore.rotation.x = -0.72
      }
    }
    if (p.run || p.air) {
      const run = p.run || 0,
        air = p.air || 0
      chest.rotation.x += run * 0.18 + air * 0.14
      hips.position.y += 0.054 * run * Math.abs(Math.sin(wave))
      for (const { s, thigh, knee, arm, fore, foot } of limbs) {
        const cycle = s * Math.cos(wave)
        const blend = (v, goal) => v * (1 - air) + goal * air
        thigh.rotation.x = blend(thigh.rotation.x - 0.27 * run * cycle, s > 0 ? -1.14 : 0.13)
        knee.rotation.x = blend(
          knee.rotation.x + 0.38 * run * Math.max(0, cycle),
          s > 0 ? 1.32 : 0.88,
        )
        foot.rotation.x = blend(foot.rotation.x, 0.41)
        arm.rotation.x = blend(arm.rotation.x + 0.5 * run * cycle, s > 0 ? 0.88 : -0.93)
        arm.rotation.z += s * 0.52 * air
        fore.rotation.x = blend(fore.rotation.x - 0.84 * run, -0.51)
      }
    }
    if (p.swimmer) {
      const { cycle, motion, entry } = p.swimmer
      const roll = Math.sin(cycle) * motion
      const tilt = 0.12 + 1.22 * motion
      hips.position.set(0, -0.567 + 0.486 * motion + 0.038 * Math.sin(cycle * 2) + entry * 0.7, 0)
      hips.rotation.set(tilt + 0.22 * entry, 0, 0.14 * roll)
      chest.rotation.set(-0.058, 0.056 * roll, 0.32 * roll)
      head.rotation.set(-tilt * 0.74, -0.56 * Math.max(0, roll), -0.24 * roll)
      hairTie.rotation.x = motion * 1.21
      for (const { s, arm, fore, thigh, knee, foot } of limbs) {
        // A half turn separates the arms. Recover with a high elbow, then
        // extend past the head and pull down underneath the chest.
        const a = cycle + (s < 0 ? Math.PI : 0)
        const reach = Math.cos(a),
          recovery = Math.max(0, Math.sin(a))
        const paddle = 0.32 * Math.sin(a + 1.2)
        arm.rotation.set(-0.52 + paddle, 0, s * (1.13 + 0.23 * Math.cos(a)))
        const stroke = new T.Quaternion().setFromEuler(
          new T.Euler(-Math.PI - a, 0, s * (0.18 + 0.59 * recovery)),
        )
        arm.quaternion.slerp(stroke, motion)
        fore.rotation.x =
          -(0.67 + Math.sin(a) * 0.22) * (1 - motion) +
          motion * (-1.17 * recovery + 0.61 * Math.max(0, -Math.sin(a)))
        thigh.rotation.x = -0.36 * (1 - motion) + 0.245 * Math.sin(3 * a)
        thigh.rotation.z = s * (0.17 - 0.1 * motion)
        knee.rotation.x = 0.18 + 0.38 * Math.max(0, Math.sin(3 * a - 0.81)) + 0.26 * (1 - motion)
        foot.rotation.x = 0.38 + 0.12 * reach
      }
    }
    if (close) {
      head.rotation.y += Math.sin(delta) * 0.197
      head.rotation.z += 0.036 * Math.sin(localTime * 1.19)
      eyes.scale.y *= smile ? 0.84 : attending ? 0.88 : 1
      brows.rotation.z += 0.037 * Math.sin(localTime * 2.49)
      const blend =
        posed === undefined || t - posed > 0.32 ? 1 : 1 - Math.exp(-Math.max(0, t - posed) * 16)
      for (let i = 0; i < moving.length; i++) {
        const q = moving[i].quaternion
        q.copy(previous[i].slerp(q, blend))
      }
      posed = t
    }
    root.updateMatrixWorld()
  }
  return { pieces, pose, height: root.scale.x }
}

// Bake seated and indoor poses into the surrounding static prop batch.
export function resident(k, role, index, x, y, z, seated = false) {
  const actor = rig(index, role)
  actor.pose(0, { x, y, z, yaw: 0, gait: 0 }, seated)
  const matrix = new T.Matrix4(),
    pos = new T.Vector3(),
    rotation = new T.Quaternion(),
    scale = new T.Vector3()
  const angles = new T.Euler()
  for (const p of actor.pieces) {
    matrix.multiplyMatrices(p.parent.matrixWorld, p.m).decompose(pos, rotation, scale)
    angles.setFromQuaternion(rotation, 'YXZ')
    k.part(
      p.geometry === 'oval' ? 'ball' : p.geometry === 'tube' ? 'post' : 'box',
      p.color,
      pos.x,
      pos.y,
      pos.z,
      scale.x,
      scale.y,
      scale.z,
      angles.y,
      angles.x,
      angles.z,
    )
  }
}

export function railPassengers(train, coach) {
  const group = new T.Group()
  train.add(group)
  const batch = batches(group, true)
  const seats = [-1, 1].map((s) => ({
    actor: rig(532 + s, s > 0 ? 'sailor' : 'merchant', true),
    x: -coach + s * 3.41,
    y: 2.54,
    z: s * 1.37,
    yaw: s > 0 ? pi : 0,
    gait: 0,
    chair: true,
    glance: 0,
    task: s > 0 ? 'read' : 'drink',
  }))
  return (t, near) => {
    group.visible = near
    if (!near) return
    batch.clear()
    for (const person of seats) {
      person.glance = Math.sin(t * 0.79 + person.z) * 0.17
      batch.draw(person.actor, t, person)
    }
    batch.flush()
  }
}

function batches(scene, inside = false, street = false) {
  const shapes = {
    ...cuts(),
    oval: new T.SphereGeometry(0.5, inside ? 19 : 10, inside ? 13 : 8),
    tube: new T.CylinderGeometry(0.5, 0.434, 1, inside ? 22 : 12),
    box: new T.BoxGeometry(),
    hoop: new T.TorusGeometry(0.5, 0.039, 6, 22),
  }
  if (street) shapes.distantOval = new T.SphereGeometry(0.5, 7, 5)
  const material = costumeMaterial()
  const groups = []
  const matrix = new T.Matrix4()
  for (const [type, shape] of Object.entries(shapes)) {
    const mesh = new T.InstancedMesh(
      shape,
      material,
      inside
        ? type === 'oval'
          ? 1150
          : 320
        : ['distantOval', 'oval', 'box', 'tube'].includes(type)
          ? 4600
          : type === 'lock'
            ? 600
            : 128,
    )
    mesh.frustumCulled = false
    mesh.receiveShadow = true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count = 0
    scene.add(mesh)
    groups.push(mesh)
    shapes[type] = mesh
  }
  const contact = new T.InstancedMesh(
    new T.CircleGeometry(0.377, 18),
    new T.MeshBasicMaterial({
      color: 0x36211e,
      transparent: true,
      opacity: 0.243,
      depthWrite: false,
    }),
    inside ? 6 : 100,
  )
  contact.frustumCulled = false
  scene.add(contact)
  return {
    clear() {
      for (const mesh of groups) mesh.count = 0
      contact.count = 0
    },
    draw(actor, t, p, distant = false) {
      actor.pose(t, p)
      p.height = actor.height
      for (const part of actor.pieces) {
        if (!part.parent.visible) continue
        const mesh =
          distant && part.geometry === 'oval' ? shapes.distantOval : shapes[part.geometry]
        if (mesh.count >= mesh.instanceMatrix.count) continue
        mesh.setMatrixAt(mesh.count, matrix.multiplyMatrices(part.parent.matrixWorld, part.m))
        mesh.setColorAt(mesh.count++, part.color)
      }
      if (!p.swimmer && !p.chair && !p.sitting && contact.count < contact.instanceMatrix.count)
        contact.setMatrixAt(
          contact.count++,
          matrix.makeRotationX(-pi / 2).setPosition(p.x, p.y + 0.044 - (p.altitude ?? 0), p.z),
        )
    },
    flush() {
      contact.instanceMatrix.needsUpdate = true
      for (const mesh of groups)
        if (mesh.count) {
          for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
            attr.clearUpdateRanges()
            attr.addUpdateRange(0, mesh.count * attr.itemSize)
            attr.needsUpdate = true
          }
        }
    },
  }
}

export function shopkeeper(scene, plan) {
  const profile = homeProfile(plan.address)
  const actor = rig(plan.address.id + 524, profile.role, true)
  const batch = batches(scene, true)
  const counter = plan.blocks.find((b) => b.type === 'counter')
  const booth = plan.blocks.find((b) => b.type === 'booth' || b.type === 'lounge')
  const guests = booth
    ? [-1, 1].map((s, i) => {
        const cafe = booth.type === 'booth'
        return {
          actor: rig(1203 + plan.address.id * 2 + i, i ? 'passenger' : 'sailor', true),
          x: booth.x + s * (cafe ? 0.583 : 1.127),
          y: 0.017,
          z: booth.z - (cafe ? 0.18 : 0),
          yaw: cafe ? -s * 0.367 : (-s * pi) / 2,
          chair: true,
          gait: 0,
          side: s,
        }
      })
    : []
  const route = shopRoute(plan)
  const customer = {
    profile: shopProfile(plan.address, false),
    actor: rig(3109 + plan.address.id * 5, plan.address.id % 3 ? 'passenger' : 'sailor', true),
    y: 0.015,
  }
  const helper = {
    profile: shopProfile(plan.address, true),
    actor: rig(6237 + plan.address.id * 7, profile.role, true),
    ...route.helper,
    y: 0.015,
    gait: 0,
  }
  let pause = 0
  const facing = plan.keeper.yaw
  const span = Math.max(counter.w, counter.d) * 0.212
  let previous = 0,
    elapsed = 0
  const p = { ...plan.keeper, y: 0.015, yaw: 0, gait: 0, profile }
  return (camera, t, conversation) => {
    const phase = period(t)
    p.talking = conversation.active?.profile === profile
    p.speech = p.talking && conversation.speaking
    p.rest = onBreak(profile, t)
    p.shift = phase
    if (!p.talking && !p.rest) elapsed += Math.min(0.08, t - previous)
    if (conversation.active?.profile === customer.profile)
      pause += Math.max(0, Math.min(t - previous, 0.12))
    previous = t
    const u = (elapsed + (profile.index % 3)) % 16
    const left = T.MathUtils.smoothstep(u, 5.4, 7.15)
    const right = T.MathUtils.smoothstep(u, 13.4, 15.15)
    const along = span * (left - right - 0.5) * 1.65
    p.x = plan.keeper.x + along * Math.cos(facing)
    p.z = plan.keeper.z - along * Math.sin(facing)
    p.facing = facing
    p.stride =
      (span * 1.65 * (left + right + 2 * Math.floor((elapsed + (profile.index % 3)) / 16)) * pi) /
      0.57
    const travel = left * (1 - left) + right * (1 - right)
    p.gait = p.talking || p.rest ? 0 : Math.min(1, Math.sqrt(travel) * 1.98)
    const turn = (start) =>
      T.MathUtils.smoothstep(u, start - 0.43, start + 0.214) -
      T.MathUtils.smoothstep(u, start + 1.46, start + 2.25)
    p.yaw = facing + (p.talking ? 0 : Math.sin(t * 0.92) * 0.083 + (turn(5.4) - turn(13.4)) * 1.488)
    p.station = Number(left - right > 0.5)
    p.mood = p.talking ? conversation.active.mood : null
    p.task = occupation(p)
    shopActivity(route, customer, helper, p, t - pause)
    let target = p,
      range = 1.92
    batch.clear()
    for (const person of [customer, helper]) {
      const dx = (camera.position?.x ?? 1e6) - person.x,
        dz = (camera.position?.z ?? 1e6) - person.z
      const d = Math.hypot(dx, dz)
      person.talking = conversation.active?.profile === person.profile
      person.facing = Math.atan2(dx, dz)
      if (person.talking) {
        target = person
        range = 0
        person.yaw = person.facing = conversation.active.facing
        person.gait = 0
        person.speech = conversation.speaking
        person.mood = conversation.active.mood
        person.task = 'talk'
      } else {
        person.mood = null
        if (person === helper) person.speech = false
        if (d < range && d > 0.43 && roomSight(plan, camera.position, person)) {
          target = person
          range = d
        }
      }
      // Leave an unobstructed sightline when the conversation camera moves in.
      if (p.talking && Math.hypot(person.x - p.x, person.z - p.z) < 1.85) continue
      if (
        camera.position &&
        Math.hypot(person.x - camera.position.x, person.z - camera.position.z) < 0.43
      )
        continue
      batch.draw(person.actor, t, person)
    }
    batch.draw(actor, t, p)
    // Daytime visitors have a drink, compare papers, and take turns speaking.
    if (phase !== 3)
      for (const visitor of guests) {
        const beat = (t + plan.address.id + (visitor.side > 0 ? 8 : 0)) % 16
        visitor.speech = beat > 1 && beat < 4
        visitor.glance =
          -visitor.side *
          0.483 *
          T.MathUtils.smoothstep(beat, 0, 1) *
          (1 - T.MathUtils.smoothstep(beat, 4, 5))
        visitor.task = beat < 5 ? 'talk' : visitor.side < 0 ? 'drink' : 'read'
        batch.draw(visitor.actor, t, visitor)
      }
    batch.flush()
    return target
  }
}

// Test the eye line against tall fixtures before offering a conversation.
function roomSight(plan, a, b) {
  for (let i = 1; i < 6; i++) {
    const x = a.x + ((b.x - a.x) * i) / 6,
      z = a.z + ((b.z - a.z) * i) / 6
    if (
      plan.blocks.some(
        (f) => f.h > 1.46 && Math.abs(f.x - x) < f.w / 2 && Math.abs(f.z - z) < f.d / 2,
      )
    )
      return false
  }
  return true
}

// Stable identities across approaches, including when the walk changes direction.
export function population(scene) {
  const routes = neighbourhood()
  const slots = routes.map((r, i) => ({ profile: streetProfile(i, r.role), delay: 0 }))
  const library = new Map()
  const batch = batches(scene)
  const front = new T.Vector3()
  const screen = new T.Frustum()
  const view = new T.Matrix4()
  const body = new T.Sphere(new T.Vector3(), 1.53)
  let previous = 0
  return function update(camera, t, show, conversation, lens = camera) {
    batch.clear()
    const dt = Math.min(0.08, Math.max(0, t - previous))
    previous = t
    if (!show) return null
    camera.getWorldDirection(front)
    screen.setFromProjectionMatrix(
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    const shift = period(t)
    let nearest = null,
      limit = 3.72 ** 2
    routes.forEach((route, i) => {
      const p = slots[i]
      p.talking = conversation.active?.profile === p.profile
      p.speech = p.talking && conversation.speaking
      p.shift = shift
      p.rest = onBreak(p.profile, t)
      if (p.talking || p.rest) p.delay += dt
      const cycle = routeTime(t - p.delay, i)
      patrol(route, cycle.time, i, p)
      p.stride = (cycle.time * (route.radius ? 1.19 : 1.05 + (i % 5) * 0.098) * Math.PI) / 0.57
      p.gait *= p.rest ? 0 : cycle.gait
      const x = p.x - camera.position.x,
        z = p.z - camera.position.z
      const d = x * x + z * z
      const ahead = x * front.x + z * front.z
      if (!p.talking && (d > 94 ** 2 || Math.abs(camera.position.y - p.y) > 35 || ahead < -3))
        return
      if (p.talking) {
        p.gait = 0
        p.yaw = Math.atan2(
          camera.position.x - conversation.active.x,
          camera.position.z - conversation.active.z,
        )
        p.x = conversation.active.x
        p.z = conversation.active.z
        p.y = conversation.active.y
      } else if (d < 4 && Math.abs(camera.position.y - p.y) < 3) {
        const nx = Math.cos(p.yaw),
          nz = -Math.sin(p.yaw)
        const side = x * nx + z * nz
        const shift = Math.max(0, 0.96 - Math.abs(side)) * Math.min(1, (4 - d) * 0.45)
        for (const sign of [side < 0 ? -1 : 1, side < 0 ? 1 : -1]) {
          const delta =
            sign === Math.sign(side) || side === 0
              ? sign * shift
              : sign * (shift + Math.abs(side) * 2)
          const u = p.x + delta * nx,
            v = p.z + delta * nz
          if (walkable(u, v) && Math.abs(streetHeight(u, v) - p.y) < 0.32) {
            p.x = u
            p.z = v
            p.y = streetHeight(u, v)
            break
          }
        }
      }
      if (
        d < limit &&
        ahead > Math.sqrt(d) * 0.32 &&
        Math.abs(camera.position.y - p.y - 1.69) < 1.63
      ) {
        nearest = p
        limit = d
      }
      if (
        !p.talking &&
        conversation.active &&
        Math.hypot(p.x - conversation.active.x, p.z - conversation.active.z) < 1.93
      )
        return
      // Keep the route running off screen without building or skinning invisible rigs.
      body.center.set(p.x, p.y + 1, p.z)
      if (!p.talking && !conversation.active && d > 16 && !screen.intersectsSphere(body)) return
      p.task = occupation(p)
      p.mood = p.talking ? conversation.active.mood : null
      const gaze = Math.atan2(-x, -z) - p.yaw
      p.look =
        !p.talking && Math.cos(gaze) > 0.12
          ? Math.sin(gaze) * 0.57 * (1 - T.MathUtils.smoothstep(d, 4, 36))
          : 0
      if (!p.talking && blocksView(lens.position, camera.position, p.x, p.z)) return
      const close = d < 18 ** 2
      const key = i * 2 + Number(close)
      if (!library.has(key)) {
        if (library.size >= 135) library.delete(library.keys().next().value)
        library.set(key, rig(i, route.role, close))
      }
      batch.draw(library.get(key), t, p)
    })
    batch.flush()
    return nearest
  }
}

// Independent local avatar for the railway preview. No campaign rig is loaded here.
export function travelerAvatar() {
  const group = new T.Group()
  const batch = batches(group, true)
  const actor = rig(376, 'passenger', true)
  const body = {}
  group.name = 'Sea railway traveler'
  return (parent, frame, time, swim = null) => {
    group.visible = !!frame
    if (!frame) {
      body.lastPose = undefined
      return
    }
    if (group.parent !== parent) parent.add(group)
    Object.assign(body, frame)
    if (frame.reset) body.lastPose = undefined
    body.task = swim ? 'swim' : 'travel'
    body.sitting = frame.sitting ?? 0
    body.swimmer = swim
    if (swim) body.gait = body.air = body.run = 0
    batch.clear()
    batch.draw(actor, time, body)
    batch.flush()
  }
}

export function watch(town) {
  const batch = batches(town, false, true)
  const patrols = dutyRoster()
  const frustum = new T.Frustum(),
    view = new T.Matrix4()
  const bounds = new T.Sphere(new T.Vector3(), 1.69)
  function update(time, active, player, chat, dt, camera) {
    batch.clear()
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    let nearest,
      range = 3.64
    let upcoming,
      distance = 38
    for (const g of patrols) {
      advanceDuty(g, dt, active ? player : null, active ? chat.active : null)
      const x = courtX + g.x
      const d = active ? Math.hypot(player.x - x, player.z - g.z) : Infinity
      if (g.talking || (!nearest?.talking && d < range)) {
        nearest = g
        range = d
      }
      // Prepare one detailed outfit per frame before the resident comes
      // into close range, including those just around a street corner.
      if (!g.actor && d >= 18 && d < distance) {
        upcoming = g
        distance = d
      }
      bounds.center.set(x, g.y + 1, g.z)
      // Conversation can rotate the camera after this pass. Keep nearby
      // speakers even when they were behind the player on the previous frame.
      if (
        d > 3.7 &&
        !g.talking &&
        (!frustum.intersectsSphere(bounds) || behindOffice(camera.position, x, g.z))
      )
        continue
      if (active && !g.talking && blocksView(camera.position, player, x, g.z)) continue
      g.speech = g.talking && chat.speaking
      const near = d < 18
      const slot = near ? 'actor' : 'far'
      g[slot] ??= rig(g.index, g.role, near, true)
      batch.draw(
        g[slot],
        time,
        g,
        !near && bounds.center.distanceToSquared(camera.position) > 38 * 38,
      )
    }
    if (upcoming) upcoming.actor = rig(upcoming.index, upcoming.role, true, true)
    batch.flush()
    return nearest ? { ...nearest, x: nearest.x + courtX } : null
  }
  update.free = (x, z, p) => clearDuty(patrols, x, z, p)
  return update
}

export function attendant(scene, plan) {
  const { id, dept } = plan.address
  const [, job, story] = departments[dept]
  const profile = {
    ...streetProfile(5000 + id, 'sailor'),
    job,
    story,
    judicial: true,
    tasks: ['open the duty book', 'check the seals', 'deliver a report', 'brief the next watch'],
    tip: 'High Court is on the west side of the courthouse passage. The bridge beyond it leads to the Tower Council.',
  }
  const actor = rig(5000 + id, 'watch', true)
  const batch = batches(scene, true)
  const clerk = {
    profile,
    x: plan.station,
    y: 0.014,
    z: -plan.depth + 1.17,
    facing: 0,
    yaw: 0,
    gait: 0,
  }
  const aide = rig(7000 + id, dept === 2 ? 'merchant' : 'watch', true)
  const walker = { x: 0.793, y: 0.014, z: 0, yaw: 0, gait: 0 }
  return (camera, t, chat) => {
    const a = t * 0.36 + id,
      d = plan.depth * 0.48
    clerk.talking = chat.active?.profile === profile
    clerk.speech = clerk.talking && chat.speaking
    clerk.mood = clerk.talking ? chat.active.mood : null
    clerk.task = clerk.talking ? 'talk' : Math.sin(t * 0.57) > 0 ? 'read' : 'write'
    walker.z = d * Math.sin(a)
    walker.yaw = pi * T.MathUtils.smoothstep(-Math.cos(a), -0.18, 0.18)
    walker.gait = Math.min(1, d * 0.27 * Math.abs(Math.cos(a)))
    walker.task = walker.gait < 0.08 ? 'lookout' : 'walk'
    batch.clear()
    batch.draw(actor, t, clerk)
    if (Math.hypot(camera.position.x - walker.x, camera.position.z - walker.z) > 0.48)
      batch.draw(aide, t, walker)
    batch.flush()
    return Math.hypot(camera.position.x - clerk.x, camera.position.z - clerk.z) < 4.3 ? clerk : null
  }
}
