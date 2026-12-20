import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import { categories, category, describe, regionName, distanceLabel } from '../src/world/naruto/maps/legend.js'
import { frame } from '../src/world/naruto/maps/cartography.js'
import { sites, buildings } from '../src/world/naruto/maps/city.js'

test('every place on the map has a category, an icon and its own description', () => {
  for (const a of [...sites, ...buildings]) {
    const c = category(a.kind)
    assert.ok(c.kinds.includes(a.kind), a.id + ' kind ' + a.kind + ' is unlisted')
    assert.match(c.icon, /^M/)
    assert.notEqual(describe(a), 'A place in the village.', a.kind)
  }
  assert.equal(new Set(categories.map((c) => c.id)).size, categories.length)
  assert.equal(
    new Set(categories.flatMap((c) => c.kinds)).size,
    categories.flatMap((c) => c.kinds).length,
  )
})

test('regions and distances read like a game map', () => {
  assert.equal(regionName({ z: 0 }), 'Hidden Leaf')
  assert.equal(regionName({ z: 181 }), 'Ground 44')
  assert.equal(distanceLabel({ x: 0, z: 0 }, { x: 3, z: 4 }), '5 m')
  assert.equal(distanceLabel({ x: 0, z: 0 }, { x: 0, z: 1500 }), '1.5 km')
})

test('a region fits the space between the panels on desktop and phone', () => {
  for (const [w, h, narrow, inset] of [
    [1600, 900, false, { left: 388, right: 96, top: 128, bottom: 76 }],
    [2560, 1440, false, { left: 388, right: 96, top: 128, bottom: 76 }],
    [390, 844, true, { left: 12, right: 12, top: 132, bottom: 844 * 0.42 }],
  ]) {
    const f = frame(w, h, narrow)
    assert.ok(608 * f.k <= w - inset.left - inset.right + 1e-6)
    assert.ok(288 * f.k <= h - inset.top - inset.bottom + 1e-6)
    // The region's centre lands in the middle of the open area.
    assert.ok(
      Math.abs(w / 2 + f.dx * f.k - (inset.left + (w - inset.left - inset.right) / 2)) < 1e-6,
    )
  }
})

test('the map is a full-screen dialog with a pin card, filters and zoom rail', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const map = html.slice(
    html.indexOf('<dialog id="atlas"'),
    html.indexOf('</dialog>', html.indexOf('<dialog id="atlas"')),
  )
  for (const id of [
    'atlas-map',
    'pins',
    'here',
    'pin-card',
    'map-travel',
    'map-filters',
    'zoom-in',
    'zoom-out',
    'map-reset',
    'map-here',
    'find-site',
    'destinations',
  ])
    assert.ok(map.includes('id="' + id + '"'), id)
  const css = readFileSync(new URL('../src/world/naruto/maps/atlas.css', import.meta.url), 'utf8')
  assert.match(css, /#atlas \{[^}]*width: 100vw;[^}]*height: 100dvh;/)
})

test('the settings button shows a gear', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const start = html.indexOf('<button id="preferences-toggle"')
  const button = html.slice(start, html.indexOf('</button>', start))
  const teeth = (button.match(/ L/g) ?? []).length
  assert.ok(teeth >= 24, 'gear outline has ' + teeth + ' points')
  assert.match(button, /<circle cx="12" cy="12"/)
  assert.doesNotMatch(button, /M3 7h4/)
})
