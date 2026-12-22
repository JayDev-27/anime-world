import test from 'node:test'
import assert from 'node:assert/strict'
import { city, dome, sectorAt } from '../src/world/naruto/maps/sand/basin.js'
import { landings } from '../src/world/naruto/maps/sand/links.js'
import { plan } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
import { compose } from '../src/world/naruto/maps/sand/streetDetail/assets.js'
import { local } from '../src/world/naruto/maps/sand/streetDetail/engine.js'

const objects = plan().objects
const ofType = (t) => objects.filter((a) => a.type === t)
test('Lane shade anchors on two separate walls without spanning the radial streets', () => {
  const taken = new Set(landings.map((a) => a.id))
  for (const o of ofType('lane')) {
    for (const [i, id] of [o.building, o.other].entries()) {
      const lot = city.find((a) => a.id === id)
      const p = local(o, (i - 0.5) * o.span, 0)
      assert.ok(!taken.has(id))
      taken.add(id)
      assert.ok(Math.abs(Math.hypot(p.x - lot.x, p.z - lot.z) - lot.r) < 0.01)
    }
    const u = Math.abs(o.x - dome.x),
      v = Math.abs(o.z - dome.z)
    assert.ok(Math.min(u, v, Math.abs(u - v) / Math.SQRT2) >= 11 + o.span / 2)
    assert.ok(o.y > 6.5)
  }
  for (const t of ['lane', 'bay', 'gallery'])
    assert.equal(new Set(ofType(t).map((a) => sectorAt(a.x, a.z))).size, 8)
})
test('Trade windows shutter at night and roof access stays paired with crossings', () => {
  for (const t of ['ladder', 'bridgeLamp'])
    assert.deepEqual(
      new Set(ofType(t).map((a) => a.building)),
      new Set(landings.map((a) => a.id)),
    )
  const shops = ofType('bay').filter((a) => a.profile === 'trade')
  function parts(shop, day) {
    const forms = []
    compose((type) => forms.push(type), shop, 0, 0, day)
    return forms
  }
  assert.ok(shops.some((shop) => parts(shop, true).includes('bowl')))
  for (const shop of shops) {
    assert.ok(!parts(shop, false).includes('bowl'))
    assert.ok(parts(shop, false).includes('glow'))
  }
})
