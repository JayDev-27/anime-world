import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { reflection } from '../src/leaf/water.js'
import { naka, creek } from '../src/leaf/waterline.js'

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
