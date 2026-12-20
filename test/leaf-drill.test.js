import test from 'node:test'
import assert from 'node:assert/strict'
import { lane, trace, arts, stance } from '../src/world/naruto/character/drill.js'
import { courier } from '../src/world/naruto/character/courier.js'
const from = { x: 0, y: 0, z: 32 },
  north = { x: 0, z: -1 },
  clear = () => true
test('drill places three reachable seals, nearest hit first and walls stop both arts', () => {
  const marks = lane(from, north, clear)
  assert.deepEqual(
    marks.map((m) => m.z),
    [24, 20, 16],
  )
  const wall = (_, z) => z > 27
  assert.deepEqual(lane(from, north, wall), [])
  for (const art of arts) {
    assert.equal(trace(from, north, clear, marks.toReversed(), art.radius).hit, marks[0])
    const blocked = trace(from, north, wall, marks, art.radius)
    assert.equal(blocked.hit, undefined)
    assert.ok(blocked.distance <= 5 && blocked.distance > 4.8)
    assert.equal(trace(from, { x: 1, z: 0 }, clear, marks, art.radius).distance, 24)
  }
})
test('courier extends the casting hand and returns to the underlying pose', () => {
  const hero = courier(0)
  const arm = hero.rig.limbs.find((l) => l.s < 0).arm
  const rest = arm.rotation.clone()
  stance(hero.rig, 0.46, 0.46)
  assert.ok(arm.rotation.x < -1.5)
  hero.animate(0, 0, false)
  stance(hero.rig, 1, 0.46)
  assert.ok(arm.rotation.equals(rest))
  hero.dispose()
})

test('cloud cover recovers the original light and respects a new dusk preset', async () => {
  const { Scene, Fog, DirectionalLight, Mesh, ShaderMaterial } = await import('three')
  const { weather } = await import('../src/world/naruto/maps/weather.js')
  const scene = new Scene()
  const sun = new DirectionalLight(0xffffff, 3)
  scene.fog = new Fog(0x6699aa, 38, 615)
  const mat = { cover: { value: 0 } }
  scene.add(sun, new Mesh(undefined, new ShaderMaterial({ uniforms: { clouds: {} } })))
  const tick = weather(scene, mat)
  const half = Math.PI / 0.087
  tick(half)
  assert.equal(mat.cover.value, 1)
  assert.ok(sun.intensity < 2 && scene.fog.far < 400)
  tick(half)
  assert.equal(sun.intensity, 3)
  assert.equal(scene.fog.far, 615)
  scene.fog = new Fog(0xff9966, 19, 510)
  sun.intensity = 2.7
  tick(half)
  tick(half)
  assert.equal(scene.fog.far, 510)
  assert.equal(sun.intensity, 2.7)
})
