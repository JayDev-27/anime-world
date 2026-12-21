import { behindWall } from './wall-screen.js'
import { surface } from './surfaces.js'
import { bough, treeHabit } from './species.js'
import * as T from 'three'
import { color, geometry, tau, workshop } from './build.js'
import {
  crossings,
  exam,
  examHeight,
  grade,
  isPath,
  stream,
  radius,
  trail,
  trees,
} from './exam-ground.js'
import { forestFloor, outskirts } from './outskirts.js'
import { random } from './route.js'

// Cross sections measured in local metres. The root flare and bark furrows
// stay in the shared vertex buffer even when a grove has hundreds of trees.
function trunk(n = 17) {
  const p = [],
    uv = [],
    c = [],
    indices = []
  for (const [j, [h, w]] of [
    [-0.09, 1.62],
    [0.017, 1.4],
    [0.08, 1],
    [0.34, 0.83],
    [0.64, 0.67],
    [0.92, 0.27],
    [1, 0.03],
  ].entries()) {
    for (let i = 0; i <= n; i++) {
      const a = (i * tau) / n,
        crease = Math.sin(7 * a + h * 2) + 0.45 * Math.sin(5 * a - h * 4)
      const r = w * (1 + 0.11 * crease)
      const k = p.length / 3
      p.push(r * Math.sin(a) + 0.58 * h, h, r * Math.cos(a) - 0.31 * h)
      uv.push((i / n) * 2, h * 3)
      c.push(...color(h < 0.08 ? 0x80945c : 0xb7a685, 0.69 + 0.17 * crease).toArray())
      if (i && j) indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
    }
  }
  return geometry(p, indices, uv, c)
}
function river(b) {
  const pebble = random(611)
  for (let j = 0; j < 480; j++) {
    const x = 52 + pebble() * 164,
      z = stream(x) + (j % 2 ? 1 : -1) * (3.56 + pebble() * 0.77)
    if (crossings.some((k) => Math.abs(x - k) < 2.7)) continue
    const s = 0.058 + pebble() ** 3 * 0.72
    b.part(
      'rock',
      'rock',
      pebble() > 0.5 ? 0x726c5c : 0x5d6052,
      x,
      0.025,
      z,
      s,
      s * 0.64,
      s * 0.85,
      6 * pebble(),
    )
  }
  for (const X of crossings) {
    const z = stream(X)
    for (let i = -20; i <= 20; i++) {
      const Z = z + i * 0.329
      b.box(i % 3 ? 0x936838 : 0x895c36, X, examHeight(X, Z) - 0.081, Z, 4.21, 0.17, 0.329, 'wood')
    }
    for (const side of [-1, 1]) {
      const x = X + side * 1.98
      let last
      for (let i = -3; i <= 3; i++) {
        const Z = z + 2 * i,
          y = examHeight(X, Z)
        b.drum(0x563829, x, y + 0.13, Z, 0.108, 1.91, 'wood')
        b.drum(0x343532, x, y + 0.95, Z, 0.139, 0.14, 'metal')
        const point = [x, y + 0.88, Z]
        if (last) b.beam(0xb39767, last, point, 0.069, 'wood')
        last = point
      }
    }
  }
}
function fence(b) {
  const { x, z, r, gates } = exam
  const strip = tau / gates
  const wire = new T.MeshStandardMaterial({ side: T.DoubleSide, color: 0x5c655e, roughness: 0.63 })
  wire.onBeforeCompile = (s) => {
    s.fragmentShader =
      'varying vec2 grid;varying float sector;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      if(abs(fract(sector+.5)-.5)<.172)discard;
      vec2 q=vec2(grid.x+grid.y,grid.x-grid.y);
      vec2 a=abs(fract(q)-.5)/max(fwidth(q),vec2(.001));
      float thickness=min(a.x,a.y);
      if(thickness>min(1.2,.035/max(fwidth(q.x),.002)))discard;
    `,
      )
    s.vertexShader =
      'varying vec2 grid;varying float sector;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        'sector=(.053+uv.x*6.1771853)*7.0028175;grid=uv*vec2(1960.,19.);\n#include <begin_vertex>',
      )
  }
  const arc = new T.CylinderGeometry(r, r, 6.8, 264, 1, true, Math.PI + 0.053, tau - 0.106)
  b.mesh(arc, wire, false).position.set(x, 3.45, z)
  for (let i = 0; i < gates; i++) {
    const a = i * strip,
      dx = Math.sin(a),
      dz = -Math.cos(a),
      X = x + dx * r,
      Z = z + dz * r
    const y = grade(X, Z)
    const post = (u, h, w, H, d, t) =>
      b.box(t, X + u * Math.cos(a), y + h, Z + u * Math.sin(a), w, H, d, 'metal', -a)
    if (i) {
      for (const side of [-1, 1]) {
        post(side * 2.6, 3, 0.24, 7.6, 0.32, 0x813422)
        post(side * 2.62, 6.74, 0.45, 0.16, 0.51, 0x2d3736)
      }
      post(0, 6.21, 6.02, 0.43, 0.64, 0x7e3324)
    }
    for (let j = 1; j < 5; j++) {
      if ((i === 0 && j === 1) || (i === gates - 1 && j === 4)) continue
      const theta = a + (j * strip) / 5
      b.box(
        0x444745,
        x + r * Math.sin(theta),
        3.58,
        z - r * Math.cos(theta),
        0.133,
        7.4,
        0.133,
        'metal',
      )
    }
  }
}

// A tapered red core with alternating oxidized metal roof panels and
// projecting window galleries. The northern stair meets the forest trail.
function tower(b, kit) {
  const { x, z } = exam
  const red = 0xad4337,
    edge = 0x69342a
  const courses = [
    [0, 11, 8],
    [8, 9, 7],
    [15, 7, 7],
    [22, 5, 7],
    [29, 3.68, 6],
    [35, 2.54, 3],
  ]
  for (const [level, [y, rise, h]] of courses.entries()) {
    const r = rise
    b.drum(red, x, y + h * 0.5, z, r, h + 0.15, 'plaster')
    b.drum(edge, x, y + 0.12, z, r + 0.18, 0.26, 'wood')
    b.drum(0xd4a86a, x, y + h - 1.62, z, r + 0.06, 0.14, 'metal')
    const n = 64
    const p = [],
      c = [],
      uv = [],
      indices = []
    const metals = [0xe6bf81, 0x989284, 0xb9b98d, 0xcdaf64, 0xb59b73, 0x94b0a6]
    for (let i = 0; i < n; i++) {
      const k = p.length / 3,
        shade = metals[(i * 11 + Math.floor(i / 7) + level) % metals.length]
      for (const [R, H, shadow] of [
        [r + 1.15, h - 0.17, 0.46],
        [r + 1.15, h, 1],
        [Math.max(1.57, r - 1.33), h + 1.1, 1],
      ]) {
        for (let t = 0; t < 2; t++) {
          const a = ((i + t) * tau) / n
          p.push(x + R * Math.sin(a), y + H, z + R * Math.cos(a))
          uv.push(t * 0.21, H * 0.47)
          c.push(...color(shade, shadow * (t ? 0.87 : 1)).toArray())
        }
      }
      indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3, k + 2, k + 3, k + 4, k + 4, k + 3, k + 5)
      if (i % 2 === 0) {
        const a = (i * tau) / n,
          s = Math.sin(a),
          c = Math.cos(a)
        b.beam(
          edge,
          [x + (r + 1.15) * s, y + h, z + (r + 1.15) * c],
          [x + Math.max(1.57, r - 1.33) * s, y + h + 1.11, z + Math.max(1.57, r - 1.33) * c],
          0.072,
          'metal',
        )
      }
    }
    const roof = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.67,
      side: T.DoubleSide,
    })
    b.mesh(geometry(p, indices, uv, c), roof)
    const bays = Math.max(4, 12 - 2 * level)
    for (let j = 0; j < bays; j++) {
      const a = ((j + 0.5 * (level % 2)) * tau) / bays
      if (level === 0 && j === bays / 2) continue
      const f = (t, R, H, u, w, v, d, m) =>
        b.box(
          t,
          x + R * Math.sin(a) + u * Math.cos(a),
          y + H,
          z + R * Math.cos(a) - u * Math.sin(a),
          w,
          v,
          d,
          m,
          a,
        )
      const width = Math.min(4.3, ((r * tau) / bays) * 0.72)
      f(red, r - 0.14, h - 2.91, 0, width, 3.33, 1.52, 'plaster')
      f(edge, r + 0.51, h - 1.23, 0, width + 0.28, 0.24, 1.02, 'wood')
      f(0xbaa777, r + 0.55, h - 0.98, 0, width + 0.48, 0.26, 1.32, 'metal')
      for (const s of [-1, 0, 1]) {
        f(edge, r + 0.63, h - 2.38, s * width * 0.285, width * 0.236, 1.03, 0.085, 'wood')
        f(0x6d97a3, r + 0.69, h - 2.38, s * width * 0.285, width * 0.19, 0.75, 0.04, 'window')
      }
    }
  }
  b.drum(0x67533c, x, 38.88, z, 2.3, 0.54, 'metal')
  kit.tank(x - 1.15, 39.15, z + 0.7, 0.44)
  b.box(0x423d31, x + 6.52, 25, z, 5.48, 0.25, 3.26, 'wood')
  for (let j = -4; j <= 4; j++)
    b.box(0x323b40, x + 9.11, 25.78, z + j * 0.36, 0.064, 1.62, 0.067, 'metal')
  b.box(0x44484a, x + 9.11, 26.55, z, 0.09, 0.093, 3.34)
  kit.lantern(x + 9.12, 23, z, 4.82)
  b.box(0x372925, x, 2.92, z - 11.1, 6.78, 5.72, 0.77, 'wood')
  for (const s of [-1, 1]) {
    b.box(0x8b4530, x + s * 1.32, 2.91, z - 11.55, 2.57, 4.55, 0.33, 'wood')
    for (let j = 0; j < 5; j++)
      b.box(edge, x + s * (0.34 + j * 0.5), 2.91, z - 11.75, 0.052, 4.55, 0.072)
    b.box(0x4b332a, x + s * 3.05, 3.02, z - 11.68, 0.42, 5.32, 0.55, 'wood')
    b.box(0xc39c55, x + s * 0.31, 2.68, z - 11.83, 0.12, 0.64, 0.16, 'metal')
    kit.lantern(x + s * 3.5, 4.94, z - 11.59, 1.85)
  }
  b.box(edge, x, 5.93, z - 11.46, 8.55, 0.4, 1.95, 'wood')
  kit.paint('第二試験場', x, 5.87, z - 12.47, 4.75, 1.11, Math.PI, '#523321', '#eaca87')
}
// A hanging runner is attached at both ends to the sloping vine. Each
// folded blade receives the same edge and vein shading as the canopy.
function runner() {
  const p = [],
    c = [],
    blade = []
  for (let i = 0; i < 27; i++) {
    const t = i / 27,
      a = i * 2.4,
      x = 0.22 * t,
      z = -0.29 * t
    const w = 0.07 + 0.03 * Math.sin(i * 4.76),
      dx = Math.sin(a) * w,
      dz = Math.cos(a) * w
    for (const side of [-1, 1]) {
      p.push(
        x,
        -t,
        z,
        x + dx + dz * side,
        -t - 0.009,
        z + dz - dx * side,
        x + dx * 2.4,
        -t - 0.024,
        z + dz * 2.4,
      )
      blade.push(0, 0, 1, side, 0.42, 1, 0, 1, 1)
      c.push(0.31, 0.5, 0.22, 0.6, 0.8, 0.46, 0.92, 1, 0.61)
    }
  }
  const g = geometry(p, null, null, c)
  g.setAttribute('blade', new T.Float32BufferAttribute(blade, 3))
  return g
}

function understory(b) {
  const rng = random(378)
  b.shapes.oldTrunk = trunk()
  b.shapes.farTrunk = trunk(6)
  b.shapes.runner = runner()
  const bark = surface('bark')
  b.mat.bark = new T.MeshStandardMaterial({
    map: bark,
    bumpMap: bark,
    bumpScale: 0.055,
    roughness: 0.96,
    vertexColors: true,
  })
  b.mat.bark.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      float grain=texture2D(map,vMapUv).r;
      float plate=texture2D(map,vMapUv*vec2(3.,2.)+vec2(0.,grain*.04)).r;
      float ridge=smoothstep(.18,.66,grain*.75+plate*.25);
      diffuseColor.rgb*=mix(.39,1.64,ridge)*(.66+.63*plate);
      float colony=texture2D(map,vMapUv.yx*vec2(2.,5.)+plate*.12).r;
      float moss=smoothstep(.42,.79,colony+.21*plate-.38*vMapUv.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.31,.09)*(.45+plate),moss*.73);
    `,
    )
  }
  for (const { x, z, r, h, y } of trees) {
    const habit = treeHabit(x, z),
      offset = habit.angle
    const lean = habit.lean - 0.044
    const dx = Math.sin(offset) * lean * h,
      dz = Math.cos(offset) * lean * h
    b.part('oldTrunk', 'bark', 0xa48a6c, x, y, z, r, h, r, offset, lean)
    const forks = habit.name === 'cedar' ? 6 : habit.name === 'pine' ? 4 : 5
    for (let j = 0; j < forks; j++) {
      const { angle: t, reach, scale, height } = bough(habit, j, forks)
      const X = x + dx * height + Math.sin(t) * r * 3.1 * reach,
        Z = z + dz * height + Math.cos(t) * r * 3.1 * reach
      const Y = y + h * height,
        w = (r * 3.28 + 1.7) * scale
      if (j)
        b.beam(
          0x6f6146,
          [x + dx * habit.base, y + h * habit.base, z + dz * habit.base],
          [X, Y + 0.42, Z],
          r * 0.52,
          'trunk',
        )
      b.part('canopy', 'leaf', habit.leaves[j % 3], X, Y, Z, w, w * habit.lift, w * 0.92, t)
      if (j && j % 2 === 1) {
        const angle = t + 1.21
        const tip = [X + Math.sin(angle) * w * 0.78, Y - 0.11 * w, Z + Math.cos(angle) * w * 0.78]
        b.beam(0x695139, [X, Y, Z], tip, r * 0.17, 'trunk')
        b.part(
          'bush',
          'leaf',
          habit.leaves[(j + 1) % 3],
          ...tip,
          w * 0.42,
          w * habit.lift * 0.47,
          w * 0.56,
          angle,
        )
      }
      if (isPath(X, Z)) continue
      b.part('rock', 'rock', 0x586336, X, grade(X, Z) + 0.07, Z, r * 0.88, r * 0.57, r * 1.28, t)
      b.part('bush', 'leaf', 0x779347, X, grade(X, Z) + 0.31, Z, 0.68, 0.72, 0.7, t)
    }
  }
  // Low, forked roots emerge from the buttresses, away from the clear trail.
  for (const { x, z, r, y } of trees) {
    if (r < 1.18) continue
    for (let j = 0; j < 4; j++) {
      const angle = j * 1.57 + x
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      const X = x + dx * r * 1.83,
        Z = z + dz * r * 1.83
      if (isPath(X, Z)) continue
      const foot = [X, grade(X, Z) + 0.13, Z]
      b.beam(0x554934, [x + dx * r * 0.77, y + 1.65, z + dz * r * 0.77], foot, r * 0.41, 'trunk')
      b.beam(
        0x685034,
        foot,
        [X + dx * 0.98, grade(X + dx, Z + dz) - 0.09, Z + dz * 0.98],
        r * 0.26,
        'trunk',
      )
    }
    if (r > 1.72) {
      const a = x * 2.59
      for (let j = 0; j < 3; j++) {
        const X = x + Math.sin(a) * r * 1.48 + j * 0.24,
          Z = z + Math.cos(a) * r * 1.5
        const length = 11 - rng() * 4
        b.beam(0x435133, [X, y + 14, Z], [X + 0.22, y + 14 - length, Z - 0.29], 0.061, 'wood')
        b.part('runner', 'leaf', j === 1 ? 0x91b147 : 0x658c36, X, y + 14, Z, 1, length, 1)
      }
    }
  }
  const blades = [],
    tones = []
  for (let j = 0; j < 24; j++) {
    const a = j * 2.4,
      l = rng() * 0.29 + 0.14,
      w = rng() * 0.012 + 0.012
    const x = (rng() - 0.5) * 0.68,
      z = (rng() - 0.5) * 0.68
    blades.push(
      x - w,
      0,
      z - w,
      x + w,
      0,
      z + w,
      x + Math.sin(a) * l * 0.61,
      l,
      z + Math.cos(a) * l * 0.61,
    )
    tones.push(0.18, 0.21, 0.05, 0.22, 0.27, 0.08, 0.83, 0.93, 0.5)
  }
  b.shapes.grass = geometry(blades, null, null, tones)
  for (let j = 0; j < 3900; j++) {
    const z = 84 + rng() * 191
    const x = j < 1600 ? trail(z) + (j % 2 ? 1 : -1) * (3.9 + rng() * 7) : 34 + rng() * 198
    if (radius(x, z) > 99 || radius(x, z) < 16 || Math.abs(z - stream(x)) < 4.21 || isPath(x, z))
      continue
    const s = 0.76 + rng() * 0.73
    b.part('grass', 'leaf', 0x97b757, x, grade(x, z) - 0.053, z, s, s, s, rng() * tau)
  }
  // Ground-height patches share two small tilted frond meshes.
  const leaves = [],
    tints = []
  for (let j = 0; j < 11; j++) {
    const a = j * 2.39,
      dx = Math.sin(a),
      dz = Math.cos(a),
      size = 0.43 + rng() * 0.45
    for (let k = 0; k < 8; k++) {
      const v = k / 8,
        l = v * size,
        y = Math.sin(v * 2.72) * 0.6 * size
      const w = (1 - v) * 0.16 + 0.025
      for (const s of [-1, 1]) {
        leaves.push(
          l * dx,
          y,
          l * dz,
          (l + 0.124) * dx,
          y + 0.07,
          (l + 0.124) * dz,
          (l + 0.094) * dx + s * w * dz,
          y + 0.021,
          (l + 0.094) * dz - s * w * dx,
        )
        for (const value of [0.21, 0.66, 0.97])
          tints.push(...color(0xb7d881, value + 0.3 * v).toArray())
      }
    }
  }
  b.shapes.fern = geometry(leaves, null, null, tints)
  for (let j = 0; j < 980; j++) {
    const x = 35 + rng() * 196,
      z = 83 + rng() * 196
    if (radius(x, z) > 100 || radius(x, z) < 18 || Math.abs(z - stream(x)) < 4.26 || isPath(x, z))
      continue
    const s = 0.46 + rng() * 1.17
    b.part('fern', 'leaf', 0x8db946, x, grade(x, z) - 0.012, z, s, s, s, rng() * tau)
  }
}
export function woodland(shared, kit) {
  const forest = new T.Group()
  const b = workshop(forest, shared, shared.sight)
  shared.scene.add(forest)
  forestFloor(b)
  river(b)
  fence(b)
  tower(b, kit)
  understory(b)
  outskirts(b)
  b.finish()
  const tiles = forest.children.filter((o) => o.isInstancedMesh && o.geometry === b.shapes.rock)
  const screened = forest.children.filter((o) => o.isInstancedMesh && o.boundingBox)
  const hidden = []
  function visibility(position, refreshShadows) {
    // Retain the far silhouette across the whole road. Fine ground cover
    // and twig batches have individual distance limits.
    b.refine(position)
    if (!refreshShadows)
      for (const tile of tiles) {
        tile.visible = position.y > 14 || tile.boundingSphere.distanceToPoint(position) < 105
      }
  }
  // Only screen the main eye after reflection work. Shadow refreshes
  // still see every caster. Restore LOD visibility for subsequent passes.
  visibility.screen = (eye) => {
    for (const o of screened) {
      if (o.visible && behindWall(eye, o.boundingBox)) {
        o.visible = false
        hidden.push(o)
      }
    }
  }
  visibility.restore = () => {
    for (const o of hidden) o.visible = true
    hidden.length = 0
  }
  return visibility
}
