import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { URL } from 'node:url'
import { FLIGHT_TAP_MS, flightGesture, flightVelocity } from '../src/shared/flight-gesture.js'
import { roamMotion } from '../src/shared/roam-motion.js'
import { strideDriver } from '../src/world/naruto/character/stride.js'

const joint = () => ({
  position: { x: 0, y: 0, z: 0 },
  rotation: {
    x: 0,
    y: 0,
    z: 0,
    set(x, y, z) {
      this.x = x
      this.y = y
      this.z = z
    },
  },
})

test('strideDriver holds steady legs during flight even at high horizontal speed', () => {
  const rig = {
    hip: joint(),
    body: joint(),
    head: joint(),
    limbs: [-1, 1].map((s) => ({
      s,
      thigh: joint(),
      shin: joint(),
      foot: joint(),
      arm: joint(),
      elbow: joint(),
      tail: [],
    })),
  }
  const animate = strideDriver(rig)
  // Seed a sprint before taking off.
  for (let i = 0; i < 20; i++) animate(1 / 60, 8.5, false, -1, {})
  const motion = { flying: true, vy: 0 }
  animate(1 / 60, 24, true, -1, motion)
  const snap = rig.limbs.map((l) => [l.thigh.rotation.x, l.shin.rotation.x, l.foot.rotation.x])
  for (let i = 0; i < 30; i++) animate(1 / 60, 24, true, -1, motion)
  const beatStart = motion.beat
  const after = rig.limbs.map((l) => [l.thigh.rotation.x, l.shin.rotation.x, l.foot.rotation.x])
  // Wait one settle window and verify legs stop cycling completely during flight
  // (allowing only subtle breathing hip sway of < 0.05 rad, never a walk cycle).
  for (let i = 0; i < 30; i++) animate(1 / 60, 24, true, -1, motion)
  const steady = rig.limbs.map((l) => [l.thigh.rotation.x, l.shin.rotation.x, l.foot.rotation.x])
  assert.notDeepEqual(snap, after, 'takeoff eases into hover pose')
  assert.equal(motion.beat, beatStart, 'step phase stays frozen while flying')
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 3; j++) {
      assert.ok(Math.abs(after[i][j] - steady[i][j]) < 0.05, 'legs must not cycle while hovering/flying')
    }
  }
})

test('roamMotion freezes stride and gait while flying horizontally', () => {
  const motion = roamMotion({
    fly: true,
    floor: () => 0,
    obstacle: () => -Infinity,
  })
  motion.place(0, 0, 0)
  motion.move(0.05, { dx: 0, dz: -1, run: true, rise: 0, jump: false, toggle: true, swing: { held: false, x: 0, z: 0 } })
  const startStride = motion.body.stride
  for (let i = 0; i < 20; i++) {
    motion.move(0.05, { dx: 0, dz: -1, run: true, rise: 0, jump: false, toggle: false, swing: { held: false, x: 0, z: 0 } })
  }
  assert.equal(motion.body.flying, true)
  assert.equal(motion.body.air, 1)
  assert.equal(motion.body.stride, startStride)
  assert.ok(motion.body.gait < 0.01)
})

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
  assert.match(leafControls, /roof: rooftop,\s*flying: flying \|\| !!roofDrop,/)
  assert.match(leafControls, /if \(deck && camera\.position\.y>=deck\.y\+eye-\.05\) return landOn\(deck\)/)
  assert.match(leafControls, /rooftop = deck\s+motor\.reset\(\)/)
  assert.match(leafControls, /motion\.air = true/)
  assert.match(leafControls, /motion\.flying = true/)
  assert.match(leafControls, /motion\.vy = flyVy/)
  assert.match(leafControls, /motion\.height = Math\.max\(0, pos\.y - floor\)/)
  assert.match(leafControls, /levelAt\(pos\.x, pos\.z\)/)
  assert.match(leafControls, /zoneLabel\(pos\.x, pos\.z\)/)
  assert.ok(
    leafControls.indexOf('flightTap.press(') < leafControls.indexOf('update.combat?.held'),
    'double-tap Space flight must not be blocked by an active combat swing',
  )
  assert.match(leafControls, /get\('jump'\)\.disabled = false/)

  const leafForms = read('src/world/naruto/character/forms.js')
  assert.match(leafForms, /if \(e\.code === 'KeyC' && !inFlight\) modal\.showModal\(\)/)
  assert.match(leafForms, /inFlight = !!state\?\.flying/)
  assert.match(leafForms, /const soar = state\.flying \|\| \(state\.motion\.air/)
  assert.match(leafForms, /if \(soar\) \{\s*const deck = flightRoof/)
  assert.match(leafForms, /if \(freeOrbit\) pitch = frameTorso/)
  assert.match(leafForms, /\(state\.flying \? 0 : state\.motion\.height \* 0\.27\)/)

  const onePiece = read('src/world/one-piece/game.js')
  assert.match(onePiece, /stop && !flying && !boat && !swim && feetAt\(p\.x, p\.z\) < 2\.45/)
  assert.match(onePiece, /if \(climb < 0 && jump <= 0\.05\) \{\s*flying = false\s*jump = vy = 0\s*if \(stop\) walking\.place\(p, base\)/)
  assert.ok(onePiece.indexOf('body.flying = flying') < onePiece.indexOf('locomotion('), 'set body.flying before calling locomotion')
  const onePieceFollow = read('src/world/one-piece/maps/follow.js')
  assert.match(onePieceFollow, /if \(body\.flying\) return walkable\(u, v\) && streetHeight\(u, v\) > y \+ 1\.05/)
  assert.match(onePieceFollow, /body\.air = flying \? 1 : Math\.min\(1, jump \* 3\.8\)/)
  assert.match(onePieceFollow, /!jump && !flying/)

  const traveler = read('src/shared/traveler.js')
  assert.match(traveler, /const gait = flying \? 0 : p\.gait/)
  assert.match(traveler, /const air = flying \? 1 : p\.air \|\| 0/)

  const swordsman = read('src/world/demon-slayer/character/swordsman.js')
  assert.match(swordsman, /const air = flying \? 1 : rawAir/)
  assert.match(swordsman, /const g = rawG \* \(1 - air\)/)

  const jjk = read('src/world/jujutsu-kaisen/game.js')
  assert.match(jjk, /flyY = Number\.isFinite\(body\.y\) \? body\.y : nav\.height\(x, z\) \+ lift/)
  assert.match(jjk, /if \(!flying && nav\.under && y < 3\.5/)
  assert.match(jjk, /!flying &&\s*!nav\.inside &&\s*y < 3\.5/)
  assert.match(jjk, /if \(!flying && !nav\.inside && y < 3\.5/)
  assert.match(jjk, /if \(!flying\) body\.stride =/)

  const sand = read('src/world/naruto/maps/sand/game.js')
  assert.ok(sand.indexOf('const flightTap = flightGesture()') < sand.indexOf('function enter('), 'flightTap declared before enter/travel')
  assert.match(sand, /follow\(dt, x, y, z, yaw, pitch, v, false, flying\)/)
  const sandChase = read('src/world/naruto/maps/sand/chase.js')
  // The air camera now uses the same finite clearance as flight itself,
  // including non-lot towers, the canyon pass and impassable ground.
  assert.match(sandChase, /flying \? airFloor\(u, v, y\) > y \+ 0\.21 : sample\(u, v, y\) > y \+ 0\.55 \|\| blocked\(u, v, y\)/)
  assert.match(sand, /airspace\(/)
  assert.match(sand, /clearance/)
  assert.match(sandChase, /motion\.flying = flying/)
  assert.match(sandChase, /v !== 0 \|\| flying/)

  const bleachGame = read('src/world/bleach/game.js')
  assert.match(bleachGame, /firstPerson\(\) \? -1\.1 : flight \? -0\.62 : -0\.24/)
  assert.match(bleachGame, /flying: !!flight/)
  assert.match(bleachGame, /air: flight \? 1 : min\(lift \* 4, 1\)/)
  assert.match(bleachGame, /if \(!flight\) body\.stride =/)

  const castleCheck = read('src/world/demon-slayer/infinity-castle.js')
  assert.match(castleCheck, /air: flying \? 1 : min\(lift \* 4, 1\)/)
  assert.match(castleCheck, /if \(!flying\) body\.stride \+=/)

  const slayerCheck = read('src/world/demon-slayer/game.js')
  assert.match(slayerCheck, /if \(!flying\) body\.stride \+=/)
})

test('every map uses the same plain control legend with the tilde Traveler menu shortcut', () => {
  const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  for (const file of [
    'src/world/roam.js',
    'src/world/jujutsu-kaisen/game.js',
    'src/world/demon-slayer/game.js',
    'src/world/demon-slayer/infinity-castle.js',
    'src/world/bleach/game.js',
    'src/world/black-clover/game.js',
    'src/world/one-piece/game.js',
    'src/world/naruto/maps/sand/game.js',
  ]) {
    assert.match(read(file), /explore\.update\(\{\s*controls:/, file)
    assert.doesNotMatch(read(file), /<footer>|class="guides"|WASD.*~\s*Menu/, file)
  }
  assert.match(read('src/world/naruto/character/forms.js'), /controlGuide\(/)
  assert.match(read('src/entry/explorer.js'), /controlGuide\(root\)/)
  const guide = read('src/entry/control-guide.js')
  assert.match(guide, /\['~', 'Menu'\]/)
  assert.doesNotMatch(guide, /<kbd|<button/)
  assert.doesNotMatch(read('src/entry/control-guide.css'), /background:|border:|box-shadow:/)
})

test('hover settles exactly within half a millimetre of the integrated glide at all frame rates', () => {
  for (const rate of [30, 60, 120]) {
    for (const initial of [-22, 12, 22]) {
      let v = initial, distance = 0
      for (let i=0;i<rate*2;i++) {
        v = flightVelocity(v, 0, 1/rate)
        distance += v/rate
      }
      assert.equal(v, 0)
      assert.ok(Math.abs(distance-initial/rate/Math.expm1(8/rate)) < .0005)
      assert.ok(flightVelocity(0, 1, 1/rate)>0)
    }
  }
})
