import { Bone, MathUtils } from 'three/webgpu'
import { sculpt, sides, tau } from './sculpt.js'

// Four planted paws. Measure the femur, tibia, humerus and foreleg from
// each creature's own standing pose. Front and rear knees fold oppositely.
export function beast(actor, { front, rear, shoulder, neck, tail, build, walk = 1, wag = 1 }) {
  const bones = []
  function joint(parent, name, x, y, z) {
    const bone = new Bone()
    bone.name = name
    bone.position.set(x / 1000, y / 1000, z / 1000)
    parent.add(bone)
    bones.push(bone)
    return bone
  }
  const hip = joint(actor, 'Hips', 0, 0, 0)
  const body = joint(hip, 'Ribcage', 0, ...shoulder)
  const head = joint(body, 'Head', 0, neck[0] - shoulder[0], neck[1] - shoulder[1])
  const brush = joint(hip, 'Tail', 0, ...tail)
  const legs = []
  function chain(side, f) {
    const [w, y, z, ky, kz, ay, az] = f ? front : rear
    const name = (side === 1 ? 'Left' : 'Right') + (f ? 'Front' : 'Rear')
    const upper = joint(hip, name + 'Upper', side * w, y, z)
    const lower = joint(upper, name + 'Lower', 0, ky - y, kz - z)
    const paw = joint(lower, name + 'Paw', 0, ay - ky, az - kz)
    const l = Math.hypot(y - ky, kz - z), r = Math.hypot(ky - ay, az - kz)
    const start = Math.atan2(z - kz, y - ky), end = Math.atan2(kz - az, ky - ay)
    function solve(reach, rise, bob) {
      const down = y - ay - rise + bob
      const slide = az - z + reach
      const span = Math.max(1, Math.hypot(down, slide))
      const direction = Math.atan2(-slide, down)
      const u = Math.acos(MathUtils.clamp((l * l + span * span - r * r) / (2 * span * l), -1, 1))
      const v = Math.acos(MathUtils.clamp((r * r + span * span - l * l) / (2 * span * r), -1, 1))
      const bend = f ? 1 : -1
      upper.rotation.x = direction + u * bend - start
      lower.rotation.x = -bend * (u + v) - end + start
      paw.rotation.x = -upper.rotation.x - lower.rotation.x + rise / y * 0.65
    }
    legs.push({ f, side, solve })
    return { upper, lower, paw }
  }
  const limbs = sides.map((s) => {
    const back = chain(s, false), fore = chain(s, true)
    return { s, thigh: back.upper, shin: back.lower, foot: back.paw,
      arm: fore.upper, elbow: fore.lower, hand: fore.paw }
  })
  actor.updateMatrixWorld(true)
  const { part, finish } = sculpt(bones)
  // Keep the four feet on the same leg solver while a strike is active.
  // A running beast can slide into a crouch or reach with just one paw.
  let lunge = 0, crouch = 0, roar = 0, lead = 0
  function action(shot, age = 0) {
    if (!shot) {
      lunge = crouch = roar = lead = 0
    } else {
      const push = MathUtils.smoothstep(age, 0, shot.wind)
      const weight = MathUtils.smoothstep(age, 0, shot.wind * 0.43) *
        (1 - MathUtils.smoothstep(age, shot.hit + 0.07, shot.hit + 0.31))
      const calling = shot.attack.motion === 'howl' || shot.attack.motion === 'raise'
      lunge = calling ? 0 : push * weight
      crouch = weight * (1 - 0.63 * push)
      roar = calling ? push * weight : 0
      lead = shot.step === 1 ? 1 : -1
    }
    move(0, gait * 2)
  }
  const rig = { actor, hip, body, head, limbs, brush, action }
  build({ head: part(head), t: part(body, 0, undefined, [0, -shoulder[0], -shoulder[1]]),
    back: part(hip), tail: part(brush), legs: limbs.map(({ s, thigh, shin, foot, arm, elbow, hand }) =>
      ({ s, thigh: part(thigh), shin: part(shin), foot: part(foot, rear[5]), arm: part(arm), elbow: part(elbow), hand: part(hand, front[5]) })) })
  let time = 0, phase = 0, gait = 0
  function move(dt, speed, jump, clip = -1) {
    const velocity = clip < 0 ? speed : [0, 2.3, 7.8][clip] || 0
    const run = MathUtils.smoothstep(velocity, 2.6, 7.8)
    gait += (Math.min(1, velocity / 2) - gait) * (1 - Math.exp(-12 * dt))
    time += dt
    phase = (phase + dt * (1.31 + run * 0.93) * gait * walk) % 1
    const bob = (16 + run * 29) * (Math.cos(phase * tau * 2) - 0.8) * gait - front[1] * 0.105 * crouch
    hip.position.y = bob / 1000
    body.rotation.x = 0.018 * Math.sin(time * 2.9) + gait * Math.sin(2 * tau * phase) * 0.058
    head.rotation.set(-body.rotation.x * 0.7 + Math.sin(time * 2.35) * 0.04,
      0.12 * Math.sin(time * 1.1) * (1 - gait), 0.022 * Math.sin(time * 1.65))
    body.rotation.x += 0.11 * crouch - 0.13 * roar
    head.rotation.x += 0.15 * crouch - 0.39 * roar + 0.13 * lunge
    head.rotation.y += lead * 0.18 * lunge
    brush.rotation.y = Math.sin(time * 2.9 + gait * 3) * 0.21 * wag
    brush.rotation.x = (0.066 * Math.sin(time * 3.63) - 0.22 * gait) * wag
    for (const { f, side, solve } of legs) {
      const t = (phase + (side === 1 ? 0.5 : 0) + (f ? 0 : 0.38 + 0.12 * run)) % 1
      const u = MathUtils.clamp((t - 0.51) / 0.49, 0, 1)
      const length = (f ? front : rear)[1]
      const reach = (0.255 - t + u * u * (3 - 2 * u)) * (0.87 + run * 0.75)
      const rise = Math.sin(Math.PI * u) ** 1.4 * (0.16 + run * 0.13)
      const paw = f && side === lead ? lunge : 0
      solve(length * (reach * gait + paw * 0.39), length * (rise * gait + paw * 0.31), bob)
    }
  }
  return { bones, finish, rig, move }
}
