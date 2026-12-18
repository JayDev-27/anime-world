// Gate, corridors and side streets share a single local frame with the renderer.
export const courtX = 760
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
  const u = Math.abs(x)
  if (
    u > 7.8 &&
    avenueFixtures.some(
      (f) =>
        Math.abs(f.x - x) < (f.tree ? 1.04 : 0.545) && Math.abs(f.z - z) < (f.tree ? 1.04 : 0.545),
    )
  )
    return false
  if (z >= 72) return u < 30 && z <= 92
  if (z >= 19) return u < 8
  if (z >= 7) return u < 5.49
  if (z >= -14) return u < 36
  if (z >= -42) return u < 6.32
  if (z >= -145 || (u > 47 && z >= -177)) {
    if (u > rimWidth(z) - 1)
      return (
        x > 0 &&
        Math.abs(z - lookout.z) < lookout.width / 2 - 0.5 &&
        x < lookout.x + lookout.length - 0.62
      )
    return !barracks.some(
      (b) => Math.abs(x - b.x) < b.w * 0.5 + 0.59 && Math.abs(z - b.z) < b.d * 0.5 + 1.19,
    )
  }
  if (z >= -177) return u < 6.52
  if (z >= -186) return u < 71
  if (z >= -226) return u < 5.23
  if (z >= -256) return u < 24 && (z > -237 || u < 5.26)
  return z >= -317.62 && u < 5.78
}
export const courtStops = [
  { name: 'Main Gate', x: 760, z: 68, yaw: 0, pitch: 0.406 },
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
    const dept = (b.i * 5 + Math.floor(b.i / 6) * 2 + Math.floor(b.i / 12)) % 6
    door(b.i, dept, b.x, b.z + (s * b.d) / 2, 0, s)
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
