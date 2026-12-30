import { hesitation, falls } from './enies/layout.js'
import { courtX, onQuay, pierDeck, piers } from './coast.js'
import { onKeep } from './greens.js'
import { axis, jetties } from './route.js'

// What really stands in the water. Swimmers and boats are stopped by these and
// by the quays, never by the shadow of a deck that passes overhead.

// Ships lying off the two flanks of Water Seven, bow to the north.
export const anchored = [0, 1, 2].flatMap((j) =>
  [-1, 1].map((side) => ({ x: side * (122 + j * 2), z: 63 - j * 35, turn: side * 0.07 })),
)
export function hitsShip(x, z, clearance) {
  return anchored.some((ship) => {
    const dx = x - ship.x,
      dz = z - ship.z
    const u = dx * Math.cos(ship.turn) - dz * Math.sin(ship.turn),
      v = dz * Math.cos(ship.turn) + dx * Math.sin(ship.turn)
    return (u / (4.2 + clearance)) ** 2 + (v / (14 + clearance)) ** 2 < 1
  })
}

// Brick pillars beside the railway. The first one stands on the quay.
export const pillars = [104, 240, 510, 660].map((x) => ({ x, z: 88 }))
export const hitsPillar = (x, z, clearance) =>
  pillars.some((p) => Math.hypot(x - p.x, z - p.z) < 0.95 + clearance)

export const railEnds = [10, 798]
const body = 0.42
const post = (dx, dz, r) => Math.hypot(dx, dz) < r + body

// The posts under one deck, spaced as waterfront.js builds them.
const pierPosts = piers.flatMap(([left, right, front, back]) => {
  const w = right - left,
    d = back - front,
    along = w > d
  const n = Math.ceil((along ? w : d) / 4)
  return Array.from({ length: n }, (_, j) => (j + 0.5) / n).flatMap((t) =>
    [-1, 1].map((side) =>
      along
        ? [left + t * w, (front + back) / 2 + side * (d / 2 - 0.18)]
        : [(left + right) / 2 + side * (w / 2 - 0.18), front + t * d],
    ),
  )
})
pierPosts.push([47.7, 52.23], [47.7, 59.77])

/** Distance out from the city and across the nearest jetty behind it. */
export function jettyAt(x, z) {
  const angle = Math.atan2(x, z - axis),
    r = Math.hypot(x, z - axis)
  let best = null
  for (const a of jetties) {
    const turn = Math.atan2(Math.sin(angle - a), Math.cos(angle - a))
    if (Math.abs(turn) > 0.2) continue
    best = { a, out: r * Math.cos(turn), across: r * Math.sin(turn) }
  }
  return best
}

// The Bridge of Hesitation: 14 m wide, on columns 8 m apart.
const underBridge = (u, z) => z < hesitation.start && z > hesitation.end - 0.5 && u < hesitation.width / 2 + 0.98

/** Directly below the boards of a pier or jetty. */
export function roofed(x, z) {
  if (x > 600) {
    const u = Math.abs(x - courtX)
    return pierDeck(u, z, 0.1) || (underBridge(u, z) && u < 7.35)
  }
  if (z > -100) return false
  const jetty = jettyAt(x, z)
  return !!jetty && jetty.out > 248 && jetty.out < 262.2 && Math.abs(jetty.across) < 2.6
}

/** The rails sit low over the water, so a swimmer ducks to pass them. */
export const lowRail = (x, z) =>
  x > railEnds[0] && x < railEnds[1] && Math.abs(z - 96) < 2.6 && sheltered(x, z)

/** Water with a deck or the railway above it, clear of every post. */
export function sheltered(x, z) {
  const quay = x < 112.72 || Math.abs(x - courtX) < 31.72 ? 93.72 : 91.2
  if (x > railEnds[0] && x < railEnds[1] && z > quay && z < 100.7) {
    const dx = x - 16 * Math.round(x / 16)
    return !post(dx, z - 95, 0.27) && !post(dx, z - 97, 0.27)
  }
  if (x > 600) {
    const u = Math.abs(x - courtX)
    if (underBridge(u, z)) {
      // Stay out of the falls and off the island.
      if (Math.hypot(u, z - falls.z) < falls.radius + 0.82 || onKeep(u, z, -0.72)) return false
      return !post(u - 6.68, z + 267.5 - 8 * Math.round((z + 267.5) / 8), 0.32)
    }
    if (z < 26 || z > 73 || u > 49 || onQuay(u, z, 0.72)) return false
    return !pierPosts.some(([a, b]) => post(u - a, z - b, 0.24))
  }
  if (z > -100) return false
  const jetty = jettyAt(x, z)
  if (!jetty || jetty.out < 249.2 || jetty.out > 264 || Math.abs(jetty.across) > 5.6) return false
  return ![251.7, 255, 258.25, 261.5].some((r) =>
    post(Math.abs(jetty.across) - 2.6, jetty.out - r, 0.21),
  )
}
