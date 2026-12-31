import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Group, Scene } from 'three'
import { prepareFigure } from '../src/shared/figure.js'
import { cut } from '../src/world/black-clover/maps/trees.js'
import { corps, makeCorps } from '../src/world/demon-slayer/character/corps.js'
import { buildForest } from '../src/world/demon-slayer/maps/forest.js'
import { clear, ground } from '../src/world/demon-slayer/maps/route.js'
import { readFigure } from './figures.js'

test('the thirteen valley bodies stand on their soles and keep gear within reach', async () => {
  for (const [id, [, height]] of Object.entries(corps)) {
    await prepareFigure(id, readFigure)
    const root = new Group()
    const fighter = makeCorps(root, id)
    fighter.dress()
    for (const t of [0, 1.25]) {
      fighter.pose(t)
      const bounds = (name) => {
        const mesh = root.getObjectByName(name)
        mesh.computeBoundingBox()
        return mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
      }
      assert.ok(Math.abs(bounds('cloth').min.y) < 0.004, id + ' sole contact')
      assert.ok(Math.abs(bounds('skin1').max.y - height) < 0.009, id + ' standing height')
      const box = new Box3().setFromObject(root)
      assert.ok(box.max.x < 1.5 && box.min.x > -1.5, id + ' equipment width')
      assert.ok(box.max.z < 1.7 && box.min.z > -1.7, id + ' equipment depth')
    }
  }
})

test('forest keeps cut leaves and stable canopy heights through the ridge', () => {
  const scene = new Scene()
  buildForest(scene, ground, clear)
  for (const species of ['cedar', 'snow', 'maple', 'wisteria']) {
    const conifer = species === 'cedar' || species === 'snow'
    const tops = [2, 1, 0].map((level) => {
      const mesh = scene.getObjectByName(species + '-' + level)
      const { leaf, growth, sway } = mesh.geometry.attributes
      const kind = conifer ? cut.needle : level === 2 ? cut.broad : cut.clump
      assert.ok(leaf.array.some((v, i) => i % 3 === 2 && v === kind), species)
      assert.equal(leaf.count, sway.count)
      assert.ok(mesh.material.maskNode && mesh.material.maskShadowNode)
      if (species === 'wisteria') assert.ok(growth.array.some((v, i) => i % 3 === 1 && v > 0.5))
      mesh.geometry.computeBoundingBox()
      return mesh.geometry.boundingBox.max.y
    })
    assert.ok(Math.max(...tops) - Math.min(...tops) < 0.3, species)
  }
})
