import assert from 'node:assert/strict'
import test from 'node:test'
import {
  andons,
  cargo,
  face,
  mooringPosts,
  poles,
  quayRuns,
  skiffs,
  steps,
  wharf,
} from '../src/world/naruto/maps/quay.js'
import { berths, bridges, levelAt, naka } from '../src/world/naruto/maps/waterline.js'
import { free, slide } from '../src/world/naruto/maps/city.js'
import { walkers, along } from '../src/world/naruto/maps/footpaths.js'
import { onQuay } from '../src/world/naruto/maps/wharf.js'
import { views } from '../src/world/naruto/maps/route.js'

test('quay walls stop short of bridges, piers and water steps', () => {
  for (const side of [-1, 1]) {
    const runs = quayRuns(side)
    assert.ok(runs.length >= 3)
    for (const [z0, z1] of runs) {
      assert.ok(z0 >= wharf.north && z1 <= wharf.south && z1 - z0 > 1.2)
      for (const v of bridges) assert.ok(z1 <= v - 3.7 || z0 >= v + 3.7)
      for (const a of berths.filter((a) => a.side === side))
        assert.ok(z1 <= a.z - 2.75 || z0 >= a.z + 2.75)
      for (const s of steps.filter((s) => s.side === side))
        assert.ok(z1 <= s.z - 1.25 || z0 >= s.z + 1.25)
    }
    for (let i = 1; i < runs.length; i++) assert.ok(runs[i][0] >= runs[i - 1][1])
  }
  // The wall face sits on the water's edge.
  assert.equal(levelAt(100 + face - 0.1, 10), naka)
  assert.equal(levelAt(100 + face + 1.1, 10), null)
})

test('the kerb-height quay stays wadeable while its props are solid', () => {
  for (const z of [-31, -27]) assert.ok(slide(90, z, 20, 0)[0] > 109, 'crossing at ' + z)
  for (const { x, z } of [...cargo, ...andons, ...poles]) assert.equal(free(x, z), false)
  for (const { x, z } of skiffs) assert.equal(free(x, z), false)
  for (const side of [-1, 1])
    for (const [z0, z1] of quayRuns(side))
      for (const z of mooringPosts(z0, z1)) assert.equal(free(100 + side * (face + 0.2), z), false)
  // Water steps keep an open line from the channel onto the apron.
  for (const { side, z } of steps)
    for (let d = 2; d <= 8; d += 0.5) assert.ok(free(100 + side * d, z), 'step ' + z + ' at ' + d)
})

test('wharf props stay off the riverside footpaths and the open water', () => {
  for (const path of walkers) {
    const b = {}
    for (let d = 0; d < path.lap; d += 0.25) {
      along(path, d / path.speed, b)
      assert.ok(free(b.x, b.z))
    }
  }
  for (const { x, z } of [...cargo, ...andons, ...poles]) assert.equal(levelAt(x, z), null)
  for (const { x, z } of cargo) assert.ok(onQuay(x, z))
  for (const { x, z } of skiffs) assert.equal(levelAt(x, z), naka)
})

test('the wharf and Ichiraku front have their own fixed cameras', () => {
  for (const id of ['quay', 'stand']) {
    const v = views.find((v) => v.id === id)
    assert.ok(v && v.fixed)
  }
  const quay = views.find((v) => v.id === 'quay')
  assert.equal(levelAt(quay.at[0], quay.at[2]), naka)
})
