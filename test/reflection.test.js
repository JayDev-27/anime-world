import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { reflection } from '../src/world/naruto/maps/water.js'
import { naka, creek } from '../src/world/naruto/maps/waterline.js'

test('offscreen water skips the mirror and re-entry refreshes before the next interval', () => {
  const surfaces = [
    new T.Mesh(new T.PlaneGeometry(12, 154).rotateX(-Math.PI / 2).translate(100, naka, -24)),
    new T.Mesh(new T.PlaneGeometry(184, 9).rotateX(-Math.PI / 2).translate(133, creek, 220)),
  ]
  const uniforms = {}
  const heights = []
  const renderer = {
    shadowMap: {},
    getRenderTarget: () => null,
    setRenderTarget() {},
    render(scene, mirror) {
      heights.push(mirror.position.y)
      assert.ok(surfaces.every((s) => !s.visible))
    },
  }
  const draw = reflection(renderer, new T.Scene(), surfaces, uniforms)
  const view = new T.PerspectiveCamera(48, 16 / 9, 0.075, 1100)
  view.position.set(90, 1.65, 12)
  view.lookAt(0, 1.65, 12)
  draw(view, 1)
  assert.equal(heights.length, 0)
  view.lookAt(100, 0, 12)
  draw(view, 1.01)
  draw(view, 1.02)
  assert.deepEqual(heights, [2 * naka - 1.65])
  view.lookAt(0, 1.65, 12)
  draw(view, 1.1)
  assert.equal(uniforms.mirroring.value, 0)
  view.lookAt(100, 0, 12)
  draw(view, 1.11)
  view.position.set(133, 1.65, 230)
  view.lookAt(133, 0, 220)
  draw(view, 1.12)
  assert.deepEqual(heights, [2 * naka - 1.65, 2 * naka - 1.65, 2 * creek - 1.65])
  assert.ok(surfaces.every((s) => s.visible))
})

test('mirror culling protects splash samples and restores the scene on failure', () => {
  const river = new T.Mesh(new T.PlaneGeometry(12, 154).rotateX(-Math.PI / 2).translate(100, naka, -24))
  const scene = new T.Scene()
  const batches = [100, 114, 121, 123].map(x => {
    const o = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 1)
    o.setMatrixAt(0, new T.Matrix4().makeTranslation(x, 2, -40))
    o.computeBoundingSphere()
    o.matrixAutoUpdate = false
    scene.add(o)
    return o
  })
  batches[3].visible = false
  const ring = new T.Vector4(100, 0, 1, 0)
  const uniforms = { clock: { value: 1 }, rings: { value: [ring] } }
  const old = {}
  let target = old
  const seen = []
  const windows = []
  const renderer = {
    shadowMap: {},
    getRenderTarget: () => target,
    setRenderTarget(t) { target = t },
    render() {
      windows.push(target.scissorTest ? target.scissor.toArray() : null)
      seen.push(batches.map(b => b.visible))
      if (seen.length === 3) throw Error('interrupted mirror')
    },
  }
  const draw = reflection(renderer, scene, [river], uniforms)
  const view = new T.PerspectiveCamera(48, 16 / 9, 0.075, 1100)
  view.position.set(110, 1.65, -1)
  draw(view, 1)
  assert.deepEqual(seen[0], [true, false, false, false])
  ring.w = 1.36
  draw(view, 1.01)
  assert.deepEqual(seen[1], [true, true, true, false])
  ring.w = 0
  assert.throws(() => draw(view, 2), /interrupted mirror/)
  assert.deepEqual(batches.map(b => b.visible), [true, true, true, false])
  assert.ok(river.visible)
  assert.equal(target, old)
  assert.equal(uniforms.mirroring.value, 0)
  view.position.x = 100
  draw(view, 2.01)
  assert.deepEqual(seen[3], [true, true, true, false])
  assert.deepEqual(windows[0], [0, 0, 333, 360])
  assert.deepEqual(windows[1], [0, 0, 455, 360])
  assert.equal(windows[3], null)
  view.position.x = 90
  draw(view, 3)
  assert.deepEqual(windows[4], [307, 0, 333, 360])
  assert.deepEqual(seen[4], [true, true, true, false])
})
