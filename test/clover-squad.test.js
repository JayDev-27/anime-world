import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Scene, Vector3 } from 'three/webgpu'
import { bystanders } from '../src/shared/combat/bystanders.js'
import { activeAlly, setAlly } from '../src/shared/allies.js'
import { occupants, speakers, townsfolk } from '../src/world/black-clover/character/townsfolk.js'
import { squadKey, squadMember, squadModel } from '../src/world/black-clover/character/squad-model.js'
import { strike } from '../src/world/black-clover/character/poses.js'
import { cast } from '../src/world/black-clover/character/reference-cast.js'
import { wordsOf } from '../src/world/black-clover/character/words.js'
import { covered } from '../src/world/black-clover/maps/plan.js'

test('Clover squad models retain their original dialogue keys and unique locations', () => {
  const list = [...speakers, ...occupants()].filter((s) => squadKey(s.id))
  assert.equal(list.length, cast.length)
  const seen = new Set()
  for (const place of list) {
    const one = squadModel(place.id)
    const mesh = one.actor.getObjectByName('Costume')
    const id = mesh.parent.name
    assert.ok(cast.some((d) => d.id === id))
    assert.ok(!seen.has(id))
    seen.add(id)
    assert.ok(wordsOf(place.id, place.who).topics.length)
    if (['nacht', 'mimosa'].includes(place.id)) assert.ok(!covered(place.x, place.z, 0.71))
    one.show(1)
    one.drive(0.03, 0, false)
    strike(one.bones, place.pose, 1.2, { seat: place.seat, tall: one.height })
    one.finishPose()
    one.actor.updateMatrixWorld(true)
    for (const bone of mesh.skeleton.bones)
      assert.ok(bone.matrixWorld.elements.every(Number.isFinite), place.id)
    one.show(0)
    assert.equal(one.actor.visible, false)
    one.drive(0.016, 0, false)
    assert.equal(one.bones.hips.rotation.x, 0)
    one.dispose()
  }
  assert.equal(squadModel('elder'), undefined)
})

test('hands, toes and seated feet meet the floor in the hideout', () => {
  // Check actual skinned vertices. Joint positions omit the hand pose
  // and sole thickness and missed a wrist going through the yard.
  const point = new Vector3()
  for (const id of ['asta', 'vanessa', 'yami']) {
    const place = [...speakers, ...occupants()].find((s) => s.id === id)
    const one = squadModel(id)
    const mesh = one.actor.getObjectByName('Costume')
    const joints = mesh.geometry.getAttribute('skinIndex')
    const names = id === 'asta' ? ['RightHand', 'LeftHand', 'RightFoot', 'LeftFoot'] : ['RightFoot', 'LeftFoot']
    const indices = mesh.skeleton.bones.map((b) => names.indexOf(b.name))
    for (const t of [0, 0.21, 0.37, 0.66, 0.98, 1.12]) {
      one.drive(1 / 60, 0, false)
      strike(one.bones, place.pose, t, { seat: place.seat, tall: one.height })
      one.finishPose()
      one.actor.updateMatrixWorld(true)
      mesh.skeleton.update()
      const lowest = names.map(() => Infinity)
      for (let i = 0; i < joints.count; i++) {
        const slot = indices[joints.getX(i)]
        if (slot < 0) continue
        mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld)
        lowest[slot] = Math.min(lowest[slot], point.y)
      }
      for (const value of lowest) assert.ok(Math.abs(value) < 0.01, id + ' floor gap ' + value)
    }
    one.dispose()
  }
})

test('choosing a squad member vacates just that post and restores the same resident on return', () => {
  const scene = new Scene(), material = new MeshBasicMaterial()
  const folk = bystanders(), town = townsfolk(scene, folk, material)
  const before = activeAlly()
  try {
    setAlly(null)
    let t = 0
    for (const { id } of [...speakers, ...occupants()].filter((s) => squadKey(s.id))) {
      const player = town.at(id)
      const visit = () => {
        folk.begin(1 / 60, player)
        town.update(t += 1 / 60, 1 / 60, player)
      }
      const hero = squadMember(id)
      visit()
      const resident = scene.getObjectByName(hero)
      assert.ok(resident?.parent.visible, hero + ' arrived')
      assert.equal(town.near, id)
      assert.equal(setAlly(hero), hero)
      visit()
      assert.equal(resident.parent.visible, false)
      assert.notEqual(town.near, id)
      setAlly(null)
      visit()
      assert.equal(town.near, id)
      assert.equal(resident.parent.visible, true)
      assert.equal(scene.getObjectByName(hero), resident)
    }
  } finally {
    setAlly(before)
    town.dispose()
    material.dispose()
  }
})
