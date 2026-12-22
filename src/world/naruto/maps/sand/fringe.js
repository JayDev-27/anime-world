import * as T from 'three'
import { random } from '../../../../shared/math.js'
import { kit } from './kit.js'
import { drift } from './west.js'
import { relief } from './basin.js'

const terrain = (x, z) => (z < 397 ? drift(x, z - 180) : relief(x, z))
const trees = [],
  rocks = []
const rng = random(5917)
for (const s of [-1, 1]) {
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 7; i++) {
      const x = s * (4.9 + j * 4.1 + rng() * 1.5)
      const z = 381 + i * 3.85 + 1.3 * rng()
      trees.push({ x, z, r: 0.31 + rng() * 0.28, h: 4.5 + rng() * 4.6 })
    }
  for (let i = 0; i < 6; i++) {
    const x = s * (6.7 + 1.2 * rng()),
      z = 367 + i * 2.08
    rocks.push({
      x,
      z,
      r: 2.31 + rng() * 0.67,
      h: 2.7 + Math.sin(i * 0.63) * 4.7 + rng() * 1.8,
    })
  }
}
export function fringeBlocked(x, z) {
  if (z < 363 || z > 408 || Math.abs(x) < 3 || Math.abs(x) > 24) return false
  return (
    rocks.some((a) => (a.x - x) ** 2 + (a.z - z) ** 2 < (a.r + 0.34) ** 2) ||
    trees.some((a) => (a.x - x) ** 2 + (a.z - z) ** 2 < (a.r + 0.44) ** 2)
  )
}
export function fringe(scene) {
  const group = new T.Group(),
    clock = { value: 0 },
    k = kit(group, 413, clock, 28)
  scene.add(group)
  for (const { x, z, r, h } of trees) {
    k.origin(x, terrain(x, z), z, k.rand() * 6)
    const bark = k.pick([0x603927, 0x573b2b, 0x795037])
    k.post(bark, 0, h * 0.45 - 0.3, 0, r * 1.84, h * 0.9 + 1, r * 1.85)
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4,
        u = Math.sin(a),
        v = Math.cos(a)
      k.beam(bark, [0, 1.06, 0], [u * 1.33, -0.26, v * 1.33], r * 0.76)
      const y = h * (0.69 + i * 0.073)
      k.beam(bark, [0, y - 1.53, 0], [u * 1.82, y + 0.39, v * 1.82], r * 0.58)
      if (i % 2 === 0)
        k.part(
          'grove',
          k.pick([0x597b3b, 0x819849, 0x436941, 0x6c8839]),
          u * 1.35,
          y - 0.91,
          v * 1.35,
          2.35,
          2.75,
          2.25,
          a,
        )
    }
    k.part('grove', 0x95a749, 0, h - 0.73, 0, 2.39, 2.6, 2.26)
    k.ball(0x94834b, 0, -0.24, 0, 4.9, 0.88, 4.6)
    for (let i = 0; i < 14; i++) {
      const u = k.rand() * 3 - 1.5,
        v = k.rand() * 3 - 1.5
      k.part(
        'cone',
        k.pick([0xa9ab4f, 0x698339, 0x768838]),
        u,
        0.24,
        v,
        0.28,
        0.54 + k.rand() * 0.85,
        0.19,
        i,
        0,
        0.51,
      )
    }
  }
  for (const { x, z, r, h } of rocks) {
    k.origin(x, terrain(x, z), z)
    for (let i = 0; i < 10; i++) {
      const w = r * (2 - i * 0.095) + k.rand() * 0.32
      k.part(
        'post',
        i % 4 === 2 ? 0x9f5736 : i % 2 ? 0xd7925f : 0xbc7345,
        0,
        i * h * 0.1 - 0.23,
        0,
        w,
        h * 0.14 + 0.34,
        w * 0.93,
        i * 0.069,
        0.043,
      )
    }
    for (let i = 0; i < 8; i++) {
      const u = k.rand() * r * 2 - r,
        v = k.rand() * 4 - 2
      k.part(
        'pebble',
        0xbd8053,
        u,
        terrain(x + u, z + v) - terrain(x, z),
        v,
        0.7 + k.rand(),
        1.24,
        1.18,
        i,
      )
    }
  }
  k.origin()
  for (const s of [-1, 1])
    for (let i = 0; i < 52; i++) {
      const x = s * (2.89 + k.rand() * 0.61),
        z = 364 + i * 0.62
      k.part(
        'pebble',
        i % 3 ? 0xc28c58 : 0x956644,
        x,
        0.024,
        z,
        0.24 + k.rand() * 0.3,
        0.1 + k.rand() * 0.17,
        0.47,
        i,
      )
    }
  const center = new T.Vector3(0, 0, 383)
  const refine = k.finish(true)
  return (camera, time) => {
    clock.value = time
    group.visible = camera.position.distanceToSquared(center) < 315 ** 2
    if (group.visible) refine(camera)
  }
}
