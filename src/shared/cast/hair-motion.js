import { MathUtils } from 'three/webgpu'

const { smoothstep, clamp } = MathUtils
const tau = 2 * Math.PI

// Distances are millimeters relative to eye level. A short tuft bends with
// the skull. The lower half of a long lock trails behind the moving chest.
// Never infer that an earring, visor or neck wrap is hair from its position.
export function hairMotion(joint, head, chest, bind, size, design) {
  const { rigidHead, bald, helmet, hairMotion = 1, spikes = 0 } = design
  const falls = (y) => rigidHead ? 0 : smoothstep(-y, 126, 322)
  if (rigidHead || bald || helmet || !hairMotion)
    return { weight: (x, y) => y < -126 ? [chest, falls(y)] : null }

  const pivot = (bind.eye - bind.head + 92) * size
  const left = joint(head, 'LocksLeft', 45 * size, pivot, -10)
  const right = joint(head, 'LocksRight', -45 * size, pivot, -10)
  const back = joint(chest, 'TrailingHair', 0, bind.shoulder - bind.hip + 32, -218)
  const rest = back.position.clone()
  // High spikes and low fringes are stiffer, keeping the eyes unobscured.
  const stiffness = 1 - 0.48 * smoothstep(spikes, 40, 140)
  function weight(x, y, z, t) {
    if (t === undefined) return y < -126 ? [chest, falls(y)] : null
    // The nape starts rotating into torso space above the collar. Waiting
    // until below shoulder height can fold the braid back through the hood
    // when the neck counter-rotates into a run.
    const lower = MathUtils.lerp(smoothstep(-y, -37, 239), falls(y), smoothstep(z, -70, 28))
    // Plaits are separate crossed sections, with an attached tie. Derive
    // response below the nape from height so adjacent sections never split.
    const mix = MathUtils.lerp(smoothstep(t, 0.14, 1), 1, smoothstep(-y, 86, 218))
    const bend = mix * (1 - 0.72 * smoothstep(z, 38, 90)) *
      (1 - 0.62 * smoothstep(y, 74, 173)) * stiffness
    // Lock the seam between the two banks as they swing apart.
    const amount = bend * (1 - lower) * smoothstep(Math.abs(x), 0, 25)
    // Long front braids lie on a coat. Swinging them back would bury them.
    const reach = MathUtils.lerp(clamp(-z / 211, 0, 1), 1, smoothstep(-y, 115, 263))
    const trail = lower * reach * (1 - smoothstep(z, -26, 50)) * 0.88
    return [head, 1 - lower - amount, x >= 0 ? left : right, amount, chest, lower - trail, back, trail]
  }
  let last, drag = 0
  // A small lag on a turn is integrated in seconds. A warp or first sample
  // starts at rest, even if the camera comes back from the opposite side.
  function pose(state, yaw) {
    const { dt, stride, sprint, phase, air, impact, time } = state
    const angle = last == null ? 0 : yaw - last
    last = yaw
    const delta = Math.atan2(Math.sin(angle), Math.cos(angle))
    const rate = dt > 0 && dt < 0.2 && Math.abs(delta) < 0.85 ? clamp(delta / dt, -6, 6) : 0
    drag += (rate - drag) * (1 - Math.exp(-dt * 11))
    // Cloth at the shoulders rises even at walking pace. The roots follow
    // it while the ends lift a little higher as speed increases.
    const walk = stride * (0.87 + 0.13 * sprint)
    const swing = Math.sin(phase * tau - 0.88) * walk
    const lift = (walk + 0.56 * air) * hairMotion
    const rustle = Math.sin(time * 2.03) * hairMotion
    const nod = 0.014 * rustle + 0.049 * lift + 0.024 * impact
    const fan = 0.018 * Math.sin(time * 1.82) + 0.032 * swing
    const turn = drag * -0.011
    left.rotation.set(nod + 0.008 * Math.sin(time * 3.2), turn, (fan + 0.012 * lift) * hairMotion)
    right.rotation.set(nod + 0.008 * Math.sin(time * 3.2 - 1.4), turn, (fan - 0.012 * lift) * hairMotion)
    // As the head counter-rotates in a sprint, a point behind the
    // skull drops relative to the chest. Follow its arc down the neck or
    // the interpolated sections can collapse at the shoulder.
    const bend = Math.sin(head.rotation.x) * 0.17 * size
    back.position.set(0, rest.y + bend, rest.z + Math.min(0, bend) * 0.54)
    back.rotation.set(0.024 * rustle + 0.27 * lift + 0.045 * air + 0.04 * impact, turn * 1.66,
      (0.022 * Math.sin(time * 1.82 - 0.97) + 0.069 * swing - drag * 0.012) * hairMotion)
  }
  return { weight, pose }
}
