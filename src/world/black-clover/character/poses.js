import { damp } from './ease.js'

// What people do when they are not walking. Each pose sets the bones that the
// walk has just written, so a person can stand up from it and stroll away.
const { PI, sin, max, min } = Math
/** Seated poses put the hips on something. */
export const seated = new Set(['sit', 'throne', 'perch', 'eat'])
const turn = (o, x = 0, y = 0, z = 0) => o.rotation.set(x, y, z)
/** Both legs bent over the edge of a seat. */
function lap({ hips, limbs }, seat, tall, t, { spread = 0.12, cross = 0 } = {}) {
  hips.position.y = max(0.3, seat / tall + 0.085)
  hips.position.z = -0.04
  // Shins reach the floor at any height of the seat.
  const drop = min(0.443, hips.position.y - 0.1)
  const knee = Math.acos(min(1, drop / 0.47))
  for (const { s, thigh, shin, foot } of limbs) {
    const over = cross && s > 0
    turn(thigh, over ? -1.82 : -1.5, 0, over ? -0.14 : s * spread)
    turn(shin, over ? 1.36 + 0.05 * sin(t * 1.7) : 1.5 + (seat < 0.4 ? -knee * 0.5 : 0), 0, 0)
    turn(foot, over ? 0.35 : 0, 0, 0)
  }
}
const arms = (limbs, f) => {
  for (const l of limbs) f(l, l.s)
}
const poses = {
  stand({ limbs, chest }, t) {
    turn(chest, 0.01, 0.05 * sin(t * 0.5), 0.012)
    arms(limbs, ({ arm, fore }, s) => {
      turn(arm, 0.04, 0, s * 0.13)
      turn(fore, -0.2, 0, -s * 0.05)
    })
  },
  clasp({ limbs, head }, t) {
    head.rotation.x += 0.05
    arms(limbs, ({ arm, fore, hand }, s) => {
      turn(arm, -0.24 + 0.01 * sin(t * 2.5), 0, s * 0.17)
      turn(fore, -1.02, 0, -s * 0.98)
      turn(hand, 0, 0, -s * 0.25)
    })
  },
  read({ limbs, head }, t) {
    turn(head, 0.34 + 0.03 * sin(t * 0.7), 0.08 * sin(t * 0.9), 0)
    arms(limbs, ({ arm, fore }, s) => {
      turn(arm, -0.36, 0, s * 0.14)
      turn(fore, -1.24, 0, -s * 0.42)
    })
  },
  hold({ limbs }) {
    arms(limbs, ({ arm, fore }, s) => {
      turn(arm, s < 0 ? -0.4 : -0.3, 0, s * 0.14)
      turn(fore, -1.2, 0, -s * (s < 0 ? 0.5 : 0.45))
    })
  },
  bar({ chest, head, limbs }, t) {
    turn(chest, 0.1, 0.06 * sin(t * 0.6), 0)
    head.rotation.x -= 0.08
    arms(limbs, ({ arm, fore, hand }, s) => {
      turn(arm, -0.42, 0, s * 0.24)
      turn(fore, -0.62, 0, -s * 0.12)
      turn(hand, -0.5, 0, 0)
    })
  },
  hips({ hips, chest, limbs }, t) {
    turn(hips, 0, 0, 0.03)
    turn(chest, -0.02, 0.05 * sin(t * 0.55), -0.03)
    arms(limbs, ({ arm, fore, hand }, s) => {
      turn(arm, 0.3, 0, s * 0.72)
      turn(fore, -0.42, 0, -s * 1.42)
      turn(hand, 0, 0, s * 0.3)
    })
  },
  fold({ chest, limbs }, t) {
    turn(chest, -0.03, 0.03 * sin(t * 0.4), 0)
    arms(limbs, ({ arm, fore, hand }, s) => {
      turn(arm, s < 0 ? -0.52 : -0.44, 0, s * 0.2)
      turn(fore, s < 0 ? -0.86 : -0.7, 0, -s * 1.28)
      turn(hand, 0, 0, -s * 0.2)
    })
  },
  shy({ chest, head, limbs }, t) {
    turn(chest, 0.1, 0, 0)
    turn(head, 0.2, 0.25 * sin(t * 0.8), 0.06)
    arms(limbs, ({ arm, fore }, s) => {
      turn(arm, -0.52, 0, s * 0.02)
      turn(fore, -1.9, 0, -s * 0.5)
    })
  },
  wave({ limbs, chest }, t) {
    turn(chest, -0.02, 0, 0.04)
    arms(limbs, ({ arm, fore }, s) => {
      if (s > 0) {
        turn(arm, 0.04, 0, 0.14)
        turn(fore, -0.2, 0, 0)
        return
      }
      turn(arm, -0.2, 0, -2.25)
      turn(fore, -0.1, 0, -0.5 + 0.45 * sin(t * 6))
    })
  },
  work({ chest, head, limbs }, t) {
    const beat = sin(t * 5.2)
    turn(chest, 0.22 + 0.04 * beat, 0.08, 0)
    turn(head, 0.2, 0, 0)
    arms(limbs, ({ arm, fore }, s) => {
      turn(arm, s < 0 ? -0.75 - 0.32 * beat : -0.62, 0, s * 0.1)
      turn(fore, s < 0 ? -0.95 + 0.3 * beat : -0.8, 0, -s * 0.24)
    })
  },
  sit(bones, t, seat, tall) {
    lap(bones, seat, tall, t)
    turn(bones.chest, 0.04, 0.05 * sin(t * 0.5), 0)
    arms(bones.limbs, ({ arm, fore, hand }, s) => {
      turn(arm, -0.52, 0, s * 0.1)
      turn(fore, -0.62, 0, -s * 0.12)
      turn(hand, 0.1, 0, 0)
    })
  },
  throne(bones, t, seat, tall) {
    lap(bones, seat, tall, t, { spread: 0.34 })
    turn(bones.chest, -0.1, 0, 0.03)
    bones.head.rotation.x += 0.1
    arms(bones.limbs, ({ arm, fore, hand }, s) => {
      turn(arm, -0.36, 0, s * 0.46)
      turn(fore, -0.95, 0, s * 0.05)
      turn(hand, 0.3, 0, 0)
    })
  },
  perch(bones, t, seat, tall) {
    lap(bones, seat, tall, t, { spread: 0.3 })
    turn(bones.chest, 0.3, 0.1 * sin(t * 1.4), 0)
    turn(bones.head, -0.24, 0.2 * sin(t * 1.1), 0.08)
    arms(bones.limbs, ({ arm, fore }, s) => {
      turn(arm, -0.6, 0, s * 0.02)
      turn(fore, -0.5, 0, -s * 0.2)
    })
  },
  eat(bones, t, seat, tall) {
    const bite = max(0, sin(t * 3.4))
    lap(bones, seat, tall, t)
    turn(bones.chest, 0.16, 0, 0)
    turn(bones.head, 0.12 + 0.08 * bite, 0, 0)
    arms(bones.limbs, ({ arm, fore }, s) => {
      turn(arm, -0.72 - (s < 0 ? 0.24 * bite : 0), 0, s * 0.12)
      turn(fore, -1.05 - (s < 0 ? 0.95 * bite : 0), 0, -s * 0.36)
    })
  },
  pushups({ hips, chest, head, limbs }, t) {
    const down = 0.5 + 0.5 * sin(t * 4.2)
    // The body is a plank that turns around the toes.
    const slope = 0.24 - 0.17 * down
    turn(hips, PI / 2 - slope, 0, 0)
    hips.position.set(0, 0.1 + 0.93 * sin(slope) + 0.06, 0)
    turn(chest)
    turn(head, -0.62, 0, 0)
    for (const { s, thigh, shin, foot, arm, fore, hand } of limbs) {
      turn(thigh, 0, 0, s * 0.03)
      turn(shin)
      turn(foot, 0.5, 0, 0)
      const bent = down * 1.15
      turn(arm, -PI / 2 + slope + bent * 0.86, 0, s * (0.12 + 0.5 * down))
      turn(fore, -bent * 1.5, 0, -s * 0.5 * down)
      turn(hand, -1.1, 0, 0)
    }
  },
  // Little gestures while somebody talks.
  talk({ chest, head, limbs }, t) {
    turn(chest, 0.02, 0.07 * sin(t * 1.1), 0)
    head.rotation.x += 0.06 * sin(t * 3.1)
    arms(limbs, ({ arm, fore, hand }, s) => {
      const k = 0.5 + 0.5 * sin(t * 1.9 + s)
      turn(arm, -0.2 - 0.26 * k, 0, s * 0.15)
      turn(fore, -0.75 - 0.4 * k, 0, -s * 0.2)
      turn(hand, 0, s * 0.5 * k, 0)
    })
  },
}
export const poseNames = Object.keys(poses)
/** Take a pose. `seat` is the height of the chair in metres. */
export function strike(bones, name, t, { seat = 0.46, tall = 1 } = {}) {
  ;(poses[name] ?? poses.stand)(bones, t, seat, tall)
}
/** Turn the head to somebody nearby, never further than a neck goes. */
export function glance(bones, state, angle, dt) {
  state.look = damp(state.look ?? 0, max(-1, min(1, angle)), 5, dt)
  bones.head.rotation.y += state.look
}
