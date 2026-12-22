import { plain } from '../../../entry/touch.js'
import { corps } from './corps.js'
import * as T from 'three'
import { buildings, ground } from '../maps/route.js'

// Distances are in the court's local frame. A number is a beat interval.
// A pair is a point the player must reach on foot, in order.
export const lessons = {
  sound: [
    corps.sound[0],
    'Drum cadence',
    'Listen with your feet. Strike on the gold band.',
    'Count two slow beats, then two quick ones.',
    [1.45, 1.45, 0.91, 0.91, 1.45],
  ],
  water: [
    corps.water[0],
    'Still water',
    'Settle beside the basins. Keep both feet planted.',
    'Stay still as you tap. Movement breaks the reflection.',
    [2.1, 2.1, 1.8, 1.8],
  ],
  mist: [
    corps.mist[0],
    'Vanishing step',
    'Chase the marks before the mist closes in.',
    'Cut across the path. Each mark lasts three seconds.',
    [
      [-1.5, 8],
      [1.3, 12],
      [-1, 14],
      [0, 9],
    ],
  ],
  love: [
    corps.love[0],
    'Petal dance',
    'Trace the petals in a figure eight.',
    'Watch the next circle and move through its centre.',
    [
      [-1.8, 9],
      [0, 12],
      [1.7, 14],
      [1.7, 11],
      [-1.8, 14],
      [0, 10],
    ],
  ],
  serpent: [
    corps.serpent[0],
    'Needle path',
    'Thread the gaps in my practice lane.',
    'Weave from side to side. Do not jump over the marks.',
    [
      [-1.65, 8],
      [1.35, 12],
      [-1.65, 14],
      [0, 10],
    ],
  ],
  wind: [
    corps.wind[0],
    'Gust parry',
    'Meet the gust just as the ribbon changes colour.',
    'The last two gusts come close together.',
    [1.7, 1.13, 1.42, 0.88, 0.84],
  ],
  stone: [
    corps.stone[0],
    'Stone carry',
    'Take the weight down the court and bring it back.',
    'Hold your footing on the return. Keep both feet down.',
    [
      [0, 14],
      [-1, 8],
      [0, 14],
      [0, 9],
    ],
  ],
  butterfly: [
    corps.butterfly[0],
    'Cup catch',
    'Catch the cups as I slide them across the table.',
    'They come faster each time. Watch the gold band.',
    [1.9, 1.6, 1.3, 1, 0.8],
  ],
}
export const courts = buildings.filter((b) => Object.hasOwn(lessons, b.id))
export function point(b, u, v) {
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw)
  return { x: b.x + c * u + s * v, z: b.z - s * u + c * v }
}
export function lesson(b) {
  const [, , , , steps] = lessons[b.id]
  const walk = Array.isArray(steps[0])
  let i = 0,
    elapsed = 0,
    message = ''
  const duration = () => (walk ? (b.id === 'mist' ? 3 : 5) : steps[i])
  return {
    get state() {
      const done = i === steps.length
      return {
        id: b.id,
        i,
        total: steps.length,
        walk,
        done,
        message,
        phase: done ? 1 : elapsed / duration(),
        target: walk && !done ? point(b, ...steps[i]) : null,
      }
    },
    tick(dt, x, z, air, tap = false, moving = false) {
      if (i === steps.length) return
      elapsed += dt
      const limit = duration()
      if ((b.id === 'water' && moving) || (walk && air)) {
        message = walk ? 'Keep your feet down' : 'Stand still'
        elapsed = 0
        return
      }
      const goal = walk && point(b, ...steps[i])
      if (elapsed > limit || (!walk && tap && elapsed < limit * 0.65)) {
        message = elapsed > limit ? 'Too late · retry' : 'Too early · retry'
        elapsed = 0
      } else if (walk ? Math.hypot(x - goal.x, z - goal.z) < 0.72 : tap) {
        i++
        elapsed = 0
        message = 'Good'
      }
    },
  }
}

export function practice(scene, ui) {
  const button = ui.querySelector('#train'),
    card = ui.querySelector('#practice'),
    label = card.querySelector('span'),
    bar = card.querySelector('i')
  const marker = new T.Mesh(
    new T.RingGeometry(0.59, 0.72, 48),
    new T.MeshBasicMaterial({ color: 0xffdb72, side: T.DoubleSide }),
  )
  marker.rotation.x = -Math.PI / 2
  marker.visible = false
  const cue = new T.Group()
  const ring = new T.Mesh(
    new T.TorusGeometry(1, 0.04, 6, 48),
    new T.MeshBasicMaterial({ color: 0xffcc67 }),
  )
  const cup = new T.Mesh(
    new T.CylinderGeometry(0.137, 0.084, 0.157, 18, 1, true),
    new T.MeshStandardMaterial({ color: 0xffefe6, side: T.DoubleSide }),
  )
  const weight = new T.Mesh(
    new T.DodecahedronGeometry(0.29, 1),
    new T.MeshStandardMaterial({ color: 0x646677, flatShading: true }),
  )
  for (const offset of [-0.1, 0.1]) {
    const tie = new T.Mesh(
      new T.TorusGeometry(0.28, 0.022, 6, 24),
      new T.MeshLambertMaterial({ color: 0xca9954 }),
    )
    tie.position.x = offset
    tie.rotation.y = Math.PI / 2
    weight.add(tie)
  }
  cue.add(ring, cup, weight)
  cue.visible = false
  scene.add(marker, cue)
  let near,
    active,
    tap = false
  const completed = new Set()
  const reset = () => {
    active = near = null
    tap = cue.visible = marker.visible = false
    button.hidden = card.hidden = true
  }
  const trigger = () => {
    if (!near) return
    if (!active || active.state.done) active = lesson(near)
    else if (active.state.walk) reset()
    else tap = true
  }
  button.onclick = trigger
  function update(dt, x, z, air, enabled, moving, yaw, heading) {
    if (!enabled) {
      reset()
      return
    }
    const b = courts.find((b) => {
      const p = point(b, 0, 11)
      return Math.hypot(p.x - x, p.z - z) < 5.1
    })
    if (near !== b) reset()
    near = b
    if (!near) return
    button.hidden = false
    const [name, title] = lessons[b.id]
    if (active) active.tick(dt, x, z, air, tap, moving)
    tap = false
    const s = active?.state
    if (s?.done) completed.add(b.id)
    const text =
      !s || s.done
        ? 'T · ' + (completed.has(b.id) ? 'Repeat ' : '') + title
        : s.walk
          ? 'T · Stop'
          : 'T · ' + { wind: 'Parry', butterfly: 'Catch', water: 'Focus', sound: 'Strike' }[b.id]
    const words = plain(text)
    if (button.textContent !== words) button.textContent = words
    card.hidden = !s
    marker.visible = !!s?.target
    cue.visible = !!s && !s.done && (!s.walk || b.id === 'stone')
    if (!s) return
    if (cue.visible) {
      const phase = s.phase
      const ready = phase >= 0.65
      const y = ground(x, z)
      weight.visible = s.walk
      cup.visible = b.id === 'butterfly'
      ring.visible = !s.walk
      ring.material.color.setHex(ready ? 0xffcd47 : 0x86ddec)
      if (s.walk) {
        weight.position.set(x - 0.32 * Math.sin(heading), y + 1.08, z - 0.32 * Math.cos(heading))
        weight.rotation.y = heading
      } else if (b.id === 'butterfly' || b.id === 'wind') {
        const from = point(b, 1.93, 10)
        const f = phase * 0.86
        ring.position.set(
          from.x + (x - from.x) * f,
          y + 1.04 + 1.67 * f * (1 - f),
          from.z + (z - from.z) * f,
        )
        ring.rotation.set(0, yaw, 0)
        ring.scale.setScalar(cup.visible ? 0.19 : 0.12 + 0.43 * f)
        cup.position.copy(ring.position)
        cup.rotation.z = (phase - 0.5) * 0.72
      } else {
        ring.position.set(x, y + 0.094, z)
        ring.rotation.set(Math.PI / 2, 0, 0)
        ring.scale.setScalar(b.id === 'water' ? 1.53 - phase : 0.46 + phase)
      }
    }
    const azimuth = s.target ? yaw - Math.atan2(x - s.target.x, z - s.target.z) : 0
    const direction = '↑↗→↘↓↙←↖'[((Math.round((azimuth * 4) / Math.PI) % 8) + 8) % 8]
    const instruction = s.walk
      ? direction + '  Walk into the gold ring'
      : b.id === 'water'
        ? 'Stand still · tap in gold'
        : 'Tap in the gold band'
    const line = s.done
      ? name + ' · ' + title + ' complete · ' + completed.size + ' / 8'
      : instruction + '   ' + s.i + ' / ' + s.total + '   ' + s.message
    if (label.textContent !== line) label.textContent = line
    bar.style.left = 100 * s.phase + '%'
    card.classList.toggle('timed', !s.walk && !s.done)
    if (s.target) {
      const { x, z } = s.target
      marker.position.set(x, ground(x, z) + 0.075, z)
    }
  }
  return {
    reset,
    update,
    get carrying() {
      return near?.id === 'stone' && active && !active.state.done
    },
    get state() {
      return active?.state
    },
    key(e) {
      if (e.code === 'Escape' && active) {
        reset()
        return true
      }
      if (e.code !== 'KeyT' || !near) return false
      if (!e.repeat) trigger()
      return true
    },
  }
}
