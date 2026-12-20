import { visits, visiting } from './visits.js'
import { seed, local } from '../../world/streetDetail/engine.js'
const shifts = {
  trade: ['Vendor', 'trading'],
  watch: ['Guard', 'checking the dispatch board'],
  school: ['Student', 'practising forms'],
  gate: ['Guard', 'inspecting cargo'],
  garden: ['Resident', 'watering seedlings'],
  birds: ['Worker', 'sorting courier tags'],
  home: ['Resident', 'collecting water'],
  medical: ['Medic', 'unpacking dressings'],
  craft: ['Worker', 'fitting puppet joints'],
}
export function assignments(objects) {
  const workers = objects.flatMap((a) => {
    if (!a.anchor) return []
    const h = seed(a.id)
    const avenue = a.building.startsWith('avenue.')
    if (avenue && a.type !== 'produce') return []
    if (a.profile === 'gate' && a.type !== 'cargo') return []
    const civic =
      avenue || a.building.startsWith('wind.site.') || a.profile === 'gate'
    if (
      (!civic && h % 4 !== 0) ||
      (civic && a.profile !== 'gate' && a.category === 'court' && h % 2 === 0)
    )
      return []
    const [role, task] = shifts[a.profile]
    return [
      {
        id: a.id + '/shift',
        role,
        task,
        guard: role === 'Guard',
        profile: a.profile,
        offset: h % 25,
        index: h % 3,
        home: a.anchor,
        anchor: a,
        name: role + ' · ' + a.district,
      },
    ]
  })
  // Transfer existing shifts to active corners. Do not spawn a second roster.
  // Retain the approved shift budget as additional frontages become available.
  workers.sort((a, b) => priority(b) - priority(a) || seed(a.id) - seed(b.id))
  function priority(p) {
    return (
      Number(p.profile === 'gate') * 6 +
      Number(p.anchor.building.startsWith('avenue.')) * 5 +
      Number(p.anchor.building.startsWith('wind.site.')) * 2 +
      Number(
        p.profile === 'home' ||
          p.anchor.type === 'cargo' ||
          p.profile === 'gate',
      ) *
        3
    )
  }
  workers.splice(52)
  const stands = objects.filter(
    (a) =>
      a.anchor &&
      a.profile === 'trade' &&
      Math.abs(a.x) < 11 &&
      Math.abs(a.z) < 15,
  )
  const merchants = workers.filter(
    (p) => p.anchor.type === 'cargo' && p.profile === 'trade',
  )
  for (const [i, a] of stands.entries()) {
    const worker = merchants[i]
    if (!worker) continue
    Object.assign(worker, {
      anchor: a,
      home: a.anchor,
      name: 'Vendor · ' + a.district,
    })
  }
  const marketSeats = objects.filter(
    (a) => a.type === 'shadeTree' && Math.abs(a.x) < 10,
  )
  const roofs = objects.filter((a) => a.type === 'terrace')
  const residents = workers.filter(
    (p) => p.profile === 'home' && p.anchor.type !== 'bench',
  )
  for (const [i, p] of residents.entries()) {
    p.terrace = roofs[i * 3]
    p.seat = marketSeats[i]
    if (p.seat) p.offset = i * 3
  }
  visits(workers, objects)
  return workers
}
export function shift(p, time, storm, phase) {
  const { home, anchor, offset, guard } = p
  const emergency = phase === 2 || phase === 3
  const medical = p.profile === 'medical' && phase >= 2 && phase <= 5
  const off =
    !guard &&
    !medical &&
    (emergency || storm > 0.65 || time < offset || time >= 210)
  if (p.visit && !off) return visiting(p, time)
  const pause =
    !guard && !medical && (time + offset) % 72 < 6 && p.role !== 'Vendor'
  if (!off && p.seat && time >= 30 && time < 65) {
    const a = p.seat
    return {
      ...local(a, 0, 1.09),
      y: 0.13,
      yaw: a.yaw,
      task: 'talking in the shade',
      moving: false,
      seated: true,
    }
  }
  if (!off && p.terrace && time >= 135 && time < 195) {
    const a = p.terrace
    return {
      ...local(a, 1.05, 0),
      y: a.y,
      yaw: a.yaw - Math.PI / 2,
      task: 'taking tea on the terrace',
      moving: false,
      seated: true,
    }
  }
  const end = anchor.workEnd
  const cycle = (time + offset) % 24
  const step =
    end && !off && !pause && !emergency
      ? Math.max(0, Math.min(1, (cycle - 8) / 2, (16 - cycle) / 2))
      : 0
  const x = home.x + step * ((end || home).x - home.x)
  const z = home.z + step * ((end || home).z - home.z)
  const moving = step > 0 && step < 1
  const inviting =
    p.role === 'Vendor' && !moving && cycle >= 17 && cycle < 23 && !off
  return {
    x,
    z,
    task: inviting
      ? 'calling to passersby'
      : off
        ? 'resting'
        : medical
          ? 'preparing emergency kits'
          : guard
            ? phase === 1 || emergency
              ? 'standing watch'
              : time > 240
                ? 'night patrol'
                : p.task
            : pause
              ? 'taking a break'
              : p.task,
    moving,
    yaw: moving
      ? anchor.yaw + (cycle > 12 ? Math.PI : 0)
      : inviting
        ? anchor.yaw
        : Math.atan2(anchor.x - x, anchor.z - z) + (pause ? Math.PI : 0),
  }
}
