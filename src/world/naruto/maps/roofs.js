import { buildings, groundLevel } from './city.js'
import { clamp, eye, summit } from './route.js'

// Walk on the flat portion of each roof. Keep the player off the sloping
// tiles and clear of water tanks, chimney stacks, parapets and cupolas.
export function roof(a) {
  if (!a) return
  const { x, z, w, d } = a
  const surface = (y, rx, rz, avoid = () => false, dx = 0, dz = 0, lens) => {
    const free = (X, Z) => Math.abs(X - x) < rx && Math.abs(Z - z) < rz && !avoid(X - x, Z - z)
    // The camera can hang over an edge, but signs can extend past it too.
    const obstructed = (X, Z) =>
      lens ? lens(X - x, Z - z) : Math.abs(X - x) < rx && Math.abs(Z - z) < rz && avoid(X - x, Z - z)
    const outside = (X, Z) => {
      const u = X - x,
        v = Z - z
      if (a.id === 'hospital') return Math.abs(u) >= rx || Math.abs(v) >= 6.7
      if ((a.round && a.id !== 'aviary') || a.kind === 'exam') return Math.hypot(u, v) >= rx
      return Math.abs(u) >= rx || Math.abs(v) >= rz
    }
    return { a, free, obstructed, outside, y, at: [x + dx, y + eye, z + dz] }
  }
  if (a.kind === 'exam') {
    const tank = (u, v) => Math.hypot(u + 1.15, v - 0.7) < 0.69
    return surface(
      39.15,
      1.84,
      1.84,
      (u, v) => Math.hypot(u, v) > 1.84 || tank(u, v),
      0, 0, tank,
    )
  }
  if (a.id === 'tower') return surface(32.6, 1.1, 1.1)
  if (a.id === 'academy') return surface(21.99, 2.9, 2.9, (u, v) => Math.hypot(u, v) < 1.2, 0, 2)
  if (a.id === 'aviary') return surface(22.02, 1.8, 1.8)
  if (a.id === 'hospital') {
    const tanks = (u, v) => Math.hypot(Math.abs(u) - 7, v + 3) < 2.8
    return surface(
      17.74,
      11.9,
      7.2,
      (u, v) => tanks(u, v) || (Math.abs(u) < 2.5 && v > 6.7),
      0,
      4,
      (u, v) => tanks(u, v) || (Math.abs(u) < 2.5 && v > 6.7 && v < 8.3),
    )
  }
  if (a.market) {
    if (a.z % 18 === 0)
      return surface(
        a.height + 2.32,
        2.81,
        2.69,
        (u, v) => Math.hypot(u, v - 0.8) < 1.42 || Math.hypot(u + 1.96, v - 0.74) < 1.14,
        0,
        -1.54,
      )
    return surface(a.height + 4.44, 1.79, 1.49, (u, v) => Math.hypot(u + 1, v) < 0.37)
  }
  if (a.height || a.round) {
    const r = w / 2,
      h = a.height || 13
    const edge = a.round ? r * 0.54 - 0.24 : r * 0.61 - 0.22
    return surface(
      h + (a.round ? 2.31 : r * 0.54 + 0.134),
      edge,
      edge,
      (u, v) =>
        (a.round && Math.hypot(u, v) > edge) ||
        Math.hypot(u - 0.71, v) < 1.59 ||
        Math.hypot(u + 0.8, v + 0.9) < 0.7 ||
        (a.id === 'apartment' && Math.hypot(u, v) < 1.65),
      0,
      edge - 0.17,
    )
  }
  return surface(
    (a.kind === 'estate' || a.kind === 'shrine' ? 1 : a.kind === 'police' ? 3 : 2) * 4.4 + 3.32,
    w * 0.295,
    d * 0.295,
    (_, v) => Math.abs(v) < 0.42,
    0,
    1.8,
  )
}

// The camera tests the same airspace many times per tick. Index the fixed
// footprints once so a lens sweep does not scan the whole village.
const grid = new Map()
const cell = v => Math.floor(v / 12)
const tile = (i,j) => 1024*i+j
for (const a of buildings) {
  const deck = roof(a)
  for (let i=cell(a.x-a.w/2-1); i<=cell(a.x+a.w/2+1); i++)
    for (let j=cell(a.z-a.d/2-1); j<=cell(a.z+a.d/2+1); j++) {
      const key = tile(i,j)
      if (!grid.has(key)) grid.set(key,[])
      grid.get(key).push(deck)
    }
}

export function flightRoof(x,z,pad = 0) {
  if (summit.free(x,z)) return summit
  const lot = grid.get(tile(cell(x),cell(z)))
  if (!lot) return null
  let top = null
  for (const deck of lot) {
    const a = deck.a, u = Math.abs(x-a.x), v = Math.abs(z-a.z)
    if (u > a.w/2+pad || v > a.d/2+pad) continue
    if ((a.round || a.kind==='exam') && Math.hypot(u,v)>a.w/2+pad) continue
    if (a.id==='tower' && u>19+pad && v>9+pad) continue
    if (!top || top.y<deck.y) top=deck
  }
  return top
}

// Above an eave or water tank, choose the nearest safe point on the way
// to the existing roof-leap anchor. A clear vertical landing never drifts.
export function roofDescent(pos, deck) {
  const x = pos.x, y = pos.y, z = pos.z
  let u=x, v=z
  if (!deck.free(x,z)) {
    const [X,,Z] = deck.at
    const n = Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/.14))
    for (let i=1; i<=n; i++) {
      u=x+(X-x)*i/n
      v=z+(Z-z)*i/n
      if (deck.free(u,v) && !deck.obstructed?.(u,v)) break
    }
  }
  const target = deck.y + eye
  const span = Math.hypot(u-x,v-z)
  const lift = Math.max(0, Math.min(3,span) - (y-target)*.5)
  const duration = Math.max(.15, Math.sqrt(Math.max(0,y-target)/10), span/9, lift*.24)
  let elapsed=0
  return dt => {
    elapsed = Math.min(duration,elapsed+dt)
    const t = elapsed/duration
    const f = Math.min(1,t*1.6)
    const drift = f*f*(3-2*f)
    pos.set(x+(u-x)*drift, y+(target-y)*t*t + lift*4*t*(1-t), z+(v-z)*drift)
    return elapsed===duration
  }
}

export function nextRoof(pos, yaw, current) {
  let best,
    cost = Infinity
  for (const a of buildings) {
    if (a === current?.a) continue
    const dx = a.x - pos.x,
      dz = a.z - pos.z
    const r = Math.hypot(dx, dz)
    const facing = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / r
    if (facing < 0.52 || r > (current ? 34 : 24)) continue
    const score = r * (1 + 2.25 * (1 - facing))
    if (score < cost) {
      best = roof(a)
      cost = score
    }
  }
  return best
}
export function flight(pos, from, to, landing) {
  const start = [pos.x, pos.y, pos.z]
  const [x, z] = landing ?? (from || to).a.door
  const end = to ? to.at : [x, eye + groundLevel(x, z), z]
  const span = Math.hypot(end[0] - start[0], end[2] - start[2])
  // The guided move only serves explicit roof travel or an eave crossing.
  // Rise rapidly on ascent, clear the roof horizontally on descent.
  const hospital=(from??to).a.id==='hospital'
  const peak = Math.max(start[1], end[1]) + (hospital?5.75:landing ? 1.32 : 4.35)
  const up = Math.sqrt((2 * (peak - start[1])) / 40)
  const down = Math.sqrt((2 * (peak - end[1])) / 40)
  const duration = Math.max(up + down, 0.78 + span * 0.026)
  let elapsed = 0
  return (dt) => {
    elapsed = Math.min(duration, elapsed + dt)
    const t = elapsed / duration
    const pivot = up / (up + down)
    const height =
      t < pivot
        ? peak - (peak - start[1]) * (1 - t / pivot) ** 2
        : peak - (peak - end[1]) * ((t - pivot) / (1 - pivot)) ** 2
    // A delayed crossing keeps the player's boots above the hospital
    // sign and rails. Keep the guided arc tangent to both end points.
    const startTravel=!from?pivot*.67:hospital&&!to?pivot*.35:0
    const endTravel=!to?pivot+(1-pivot)*.31:1
    const u=clamp((t-startTravel)/(endTravel-startTravel),0,1)
    const f=u*u*(3-2*u)
    pos.set(start[0] + (end[0] - start[0]) * f, height, start[2] + (end[2] - start[2]) * f)
    return elapsed === duration
  }
}
