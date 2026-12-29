import assert from 'node:assert/strict'
import test from 'node:test'
import {
  Box3, BoxGeometry, Color, DirectionalLight, InstancedMesh, Matrix4, MeshBasicMaterial,
  PerspectiveCamera, Scene, Vector3, WebGLCoordinateSystem, WebGPUCoordinateSystem,
} from 'three/webgpu'
import { sightline } from '../src/world/naruto/maps/sightline.js'
import { sunVolume, villageViews } from '../src/world/naruto/maps/sun-screen.js'

test('a caster reaching any visible receiver survives the sun sweep on both depth conventions', () => {
  const hull = sunVolume()
  const eye = new PerspectiveCamera(48, 16 / 9, 0.075, 1100)
  eye.position.set(-11, 2.3, 46)
  const caster = new Vector3(), box = new Box3()
  const sun = new Vector3()
  for (const system of [WebGPUCoordinateSystem, WebGLCoordinateSystem]) {
    eye.coordinateSystem = system
    eye.updateProjectionMatrix()
    for (const angle of [0, 0.37, -1.09, Math.PI]) {
      eye.rotation.set(-0.15, angle, 0.04, 'YXZ')
      eye.updateMatrixWorld()
      for (const [x, y, z] of [[1, 0, 0], [0, 1, 0], [-259, 309, 251], [-259, 109, 152], [-259, 364, 151]]) {
        sun.set(x, y, z).normalize()
        hull.aim(eye, sun, 0.95)
        for (const u of [-1, -0.7, 0, 0.85, 1])
          for (const v of [-1, -0.55, 0, 0.31, 1])
            for (const depth of [system === WebGPUCoordinateSystem ? 0 : -1, 0.8, 0.998, 1])
              for (const d of [0, 1, 9, 73, 350]) {
                caster.set(u, v, depth).unproject(eye).addScaledVector(sun, d)
                // A displaced source at the edge of the filter footprint.
                caster.x -= 0.8
                box.min.copy(caster)
                box.max.copy(caster)
                assert.ok(hull.intersects(box))
              }
      }
    }
  }
})

test('hidden cells cannot cast sideways or against the sun, and grazes stay visible', () => {
  const eye = new PerspectiveCamera(90, 1, 0.1, 100)
  const volume = sunVolume()
  volume.aim(eye, new Vector3(1, 0, 0), 1)
  const hit = (x, y, z) => volume.intersects(new Box3(new Vector3(x,y,z), new Vector3(x+1,y+1,z+1)))
  assert.equal(hit(75, 3, -8), true)
  assert.equal(hit(-75, 3, -8), false)
  assert.equal(hit(70, 30, -8), false)
  assert.equal(hit(80, 9, -8), true)
  assert.equal(hit(80, 2, 9), false)
})

test('nested daylight draws restore full batches, preserve offscreen casters and invalidate on camera cuts', () => {
  const world = new Scene(), light = new DirectionalLight()
  const eye = new PerspectiveCamera(50, 1, 0.1, 100)
  const screen = sightline()
  const forest = { screen() {}, restore() {} }
  const views = villageViews(world, light, screen, forest)
  const shadow = light.shadow.camera
  const g = new BoxGeometry()
  g.computeBoundingBox()
  const batch = (xs) => {
    const obj = new InstancedMesh(g, new MeshBasicMaterial(), xs.length)
    obj.castShadow = true
    for (const [i, x] of xs.entries()) {
      obj.setMatrixAt(i, new Matrix4().makeTranslation(x, 0, -6))
      obj.setColorAt(i, new Color(0xff0000))
    }
    obj.computeBoundingBox()
    screen.track(obj, g.boundingBox)
    world.add(obj)
    return obj
  }
  const visible = batch([0, 25]), caster = batch([25]), behind = batch([-25])
  const source = visible.instanceMatrix
  const before = (camera) => world.onBeforeRender(null, world, camera)
  const after = (camera) => world.onAfterRender(null, world, camera)
  shadow.position.set(100, 0, 0)
  shadow.lookAt(0, 0, 0)
  shadow.updateMatrixWorld()
  views.begin(eye, false, true)
  before(eye)
  assert.equal(visible.count, 1)
  before(shadow)
  assert.equal(visible.count, 2)
  assert.equal(visible.instanceMatrix, source)
  assert.ok(caster.visible)
  assert.equal(behind.visible, false)
  after(shadow)
  assert.equal(visible.count, 1)
  after(eye)
  views.end()
  assert.ok(behind.visible)
  assert.equal(visible.count, 2)
  assert.equal(views.stale(eye), false)
  assert.equal(views.stale(eye, true), true)
  eye.position.z = 0.05
  assert.equal(views.stale(eye), false)
  eye.fov = 63
  eye.updateProjectionMatrix()
  assert.equal(views.stale(eye), true)
  light.shadow.needsUpdate = false
  before(eye)
  assert.ok(light.shadow.needsUpdate)
  views.begin(eye, false, false)
  before(shadow)
  assert.ok(behind.visible)
  after(shadow)
  views.end()
  eye.rotation.y = 1
  assert.equal(views.stale(eye), false)
  eye.rotation.y = 0
  views.begin(eye, false, true)
  before(shadow)
  // Simulate a failed render with no after-render callback.
  views.end()
  assert.ok(behind.visible)
  assert.equal(visible.instanceMatrix, source)
  assert.equal(visible.count, 2)
  eye.position.x = 5
  assert.equal(views.stale(eye), true)
})
