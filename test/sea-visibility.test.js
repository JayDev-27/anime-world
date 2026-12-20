import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Vector3, Group, PerspectiveCamera } from 'three'
import { behindTerrace, envelope } from '../src/world/one-piece/maps/visibility.js'
import { kit } from '../src/world/one-piece/maps/kit.js'
import { axis } from '../src/world/one-piece/maps/route.js'

test('terrace culling never hides a protruding roof, overflight or lateral view', () => {
  const front = new Vector3(0, 4, 70)
  const hidden = envelope(new Box3(new Vector3(-5, 1, axis - 241), new Vector3(5, 8, axis - 232)))
  assert.equal(behindTerrace(front, hidden), true)
  assert.equal(behindTerrace(front, { ...hidden, top: 325 }), false)
  assert.equal(behindTerrace(front, { ...hidden, x: 690 }), false)
  assert.equal(behindTerrace(new Vector3(0, 340, axis - 241), hidden), false)
  assert.equal(behindTerrace(new Vector3(0, -4, 70), hidden), true)
  assert.equal(behindTerrace(front, { ...hidden, z: 5 }), false)
})
test('backtracking and reflection passes restore the same instanced details', () => {
  const scene = new Group()
  const k = kit(scene)
  k.box(0xffffff, 0, 5, axis - 241, 8, 10, 5)
  k.box(0xdddddd, 0, 5, axis - 241, 0.36, 0.6, 0.2)
  const draw = k.finish(true)
  const mesh = scene.children.find((o) => o.isInstancedMesh)
  const camera = new PerspectiveCamera()
  for (let i = 0; i < 3; i++) {
    camera.position.set(0, 4, 70)
    draw(camera, false, true)
    assert.equal(mesh.count, 0)
    draw(camera, false, false)
    assert.equal(mesh.count, 1)
    camera.position.set(0, 4, axis - 216)
    draw(camera, false, true)
    assert.equal(mesh.count, 2)
    draw(camera, true, true)
    assert.equal(mesh.count, 1)
    draw(camera, false, true)
    assert.equal(mesh.count, 2)
  }
})

test('rear displays preserve each address and keep their stock behind the street', async () => {
  const { streetWindows } = await import('../src/world/one-piece/maps/windows.js')
  const { household, trades } = await import('../src/world/one-piece/maps/households.js')
  const { addresses } = await import('../src/world/one-piece/maps/access.js')
  const frames = [],
    names = []
  const directory = addresses()
  const k = kit(new Group())
  for (const [i] of trades.entries()) {
    const f = { x: 22, y: 2.54, z: 9 * i, dx: -1, dz: 0, paint: 0x234155 }
    directory.register(f, i)
    frames.push(f)
  }
  k.sign = (name) => names.push(name)
  streetWindows(k, directory, frames)
  assert.deepEqual(
    names,
    trades.map((_, i) => household(i, i).trade.name.toUpperCase()),
  )
  assert.equal(directory.doors.length, frames.length)
})
