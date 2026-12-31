import { random, noise, smooth } from '../../../shared/terrain-math.js'
const { abs, max, hypot, PI, floor: down } = Math
export const seed = 70065,
  sea = -0.68,
  seabed = -4
export const landExtent = (radius) => Math.ceil((radius + 30) / 4) * 4
export const places = [
  // island centre, radius, grass, stone, sky, fog
  [0, 0, 198, 0x49624e, 0x414451, 0x18233d, 0x586a99],
  [-600, 0, 164, 0x343551, 0x1a1b34, 0x090d24, 0x262746],
  [600, 0, 184, 0xceebff, 0x58668b, 0x759bcc, 0xb3cfe1],
  [0, -600, 177, 0x5c303b, 0x292236, 0x360d21, 0xaf4b41],
  [0, 600, 186, 0x639047, 0x263445, 0x3869a0, 0x72b4c5],
]
export function region(x, z) {
  if (abs(x) > abs(z)) return x < -300 ? 1 : x > 300 ? 2 : 0
  return z < -300 ? 3 : z > 300 ? 4 : 0
}
export function vertex(x, z) {
  const i = region(x, z),
    [a, b, r] = places[i]
  const u = x - a,
    v = z - b
  const radius = i ? hypot(u, v) : max(abs(u), abs(v))
  if (radius > r + 26) return seabed
  const n = noise(x * 0.035, z * 0.035)
  const edge = radius - r + n * 13
  const ridge = smooth(radius, i ? r - 55 : r - 24, r - 10) * (1 - smooth(edge, -14, 5))
  const height =
    ridge * (i === 0 ? 2 : i === 4 ? 11 : 23) * (1 + n * 0.76 + noise(x * 0.13, z * 0.13) * 0.3)
  const bank = i === 0 ? 4 * smooth(14 - abs(v - 110), 0, 10) : 0
  return height - max(bank, 4 * smooth(edge, -5, 12))
}
// The two ramps meet a level navigation span over the middle of the river.
// The deck only exists below the feet for travelers on its upper layer.
export const hanBridges = [-88, 0, 88]
export function deckHeight(z) {
  return 1.44 * Math.max(0, Math.min(1, (16 - abs(z - 110)) / 10))
}
const fromSpan = (x) => Math.min(abs(x), abs(abs(x) - 88))
const onDeck = (x, z) => abs(z - 110) <= 16 && fromSpan(x) <= 6
export function stairwell(x,z){return x>20&&x<24&&z<-96&&z>-108}
export const platformLevel = -5.4
export const vaultLevel = -8.6
export function inSubway(x,z){
  if (x <= 38) return stairwell(x,z) || (x>6 && z<=-108 && z>-124)
  if (x<54) return abs(z+114)<2.8
  return x<82 && abs(z+114)<14
}
// Two 10-tread descents with a two-metre landing between them.
export function tunnelLevel(x){
  if (x<=40) return platformLevel
  if (x>=54) return vaultLevel
  return platformLevel - (Math.min(6,x-40)+max(0,x-48)) * (1.6/6)
}
export const sideShops=[]
export function areaName({x,y,z}){
  if (y>=0 && y<3.12)for(const room of sideShops) {
    const step = (x-room.face)*room.s
    if (step>0 && step<room.depth && abs(z-room.z)<room.width/2) return room.title
  }
  if(y<-.44 && inSubway(x,z)){
    if(x>=54)return z<-121?'Signal Room':'Platform Zero'
    return x>38?'Hapjeong · Service Tunnel':'Hapjeong · Line 2'
  }
  if(x>-576&&x<-553&&z>-94&&z<-60&&y<11)return 'The Chart Room'
}
export function floor(x, z, y = Infinity) {
  if(stairwell(x,z)){
    const travel=-z-96
    return -.5*(Math.min(5.4,travel)+Math.max(0,travel-6.6))
  }
  if(y<-.44&&inSubway(x,z))return tunnelLevel(x)
  if (onDeck(x, z) && y >= deckHeight(z) - 0.52) return deckHeight(z)
  if (abs(x) < 140 && z < 94 && z > -140) return 0
  const u = down(x / 4) * 4,
    v = down(z / 4) * 4,
    a = (x - u) / 4,
    b = (z - v) / 4
  const p = vertex(u + 4, v),
    q = vertex(u, v + 4)
  return a + b < 1
    ? (1 - a - b) * vertex(u, v) + a * p + b * q
    : (a + b - 1) * vertex(u + 4, v + 4) + (1 - b) * p + (1 - a) * q
}
export const portal = { x: 0, z: 36, yaw: PI }
export const stops = [
  ['gate', 'Gangnam · Blue Gate', 0, 24, 0, -0.095],
  ['association', 'Hunters Association', -22, 5, 0, -0.195],
  ['hospital', 'Seoul General Hospital', 22, 5, 0, -0.169],
  ['guild', 'Hunters Guild', -66, -39, 0, -0.19],
  ['market', 'Night Market', 66, 46, 0,-.158],
  ['apartment', 'Residential Quarter', -66, 88, 0,-.217],
  ['station', 'Hapjeong Station', 66, -39, 0,-.124],
  ['subway', 'Hapjeong · Exit 4', 22, -89, 0, 0.034],
  ['tower', 'Seoul Tower', 0, -51, 0, -0.51],
  ['river', 'Han River', 0, 109, 0, -0.08,1.44],
  ['dungeon', 'Double Dungeon', -600, 92, 0, -0.14],
  ['mine', 'Mana Mine · Cartway', -577, 60, -Math.PI / 2, -0.08],
  ['seam', 'Mana Mine · Crystal Grotto', -533, 22, 0, -0.16],
  ['temple', 'Temple of Trials', -600, 5, 0, -0.2],
  ['throne', 'Job Change · Throne Hall', -600, -57, 0, -0.16],
  ['red-gate', 'Red Gate · Snowfield', 600, 94, 0],
  ['lodge', 'Snowbound Workshop', 576, 64, 0, -0.12],
  ['frost', 'Ice Elf Stronghold', 600, -44, 0, -0.12],
  ['castle', 'Demon Castle · Lower City', 0, -502, 0, -0.14],
  ['citadel', 'Demon Castle · Summit', 0, -648, 0, -0.22],
  ['jeju', 'Jeju Raid · Landing Zone', 0, 692, 0],
  ['nest', 'Ant Nest', 0, 625, 0, -0.15],
  ['hive', 'Queen’s Chamber', 0, 538, 0, -0.15],
]
export { people } from '../character/residents.js'
export const gates = [
  [0, -6, 0x399fff, 'dungeon', 'blue-rift', 'Double Dungeon'],
  [88, 1, 0xff2349, 'red-gate', 'red-rift', 'Red Gate'],
  [-88, -87, 0xff7733, 'castle', 'ember-rift', 'Demon Castle'],
  [44, 79, 0x5ce8d9, 'jeju', 'jeju-rift', 'Jeju Island'],
]
export const links = []
export const portals = []
for (const [x, z, c, id, back, label] of gates) {
  const [, , u, v] = stops.find((s) => s[0] === id)
  stops.push([back, 'Seoul · ' + label, x, z + 7, 0, -0.13])
  links.push([x, z + 1.85, label, id], [u, v + 6, 'Return to Seoul', back])
  portals.push([x, z, c, 1, label], [u, v + 8, c, -1, 'Seoul'])
}
export const blocks = [],
  draws = []
const grid = new Map()
const key = (x, z) => down(x / 16) * 2048 + down(z / 16)
export function solid(x, z, w, d, h, bottom = -Infinity) {
  const b = { x, z, w, d, h, bottom }
  // Only footprints that block pedestrians belong on the street atlas.
  if (bottom === -Infinity) blocks.push(b)
  for (let i = down((x - w / 2 - 2) / 16); i <= down((x + w / 2 + 2) / 16); i++)
    for (let j = down((z - d / 2 - 2) / 16); j <= down((z + d / 2 + 2) / 16); j++) {
      const k = i * 2048 + j
      if (!grid.has(k)) grid.set(k, [])
      grid.get(k).push(b)
    }
}
export function obstacle(x, z, pad = 0.32, feet = 0) {
  let y = -Infinity
  if (
    abs(z - 110) < 16 + pad &&
    abs(fromSpan(x) - 5.82) < 0.14 + pad &&
    feet >= deckHeight(z) - 0.52
  )
    y = deckHeight(z) + 1.31
  const lower = feet < -.44 && x>=37.7 && inSubway(x,z)
  for (const b of grid.get(key(x, z)) ?? []) {
    // Buildings and lamp posts rise from the street, never through the
    // utility tunnel. The stairwell retaining walls still extend below it.
    if (lower && b.bottom === -Infinity) continue
    if (feet >= b.bottom && abs(x - b.x) < b.w / 2 + pad && abs(z - b.z) < b.d / 2 + pad)
      y = max(y, b.h)
  }
  return y
}
export function ceiling(x, z, feet = 0) {
  const soffit = deckHeight(z) - 0.52
  let head = onDeck(x, z) && feet < soffit ? soffit : Infinity
  for (const b of grid.get(key(x, z)) ?? [])
    if (feet < b.bottom && abs(x - b.x) <= b.w / 2 && abs(z - b.z) <= b.d / 2)
      head = Math.min(head, b.bottom)
  return head
}
export function put(x, z, draw, y = 0) {
  draws.push([x, z, y, draw])
}
export function drawMap(ctx) {
  ctx.fillStyle = '#163753'
  ctx.fillRect(-2000, -2000, 4000, 4000)
  for (const [x, z, r] of places) {
    ctx.fillStyle = ['#536477', '#414064', '#b2cbdf', '#814445', '#608360'][region(x, z)]
    if (x === 0 && z === 0) ctx.fillRect(-r, -r, r * 2, r * 2)
    else {
      ctx.beginPath()
      ctx.arc(x, z, r, 0, PI * 2)
      ctx.fill()
    }
  }
  ctx.fillStyle = '#203954'
  ctx.fillRect(-205, 96, 410, 28)
  ctx.fillStyle = '#a5aeb3'
  for (const x of hanBridges) ctx.fillRect(x - 6, 94, 12, 32)
  ctx.fillStyle = '#242634'
  for (const { x, z, w, d } of blocks) if (w * d > 1) ctx.fillRect(x - w / 2, z - d / 2, w, d)
  for (const [x, z, c] of portals) {
    ctx.fillStyle = '#' + c.toString(16).padStart(6, '0')
    ctx.beginPath()
    ctx.arc(x, z, 5, 0, PI * 2)
    ctx.fill()
  }
}
export const rng = random(seed)
