import test from 'node:test'
import assert from 'node:assert/strict'
import {
  Float32BufferAttribute,
  Frustum,
  Matrix4,
  PerspectiveCamera,
  Sphere,
  Vector3,
  Vector4,
  WebGLCoordinateSystem,
  WebGPUCoordinateSystem,
} from 'three/webgpu'
import { riverPatches, riverWindow } from '../src/render/mirror-window.ts'
import { mirrorLens } from '../src/render/mirror.js'

function channel() {
  const coords = []
  // Odd row and column counts exercise the final partial strip as well.
  for (let i = 0; i < 143; i++)
    for (let j = 0; j < 19; j++) coords.push(j / 3 - 3 + Math.sin(0.086 * i), -0.18, 6 - i * 0.25)
  const position = new Float32BufferAttribute(coords, 3)
  return { position, patches: riverPatches(position, 19) }
}

test('the river patch union includes both endpoints of every shared and partial row', () => {
  const { position, patches } = channel()
  const p = new Vector3()
  assert.equal(patches.length, 27)
  for (let k = 0; k < position.count; k++) {
    p.fromBufferAttribute(position, k)
    p.y += k % 2 ? -0.054 : 0.054
    assert.ok(patches.some((b) => b.containsPoint(p)))
  }
})

for (const space of [WebGLCoordinateSystem, WebGPUCoordinateSystem]) {
  test(
    'the reflected grid covers bank, waterline, portrait, landscape and ripple samples on ' + space,
    () => {
      const { position, patches } = channel()
      const lens = new PerspectiveCamera(62, 1, 0.075, 1080)
      lens.coordinateSystem = space
      const map = new Matrix4(),
        mirror = mirrorLens(new PerspectiveCamera())
      const window = riverWindow(),
        camera = new Matrix4(),
        frustum = new Frustum()
      const visible = new Vector3(),
        uv = new Vector3(),
        p = new Vector3()
      const sphere = new Sphere(new Vector3(), 0.003)
      let checked = 0,
        rejected = 0
      for (const [width, height] of [
        [1280, 720],
        [720, 1280],
      ]) {
        const target = { width, height, scissor: new Vector4(), scissorTest: false }
        lens.aspect = width / height
        lens.updateProjectionMatrix()
        for (const [x, y, z] of [
          [-9, 1.5, 5],
          [10, 2, -5],
          [0, 1.6, 5],
          [2, 0.16, 3],
          [1, 10, -3],
        ]) {
          lens.position.set(x, y, z)
          lens.lookAt(0, 0, -6)
          mirror({ coordinateSystem: space }, lens, -0.18, map)
          camera.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse)
          frustum.setFromProjectionMatrix(camera, space)
          for (const force of [0, 1.36, 8 * 1.36]) {
            assert.ok(window.fit(target, patches, frustum, map, force))
            const { x: left, y: top, z: span, w: rows } = target.scissor
            for (let k = 0; k < position.count; k += 3) {
              p.fromBufferAttribute(position, k)
              visible.copy(p)
              visible.y += k % 2 ? 0.054 : -0.054
              if (!frustum.containsPoint(visible)) continue
              uv.copy(p).applyMatrix4(map)
              const slope = 0.324 + 0.28 * force
              for (const sign of [-1, 1]) {
                const i = width * (0.5 + uv.x * 0.5 + sign * 0.06 * slope)
                const j = height * (0.5 - uv.y * 0.5 - sign * 0.107 * slope)
                if (i < 0 || j < 0 || i >= width || j >= height) continue
                assert.ok(i >= left && i < left + span && j >= top && j < top + rows)
                checked++
              }
              sphere.center.copy(p)
              if (uv.x >= -1 && uv.x <= 1 && uv.y >= -1 && uv.y <= 1)
                assert.equal(window.outside(sphere), false)
            }
            if (target.scissorTest) rejected++
          }
        }
      }
      assert.ok(checked > 5000 && rejected >= 3)
    },
  )
}
