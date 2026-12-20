import test from 'node:test'
import assert from 'node:assert/strict'
import { city, dome } from '../src/world/naruto/maps/sand/basin.js'
import { landings } from '../src/world/naruto/maps/sand/links.js'
import { design, families, masonry } from '../src/world/naruto/maps/sand/masonry.js'
import { roofShapes } from '../src/world/naruto/maps/sand/roofs.js'
import { kit } from '../src/world/naruto/maps/sand/kit.js'
import { plaster } from '../src/world/naruto/maps/sand/finish.js'
import { Scene, PerspectiveCamera } from 'three'

test('The south avenue trial and the city retain varied deterministic silhouettes', () => {
  const wards = city.filter((a) => a.kind !== undefined || a.ward !== undefined)
  const trial = wards.filter(
    (a) => Math.abs(a.x) < 40 && a.z < -140 && a.z > -440,
  )
  const profile = (a) => design(a, landings.includes(a))
  assert.equal(trial.length, 14)
  assert.ok(new Set(trial.map((a) => profile(a).family)).size >= 6)
  const designs = wards.map(profile)
  assert.deepEqual(designs, wards.toReversed().map(profile).reverse())
  for (const f of families)
    assert.ok(
      designs.some((d) => d.family === f),
      f,
    )
  assert.deepEqual(
    wards.filter((a) => profile(a).family === 'crown'),
    [dome],
  )
  assert.ok(landings.every((a) => profile(a).family === 'landing'))
  assert.ok(
    designs.filter((d) => d.family !== 'landing').length > wards.length * 0.8,
  )
})
test('Clay crowns retain their geometry and desert material across viewing distances', () => {
  const scene = new Scene(),
    shapes = roofShapes()
  const k = kit(scene, 228, undefined, null, false, 128, shapes)
  masonry(k, dome, false)
  const refine = k.finish(true)
  const roof = scene.children.find((m) => m.userData.form === 'earthen')
  const old = roof.material.customProgramCacheKey()
  plaster(scene)
  assert.notEqual(roof.material.customProgramCacheKey(), old)
  const camera = new PerspectiveCamera()
  for (const d of [5, 140, 950, 10]) {
    camera.position.set(0, 65, dome.z + d)
    refine(camera)
    assert.equal(roof.geometry, shapes.earthen)
  }
  for (const form of ['earthen', 'lancet', 'reveal']) {
    const geo = shapes[form]
    assert.ok(geo.attributes.position.array.every(Number.isFinite))
    assert.ok(geo.attributes.normal.array.every(Number.isFinite))
  }
})
