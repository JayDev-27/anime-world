import * as T from 'three'
import { random } from '../../../shared/math.js'
import { avenueFixtures, rim, lookout } from './precinct.js'
import { timber } from './bark.js'
import { planters, orchard, lawns, onKeep, keepWalk, keep } from './greens.js'

const tau = Math.PI * 2
const height = 2.557

// Near the pier, sea wind shears the outer branches inland. Low, wide
// crowns use forked limbs, with separate sunlit sprays above the shaded skirt.
function coastTree(k, limb, x, z, h, seed) {
  const r = random(seed >>> 0)
  const { part } = k
  const bark = [0x785139, 0x603e32, 0x875f3e][Math.floor(r() * 3)]
  const lean = (x > 0 ? -1 : 1) * h * (0.026 + r() * 0.068)
  const foot = [x, height, z]
  const knee = [x + lean * 0.23, height + h * 0.226, z + 0.21 * r()]
  const fork = [x + lean, height + h * (0.38 + 0.08 * r()), z + 0.33 * r() - 0.16]
  const habit = (seed >>> 0) % 4
  const broad = [0.93, 0.76, 1.19, 0.89][habit] + r() * 0.21
  const shoulder = [x + 0.08 * lean, height + 0.49, z + 0.075]
  limb([foot, shoulder, knee, fork], [0.068 * h, 0.039 * h, 0.032 * h, 0.026 * h], bark, 18)
  for (let j = 0; j < 7; j++) {
    const a = (j * tau) / 7,
      d = h * (0.081 + r() * 0.079)
    limb(
      [
        shoulder,
        [x + Math.sin(a) * d * 0.48, height + 0.101, z + Math.cos(a) * d * 0.48],
        [x + Math.sin(a) * d, height - 0.025, z + Math.cos(a) * d],
      ],
      [0.109, 0.096, 0.017],
      bark,
    )
  }
  const shift = tau * r()
  const arms = 6 + Math.floor(r() * 3)
  for (let j = 0; j < arms; j++) {
    const a = j * 2.4 + shift
    const d = h * (0.218 + 0.15 * r()) * broad
    const u = Math.sin(a),
      v = Math.cos(a)
    const rise = h * (0.54 + (habit === 2 ? 0.18 : 0.3) * r())
    const elbow = [fork[0] + u * d * 0.65, height + rise - 0.71, fork[2] + v * d * 0.65]
    const tip = [fork[0] + u * d, height + rise, fork[2] + v * d]
    const root = [fork[0] - 0.08 * lean, fork[1] - (j % 3) * 0.106, fork[2]]
    limb(
      [
        root,
        [
          root[0] + u * d * 0.28,
          root[1] * 0.54 + elbow[1] * 0.46 + v * 0.14,
          root[2] + v * d * 0.28,
        ],
        elbow,
        tip,
      ],
      [0.021 * h, 0.016 * h, 0.012 * h, 0.005 * h],
      bark,
      9,
    )
    const w = h * (0.16 + 0.101 * r())
    // Wind-swept citrus trees. Anchor the fruit to the underside of the
    // skirt, leaving the crown seed sequence unchanged across detail levels.
    if (habit === 1 && j % 2 === 0) {
      const stem = [tip[0] - v * w * 0.48, tip[1] - w * 0.15, tip[2] + u * w * 0.48]
      const end = [stem[0] + u * w * 0.31, stem[1] - w * 0.33, stem[2] + v * w * 0.31]
      limb([stem, end], [0.03, 0.009], bark)
      for (const side of [-1, 1]) {
        const size = side === 1 ? 0.172 : 0.139
        const fruit = [
          end[0] + v * 0.078 * side,
          end[1] - 0.057 + 0.037 * side,
          end[2] - u * 0.078 * side,
        ]
        part('bloom', side === 1 ? 0xfbb42b : 0xeb7a1a, ...fruit, size, 0.94 * size, size)
        part(
          'bloom',
          0x8ebf2b,
          fruit[0],
          fruit[1] + size * 0.52,
          fruit[2],
          0.134,
          0.035,
          0.058,
          a + side,
        )
      }
    }
    // Smaller outward shoots break up the regular crown silhouette.
    if ((j + habit) % 3 === 0) {
      const shoot = [elbow[0] + v * w * 0.74, elbow[1] + 0.07, elbow[2] - u * w * 0.74]
      limb([elbow, shoot], [0.053, 0.018], bark)
      part('grove', 0x6aab2f, ...shoot, w * 0.74, w * 0.52, w * 0.56, a)
    }
    for (const s of [-1, 1]) {
      const bx = tip[0] + s * v * w * 0.48,
        bz = tip[2] - s * u * w * 0.48,
        by = tip[1] + s * w * 0.15
      limb([elbow, [bx, by + w * 0.28, bz]], [0.061, 0.016], bark)
      part(
        'grove',
        s === 1 ? 0x8ac437 : 0x448842,
        bx,
        by,
        bz,
        w * 1.17,
        w * (0.54 + 0.32 * r()),
        w,
        a + s,
      )
    }
    part(
      'grove',
      j % 3 === 0 ? 0xe6ef51 : 0xbce844,
      tip[0],
      tip[1] + 0.48 * w,
      tip[2],
      w,
      w * 0.5,
      w * 0.89,
      a,
    )
  }
  part(
    'grove',
    0x6fb933,
    fork[0],
    height + h * 0.73,
    z,
    h * 0.33 * broad,
    h * 0.21,
    h * 0.31,
    shift,
  )
  part(
    'grove',
    0xb5d642,
    fork[0] - 0.22,
    height + h * 0.896,
    z,
    h * 0.221,
    h * (habit === 1 ? 0.273 : 0.13),
    h * 0.21,
    shift + 1,
  )
}

// A single clump has tapering, bent blades with a warm tip and a shaded root.
// The same indexed geometry serves every tile, including the reflected view.
function clump() {
  const r = random(1376)
  const p = [],
    c = [],
    idx = []
  for (let j = 0; j < 14; j++) {
    const a = tau * r(),
      u = Math.cos(a),
      v = Math.sin(a)
    const radius = r() * 0.197
    const w = 0.012 + 0.018 * r(),
      h = 0.153 + r() * 0.209
    const bend = h * (0.27 + r() * 0.74)
    const start = p.length / 3
    for (const [t, s] of [
      [0, -1],
      [0, 1],
      [0.57, -0.71],
      [0.57, 0.71],
      [1, 0],
    ]) {
      const reach = radius + bend * t * t
      p.push(u * reach + v * w * s, t * h, v * reach - u * w * s)
      c.push(0.18 + 0.93 * t, 0.39 + 0.7 * t, 0.26 + 0.45 * t)
    }
    idx.push(
      start,
      start + 1,
      start + 2,
      start + 2,
      start + 1,
      start + 3,
      start + 2,
      start + 3,
      start + 4,
    )
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function smallFlowers() {
  const r = random(23041)
  const p = [],
    colors = []
  function point(x, y, z, c) {
    p.push(x, y, z)
    colors.push(c.r, c.g, c.b)
  }
  const stem = new T.Color(0x649632),
    pollen = new T.Color(0xffb62f)
  for (let j = 0; j < 5; j++) {
    const x = r() * 0.58 - 0.29,
      z = r() * 0.58 - 0.29,
      h = 0.25 + 0.24 * r()
    const tint = new T.Color([0xfff6d6, 0xfffdf1, 0xaad6ff, 0xffce3c, 0xfff6dd][j])
    point(x - 0.009, 0, z, stem)
    point(x + 0.009, 0, z, stem)
    point(x + 0.046, h, z, stem)
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6,
        b = a + 0.46,
        c = a - 0.46
      const petal = (t, d, l, col) =>
        point(x + 0.046 + Math.cos(t) * d, h + Math.sin(t) * d * 0.65 + l, z + Math.sin(t) * d, col)
      petal(c, 0.045, 0.008, tint)
      petal(b, 0.045, 0.008, tint)
      petal(a, 0.007, 0, pollen)
      petal(c, 0.045, 0.008, tint)
      petal(b, 0.045, 0.008, tint)
      petal(a, 0.056, 0.012, tint)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

function wind(clock) {
  const m = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    emissive: 0x132104,
  })
  m.onBeforeCompile = (s) => {
    s.uniforms.wind = clock
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
      normal=normalize(mat3(viewMatrix)*vec3(.03,1.,.09));
    `,
    )
    s.vertexShader =
      'uniform float wind;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 root=(modelMatrix*instanceMatrix[3]).xyz;
      float gust=sin(root.x*.83+root.z*.57+wind*2.47);
      float fade=1.-smoothstep(16.,26.,distance(cameraPosition,root));
      transformed.x+=transformed.y*transformed.y*(.58+.43*gust);
      transformed.z+=.16*transformed.y*sin(wind*2.65+root.z*2.);
      transformed*=fade;
    `,
      )
  }
  return m
}

export function gardens(town, k, clock) {
  const r = random(69142)
  const wood = timber(town)
  for (const [i, t] of orchard.entries()) coastTree(k, wood.limb, t.x, t.z, t.h, 91211 + 127 * i)
  for (const f of avenueFixtures)
    if (f.tree)
      coastTree(
        k,
        wood.limb,
        f.x,
        f.z,
        6.6 + 1.22 * Math.cos(f.z * 0.43 + f.x),
        Math.round(2323 + 91 * f.x + 13 * f.z),
      )

  const bush = (x, z, w) => {
    for (let j = 0; j < 5; j++) {
      const a = 2.4 * j,
        dx = w * 0.45 * Math.cos(a),
        dz = w * 0.44 * Math.sin(a)
      const scale = w * (0.47 + 0.34 * r())
      k.part(
        'grove',
        [0x41832f, 0x225932, 0x397d2b, 0x639732, 0x75b832][j],
        x + dx,
        height - 0.07,
        z + dz,
        scale,
        0.58 * scale,
        scale,
        a,
      )
      k.part(
        'grove',
        j % 2 ? 0x8fc13a : 0xb7cc44,
        x + dx,
        height + 0.29 * scale,
        z + dz,
        scale * 0.82,
        0.33 * scale,
        scale * 0.87,
        a + 0.57,
      )
    }
  }
  // The previous rim used one straight post and several very large
  // scaled crowns. Plant rooted, forked trees with smaller leaf clusters.
  const cliff = random(16821)
  for (const s of [-1, 1]) {
    for (const [i, { edge, z }] of rim.entries()) {
      if (s === 1 && Math.abs(z - lookout.z) < 9) continue
      const x = s * (edge - 0.3)
      if (i % 3 !== 1) coastTree(k, wood.limb, x, z, 4.2 + cliff() * 2.8, 17937 + 127 * i + s)
      for (const v of [-2.33, -1.18, 0.15, 1.21, 2.36]) {
        const w = 0.59 + cliff() * 0.67
        bush(x - s * 0.25, z + v, w)
        if (cliff() > 0.24) bush(x + s * 0.43, z + v + 0.23, w * 0.73)
      }
    }
  }
  wood.finish()
  for (const s of [-1, 1]) {
    for (let j = 0; j < 22; j++) {
      const z = 21.6 + j * 2.24
      bush(s * (14.91 + 0.4 * r()), z, 0.91 + 0.91 * r())
      if (j % 4 < 2) bush(s * (7.27 + 0.48 * r()), z, 0.67 + 0.54 * r())
    }
    for (let j = 0; j < 11; j++) bush(s * (35.98 - r() * 0.5), -15.6 - j * 2.46, 1.2 + 0.74 * r())
    for (const z of [-140, -46])
      for (const x of [22, 27, 43, 47, 63, 66]) bush(s * x, z + 0.8, 1.32)
    for (const [x, z] of [
      [11, 27],
      [13, 46],
      [12, 64],
      [30, 22],
      [26, -26],
      [31, -19],
      [28, -233],
      [27, -251],
      [35, -338],
      [18, -369],
      [7, -375],
    ]) {
      bush(x * s, z, 1.52 + r() * 0.72)
      bush((x + 1) * s, z + 1.41, 1.16)
    }
    for (let j = 0; j < 17; j++) {
      const a = ((j + 0.5) * Math.PI) / 17
      bush(s * 45.85 * Math.sin(a), keep.z + 34 * Math.cos(a), 0.85 + 0.79 * r())
    }
  }
  for (const s of [-1, 1])
    for (const z of planters) {
      const x = s * 31.13
      k.box(0x754735, x, 2.59, z, 1.36, 0.19, 2.21)
      k.box(0x82ab44, x, 2.68, z, 1.26, 0.067, 2.1)
      for (const q of [-1, 1]) {
        bush(x, z + q * 0.73, 0.78)
        k.box(0xdfc18e, x + s * q * 0.65, 2.71, z, 0.09, 0.21, 2.23)
        k.box(0xdfc18e, x, 2.71, z + q * 1.09, 1.3, 0.21, 0.09)
      }
    }
  const patches = new Map()
  function sow(x, z) {
    const key = Math.floor(x / 8) + ',' + Math.floor(z / 8)
    if (!patches.has(key)) patches.set(key, [[], []])
    const cells = patches.get(key)
    const wave = 0.5 + 0.25 * Math.sin(x * 0.97 + z * 0.55) + 0.25 * Math.cos(z * 1.6 - 0.38 * x)
    const a = r()
    const scale = 0.45 + 0.43 * wave + 0.24 * a
    const tint = new T.Color().setHSL(
      0.198 + 0.058 * wave + 0.021 * r(),
      0.55 + 0.28 * a,
      0.269 + 0.159 * a + 0.108 * wave,
    )
    cells[0].push({ x, z, scale, tint })
    if (wave > 0.68 && r() < 0.079) cells[1].push({ x, z, scale: scale * 1.13 })
  }
  // Follow the same stepped outline as the seawall. Leave the lookout open.
  for (const s of [-1, 1])
    for (const { edge, z } of rim) {
      if (s === 1 && Math.abs(z - lookout.z) < 9) continue
      const x = s * (edge - 0.93)
      k.box(0x749b37, x, 2.495, z, 1.81, 0.114, 5.99)
      for (let n = 0; n < 112; n++) sow(x + 1.81 * (r() - 0.5), z + 5.99 * (r() - 0.5))
    }
  for (const { x, z, w, d } of lawns) {
    k.box(0x76a738, x, 2.497, z, w, 0.113, d)
    for (let i = 0; i < w * d * 10.2; i++) {
      const u = x + w * (r() - 0.5),
        v = z + d * (r() - 0.5)
      if (v < -256 && Math.abs(u) < 7.5) continue
      sow(u, v)
    }
  }
  for (let i = 0; i < 74000; i++) {
    const x = 95 * r() - 47.5,
      z = keep.z + 71 * (r() - 0.5)
    if (onKeep(x, z, 0.21) && keepWalk(x, z) && (Math.abs(x) > 6.48 || z < -363.5)) sow(x, z)
  }
  const blades = clump(),
    blooms = smallFlowers(),
    m = wind(clock),
    targets = []
  const t = new T.Object3D()
  for (const groups of patches.values())
    for (const [kind, items] of groups.entries()) {
      if (!items.length) continue
      const mesh = new T.InstancedMesh(kind ? blooms : blades, m, items.length)
      for (const [i, { x, z, scale, tint }] of items.entries()) {
        t.position.set(x, z < -300 ? 2.516 : height - 0.008, z)
        t.rotation.y = r() * tau
        t.scale.setScalar(scale)
        t.updateMatrix()
        mesh.setMatrixAt(i, t.matrix)
        if (tint) mesh.setColorAt(i, tint)
      }
      mesh.receiveShadow = true
      mesh.computeBoundingSphere()
      mesh.boundingSphere.radius += 0.7
      mesh.matrixAutoUpdate = false
      targets.push(mesh)
      town.add(mesh)
    }
  // The planted ground plane hides the roots in the mirrored pass.
  // Preserve the crown silhouettes and keep grass in the main view only.
  return (eye, mirror) => {
    for (const mesh of targets)
      mesh.visible = !mirror && mesh.boundingSphere.distanceToPoint(eye) < 26
  }
}
