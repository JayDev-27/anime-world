// Climbing out of water, shared by every realm's traveler rig. A tall quay
// takes the whole move: kick up, hang, pull, knee over, stand. A low bank
// starts from the press.
const { min, max, sin, cos, atan2, hypot, PI } = Math
export const mantleTime = 1.65
const press = 0.42
const smooth = (t) => {
  const k = max(0, min(1, t))
  return k * k * (3 - 2 * k)
}
// Read a track of [time, value] keys with eased steps between them.
function track(keys, t) {
  let i = 1
  while (i < keys.length - 1 && keys[i][0] < t) i++
  const [a, u] = keys[i - 1],
    [b, v] = keys[i]
  return u + (v - u) * smooth((t - a) / (b - a))
}

// Look ahead first, then all around, for dry ground within reach.
// Pass `wet` to refuse anything thicker than a kerb between water and ground.
export function nearestBank(x, z, yaw, dry, reach = 4.6, wet) {
  let best = null
  for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.1, -2.1, 2.6, -2.6, PI]) {
    const dx = sin(yaw + turn),
      dz = cos(yaw + turn)
    let rim = 0
    for (let d = 0.2; d <= reach; d += 0.1) {
      if (wet?.(x + dx * d, z + dz * d)) rim = d
      else if (wet && d - rim > 1.35) break
      if (!dry(x + dx * d, z + dz * d)) continue
      // Leave room for both feet beyond the edge.
      const stand = [0.85, 0.6].find((v) => dry(x + dx * (d + v), z + dz * (d + v)))
      // Turning costs effort, so a bank ahead beats one slightly nearer behind.
      const cost = d + Math.abs(turn) * 0.7
      if (stand && (!best || cost < best.cost))
        best = {
          cost,
          edge: { x: x + dx * d, z: z + dz * d },
          to: { x: x + dx * (d + stand), z: z + dz * (d + stand) },
        }
      break
    }
  }
  return best
}

// Move the feet from the water, up the face of the edge and onto the ground.
export function mantle(from, { edge, to }, top) {
  const dx = to.x - from.x,
    dz = to.z - from.z,
    length = hypot(dx, dz) || 1
  const gap = 0.34
  const run = hypot(edge.x - from.x, edge.z - from.z)
  const wall = max(0, run - gap)
  const low = top - from.y < 1.9
  // Stand up just past the lip, then walk whatever is left.
  const stand = min(length, run + 0.55),
    walk = (length - stand) / 2.2
  return {
    yaw: atan2(dx, dz),
    top,
    low,
    duration: (low ? 1.05 : mantleTime) + walk,
    at(elapsed) {
      const climb = this.duration - walk
      const whole = min(1, elapsed / climb)
      const after = max(0, min(walk, elapsed - climb))
      const t = low ? press + (1 - press) * whole : whole
      const along = low
        ? track(
            [
              [press, 0],
              [0.66, wall],
              [0.84, run + 0.16],
              [1, stand],
            ],
            t,
          )
        : track(
            [
              [0, 0],
              [0.24, wall],
              [0.6, wall],
              [0.83, run + 0.16],
              [1, stand],
            ],
            t,
          )
      const y = low
        ? track(
            [
              [press, from.y],
              [0.68, max(from.y, top - 0.34)],
              [0.84, top],
              [1, top],
            ],
            t,
          )
        : track(
            [
              [0, from.y],
              [0.27, top - 1.86],
              [0.38, top - 1.92],
              [0.62, top - 0.92],
              [0.83, top],
              [1, top],
            ],
            t,
          )
      return {
        x: from.x + (dx / length) * (along + after * 2.2),
        z: from.z + (dz / length) * (along + after * 2.2),
        y,
        yaw: this.yaw,
        mantle: after ? undefined : t,
        gait: after ? min(1, after * 7) * 0.75 : 0,
        stride: after * 2.2 * 4.2,
        done: elapsed >= this.duration,
      }
    },
  }
}

// Find open water ahead of a jump, a body length clear of the bank if it can.
export function leapTarget(x, z, dx, dz, wet, reach = 4.2) {
  const length = hypot(dx, dz)
  if (!length) return null
  const at = (d) => ({ x: x + (dx / length) * d, z: z + (dz / length) * d })
  const open = (d) => wet(at(d).x, at(d).z)
  for (let d = 0.3; d <= reach; d += 0.15) {
    if (!open(d)) continue
    const more = [1.5, 1, 0.5, 0].find((v) => open(d + v))
    return at(d + more)
  }
  return null
}

// Carry the feet along the arc of a dive.
export function plunge(from, to, arc = 1.25, duration = 0.92) {
  return {
    yaw: atan2(to.x - from.x, to.z - from.z),
    duration,
    at(elapsed) {
      const t = min(1, elapsed / duration)
      return {
        x: from.x + (to.x - from.x) * t,
        z: from.z + (to.z - from.z) * t,
        y: from.y + (to.y - from.y) * t + 4 * arc * t * (1 - t),
        yaw: this.yaw,
        plunge: t,
        done: t === 1,
      }
    },
  }
}

// Blend the climb over whatever the rig's own solver just posed.
export function mantlePose({ hips, chest, head, limbs }, t, standing) {
  const weight = min(1, 1 - smooth((t - 0.86) / 0.14))
  if (!weight) return
  const mix = (joint, x, z = 0) => {
    joint.rotation.x += (x - joint.rotation.x) * weight
    joint.rotation.y *= 1 - weight
    joint.rotation.z += (z - joint.rotation.z) * weight
  }
  const crouch = track(
    [
      [0.6, 0],
      [0.8, 0.43],
      [0.88, 0.36],
      [1, 0],
    ],
    t,
  )
  hips.position.y += (standing - crouch - hips.position.y) * weight
  hips.position.x *= 1 - weight
  mix(
    hips,
    track(
      [
        [0, 0.3],
        [0.25, 0],
        [0.55, 0.12],
        [0.72, 0.5],
        [1, 0],
      ],
      t,
    ),
  )
  mix(
    chest,
    track(
      [
        [0, -0.1],
        [0.27, -0.12],
        [0.45, 0.08],
        [0.64, 0.42],
        [0.8, 0.52],
        [1, 0],
      ],
      t,
    ),
  )
  mix(
    head,
    track(
      [
        [0, -0.35],
        [0.3, -0.5],
        [0.6, -0.45],
        [0.8, -0.4],
        [1, 0],
      ],
      t,
    ),
  )
  // Toes scramble on the wall while the arms do the work.
  const kick =
    sin((t - 0.3) * 38) *
    track(
      [
        [0.28, 0],
        [0.4, 0.34],
        [0.56, 0.3],
        [0.62, 0],
      ],
      t,
    )
  for (const { s, arm, fore, thigh, knee, foot } of limbs) {
    // Arms: reach overhead, bend at the ledge, then push down beside the ribs.
    mix(
      arm,
      track(
        [
          [0, -2.3],
          [0.24, -2.95],
          [0.38, -2.95],
          [0.5, -2],
          [0.63, -0.75],
          [0.8, -0.95],
          [1, 0],
        ],
        t,
      ),
      s *
        track(
          [
            [0, 0.25],
            [0.38, 0.1],
            [0.55, 0.42],
            [0.8, 0.2],
            [1, 0.1],
          ],
          t,
        ),
    )
    mix(
      fore,
      track(
        [
          [0, -0.5],
          [0.24, -0.12],
          [0.38, -0.1],
          [0.5, -1.5],
          [0.63, -0.5],
          [0.8, -0.12],
          [1, -0.2],
        ],
        t,
      ),
    )
    const lead = s > 0
    mix(
      thigh,
      (lead
        ? track(
            [
              [0, -0.2],
              [0.27, -0.12],
              [0.45, -0.55],
              [0.7, -2.1],
              [0.82, -1.75],
              [1, 0],
            ],
            t,
          )
        : track(
            [
              [0, 0.3],
              [0.27, 0.05],
              [0.5, -0.3],
              [0.66, 0.1],
              [0.82, -0.85],
              [1, 0],
            ],
            t,
          )) +
        s * kick,
      s * 0.07,
    )
    mix(
      knee,
      (lead
        ? track(
            [
              [0, 0.7],
              [0.27, 0.3],
              [0.45, 0.95],
              [0.7, 2.2],
              [0.82, 1.65],
              [1, 0],
            ],
            t,
          )
        : track(
            [
              [0, 0.5],
              [0.27, 0.35],
              [0.5, 0.8],
              [0.66, 0.5],
              [0.82, 1.75],
              [1, 0],
            ],
            t,
          )) +
        Math.abs(kick) * 0.5,
    )
    mix(
      foot,
      track(
        [
          [0, 0.8],
          [0.3, 0.55],
          [0.6, 0.3],
          [0.82, lead ? -0.35 : 0.55],
          [1, 0],
        ],
        t,
      ),
    )
  }
}

// A head-first dive between a jump and the first stroke. `t` runs from
// take-off to the water.
export function divePose({ hips, chest, head, limbs }, t) {
  const weight = smooth(t / 0.16) * (1 - smooth((t - 0.86) / 0.14))
  const mix = (joint, x, z = 0) => {
    joint.rotation.x += (x - joint.rotation.x) * weight
    joint.rotation.y *= 1 - weight
    joint.rotation.z += (z - joint.rotation.z) * weight
  }
  mix(
    hips,
    track(
      [
        [0, 0.25],
        [0.35, 1.05],
        [0.75, 2.2],
        [1, 1.5],
      ],
      t,
    ),
  )
  mix(
    chest,
    track(
      [
        [0, 0.35],
        [0.4, 0.28],
        [0.8, -0.05],
        [1, -0.05],
      ],
      t,
    ),
  )
  mix(
    head,
    track(
      [
        [0, -0.2],
        [0.5, 0.15],
        [0.8, 0.2],
        [1, -0.4],
      ],
      t,
    ),
  )
  for (const { s, arm, fore, thigh, knee, foot } of limbs) {
    mix(
      arm,
      track(
        [
          [0, 0.7],
          [0.3, -2.4],
          [0.55, -3.02],
          [1, -3.02],
        ],
        t,
      ),
      s * 0.05,
    )
    mix(
      fore,
      track(
        [
          [0, -0.4],
          [0.5, -0.06],
          [1, -0.06],
        ],
        t,
      ),
    )
    mix(
      thigh,
      track(
        [
          [0, -0.75],
          [0.3, -0.35],
          [0.6, 0.04],
          [1, 0.04],
        ],
        t,
      ),
      s * 0.03,
    )
    mix(
      knee,
      track(
        [
          [0, 1.2],
          [0.3, 0.5],
          [0.6, 0.04],
          [1, 0.1],
        ],
        t,
      ),
    )
    mix(
      foot,
      track(
        [
          [0, 0.2],
          [0.4, 0.7],
          [1, 0.7],
        ],
        t,
      ),
    )
  }
}
