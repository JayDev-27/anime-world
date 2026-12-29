import { test } from 'node:test'
import assert from 'node:assert/strict'
import { galleries } from '../src/shared/cast/roster.js'
import { realms } from '../src/shared/realm-path.js'
import { roamMotion } from '../src/shared/roam-motion.js'

for (const { id, number, load } of galleries.filter((g) => g.number >= 5)) {
  test(id + ' visitors are reachable away from travel triggers', async () => {
    const { cast } = await load()
    const path = '../src/world/' + realms[id][4].slice('realm='.length)
    const world = number >= 7 && (await import(path + '/maps/index.js')).world
    const posts = world ? world.people.filter((p) => typeof p[5] === 'string') :
      (await import(path + '/character/encounters.js')).encounters
    const map = !world && await import(path + '/maps/plan.js')
    const motion = world && roamMotion(world)
    const floor = world ? world.floor : map.footing
    assert.deepEqual(posts.map((p) => [p[5], p[0]]).sort(), cast.map((p) => [p.id, p.name]).sort())
    for (const [name, x, z, line, level] of posts) {
      const y = level ?? floor(x, z)
      assert.ok(line && Number.isFinite(x + z + y), name)
      for (const [u, v, label, , h = floor(u, v)] of world.links || []) {
        if (Math.abs(h - y) < 2.3)
          assert.ok(Math.hypot(x - u, z - v) > 3.65, name + ' conflicts with ' + label)
      }
      for (const [other, u, v, , h = floor(u, v)] of world.people || posts) {
        if (other !== name) assert.ok(Math.hypot(u - x, v - z, h - y) > 1.5, name + ' and ' + other)
      }
      // Shiganshina generates collision with the buildings in the browser.
      // scripts/verify-cast-posts.mjs checks its street and 50 m wall posts.
      if (id === 'titan') continue
      if (motion) {
        motion.place(x, z, 0, y)
        assert.equal(motion.body.y, y, name)
        assert.equal(motion.body.swim, 0, name)
      }
      for (const r of [0, 0.45, 1]) for (let i = 0; i < 24; i++) {
        const angle = i * Math.PI / 12
        const a = x + r * Math.sin(angle), b = z + r * Math.cos(angle)
        const clear = motion ? motion.canEnter(a, b, y) : !map.blocked(a, b)
        const height = motion ? floor(a, b, y) : floor(a, b)
        assert.ok(clear && Math.abs(height - y) < 0.04, name + ' needs clear ground at ' + [a, b])
      }
    }
  })
}
