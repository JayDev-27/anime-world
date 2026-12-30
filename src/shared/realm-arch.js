import { softParticles } from '../render/materials.js'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { realms } from './realm-path.js'

// The aperture has its own horizon. Its perspective shifts as the viewer
// walks past, while the physical rings occlude both faces of the membrane.

const tau = 2 * Math.PI
const themes = {
  leaf: [0x653329, 0xc66836, 9],
  rain: [0x24315a, 0x93caff, 8],
  sand: [0x995c32, 0xf1b562, 12],
  water: [0x124054, 0x54bca8, 8],
  enies: [0xb2b1a7, 0x38867b, 6],
  swordsmith: [0x403049, 0x936194, 5],
  clover: [0xb9b09c, 0x4f9a4a, 4],
  bleach: [0x3a3f48, 0xe9d7a0, 5],
  solo: [0x171138, 0x80ddff, 6],
  chainsaw: [0x36232a, 0xff884a, 9],
  titan: [0x5b3925, 0xffc778, 8],
  ghoul: [0x420c30, 0xff5483, 5],
  alchemy: [0x7F3030, 0xF4C375, 5],
  tempest: [0x196B76, 0x91EADB, 6],
  frieren: [0x574787, 0xCEDEFA, 7],
  academy: [0x275895, 0xFFE77B, 8],
  dragon: [0x733317, 0xffcf54, 7],
  jjk: [0x251e39, 0x8dcdff, 8],
  castle: [0x6a3a24, 0xff8a2a, 6],
  ocean: [0x22364b, 0x5fbcca, 8],
}

export function arch(id) {
  const root = new T.Group()
  root.name = 'Ancient crossing / ' + id
  const [stone, accent, count] = themes[id]
  const gold = 0xebb260,
    deep = 0x242032
  const center = new T.Group()
  center.position.y = 2.25
  root.add(center)
  const parts = [],
    metal = [],
    luminous = []
  function add(set, geometry, color, x = 0, y = 0, z = 0, angle = 0) {
    const geo = geometry.index ? geometry.toNonIndexed() : geometry
    geo.deleteAttribute('uv')
    geo.rotateZ(angle).translate(x, y, z)
    const rgb = new T.Color(color)
    const colors = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    set.push(geo)
  }
  function bar(set, color, x, y, z, w, h, d, angle = 0) {
    add(set, new T.BoxGeometry(w, h, d), color, x, y, z, angle)
  }
  function ring(set, color, r, tube, z = 0) {
    add(set, new T.TorusGeometry(r, tube, 8, 112), color, 0, 0, z)
  }
  function gem(set, color, a, r, w, h, z = 0) {
    add(
      set,
      new T.OctahedronGeometry(1).scale(w, h, w * 0.8),
      color,
      -Math.sin(a) * r,
      Math.cos(a) * r,
      z,
      a,
    )
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36
    const segment = new T.TorusGeometry(2.6, 0.237, 8, 5, tau / 36 - 0.007)
    segment.rotateX(0).rotateZ(a + 0.0035)
    add(parts, segment, new T.Color(stone).multiplyScalar(0.83 + 0.19 * Math.sin(i * 47.3)))
    for (const face of [-1, 1]) {
      gem(metal, gold, a, 2.595, 0.064, 0.157, 0.241 * face)
      gem(parts, accent, a, 2.595, 0.033, 0.084, 0.277 * face)
    }
  }
  for (const r of [2.325, 2.87]) ring(parts, deep, r, 0.074)
  for (const r of [2.35, 2.83]) ring(metal, gold, r, 0.036)
  for (const face of [-1, 1]) {
    for (const r of [2.44, 2.76]) ring(metal, gold, r, 0.022, 0.202 * face)
    ring(luminous, 0xffffff, 2.3, 0.019, 0.12 * face)
  }
  for (const s of [-1, 1]) {
    for (const [h, w, d, c] of [
      [0.15, 1.17, 1.1, deep],
      [0.33, 1, 0.93, stone],
      [0.5, 1.07, 0.99, gold],
      [0.69, 0.86, 0.82, stone],
    ]) {
      bar(parts, c, s * 2.32, h - 2.25, 0, w, 0.19, d)
    }
    bar(parts, stone, s * 2.32, -0.98, 0, 0.59, 1.14, 0.63)
    for (const face of [-1, 1]) {
      bar(metal, gold, s * 2.32, -1.12, 0.32 * face, 0.065, 0.83, 0.025)
      gem(luminous, 0xffffff, s * 1.13, 2.56, 0.095, 0.19, 0.36 * face)
    }
    if (id === 'leaf' || id === 'swordsmith') {
      bar(parts, stone, s * 2.92, 0.02, 0, 0.25, 4.85, 0.29)
      for (const h of [-1.86, -0.02, 1.94]) bar(metal, gold, s * 2.92, h, 0, 0.37, 0.12, 0.43)
      for (let i = 0; i < 4; i++)
        bar(
          parts,
          i === 1 ? accent : deep,
          s * 1.72,
          2.38 + i * 0.096,
          0,
          3.51 + i * 0.18,
          0.11,
          0.58 + i * 0.09,
          s * 0.065,
        )
      for (let i = 0; i < 5; i++) {
        const x = s * (3.15 + 0.115 * i),
          length = 0.44 + 0.49 * Math.sin(i * 0.71) ** 2
        bar(metal, gold, x, 2.37 - length / 2, 0, 0.017, length, 0.017)
        for (let j = 0; j < 4; j++)
          add(
            parts,
            new T.OctahedronGeometry(0.074).scale(0.86, 1.4, 0.86),
            j % 2 ? gold : accent,
            x,
            2.35 - length - j * 0.103,
            0,
          )
      }
    } else if (id === 'enies') {
      add(parts, new T.CylinderGeometry(0.19, 0.34, 4.85, 12), stone, s * 2.98, 0.13, 0)
      add(metal, new T.ConeGeometry(0.32, 1, 8), gold, s * 2.98, 3, 0)
      for (let j = 0; j < 6; j++)
        bar(
          parts,
          j % 2 ? gold : stone,
          s * 2.98,
          2.5 - j * 0.08,
          0,
          0.63 - j * 0.047,
          0.084,
          0.63 - j * 0.047,
        )
    }
  }
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count
    if (id === 'ocean' || id === 'water') {
      bar(parts, stone, -Math.sin(a) * 3, Math.cos(a) * 3, 0, 0.15, 0.67, 0.16, a)
      gem(metal, gold, a, 3.29, 0.145, 0.19)
    } else if (id === 'sand') {
      gem(parts, stone, a, 3.02, 0.19, i % 2 ? 0.34 : 0.65)
      gem(metal, gold, a, 3, 0.105, i % 2 ? 0.39 : 0.69, 0.1)
    }
    gem(metal, gold, a, 2.62, 0.16, 0.36, 0.26)
    gem(luminous, 0xffffff, a, 2.62, 0.087, 0.225, 0.36)
  }
  const masonry = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.88 })
  nodes.veinedStone(masonry)
  function bake(parent, list, material) {
    const mesh = new T.Mesh(mergeGeometries(list), material)
    for (const g of list) g.dispose()
    parent.add(mesh)
    return mesh
  }
  bake(center, parts, masonry).receiveShadow = true
  bake(
    center,
    metal,
    new T.MeshStandardNodeMaterial({
      vertexColors: true,
      metalness: 0.42,
      roughness: 0.31,
      emissive: 0x52260a,
    }),
  )
  const rim = new T.Color(realms[id][2])
  bake(center, luminous, new T.MeshBasicNodeMaterial({ color: rim.clone().multiplyScalar(2.2) }))
  const dial = []
  for (let i = 0; i < 120; i++) {
    const a = (i * tau) / 120
    gem(
      dial,
      i % 12 === 0 ? 0xffffff : gold,
      a,
      2.12,
      i % 12 === 0 ? 0.082 : 0.012,
      i % 12 === 0 ? 0.175 : i % 3 === 0 ? 0.059 : 0.029,
    )
  }
  for (const r of [2.035, 2.21]) ring(dial, gold, r, 0.008)
  const wheel = bake(
    center,
    dial,
    new T.MeshBasicNodeMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  const uniforms = {
    time: { value: 0 },
    rim: { value: rim },
    tint: { value: new T.Color() },
    ink: { value: new T.Color() },
    sea: { value: 0 },
    parallax: { value: new T.Vector2() },
  }
  const membrane = new T.Mesh(
    new T.CircleGeometry(2.34, 112),
    nodes.portalVeil({ uniforms, side: T.DoubleSide }),
  )
  // Draw the opaque portal before the street behind it. Keep the dial on the
  // viewer's side even when the scene is drawn from a reflection camera.
  membrane.renderOrder = -1
  const offset = new T.Vector3()
  membrane.onBeforeRender = (_, scene, camera) => {
    center.worldToLocal(offset.setFromMatrixPosition(camera.matrixWorld))
    wheel.position.z = offset.z < 0 ? -0.06 : 0.06
    wheel.updateMatrixWorld()
    uniforms.parallax.value.set(offset.x, offset.y).multiplyScalar(1 / Math.max(2, offset.length()))
  }
  center.add(membrane)
  const sparks = new T.BufferGeometry()
  const positions = new Float32Array(196 * 3)
  sparks.setAttribute('position', new T.BufferAttribute(positions, 3))
  const swarm = softParticles(sparks, {
    color: rim,
    size: 0.034,
    transparent: true,
    opacity: 0.96,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  nodes.sparkFalloff(swarm.material)
  swarm.frustumCulled = false
  swarm.renderOrder = 2
  center.add(swarm)
  return {
    root,
    select(key) {
      uniforms.tint.value.set(realms[key][2])
      uniforms.ink.value.set(realms[key][3])
      uniforms.sea.value = Number(['water', 'ocean', 'enies'].includes(key))
    },
    tick(t, range, reduced) {
      const phase = reduced ? 0 : t
      if (id === 'ocean') {
        const open = reduced ? 1 : T.MathUtils.smoothstep(t, 0.28, 2.1)
        center.scale.setScalar(0.02 + 0.98 * open)
        center.rotation.z = -1.2 * (1 - open) ** 2
      }
      uniforms.time.value = phase
      wheel.rotation.z = phase * 0.077
      swarm.visible = range < 44 ** 2
      if (!swarm.visible) return
      for (let i = 0; i < positions.length / 3; i++) {
        const age = (i * 0.618 + phase * (0.12 + 0.03 * Math.sin(i))) % 1
        const a = i * 2.399 + age * 1.7
        const r = 2.24 + 0.93 * age * Math.sin(i)
        sparks.attributes.position.setXYZ(
          i,
          r * Math.cos(a),
          r * Math.sin(a) + age * 0.39,
          Math.sin(i * 23) * age * 1.6,
        )
      }
      sparks.attributes.position.needsUpdate = true
    },
  }
}
