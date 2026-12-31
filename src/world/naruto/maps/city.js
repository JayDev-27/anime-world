import { lanesideLots, wallX } from './neighborhoods.js'
import { foyer, inOffice, stairHeight, hall } from './residence.js'
import { examHeight, onForestFloor, trees, stream, roadside, forestGrade } from './exam-ground.js'
// One source of truth for lots, approaches, travel, collision and the atlas.
// Cell coordinates never depend on traversal order or rendering detail.
import { bridges, bed, naka, floatDepth, bridgeDeck, berths } from './waterline.js'
import { andons, cargo, face, mooringPosts, poles, quayRuns, skiffs } from './quay.js'
export { bridges }
export const bounds = { west: -wallX, east: wallX, north: -100, south: 77 }
export const marketNames = [
  'Apothecary',
  'Ironworks',
  'Sushi bar',
  'Tofu shop',
  'Yamanaka Flowers',
  'Sweet shop',
  'Tea house',
  'Dango stand',
  'Dining hall',
  'Hot springs',
  'General store',
  'Inn',
  'Bookshop',
  'Fruit market',
  'Soba shop',
  'Ichiraku Ramen',
  'Tea shop',
  'Guesthouse',
]
export const buildings = []
export const sites = []
const barriers = []
function block(x, z, w, d) {
  barriers.push({ x, z, w: w / 2, d: d / 2 })
}
function lot(id, name, x, z, w, d, kind, extra = {}) {
  const a = { id, name, x, z, w, d, kind, door: [x, z + d / 2 + 1.72], ...extra }
  buildings.push(a)
  if (a.landmark) sites.push(a)
  if (kind !== 'tower') block(x, z, w + 0.24, d + 0.24)
  return a
}
function outdoor(id, name, x, z, entry = [x, z + 5]) {
  sites.push({ id, name, x, z, door: entry, kind: 'open', landmark: true })
}
lot('tower', 'Hokage Residence', 0, -66, 52, 38, 'tower', { landmark: true, door: [0, -43] })
block(0, -66, 38, 38)
block(0, -66, 53, 18)
block(0, -46, 16, 4)
for (const side of [-1, 1]) {
  for (let i = -4; i <= 4; i++) {
    if (i === -2 || i === 1) continue
    const k = i + 4 + (side > 0 ? 9 : 0),
      name = marketNames[k]
    const kind =
      k === 15
        ? 'ramen'
        : k === 4
          ? 'flowers'
          : k === 9
            ? 'baths'
            : [6, 7, 8, 14, 16].includes(k)
              ? 'cafe'
              : [11, 17].includes(k)
                ? 'home'
                : 'shop'
    const id = { 15: 'ichiraku', 4: 'yamanaka', 9: 'springs', 6: 'tea' }[k] || 'market-' + k
    lot(id, name, side * 10.3, i * 9, 8.4, 8.7, kind, {
      market: true,
      height: 6.35 + (hash(side, i) > 0.55 ? 2.83 : 0) + hash(i + 22, side) * 0.73,
      door: [side * 3.05, i * 9],
      landmark: !id.startsWith('market'),
    })
    block(side * 5.35, i * 9, 2.26, 8.55)
    if (i % 2) block(side * 4.34, i * 9 + 1.37, 0.8, 0.16)
  }
  block(side * 6.15, 56.6, 0.97, 6.4)
  block((side * (wallX + 6)) / 2, 54, wallX - 6, 2)
  for (let i = -2; i <= 2; i++) block(side * 4.97, i * 18 + 4.4, 0.32, 0.32)
}
lot('academy', 'Ninja Academy', -46, -64, 25, 16, 'academy', { landmark: true })
lot('hospital', 'Konoha Hospital', 46, -64, 25, 16, 'hospital', { landmark: true })
lot('apartment', 'Naruto’s apartment', -46, 8, 13, 13, 'apartment', { landmark: true, round: true })
lot('hyuga', 'Hyūga estate', -140, -64, 30, 19, 'estate', { landmark: true })
lot('police', 'Military Police HQ', 136, -46, 21, 14, 'police', { landmark: true })
lot('shrine', 'Naka Shrine', 164, -78, 17, 13, 'shrine', { landmark: true })
lot('uchiha', 'Uchiha family home', 136, -78, 13, 12, 'estate', { landmark: true })
lot('grill', 'Yakiniku Q', 46, 8, 13, 12, 'grill', { landmark: true })
lot('dumplings', 'Dango shop', -64, -10, 11, 10, 'cafe', { landmark: true })
lot('library', 'Village archives', -28, -28, 12, 11, 'library', { landmark: true })
lot('missions', 'Mission office', 28, -28, 11, 10, 'office', { landmark: true })
lot('inn', 'River inn', 82, -28, 12, 11, 'home', { landmark: true })
lot('post', 'Post office', 28, 26, 11, 11, 'office', { landmark: true })
lot('bakery', 'Village bakery', -82, 26, 12, 10, 'cafe', { landmark: true })
lot('bbq', 'Akimichi dining hall', -82, -46, 13, 10, 'grill', { landmark: true })
outdoor('village-gate', 'Main gate', 0, 54, [0, 75])
outdoor('arena', 'Chūnin Exam Arena', 150, 13, [150, 22])
outdoor('field', 'Training Ground 3', -150, 17, [-150, 27])
outdoor('memorial', 'Memorial Stone', -144, -18, [-144, -11])
outdoor('river', 'Naka River', 100, -1, [91.7, 14])
outdoor('clan', 'Uchiha district', 136, -29, [136, -23])
outdoor('rock', 'Hokage Rock', 0, -140, [0, -94])
outdoor('forest-road', 'Forest road', 0, 82, [0, 69])
outdoor('forest', 'Forest trail', -90, 69, [-90, 70])
outdoor('cemetery', 'Konoha Cemetery', -109, -21, [-109, -14])
outdoor('woods', 'Forest of Death gate', 133, 77, [133, 66])
outdoor('flower-street', 'Flower Street', -55, 35, [-55, 43])
outdoor('swing', 'Academy swing', -62, -48, [-62, -43])

lot('aviary', 'Konoha Aviary', -82, -82, 10, 10, 'aviary', { landmark: true, round: true })
lot('intelligence', 'Intelligence Division', -64, -28, 11, 10, 'office', { landmark: true })
lot('dojo', 'Training dojo', -100, 26, 13, 11, 'dojo', { landmark: true })
lot('exam-tower', 'Central Exam Tower', 133, 181, 22, 22, 'exam', {
  landmark: true,
  door: [133, 165.5],
})
outdoor('canopy', 'Forest of Death', 133, 113, [133, 100])
outdoor('old-growth', 'Ancient grove', 102, 136, [107, 132])
outdoor('ravine', 'Forest crossing', 133, stream(133), [133, stream(133)])
outdoor('south-bank', 'South clearing', 133, 251, [133, 251])
for (const { x, z, r } of trees) block(x, z, r * 2 + 0.35, r * 2 + 0.35)
export const gardenLots = []
function hash(x, z) {
  let n = Math.imul(x, 73856093) ^ Math.imul(z, 19349663)
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
for (const side of [-1, 1])
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 8; j++) {
      const x = side * (28 + i * 18),
        z = -82 + 18 * j
      if (
        x === 100 ||
        (Math.abs(x) < 38 && z <= -46) ||
        (x >= 118 && z >= -10) ||
        (x <= -118 && z >= -28)
      )
        continue
      if (
        buildings.some(
          (a) => Math.abs(a.x - x) < a.w / 2 + 8.5 && Math.abs(a.z - z) < a.d / 2 + 8.5,
        )
      )
        continue
      if ((z === -46 && (Math.abs(x) === 46 || x === -136)) || (x === 136 && z === -28)) continue
      if (hash(x, z) < 0.108 || (x === -64 && z === -46)) {
        gardenLots.push({ x, z })
        continue
      }
      const r = 4.1 + hash(z, x) * 1.5,
        round = hash(x + 1, z) < 0.36
      const kind = ['home', 'shop', 'home', 'cafe', 'library', 'home', 'inn'][
        Math.floor(hash(x + 2, z) * 7)
      ]
      const district =
        x >= 118
          ? 'Uchiha'
          : x <= -118
            ? 'West'
            : x >= 70
              ? 'Riverside'
              : z < -25
                ? 'Hill'
                : 'Market'
      const label = {
        home: 'house',
        inn: 'inn',
        cafe: 'café',
        shop: 'store',
        library: 'reading room',
      }[kind]
      lot(
        'lot-' + side + '-' + i + '-' + j,
        district + ' ' + label + ' ' + (side < 0 ? 'W' : 'E') + (i + 1) + (j + 1),
        x,
        z,
        2 * r,
        round ? 2 * r : r * 1.85,
        kind,
        { round, height: 7 + hash(x, z + 1) * 7 },
      )
    }
// Two irregular outer neighborhoods with walkable courts and side streets.
for (const { x, z, side, col, row } of lanesideLots) {
  const index = 1 + col + 5 * row
  const id = (side < 0 ? 'west' : 'east') + '-lane-' + index
  const roll = hash(Math.round(61 * x), Math.round(47 * z))
  const landmark = col === 2 && (row === 1 || row === 5)
  if (!landmark && (roll < 0.15 || (row === 3 && col === 2))) {
    gardenLots.push({ x, z })
    continue
  }
  const round = roll > 0.73
  const kind = landmark
    ? row === 1
      ? 'library'
      : 'inn'
    : ['shop', 'home', 'cafe', 'home', 'inn'][(row * 2 + col + (side + 1)) % 5]
  const district = side < 0 ? 'West' : 'East'
  const name = landmark
    ? district + (row === 1 ? ' reading hall' : ' courtyard inn')
    : district + ' lane ' + kind + ' ' + index
  const w = 8.45 + roll * 3.14
  const height = landmark ? 18.7 : 6.4 + hash(index, side * 879) * 9.7
  lot(id, name, x, z, w, round ? w : w * 0.925, kind, { round, height, landmark })
}
for (const { x, z } of gardenLots) block(x, z, 2.4, 2.4)
for (const [x, z] of [
  [-113, -22],
  [-106, -22],
  [-113, -18],
  [-106, -18],
])
  block(x, z, 1.43, 0.77)
for (const x of [-154, -150, -146]) block(x, 17, 0.91, 0.91)
block(-66.7, 38, 9, 0.74)
block(-144, -18, 3, 2.5)
for (let i = 0; i < 10; i++) block(-181, -23 + i * 6, 1.34, 1.34)
for (let i = 0; i < 17; i++) block(-180 + i * 3.4, -2, 1.27, 2.94)
for (let i = 0; i < 25; i++) block(-178 + i * 2.13, 46, 1.31, 1.31)
for (const t of roadside) block(t.x, t.z, t.r * 2, t.r * 2)
block(-62, -48, 4, 0.7)
block(-65, -49, 1.35, 1.35)
for (const x of [132, 140]) block(x, -29, 0.65, 0.65)
for (const x of [160, 168]) block(x, -67, 0.64, 0.64)
for (const x of [-18, 18]) for (const z of [-32, -6, 25, 46]) block(x, z, 1.26, 1.26)

for (const { side, z } of berths) {
  block(100 + side * 2.8, z, 1.69, 4.86)
  block(100 + side * 4.99, z, 2.52, 4.8)
}
// The quay is kerb height, so it stays open for wading; props on the apron,
// mooring posts and boats in the water are solid.
for (const side of [-1, 1])
  for (const [z0, z1] of quayRuns(side))
    for (const z of mooringPosts(z0, z1)) block(100 + side * (face + 0.2), z, 0.22, 0.22)
for (const { x, z } of cargo) block(x, z, 1.4, 2.2)
for (const { x, z, length } of skiffs) block(x, z, 1.3, 4.6 * length)
for (const { x, z } of andons) block(x, z, 0.56, 0.56)
for (const { x, z } of poles) block(x, z, 0.3, 0.3)
const cells = new Map()
function key(x, z) {
  return Math.floor(x / 8) * 1024 + Math.floor(z / 8)
}
for (const a of barriers) {
  for (let x = a.x - a.w - 1; x <= a.x + a.w + 9; x += 8)
    for (let z = a.z - a.d - 1; z <= a.z + a.d + 9; z += 8) {
      const k = key(x, z)
      if (!cells.has(k)) cells.set(k, [])
      cells.get(k).push(a)
    }
}
// Walking needs the full shoulder clearance. The camera already sweeps its
// near plane and must not collide with the traveler's own invisible padding.
export const lensClear = (x, z) => clearAt(x, z, 0)
export function free(x, z) {
  return clearAt(x, z, 0.34)
}
function clearAt(x, z, margin) {
  if (z > bounds.south) {
    if (!onForestFloor(x, z)) return false
  } else if (x < bounds.west || x > bounds.east || z < bounds.north) return false
  if (Math.abs(x - 100) < 7.25 && bridges.some((v) => Math.abs(Math.abs(z - v) - 2.91) < 0.42))
    return false
  if (foyer(x, z) || inOffice(x, z)) return true
  const arena = Math.hypot(x - 150, z - 13)
  if (arena > 18.6 && arena < 24.7 && Math.min(Math.abs(x - 150), Math.abs(z - 13)) > 2.8)
    return false
  return !(cells.get(key(x, z)) || []).some(
    (a) => Math.abs(x - a.x) < a.w + margin && Math.abs(z - a.z) < a.d + margin,
  )
}
export function groundLevel(x, z) {
  if (z > bounds.south) return examHeight(x, z)
  if (z > 54) return forestGrade(x, z)
  if (inOffice(x, z)) return hall.floor
  if (foyer(x, z)) return stairHeight(z)
  if (Math.abs(x - 100) < 7 && bridges.some((v) => Math.abs(v - z) < 3)) return bridgeDeck(x)
  return Math.max(naka - floatDepth, bed(x, z))
}
export function nearest(x, z, places = buildings, r = 2.2) {
  let found
  for (const a of places) {
    const d = Math.hypot(a.door[0] - x, a.door[1] - z)
    if (d < r) {
      r = d
      found = a
    }
  }
  return found
}
export function slide(x, z, dx, dz, canMove = free) {
  const n = Math.ceil(Math.hypot(dx, dz) / 0.22)
  for (let i = 0; i < n; i++) {
    if (canMove(x + dx / n, z)) x += dx / n
    if (canMove(x, z + dz / n)) z += dz / n
  }
  return [x, z]
}

// Arrive on the public approach looking at the facade. Never spawn a walk
// inside a neighboring lot just to frame a taller building.
export function approach(a) {
  if (a.kind === 'open') return a.door
  if (a.id === 'ichiraku') return [-2.84, a.z - 3.96]
  if (a.market) return [-Math.sign(a.x) * 0.52, a.z]
  if (a.kind === 'exam') return [133, 125]
  if (a.id === 'tower') return [0, -23]
  const [x, z] = a.door
  let end = z
  for (
    let offset = 0.25;
    offset <= (['academy', 'hospital'].includes(a.id) ? 19 : 9);
    offset += 0.25
  ) {
    if (!free(x, z + offset)) break
    end = z + offset
  }
  return [x, end]
}
