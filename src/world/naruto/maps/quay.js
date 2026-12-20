import { berths, bridges } from './waterline.js'

// Naka wharf layout, shared by collision and geometry. The film's canal has
// cut-stone quays, water steps, lanterns at the bridge feet, mooring posts
// and stacked cargo. Only the stretch between the town bridges becomes a
// quay; the river keeps its natural rushes upstream and downstream.
export const wharf = { north: -33, south: 31.4 }
// Face of the quay wall, just inside the water's edge (bed = naka at 5.12).
export const face = 5.05
// Water steps line up with the existing climbing breaks in the rushes.
export const steps = [
  { side: -1, z: 14 },
  { side: 1, z: 6 },
]

// Continuous wall runs on one bank, broken by bridges, piers and steps.
export function quayRuns(side) {
  const gaps = [
    ...bridges.map((z) => [z - 3.7, z + 3.7]),
    ...berths.filter((a) => a.side === side).map((a) => [a.z - 2.75, a.z + 2.75]),
    ...steps.filter((s) => s.side === side).map((s) => [s.z - 1.25, s.z + 1.25]),
  ].sort((a, b) => a[0] - b[0])
  const runs = []
  let start = wharf.north
  for (const [a, b] of gaps) {
    if (b < start || a > wharf.south) continue
    if (a - start > 1.2) runs.push([start, Math.min(a, wharf.south)])
    start = Math.max(start, b)
  }
  if (wharf.south - start > 1.2) runs.push([start, wharf.south])
  return runs
}

export function mooringPosts(z0, z1) {
  const posts = []
  for (let z = z0 + 0.4; z < z1 - 0.2; z += 2.35) posts.push(z)
  return posts
}

// Standing lanterns at each bridge foot, outside the rail collision.
export const andons = bridges.flatMap((z) =>
  [-1, 1].flatMap((side) => [-1, 1].map((end) => ({ x: 100 + side * 7.75, z: z + end * 3.45 }))),
)

// Cargo stacks on the quay apron, clear of the riverside walk.
export const cargo = [
  { side: -1, z: -23.6, kind: 'crates' },
  { side: -1, z: -16.6, kind: 'barrels' },
  { side: -1, z: 19.2, kind: 'sacks' },
  { side: 1, z: -24.4, kind: 'barrels' },
  { side: 1, z: 10, kind: 'crates' },
  { side: 1, z: 22.4, kind: 'sacks' },
].map((c) => ({ ...c, x: 100 + c.side * 6.75 }))

// Moored cargo skiffs against the quay and small boats along the river.
export const skiffs = [
  { side: -1, z: -21, load: 'cargo', length: 1 },
  { side: 1, z: -24, load: 'produce', length: 1 },
  { side: 1, z: 27, load: 'cargo', length: 0.92 },
  { side: -1, z: 44, load: 'empty', length: 0.7 },
  { side: 1, z: -72, load: 'empty', length: 0.66 },
  { side: -1, z: -86, load: 'cargo', length: 0.72 },
].map((s) => ({ ...s, x: 100 + s.side * (s.z > wharf.north && s.z < wharf.south ? 4.12 : 2.6) }))

// Riverside utility poles on both walks. Lantern strings cross the water
// between facing poles; pennant lines run along each bank.
export const poles = [-1, 1].flatMap((side) =>
  [-29, -17, -7, 6, 18, 26.5].map((z) => ({ side, z, x: 100 + side * 8.7 })),
)
export const spans = [-17, 18]
