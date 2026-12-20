import { bridges } from './links.js'
import { houses, ground } from './route.js'
import { venues } from './districts.js'

export const dayLength = 360
export const periods = ['Morning', 'Afternoon', 'Evening', 'Night']
const specialties = {
  Medic: ['Nurse', 'Medic trainee', 'Herbalist'],
  Instructor: ['Student', 'Student', 'Coach'],
  Teacher: ['Student', 'Tutor', 'Student'],
  Artisan: ['Engineer', 'Engineer', 'Carver'],
  Captain: ['Scout', 'Archivist aide', 'Clerk'],
  Quartermaster: ['Loader', 'Loader', 'Supplier'],
  Innkeeper: ['Cook', 'Cook', 'Host'],
  Weaver: ['Dyer', 'Spinner', 'Tailor'],
}
const work = {
  Medic: 'sorting herbs',
  Instructor: 'training',
  Teacher: 'studying',
  Artisan: 'carving joints',
  Captain: 'checking dispatches',
  Quartermaster: 'unloading supplies',
  Weaver: 'weaving',
  Innkeeper: 'preparing meals',
}
function path(points) {
  let length = 0
  const legs = []
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      dx = points[i][0] - x,
      dz = points[i][1] - z
    const size = Math.hypot(dx, dz)
    if (!size) continue
    legs.push({ x, z, dx, dz, size, start: length, end: length + size })
    length += size
  }
  return { legs, length }
}
function walk(route, distance, reverse, task) {
  const d = reverse ? route.length - distance : distance
  const leg = route.legs.find((l) => l.end >= d) ?? route.legs.at(-1)
  const f = Math.min(1, Math.max(0, (d - leg.start) / leg.size))
  return {
    x: leg.x + leg.dx * f,
    z: leg.z + leg.dz * f,
    yaw: Math.atan2(leg.dx, leg.dz) + (reverse ? Math.PI : 0),
    moving: true,
    task,
  }
}
function still([x, z], task, yaw) {
  return { x, z, task, yaw, moving: false }
}

// Schedule distances are in metres. Every bend is on a cross street or at
// the centre of a doorway. No interpolated shortcut through a round wall.
export function population() {
  return venues.flatMap((v, index) => {
    const get = (lot) => houses.find((h) => h.venue?.id === v.id + '.' + lot)
    const home = get(2),
      store = get(3),
      s = v.side,
      z = v.z
    return [
      'Resident',
      'Carrier',
      'Vendor',
      'Guard',
      ...specialties[v.role],
    ].map((role, i) => {
      const id = v.id + '.person.' + i,
        name = role + ' · ' + v.name + ' ' + (i + 1)
      const lane = v.x + s * (7.45 + 0.26 * (i % 4)),
        inner = v.x + s * (-8.35 + 0.23 * (i % 3)),
        cross = z - 7.5
      const start = [home.x - s * (0.8 + 0.42 * (i % 4)), z]
      const guard = i === 3
      const porch = [lane, z]
      const outer = [lane, z - 15]
      const office = [inner, z]
      const alley = [inner, z - 15]
      const destinations = [
        [porch, outer, [lane, z - 19]],
        [porch, [lane, cross], [inner, cross], alley, [v.x - s * 1.15, z - 15]],
        [porch, outer, [store.x - s * 0.6, z - 15]],
        [
          porch,
          outer,
          [lane, cross],
          [inner, cross],
          office,
          [inner, z + 5],
          office,
          [inner, cross],
          [lane, cross],
          porch,
        ],
        [porch, [lane, cross], [inner, cross], office, [v.x - s * 1.4, z]],
        [porch, [lane, cross], [inner, cross], alley, [v.x - s * 2.6, z - 15]],
        [porch, outer, [store.x - s * 2.3, z - 15]],
      ][i]
      if (i === 2) {
        // Walk around the counter at its open end before starting a shift.
        destinations.push(
          [store.x - s * 0.6, z - 13.43],
          [store.x + s * 2.72, z - 13.43],
          [store.x + s * 2.72, z - 15],
        )
      } else if (!guard && i > 0) {
        const [ex, ez] = destinations.at(-1)
        destinations.push([ex, ez + (i % 2 ? 1 : -1) * 1.1])
      }
      const route = path(guard ? destinations : [start, ...destinations])
      const task = [
        'visiting neighbours',
        'delivering supplies',
        'trading',
        'on watch',
        work[v.role],
        work[v.role],
        'assisting the vendor',
      ][i]
      return {
        id,
        name,
        role,
        route,
        start,
        end: destinations.at(-1),
        task,
        side: s,
        guard,
        offset: (index * 13 + i * 7) % 34,
        zone: v.name,
        home,
        store,
        index: i,
      }
    })
  })
}
export function sample(person, seconds, storm = 0) {
  const { route, start, end, side, offset, task, index, guard } = person
  const time = (seconds + dayLength) % dayLength
  if (guard) {
    const d =
      ((((time + offset) * Math.round((dayLength * 1.38) / route.length)) /
        dayLength) %
        1) *
      route.length
    const patrol = walk(
      route,
      d,
      false,
      storm > 0.65
        ? 'watching the pass'
        : time >= 270
          ? 'night patrol'
          : 'patrolling',
    )
    if (person.roof) patrol.y = person.roof.a.h
    return patrol
  }
  const elapsed = time - offset
  if (elapsed < 0 || elapsed >= 238)
    return still(start, 'resting', (side * Math.PI) / 2)
  const speed = 1.45
  if (elapsed < route.length / speed)
    return walk(route, elapsed * speed, false, 'heading to work')
  if (elapsed >= 238 - route.length / speed)
    return walk(
      route,
      (elapsed - 238) * speed + route.length,
      true,
      'returning home',
    )
  if (index === 0 || index === 1) {
    // Repeat a short walk and pause between deliveries.
    const cycle = (elapsed - route.length / speed) % 72
    const range = Math.min(13, route.length)
    const back = Math.min(
      range,
      cycle * 1.1,
      Math.max(0, (40 - cycle) * 1.1),
      Math.max(0, (238 - route.length / speed - elapsed) * 1.1),
    )
    if (back > 0 && back < range)
      return cycle < 20 && cycle < 238 - route.length / speed - elapsed
        ? walk(route, back, true, task)
        : walk(route, route.length - back, false, task)
    if (back === range)
      return { ...walk(route, range, true, 'waiting'), moving: false }
  }
  return still(
    end,
    storm > 0.65 ? 'sheltering' : task,
    ((index === 2 ? -side : side) * Math.PI) / 2,
  )
}

export function wardRoutes() {
  const workers = []
  for (const [ward, road] of patrolStreets.entries()) {
    const sites = []
    for (let j = 3; j < road.length - 4; j++) {
      const [x, z] = road[j],
        [u, v] = road[j + 4]
      if (
        landmarks.some((a) => Math.hypot(a.x - x, a.z - z) < a.r + 24) ||
        z > -84 ||
        Math.hypot(x - u, z - v) < 9 ||
        Array.from({ length: 32 }, (_, i) =>
          ground(x + ((u - x) * i) / 31, z + ((v - z) * i) / 31),
        ).some((y) => y !== 0)
      )
        continue
      sites.push([
        [x, z],
        [u, v],
      ])
    }
    for (let i = 0; i < 8; i++) {
      const roof = i === 6 ? bridges.find((b) => b.a.ward === ward) : undefined
      const [start, end] = roof
        ? [
            [roof.a.x, roof.a.z],
            [roof.b.x, roof.b.z],
          ]
        : sites[Math.floor((i * sites.length) / 8)]
      const guard = i % 3 === 0
      const role = guard ? 'Guard' : i % 2 ? 'Carrier' : 'Vendor'
      workers.push({
        id: 'road.' + ward + '.' + i,
        roof,
        name: role + ' · ' + regions[ward],
        role,
        index: i,
        guard,
        start,
        end,
        home: { x: start[0], z: start[1] },
        route: path(guard ? [start, end, start] : [start, end]),
        offset: (ward * 13 + i * 9) % 31,
        task: role === 'Vendor' ? 'trading' : 'sorting deliveries',
        ward,
      })
    }
  }
  return workers
}
import { patrolStreets, landmarks, regions } from './basin.js'
