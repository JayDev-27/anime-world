import * as T from 'three'

// Taper the ends of each blade and fold the outer arc for a hard rim light.
function crescent() {
  const points = [],
    faces = []
  for (let i = 0; i <= 36; i++) {
    const t = i / 36,
      a = (t - 0.5) * 3.94,
      width = Math.sin(Math.PI * t) ** 1.7
    for (const [r, y] of [
      [1, 0],
      [1 - 0.12 * width, 0.12 * width],
      [1 - 0.39 * width, 0],
    ])
      points.push(r * Math.sin(a), y, -r * Math.cos(a))
    if (i)
      for (let j = 0; j < 2; j++) {
        const k = 3 * i + j
        faces.push(k - 3, k, k + 1, k - 3, k + 1, k - 2)
      }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}
export function techniques(root, comet, mesh) {
  const blade = crescent()
  const blades = Array.from({ length: 3 }, (_, i) => {
    const cut = mesh(blade, i === 1 ? 0xeaffff : 0x1de7c1, comet)
    cut.material.blending = T.NormalBlending
    return cut
  })
  const wheel = mesh(new T.TorusGeometry(0.84, 0.074, 7, 64), 0xff5613, comet)
  const corona = new T.InstancedMesh(
    new T.ConeGeometry(0.094, 0.44, 4),
    new T.MeshBasicMaterial({ color: 0xff8a21 }),
    22,
  )
  comet.add(corona)
  const black = mesh(new T.SphereGeometry(0.49, 32, 18), 0x200d36, comet)
  black.material.blending = T.NormalBlending
  black.material.depthWrite = true
  black.material.transparent = false
  const prisms = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshPhongMaterial({
      color: 0x886aff,
      emissive: 0x311078,
      shininess: 90,
      flatShading: true,
    }),
    14,
  )
  root.add(prisms)
  const pieces = new T.InstancedMesh(
    new T.DodecahedronGeometry(),
    new T.MeshLambertMaterial({ color: 0xba6b3d, flatShading: true }),
    27,
  )
  root.add(pieces)
  for (const o of [prisms, pieces, corona]) o.frustumCulled = false
  const pose = new T.Object3D()
  function place(batch, i, x, y, z, w, h, d, a, b, c) {
    pose.position.set(x, y, z)
    pose.rotation.set(a, b, c)
    pose.scale.set(w, h, d)
    pose.updateMatrix()
    batch.setMatrixAt(i, pose.matrix)
  }
  return (shot, burst, time, windup, target) => {
    const id = shot?.index
    black.visible = id === 3
    for (const [i, cut] of blades.entries()) {
      cut.visible = id === 0
      cut.rotation.set(0, time * 7 + i * 2.094, i * 0.42 - 0.42)
      cut.scale.setScalar(1.9)
    }
    wheel.visible = corona.visible = id === 1 || id === 3
    if (wheel.visible) {
      const r = id === 3 ? 0.54 : 0.85
      wheel.scale.setScalar(r / 0.84)
      for (let i = 0; i < 22; i++) {
        const theta = (i * Math.PI) / 11
        place(
          corona,
          i,
          r * Math.sin(theta),
          r * Math.cos(theta),
          0,
          1,
          0.71 + 0.31 * Math.sin(i * 17 + time * 16),
          1,
          0,
          0,
          -theta + 0.61,
        )
      }
      corona.instanceMatrix.needsUpdate = true
    }
    const impact = burst?.art === 2 ? burst : null
    prisms.visible = !!impact || (id === 2 && shot.age > windup)
    if (prisms.visible) {
      const t = impact?.age ?? shot.age - windup - 0.32
      for (let i = 0; i < 14; i++) {
        const s = i / 14,
          a = t + 0.32 - s * 0.32
        const h =
          Math.max(
            0.001,
            Math.sin(Math.PI * T.MathUtils.clamp(a / 0.6, 0, 1)),
          ) *
          (1.35 + s * 1.2)
        place(
          prisms,
          i,
          (impact?.origin ?? shot.origin) * (1 - s) +
            (impact?.x ?? target) * s +
            Math.sin(i * 8) * 0.64,
          0.08,
          361 - s * 9,
          0.25,
          h,
          0.33,
          -0.44,
          i,
          0.2 * Math.sin(i * 3),
        )
      }
      prisms.instanceMatrix.needsUpdate = true
    }
    pieces.visible = !!burst
    if (burst) {
      for (let i = 0; i < pieces.count; i++) {
        const t = burst.age,
          a = i * 2.4
        const size = (0.09 + 0.035 * (i % 4)) * (1 - t / 0.62)
        const r = (0.5 + t * (2 + (i % 8))) * (burst.art === 3 ? 1.5 : 0.7)
        place(
          pieces,
          i,
          burst.x + Math.sin(a) * r,
          Math.max(0.01, t * (4 + (i % 8)) - 16 * t * t),
          burst.z + Math.cos(a) * r,
          size,
          size * 0.8,
          size * 1.4,
          t * i,
          a,
          t * 8,
        )
      }
      pieces.instanceMatrix.needsUpdate = true
    }
  }
}
