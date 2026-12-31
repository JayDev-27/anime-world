import { pine } from '../../black-clover/maps/trees.js'
import { treeHabit } from './species.js'
import { radius } from './exam-ground.js'
import { random } from './route.js'
import { gardenLots } from './city.js'
import { crown } from '../../../shared/crown.js'
import { greenCrown, floret } from './greenery.js'
export { crown }

export function plantPine(b, habit, x, y, z, h) {
  const height = h / 14
  const width = height * (habit.name === 'cedar' ? .82 : 1.14)
  b.part('pine', 'leaf', 0xffffff, x, y, z, width, height, width, habit.angle)
}

export function grove(b) {
  const { shapes } = b
  // Flowering trees are sculpted in sakura.js. The scaffold below still draws
  // its random numbers for them, so every other tree stays where it was.
  const cherries = []
  const idle = () => {}
  // State of the original placement stream after prototype construction.
  // Changing a leaf count must not move a tree or the neighboring village.
  const rng = random(538212824)
  const pick = (xs) => xs[Math.floor(rng() * xs.length)]
  shapes.near = shapes.lookout = greenCrown(0, false, true)
  shapes.middle = greenCrown(1, false, true)
  shapes.far = shapes.canopy = greenCrown(2)
  shapes.sparse = greenCrown(3)
  shapes.bush = greenCrown(0, true, true)
  shapes.twig = greenCrown(1, true, true)
  shapes.floret = floret()
  // Jujutsu Kaisen's headland pine, with the close needle fans restored.
  shapes.pine = pine(13, 0)
  shapes.pineMid = pine(13, 2)
  shapes.pineFar = pine(13, 3)
  const branchRng = random(625)
  const green = [0x98b842, 0x789732, 0x51843a, 0x416e36, 0x5b903c, 0x91a834, 0x3d7336]
  function tree(x, z, h, near = false, y = 0, flowering = false) {
    if (z >= 81 && radius(x, z) < 106) return
    const habit = treeHabit(x, z, flowering)
    const evergreen = habit.name === 'pine' || habit.name === 'cedar'
    if (evergreen) plantPine(b, habit, x, y, z, h)
    // Still consume the old branch stream so other gardens do not move.
    const part = flowering || evergreen ? idle : b.part,
      beam = flowering || evergreen ? idle : b.beam
    if (flowering) cherries.push({ x, y, z, h: Math.min(12.5, Math.max(8.5, h * 0.72)) })
    const r = h * (0.22 + 0.08 * rng()) * habit.breadth
    const dx = Math.cos(habit.angle) * habit.lean * h,
      dz = Math.sin(habit.angle) * habit.lean * h
    const fork = [x + dx * 0.34, y + h * habit.base, z + dz * 0.34]
    const top = [x + dx, y + h * habit.tip, z + dz]
    const wood = pick([0x544236, 0x624434, 0x554136])
    const girth = h * (0.048 + 0.019 * rng())
    const foot = [x, y - 0.08, z]
    // Layer the branch collars along a crooked leader instead of radiating
    // every bough from a single knot. Keep the original top and footprint.
    const joint = (p, q, t) => p.map((value, i) => value + (q[i] - value) * t)
    const spread = Math.sin(2.59*x + .61*z)
    const knee = joint(foot, fork, .54)
    knee[0] -= girth * .27 * spread
    knee[2] += girth * .16
    const crotch = joint(fork, top, .43)
    crotch[0] += girth * .57 * spread
    crotch[2] -= girth * .38
    const limb = (p, q, w) => beam(wood, joint(p,q,-.035), joint(p,q,1.041), w, 'trunk')
    if (near) {
      limb(foot,knee,girth*1.12)
      limb(knee,fork,girth*.964)
      limb(fork,crotch,girth*.76)
      limb(crotch,top,girth*.46)
    } else {
      beam(wood,foot,fork,girth,'trunk')
      beam(wood,fork,top,h*.037,'trunk')
    }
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
        const end = [X, Y + .09, Z]
        const start = near ? joint(fork,crotch,.88*(1-t)) :
          conifer ? joint(fork,top,Math.max(.05,(Y-h*.085-fork[1])/(top[1]-fork[1]))) : fork
        const elbow = joint(start,end,.65)
        if (near) {
          const bend = Math.sin(a*1.91) * r * .19
          elbow[0] += Math.cos(a+1.36)*bend
          elbow[1] -= h*(.031+.023*Math.cos(a))
          elbow[2] += Math.sin(a+1.36)*bend
          const knuckle = joint(start,elbow,.46)
          knuckle[0] -= .62*bend
          knuckle[1] += Math.min(.36,h*.042)
          knuckle[2] += .48*bend
          limb(start,knuckle,girth*.52)
          limb(knuckle,elbow,girth*.38)
          limb(elbow,end,girth*.21)
        } else {
          beam(wood,start,elbow,h*.025,'trunk')
          beam(wood,elbow,end,h*.015,'trunk')
        }
        if (near)
          for (const dir of [-1, 1]) {
            const angle = a + dir * 0.85
            const tip = [
              X + size * 0.65 * Math.cos(angle),
              Y + height * (branchRng() - 0.24) * 0.52,
              Z + size * 0.65 * Math.sin(angle),
            ]
            const jointTip = joint(elbow,tip,.6)
            jointTip[1] -= height*.09
            jointTip[0] += .1*size*Math.cos(angle+.6)
            limb(elbow,jointTip,h*.012)
            limb(jointTip,tip,h*.007)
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
    for (const z of [-32, -6, 25, 46]) tree(side * 18, z, 14 + rng() * 4, true, 0, z === -6 || z === 46)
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
        b.part('far', 'leaf', tint, x, y, z, 7, 7, 7, turn)
        continue
      }
      // Behind the summit trail the crowns are seen from a few metres, so
      // one 7 m crown becomes a cluster of detailed ones with normal leaves.
      for (let k = 0; k < 4; k++) {
        const a = turn + k * 1.57,
          s = 3.4 + 0.5 * Math.sin(x + k)
        b.part(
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
  tree.cherries = cherries
  return tree
}
