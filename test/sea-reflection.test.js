import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Group, Vector3, Vector4, PerspectiveCamera } from 'three'
import { mirrorBand } from '../src/world/one-piece/maps/reflection.js'
import { cascades } from '../src/world/one-piece/maps/water.js'
import { portSilhouette } from '../src/world/one-piece/maps/skyline.js'

test('the visible sea and distorted reflections fit the scissor throughout the gallery route', () => {
  const target = { width: 896, height: 504, scissor: new Vector4() }
  const camera = new PerspectiveCamera(61, 16 / 9, 0.08, 1400)
  const p = new Vector3()
  let samples = 0
  for (const [x, y, z, yaw] of [
    [710, 9, -202, 1.18],
    [782, 10, -204, 0],
    [782, 5, -224, 0],
  ]) {
    camera.position.set(x, y, z)
    for (const pitch of [-0.42, -0.1, 0, 0.19]) {
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      mirrorBand(camera, target)
      assert.ok(target.scissorTest)
      const [, lo, width, rows] = target.scissor
      assert.equal(width, target.width)
      assert.ok(rows > 0 && rows < target.height * 0.76)
      for (let i = 0; i < 128; i++)
        for (const r of [149, 160, 227, 590, 980])
          for (const wave of [-0.31, 0.31]) {
            p.set(760 + r * Math.cos(i), wave, -128 + r * Math.sin(i)).project(camera)
            if (Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1) continue
            const v = (p.y * 0.5 + 0.5) * target.height
            assert.ok(Math.max(0, v - 25) >= lo && Math.min(target.height, v + 25) <= lo + rows)
            samples++
          }
    }
  }
  assert.ok(samples > 500)
  for (const pos of [
    [760, 1.4, 50],
    [760, 16, -266],
    [42, 4, 96],
    [760, 110, -128],
  ]) {
    camera.position.set(...pos)
    camera.updateMatrixWorld()
    mirrorBand(camera, target)
    assert.equal(target.scissorTest, false)
  }
})

test('the skyline keeps every channel edge and apex on the same animated surface', () => {
  const port = new Group(),
    flow = cascades(port, { value: 0 })
  flow(0, 215, 236.8, 11.8, 17.75, 0.29, 0, 'fall')
  flow(1, 1.2, 15, 4.9, 190.35, 190.24, 32, 'jet')
  flow(2, 190, 200, 9, 10, 10, 0, 'run')
  flow.finish()
  // Solid spillways and blended falls are separate sheets over one surface.
  const sheets = port.children.filter((m) => m.userData.cascade)
  const distant = portSilhouette(port).children
  assert.equal(sheets.length, 2)
  const used = new Set()
  let detail = 0,
    coarse = 0
  for (const near of sheets) {
    const far = distant.find((m) => m.material === near.material)
    const g = far.geometry
    for (const key of ['position', 'profile', 'uv'])
      assert.equal(g.attributes[key], near.geometry.attributes[key])
    detail += near.geometry.index.count
    coarse += g.index.count
    assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
    for (const i of g.index.array) used.add(i)
  }
  assert.ok(coarse < detail / 9)
  for (const i of [0, 16, 36 * 17, 37 * 17 + 18 * 17 + 8, 74 * 17, 85 * 17 - 1])
    assert.ok(used.has(i))
})

test('tile culling restores the full waterline after a turn without uploading on every frame', async () => {
  const { oceanSurface } = await import('../src/world/one-piece/maps/oceanFloor.js')
  const { oceanTiles } = await import('../src/world/one-piece/maps/oceanTiles.js')
  const { Mesh, Frustum, Matrix4 } = await import('three')
  const grid = oceanSurface(),
    sea = new Mesh(grid)
  sea.rotation.x = -Math.PI / 2
  sea.position.x = 360
  const complete = grid.index.array.slice(0, grid.drawRange.count)
  const select = oceanTiles(sea)
  const camera = new PerspectiveCamera(61, 16 / 9, 0.08, 1400)
  camera.position.set(705, 9, -204)
  let first
  for (const yaw of [1.18, 1.18 + Math.PI, 1.18]) {
    camera.rotation.set(-0.12, yaw, 0, 'YXZ')
    select(camera)
    const version = grid.index.version
    select(camera)
    assert.equal(version, grid.index.version)
    const subset = grid.index.array.slice(0, grid.drawRange.count)
    assert.ok(subset.length < complete.length * 0.65)
    const seen = new Set(subset)
    const frustum = new Frustum().setFromProjectionMatrix(
      new Matrix4()
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .multiply(sea.matrixWorld),
    )
    const point = new Vector3()
    for (const i of complete)
      if (frustum.containsPoint(point.fromBufferAttribute(grid.attributes.position, i)))
        assert.ok(seen.has(i))
    if (!first) first = subset
    else if (yaw === 1.18) assert.deepEqual(subset, first)
    else assert.notDeepEqual(subset, first)
  }
})

test('the sea, spray and sky retain every noise sample and all filter settings', async () => {
  const { surface } = await import('../src/world/naruto/maps/surfaces.js')
  const { singleChannel } = await import('../src/world/one-piece/maps/reflection.js')
  const sky = surface('sky')
  const { data } = sky.image
  const grain = singleChannel(sky)
  assert.equal(grain, sky)
  assert.equal(singleChannel(grain), grain)
  assert.equal(grain.anisotropy, 16)
  assert.ok(grain.generateMipmaps)
  assert.equal(grain.image.data.length * 4, data.length)
  assert.ok(grain.image.data.every((red, i) => red === data[4 * i]))
})
