import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { URL } from 'node:url'
import { atlasPins } from '../src/shared/atlas-pins.js'
import { stops as valley } from '../src/world/demon-slayer/maps/route.js'
import { stops as campus, half as campusHalf } from '../src/world/jujutsu-kaisen/maps/plan.js'
import { stops as society, edge } from '../src/world/bleach/maps/plan.js'

const read = (path) => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8')
const flat = (stops) => stops.map((s) => (Array.isArray(s) ? s : [s.id, s.name, s.x, s.z]))

test('dense realm charts keep every numbered marker readable', () => {
  for (const [name, stops, half] of [
    ['valley', valley, 210],
    ['campus', campus, campusHalf],
    ['society', society, edge],
  ]) {
    const pins = atlasPins(flat(stops), half)
    for (const [i, [x, z]] of pins.entries())
      for (const [a, b] of pins.slice(0, i))
        assert.ok(Math.hypot(x - a, z - b) > 0.13 * half, name + ' marker ' + (i + 1))
  }
})

test('the open map stands above the attack buttons in every valley realm', () => {
  const css = read('world/demon-slayer/valley.css')
  const layer = css.match(/#valley:has\(#ridge-atlas:not\(\[hidden\]\)\) \{\s*z-index: (\d+)/)
  const skills = read('entry/skills.css').match(/\.skills \{[^}]*z-index: (\d+)/)
  assert.ok(Number(layer[1]) > Number(skills[1]))
})

test('Hidden Sand offers J to the story before muting its own shortcuts', () => {
  const game = read('world/naruto/maps/sand/game.js')
  assert.ok(game.indexOf('chapter?.key(e)') < game.indexOf("['KeyI', 'KeyJ'].includes(e.code)"))
})

test('Hidden Sand keeps its loading screen until the first frame', () => {
  const game = read('world/naruto/maps/sand/game.js')
  assert.ok(game.indexOf("getElementById('launch').remove()") > game.indexOf('frames.prime()'))
})
