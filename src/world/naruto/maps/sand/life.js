import { lay } from '../../../../shared/combat/bystanders.js'
import { archive } from './precincts.js'
import { neighborhood, uniforms } from './crowd.js'
import { venues } from './districts.js'
import * as T from 'three'
import { kit } from './kit.js'
export const serviceWorkers = venues.map((v, i) => [
  'Worker ' + (i + 1),
  v.x + v.side * 8.5,
  v.z - 7.5,
])
export function residents(scene, objects, broken, folk) {
  const roster = [
    ...venues.map((v) => [v.role, v.x + v.side * 2.65, v.z]),
    ...serviceWorkers,
    ['Raider', 35, 362],
    ['Sentry', -2, 48],
    ['Courier', 2, 10],
    ['Archivist', archive.x, archive.z - 2.5],
    ['Trader', -2, -3],
    ['Patrol', 3, -25],
    ['Porter', -3, 28],
  ]
  const costumes = new Map()
  function costume(i, name) {
    const role =
      name === 'Raider'
        ? 'raider'
        : name === 'Medic'
          ? 'medic'
          : name.startsWith('Worker')
            ? 'worker'
            : 'resident'
    const id =
      (['Guard', 'Vendor', 'Student'].includes(name) ? name : role) + (i % 3)
    if (costumes.has(id)) return costumes.get(id).clone()
    const body = new T.Group()
    const { post, ball, box, finish } = kit(body)
    const coat = [0x424655, 0xa74532, 0x356463][i % 3]
    for (const side of [-1, 1]) {
      post(0x36303a, 0.12 * side, 0.34, 0, 0.17, 0.68, 0.19)
      box(0x241f26, 0.12 * side, 0.08, 0.04, 0.2, 0.15, 0.32)
      ball(coat, 0.275 * side, 0.96, 0, 0.18, 0.66, 0.21)
      ball(0xba7950, 0.28 * side, 0.64, 0, 0.13, 0.2, 0.15)
    }
    post(coat, 0, 0.91, 0, 0.5, 0.76, 0.37)
    post(0x603828, 0, 0.88, 0, 0.52, 0.11, 0.41)
    ball(0xbc8057, 0, 1.48, 0, 0.36, 0.47, 0.35)
    const iris = [0x285245, 0x643021, 0x303c54][i % 3]
    for (const s of [-1, 1]) {
      for (let finger = 0; finger < 4; finger++)
        box(
          0xc68b63,
          s * (0.237 + finger * 0.029),
          0.565,
          0.042,
          0.026,
          0.082 - 0.009 * Math.abs(1 - finger),
          0.052,
        )
      for (let j = 0; j < 3; j++) {
        box(
          j === 0 ? 0xe6af63 : 0x56353a,
          s * (0.221 - j * 0.036),
          1.197 - j * 0.044,
          0.112 + j * 0.031,
          0.082,
          0.027,
          0.054,
          0,
          0,
          s * 0.3,
        )
        box(
          0x51332a,
          s * (0.15 - j * 0.025),
          1.59 + j * 0.022,
          0.088 + j * 0.025,
          0.042,
          0.139,
          0.056,
          0,
          0,
          s * 0.31,
        )
      }
      box(0xd7b179, 0.121 * s, 0.88, 0.199, 0.067, 0.09, 0.047)
      ball(0xad6e4e, s * 0.172, 1.476, 0, 0.061, 0.103, 0.055)
      box(0xffe6c5, s * 0.068, 1.488, 0.165, 0.071, 0.032, 0.017)
      box(iris, s * 0.068, 1.487, 0.176, 0.031, 0.034, 0.009)
      box(0xfff8df, s * 0.068 - 0.005, 1.494, 0.183, 0.008, 0.009, 0.004)
      box(0x352429, s * 0.07, 1.516, 0.163, 0.091, 0.014, 0.018, 0, 0, s * 0.13)
      box(0x492d24, s * 0.07, 1.55, 0.152, 0.085, 0.016, 0.019, 0, 0, s * 0.21)
      box(0xc2875c, s * 0.128, 1.447, 0.116, 0.043, 0.019, 0.017, -s * 0.69)
      box(0xe1ad5b, s * 0.19, 1.436, 0, 0.017, 0.034, 0.021)
      box(0xf3c37e, s * 0.14, 1.064, 0.213, 0.033, 0.33, 0.028, 0, 0, -s * 0.27)
      for (let j = 0; j < 3; j++)
        box(0x806044, s * 0.28, 0.715 + j * 0.042, 0.057, 0.138, 0.018, 0.065)
    }
    box(0xd19463, 0, 1.457, 0.18, 0.038, 0.064, 0.046)
    box(0x693b32, 0, 1.409, 0.166, 0.083, 0.013, 0.021)
    box(0xf2b955, 0, 0.881, 0.212, 0.118, 0.078, 0.029)
    box(0x532e27, 0, 0.881, 0.232, 0.067, 0.041, 0.015)
    ball(0xffdcaa, 0, 1.32, 0, 0.55, 0.21, 0.49)
    for (let j = 0; j < 4; j++)
      ball(0xf3d4a5, 0, 1.6 + j * 0.045, 0, 0.44 - j * 0.018, 0.14, 0.46)
    box(coat, 0, 1.61, 0.22, 0.22, 0.09, 0.03)
    if (name === 'Guard') {
      box(0x445e46, 0, 1, 0.11, 0.48, 0.51, 0.28)
      box(0xc4b596, 0, 1.61, 0.24, 0.21, 0.085, 0.025)
      for (const s of [-1, 1])
        box(0x604639, s * 0.125, 0.9, 0.27, 0.19, 0.19, 0.1)
    } else if (name === 'Vendor') {
      post(0xd3a358, 0, 1.77, 0, 0.82, 0.08, 0.82)
      post(0x934427, 0, 1.84, 0, 0.44, 0.12, 0.44)
      box(0xc58141, 0, 0.85, 0.195, 0.34, 0.67, 0.07)
    } else if (name === 'Student') {
      box(0x2d777d, 0, 1, -0.22, 0.45, 0.46, 0.21)
      post(0xeab559, 0.19, 1.09, -0.23, 0.13, 0.69, 0.13)
    } else if (role === 'raider') {
      box(0x34202a, 0, 1.39, 0.15, 0.37, 0.18, 0.15)
      box(0x7e2f24, 0, 0.94, -0.21, 0.61, 0.96, 0.12)
      for (let j = 0; j < 4; j++)
        box(0xb78c53, 0.18 - j * 0.12, 1.12 - j * 0.09, 0.2, 0.13, 0.11, 0.1)
    } else if (role === 'medic') {
      box(0xffecd2, 0, 1, 0.18, 0.37, 0.46, 0.07)
      box(0xa93824, 0, 1.1, 0.22, 0.17, 0.05, 0.02)
      box(0xa93824, 0, 1.1, 0.22, 0.05, 0.17, 0.02)
    } else if (role === 'worker') {
      box(0xb27b4c, 0, 1, -0.28, 0.53, 0.64, 0.31)
      for (const s of [-1, 1])
        box(0x71462b, 0.16 * s, 1, -0.28, 0.06, 0.69, 0.34)
    }
    finish()
    costumes.set(id, body.clone())
    return body
  }
  const actors = roster.map(([name, x, z], i) => {
    const body = uniforms(costume(i, name), 1)
    body.setMatrixAt(0, new T.Matrix4())
    scene.add(body)
    body.position.set(x, i < venues.length ? 0.24 : 0, z)
    if (i < venues.length) body.rotation.y = (-Math.sign(x) * Math.PI) / 2
    body.traverse((m) => (m.castShadow = false))
    return { body, name, x, z, y: body.position.y, yaw: body.rotation.y, facing: body.rotation.y, clock: 0 }
  })
  const crowd = neighborhood(scene, costume, objects, broken, folk)
  let before
  const tick = (x, z, t, stage, night = 0, time = 0, storm = 0, phase = 0) => {
    const dt = Math.min(0.1, Math.max(0, t - (before ?? t)))
    before = t
    let near = crowd(x, z, time, storm, phase)
    for (const a of actors) {
      const p = a.body.position
      // Undo the fall of the last frame before the routine moves the body.
      const talking = Math.hypot(p.x - x, p.z - z) < 3 && (!folk || folk.speaks(a.name))
      // A routine waits while its owner talks, or they slide along sideways.
      if (!talking) a.clock += dt
      p.set(a.x, a.y, a.z)
      a.body.rotation.set(0, a.yaw, 0)
      a.body.scale.setScalar(1)
      let stride = 0.055 * Math.sin(2 * t + a.x)
      a.body.visible = Math.abs(p.x - x) < 45 && Math.abs(p.z - z) < 45
      if (a.name.startsWith('Worker')) {
        const cycle = a.clock * 0.14 + a.x * 0.32
        p.z = a.z + Math.sin(cycle) * (8 - night * 6) - night * 7
        a.body.rotation.y = Math.cos(cycle) > 0 ? 0 : Math.PI
        stride = 0.41 * Math.sin(t * 6 + a.x) * Math.cos(cycle)
      }
      if (a.name === 'Raider') {
        a.body.visible = stage === 4 && Math.hypot(x - 35, z - 362) < 55
        if (!a.body.visible) continue
        a.body.rotation.y = Math.atan2(x - p.x, z - p.z)
        stride = 0.22 * Math.sin(t * 5)
      }
      if (a.name === 'Patrol' || a.name === 'Porter') {
        p.z = a.z + Math.sin(a.clock * 0.35) * 6
        stride = 0.48 * Math.cos(0.35 * a.clock) * Math.sin(t * 7)
        a.body.rotation.y = Math.cos(a.clock * 0.35) > 0 ? 0 : Math.PI
      }
      if (!a.body.visible) continue
      let hit
      if (a.name !== 'Raider' && folk) {
        const held = folk.pin(a.name, p.x, p.z)
        if (held) {
          p.x = held.x
          p.z = held.z
        }
        hit = folk.meet(a.name, p.x, p.y, p.z)
        if (hit === null) {
          a.body.visible = false
          continue
        }
        if (hit.still) stride = 0
      }
      const motion = a.body.geometry.attributes.motion
      motion.setXY(
        0,
        talking ? 0 : stride,
        talking ? 0.82 + 0.34 * Math.sin(3 * t) : 0.12 + storm * 0.86,
      )
      motion.needsUpdate = true
      if (talking) {
        near = a.name
        a.body.rotation.y = Math.atan2(x - p.x, z - p.z)
      }
      const turn = a.body.rotation.y - a.facing
      a.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 7))
      a.body.rotation.y = a.facing
      if (hit?.fall) lay(a.body, a.body.rotation.y, hit)
      a.body.scale.setScalar(hit?.scale ?? 1)
    }
    tick.count = crowd.count + actors.filter((a) => a.body.visible).length
    return near
  }
  return tick
}
export function errand(suffix = '') {
  const key = 'aw:sand:v1' + suffix
  let stage = 0
  try {
    stage = [0, 1, 2].includes(Number(localStorage.getItem(key)))
      ? Number(localStorage.getItem(key))
      : 0
  } catch {
    /* Session only */
  }
  return (name) => {
    if (name.includes(' — ')) {
      const [speaker, task] = name.split(' — ')
      return (
        speaker +
        '   ·   ' +
        (task === 'night patrol'
          ? 'The watch changes at sunrise.'
          : task === 'sheltering'
            ? 'Wait here until the sand clears.'
            : 'I’m ' + task + '.')
      )
    }
    if (name.startsWith('Worker'))
      return (
        'Caravan crew   ·   ' +
        (Number(name.split(' ')[1]) % 2
          ? 'Watch for the red markers east of the pass.'
          : 'The quartermaster takes stock before nightfall.')
      )
    let line
    if (name === 'Courier' && !stage) {
      stage = 1
      line = 'Take this sealed manifest to the archivist at the Records Office.'
    } else if (name === 'Archivist' && stage === 1) {
      stage = 2
      line =
        'Manifest received. The caravan can leave at dawn.  ·  Delivery complete'
    } else
      line = {
        Sentry: 'Follow the red banners north to the market.',
        Trader:
          'The caravan brings dates at dawn. Today’s baskets are reserved.',
        Archivist:
          'I keep the caravan records. Ask the market courier about deliveries.',
        Courier:
          stage === 2
            ? 'Our caravan is cleared. Thank you.'
            : 'The archivist waits behind the desk.',
        Patrol: 'Watch the pass when the wind picks up.',
        Porter: 'Flat roofs are the quickest way past a crowd.',
      }[name]
    try {
      localStorage.setItem(key, String(stage))
    } catch {
      /* Session only */
    }
    return name + '   ·   ' + line
  }
}
