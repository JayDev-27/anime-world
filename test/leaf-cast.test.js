import { test } from 'node:test'
import { setImmediate } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene } from 'three/webgpu'
import { bystanders, rules } from '../src/shared/combat/bystanders.js'
import { loadCast } from '../src/shared/cast/roster.js'
import { guestPosts } from '../src/world/naruto/character/guest-posts.js'
import { encounters, meetings } from '../src/world/naruto/character/visitors.js'
import { free, groundLevel, nearest } from '../src/world/naruto/maps/city.js'

const river = meetings.find(({ id }) => id === 'sasuke')
const points = [river, ...guestPosts]
function village() {
  const folk = bystanders(), scene = new Scene()
  const caption = { dataset: {}, hidden: true }
  const guests = encounters(scene, folk, caption)
  const follow = { companion(id) { assert.fail('unexpected party model ' + id) } }
  const bonds = []
  guests.onBond = (id) => bonds.push(id)
  const tick = (p, dt = 1 / 60) => {
    folk.begin(dt, p)
    guests.update(p, dt, follow)
  }
  return { scene, caption, guests, follow, folk, bonds, tick }
}
const approach = ({ x, z, yaw }) => ({ x: x + Math.sin(yaw), z: z + Math.cos(yaw) })

test('village cast posts stay clear of doors and support an approach from all sides', async () => {
  const { cast } = await loadCast('leaf')
  assert.deepEqual(points.map((p) => p.design), cast.map((d) => d.id))
  for (const p of points) {
    assert.equal(nearest(p.x, p.z)?.id, undefined)
    const y = groundLevel(p.x, p.z)
    for (let i = 0; i < 32; i++) {
      const u = p.x + 1.1 * Math.cos(i * Math.PI / 16)
      const v = p.z + 1.1 * Math.sin(i * Math.PI / 16)
      assert.ok(free(u, v), p.id)
      assert.ok(Math.abs(groundLevel(u, v) - y) < 0.034, p.id)
    }
  }
})

test('each Leaf portrait uses the model eye line, only the original river encounter grants a bond', async () => {
  const { scene, guests, caption, follow, tick, bonds } = village()
  const camera = new PerspectiveCamera(52, 1.6, 0.03, 300)
  tick(approach(river))
  await loadCast('leaf')
  await setImmediate()
  for (const spot of [...points, guestPosts[0]]) {
    const here = approach(spot)
    tick(here)
    assert.ok(guests.prompt.includes('Talk to'), spot.id)
    assert.ok(!guests.clear(spot.x, spot.z))
    guests.talk()
    tick(here)
    const { model, id } = guests.speaking
    assert.equal(id, spot.id)
    assert.equal(model.id, spot.design)
    assert.equal(caption.dataset.speaker, model.name)
    assert.equal(caption.textContent, spot.line)
    assert.equal(model.actor.scale.x, model.cm / 172)
    assert.equal(model.actor.position.y, groundLevel(spot.x, spot.z))
    assert.equal(guests.frame(camera).position.y, model.actor.position.y + model.eye)
    assert.equal(scene.children.filter((actor) => actor.name === model.id).length, 1)
    guests.talk()
    assert.ok(caption.hidden)
    if (id === 'sasuke') {
      for (const hero of [id, spot.design]) {
        follow.hero = hero
        tick(here)
        assert.ok(!scene.children.includes(model.actor))
        assert.equal(guests.prompt, '')
        assert.ok(guests.clear(spot.x, spot.z))
      }
      follow.hero = undefined
      tick(here)
      assert.ok(scene.children.includes(model.actor))
    }
    tick(null)
    assert.ok(guests.clear(spot.x, spot.z))
  }
  assert.deepEqual(bonds, ['sasuke'])
  guests.dispose()
  guests.dispose()
  assert.equal(scene.children.length, 0)
})

test('a missing Leaf speaker leaves no invisible obstacle or stale conversation', async () => {
  const { scene, guests, caption, tick, folk, bonds } = village()
  const spot = guestPosts[0], here = approach(spot)
  tick(here)
  await setImmediate()
  tick(here)
  tick(here)
  guests.talk()
  assert.equal(caption.hidden, false)
  folk.strike({ x: spot.x, y: 0, z: spot.z }, 0.7, 2, here)
  tick(here)
  assert.ok(caption.hidden)
  tick(here, rules.down + 0.1)
  assert.ok(guests.clear(spot.x, spot.z))
  assert.equal(guests.prompt, '')
  assert.ok(scene.children.every((obj) => !obj.visible))
  tick({ x: spot.x + 14, z: spot.z }, rules.away + 0.1)
  tick(here, 0.61)
  assert.ok(guests.prompt.includes('Hinata'))
  assert.deepEqual(bonds, [])
  guests.dispose()
})

test('leaving during the first Leaf import cannot reattach a visitor', async () => {
  const { scene, guests, tick } = village()
  tick(approach(river))
  guests.dispose()
  await setImmediate()
  tick(approach(river))
  assert.equal(scene.children.length, 0)
})

test('newly playable visitors yield their street post to the player and return after a swap', async () => {
  const { scene, guests, follow, tick, bonds } = village()
  await loadCast('leaf')
  for (const design of ['obito-uchiha', 'kimimaro', 'kabuto-yakushi']) {
    const spot = guestPosts.find((p) => p.design === design)
    const here = approach(spot)
    tick(here)
    await setImmediate()
    tick(here)
    assert.ok(scene.getObjectByName(design), design)
    follow.hero = design
    tick(here)
    assert.equal(scene.getObjectByName(design), undefined)
    assert.ok(guests.clear(spot.x, spot.z))
    follow.hero = undefined
    tick(here)
    assert.ok(scene.getObjectByName(design))
    tick(null)
  }
  assert.deepEqual(bonds, [])
  guests.dispose()
})
