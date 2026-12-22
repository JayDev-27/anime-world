import test from 'node:test'
import assert from 'node:assert/strict'
import {
  avenues,
  connectors,
  city,
  roads,
  regions,
  plazaRadius,
  dome,
  edge,
  sectorAt,
  tau,
} from '../src/world/naruto/maps/sand/basin.js'
import { ground, advance } from '../src/world/naruto/maps/sand/route.js'
import { plan } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
import { population, wardRoutes } from '../src/world/naruto/maps/sand/routine.js'
import { assignments } from '../src/world/naruto/maps/sand/streetDetail/activity.js'

test('Eight walkable axes terminate outside one residence and keep the gate connection', () => {
  const layout = plan()
  assert.equal(roads.filter((a) => a.kind === 'primary').length, 8)
  assert.equal(dome.z, -500)
  assert.equal(dome.x, 0)
  assert.equal(regions.length, 12)
  assert.equal(wardRoutes().length + population().length, 152)
  assert.equal(assignments(layout.objects).length, 52)
  assert.equal(
    new Set(city.filter((a) => a !== dome).map((a) => sectorAt(a.x, a.z))).size,
    8,
  )
  for (const [i, road] of avenues.entries()) {
    const [[x, z]] = road
    assert.equal(road.angle, (i * tau) / 8)
    assert.ok(Math.abs(Math.hypot(x - dome.x, z - dome.z) - plazaRadius) < 1e-6)
    assert.ok(road.width >= 9 && road.width <= 12)
    const [u, v] = road.at(-1)
    assert.ok(edge(u, v) < -10)
    assert.ok(
      layout.objects.some(
        (o) => o.building === 'avenue.' + i && o.type === 'produce',
      ),
    )
    for (const side of [-1, 0, 1]) {
      const w = side * (i ? 5 : 3)
      const x0 = x + Math.cos(road.angle) * w,
        z0 = z - Math.sin(road.angle) * w
      const end = advance(x0, z0, 0, u - x, v - z, false, layout.blocked)
      assert.ok(
        Math.hypot(end.x - x0 - u + x, end.z - z0 - v + z) < 0.02,
        road.name,
      )
      const back = advance(end.x, end.z, 0, x - u, z - v, false, layout.blocked)
      assert.ok(Math.hypot(back.x - x0, back.z - z0) < 0.02, road.name)
    }
  }
  assert.deepEqual(avenues[0].at(-1), [0, 49])
})
test('Cross streets join all eight sectors and leave a walkable plaza circuit', () => {
  for (const road of connectors) {
    assert.equal(new Set(road.map((p) => sectorAt(...p))).size, 8)
    assert.ok(
      Math.hypot(road[0][0] - road.at(-1)[0], road[0][1] - road.at(-1)[1]) <
        0.01,
    )
  }
  const layout = plan()
  for (let i = 0; i < 720; i++) {
    const a = (tau * i) / 720,
      x = dome.x + 46 * Math.sin(a),
      z = dome.z + 46 * Math.cos(a)
    assert.equal(ground(x, z), 0)
    assert.ok(!layout.blocked(x, z))
  }
})
