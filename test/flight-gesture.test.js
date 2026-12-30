import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { URL } from 'node:url'
import { FLIGHT_TAP_MS, flightGesture, flightVelocity } from '../src/shared/flight-gesture.js'

test('flightGesture toggles on double tap within 320 ms and resets cleanly', () => {
  const g = flightGesture()
  assert.equal(g.press(100), false)
  assert.equal(g.press(100 + FLIGHT_TAP_MS), true)
  // Third tap immediately after toggling starts a fresh pair instead of re-toggling.
  assert.equal(g.press(100 + FLIGHT_TAP_MS + 50), false)
  assert.equal(g.press(100 + FLIGHT_TAP_MS + 371), false)
  assert.equal(g.press(100 + FLIGHT_TAP_MS + 520), true)
  assert.equal(g.press(2000), false)
  g.reset()
  assert.equal(g.press(2100), false)
})

test('flightVelocity eases smoothly toward climb, hover and descent speeds', () => {
  assert.ok(flightVelocity(0, 1, 0.1) > 10)
  assert.ok(flightVelocity(22, 0, 0.1) < 22)
  assert.ok(flightVelocity(22, 0, 0.1) > 0)
  assert.ok(flightVelocity(0, -1, 0.1) < -10)
})

test('every custom realm entry point wires double-tap Space flight', () => {
  for (const file of [
    'src/world/black-clover/game.js',
    'src/world/jujutsu-kaisen/game.js',
    'src/world/demon-slayer/game.js',
    'src/world/demon-slayer/infinity-castle.js',
    'src/world/one-piece/game.js',
    'src/world/naruto/maps/controls.js',
    'src/world/naruto/maps/sand/game.js',
  ]) {
    const src = readFileSync(new URL('../' + file, import.meta.url), 'utf8')
    assert.match(src, /flightGesture\(/, file + ' must use shared flightGesture')
    assert.match(src, /flightTap\.press\(/, file + ' must trigger flight on double-tap Space')
  }
  const roam = readFileSync(new URL('../src/world/roam.js', import.meta.url), 'utf8')
  assert.match(roam, /now - lastTap <= 320/)
  const bleach = readFileSync(new URL('../src/world/bleach/maps/flight.js', import.meta.url), 'utf8')
  assert.match(bleach, /now - last <= 320/)
})

test('flight mode prevents camera snaps, duplicate movement and key conflicts across custom maps', () => {
  const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')

  const slayer = read('src/world/demon-slayer/game.js')
  assert.equal((slayer.match(/if \(toggleFlight && !act/g) || []).length, 1, 'no duplicate flight toggle in render callback')
  assert.match(slayer, /if \(!swing\.held && !flying\) crossing \?\?= thresholdAt/)
  assert.match(slayer, /firstPerson\(\) \? -1\.1 : flying \? -0\.62 : -0\.12/)
  assert.match(slayer, /if \(flying\) \{\s*const feet = y/)

  const castle = read('src/world/demon-slayer/infinity-castle.js')
  assert.match(castle, /under\(x, z, velocity <= 0 \? old \+ 0\.05 : y\)/)
  assert.match(castle, /firstPerson\(\) \? -1\.1 : flying \? -0\.62 : -0\.34/)
  assert.match(castle, /flying \? y \+ 0\.4 : y \+ d \* 0\.5/)

  const leafControls = read('src/world/naruto/maps/controls.js')
  assert.match(leafControls, /roof: rooftop,\s*flying,/)
  assert.match(leafControls, /motion\.air = true/)
  assert.match(leafControls, /motion\.height = Math\.max\(0, pos\.y - floor\)/)

  const leafForms = read('src/world/naruto/character/forms.js')
  assert.match(leafForms, /if \(e\.code === 'KeyC' && !inFlight\) modal\.showModal\(\)/)
  assert.match(leafForms, /inFlight = !!state\?\.flying/)
  assert.match(leafForms, /if \(state\.flying\)/)

  const onePiece = read('src/world/one-piece/game.js')
  assert.match(onePiece, /stop && !flying && !boat && !swim && feetAt\(p\.x, p\.z\) < 2\.45/)
  assert.match(onePiece, /if \(climb < 0 && jump <= 0\.05\) \{\s*flying = false\s*jump = vy = 0\s*if \(stop\) walking\.place\(p, base\)/)
  const onePieceFollow = read('src/world/one-piece/maps/follow.js')
  assert.match(onePieceFollow, /if \(body\.flying\) return walkable\(u, v\) && streetHeight\(u, v\) > y \+ 1\.05/)

  const jjk = read('src/world/jujutsu-kaisen/game.js')
  assert.match(jjk, /flyY = Number\.isFinite\(body\.y\) \? body\.y : nav\.height\(x, z\) \+ lift/)
  assert.match(jjk, /if \(!flying && nav\.under && y < 3\.5/)
  assert.match(jjk, /!flying &&\s*!nav\.inside &&\s*y < 3\.5/)
  assert.match(jjk, /if \(!flying && !nav\.inside && y < 3\.5/)

  const sand = read('src/world/naruto/maps/sand/game.js')
  assert.ok(sand.indexOf('const flightTap = flightGesture()') < sand.indexOf('function enter('), 'flightTap declared before enter/travel')
  assert.match(sand, /follow\(dt, x, y, z, yaw, pitch, v, false, flying\)/)
  const sandChase = read('src/world/naruto/maps/sand/chase.js')
  assert.match(sandChase, /flying \? \(lotAt\(u, v\)\?\.h \?\? -Infinity\) > y \+ 0\.21 : blocked\(u, v, y\)/)

  const bleachGame = read('src/world/bleach/game.js')
  assert.match(bleachGame, /firstPerson\(\) \? -1\.1 : flight \? -0\.62 : -0\.24/)
})
