import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Matrix4, PerspectiveCamera } from 'three/webgpu'
import { cut } from '../src/world/black-clover/maps/trees.js'
import { landscape } from '../src/world/jujutsu-kaisen/maps/landscape.js'
import { woods } from '../src/world/jujutsu-kaisen/maps/plan.js'
import { districtVisibility } from '../src/world/jujutsu-kaisen/maps/visibility.js'

test('Cedar Hollow oak crowns use masked leaves at every range and retain their planted locations', () => {
  const district = new Group(), land = new Group()
  district.add(land)
  landscape(land, { value: 0 })
  const near = land.children.filter((o) => o.name === 'Autumn oak sprays')
  const far = land.children.filter((o) => o.name === 'Autumn oak clusters')
  const roots = woods.filter((_, i) => i % 4 === 0)
  const m = new Matrix4()
  for (const [groves, kind] of [[near, cut.broad], [far, cut.clump]]) {
    assert.equal(new Set(groves.map((mesh) => mesh.geometry)).size, 1)
    const geometry = groves[0].geometry
    const channel = geometry.attributes.leaf
    const channels = new Set()
    for (let i = 0; i < channel.count; i++) channels.add(channel.getZ(i))
    assert.deepEqual(channels, new Set([cut.bark, kind]))

    for (const mesh of groves) {
      assert.ok(mesh.material.maskNode && mesh.material.maskShadowNode)
      mesh.layers.enable(1)
      assert.ok(mesh.castShadow)
    }
  }
  function checkPositions() {
    const planted = new Set()
    for (const mesh of [...near, ...far]) {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, m)
        const index = roots.findIndex(([x, z]) =>
          Math.hypot(x - m.elements[12], z - m.elements[14]) < 0.0001)
        assert.ok(index >= 0 && !planted.has(index))
        planted.add(index)
      }
    }
    assert.equal(planted.size, roots.length)
  }
  assert.ok(near[0].geometry.index.count > far[0].geometry.index.count)
  const show = districtVisibility(district, land)
  const camera = new PerspectiveCamera(65, 1.6, 0.1, 150)
  const [x, z, scale] = roots[0]
  function view(distance, layer, detailed) {
    camera.position.set(x, scale * 6, z + distance)
    camera.lookAt(x, scale * 6, z)
    show(camera, layer)
    checkPositions()
    const hasRoot = (mesh) => {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, m)
        if (Math.hypot(x - m.elements[12], z - m.elements[14]) < 0.0001) return true
      }
      return false
    }
    assert.equal(hasRoot(near[0]), detailed)
    assert.equal(hasRoot(far[0]), !detailed)
    assert.ok((detailed ? near : far)[0].layers.isEnabled(layer))
  }
  view(8, 0, true)
  view(24, 0, true)
  view(52, 1, true)
  view(52, 0, false)
  view(24, 0, false)
  view(8, 0, true)
  view(8, 1, true)
})
