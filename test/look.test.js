import test from 'node:test'
import assert from 'node:assert/strict'
import { choices, cleanLook, listOf, original, randomLook, sliders } from '../src/shared/look.js'
import { trinket } from '../src/shared/trinkets.js'
import { accessoryFit } from '../src/shared/accessory-fit.js'
import { cuts, hairstyle, scalps } from '../src/shared/hair.js'
import { sculpt } from '../src/shared/face.js'
import { tileFor } from '../src/entry/map-tile.js'
import { blocksView } from '../src/shared/passers.js'

function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647
    return n / 2147483647
  }
}

test('a damaged or older save falls back one field at a time', () => {
  for (const bad of [null, undefined, 4, 'x', [], { style: {} }])
    assert.deepEqual(cleanLook(bad), { ...original })
  const kept = cleanLook({ style: 'bob', hair: '#abc123', skin: 'red;}', faceWidth: 90, jaw: NaN })
  assert.equal(kept.style, 'bob')
  assert.equal(kept.hair, '#abc123')
  assert.equal(kept.skin, original.skin)
  assert.equal(kept.faceWidth, 1)
  assert.equal(kept.jaw, original.jaw)
  assert.equal(cleanLook({ surprise: 1 }).surprise, undefined)
})

test('random looks stay inside the schema and survive a save', () => {
  const random = seeded(91)
  for (let i = 0; i < 200; i++) {
    const look = randomLook(random)
    assert.deepEqual(cleanLook(JSON.parse(JSON.stringify(look))), look)
    for (const name of Object.keys(choices))
      assert.ok(
        listOf(name).some((o) => o.value === look[name]),
        name,
      )
    for (const [name, { min }] of Object.entries(sliders))
      assert.ok(look[name] >= min && look[name] <= 1, name)
  }
})

test('every haircut and fringe builds sound geometry on both travelers', () => {
  const styles = listOf('style')
    .map((o) => o.value)
    .filter((v) => cuts.includes(v))
  assert.equal(styles.length, cuts.length)
  for (const slot of ['male', 'female'])
    for (const style of styles)
      for (const { value: fringe } of listOf('fringe')) {
        const { geometry: g } = hairstyle(slot, {
          ...original,
          style,
          fringe,
          hairLength: 1,
          hairVolume: 1,
        })
        const p = g.attributes.position
        assert.ok(p.count > 60, `${slot} ${style} ${fringe}`)
        assert.ok(p.array.every(Number.isFinite), `${slot} ${style} ${fringe}`)
        g.dispose()
      }
})

test('neutral sliders leave the authored head exactly where it was', () => {
  for (const slot of ['male', 'female'])
    for (const point of [
      [0, 1.6, 0.1],
      [0.07, 1.55, 0.02],
    ])
      sculpt(slot, original, point).forEach((v, i) => assert.ok(Math.abs(v - point[i]) < 1e-9))
})

test('the round map repaints near its margin or on a zoom and not on every frame', () => {
  const first = tileFor(0, 0, 60)
  assert.ok(first.stale)
  const tile = { ...first, stale: false }
  assert.equal(tileFor(20, -20, 60, tile), tile)
  assert.ok(tileFor(400, 0, 60, tile).stale)
  assert.ok(tileFor(0, 0, 110, tile).stale)
})

test('a passer-by is hidden only between the lens and the traveler', () => {
  const eye = { x: 0, z: 4 },
    traveler = { x: 0, z: 0 }
  assert.ok(blocksView(eye, traveler, 0.2, 2))
  assert.ok(blocksView(eye, traveler, 0.3, 4.4))
  assert.ok(!blocksView(eye, traveler, 0, -1.5))
  assert.ok(!blocksView(eye, traveler, 2, 2))
})

test('traveler accessories meet the crown and center over the eyes', () => {
  for (const slot of ['male', 'female']) {
    for (const kind of ['ears', 'round', 'square', 'patch']) {
      const mesh = trinket(slot, kind, '#ff4422')
      mesh.geometry.computeBoundingBox()
      const { min, max } = mesh.geometry.boundingBox
      if (kind === 'ears') {
        assert.ok(min.y < 0.2 && max.y > 0.23)
      } else {
        const eye = slot === 'male' ? 0.0735 : 0.071
        // The strap extends above the patch, so measure from the lower pad edge.
        const center = kind === 'patch' ? min.y + 0.0252 : (max.y + min.y) / 2
        assert.ok(Math.abs(center - eye) < 0.002)
      }
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  }
})

test('accessories refit to both travelers without modifying the source hairstyle', () => {
  for (const slot of ['male', 'female']) {
    const scalp = scalps[slot]
    for (const style of cuts) {
      for (const size of [-1, 0, 1]) {
        const { geometry } = hairstyle(slot, {
          ...original, style, hairVolume: size, hairLength: size,
        })
        geometry.computeBoundingBox()
        const before = geometry.attributes.position.array.slice()
        for (const { value: kind } of listOf('extra')) {
          const fit = accessoryFit(scalp, kind, geometry)
          const mesh = trinket(slot, kind, '#d9a441', fit)
          if (kind === 'none') {
            assert.equal(mesh, null)
            continue
          }
          mesh.geometry.computeBoundingBox()
          const { min, max } = mesh.geometry.boundingBox
          assert.ok([...min, ...max].every(Number.isFinite))
          if (kind === 'halo') assert.ok(min.y > geometry.boundingBox.max.y)
          if (kind === 'ears') assert.ok(min.y < Math.min(...fit.ears))
          if (kind === 'headband') {
            assert.notEqual(fit.position, geometry.attributes.position)
            for (let i = 0; i < fit.position.count; i++) {
              const p = fit.position
              if (Math.abs(p.getY(i) - scalp.brow - 0.031) > 0.013) continue
              const r = Math.hypot(p.getX(i) / fit.width, (p.getZ(i) - scalp.z) / fit.depth)
              assert.ok(r < 0.99 || r > 1.74, slot + ' ' + style)
            }
          }
          mesh.geometry.dispose()
          mesh.material.dispose()
        }
        assert.deepEqual(geometry.attributes.position.array, before)
        geometry.dispose()
      }
    }
  }
})
