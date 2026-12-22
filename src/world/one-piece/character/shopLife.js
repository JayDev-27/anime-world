import { clearFloor } from '../maps/households.js'
import { occupation } from './routine.js'

// Find the nearest empty stretch of floor facing an actual work surface.
// Reserve the right aisle for shoppers and leave the stair landing clear.
export function shopRoute(plan) {
  const find = (type) => plan.blocks.find((b) => b.type === type)
  const desk = find('counter')
  const display = plan.blocks.at(-1)
  const work = find('drydock') ?? find('loom') ?? find('chartdesk') ?? find('signature')
  const side = !!plan.keeper.yaw
  const browse = { x: display.x - display.w / 2 - 0.59, z: display.z + 0.16, yaw: Math.PI / 2 }
  const pay = {
    x: side ? desk.x + 1.55 : desk.x + desk.w * 0.32,
    z: side ? desk.z + 0.58 : desk.z + 1.08,
  }
  pay.yaw = Math.atan2(desk.x - pay.x, desk.z - pay.z)
  let helper,
    score = Infinity
  for (let x = -plan.width + 0.85; x < -0.57; x += 0.18)
    for (let z = -plan.depth + 0.55; z < plan.entrance; z += 0.18) {
      if (!clearFloor(plan, x, z) || Math.hypot(x - plan.keeper.x, z - plan.keeper.z) < 1.39)
        continue
      const dx = Math.abs(x - work.x) - work.w / 2,
        dz = Math.abs(z - work.z) - work.d / 2
      const value =
        Math.abs(Math.max(dx, dz) - 0.49) +
        Math.abs(Math.min(dx, dz) + Math.min(work.w, work.d) / 2) * 0.27 +
        (x < work.x ? 0.45 : 0) +
        (z < work.z ? 0.28 : 0)
      if (value < score) {
        score = value
        helper = { x, z, yaw: Math.atan2(work.x - x, work.z - z) }
      }
    }
  // The counter and display share an unobstructed lane along the front of the stairs.
  const length = Math.hypot(pay.x - browse.x, pay.z - browse.z)
  return {
    yard: plan.style === 'yard',
    helper,
    pay,
    browse,
    length,
    heading: Math.atan2(pay.x - browse.x, pay.z - browse.z),
  }
}

const smooth = (t) => {
  const k = Math.max(0, Math.min(1, t))
  return k * k * (3 - 2 * k)
}
const turnAngle = (from, to, k) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * smooth(k)

export function shopActivity(route, customer, helper, keeper, t) {
  const { browse, pay, heading, length } = route
  const cycle = t + keeper.profile.index * 4.37
  const u = cycle % 22
  const v = Math.max(0, Math.min(1, u < 12 ? (u - 4) / 4 : (19 - u) / 4))
  const f = v * v * (3 - 2 * v)
  const { yard } = route
  customer.x = browse.x + (pay.x - browse.x) * (yard ? f * (2 - f) : f)
  customer.z = browse.z + (pay.z - browse.z) * (yard ? f * f : f)
  const angle = yard ? Math.atan2((pay.x - browse.x) * (1 - f), (pay.z - browse.z) * f) : heading
  customer.gait = Math.min(1, (6 * v * (1 - v) * length) / 4)
  customer.stride = ((Math.floor(cycle / 22) * 2 + (u < 12 ? f : 2 - f)) * length * Math.PI) / 0.57
  // Blend turns across the four pauses so shoppers pivot smoothly instead of snapping.
  customer.yaw =
    u < 4.2
      ? turnAngle(browse.yaw, angle, (u - 3.35) / 0.85)
      : u < 8.55
        ? turnAngle(angle, pay.yaw, (u - 7.7) / 0.85)
        : u < 15.25
          ? turnAngle(pay.yaw, angle + Math.PI, (u - 14.4) / 0.85)
          : turnAngle(angle + Math.PI, browse.yaw, (u - 18.65) / 0.85)
  const ordering = u > 8.2 && u < 10.8
  const listening = u >= 10.8 && u < 14.65
  customer.speech = ordering
  customer.task =
    customer.gait > 0.015
      ? 'walk'
      : ordering
        ? 'talk'
        : listening
          ? 'inspect'
          : keeper.profile.home.trade.stock === 'coffee'
            ? 'drink'
            : 'read'
  helper.task = occupation({
    profile: keeper.profile,
    shift: keeper.shift,
    gait: 0,
    station: Number(cycle % 13 < 6),
  })
  helper.yaw = route.helper.yaw + 0.19 * Math.sin(cycle * 1.32)
  if (!keeper.talking && !keeper.rest && keeper.gait < 0.05 && (listening || ordering)) {
    const face = Math.atan2(customer.x - keeper.x, customer.z - keeper.z)
    const blend = smooth((u - 8.2) / 0.35) * (1 - smooth((u - 14.3) / 0.35))
    keeper.yaw = turnAngle(keeper.yaw, face, blend)
    keeper.speech = listening
    keeper.task = listening ? 'talk' : 'serve'
  }
}
