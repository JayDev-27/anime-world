import { local, seed } from '../../world/streetDetail/engine.js'
import { ground } from '../route.js'

// Short errands use the same street clearance as a player. Reserve both legs
// before assigning the shift so two visitors never occupy the same spot.
export function visits(workers, objects) {
  const spare = workers.filter(
    (p) => p.profile === 'trade' && p.anchor.type === 'cargo',
  )
  // Wider frontage can leave fewer clear cargo anchors. Use surplus
  // non-civic shifts to keep the market and neighborhood pairs together.
  for (const worker of workers.toReversed()) {
    if (spare.length >= 8) break
    if (
      worker.guard ||
      worker.terrace ||
      worker.seat ||
      worker.anchor.building.startsWith('avenue.') ||
      worker.anchor.building.startsWith('wind.site.') ||
      worker.profile === 'medical' ||
      worker.anchor.type === 'spices' ||
      spare.includes(worker)
    )
      continue
    spare.unshift(worker)
  }
  const solids = objects.filter((a) => a.r)
  const occupied = workers.flatMap((p) =>
    [p.home, p.anchor.workEnd].filter(Boolean),
  )
  const walkable = (p) =>
    ground(p.x, p.z) === 0 &&
    !solids.some((a) => Math.hypot(p.x - a.x, p.z - a.z) < a.r + 0.45) &&
    !occupied.some((a) => Math.hypot(p.x - a.x, p.z - a.z) < 0.82)
  function assign(a, u, v, du, dv, task) {
    if (!spare.length) return false
    const points = Array.from({ length: 17 }, (_, i) =>
      local(a, u + (du * i) / 16, v + (dv * i) / 16),
    )
    if (!points.every(walkable)) return false
    occupied.push(...points)
    const worker = spare.pop()
    Object.assign(worker, {
      role: 'Resident',
      profile: 'home',
      guard: false,
      name: (a.type === 'spices' ? 'Shopper · ' : 'Neighbor · ') + a.district,
      home: points[0],
      anchor: { ...a, workEnd: undefined },
      visit: { end: points.at(-1), task },
      offset: seed(a.id + task) % 12,
    })
    return true
  }
  for (const a of objects) {
    if (a.type === 'spices' && Math.abs(a.x) < 11 && Math.abs(a.z) < 15)
      assign(a, 0, 3.45, 0, -2.12, 'choosing spices')
  }
  for (const a of objects) {
    if (
      a.type !== 'shadeTree' ||
      a.profile !== 'home' ||
      Math.abs(a.x) < 16 ||
      a.district === 'Solitude Court'
    )
      continue
    for (const s of [-1, 1]) {
      if (assign(a, s * 1.85, 3.35, -s * 0.95, -1.46, 'visiting neighbors')) {
        assign(a, -s * 1.65, 2.94, s * 0.85, -1.02, 'sharing news')
        break
      }
    }
  }
}
export function visiting(p, time) {
  const { home, visit, anchor } = p
  const phase = (time + p.offset) % 36
  const t = Math.max(0, Math.min(1, phase / 3, (28 - phase) / 3))
  const x = home.x + (visit.end.x - home.x) * t,
    z = home.z + (visit.end.z - home.z) * t
  const moving = t > 0 && t < 1
  const market = anchor.type === 'spices'
  const stop = market ? anchor : local(anchor, 0, 1.92)
  const target =
    t === 0
      ? local(anchor, 0, 6)
      : moving
        ? phase < 3
          ? visit.end
          : home
        : stop
  return {
    x,
    z,
    moving,
    task: moving
      ? 'walking through the lane'
      : t === 0
        ? 'looking down the street'
        : visit.task,
    yaw:
      Math.atan2(target.x - x, target.z - z) +
      (moving ? 0 : 0.1 * Math.sin(time * 1.8 + p.offset)),
    basket: market,
  }
}
