import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera } from 'three/webgpu'
import { pinGroups, expandGroup } from '../src/world/naruto/maps/pin-layout.ts'
import { beats, dialogue, journal } from '../src/story/quest.js'
import { transcript, spokenRun, readingTime, paginate } from '../src/story/transcript.js'
import { readCampaign, trackCampaign } from '../src/story/record.ts'
import {
  activatesControl,
  leaveRealm,
  untilAborted,
  onRealmExit,
} from '../src/shared/realm-life.js'
import { frameStill, stillQuality, still, expose } from '../src/render/still.ts'
import { change, defaults, resolve, restore, persist } from '../src/entry/options.js'

function exitPreviewRealm() {
  const doc = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const win = Object.getOwnPropertyDescriptor(globalThis, 'window')
  try {
    Object.defineProperty(globalThis, 'document', { configurable: true, value: {} })
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: new globalThis.EventTarget(),
    })
    leaveRealm()
  } finally {
    if (doc) Object.defineProperty(globalThis, 'document', doc)
    else delete globalThis.document
    if (win) Object.defineProperty(globalThis, 'window', win)
    else delete globalThis.window
  }
}

test('no skip sequence crosses an objective, combat, reward or chapter boundary', () => {
  for (const [index, beat] of beats.entries()) {
    const count = spokenRun(index)
    if (!Number.isInteger(beat.line)) {
      assert.equal(count, 0, beat.id)
      continue
    }
    assert.ok(count > 0)
    const chunk = beats.slice(index, index + count)
    assert.ok(
      chunk.every(
        (b) => b.scene === beat.scene && Number.isInteger(b.line) && !b.fight && !b.goal && !b.face,
      ),
    )
    const next = beats[index + count]
    assert.ok(next?.scene !== beat.scene || !Number.isInteger(next?.line))
  }
  for (const [first, last] of [
    ['sage-0', 'focus'],
    ['question-0', 'face-2'],
    ['titan-0', 'duel'],
    ['titan-3', 'unlocks'],
    ['request-0', 'explore'],
  ]) {
    const at = beats.findIndex((b) => b.id === first)
    assert.equal(beats[at + spokenRun(at)].id, last)
  }
})

test('log respects the save cursor, substitutes the selected traveler and excludes future lines', () => {
  const index = beats.findIndex((b) => b.id === 'sage-3')
  const lines = transcript(index, 'Anya')
  assert.equal(lines.length, 7)
  assert.equal(lines.at(-1).text, dialogue[1][3][1])
  assert.ok(lines.some((line) => line.speaker === 'Anya'))
  assert.ok(lines.every((line) => line.speaker !== 'MC' && line.scene <= 1))
  assert.deepEqual(transcript(-1, 'Alex'), [])
})

test('readable page breaks always make progress and preserve the full dialogue at large type', () => {
  for (const chapter of dialogue)
    for (const [, line] of chapter)
      for (const width of [1, 12, 38, 75, 240]) {
        const pages = paginate(line, (part) => part.length <= width)
        assert.equal(pages.join(' '), line.replace(/\s+/g, ' '))
        for (const page of pages) {
          assert.ok(page.length <= width || !page.includes(' '))
          assert.ok(readingTime(page) >= 4)
        }
      }
  assert.ok(readingTime('This is a longer line with time to read each word.') > readingTime('Hi!'))
})

test('opening the journal cannot write a migration and active unsaved progress stays visible', () => {
  const key = 'aw:arrival:female'
  const original = globalThis.localStorage
  let writes = 0
  const legacy = {
    getItem: (k) => (k === key ? JSON.stringify({ version: 1, step: 'silence' }) : null),
    setItem: () => writes++,
  }
  Object.defineProperty(globalThis, 'localStorage', { value: legacy, configurable: true })
  try {
    assert.equal(readCampaign('female').data.step, 'face-0')
    assert.equal(writes, 0)
    const running = journal(null, 'female')
    trackCampaign('female', running)
    running.advance('wake')
    assert.equal(readCampaign('female').data.step, 'investigate')
    assert.equal(readCampaign('female').saved, false)
    assert.equal(readCampaign('male').data.step, 'wake')
    exitPreviewRealm()
    assert.equal(readCampaign('female').data.step, 'face-0')
    assert.equal(writes, 0)
  } finally {
    if (original === undefined) delete globalThis.localStorage
    else Object.defineProperty(globalThis, 'localStorage', { value: original, configurable: true })
  }
})

test('keyboard activation of a control cannot also hop or enter a portal', () => {
  const target = { closest: (selector) => (selector.includes('button') ? {} : null) }
  for (const code of ['Enter', 'Space', 'NumpadEnter']) {
    assert.equal(activatesControl({ target, code }), true)
    assert.equal(activatesControl({ target: {}, code }), false)
  }
  assert.equal(activatesControl({ target, code: 'KeyW' }), false)
})

test('restore respects reduced motion and explicit choices through the next session', () => {
  const preferences = restore(null, true)
  assert.ok(preferences.steady)
  assert.equal(preferences.flashes, false)
  let value
  const storage = {
    setItem: (_, v) => {
      value = v
    },
    getItem: () => value,
  }
  const marked = change(
    change(change(preferences, 'contrast', true), 'subtitles', 169),
    'northUp',
    true,
  )
  assert.equal(persist(storage, marked), true)
  const next = restore(storage)
  assert.ok(next.contrast && next.northUp && next.steady && !next.flashes)
  assert.equal(next.subtitles, 170)
  assert.equal(resolve(change(next, 'quality', 'cinematic')).motionBlur, false)
})

test('photo mode borrows a safe lens and restores every matrix and quality setting on failure', () => {
  const view = new PerspectiveCamera(57, 1.7, 0.06, 812)
  view.position.set(-7, 13, 9)
  view.rotation.set(-0.01, 4 * Math.PI, 0, 'YXZ')
  view.zoom = 1.35
  view.updateProjectionMatrix()
  view.updateMatrixWorld()
  const original = view.clone()
  const saved = { ...still }
  const quality = Object.freeze(resolve(change(defaults, 'quality', 'low')))
  try {
    assert.equal(stillQuality(quality), quality)
    Object.assign(still, {
      active: true,
      zoom: 1.8,
      yaw: 0.22,
      pitch: 0.3,
      roll: 0.11,
      grade: 2,
      focus: 13,
      exposure: 1.24,
    })
    const photo = stillQuality(quality)
    assert.ok(photo.steady && photo.occlusion && photo.depthOfField)
    assert.ok(!photo.motionBlur && !photo.grain)
    assert.equal(photo.focus, 13)
    assert.equal(photo.grading, 2)
    assert.throws(
      () =>
        frameStill(view, () => {
          assert.ok(view.position.equals(original.position))
          assert.ok(!view.matrixWorld.equals(original.matrixWorld))
          assert.equal(view.zoom, original.zoom * still.zoom)
          throw Error('capture')
        }),
      /capture/,
    )
    assert.ok(view.matrixWorld.equals(original.matrixWorld))
    assert.ok(view.matrixWorldInverse.equals(original.matrixWorldInverse))
    assert.ok(view.projectionMatrix.equals(original.projectionMatrix))
    assert.equal(view.zoom, original.zoom)
    assert.equal(view.rotation.y, 4 * Math.PI)
    let called = 0
    still.capture = (blob) => {
      called++
      assert.equal(blob, null)
    }
    for (let i = 0; i < 2; i++)
      expose({
        toBlob: () => {
          throw Error('denied')
        },
      })
    assert.equal(called, 1)
    assert.equal(still.capture, undefined)
  } finally {
    Object.assign(still, saved)
  }
})

test('zooming into clustered map pins preserves every real coordinate and every destination', () => {
  const pins = [
    { x: 4, z: 17 },
    { x: 9, z: 21 },
    { x: 100, z: 102 },
    { x: 12, z: 16 },
  ]
  const recorded = globalThis.structuredClone(pins)
  const groups = pinGroups(pins, 0.6, 1)
  assert.equal(groups.length, 2)
  assert.deepEqual(new Set(groups.flatMap((g) => g.members)), new Set(pins))
  assert.equal(groups[0].anchor, pins[0])
  assert.deepEqual(expandGroup(groups[0].members, 1), [8, 18.5, 2.35])
  assert.equal(expandGroup(pins, 5)[2], 6)
  assert.equal(pinGroups(pins, 0.6, 6).length, pins.length)
  assert.deepEqual(pins, recorded)
  assert.deepEqual(pinGroups([], 1, 1), [])
})

test('title resources expire independently of the playable realm even after a failed constructor', () => {
  const title = new globalThis.AbortController()
  let freed = 0
  assert.throws(
    () =>
      untilAborted(title.signal, () => {
        onRealmExit(() => freed++)
        throw new Error('missing outfit')
      }),
    /missing outfit/,
  )
  onRealmExit(() => {
    freed += 10
  })
  title.abort()
  assert.equal(freed, 1)
  assert.throws(() => untilAborted(title.signal, () => freed++), /aborted/i)
  exitPreviewRealm()
  assert.equal(freed, 11)
})
