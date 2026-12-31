import assert from 'node:assert/strict'
import test from 'node:test'
import { outdated } from '../src/entry/fresh-build.js'

const page = (name) => `<html><script type="module" crossorigin src="./assets/${name}.js"></script></html>`

test('a tab from before a deployment is recognised, the current one is not', () => {
  assert.equal(outdated('./assets/index-old.js', page('index-new')), true)
  assert.equal(outdated('./assets/index-new.js', page('index-new')), false)
})

test('an error page or a missing entry never triggers a reload', () => {
  assert.equal(outdated('./assets/index-old.js', '<h1>Offline</h1>'), false)
  assert.equal(outdated(undefined, page('index-new')), false)
})
