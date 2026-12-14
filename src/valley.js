// World metres, north = -Z. See docs/valley.md for the station plan.
export const seed = 824
export const stations = [
  { name: 'Market', x: 10, north: 4 },
  { name: 'North gate', x: 10, north: 30 },
  { name: 'River bend', x: 18, north: 60 },
  { name: 'Pine hollow', x: 42, north: 100 },
  { name: 'High pass', x: 76, north: 150 },
  { name: 'Windcrest', x: 64, north: 178 }
]

export function smooth(a, b, value) {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function trailX(north) {
  let x = stations[0].x
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1]
    const b = stations[i]
    x += (b.x - a.x) * smooth(a.north, b.north, north)
  }
  return x
}

export function trailHeight(north) {
  return 1.5 + 2.5 * smooth(42, 84, north) + 8 * smooth(78, 125, north) + 16 * smooth(112, 173, north)
}

export function riverX(north) {
  return smooth(40, 66, north) * (8 * Math.cos((north - 60) / 19) + 3 * Math.sin(north / 11))
}

// A local integer hash keeps terrain, colours and scatter independent of load order.
export function randomAt(x, z, salt = seed) {
  let h = Math.imul(x, 0x1f123bb5) ^ Math.imul(z, 0x5f356495) ^ Math.imul(salt, 0x6c8e9cf5)
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d)
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export function heightAt(x, z, worldSeed = seed) {
  const north = -z
  const bank = Math.abs(x - riverX(north))
  const wild = smooth(40, 60, Math.abs(z))
  const shore = smooth(5 - 1.6 * wild, 6 + 3 * wild, bank)
  if (shore === 0) return -1.2
  const phase = worldSeed * 0.37
  const rolling = Math.sin(0.14 * x + phase) * Math.cos(0.11 * z) +
    0.36 * Math.sin(0.3 * z + 0.74 * x + phase) + 0.15 * Math.cos(1.3 * z - x)
  const hillside = smooth(21, 90, bank) * (21 + 8 * Math.sin(z / 22 + phase) + 5 * rolling)
  const rise = trailHeight(north)
  const centre = trailX(north)
  const path = Math.abs(x - centre)
  const ridge = (rise - 1.5) * smooth(12, 57, x) * (1 - smooth(184, 222, north))
  const slope = 1.5 + Math.max(hillside, ridge) + wild * (rolling + 0.35)
  const blend = Math.max(smooth(2.2, 15, path), smooth(180, 200, north))
  const bluff = smooth(130, 166, north) * (1 - smooth(187, 218, north)) * smooth(2.2, 22, centre - x)
  const hillsideHeight = rise + (slope - rise) * blend
  const land = hillsideHeight + (2.8 + rolling - hillsideHeight) * bluff
  return -1.2 + shore * (land + 1.2)
}
