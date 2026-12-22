import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  Object3D,
  PerspectiveCamera,
  Scene,
  Vector3,
  Matrix4,
  WebGPUCoordinateSystem,
  WebGLCoordinateSystem,
} from 'three/webgpu'
import { FixedClock, PausedFrame, Presentation, tickSeconds } from '../src/render/timeline.ts'
import { reactionsFor } from '../src/render/reactions.ts'
import { aimBoom, glideBoom, traceBoom, lensRadius, settleBoom } from '../src/render/boom.ts'
import { mirrorLens } from '../src/render/mirror.js'
import { lightLevels, preExpose } from '../src/render/daylight.ts'
import { gradeCube, cubeSize } from '../src/render/grade.ts'
import { defaults, change, resolve, restore } from '../src/entry/options.js'

test('fixed movement covers the same ground at 24, 30, 60 and 144Hz', () => {
  for (const hz of [24, 30, 60, 144]) {
    let position = 0,
      count = 0
    const clock = new FixedClock()
    for (let i = 0; i < 2 * hz; i++) {
      const phase = clock.advance(1 / hz, (dt) => {
        assert.equal(dt, tickSeconds)
        count++
        position += dt * 5
      })
      assert.ok(phase >= 0 && phase < 1)
    }
    assert.equal(count, 120)
    assert.ok(Math.abs(position - 10) < 1e-8)
  }
})

test('negative time and a long resume cannot reverse or run away with the simulation', () => {
  const clock = new FixedClock()
  let ticks = 0
  for (const delta of [-12, NaN, Infinity, 0]) clock.advance(delta, () => ticks++)
  assert.equal(ticks, 0)
  clock.advance(10, () => ticks++)
  assert.equal(ticks, 6)
})

test('interpolation never changes simulation position or Euler winding, even on a throw or cut', () => {
  const screen = new Presentation()
  const world = new Scene(),
    camera = new PerspectiveCamera(),
    body = new Object3D()
  body.rotation.y = Math.PI
  screen.submit(world, camera, () => {}, body)
  camera.position.x = 0.1
  body.position.z = 0.2
  screen.submit(
    world,
    camera,
    () => {
      assert.equal(camera.position.x, 0.05)
      assert.equal(body.position.z, 0.1)
      throw Error('draw failed')
    },
    body,
  )
  assert.throws(() => screen.draw(0.5), /draw failed/)
  assert.equal(body.position.z, 0.2)
  assert.equal(body.rotation.x, 0)
  assert.equal(body.rotation.y, Math.PI)
  assert.equal(camera.position.x, 0.1)
  camera.position.x = 200
  screen.submit(world, camera, () => assert.equal(camera.position.x, 200))
  screen.draw(0.5)
})

test('near-plane corners catch a post that misses the center ray, with immediate retraction', () => {
  const camera = new PerspectiveCamera(65, 16 / 9, 0.12, 800)
  const radius = lensRadius(camera)
  const reach = traceBoom(0, 0, 0, 1, 4.2, radius, (x, z) => x > 0.14 && z >= 1.08 && z < 1.19)
  assert.ok(reach < 1 && reach > 0.7)
  assert.equal(settleBoom(4.2, reach, tickSeconds), reach)
  const recovery = settleBoom(reach, 4.2, tickSeconds)
  assert.ok(recovery > reach && recovery < reach + 0.12)
  assert.equal(settleBoom(reach, 4.2, tickSeconds, true), 4.2)
})

test('planar reflection clips below the waterline on both projection conventions', () => {
  const view = new PerspectiveCamera(57, 16 / 9, 0.06, 500)
  view.position.set(0, 3, 8)
  view.lookAt(0, 0, 0)
  for (const coordinateSystem of [WebGPUCoordinateSystem, WebGLCoordinateSystem]) {
    const mirror = new PerspectiveCamera()
    mirrorLens(mirror)({ coordinateSystem }, view, 0, new Matrix4())
    const base = coordinateSystem === WebGPUCoordinateSystem ? 0 : -1
    assert.ok(new Vector3(0, 1, 0).project(mirror).z > base)
    assert.ok(new Vector3(0, -1, 0).project(mirror).z < base)
    assert.equal(mirror.position.y, -3)
  }
})

test('cinematic focus and reduced motion survive storage, the Ultra lens stays sharp', () => {
  const ultra = resolve(change(defaults, 'quality', 'ultra'))
  assert.equal(ultra.motionBlur, false)
  assert.equal(ultra.depthOfField, false)
  const cinematic = change(defaults, 'quality', 'cinematic')
  assert.ok(resolve(cinematic).motionBlur)
  const restored = restore({
    getItem: () =>
      JSON.stringify({ version: 2, values: { ...cinematic, steady: true, focus: 12 } }),
  })
  const result = resolve(restored)
  assert.equal(result.focus, 12)
  assert.equal(result.motionBlur, false)
  assert.equal(result.depthOfField, true)
  assert.equal(reactionsFor('water', true).includes('sparks'), false)
  assert.ok(reactionsFor('metal', true).includes('sparks'))
  assert.notDeepEqual(reactionsFor('sand', false), reactionsFor('sand', true))
})

test('four grades share one finite linear cube and skip redundant uploads', () => {
  const cube = gradeCube()
  const versions = new Set()
  for (let look = 0; look < 4; look++) {
    cube.update(look)
    const { data } = cube.texture.image
    assert.equal(data.length, 4 * cubeSize ** 3)
    assert.ok(data.every((v) => v <= 0x3c00))
    const version = cube.texture.version
    cube.update(look)
    assert.equal(cube.texture.version, version)
    versions.add(data[Math.floor(cubeSize ** 3 / 2) * 4])
  }
  assert.ok(versions.size >= 3)
  cube.texture.dispose()
})

test('photometric exposure preserves a stop and separates daylight from moonlight', () => {
  assert.equal(preExpose(100000, 15), 2 * preExpose(100000, 16))
  assert.equal(preExpose(-2, 1), 0)
  for (const [sun, night] of [
    ['sea', 'harborNight'],
    ['desert', 'dunesNight'],
    ['valley', 'moon'],
  ]) {
    assert.ok(lightLevels[sun].key > lightLevels[sun].fill)
    assert.ok(lightLevels[sun].key > lightLevels[night].key)
    assert.ok(lightLevels[sun].fill > lightLevels[night].fill)
    assert.ok(lightLevels[night].key > 0)
  }
})

test('a paused view redraws on resize, every lens change, export and unpause', () => {
  const held = new PausedFrame()
  const photo = { revision: 0, yaw: 0, pitch: 0 }
  assert.ok(held.needsPaint(true, photo))
  assert.equal(held.needsPaint(true, photo), false)
  for (const field of ['revision', 'yaw', 'pitch']) {
    photo[field] += 0.25
    assert.ok(held.needsPaint(true, photo))
    assert.equal(held.needsPaint(true, photo), false)
  }
  held.invalidate()
  assert.ok(held.needsPaint(true, photo))
  assert.ok(held.needsPaint(true, { ...photo, capture: () => {} }))
  assert.equal(held.needsPaint(true, photo), false)
  assert.ok(held.needsPaint(false, photo))
  assert.ok(held.needsPaint(false, photo))
  assert.ok(held.needsPaint(true, photo))
})

test('a repeated comparison catches a single missing pixel and rejects a stale positive control', async () => {
  const { compareFrames } = await import('../scripts/matched-frames.mjs')
  const a = () => new Uint8Array([70, 80, 90, 255, 60, 70, 80, 255])
  const b = () => new Uint8Array([70, 80, 90, 255, 60, 93, 80, 255])
  const unchanged = compareFrames(a, a, a)
  assert.equal(unchanged.changed, 0)
  const missing = compareFrames(a, b, b)
  assert.equal(missing.mismatch, 1)
  assert.equal(missing.peak, 23)
  assert.equal(missing.repeat, 0)
  let counter = 0
  const once = compareFrames(a, () => (counter++ === 0 ? b() : a()), b)
  assert.equal(once.first, 1)
  assert.equal(once.repeat, 1)
  assert.equal(once.mismatch, 0)
  assert.equal(once.changed, 0.5)
})

test('the camera arm passes a building corner without a jump and ignores lamp posts', () => {
  const dt = tickSeconds
  // A house stands to the west of the path. The camera trails to the south
  // and swings past the corner as the traveler turns.
  const house = (x, z) => x < -0.8 && z > 0
  const arm = {}
  let last = glideBoom(arm, 0, -1, 0, 1, 4.2, 0.1, house, dt)
  assert.equal(last, 4.2)
  let closest = last
  for (let i = 0; i < 60; i++) {
    const yaw = -i * 0.03
    const next = glideBoom(arm, 0, -1, Math.sin(yaw), Math.cos(yaw), 4.2, 0.1, house, dt)
    assert.ok(Math.abs(next - last) < 0.4, 'jump of ' + (last - next))
    const at = [Math.sin(yaw) * next, -1 + Math.cos(yaw) * next]
    if (i > 30 && i < 45) assert.ok(!house(...at))
    closest = Math.min(closest, next)
    last = next
  }
  assert.ok(closest < 2)
  const post = (x, z) => Math.hypot(x, z - 2) < 0.3
  assert.equal(glideBoom({}, 0, 0, 0, 1, 4.2, 0.1, post, dt), 4.2)
  // The lens itself does not stop inside one.
  assert.ok(glideBoom({}, 0, 0, 0, 1, 2, 0.1, post, dt) < 1.75)
})

test('a wall or corner closing on the arm cannot jerk the boom or the aim', () => {
  const dt = tickSeconds
  assert.equal(aimBoom(4.2), 4.2)
  assert.equal(aimBoom(0.2), 1.6)
  assert.equal(aimBoom(0.2, 1.65), 1.65)
  // Backing into a wall: the main ray is blocked, so the arm retracts at
  // the fast cap but never faster, and settles at the wall.
  const arm = {}
  let last = glideBoom(arm, 0, 0, 0, 1, 4.2, 0.16, (x, z) => z > 0.35, dt)
  for (let i = 0; i < 90; i++) {
    const next = glideBoom(arm, 0, 0, 0, 1, 4.2, 0.16, (x, z) => z > 0.35, dt)
    assert.ok(last - next <= 15 * dt + 0.01, 'wall step of ' + (last - next))
    last = next
  }
  assert.ok(last < 0.4)
  // Grazing a corner with only the side rays: the arm eases in at the
  // slower cap, so scraping past cannot pump it in and out.
  const house = (x, z) => x < -0.8 && z > 0
  const graze = {}
  let prev = glideBoom(graze, 0, -1, 0, 1, 4.2, 0.1, house, dt)
  for (let i = 1; i <= 14; i++) {
    const yaw = -i * 0.03
    const next = glideBoom(graze, 0, -1, Math.sin(yaw), Math.cos(yaw), 4.2, 0.1, house, dt)
    // The side rays alone engage first; the main ray reaches the house
    // from about i7 and may then retract at the fast cap.
    const cap = i <= 6 ? 10 : 15
    assert.ok(prev - next <= cap * dt + 0.01, 'corner step of ' + (prev - next))
    prev = next
  }
})
