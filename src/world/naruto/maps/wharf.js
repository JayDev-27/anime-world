import { geometry, tau } from './build.js'
import { bridges } from './waterline.js'
import { random } from './route.js'
import {
  andons,
  cargo,
  face,
  mooringPosts,
  poles,
  quayRuns,
  skiffs,
  spans,
  steps,
  wharf,
} from './quay.js'

const deck = 0.07,
  coping = 0.33
const stones = [0x9c9588, 0x7f7a71, 0xa59c8c, 0x6f6c66, 0x8e8576, 0xb0a796]

// Cut-stone wharf between the town bridges, after the film's canal shots:
// coursed ashlar walls, a paved apron, water steps, mooring posts with rope,
// standing lanterns at the bridge feet, cargo, skiffs and lantern lines.
export function wharfFront(b, kit) {
  const rng = random(6121)
  const { box, beam, drum, part } = b
  const pick = (list) => list[Math.floor(rng() * list.length)]
  const at = (side, d) => 100 + side * d
  b.shapes.pennant = geometry(
    [-0.5, 0, 0, 0, -1, 0, 0.5, 0, 0, -0.5, 0, 0, 0.5, 0, 0, 0, -1, 0],
    null,
    [0, 1, 0.5, 0, 1, 1, 0, 1, 1, 1, 0.5, 0],
  )
  function rope(a, c, sag, color = 0x8a7352, width = 0.034) {
    let prev = a
    for (let j = 1; j <= 8; j++) {
      const t = j / 8
      const next = a.map((v, k) => v + (c[k] - v) * t - (k === 1 ? 4 * t * (1 - t) * sag : 0))
      beam(color, prev, next, width)
      prev = next
    }
  }

  for (const side of [-1, 1]) {
    // Paved apron from the wall back to the walk, in staggered rows.
    for (let z = wharf.north; z < wharf.south; z += 0.72) {
      const offset = (Math.round(z / 0.72) % 2) * 0.45
      for (let d = face + 0.42 - offset; d < 8.5; d += 0.9) {
        const w = Math.min(0.88, 8.5 - d)
        if (d + w < face + 0.42) continue
        const D = Math.max(face + 0.42, d)
        const len = Math.min(d + w, 8.5) - D
        if (len < 0.2) continue
        const x = at(side, D + len / 2)
        if (D < 7.1 && bridges.some((v) => Math.abs(z + 0.36 - v) < 3.4)) continue
        box(pick(stones), x, deck - 0.2, z + 0.36, len - 0.03, 0.4, 0.69, 'rock')
      }
    }
    for (const [z0, z1] of quayRuns(side)) {
      // Three ashlar courses, the top one standing above the water line.
      for (let course = 0; course < 3; course++) {
        const y = -0.7 + course * 0.3
        let z = z0 + (course % 2) * 0.37
        if (course % 2)
          box(pick(stones), at(side, face + 0.18), y + 0.15, z0 + 0.18, 0.4, 0.29, 0.35, 'rock')
        while (z < z1 - 0.05) {
          const len = Math.min(0.62 + rng() * 0.5, z1 - z)
          const inset = rng() * 0.025
          box(
            pick(stones),
            at(side, face + 0.18 + inset),
            y + 0.15,
            z + len / 2,
            0.42,
            0.272,
            len - 0.06,
            'rock',
          )
          z += len
        }
      }
      // Dark mortar bed behind the stones, a damp band at the water line and
      // the coping on top.
      box(0x45413b, at(side, face + 0.24), -0.26, (z0 + z1) / 2, 0.36, 0.9, z1 - z0, 'rock')
      box(0x4c5248, at(side, face - 0.05), -0.16, (z0 + z1) / 2, 0.02, 0.12, z1 - z0, 'rock')
      for (let z = z0; z < z1 - 0.05;) {
        const len = Math.min(1.1 + rng() * 0.35, z1 - z)
        box(
          0xa49d90,
          at(side, face + 0.2),
          coping - 0.07,
          z + len / 2,
          0.56,
          0.14,
          len - 0.02,
          'rock',
        )
        z += len
      }
      // Mooring posts with a coil of rope, fender piles at intervals.
      for (const [i, z] of mooringPosts(z0, z1).entries()) {
        const x = at(side, face + 0.2)
        drum(0x3f2d22, x, coping + 0.27, z, 0.1, 0.54, 'wood')
        drum(0x2d2019, x, coping + 0.555, z, 0.115, 0.04, 'wood')
        for (const y of [0.3, 0.36]) drum(0x8a7352, x, coping + y, z, 0.118, 0.05, 'plaster')
        if (i % 3 === 1) {
          const X = at(side, face - 0.13)
          drum(0x4a3628, X, -0.3, z + 0.9, 0.12, 1.2, 'wood')
          drum(0x5c5244, X, 0.12, z + 0.9, 0.125, 0.05, 'metal')
        }
      }
    }
    // Water steps cut through the wall.
    for (const s of steps.filter((s) => s.side === side)) {
      for (let k = 0; k < 6; k++) {
        const d = face + 0.4 - k * 0.32
        const top = deck - 0.15 * (k + 1)
        box(pick(stones), at(side, d), (top - 0.95) / 2, s.z, 0.34, top + 0.95, 2.38, 'rock')
      }
      for (const e of [-1, 1]) {
        const z = s.z + e * 1.24
        box(0x8a8478, at(side, face + 0.1), -0.25, z, 0.62, 0.98, 0.2, 'rock')
        box(0xa49d90, at(side, face + 0.1), coping - 0.07, z, 0.66, 0.14, 0.26, 'rock')
      }
    }
  }

  // Standing lanterns at the bridge feet.
  for (const { x, z } of andons) {
    box(0x7d776c, x, 0.12, z, 0.56, 0.24, 0.56, 'rock')
    box(0x272220, x, 0.84, z, 0.13, 1.25, 0.13, 'wood')
    box(0x2a211d, x, 1.5, z, 0.5, 0.05, 0.5, 'wood')
    box(0xffd497, x, 1.75, z, 0.38, 0.44, 0.38, 'paper')
    for (const [dx, dz] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ])
      box(0x231b18, x + dx * 0.2, 1.75, z + dz * 0.2, 0.045, 0.46, 0.045, 'wood')
    for (const y of [1.55, 1.95]) box(0x231b18, x, y, z, 0.44, 0.035, 0.44, 'wood')
    part('round', 'tile', 0x2e3438, x, 2.03, z, 0.78, 0.22, 0.78)
    part('ball', 'metal', 0xb58c48, x, 2.19, z, 0.09, 0.11, 0.09)
  }

  // Cargo on the apron.
  for (const { x, z, side, kind } of cargo) {
    if (kind === 'crates')
      for (const [u, v, h] of [
        [-0.32, -0.34, 0],
        [0.32, -0.3, 0],
        [-0.3, 0.34, 0],
        [0.33, 0.36, 0],
        [0, 0, 1],
      ]) {
        const X = x + u * side,
          Y = deck + 0.31 + h * 0.6,
          Z = z + v,
          turn = (rng() - 0.5) * 0.12
        box(0xa57a4c, X, Y, Z, 0.6, 0.58, 0.6, 'wood', turn)
        for (const e of [-1, 1]) {
          box(0x6f4e33, X, Y + e * 0.24, Z, 0.62, 0.06, 0.62, 'wood', turn)
          box(0x6f4e33, X, Y, Z + e * 0.27, 0.63, 0.06, 0.07, 'wood', turn, 0, Math.PI / 4)
        }
      }
    if (kind === 'barrels') {
      for (const [u, v] of [
        [-0.3, -0.35],
        [0.3, -0.33],
        [0, 0.28],
      ]) {
        const X = x + u * side,
          Z = z + v
        drum(0x8a5b35, X, deck + 0.38, Z, 0.27, 0.76, 'wood')
        for (const y of [0.12, 0.38, 0.64]) drum(0x3b3330, X, deck + y, Z, 0.282, 0.05, 'metal')
        drum(0x6b4529, X, deck + 0.765, Z, 0.24, 0.02, 'wood')
      }
      const X = x - side * 0.05,
        Z = z + 0.82
      part('drum', 'wood', 0x80532f, X, deck + 0.27, Z, 0.54, 0.72, 0.54, 0, 0, Math.PI / 2)
      for (const u of [-0.24, 0, 0.24])
        part(
          'drum',
          'metal',
          0x3b3330,
          X + u,
          deck + 0.27,
          Z,
          0.555,
          0.05,
          0.555,
          0,
          0,
          Math.PI / 2,
        )
    }
    if (kind === 'sacks')
      for (let i = 0; i < 7; i++) {
        const X = x + side * ((i % 3) - 1) * 0.38 + (rng() - 0.5) * 0.08,
          Z = z + (Math.floor(i / 3) - 0.6) * 0.52,
          top = i > 5
        const Y = deck + (top ? 0.52 : 0.17)
        part(
          'ball',
          'plaster',
          pick([0xcdb68a, 0xc2a878, 0xd9c49b]),
          X,
          Y,
          Z,
          0.46,
          0.34,
          0.58,
          rng() * tau,
        )
        part('ball', 'plaster', 0xb69c6e, X, Y + 0.17, Z + 0.22, 0.12, 0.14, 0.12)
      }
  }

  // Moored skiffs: tapered hulls with thwarts, cargo and a mooring line.
  for (const { x, z, side, load, length } of skiffs) {
    const span = 2.3 * length
    const half = (t) => 0.66 - 0.5 * (Math.abs(t) / span) ** 3
    const sheer = (t) => 0.2 + 0.22 * (Math.abs(t) / span) ** 4
    const water = -0.18
    for (let j = -10; j <= 10; j++) {
      const t = (j / 10) * span,
        dt = span / 10
      const w = half(t)
      box(j % 2 ? 0x8c5a36 : 0x9b6a40, x, water + 0.04, z + t, w * 2, 0.12, dt + 0.01, 'wood')
      for (const s of [-1, 1]) {
        box(0x4a3125, x + s * w, water + sheer(t) - 0.14, z + t, 0.07, 0.38, dt + 0.02, 'wood')
        box(0xb48955, x + s * w, water + sheer(t) + 0.05, z + t, 0.11, 0.045, dt + 0.02, 'wood')
      }
    }
    for (const t of [-0.55, 0.55])
      box(0x7a5234, x, water + 0.25, z + t * span, 1.12, 0.06, 0.2, 'wood')
    beam(
      0x6d5039,
      [x - 0.2, water + 0.3, z - span * 0.8],
      [x + 0.25, water + 0.32, z + span * 0.85],
      0.045,
      'wood',
    )
    if (load === 'cargo')
      for (let i = 0; i < 4; i++) {
        const Z = z + (i - 1.5) * 0.48
        box(
          0xa57a4c,
          x + (i % 2 ? 0.16 : -0.14),
          water + 0.33,
          Z,
          0.46,
          0.4,
          0.42,
          'wood',
          rng() * 0.2,
        )
        if (i % 2) part('ball', 'plaster', 0xcdb68a, x - 0.22, water + 0.25, Z, 0.4, 0.26, 0.44)
      }
    if (load === 'produce')
      for (let i = 0; i < 26; i++)
        part(
          'ball',
          'plain',
          i % 4 ? 0xe78927 : 0xb9c14f,
          x + (rng() - 0.5) * 0.8,
          water + 0.2 + rng() * 0.05,
          z + (rng() - 0.5) * span,
          0.14,
          0.13,
          0.14,
        )
    if (Math.abs(x - 100) > 3.5) {
      const post = [at(side, face + 0.2), coping + 0.4, z + span * 0.6]
      rope([x + side * 0.4, water + 0.32, z + span * 0.8], post, 0.18, 0x8a7352, 0.028)
    }
  }

  // Utility poles with crossarms, pennant lines along the banks and paper
  // lantern strings over the water.
  for (const side of [-1, 1]) {
    const row = poles.filter((p) => p.side === side)
    for (const [i, { x, z }] of row.entries()) {
      beam(0x6e4f3c, [x, 0, z], [x, 8.2, z], 0.2, 'wood')
      for (const y of [6.9, 7.8]) {
        box(0x4b4038, x, y, z, 1.7, 0.1, 0.14, 'wood')
        for (const u of [-0.66, 0, 0.66])
          part('pipe', 'plain', 0x504638, x + u, y + 0.14, z, 0.08, 0.24, 0.08)
      }
      box(0x6f6a62, x + side * 0.16, 4.6, z, 0.18, 0.62, 0.3, 'metal')
      const next = row[i + 1]
      if (!next) continue
      for (const u of [-0.66, 0, 0.66])
        rope([x + u, 7.04, z], [x + u, 7.04, next.z], 0.5 + Math.abs(u) * 0.3, 0x231d18, 0.026)
      // Pennants on a lower line toward the water.
      const a = [x - side * 0.1, 5.6, z],
        c = [x - side * 0.1, 5.6, next.z]
      rope(a, c, 0.62, 0x3a302a, 0.02)
      const n = Math.round(Math.abs(next.z - z) / 0.62)
      for (let k = 1; k < n; k++) {
        const t = k / n,
          y = 5.6 - 4 * t * (1 - t) * 0.62
        part(
          'pennant',
          'plaster',
          [0xc94126, 0xf3e2b8, 0x365969, 0xd9a23a][k % 4],
          a[0],
          y,
          z + (next.z - z) * t,
          0.34,
          0.42,
          1,
          Math.PI / 2 + 0.15 * Math.sin(k * 2.3),
        )
      }
    }
  }
  for (const z of spans) {
    const a = [at(-1, 8.7), 6.3, z],
      c = [at(1, 8.7), 6.3, z]
    rope(a, c, 1.2, 0x231d18, 0.024)
    for (let k = 1; k < 14; k++) {
      const t = k / 14,
        y = 6.3 - 4 * t * (1 - t) * 1.2
      const X = a[0] + (c[0] - a[0]) * t
      beam(0x2b211c, [X, y, z], [X, y - 0.2, z], 0.018)
      kit.lantern(X, y - 0.48, z, k % 3 ? 0.62 : 0.72)
    }
  }
}

// Ground directly under the wall and steps; rushes and rocks stay off it.
export function onQuay(x, z) {
  const d = Math.abs(x - 100)
  return z > wharf.north - 0.5 && z < wharf.south + 0.5 && d > face - 0.5 && d < 8.6
}
