import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three/webgpu'
import { combCostume } from '../src/shared/cast/morphora-hair.js'
import { figures, prepareFigure } from '../src/shared/figure.js'
import { createAlly } from '../src/shared/guest.js'
import { corps } from '../src/world/demon-slayer/character/corps-cast.js'
import { readFigure } from './figures.js'

test('comb coordinates follow the 17 original Morphora hair meshes and preserve the skin', async () => {
  for (const id of ['naruto', 'sakura', 'itachi', 'kakashi', ...Object.keys(corps)]) {
    const { scene } = await readFigure(figures[id])
    const cloth = scene.getObjectByName('cloth')
    const { attributes, index } = cloth.geometry
    const { position, skinIndex, skinWeight, color } = attributes
    const points = position.array.slice()
    const paint = color.array.slice()
    const joints = skinIndex.array.slice()
    const weights = skinWeight.array.slice()
    combCostume(scene, id, corps)
    const { comb } = attributes
    assert.equal(comb.count, position.count, id)
    const names = cloth.skeleton.bones.map((b) => b.name)
    let fixed = 0, weighted = 0, dyed = 0
    for (let i = 0; i < comb.count; i++) {
      const k = 4 * i
      if (comb.getX(i) === 0) {
        for (let j = 0; j < 4; j++) {
          assert.equal(skinIndex.array[k + j], joints[k + j])
          assert.equal(skinWeight.array[k + j], weights[k + j])
          assert.equal(color.array[k + j], paint[k + j])
          if (j < 3) assert.equal(position.array[3 * i + j], points[3 * i + j])
        }
        continue
      }
      assert.equal(color.getW(i), 0)
      assert.equal(names[skinIndex.getX(i)], 'Head')
      assert.ok(Math.abs(1 - skinWeight.getX(i) - skinWeight.getY(i)) < 1e-6)
      if (skinWeight.getY(i)) {
        weighted++
        assert.equal(names[skinIndex.getY(i)], 'Hair')
        assert.ok(comb.getY(i) > 0.29)
      } else fixed++
      if (paint[k + 1] !== color.array[k + 1]) dyed++
      if (id === 'sakura') assert.ok(color.getZ(i) > color.getY(i), 'eye, ear or face in the comb')
      if (id === 'kakashi') assert.ok(color.getZ(i) > 0.46, 'scar in the comb')
      if (id === 'itachi') assert.ok(color.getZ(i) > color.getX(i), 'tie or nail in the comb')
    }
    assert.ok(fixed > 150 && weighted > 100, id)
    assert.equal(dyed > 0, id === 'flame')
    const coarse = scene.getObjectByName('cloth-far')
    if (coarse) assert.equal(coarse.geometry.hasAttribute('comb'), false)
    combCostume(scene, id, corps)
    assert.equal(attributes.comb, comb, 'repeat load must preserve the shared attribute')
    assert.equal(cloth.geometry.index, index)
  }
})

test('long tips lift on the actual joint while the roots stay on the head', async () => {
  await prepareFigure('nezuko', readFigure)
  const hero = createAlly('nezuko')
  try {
    const mesh = hero.actor.getObjectByName('cloth')
    const { comb, position, skinWeight } = mesh.geometry.attributes
    let tip, root
    for (let i = 0; i < comb.count; i++) {
      if (!comb.getX(i)) continue
      if (skinWeight.getY(i) === 0) root = i
      if (position.getY(i) < 0.83 && skinWeight.getY(i) > 0.75) tip = i
    }
    const pose = (pace) => {
      hero.rig.wind = { time: 0, pace }
      hero.actor.updateMatrixWorld(true)
      return [root, tip].map((i) => mesh.getVertexPosition(i, new Vector3()))
    }
    const [still, a] = pose(0), [moved, b] = pose(1.4)
    assert.ok(still.distanceTo(moved) < 1e-5)
    assert.ok(b.z < a.z - 0.035, 'long hair should trail behind the moving body')
    assert.ok(a.distanceTo(b) < 0.12)
  } finally {
    hero.dispose()
  }
})

test('the two earlier hand-sculpted cuts use the same strokes without a separate mesh per strand', () => {
  for (const id of ['sasuke', 'annie']) {
    const ally = createAlly(id)
    try {
      const materials = new Set(), clusters = []
      ally.actor.traverse((node) => {
        const comb = node.geometry?.attributes.comb
        if (comb) materials.add(node.material)
        if (comb?.array.some((v) => v !== 0)) clusters.push(node)
      })
      assert.equal(materials.size, 1)
      assert.ok(clusters.length > 0 && clusters.length <= 3)
      for (const { geometry } of clusters) {
        const { comb, position } = geometry.attributes
        assert.equal(comb.count, position.count)
        assert.ok(comb.normalized)
      }
    } finally {
      ally.dispose?.()
    }
  }
})
