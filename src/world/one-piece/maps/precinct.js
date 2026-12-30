import { crossing, gates, hesitation } from './enies/layout.js'
import { gallery, galleryWalk } from './steps.js'
import { hitsTree, keepWalk } from './greens.js'
// Gate, corridors and side streets share a single local frame with the renderer.
import { courtX, pierWalk } from './coast.js'
export { courtX }
export const barracks = []
for (const side of [-1, 1])
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 3; col++) {
      const i = row * 3 + col + Number(side > 0) * 12
      barracks.push({
        x: side * (18 + col * 21),
        z: -58 - row * 22,
        w: 13 + (i % 3),
        d: 14 + (i % 4),
        h: 10 + ((i * 7) % 9),
        i,
      })
    }
// The paving and collision follow identical 6 m courses along the cliff.
export const rim = Array.from({ length: 20 }, (_, i) => ({
  z: -57 - i * 6,
  edge: Math.round(114 - 0.0069 * (57 + i * 6 - 114) ** 2),
}))
export function rimWidth(z) {
  if (z > -54 || z <= -174) return 72
  return rim[Math.floor((-z - 54) / 6)].edge
}
for (const side of [-1, 1]) {
  for (const [j, z] of [-70, -91, -112, -133, -154, -92, -112, -132].entries()) {
    const i = 28 + j + (side > 0 ? 8 : 0)
    barracks.push({ i, x: side * (j < 5 ? 81 : 99), z, w: 12, d: 13, h: 8 + ((i * 7) % 11) })
  }
}
// Keep the office numbering independent of which street face is used.
for (const b of barracks) {
  b.dept = (b.i * 5 + Math.floor(b.i / 6) * 2 + Math.floor(b.i / 12)) % 6
  if (Math.abs(b.x) === 18) {
    b.walk = {
      side: -Math.sign(b.x),
      depth: 3.75,
      piers: Array.from({ length: 5 }, (_, i) => (i / 4 - 0.5) * (b.d - 0.68)),
    }
  }
}
function hitsOffice(b, x, z) {
  const dz = z - b.z
  if (
    Math.abs(x - b.x) >= b.w / 2 + (b.walk?.side === Math.sign(x - b.x) ? 0.66 : 0.59) ||
    Math.abs(dz) >= b.d / 2 + 1.19
  )
    return false
  if (!b.walk) return true
  const { side, depth, piers } = b.walk
  const across = (b.x - x) * side + b.w / 2
  if (across > depth - 0.56) return true
  if (Math.abs(dz) > b.d / 2 + 0.39) return false
  if (across > depth - 1.02) return true
  return piers.some((v) => across ** 2 + (dz - v) ** 2 < 0.66 ** 2)
}
export const lookout = { z: -123, x: rimWidth(-123), length: 8, width: 6 }
export const avenueFixtures = []
for (const side of [-1, 1]) {
  for (let j = 0; j < 9; j++)
    avenueFixtures.push({ x: side * 9, z: -48 - j * 11, tree: j % 2 === 0 })
  for (const z of [-46, -140, -168]) {
    for (const u of [24, 44, 64]) {
      if (z === -168 && u < 47) continue
      avenueFixtures.push({ x: side * u, z, tree: true })
    }
  }
  for (const z of [-136, -7])
    for (const u of [15, 25]) avenueFixtures.push({ x: side * u, z, tree: true })
}
export function judicialWalk(x, z) {
  if(x>11.62 && x<16.38 && z>=-400.4 && z<=-377) return true
  const u = Math.abs(x)
  if (
    u > 7.8 &&
    avenueFixtures.some(
      (f) =>
        Math.abs(f.x - x) < (f.tree ? 1.04 : 0.545) && Math.abs(f.z - z) < (f.tree ? 1.04 : 0.545),
    )
  )
    return false
  if ((z > -43 || z < -145) && hitsTree(x, z)) return false
  if (pierWalk(u, z)) return true
  if (z >= 72) return u < 30 && z <= 92
  if (z > 26.32) return u < 15.36
  if (z >= -42) {
    if (u > 36.31) return false
    // A garden path on each flank bypasses both gatehouses. Only the
    // masonry, attached columns and round bastions obstruct the route.
    for (const { z: centre, half, gap } of gates) {
      const dz = z - centre
      if ((u - half) ** 2 + dz * dz < 4.73 ** 2) return false
      if ((u - gap - 2.78) ** 2 + (dz - 4) ** 2 < 2.47 ** 2) return false
      if (Math.abs(dz) < 6.52 && u > gap && u <= half + 0.42) return false
    }
    return true
  }
  // Follow the actual 43 m wing and round corner turret. A rectangular
  // limit across the whole facade blocked the recesses beside the tower.
  if (z >= -145 || (u > 43.42 && z >= -177)) {
    if ((u - 41) ** 2 + (z + 158) ** 2 < 6.4 ** 2) return false
    if (u > rimWidth(z) - 1)
      return (
        x > 0 &&
        Math.abs(z - lookout.z) < lookout.width / 2 - 0.5 &&
        x < lookout.x + lookout.length - 0.62
      )
    return !barracks.some((b) => hitsOffice(b, x, z))
  }
  if (z >= -177) return u < 6.52 || Math.abs(u - gallery.axis) < gallery.width / 2 - 0.68
  if (z >= crossing.start) return u < 71 && (u - 8) ** 2 + (z + 182) ** 2 > 2.54 ** 2
  if (z >= crossing.end) return u < crossing.width / 2 - crossing.margin || galleryWalk(x, z)
  // Tower promenade continues around the circular corner towers.
  if (z >= hesitation.start) {
    if (u > 28.27 || (z < -259.94 && Math.abs(u - 7.15) < 1.48)) return false
    if (z < -255.99 || z > -237) return true
    return u < 5.26 || (u > 20.01 && (u - 14) ** 2 + (z + 247) ** 2 > 8.86 ** 2)
  }
  if (z > hesitation.end) return u < hesitation.width / 2 - hesitation.margin
  return keepWalk(x, z)
}
export const courtStops = [
  { name: 'Main Gate', x: 760, z: 68, yaw: 0, pitch: 0.406 },
  { name: 'Gate Gardens', x: courtX + 9.1, z: 60, yaw: -0.45, pitch: -0.11 },
  { name: 'East Orchard', x: courtX + 23.4, z: -18, yaw: -0.23, pitch: -0.061 },
  { name: 'Judicial Avenue', x: 760, z: -46, yaw: 0, pitch: 0.13 },
  { name: 'Courthouse', x: 760, z: -128, yaw: 0, pitch: 0.42 },
  { name: 'Tower of Justice', x: 760, z: -186, yaw: 0, pitch: 0.35 },
  {
    name: 'Court Lookout',
    x: courtX + lookout.x + lookout.length - 0.96,
    z: lookout.z,
    yaw: -1.19,
    pitch: -0.429,
  },
  { name: 'Tower Promenade', x: courtX + 24.81, z: -233, yaw: 0, pitch: -0.11 },
  { name: 'Justice Gardens', x: courtX + 4, z: -367, yaw: -1.01, pitch: -0.05 },
  { name: 'Bridge of Hesitation', x: 760, z: -267, yaw: 0, pitch: 0.148 },
]

// Both street faces of each block share one room, with independent exits.
export const departments = [
  [
    'Chart Bureau',
    'surveyor',
    'A tide chart makes a poor clock here. We mark our bearings by the tower shadow.',
  ],
  [
    'Dispatch',
    'courier',
    'A red seal travels by hand. Even the sea train waits for a second signature.',
  ],
  [
    'Watch Mess',
    'steward',
    'The last crew through the gate always gets the heel of the loaf. I save the soup for them.',
  ],
  [
    'Quartermaster',
    'armourer',
    'Salt eats buckles faster than leather. I keep a second set for every patrol.',
  ],
  ['Reading Room', 'librarian', 'Our earliest ledgers use the names of ships in place of dates.'],
  [
    'Night Watch',
    'duty officer',
    'We draw the curtains at the third bell. Without them nobody would sleep.',
  ],
  [
    'High Court',
    'court clerk',
    'The bell calls the court to order. Those seats along the aisle are for witnesses.',
  ],
  [
    'Records Hall',
    'archivist',
    'A water stain on the original stops at the exact height of the old pier.',
  ],
  [
    'Tower Council',
    'secretary',
    'From the high windows you can see a ship long before its crew can see the doors.',
  ],
  [
    'Signal Office',
    'signal officer',
    'The glass in each lamp is ground to a different angle. One beam for each station.',
  ],
]
export const civicDoors = []
function door(n, dept, x, z, dx, dz) {
  const id = 1000 + n
  const name =
    departments[dept][0] + (dept < 6 ? ' · ' + String(n < 24 ? n + 1 : n - 3).padStart(2, '0') : '')
  civicDoors.push({ id, dept, name, x: courtX + x, z, dx, dz })
}
for (const b of barracks)
  for (const s of [-1, 1]) {
    door(b.i, b.dept, b.x, b.z + (s * b.d) / 2, 0, s)
  }
for (const s of [-1, 1]) {
  const east = Number(s > 0)
  door(24 + east, 6 + east, 7 * s, -161, -s, 0)
  door(26 + east, 8 + east, 5.5 * s, -245, -s, 0)
}
export function civicEntry(p) {
  let best,
    nearest = 3.38
  for (const door of civicDoors) {
    const x = p.x - door.x,
      z = p.z - door.z,
      dist = Math.hypot(x, z)
    if (
      dist >= nearest ||
      x * door.dx + z * door.dz < 0 ||
      Math.abs(x * door.dz - z * door.dx) > 1.83
    )
      continue
    best = door
    nearest = dist
  }
  return best
}

export function civicPlan(address) {
  const { id, dept } = address
  const grand = dept >= 6
  const width = grand ? 8.8 : 5.35 + (id % 3) * 0.35 + (id >= 1028 ? 0.18 : 0)
  const depth = grand ? 11 : 6.1 + (id % 4) * 0.38
  const blocks = []
  function place(type, x, z, w, d) {
    blocks.push({ type, x, z, w, d })
  }
  const rows = [2, 3, 3, 3, 3, 3, 4, 4, 2, 3][dept]
  for (const s of [-1, 1]) {
    for (let i = 0; i < rows; i++) {
      const z =
        (i - (rows - 1) * 0.5) * (grand ? (dept === 8 ? 6.07 : 3.36) : dept === 0 ? 4.06 : 2.76) +
        0.41
      if ((dept === 3 || dept === 1) && (i === 1) === (s === -1)) continue
      const [type, w, d] = [
        ['charts', 2.14, 1.39],
        ['pigeonholes', 1.32, 2.47],
        ['mess', 2.58, 2.14],
        ['stores', 1.72, 1.91],
        ['library', 2.67, 1.01],
        ['bunk', 1.49, 2.33],
        ['benches', 4.87, 1.08],
        ['library', 3.86, 1.14],
        ['council', 2.42, 2.72],
        ['signal', 1.77, 1.77],
      ][dept]
      const offset =
        dept === 6
          ? 0.83
          : dept === 8
            ? 1.85
            : dept === 9
              ? 0.9 + 1.23 * i
              : ((id + i * 3 + Number(s > 0)) % 5) * 0.139
      place(type, s * (width - w / 2 - 1 - offset), z, w, d)
    }
  }
  const station = [-1.23, 1.47, 0, -1.12, 1.52, 0, 0, 2.31, -2.69, 0][dept]
  place('desk', station, -depth + 2.18, dept === 6 ? 7.45 : dept === 2 ? 6.21 : 3.42, 1.2)
  return { address, station, civic: true, width, depth, blocks, entrance: depth - 1.36, up: false }
}

// Face the entry from the street. Court stops follow the original rail indices.
for (const dept of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const door = civicDoors.find((d) => d.dept === dept && d.dz >= 0)
  courtStops.push({
    name: departments[dept][0],
    x: door.x + door.dx * 2.46,
    z: door.z + door.dz * 2.46,
    yaw: Math.atan2(door.dx, door.dz),
    pitch: 0.13,
  })
}

courtStops.push(
  { name: 'East Arcade', x: courtX + gallery.axis, z: -143, yaw: 0, pitch: 0.085 },
  { name: 'Falls Gallery', x: courtX - gallery.outer, z: -204, yaw: 1.18, pitch: -0.098 },
)

for (const s of [-1, 1])
  courtStops.push({
    name: s === 1 ? 'East Portico' : 'West Portico',
    x: courtX + s * 13.35,
    z: -48,
    yaw: 0,
    pitch: 0,
  })
courtStops.push(
  { name: 'Inner Gate', x: courtX + 5.5, z: -20, yaw: -0.53, pitch: 0.55 },
  { name: 'Cliff Garden', x: courtX - 108, z: -101, yaw: 0.61, pitch: -0.04 },
)

for (const side of [-1, 1])
  courtStops.push({
    name: side === 1 ? 'Sunrise Pier' : 'Sunset Pier',
    x: courtX + side * 45.6,
    z: 56,
    yaw: (-side * Math.PI) / 2,
    pitch: -0.17,
  })
courtStops.push({ name: 'Keep Shore', x: courtX, z: -380.1, yaw: 0, pitch: -0.14 })
