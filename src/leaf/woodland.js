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
import { fbm, noise, groundFinish } from './surfaces.js'
import { random } from './route.js'

// Cross sections measured in local metres. The root flare and bark furrows
// stay in the shared vertex buffer even when a grove has hundreds of trees.
function trunk() {
  const p = [],
    uv = [],
    c = [],
    indices = [],
    n = 17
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
function floor(b) {
  const earthen = b.mat.earth.clone()
  earthen.onBeforeCompile = groundFinish()
  earthen.vertexColors = true
  earthen.bumpMap = earthen.map
  earthen.bumpScale = 0.093
  const p = [],
    uv = [],
    tint = [],
    indices = []
  const n = 212
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const x = 27 + i,
        z = 79 + j,
        k = p.length / 3,
        d = Math.abs(z - stream(x))
      const v = fbm(x * 0.17, z * 0.16)
      const path = isPath(x, z) || radius(x, z) < 19
      const y =
        grade(x, z) - 0.017 - 1.13 * Math.min(1, Math.max(0, 4 - d)) + (v - 0.49) * (path ? 0.08 : 0.21)
      p.push(x, y, z)
      uv.push(x / 5, z / 5)
      const green = color(0x668444, 0.37 + 0.81 * v)
      const ochre = color(0xaa8756, 0.54 + 0.56 * v)
      // Vary the edge of each footpath and leave a bare band above the water.
      const mix = d < 5 ? 0.91 : path ? 0.72 + 0.27 * v : Math.max(0, (v - 0.5) * 1.52)
      const dappling = 0.7 + 0.42 * noise(x * 0.53, z * 0.5)
      tint.push(...green.lerp(ochre, mix).multiplyScalar(dappling).toArray())
      if (i && j) indices.push(k - n - 2, k - 1, k, k - n - 2, k, k - n - 1)
    }
  b.mesh(geometry(p, indices, uv, tint), earthen, false)
}
function river(b) {
  const p = [],
    uv = [],
    indices = []
  for (let i = 0; i <= 184; i++) {
    const x = 41 + i,
      z = stream(x)
    p.push(x, -0.025, z - 4.13, x, -0.025, z + 4.13)
    uv.push(x, 0, x, 1)
    const k = i * 2
    if (i) indices.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
  const mat = new T.ShaderMaterial({
    uniforms: { time: b.mat.breeze, grain: { value: b.mat.earth.map } },
    vertexShader: `varying vec2 coord;varying vec3 sight;
      void main(){coord=uv;sight=cameraPosition-position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 coord;varying vec3 sight;uniform float time;uniform sampler2D grain;
    void main(){
      vec2 uv=vec2(coord.x*.083,coord.y);
      float n=texture2D(grain,uv+vec2(time*.039,0.)).r;
      float m=texture2D(grain,uv*1.24+vec2(time*.026,time*.006)).r;
      float bank=smoothstep(.24,.51,abs(uv.y-.5)+.1*(n-.5));
      float chop=texture2D(grain,vec2(uv.x*1.09+time*.027,uv.y*5.26+n*.12)).g;
      vec3 N=normalize(vec3((n-.47)*.15,1.,(chop-.46)*.25));
      vec3 R=reflect(-normalize(sight),N);
      float fresnel=.06+.79*pow(1.-clamp(dot(N,normalize(sight)),0.,1.),4.);
      vec2 offset=R.xz/max(.16,R.y);
      float grove=texture2D(grain,offset*vec2(.082,.061)+uv*.37).r;
      vec3 sky=mix(vec3(.033,.08,.044),vec3(.46,.63,.72),smoothstep(.39,.77,grove+.12*m));
      vec3 bed=mix(vec3(.007,.062,.061),vec3(.114,.112,.045),bank);
      vec3 c=mix(bed*(.52+.86*m),sky,fresnel);
      c+=vec3(.34,.41,.39)*smoothstep(1.46,1.82,chop+n);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
  b.mesh(geometry(p, indices, uv), mat, false)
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
      'varying vec2 grid;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec2 q=vec2(grid.x+grid.y,grid.x-grid.y);
      vec2 a=abs(fract(q)-.5)/max(fwidth(q),vec2(.001));
      float thickness=min(a.x,a.y);
      if(thickness>min(1.2,.035/max(fwidth(q.x),.002)))discard;
    `,
      )
    s.vertexShader =
      'varying vec2 grid;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        'grid=uv*vec2(1960.,19.);\n#include <begin_vertex>',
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
        post(side * 1.36, 2.8, 2.46, 6.5, 0.21, 0x3b4e4c)
        for (const v of [1.15, 4.73]) post(side * 1.36, v, 2.55, 0.23, 0.32, 0x293337)
      }
      post(0, 6.21, 6.02, 0.43, 0.64, 0x7e3324)
    }
    for (let j = 1; j < 5; j++) {
      if ((i === 0 && j === 1) || (i === gates - 1 && j === 4)) continue
      const theta = a + (j * strip) / 5
      b.box(0x444745, x + r * Math.sin(theta), 3.58, z - r * Math.cos(theta), 0.133, 7.4, 0.133, 'metal')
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
    const roof = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.67, side: T.DoubleSide })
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
function understory(b) {
  const rng = random(378)
  b.shapes.oldTrunk = trunk()
  b.mat.bark = new T.MeshLambertMaterial({ map: b.mat.wood.map, vertexColors: true })
  for (const { x, z, r, h, y } of trees) {
    const offset = rng() * tau
    b.part('oldTrunk', 'bark', 0xa48a6c, x, y, z, r, h, r, offset)
    for (let j = 0; j < 4; j++) {
      const t = offset + j * 2.4
      const X = x + Math.sin(t) * r * 2,
        Z = z + Math.cos(t) * r * 2
      b.beam(0x6f6146, [x, y + h * 0.44, z], [X, y + h * 0.71, Z], r * 0.41, 'wood')
      b.part(
        'canopy',
        'leaf',
        b.pick([0x527936, 0x2d654c, 0x749946, 0x366333]),
        X,
        y + h * (0.78 + rng() * 0.18),
        Z,
        r * 3.28 + 1.7,
        4.7,
        r * 3.32 + 1.7,
        t,
      )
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
      b.beam(0x554934, [x + dx * r * 0.77, y + 1.65, z + dz * r * 0.77], foot, r * 0.41, 'wood')
      b.beam(
        0x685034,
        foot,
        [X + dx * 0.98, grade(X + dx, Z + dz) - 0.09, Z + dz * 0.98],
        r * 0.26,
        'wood',
      )
    }
    if (r > 1.72) {
      const a = x * 2.59
      for (let j = 0; j < 3; j++) {
        const X = x + Math.sin(a) * r * 1.48 + j * 0.24,
          Z = z + Math.cos(a) * r * 1.5
        b.beam(0x435133, [X, y + 14, Z], [X + 0.22, y + 3 + rng() * 4, Z - 0.29], 0.061, 'wood')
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
        for (const value of [0.21, 0.66, 0.97]) tints.push(...color(0xb7d881, value + 0.3 * v).toArray())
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
  const b = workshop(forest, shared)
  shared.scene.add(forest)
  floor(b)
  river(b)
  fence(b)
  tower(b, kit)
  understory(b)
  b.finish()
  return (position, refreshShadows) => {
    // Frustum culling handles individual groves. Skip their traversal when
    // the entire forest is behind the village wall from street level.
    forest.visible = refreshShadows || position.y > 9 || position.z > 25 || position.x > 72
    if (forest.visible) b.refine(position)
  }
}
