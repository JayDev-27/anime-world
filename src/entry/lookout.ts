import * as T from 'three/webgpu'
import { untilAborted } from '../shared/realm-life.js'
import type { travelerAvatar } from '../shared/traveler.js'
import { ivySprig } from './headland.ts'
import { random } from '../shared/math.js'
import { noise } from '../shared/surface.js'

type Pose = ReturnType<typeof travelerAvatar>

// The stage uses the same sitting animation as the valleys and inns. No
// private copy of the player's meshes, wardrobe or skeleton is maintained.
export function lookout(scene: T.Scene, signal: AbortSignal) {
  const group = new T.Group()
  group.visible = false
  group.scale.setScalar(1.14)
  scene.add(group)
  const previews = new Map<string, Pose>()
  const seat = new T.DodecahedronGeometry(1, 4)
  const p = seat.getAttribute('position')
  const shades = new Float32Array(3 * p.count)
  const rock = new T.Color(0x686d7a),
    gold = new T.Color(0xc4d957),
    moss = new T.Color(0x55893a)
  const c = new T.Color()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const d = noise(x * 8 + z * 2, y * 6)
    const r = 1 + 0.09 * noise(z * 6 + x, y * 3) - 0.115 * Math.sin(y * 8 + x * 0.9)
    p.setXYZ(
      i,
      0.19 + x * (0.55 + 0.053 * d) * r,
      Math.min(0.485, 0.02 + y * (0.69 + 0.07 * d)),
      0.07 + z * (0.51 + 0.06 * d) * r,
    )
    const top = T.MathUtils.smoothstep(y + d * 0.62, 0.42, 0.76)
    c.copy(rock)
      .lerp(moss, top)
      .lerp(gold, top * d)
      .multiplyScalar(0.58 + 0.68 * d)
      .toArray(shades, 3 * i)
  }
  seat.setAttribute('color', new T.BufferAttribute(shades, 3))
  seat.computeVertexNormals()
  const slab = new T.Mesh(seat, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93 }))
  slab.castShadow = slab.receiveShadow = true
  group.add(slab)
  const growth = new T.InstancedMesh(
    ivySprig(),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    132,
  )
  const sprig = new T.Object3D()
  const randomLeaf = random(113)
  for (let i = 0; i < growth.count; i++) {
    const angle = randomLeaf() * 3.65 - 1.15
    const len = 0.065 + randomLeaf() ** 2 * 0.14
    const radius = 0.45 + randomLeaf() * 0.085
    sprig.position.set(
      0.19 + radius * Math.cos(angle),
      0.41 - randomLeaf() * 0.15,
      0.07 + radius * Math.sin(angle),
    )
    sprig.rotation.set(-0.16 + randomLeaf() * 0.5, angle * 2, 0.38 * (randomLeaf() - 0.5))
    sprig.scale.set(0.073, len, 0.067)
    sprig.updateMatrix()
    growth.setMatrixAt(i, sprig.matrix)
    growth.setColorAt(i, c.copy(moss).lerp(gold, randomLeaf()))
  }
  growth.receiveShadow = true
  group.add(growth)
  // The waterfall returns cool light below the jaw. A warmer edge from the
  // open sky separates the dark hood from the trees in the middle distance.
  const fill = new T.PointLight(0xb8d6ff, 6, 2.65)
  fill.position.set(-0.38, 1.39, 1.48)
  const rim = new T.PointLight(0xffe9c1, 10, 2.36)
  rim.position.set(0.77, 1.85, -0.62)
  group.add(fill, rim)
  const pose = { x: 0, y: 0, z: 0, yaw: -2.48, gait: 0, air: 0, run: 0, sitting: 1, look: -0.15 }
  let active: Pose | undefined
  let wide = false
  function position(aspect: number, bank: (x: number, z: number) => number) {
    wide = aspect >= 1.12
    const x = Math.min(4.06, 1.58 * aspect),
      z = 1.76
    group.position.set(x, Math.max(1.65, bank(x, z) + 0.04), z)
    group.visible = wide && !!active
  }
  function show(slot: string, create: typeof travelerAvatar, time: number) {
    active?.(group, null, time)
    if (!previews.has(slot)) {
      // The existing factory reports its current costume on <body>. A preview
      // must not alter the live world's diagnostic or selected save slot.
      const body = document.body.dataset
      const original = body.travelerModel
      try {
        const preview: Pose = untilAborted(signal, () => create(slot))
        preview(group, pose, time)
        previews.set(slot, preview)
        group.traverse((o) => {
          if (o instanceof T.SkinnedMesh) o.castShadow = true
        })
      } finally {
        if (original === undefined) delete body.travelerModel
        else body.travelerModel = original
      }
    }
    active = previews.get(slot)
    group.visible = wide
    animate(time)
  }
  function animate(time: number) {
    if (group.visible) active?.(group, pose, time)
  }
  function dispose() {
    // Do not dispose the wardrobe's borrowed GLTF geometry in the scene
    // traversal. Its registered callback handles the preview resources.
    group.removeFromParent()
    for (const show of previews.values()) {
      const shade = show.subjects[1]
      if (shade instanceof T.Mesh) {
        shade.geometry.dispose()
        shade.material.dispose()
      }
    }
    growth.dispose()
    growth.geometry.dispose()
    growth.material.dispose()
    slab.geometry.dispose()
    slab.material.dispose()
    previews.clear()
    active = undefined
  }
  return { show, animate, position, dispose }
}
