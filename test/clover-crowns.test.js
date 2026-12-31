import assert from 'node:assert/strict'
import test from 'node:test'
import { MeshBasicMaterial, Scene } from 'three/webgpu'
import { broadleaf, cut } from '../src/world/black-clover/maps/trees.js'
import { forest } from '../src/world/black-clover/maps/nature.js'

test('distant crowns keep forks and masked leaves within the previous triangle budgets', () => {
  for (const [name, wood, limbs, anchors, middle, far] of [
    ['oak', cut.bark, 7, 210, 712, 256],
    ['beech', cut.birch, 11, 220, 756, 336],
  ]) {
    for (const level of [2, 3]) {
      const g = broadleaf(name, 22, level, [0x45542b, 0xb8692d, 0xf6ac39])
      const { leaf, position, sway } = g.attributes
      assert.ok(g.index.count / 3 <= (level === 2 ? middle : far))
      assert.ok(position.array.every(Number.isFinite))
      let corners = 0, bark = 0, sprays = 0
      for (let i = 0; i < leaf.count; i++) {
        const kind = leaf.getZ(i)
        assert.ok([wood, cut.clump, cut.broad].includes(kind))
        if (kind === wood) continue
        assert.ok(sway.getX(i) > 0)
        if (kind === cut.broad) sprays++
        if (kind === cut.clump && leaf.getX(i) === -1 && leaf.getY(i) === 0) corners++
      }
      for (const i of g.index.array) if (leaf.getZ(i) === wood) bark++
      const trunk = level === 2 ? 30 : 16
      assert.equal(bark / 3, trunk + limbs * (level === 2 ? 12 : 6))
      if (level === 2) {
        assert.ok(sprays > 0)
        assert.equal(corners, anchors, 'preserve the flower anchors used by Swordsmith')
      } else assert.ok(corners >= anchors / 3 + limbs)
      g.dispose()
    }
  }
})

test('Clover never switches distant broadleaf cards to the opaque material', () => {
  const scene = new Scene()
  const masked = new MeshBasicMaterial(), plain = new MeshBasicMaterial()
  forest(scene, masked, plain, [])
  for (const kind of ['oak', 'oak2', 'beech']) {
    for (let level = 0; level < 4; level++)
      assert.equal(scene.getObjectByName(kind + ' ' + level).material, masked)
  }
  assert.equal(scene.getObjectByName('pine 3').material, plain)
})
