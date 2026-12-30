import assert from 'node:assert/strict'
import test from 'node:test'
import {
  worldTime,
  clockText,
  handMinute,
  pickMinutes,
  dragMinutes,
  forwardMinutes,
  dayMinutes,
  maxWait,
} from '../src/shared/clock.js'

test('clock hand covers every minute with noon up, sunset right and midnight down', () => {
  assert.equal(handMinute(0, -1), 720)
  assert.equal(handMinute(1, 0), 1080)
  assert.equal(handMinute(0, 1), 0)
  assert.equal(handMinute(-1, 0), 360)
  for (let minute = 0; minute < dayMinutes; minute++) {
    const a = (minute / 720 - 1) * Math.PI
    assert.equal(handMinute(78 * Math.sin(a), -78 * Math.cos(a)), minute)
  }
  assert.equal(clockText(4), '00:04')
  assert.equal(clockText(1439), '23:59')
  assert.equal(clockText(2880 + 373), '06:13')
})

test('nearby taps select the indicated minute and preserve a second turn across midnight', () => {
  const noon = 12 * 60
  assert.equal(pickMinutes(noon - 55, 60, noon), 55)
  assert.equal(pickMinutes(1435, 7, 1439), 4)
  assert.equal(pickMinutes(1435, dayMinutes + 4, 2), dayMinutes + 7)
  assert.equal(pickMinutes(noon, dayMinutes + 2, noon - 1), dayMinutes - 1)
  assert.equal(pickMinutes(noon, maxWait - 3, noon), maxWait)
  assert.equal(pickMinutes(noon, 0, noon - 1), dayMinutes - 1)
  assert.equal(pickMinutes(noon, 60, noon), dayMinutes)
  for (let minute = 0; minute < dayMinutes; minute++) {
    for (const wait of [0, 60, dayMinutes - 9, dayMinutes + 9, maxWait]) {
      const selected = pickMinutes(1435, wait, minute)
      assert.ok(selected > 0 && selected <= maxWait)
      assert.equal((1435 + selected) % dayMinutes, minute)
    }
  }
})

test('dragging can reverse through midnight, cross two dates and stop at the endpoints', () => {
  assert.equal(forwardMinutes(1431, 5), 14)
  assert.equal(forwardMinutes(10, 9), 1439)
  assert.equal(dragMinutes(8, 1439, 1), 10)
  assert.equal(dragMinutes(10, 1, 1439), 8)
  assert.equal(dragMinutes(1, 2, 1430), 0)
  let wait = 0
  for (let step = 0; step < 80; step++) {
    wait = dragMinutes(wait, (step * 60) % 1440, ((step + 1) * 60) % 1440)
    assert.equal(wait, Math.min((step + 1) * 60, maxWait))
  }
})

test('waiting always moves forward, stops at the selected minute and resumes the cycle', () => {
  const prefs = { timeOfDay: 'cycle' }
  const clock = worldTime(prefs, 23.999)
  for (const invalid of [-1, 0, 0.2, NaN, Infinity, 2881]) assert.equal(clock.wait(invalid), false)
  assert.equal(clock.wait(1501), true)
  assert.equal(clock.wait(1), false)
  let last = clock.minute,
    total = 0
  for (let i = 0; i < 300 && clock.waiting; i++) {
    clock.step(1 / 60)
    const delta = forwardMinutes(last, clock.minute)
    assert.ok(delta < 24)
    total += delta
    last = clock.minute
  }
  assert.equal(total, 1501)
  assert.equal(clock.minute, 60)
  assert.equal(clock.waiting, false)
  clock.step(1)
  assert.equal(clock.minute, 62)
  assert.equal(prefs.timeOfDay, 'cycle')
})

test('a visit can leave a fixed sky, seek instantly and let live settings take over again', () => {
  const prefs = { timeOfDay: 'sunset' }
  const c = worldTime(prefs, 11, 'night')
  assert.equal(c.minute, 23 * 60)
  c.wait(13 * 60, true)
  assert.equal(c.step(0.01).hour, 12)
  assert.equal(c.waiting, false)
  assert.equal(c.mode, 'cycle')
  assert.equal(c.local, false)
  assert.equal(worldTime(prefs).step(0).name, 'sunset')
  c.wait(16 * 60)
  c.step(0.25)
  prefs.timeOfDay = 'morning'
  assert.equal(c.step(2).name, 'morning')
  assert.equal(c.waiting, false)
})

test('native clocks track a seek and never jump back on the next step', () => {
  for (const [origin, rate] of [
    [8, 20],
    [5, 15],
  ]) {
    let local = 0
    const clock = worldTime({ timeOfDay: 'cycle' }, origin, '', (hour) => {
      local = ((hour + 24 - origin) % 24) * rate
    })
    const read = () => (origin + local / rate) % 24
    clock.wait(19 * 60 + 55)
    for (let i = 0; i < 50 && clock.waiting; i++) {
      local += 0.1
      const { hour } = clock.step(0.1, read())
      assert.ok(Math.abs(read() - hour) < 1e-8)
    }
    assert.equal(clock.minute, ((origin + 19) * 60 + 55) % 1440)
    const target = clock.minute
    local += rate / 60
    clock.step(1 / 60, read())
    assert.equal(clock.minute, target + 1)
  }
})

test('cinematic cuts start at the scripted hour and leave the player’s clock preference intact', () => {
  const settings = { timeOfDay:'cycle' }
  const clock = worldTime(settings,11)
  clock.set('night',true,true)
  assert.equal(clock.step(0).name,'night')
  clock.set('morning',true,true)
  assert.equal(clock.step(0).name,'morning')
  assert.equal(clock.minute,405)
  assert.equal(settings.timeOfDay,'cycle')
  clock.release()
  assert.equal(clock.local,false)
  assert.equal(clock.step(15).hour,7.25)
  settings.timeOfDay='sunset'
  assert.equal(clock.step(2).name,'sunset')
  clock.set('day',true,true)
  assert.equal(clock.step(0).name,'day')
  clock.release()
  assert.equal(clock.step(0).name,'day')
  assert.equal(clock.step(2).name,'sunset')
})
