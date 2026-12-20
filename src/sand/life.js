import { archive } from './precincts.js'
import { neighborhood } from './crowd.js'
import { venues } from './districts.js'
import * as T from 'three'
import { kit } from '../sea/kit.js'
export const serviceWorkers = venues.map((v, i) => [
  'Worker ' + (i + 1),
  v.x + v.side * 8.5,
  v.z - 7.5,
])
export function residents(scene, objects) {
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
    for (const s of [-1, 1])
      box(0x342521, s * 0.074, 1.49, 0.166, 0.062, 0.022, 0.02)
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
    const body = costume(i, name)
    scene.add(body)
    body.position.set(x, i < venues.length ? 0.24 : 0, z)
    if (i < venues.length) body.rotation.y = (-Math.sign(x) * Math.PI) / 2
    body.traverse((m) => (m.castShadow = false))
    return { body, name, x, z }
  })
  const crowd = neighborhood(scene, costume, objects)
  const tick = (x, z, t, stage, night = 0, time = 0, storm = 0, phase = 0) => {
    let near = crowd(x, z, time, storm, phase)
    for (const a of actors) {
      const p = a.body.position
      a.body.visible = Math.abs(p.x - x) < 45 && Math.abs(p.z - z) < 45
      if (a.name.startsWith('Worker')) {
        const cycle = t * 0.14 + a.x * 0.32
        p.z = a.z + Math.sin(cycle) * (8 - night * 6) - night * 7
        a.body.rotation.y = Math.cos(cycle) > 0 ? 0 : Math.PI
        p.y = 0.025 * Math.abs(Math.sin(t * 6))
      }
      if (a.name === 'Raider') {
        a.body.visible = stage === 4 && Math.hypot(x - 35, z - 362) < 55
        if (!a.body.visible) continue
        a.body.rotation.y = Math.atan2(x - p.x, z - p.z)
        p.y = 0.09 * Math.abs(Math.sin(t * 5))
      }
      if (a.name === 'Patrol' || a.name === 'Porter') {
        p.z = a.z + Math.sin(t * 0.35) * 6
        p.y = 0.035 * Math.abs(Math.sin(t * 6))
        a.body.rotation.y = Math.cos(t * 0.35) > 0 ? 0 : Math.PI
      }
      if (Math.hypot(p.x - x, p.z - z) < 3) {
        near = a.name
        a.body.rotation.y = Math.atan2(x - p.x, z - p.z)
      }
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
