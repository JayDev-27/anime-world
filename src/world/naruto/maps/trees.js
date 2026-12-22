import { blossomSpray } from './blossoms.js'
import { treeHabit } from './species.js'
import { radius } from './exam-ground.js'
import { random } from './route.js'
import { gardenLots } from './city.js'
import { crown } from '../../../shared/crown.js'
import { indexCrown } from './crown-index.js'
export { crown }
// Colour the exposed leaf tips on the shared geometry once. Preserve the
// paired normals, blade mask and closed inner silhouette at every distance.
function foliage(...args) {
  const g = indexCrown(crown(...args))
  const { position, blade, color } = g.attributes
  for (let i = 0; i < position.count; i++) {
    if (blade.getZ(i) === 0) continue
    const exposure = Math.min(1, Math.max(0, position.getY(i) * 0.79 + 0.1))
    const tip = blade.getZ(i) > 0 ? blade.getY(i) : 0
    color.setXYZ(
      i,
      color.getX(i) * (0.79 + 0.43 * exposure + 0.19 * tip),
      color.getY(i) * (0.94 + 0.21 * exposure + 0.08 * tip),
      color.getZ(i) * (1.26 - 0.31 * exposure),
    )
  }
  return g
}

export function grove(b) {
  const { shapes, part, beam } = b
  const rng = random(624)
  const pick = (xs) => xs[Math.floor(rng() * xs.length)]
  // Extra leaves and twigs draw from their own streams, so tree placement
  // that follows on the main stream stays where it was.
  shapes.flowers = blossomSpray()
  shapes.far = foliage(rng, 21, 22)
  shapes.near = foliage(rng, 34, 58, true, { rng: random(626), extra: 12, twigs: true })
  shapes.bush = foliage(rng, 14, 40, true, { rng: random(627), extra: 14 })
  const detail = random(179)
  shapes.twig = foliage(detail, 9, 14)
  shapes.middle = foliage(detail, 30, 40)
  shapes.sparse = foliage(detail, 12, 10)
  shapes.canopy = shapes.far
  shapes.lookout = foliage(detail, 24, 72, true, { rng: random(628), extra: 12, twigs: true })
  const branchRng = random(625)
  const green = [0x98b842, 0x789732, 0x51843a, 0x416e36, 0x5b903c, 0x91a834, 0x3d7336]
  function tree(x, z, h, near = false, y = 0, flowering = false) {
    if (z >= 81 && radius(x, z) < 106) return
    const habit = treeHabit(x, z, flowering)
    const r = h * (0.22 + 0.08 * rng()) * habit.breadth
    const dx = Math.cos(habit.angle) * habit.lean * h,
      dz = Math.sin(habit.angle) * habit.lean * h
    const fork = [x + dx * 0.34, y + h * habit.base, z + dz * 0.34]
    const top = [x + dx, y + h * habit.tip, z + dz]
    const wood = pick([0x544236, 0x624434, 0x554136])
    beam(wood, [x, y - 0.08, z], fork, h * (0.048 + 0.019 * rng()), 'trunk')
    beam(wood, fork, top, h * 0.037, 'trunk')
    if (near) {
      // Battered root flares and the first secondary forks. A separate
      // random stream keeps every distant silhouette in its original cell.
      for (let j = 0; j < 8; j++) {
        const a = j * 2.4 + x,
          dx = Math.cos(a),
          dz = Math.sin(a),
          r = h * (0.053 + branchRng() * 0.047)
        beam(
          wood,
          [x + dx * h * 0.016, y + h * 0.089, z + dz * h * 0.016],
          [x + r * dx, y - 0.068, z + r * dz],
          h * (0.014 + 0.012 * branchRng()),
          'trunk',
        )
        for (let k = 0; k < 3; k++) {
          const t = k * 0.42 + 0.12
          part(
            'rock',
            'rock',
            k % 2 ? 0x5a6736 : 0x454f31,
            x + r * dx * t,
            y + 0.015,
            z + r * dz * t,
            h * 0.027,
            h * 0.016,
            h * 0.023,
            a,
          )
        }
      }
    }
    const count = near ? habit.forks : habit.name === 'cedar' ? 4 : 3
    for (let k = 0; k < count; k++) {
      const a = k * 2.4 + habit.angle + (rng() - 0.5) * 0.62
      const t = k / count
      const conifer = habit.name === 'cedar'
      const d = k ? r * (0.42 + rng() * 0.57) * (conifer ? 0.32 + 0.65 * t : 1) : 0
      const X = top[0] + Math.cos(a) * d,
        Z = top[2] + Math.sin(a) * d
      const Y = top[1] - (k ? h * (0.07 + t * (conifer ? 0.49 : 0.27) + rng() * 0.054) : 0)
      const size = r * (k ? 0.53 + rng() * 0.37 : conifer ? 0.81 : 1)
      const height = size * habit.lift * (0.86 + rng() * 0.3)
      const tint = habit.leaves[Math.floor(rng() * habit.leaves.length)]
      if (k) {
        const start = conifer ? [fork[0], Y - h * 0.085, fork[2]] : fork
        const elbow = [start[0] * 0.39 + X * 0.61, Y - h * 0.096, start[2] * 0.39 + Z * 0.61]
        beam(wood, start, elbow, h * 0.025, 'trunk')
        beam(wood, elbow, [X, Y + 0.1, Z], h * 0.015, 'trunk')
        if (near)
          for (const dir of [-1, 1]) {
            const angle = a + dir * 0.85
            const tip = [
              X + size * 0.65 * Math.cos(angle),
              Y + height * (branchRng() - 0.24) * 0.52,
              Z + size * 0.65 * Math.sin(angle),
            ]
            beam(wood, elbow, tip, h * 0.009, 'trunk')
            if (flowering) {
              for (let j = 0; j < 3; j++) {
                const direction = angle + j * 2.09
                part(
                  'flowers',
                  'leaf',
                  0xffecf1,
                  tip[0] + size * 0.39 * Math.cos(direction),
                  tip[1] + height * 0.26,
                  tip[2] + size * 0.39 * Math.sin(direction),
                  0.78,
                  1,
                  0.78,
                  direction,
                )
              }
            }
            part('bush', 'leaf', tint, ...tip, size * 0.51, height * 0.57, size * 0.48, angle)
          }
      }
      part(
        near ? 'near' : 'far',
        'leaf',
        tint,
        X,
        Y,
        Z,
        size,
        height,
        size * (0.68 + 0.47 * rng()),
        a,
        0.17 * Math.sin(a * 2.1),
        0.14 * Math.cos(a * 3),
      )
    }
  }
  for (const { x, z } of gardenLots)
    tree(x, z, 10 + rng() * 9, true, 0, (Math.abs(x) < 94 && z > -50) || (x < -189 && z > 0))
  for (const side of [-1, 1]) {
    for (const z of [-32, -6, 25, 46]) tree(side * 18, z, 14 + rng() * 4, true)
    for (let i = 0; i < 100; i++) {
      tree(side * (16 + rng() * 270), -119 + rng() * 15, 9 + rng() * 14)
      tree(side * (290 + rng() * 19), -103 + rng() * 162, 12 + rng() * 18)
    }
    for (let i = 0; i < 114; i++) {
      const x = side * (rng() * 282)
      const tint = pick(green),
        y = 78 + rng() * 4,
        turn = rng() * 6,
        z = -161 + Math.min(146, Math.max(0, Math.abs(x) - 85)) * 0.19
      if (Math.abs(x) > 95) {
        part('far', 'leaf', tint, x, y, z, 7, 7, 7, turn)
        continue
      }
      // Behind the summit trail the crowns are seen from a few metres, so
      // one 7 m crown becomes a cluster of detailed ones with normal leaves.
      for (let k = 0; k < 4; k++) {
        const a = turn + k * 1.57,
          s = 3.4 + 0.5 * Math.sin(x + k)
        part(
          'near',
          'leaf',
          tint,
          x + 1.7 * Math.cos(a),
          y + 1.2 + (k === 3 ? 2.4 : 0.6 * Math.sin(a)),
          z + 1.3 * Math.sin(a) - 0.8,
          s,
          s * 0.86,
          s * 0.94,
          a,
        )
      }
    }
  }
  return tree
}
