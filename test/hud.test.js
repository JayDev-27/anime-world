import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { URL } from 'node:url'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const hud = html.slice(
  html.indexOf('<main id="hud"'),
  html.indexOf('</main>', html.indexOf('<main id="hud"')),
)

test('settings is pinned top right beside the control strip', () => {
  const nav = hud.slice(hud.indexOf('<nav aria-label="Scene controls">'), hud.indexOf('</nav>'))
  const ids = [...nav.matchAll(/<button id="([^"]+)"/g)].map((m) => m[1])
  assert.deepEqual(ids, ['forms', 'full'])
  // Settings stays outside the HUD, which the story hides during missions.
  assert.equal(html.match(/id="preferences-toggle"/g).length, 1)
  assert.ok(!hud.includes('id="preferences-toggle"'))
  const css = readFileSync(new URL('../src/entry/hud.css', import.meta.url), 'utf8')
  assert.match(css, /#preferences-toggle \{\s+top: calc\(var\(--edge\) \+ 7px\);\s+right: calc/)
})

test('the HUD has no daylight, auto walk or map buttons and no keyboard hint bar', () => {
  for (const id of ['time', 'walk', 'map-button']) assert.ok(!html.includes(`id="${id}"`), id)
  assert.ok(!hud.includes('<footer>'))
  assert.ok(!hud.includes('Drag to look'))
})
