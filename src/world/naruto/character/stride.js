import { divePose, mantlePose } from '../../../shared/mantle.js'
import { clamp } from '../maps/route.js'
const tau = 2 * Math.PI
export const clips = ['Idle', 'Walk', 'Sprint', 'Leap', 'Invocation', 'Turn']

// One motor drives the traveler, costume previews and temporary forms.
export function strideDriver({ hip, body, head, limbs, orbit, update, legLength = 0.887, hipHeight = 0.957, pump = false }) {
  const frame = {
    hips: hip,
    chest: body,
    head,
    limbs: limbs.map((l) => ({ ...l, fore: l.elbow, knee: l.shin })),
  }
  let time = 0,
    phase = 0,
    moving = 0,
    sprint = 0,
    air = 0,
    swimming = 0,
    stroke = 0,
    gesture = 0
  return function animate(dt, speed, jump, clip = -1, motion = {}) {
    const preview = clip >= 0
    const flying = !preview && !!motion.flying
    const v = preview ? ([0, 2.45, 8.5, 0, 0, 0][clip] ?? 0) : flying ? 0 : clamp(speed, 0, 9)
    const ease = 1 - Math.exp(-dt * 16)
    time += dt
    const run = clamp((v - 2.65) / 4.45, 0, 1)
    // Stride lengths are metres per complete left/right cycle. Freeze
    // phase at rest and during flight to resume on a consistent leg.
    const length = 1.57 + run * 1.97
    const hop = clip === 3 ? time % 1.67 : -1
    const airborne = preview ? hop >= 0 && hop < 0.72 : !!(jump || flying)
    if (!airborne) phase = (phase + (v * dt) / length) % 1
    moving += (clamp(v / 0.85, 0, 1) - moving) * ease
    sprint += (run - sprint) * ease
    air += (Number(airborne) - air) * (1 - Math.exp(-dt * (airborne ? 18 : 32)))
    const rise = preview ? clamp(1 - hop / 0.72, 0, 1) : clamp(0.5 + (motion.vy ?? 0) * 0.085, 0, 1)
    const impact = preview
      ? Math.sin(Math.PI * clamp((hop - 0.72) / 0.24, 0, 1))
      : Math.sin(Math.PI * clamp((motion.land ?? 0) / 0.27, 0, 1))
    gesture += ((clip === 4 ? 1 : 0) - gesture) * ease
    if (orbit) {
      orbit.visible = gesture > 0.02
      orbit.rotation.z = time * 1.9
      orbit.scale.setScalar(gesture * (1 + 0.1 * Math.sin(time * 4)))
    }
    swimming += ((motion.water?.swim ?? 0) - swimming) * (1 - Math.exp(-dt * 20))
    stroke += dt * (2.85 + v * 0.88)
    const stride = flying ? 0 : moving * (1 - air) * (1 - swimming)
    // The sound of a step starts on the frame the sole touches down.
    motion.beat = phase * 2
    motion.paddle = stroke / tau
    const breath = Math.sin(time * 2.51)
    const stance = 0.493 - 0.258 * run
    const sway = Math.cos((phase - stance * 0.1) * tau)
    const bob = Math.cos((phase - stance * 0.5) * tau * 2)
    hip.position.y =
      hipHeight +
      0.005 * breath +
      (-0.039 - 0.059 * sprint + (0.032 - 0.076 * sprint) * bob) * stride -
      0.114 * impact
    hip.position.x = 0.022 * Math.sin(phase * tau) * stride
    hip.rotation.y = -0.08 * sway * stride + (clip === 5 ? time * 1.28 : 0)
    body.rotation.set(
      0.025 +
        0.063 * stride +
        0.46 * sprint * stride +
        air * (0.23 + 0.1 * rise) +
        0.23 * impact -
        0.065 * gesture,
      0.171 * sway * stride + 0.094 * air,
      0.031 * stride * Math.sin(phase * tau),
    )
    head.rotation.set(
      0.015 * breath - body.rotation.x * 0.89,
      0.089 * Math.sin(time * 1.29) * (1 - moving) - 0.076 * sway * stride,
      0.022 * breath,
    )
    // Tread water at rest. Pitch the pelvis and counter-rotate the neck
    // for a supported breaststroke, keeping the mouth clear of the surface.
    const glide = 0.5 + 0.5 * Math.sin(stroke)
    const lean = (0.37 + moving * (0.55 + 0.16 * glide)) * swimming
    hip.rotation.x = lean
    hip.position.y += swimming * (0.06 + 0.039 * glide + 0.027 * moving)
    head.rotation.x -= lean * 0.88
    for (const { s, thigh, shin, foot, arm, elbow, tail } of limbs) {
      const t = (phase + (s === 1 ? 0.5 : 0)) % 1
      const u = clamp((t - stance) / (1 - stance), 0, 1)
      // The heel travels backwards at the measured horizontal velocity
      // during contact. Match its derivative at lift-off and touchdown.
      const recovery = u * u * (3 - 2 * u)
      const lift = Math.sin(Math.PI * u) ** 1.5
      const extension = length * (stance * 0.5 - t + recovery)
      const reach =
        clamp(extension, -0.53, 0.476) * stride +
        // Both legs gather under the hips on the way up, side by side, and reach
        // for the ground on the way down.
        air * (s === 1 ? 0.1 - 0.05 * rise : -0.02 - 0.11 * rise)
      const roll = (0.26 + 0.62 * sprint) * lift * stride * (1.5 - u) + (0.12 + 0.42 * rise) * air
      const ankle =
        0.103 +
        (0.112 + 0.245 * sprint) * lift * stride +
        air * (s === 1 ? 0.03 + 0.25 * rise : 0.04 + 0.21 * rise)
      const down = hip.position.y - ankle
      const bend = Math.acos(clamp(Math.hypot(down, reach) / legLength, 0.04, 1))
      thigh.rotation.x = -Math.atan2(reach, down) - bend
      shin.rotation.x = bend * 2
      foot.rotation.x = -thigh.rotation.x - shin.rotation.x + roll
      const counter = Math.cos(t * tau) * stride
      arm.rotation.set(
        0.133 +
          0.41 * counter * (1 - 0.68 * sprint) +
          0.77 * sprint * stride +
          air * (0.55 + s * 0.33 * rise) -
          1.56 * gesture,
        0.13 * s * stride,
        s * (0.153 + 0.019 * breath + 0.24 * sprint * stride + 0.619 * air + 0.18 * gesture),
      )
      elbow.rotation.x =
        -0.246 - 0.37 * stride * (1 - sprint) - 0.19 * counter - 0.28 * air - 0.22 * gesture
      // Ninja sweep both arms behind them. The traveler swings and pumps
      // opposite arms beside the ribs instead.
      if (pump) {
        const lead = air * (s === 1 ? 0.62 : -0.7)
        arm.rotation.set(
          0.03 + counter * (0.42 + 0.42 * sprint) + lead - 1.56 * gesture,
          0.05 * s * stride,
          s * (0.115 + 0.012 * breath + 0.36 * air + 0.18 * gesture),
        )
        elbow.rotation.x =
          -0.2 -
          stride * (0.2 + 1.05 * sprint) +
          0.17 * counter -
          0.42 * air -
          0.22 * gesture
      }
      if (swimming > 0) {
        const pull = 0.5 + 0.5 * Math.cos(stroke)
        const kick = (0.5 + 0.5 * Math.cos(stroke - 1.07)) ** 2
        const mix = (a, b) => a + (b - a) * swimming
        thigh.rotation.x = mix(thigh.rotation.x, -0.21 - 0.61 * kick)
        shin.rotation.x = mix(shin.rotation.x, 0.22 + 1.16 * kick)
        foot.rotation.x = mix(foot.rotation.x, 0.51 - 0.33 * kick)
        arm.rotation.x = mix(arm.rotation.x, -0.78 - moving * (0.56 + 1.24 * glide))
        arm.rotation.y = mix(arm.rotation.y, s * 0.24)
        arm.rotation.z = mix(arm.rotation.z, s * (0.34 + 0.92 * pull))
        elbow.rotation.x = mix(elbow.rotation.x, -0.24 - 1.07 * (1 - glide))
      }
      thigh.rotation.z = s * swimming * (0.14 + 0.23 * (1 - glide))
      for (let j = 0; j < tail.length; j++) {
        const wave = Math.sin(time * (3 + v * 0.56) - j * 0.92 + 0.53 * s)
        tail[j].rotation.set(
          (j === 0 ? 0.38 + stride * 0.44 + 0.44 * air : 0) + wave * 0.06,
          -0.03 * sway * stride,
          (j === 0 ? s * 0.29 : 0) + 0.038 * Math.sin(time * 3.3 - j * 0.51),
        )
      }
    }
    if (hop >= 0 && hop < 0.72) hip.position.y += 4.8 * hop * (0.72 - hop)
    if (motion.mantle !== undefined) mantlePose(frame, motion.mantle, hipHeight)
    if (motion.plunge !== undefined) divePose(frame, motion.plunge)
    update?.({ time, phase, moving, sprint, stride, gesture, air, impact, breath, dt })
  }
}
