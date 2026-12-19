import * as T from 'three'
import { kit } from '../sea/kit.js'
export function residents(scene) {
  const roster = [
    ['Sentry', -2, 48],
    ['Courier', 2, 10],
    ['Archivist', 0, -51.5],
    ['Trader', -2, -3],
    ['Patrol', 4, -24],
    ['Porter', -4, 28],
  ]
  const actors = roster.map(([name, x, z], i) => {
    const body = new T.Group()
    scene.add(body)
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
    finish()
    body.position.set(x, 0, z)
    return { body, name, x, z }
  })
  return (x, z, t) => {
    let near
    for (const a of actors) {
      const p = a.body.position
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
    return near
  }
}
const key = 'aw:sand:v1'
export function errand() {
  let stage = 0
  try {
    stage = [0, 1, 2].includes(Number(localStorage.getItem(key)))
      ? Number(localStorage.getItem(key))
      : 0
  } catch {
    /* Session only */
  }
  return (name) => {
    let line
    if (name === 'Courier' && !stage) {
      stage = 1
      line = 'Take this sealed manifest to the archivist inside the residence.'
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
