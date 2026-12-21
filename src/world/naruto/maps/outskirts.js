import { bough, treeHabit } from './species.js'
import { color, geometry, tau } from './build.js'
import { forestGrade, isPath, pathDistance, radius, roadside, stream } from './exam-ground.js'
import { random } from './route.js'
import { fbm, noise, groundFinish } from './surfaces.js'

// A continuous one metre grid, including the road between the two gates.
// Sample in world space so neighbouring chunks have identical edge vertices.
export function forestFloor(b) {
  const earth = b.mat.earth.clone()
  earth.onBeforeCompile = groundFinish()
  earth.vertexColors = true
  earth.bumpMap = earth.map
  earth.bumpScale = 0.072
  for (let u = -304; u < 320; u += 48)
    for (let v = 54; v < 318; v += 48) {
      const p = [],
        uv = [],
        tint = [],
        indices = []
      for (let j = 0; j <= 48; j++)
        for (let i = 0; i <= 48; i++) {
          const x = u + i,
            z = v + j,
            k = p.length / 3
          const f = fbm(0.17 * x, 0.16 * z)
          const r = radius(x, z),
            inside = r < 102
          const bank = inside && Math.abs(z - stream(x)) < 4.85
          const edge = inside
            ? isPath(x, z) || r < 19
              ? 1
              : 0
            : Math.max(0, Math.min(1, (3.56 + 1.95 * (f - 0.5) - pathDistance(x, z)) * 0.86))
          const path = bank ? 0.81 : Math.max(edge, Math.max(0, (f - 0.62) * 1.3))
          const y = forestGrade(x, z) - 0.018 + (f - 0.5) * (0.104 - path * 0.07)
          p.push(x, y, z)
          uv.push(x / 5, z / 5)
          const green = color(0x749a42, 0.46 + 0.68 * f)
          const dirt = color(0xc79765, 0.57 + 0.65 * f)
          const dapple = 0.77 + 0.36 * noise(x * 0.51, z * 0.38)
          tint.push(...green.lerp(dirt, path).multiplyScalar(dapple).toArray())
          if (i && j) indices.push(k - 50, k - 1, k, k - 50, k, k - 49)
        }
      const floor = b.mesh(geometry(p, indices, uv, tint), earth, false)
      b.sight?.ground(floor, 48)
    }
}

// Narrow paired leaves bend from dark sheaths to a backlit tip.
function tuft(rng) {
  const p = [],
    c = [],
    tri = []
  for (let i = 0; i < 38; i++) {
    const a = rng() * tau,
      dx = Math.cos(a),
      dz = Math.sin(a),
      w = 0.011 + rng() * 0.018
    const x = rng() * 1.23 - 0.61,
      z = rng() * 1.23 - 0.61,
      h = 0.19 + 0.42 * rng()
    const lean = h * (0.12 + 0.72 * rng())
    const k = p.length / 3
    for (const t of [0, 0.57])
      for (const side of [-1, 1]) {
        const d = side * w * (1 - 0.45 * t)
        p.push(x + t * t * lean * dx + d * dz, h * t, z + t * t * lean * dz - d * dx)
        c.push(0.14 + 0.63 * t, 0.22 + 0.68 * t, 0.07 + 0.26 * t)
      }
    p.push(x + lean * dx, h, z + lean * dz)
    c.push(0.99, 1, 0.59)
    tri.push(k, k + 1, k + 2, k + 2, k + 1, k + 3, k + 2, k + 3, k + 4)
  }
  return geometry(p, tri, null, c)
}

export function outskirts(b) {
  const rng = random(6197)
  const leaf = [0x528337, 0x699f46, 0x456832, 0x729c42, 0x8fab42]
  b.shapes.tuft = tuft(rng)
  // Irregular wrinkled bark through the flared section. Use one material
  // and one set of root meshes for the entire woodland.
  const bark = b.mat.bark
  bark.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
      vec2 bUv=vMapUv;
      float grain=texture2D(map,bUv*vec2(1.7,.86)).g;
      float scale=texture2D(map,bUv*vec2(4.6,2.1)).r;
      float crease=abs(sin(63.*bUv.x+3.*sin(2.3*bUv.y+17.*bUv.x)+3.*scale));
      float stripe=sin(41.*bUv.x+4.*sin(bUv.y*3.4+2.*bUv.x)+3.*grain);
      float groove=smoothstep(.61,.94,stripe)*smoothstep(.07,.61,grain);
      diffuseColor.rgb*=vec3(.5+.65*grain+.42*scale-.29*groove-.33*(1.-smoothstep(.021,.16,crease)));
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,1.13,.7),
        1.-smoothstep(.11,.61,bUv.y-grain*.32));
    `,
    )
  }
  for (const { x, y, z, r, h } of roadside) {
    const habit = treeHabit(x, z),
      twist = habit.angle
    const lean = habit.lean - 0.028
    b.part(
      'oldTrunk',
      'bark',
      habit.name === 'cedar' ? 0xb88a71 : 0xc2ac88,
      x,
      y,
      z,
      r,
      h,
      r,
      twist,
      lean,
    )
    const driftX = Math.sin(twist) * h * lean,
      driftZ = Math.cos(twist) * h * lean
    const trunkAt = (t) => [x + driftX * t, y + h * t, z + driftZ * t]
    // Short, asymmetric lower limbs and hanging leaf sprays break up the
    // tree line at eye level. Keep them above the walkable verge.
    if (habit.name !== 'pine') {
      const a = twist + 1.7
      const root = trunkAt(habit.base)
      const end = [root[0] + Math.sin(a) * r * 4, root[1] + 1.27, root[2] + Math.cos(a) * r * 4]
      b.beam(0x765439, root, end, 0.41 * r, 'trunk')
      b.part('bush', 'leaf', habit.tint, ...end, r * 2.4, r * 1.76, r * 2.11, a)
    }
    const shade = habit.tint
    for (let i = 0; i < 5; i++) {
      const { angle: a, reach: span, scale, height } = bough(habit, i, 5),
        dx = Math.cos(a),
        dz = Math.sin(a)
      const d = span * (2.4 + rng() * 1.56),
        X = x + dx * d + driftX * height,
        Z = z + dz * d + driftZ * height,
        Y = y + h * height
      const w = (2.86 + 1.32 * rng()) * scale
      const fork = [
        x + dx * d * 0.53,
        y + h * (habit.base * 0.44 + height * 0.56),
        z + dz * d * 0.53,
      ]
      if (i) {
        b.beam(0x674c36, trunkAt(habit.base), fork, r * 0.59, 'trunk')
        b.beam(0x775739, fork, [X, Y + 0.18, Z], r * 0.34, 'trunk')
      }
      b.part('canopy', 'leaf', shade, X, Y, Z, w, w * habit.lift, w * 0.87, a)
      b.part(
        'bush',
        'leaf',
        habit.leaves[i % 3],
        X + dz * w * 0.59,
        Y - w * 0.06,
        Z - dx * w * 0.59,
        w * 0.68,
        w * habit.lift * 0.64,
        w * 0.72,
        a + 0.6,
      )
      const reach = (1.61 + rng() * 1.04) * r
      const xx = x + dx * reach,
        zz = z + dz * reach
      if (pathDistance(xx, zz) < 2.4) continue
      const H = forestGrade(xx, zz)
      b.part(
        'rock',
        'rock',
        i % 2 ? 0x687631 : 0x715f3c,
        xx,
        H + 0.042,
        zz,
        r * 0.79,
        r * 0.54,
        r * 1.12,
        a,
      )
      b.part('fern', 'leaf', 0x94b852, xx, H - 0.045, zz, 0.81, 0.7, 0.81, a)
    }
  }
  const scatter = random(3871)
  for (const { x, y, z, r, h } of roadside) {
    for (let i = 0; i < 4; i++) {
      const angle = i * 1.54 + x
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      const X = x + dx * r * 2.1,
        Z = z + dz * r * 2.1
      if (pathDistance(X, Z) < 2.85) continue
      const foot = [X, forestGrade(X, Z) + 0.044, Z]
      b.beam(
        0x675236,
        [x + dx * r * 0.75, y + h * 0.083, z + dz * r * 0.75],
        foot,
        0.31 * r,
        'trunk',
      )
      b.beam(0x625335, foot, [X + dx * r, foot[1] - 0.14, Z + dz * r], 0.21 * r, 'trunk')
      if (scatter() < 0.33) {
        const s = 0.48 + 0.67 * scatter()
        b.part('bush', 'leaf', leaf[i], ...foot, s * 1.33, s, s, angle)
      }
    }
  }
  for (let j = 0; j < 29800; j++) {
    const x = rng() * 586 - 293,
      z = rng() * 251 + 55
    const r = radius(x, z)
    if (r < 102 || pathDistance(x, z) < 1.63 + rng() * 1.57) continue
    const k = 0.46 + rng() * 0.84
    b.part(
      'tuft',
      'leaf',
      j % 4 ? 0x9bc44d : 0xe0cc63,
      x,
      forestGrade(x, z) - 0.055,
      z,
      k * 1.7,
      k,
      k * 1.7,
      rng() * tau,
    )
  }
  // Concentrate finer clusters at path edges instead of drawing them over
  // the full forest floor. The road has no visual break at the old border.
  for (let j = 0; j < 5300; j++) {
    const side = j % 2 ? 1 : -1
    const z = j < 2800 ? 56 + rng() * 82 : 69.5 + side * (2.11 + rng() * 6)
    const x = j < 2800 ? side * (2.21 + rng() * 8.2) : rng() * 572 - 286
    if (pathDistance(x, z) < 1.82 + rng() * 0.75 || radius(x, z) < 103) continue
    const y = forestGrade(x, z) - 0.052
    const s = 0.45 + rng() * 0.94
    b.part('tuft', 'leaf', j % 4 ? 0x9fca5a : 0xd5d866, x, y, z, s, s, s, rng() * tau)
    if (j % 17 === 0)
      b.part('bloom', 'leaf', j % 3 ? 0xfff2dc : 0xbbc8ff, x, y, z, s, s, s, rng() * tau)
  }
}
