import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BoxGeometry,
  Color,
  DirectionalLight,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  RenderTarget,
  WebGLCoordinateSystem,
  WebGPUCoordinateSystem,
} from 'three/webgpu'
import { explorationFov } from '../src/entry/options.js'
import { reflectionSize, waterView } from '../src/render/water-view.ts'
import { travelerShadow } from '../src/render/traveler-shadow.ts'
import { still, frameStill } from '../src/render/still.ts'
import { shoulderLift } from '../src/render/boom.ts'
import { sightline } from '../src/world/naruto/maps/sightline.js'
import { texels } from '../src/shared/texels.ts'

test('the native view can trim hidden tails without moving any visible matrix or tint', () => {
  const screen = sightline({ compactInstances: false })
  const lens = new PerspectiveCamera(55, 1, 0.07, 120)
  lens.coordinateSystem = WebGPUCoordinateSystem
  lens.updateProjectionMatrix()
  const g = new BoxGeometry()
  g.computeBoundingBox()
  const obj = new InstancedMesh(g, new MeshBasicMaterial(), 4)
  const x = [-45, 0, 17, 28]
  for (const [i, a] of x.entries()) {
    obj.setMatrixAt(i, new Matrix4().makeTranslation(a, 0, -6))
    obj.setColorAt(i, new Color(0x999999 + i))
  }
  const { instanceMatrix, instanceColor } = obj
  const colors = instanceColor.array.slice(),
    positions = instanceMatrix.array.slice()
  screen.track(obj, g.boundingBox)
  for (const [yaw, n] of [
    [0, 2],
    [Math.PI, 0],
    [0, 2],
  ]) {
    lens.rotation.y = yaw
    screen.screen(lens, false)
    assert.equal(obj.visible ? obj.count : 0, n)
    assert.equal(obj.instanceMatrix, instanceMatrix)
    assert.equal(obj.instanceColor, instanceColor)
    screen.restore()
    assert.ok(obj.visible)
    assert.equal(obj.count, 4)
    assert.deepEqual(instanceMatrix.array, positions)
    assert.deepEqual(instanceColor.array, colors)
  }
})

test('the free lens keeps authored angles and carries the same adjustment across gates', () => {
  for (const [realm, aspect, fov] of [
    ['leaf', 1, 48],
    ['sand', 1, 69],
    ['water-seven', 1, 61],
    ['water-seven', 0.7, 78],
    ['demon-slayer', 1, 57],
  ]) {
    assert.equal(explorationFov(48, realm, aspect), fov)
    assert.equal(explorationFov(53, realm, aspect), fov + 5)
  }
  for (let arm = 0.01; arm < 4; arm += 0.01) {
    assert.ok(Math.abs(shoulderLift(arm, 0.16) - shoulderLift(arm - 0.01, 0.16)) < 0.016)
  }
  assert.ok(shoulderLift(0, 0.16) > 1.4)
  assert.equal(shoulderLift(4, 0.16), 0.64)
})

test('mirrors update on sub-tick camera motion, refocus, rollback, resize and Photo mode', () => {
  assert.deepEqual(reflectionSize(9 / 16, 512, { samples: 8 }, false), [720, 1280])
  const target = new RenderTarget(512, 512)
  const lens = new PerspectiveCamera(61, 16 / 9, 0.07, 200)
  const mirror = waterView(target, 0.065)
  mirror.configure({ samples: 8 })
  assert.ok(mirror.due(lens, 1))
  assert.deepEqual([target.width, target.height], [1280, 720])
  assert.equal(mirror.due(lens, 1.006), false)
  lens.position.x = 0.001
  lens.updateMatrixWorld()
  assert.ok(mirror.due(lens, 1.006))
  assert.equal(mirror.due(lens, 1.006), false)
  lens.zoom = 2
  lens.updateProjectionMatrix()
  assert.ok(mirror.due(lens, 1.006))
  assert.ok(mirror.due(lens, 0.75))
  mirror.invalidate()
  assert.ok(mirror.due(lens, 0.75))
  mirror.configure({ samples: 8, cinematic: true })
  assert.ok(mirror.due(lens, 0.75))
  assert.equal(target.width, 1920)
  try {
    still.active = true
    assert.ok(mirror.due(lens, 0.75))
    assert.equal(target.width, 2560)
  } finally {
    still.active = false
  }
  assert.ok(mirror.due(lens, 0.75))
  assert.equal(target.width, 1920)
  target.dispose()
})

test('Photo mode restores the live lens and projection if capture fails', () => {
  const camera = new PerspectiveCamera(49, 1.7, 0.08, 280)
  const rotation = camera.rotation.clone()
  const projection = camera.projectionMatrix.clone()
  const saved = { ...still }
  try {
    Object.assign(still, { active: true, roll: 0.17, zoom: 2, pitch: 0.08, yaw: -0.2 })
    assert.throws(
      () =>
        frameStill(camera, () => {
          assert.equal(camera.zoom, 2)
          assert.ok(!rotation.equals(camera.rotation))
          throw Error('capture failed')
        }),
      /capture failed/,
    )
    assert.equal(camera.zoom, 1)
    assert.ok(rotation.equals(camera.rotation))
    assert.deepEqual(camera.projectionMatrix, projection)
  } finally {
    Object.assign(still, saved)
  }
})

test('a silhouette pass restores renderer hooks and targets, including after a draw error', () => {
  for (const coordinateSystem of [WebGLCoordinateSystem, WebGPUCoordinateSystem]) {
    const prior = {},
      hook = () => {}
    let bound = prior,
      fn = hook,
      draws = 0
    const renderer = {
      coordinateSystem,
      shadowMap: { enabled: true },
      initRenderTarget() {},
      getRenderTarget: () => bound,
      setRenderTarget: (t) => (bound = t),
      getRenderObjectFunction: () => fn,
      setRenderObjectFunction: (f) => (fn = f),
      render(actor, camera) {
        assert.notEqual(fn, hook)
        assert.notEqual(bound, prior)
        assert.equal(camera.coordinateSystem, coordinateSystem)
        draws++
        throw Error('render failed')
      },
    }
    const shadow = travelerShadow(renderer),
      sun = new DirectionalLight()
    sun.castShadow = true
    const parent = new Object3D(),
      object = new Object3D()
    parent.add(object)
    parent.visible = false
    assert.equal(shadow.project({ object }, sun, false), 0)
    parent.visible = true
    assert.throws(() => shadow.project({ object }, sun, true), /render failed/)
    assert.equal(bound, prior)
    assert.equal(fn, hook)
    assert.equal(draws, 1)
    shadow.dispose()
  }
})

test('surface fields are reproducible regardless of worker load order', () => {
  const first = texels('bark')
  const sky = texels('sky')
  assert.notDeepEqual(first, sky)
  assert.deepEqual(first, texels('bark'))
  assert.deepEqual(sky, texels('sky'))
})

test('packed bounds preserve members in the middle and the last partial block', () => {
  for (const compactInstances of [false, true]) {
    const screen = sightline({ compactInstances })
    const lens = new PerspectiveCamera(48, 1, 0.07, 200)
    const geometry = new BoxGeometry()
    geometry.computeBoundingBox()
    const mesh = new InstancedMesh(geometry, new MeshBasicMaterial(), 65)
    const matrix = new Matrix4()
    for (let i = 0; i < 65; i++) {
      const x = i === 39 ? 0 : i === 62 ? 15 : -100
      mesh.setMatrixAt(i, matrix.makeTranslation(x, 0, -12))
      mesh.setColorAt(i, new Color(0x884400 + i))
    }
    screen.track(mesh, geometry.boundingBox)
    for (const [x, last] of [
      [0, 39],
      [15, 62],
      [0, 39],
    ]) {
      lens.lookAt(x, 0, -12)
      screen.screen(lens, false)
      assert.equal(mesh.count, compactInstances ? 1 : last + 1)
      mesh.getMatrixAt(mesh.count - 1, matrix)
      assert.equal(matrix.elements[12], x)
      screen.restore()
      assert.equal(mesh.count, 65)
    }
  }
})

test('consistent foliage coverage applies only to opaque materials on the native view', () => {
  for (const native of [true, false]) {
    const screen = sightline({ stableCoverage: native })
    const opaque = new MeshBasicMaterial()
    screen.cover(opaque)
    assert.equal(opaque.alphaToCoverage, native)
    for (const options of [{ opacity: 0.75 }, { transparent: true }, { alphaMap: {} }]) {
      const mixed = new MeshBasicMaterial(options)
      screen.cover(mixed)
      assert.equal(mixed.alphaToCoverage, false)
    }
    const cut = new MeshBasicMaterial({ alphaToCoverage: true })
    screen.cover(cut)
    assert.equal(cut.alphaToCoverage, true)
  }
})
