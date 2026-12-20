import * as T from 'three'
import { random } from '../../../shared/math.js'

// Clip a cell against every perpendicular bisector, including the extra
// seeds close to the blow. Adjacent cells share their exact fracture line.
export function plaster(seed = 301) {
  const rng = random(seed)
  const sites = Array.from({ length: 150 }, (_, i) => {
    if (i < 80) return [rng() * 3.88 - 1.94, 0.12 + rng() * 3.69]
    const a = rng() * Math.PI * 2,
      r = rng() * 1.19
    return [Math.cos(a) * r, 2.27 + Math.sin(a) * r]
  })
  return sites.map(([x, y]) => {
    let polygon = [
      [-1.94, 0.12],
      [1.94, 0.12],
      [1.94, 3.81],
      [-1.94, 3.81],
    ]
    for (const [u, v] of sites) {
      const nx = u - x,
        ny = v - y
      const distance = ([a, b]) => (a - (x + u) * 0.5) * nx + (b - (y + v) * 0.5) * ny
      const clipped = []
      for (let i = 0; i < polygon.length; i++) {
        const a = polygon[i],
          b = polygon[(i + 1) % polygon.length]
        const d = distance(a),
          e = distance(b)
        if (d <= 0) clipped.push(a)
        if (d > 0 !== e > 0) {
          const t = d / (d - e)
          clipped.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
        }
      }
      polygon = clipped
    }
    return { x, y, polygon }
  })
}

export function fracture(root, box) {
  const wall = new T.Group()
  wall.position.set(3.55, 0, 12.25)
  wall.name = 'market-breakaway'
  root.add(wall)
  const rng = random(83)
  // The lath, tile coping and timber posts remain above the rubble.
  const beam = (color, x, y, z, w, h, d) => box(color, x, y, z, w, h, d, wall)
  for (const s of [-1, 1]) {
    beam(0x3b201c, 0, 2, 1.98 * s, 0.365, 4, 0.27)
    beam(0x261c20, -0.05, 0.29, 1.98 * s, 0.43, 0.54, 0.33)
    for (const y of [0.54, 3.38, 3.66]) beam(0x915535, -0.055, y, 1.98 * s, 0.38, 0.073, 0.306)
    for (let i = 0; i < 12; i++) {
      const length = 0.25 + rng() * 0.61
      const strip = beam(
        i % 2 ? 0x674430 : 0x825037,
        0.15,
        1.04 + i * 0.214,
        s * (1.94 - length / 2),
        0.059,
        0.105,
        length,
      )
      strip.rotation.x = (rng() - 0.5) * 0.24
    }
  }
  for (const y of [0.23, 0.54, 3.69, 3.86]) beam(0x472523, -0.067, y, 0, 0.31, 0.154, 4.04)
  beam(0x4b2d26, 0, 4, 0, 0.81, 0.155, 4.56)
  for (let i = -11; i <= 11; i++) {
    const tile = beam(i % 3 ? 0x89392b : 0xb55734, -0.08, 4.12, i * 0.193, 0.98, 0.124, 0.178)
    tile.rotation.z = 0.19
  }
  const positions = [],
    colors = [],
    origins = [],
    velocities = [],
    spin = [],
    normals = []
  const tone = new T.Color()
  function piece(points, center, velocity, omega, delay) {
    const e = new T.Vector3(),
      n = new T.Vector3()
    for (const [a, b, c, paint, fade] of points) {
      n.subVectors(b, a).cross(e.subVectors(c, a)).normalize()
      tone.setHex(paint).multiplyScalar(fade)
      for (const v of [a, b, c]) {
        positions.push(v.x, v.y, v.z)
        colors.push(tone.r, tone.g, tone.b)
        normals.push(n.x, n.y, n.z)
        origins.push(...center)
        velocities.push(...velocity)
        spin.push(omega, delay)
      }
    }
  }
  for (const { x, y, polygon } of plaster()) {
    const r = Math.hypot(x, y - 2.27)
    const moving = r < 1.19 + rng() * 0.31
    const age = moving ? r * 0.057 : 100
    const tris = []
    const point = ([u, v], depth, scale = 1) =>
      new T.Vector3(depth, y + (v - y) * scale, x + (u - x) * scale)
    const front = point([x, y], -0.143)
    const back = point([x, y], 0.115)
    const shade = 0.76 + 0.21 * rng()
    for (let i = 0; i < polygon.length; i++) {
      const p = polygon[i],
        q = polygon[(i + 1) % polygon.length]
      const a = point(p, -0.14, 0.983),
        b = point(q, -0.14, 0.983),
        c = point(p, -0.12),
        d = point(q, -0.12),
        f = point(p, 0.115),
        g = point(q, 0.115)
      tris.push(
        [front, a, b, 0xd59864, shade],
        [back, g, f, 0x82503f, 0.83],
        [a, c, b, 0x996049, 0.87],
        [b, c, d, 0xa46445, 0.93],
        [c, f, d, 0x704637, 0.8],
        [d, f, g, 0x553635, 0.89],
      )
    }
    const force = 1.2 + 2.13 * Math.max(0, 1 - r)
    piece(
      tris,
      [0, y, x],
      [force * (rng() - 0.35), rng() * 2.1 + (y - 2.27), x * 1.96 + 1.2 * (rng() - 0.5)],
      (rng() - 0.5) * 15,
      age,
    )
  }
  // Splinters and fine stone fragments use the same draw and clock.
  for (let i = 0; i < 228; i++) {
    const timber = i % 4 === 0
    const r = 0.013 + rng() * 0.061
    const center = [0.02, 2.27 + (rng() - 0.5) * 0.58, (rng() - 0.5) * 0.34]
    const v = (x, y, z) => new T.Vector3(center[0] + x * r, center[1] + y * r, center[2] + z * r)
    const a = v(1, 0, 0),
      b = v(0, 1, 0.4),
      c = v(-1, -0.47, 0),
      d = v(0.25, -0.2, timber ? 6 : 1)
    const tint = timber ? 0x7b462d : 0xecaf77
    piece(
      [
        [a, b, c, tint, 0.84],
        [a, d, b, tint, 0.66],
        [b, d, c, tint, 1],
        [a, c, d, tint, 0.78],
      ],
      center,
      [-4.8 * rng(), rng() * 6 - 1.7, (rng() - 0.5) * 9],
      rng() * 25,
      0.115 * rng(),
    )
  }
  const g = new T.BufferGeometry()
  for (const [k, values] of Object.entries({
    position: positions,
    color: colors,
    normal: normals,
    origin: origins,
    velocity: velocities,
    spin,
  }))
    g.setAttribute(k, new T.Float32BufferAttribute(values, k === 'spin' ? 2 : 3))
  const elapsed = { value: 0 }
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  mat.onBeforeCompile = (s) => {
    s.uniforms.elapsed = elapsed
    s.vertexShader =
      'varying vec2 stoneUV;attribute vec3 origin,velocity;attribute vec2 spin;uniform float elapsed;\n' +
      s.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `
   float age=max(0.,elapsed-spin.y);
   float speed=sqrt(velocity.y*velocity.y+19.62*max(.0,origin.y-.115));
   float land=(velocity.y+speed)/9.81;
   float fall=min(land,age);
   float bounce=clamp(age-land,0.,speed*.043);
   float life=fall+bounce*.48;
   float angle=spin.x*life;
   vec3 axis=normalize(vec3(.7,spin.x*.24,.64));
   float cs=cos(angle),sn=sin(angle);
   mat3 skew=mat3(0.,axis.z,-axis.y,-axis.z,0.,axis.x,axis.y,-axis.x,0.);
   mat3 rot=mat3(1.)+sn*skew+(1.-cs)*skew*skew;
   vec3 objectNormal=rot*normal;
  `,
        )
        .replace(
          '#include <begin_vertex>',
          `
   stoneUV=position.yz;
   vec3 transformed=origin+rot*(position-origin);
   transformed.xz+=velocity.xz*life;
   transformed.y+=(velocity.y-4.905*fall)*fall+(.211*speed-4.905*bounce)*bounce;
  `,
        )
    s.fragmentShader =
      'varying vec2 stoneUV;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    float fleck=fract(sin(dot(floor(stoneUV*184.),vec2(13.21,43.81)))*3549.);
    diffuseColor.rgb*=.88+.18*fleck;
  `,
      )
  }
  const fragments = new T.Mesh(g, mat)
  fragments.frustumCulled = false
  wall.add(fragments)
  return (dt) => {
    elapsed.value = Math.max(0, dt)
  }
}
