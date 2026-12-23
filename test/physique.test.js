import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { figures } from '../src/shared/figure.js'
import { corps } from '../src/world/demon-slayer/character/corps-cast.js'
import { readFigure } from './figures.js'

async function body(id) {
  const { scene } = await readFigure(figures[id])
  scene.updateMatrixWorld(true)
  const skin = scene.getObjectByName('skin1')
  const position = skin.geometry.getAttribute('position')
  const joint = (name) => {
    const i = skin.skeleton.bones.findIndex((b) => b.name === name)
    return new Vector3().setFromMatrixPosition(skin.skeleton.boneInverses[i].clone().invert())
  }
  return { scene, skin, position, joint }
}

test('Gyomei is the largest fighter by far, in height and in build', async () => {
  const others = Object.entries(corps).filter(([id]) => id !== 'stone')
  assert.ok(others.every(([, one]) => corps.stone[1] > one[1] + 0.3))
  const [stone, tanjiro] = await Promise.all(['stone', 'tanjiro'].map(body))
  const wide = (b) => b.joint('LeftUpperArm').x
  assert.ok(wide(stone) > wide(tanjiro) * 1.35)
  // The skeleton and the skin agree, so the arms still turn about the shoulder.
  for (const { scene, skin, joint } of [stone, tanjiro]) {
    const world = (n) => scene.getObjectByName(n).getWorldPosition(new Vector3())
    const height = world('LeftUpperArm').y / joint('LeftUpperArm').y
    for (const name of ['LeftUpperArm', 'LeftLowerArm', 'LeftUpperLeg'])
      assert.ok(Math.abs(world(name).x / joint(name).x / height - 1) < 0.02, name)
    assert.ok(skin.skeleton.bones.length > 50)
  }
})

test('Inosuke has a chest and abdominals in relief, not a flat front', async () => {
  const { position } = await body('inosuke')
  const depth = (x, y) => {
    let best = -1
    for (let i = 0; i < position.count; i++)
      if (Math.abs(position.getX(i) - x) < 0.007 && Math.abs(position.getY(i) - y) < 0.007)
        best = Math.max(best, position.getZ(i))
    return best
  }
  for (const s of [-1, 1]) {
    // The chest stands over the ribs below it, and over the breastbone.
    assert.ok(depth(s * 0.075, 1.2) > depth(s * 0.075, 1.145) + 0.008)
    assert.ok(depth(s * 0.06, 1.2) > depth(0, 1.2) + 0.008)
    // Each abdominal stands over the groove beside it.
    for (const y of [1.086, 1.041]) assert.ok(depth(s * 0.034, y) > depth(0, y) + 0.004)
  }
})
