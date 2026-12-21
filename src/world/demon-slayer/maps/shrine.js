import * as T from 'three'

export const shrine = { id: 'swordsmith', x: -38, y: 32, z: 148, yaw: Math.PI / 2 }
export const landing = { x: shrine.x + 4.5, z: shrine.z, yaw: shrine.yaw }
// Approach from the kiln cabin. The west end widens into a level sanctuary.
export function ridgePath(x, z) {
  const offset = Math.abs(z - shrine.z)
  const path = Math.max(offset - 1.9, shrine.x - x, x)
  const court = Math.max(offset - 5.65, shrine.x - 5 - x, x - shrine.x - 9)
  return Math.min(path, court)
}
export const cedars = Array.from({ length: 14 }, (_, i) => {
  const s = i % 2 ? 1 : -1
  const x = shrine.x + Math.floor(i / 2) * 4.83 + 1.14 * s
  return {
    x,
    z: shrine.z + s * ((x < shrine.x + 10 ? 6.5 : 3.95) + 0.55 * Math.sin(i * 3.7)),
    size: 1.01 + 0.27 * Math.cos(1.8 * i),
  }
})
const lights = [
  [3.48, 0.22],
  [2.84, 2.98],
  [2.29, 5.63],
]
export function shrineClearing(x, z, r = 0) {
  return (
    ridgePath(x, z) < r ||
    (z > 138 && z < 158 && cedars.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < (1.8 + r) ** 2))
  )
}
export function shrineObstacle(x, z, r = 0.27) {
  if (x > shrine.x + 9 && x < 0 && Math.abs(z - shrine.z) < 3) {
    const i = Math.round((x - shrine.x - 8.96) / 0.81)
    return (
      i >= 0 &&
      i < 35 &&
      i % 8 === 3 &&
      Math.hypot(
        x - shrine.x - 8.96 - i * 0.81,
        Math.abs(z - shrine.z) - 1.65 - 0.25 * Math.cos(i * 0.7),
      ) <
        0.17 + r
    )
  }
  if (Math.abs(z - shrine.z) > 6 + r || x < shrine.x - 2 - r || x > shrine.x + 7 + r) return false
  const u = Math.abs(z - shrine.z),
    v = x - shrine.x
  return (
    (Math.abs(v + 1.31) < 0.29 + r && Math.abs(u - 4.39) < 1.06 + r) ||
    lights.some(([a, b]) => (u - a) ** 2 + (v - b) ** 2 < (0.34 + r) ** 2)
  )
}
export function shrineSetting(scene) {
  const root = new T.Group()
  root.name = 'Swordsmith • Votive walk'
  root.position.set(shrine.x, shrine.y, shrine.z)
  root.rotation.y = shrine.yaw
  scene.add(root)
  const box = new T.BoxGeometry(),
    stone = new T.CylinderGeometry(0.49, 0.53, 1, 8),
    tile = new T.CylinderGeometry(0.24, 0.68, 1, 4, 1, false, Math.PI / 4),
    bead = new T.SphereGeometry(0.5, 10, 7),
    batches = new Map()
  const gold = 0xdca451,
    wood = 0x733328,
    ink = 0x302331,
    slate = 0x494655
  const paper = new T.MeshBasicMaterial({ color: 0xffcf87 })
  const solid = new T.MeshStandardMaterial({ roughness: 0.78 })
  solid.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 localStone;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlocalStone=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    s.fragmentShader =
      'varying vec3 localStone;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 float seam=sin(dot(localStone,vec3(17.,99.,7.))+2.*sin(21.*localStone.z));
 float grit=fract(sin(dot(floor(localStone*93.),vec3(33.,11.,67.)))*587.21);
 diffuseColor.rgb*=.95+.056*seam+.154*(grit-.5);
 `,
      )
  }
  const frame = new T.Object3D()
  function add(g, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const key = c === null ? paper : g
    if (!batches.has(key)) batches.set(key, [])
    frame.position.set(x, y, z)
    frame.rotation.set(rx, ry, rz)
    frame.scale.set(w, h, d)
    frame.updateMatrix()
    batches.get(key).push([frame.matrix.clone(), new T.Color(c ?? 0xffffff)])
  }
  // Wind-scoured slabs and snow pockets lead back to the charcoal hearth.
  for (let j = 0; j < 35; j++) {
    const v = 8.96 + j * 0.81
    const drift = 0.23 * Math.sin(j * 0.37)
    for (const side of [-1, 1]) {
      const width = 1.14 + 0.14 * Math.sin(j * 3.1 + side)
      add(
        box,
        j % 3 ? 0x888891 : 0x777784,
        drift + side * (width * 0.5 + 0.019),
        -0.056,
        v,
        width,
        0.144,
        0.757,
        0,
        0.019 * Math.cos(j + side),
      )
      const u = side * (1.65 + 0.25 * Math.cos(j * 0.7))
      add(stone, 0x626272, u, -0.064, v, 0.55, 0.22, 0.64, 0, j)
      add(bead, 0xe5edff, u, 0.036, v, 0.49, 0.114, 0.55)
      if (j % 8 === 3) {
        add(box, wood, u, 0.48, v, 0.135, 0.95, 0.135)
        add(box, ink, u, 0.86, v, 0.39, 0.081, 0.39)
        add(box, null, u, 1.04, v, 0.249, 0.32, 0.249)
        add(tile, ink, u, 1.25, v, 0.44, 0.15, 0.44)
        add(tile, 0xe2edff, u, 1.302, v, 0.39, 0.105, 0.39)
      }
    }
  }
  for (let j = 0; j < 18; j++) {
    const v = -1.73 + j * 0.594
    const cols = j % 2 ? 3 : 4
    for (let i = 0; i < cols; i++) {
      const w = 3.36 / cols
      add(
        box,
        [0x817b7d, 0x716c75, 0x938987, 0x847d83][(j * 7 + i * 3) % 4],
        (i - (cols - 1) / 2) * w,
        -0.047 + 0.002 * Math.sin(j + i),
        v,
        w - 0.013,
        0.127,
        0.578,
      )
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++)
      add(box, slate, side * 1.76, -0.028, -1.7 + i * 0.62, 0.147, 0.119, 0.607)
    for (const [u, v] of lights) {
      const x = u * side
      for (const [y, w, h] of [
        [0.083, 0.73, 0.19],
        [0.214, 0.56, 0.115],
        [0.555, 0.287, 0.59],
        [0.867, 0.48, 0.12],
        [0.963, 0.72, 0.096],
        [1.049, 0.56, 0.094],
      ]) {
        add(stone, y > 0.88 ? slate : 0x797374, x, y, v, w, h, w)
      }
      add(box, null, x, 1.32, v, 0.392, 0.486, 0.392)
      for (let i = -1; i <= 1; i++)
        for (const k of [-1, 1]) {
          add(box, ink, x + i * 0.21, 1.32, v + k * 0.21, 0.036, 0.515, 0.039)
          add(box, ink, x + k * 0.21, 1.32, v + i * 0.21, 0.039, 0.515, 0.036)
        }
      for (const y of [1.106, 1.53]) add(box, wood, x, y, v, 0.495, 0.046, 0.495)
      add(tile, ink, x, 1.607, v, 0.928, 0.135, 0.928)
      add(tile, slate, x, 1.696, v, 0.871, 0.191, 0.871)
      add(stone, gold, x, 1.817, v, 0.225, 0.064, 0.225)
      add(bead, slate, x, 1.932, v, 0.157, 0.214, 0.157)
    }
    const cx = side * 4.39,
      v = -1.31
    for (const s of [-1, 1]) {
      const x = cx + s * 0.904
      add(stone, slate, x, 0.158, v, 0.426, 0.318, 0.426)
      add(box, wood, x, 1.263, v, 0.149, 2.171, 0.149)
      for (const y of [0.36, 1.936, 2.122]) add(box, gold, x, y, v, 0.163, 0.041, 0.163)
      add(box, ink, cx, 2.391, v + s * 0.243, 2.523, 0.119, 0.615, s * 0.466)
      add(box, wood, cx, 2.259, v + s * 0.515, 2.593, 0.118, 0.081)
      for (let i = -10; i <= 10; i++)
        add(box, slate, cx + i * 0.121, 2.463, v + s * 0.247, 0.042, 0.036, 0.661, s * 0.466)
    }
    add(box, ink, cx, 2.561, v, 2.721, 0.122, 0.143)
    for (let row = 0; row < 3; row++) {
      const h = 0.994 + row * 0.42
      add(box, wood, cx, h, v, 1.85, 0.076, 0.105)
      for (let col = 0; col < 6; col++) {
        const x = cx + (col - 2.5) * 0.262,
          angle = Math.sin(col * 67 + side + row) * 0.122
        add(box, gold, x, h - 0.084, v + 0.069, 0.014, 0.176, 0.014, 0, 0, angle)
        add(
          box,
          (col + row) % 2 ? 0xf0b477 : 0xce844d,
          x,
          h - 0.224,
          v + 0.079,
          0.231,
          0.166,
          0.033,
          0,
          0,
          angle,
        )
        for (const s of [-1, 1])
          add(box, wood, x + s * 0.056, h - 0.124, v + 0.08, 0.142, 0.025, 0.052, 0, 0, -s * 0.38)
        add(box, 0x873439, x, h - 0.22, v + 0.098, 0.062, 0.062, 0.008, 0, 0, Math.PI / 4)
        for (const s of [-1, 1])
          add(
            box,
            ink,
            x + s * 0.071,
            h - 0.219,
            v + 0.098,
            0.009,
            0.088,
            0.007,
            0,
            0,
            angle + s * 0.17,
          )
      }
    }
  }
  for (const [key, items] of batches) {
    const glow = key === paper
    const mesh = new T.InstancedMesh(glow ? box : key, glow ? paper : solid, items.length)
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, c)
    })
    mesh.castShadow = mesh.receiveShadow = !glow
    root.add(mesh)
  }
  const light = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { brightness: { value: 1 } },
    vertexShader:
      'varying vec2 xy; void main(){xy=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 xy;uniform float brightness;void main(){float a=max(0.,1.-2.*length(xy));gl_FragColor=vec4(1.,.41,.095,a*a*brightness);}',
  })
  const pools = new T.InstancedMesh(new T.PlaneGeometry(3.95, 3.95).rotateX(-Math.PI / 2), light, 6)
  let i = 0
  for (const s of [-1, 1])
    for (const [u, v] of lights)
      pools.setMatrixAt(i++, new T.Matrix4().makeTranslation(s * u, 0.045, v))
  root.add(pools)
  return (t, n) => {
    paper.color.setRGB(1.12 + 0.043 * Math.sin(3 * t), 0.58 + 0.048 * Math.sin(t * 4), 0.227)
    light.uniforms.brightness.value = 0.19 + 0.61 * n + 0.025 * Math.sin(t * 4)
  }
}
