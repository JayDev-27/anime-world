import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import { crownSprays, sprayMap } from '../src/world/attack-on-titan/maps/world/sprays.js'

test('district leaves, fir needles and distant clumps retain separate cutout coverage', () => {
  for (const [cell, expected] of [0.335, 0.302, 0.456].entries()) {
    const map = sprayMap(cell)
    assert.equal(map.generateMipmaps, false)
    assert.equal(map.mipmaps.at(-1).height, 8)
    for (const { data, width, height } of map.mipmaps) {
      assert.equal(width, height)
      let visible = 0
      let darkest = 255
      let lightest = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue
        visible++
        darkest = Math.min(darkest, data[i + 1])
        lightest = Math.max(lightest, data[i + 1])
      }
      assert.ok(Math.abs(visible / (width * height) - expected) < 0.015)
      if (width >= 128) assert.ok(lightest - darkest > 80)
    }
    map.dispose()
  }
})

test('folded crown sprays keep their central ridge, colour gradient and compact triangle budget', () => {
  for (const fir of [true, false]) {
    const crown = crownSprays(fir)
    const tip = new T.Vector3(0, 0.8, 0)
    crown.add(tip, 0.2, 0, 0, 1)
    const g = crown.build()
    const { position, color, uv } = g.attributes
    assert.equal(g.index.count / 3, 4)
    const span = new Set()
    for (let i = 0; i < position.count; i++) {
      span.add(uv.getX(i))
      if (uv.getX(i) === 0.5) assert.equal(position.getZ(i), 0)
      else assert.ok(position.getZ(i) < -0.02)
      if (uv.getY(i) === 0) assert.ok(color.getY(i) < 1)
      else assert.ok(color.getY(i) > 1)
    }
    assert.deepEqual(span, new Set([0, 0.5, 1]))
    assert.ok(g.boundingSphere.containsPoint(tip))
    g.dispose()
  }
})
