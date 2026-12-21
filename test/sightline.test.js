import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { sightline, behindSeal } from '../src/world/naruto/maps/sightline.js'

test('the gate only masks geometry whose entire projection fits inside its opening', () => {
  const eye = new T.Vector3(-6, 2.25, 46)
  const box = new T.Box3(new T.Vector3(-21, 1, 45), new T.Vector3(-19, 3, 47))
  assert.equal(behindSeal(eye, box), true)
  box.max.z = 53
  assert.equal(behindSeal(eye, box), false)
  box.max.z = 47
  box.max.x = -10
  assert.equal(behindSeal(eye, box), false)
})

test('scenery follows a camera turn and full batches survive for shadows and reflections', () => {
  const screen = sightline()
  const camera = new T.PerspectiveCamera(50, 1, 0.01, 100)
  const g = new T.BoxGeometry()
  g.computeBoundingBox()
  const mesh = new T.InstancedMesh(g, new T.MeshBasicMaterial(), 2)
  const colors = [new T.Color(0xff4400), new T.Color(0x44ff00)]
  const matrix = new T.Matrix4()
  for (let i = 0; i < 2; i++) {
    mesh.setMatrixAt(i, matrix.makeTranslation(i * 15, 0, -6))
    mesh.setColorAt(i, colors[i])
  }
  const source = mesh.instanceMatrix,
    rgb = mesh.instanceColor
  screen.track(mesh, g.boundingBox)
  for (const i of [0, 1, 1, 0]) {
    camera.lookAt(i * 15, 0, -6)
    screen.screen(camera, false)
    assert.equal(mesh.count, 1)
    const tint = new T.Color()
    mesh.getColorAt(0, tint)
    assert.equal(tint.getHex(), colors[i].getHex())
    mesh.getMatrixAt(0, matrix)
    assert.equal(matrix.elements[12], i * 15)
    screen.restore()
    assert.equal(mesh.count, 2)
    assert.equal(mesh.instanceMatrix, source)
    assert.equal(mesh.instanceColor, rgb)
  }
})

test('a real building hides a distant pedestrian while an unobstructed lane stays visible', () => {
  const screen = sightline()
  const camera = new T.PerspectiveCamera(90, 1, 0.075, 120)
  camera.position.set(0, 1.7, 0)
  screen.building(0, 3, -8, 8, 6, 6)
  screen.aim(camera, false)
  assert.equal(screen.person({ x: 0, z: -20 }), false)
  assert.equal(screen.person({ x: 0, z: -3 }), true)
  assert.equal(screen.person({ x: 17, z: -20 }), true)
})

test('the road keeps its complete index buffer for subsequent mirror and shadow draws', () => {
  const screen = sightline()
  const camera = new T.PerspectiveCamera(60, 1, 0.075, 100)
  camera.position.set(0, 2, 0)
  camera.lookAt(0, 0, -4)
  const g = new T.PlaneGeometry(6, 60, 4, 20).rotateX(-Math.PI / 2)
  const mesh = new T.Mesh(g)
  const index = g.index
  screen.ground(mesh, 4)
  screen.screen(camera, false)
  assert.ok(mesh.visible)
  assert.ok(g.drawRange.count > 0 && g.drawRange.count < index.count)
  screen.restore()
  assert.deepEqual(g.drawRange, { start: 0, count: Infinity })
  assert.equal(g.index, index)
})
