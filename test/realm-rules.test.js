import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { URL } from 'node:url'

// docs/realm-rules.md in words, this file as a check. A new realm is found by
// its use of the shared frame timeline and has to follow every rule below.
const root = new URL('../src/world/', import.meta.url)
const sources = readdirSync(root, { recursive: true })
  .map(String)
  .filter((name) => /\.(js|ts)$/.test(name))
  .map((name) => ({ name, text: readFileSync(new URL(name, root), 'utf8') }))
const realms = sources.filter(({ text }) => /\btimeline\(\s*renderer/.test(text))
// The Leaf splits its shell over three files.
const split = {
  'naruto/main.js': ['naruto/maps/controls.js', 'naruto/character/forms.js'],
}
const whole = ({ name, text }) =>
  text + (split[name] ?? []).map((n) => sources.find((s) => s.name === n).text).join('\n')

const required = {
  'the shared attacks': [/shared\/combat\/controller\.js/, /\.move\(dt|\.combat/],
  'people who can be hit and come back': [/bystanders\(\{/, /folk\.begin\(/, /folk\.strike\(/],
  'V for first and third person': [/eyeView\(\{/, /\.unveil\(\)/],
  'one shared bottom control legend': [/explore\.update\(\{\s*controls:|controlGuide\(/],
  'the party rail': [/explorer\(\{|partyRail\(/],
  'touch controls': [/touchControls\(/],
  'the hidden mouse': [/captureMouse\(/],
  'a portal': [/realmGate\(/, /arriving\(/],
  'a warm party': [/stageParty\(/],
}

// Nobody lives in the Infinity Castle: the owner wants no residents there.
const deserted = ['demon-slayer/infinity-castle.js']
const residents = 'people who can be hit and come back'

test('all realms are found', () => {
  assert.ok(realms.length >= 4, realms.map((r) => r.name).join())
})
for (const realm of realms)
  test(realm.name + ' follows the realm rules', () => {
    const text = whole(realm)
    for (const [rule, patterns] of Object.entries(required)) {
      if (rule === residents && deserted.includes(realm.name)) continue
      for (const pattern of patterns) assert.ok(pattern.test(text), 'missing ' + rule)
    }
    assert.ok(!/code === 'KeyV'/.test(text), 'V belongs to the view')
  })

test('a deserted realm has no residents at all', () => {
  for (const name of deserted)
    assert.ok(!/bystanders|dwellers|talks\(/.test(sources.find((s) => s.name === name).text), name)
})
test('nothing in a realm takes the view key', () => {
  for (const { name, text } of sources) assert.ok(!/code === 'KeyV'/.test(text), name)
})
test('every portal arrival uses the shared exit', () => {
  for (const name of [
    'naruto/maps/crossroads.js',
    'one-piece/maps/landfalls.js',
    'demon-slayer/maps/shrine.js',
    'demon-slayer/infinity-castle.js',
    'black-clover/game.js',
    'bleach/game.js',
    'jujutsu-kaisen/game.js',
    'roam.js',
  ])
    assert.match(sources.find((s) => s.name === name).text, /emerge\(/, name)
})
