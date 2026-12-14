import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { sampleRoute, duration, secondsPerStop, stops } from '../src/route.js'
import { buildVillage } from '../src/village.js'

test('the route hits each planned view and repeats across the loop boundary', () => {
  const eye = new T.Vector3()
  const aim = new T.Vector3()
  for (const loop of [-1, 0, 1]) {
    stops.forEach((stop, i) => {
      sampleRoute(loop * duration + i * secondsPerStop, eye, aim)
      assert.ok(eye.distanceTo(new T.Vector3(...stop.eye)) < 1e-6)
      const heading = new T.Vector3(...stop.aim).sub(eye).normalize()
      assert.ok(aim.sub(eye).distanceTo(heading) < 1e-6)
    })
  }
})

test('camera stays clear of village geometry without sudden turns', () => {
  const scene = new T.Scene()
  buildVillage(scene, new T.MeshBasicMaterial())
  const eyes = []
  const aim = new T.Vector3()
  const previous = new T.Vector3()
  for (let i = 0; i <= duration * 30; i++) {
    const eye = new T.Vector3()
    sampleRoute(i / 30, eye, aim)
    eyes.push(eye)
    assert.ok(eye.y > 2.9)
    aim.sub(eye)
    if (i > 0) assert.ok(previous.angleTo(aim) < 0.05, `Sharp turn at ${i / 30}s`)
    previous.copy(aim)
  }

  const matrix = new T.Matrix4()
  const bounds = new T.Box3()
  for (const mesh of scene.children) {
    mesh.geometry.computeBoundingBox()
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix)
      bounds.copy(mesh.geometry.boundingBox).applyMatrix4(matrix).expandByScalar(0.12)
      const collision = eyes.findIndex(p => bounds.containsPoint(p))
      assert.equal(collision, -1, `Camera clips ${mesh.geometry.type} at ${collision / 30}s`)
    }
  }
})
