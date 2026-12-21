// An offline fitting exercise for the Alex V1 students. Sample in chest
// coordinates so a turn of the spine carries both arms and the bokken.
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { CylinderGeometry, Quaternion, Euler, Vector3 } from 'three'

const vector = (...a) => new Vector3(...a)
const rotation = (x, y, z = 0) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))

export function practiceForm(doc, blocks, side) {
  const nodes = doc.nodes
  const index = (name) => {
    const id = nodes.findIndex((n) => n.name === name)
    assert.ok(id >= 0, name)
    return id
  }
  const rest = (name) => vector(...nodes[index(name)].translation)
  function scale(name) {
    const [x, y, z] = nodes[index(name)].scale ?? [1, 1, 1]
    assert.ok(x === y && y === z, 'IK requires uniform scale on ' + name)
    return x
  }
  function add(values, type, bounds = false) {
    const data = new Float32Array(values)
    const size = { SCALAR: 1, VEC3: 3, VEC4: 4 }[type]
    const byteOffset = blocks.reduce((n, b) => n + b.length, 0)
    const view = doc.bufferViews.push({ buffer: 0, byteOffset, byteLength: data.byteLength }) - 1
    blocks.push(Buffer.from(data.buffer))
    const accessor = { bufferView: view, componentType: 5126, count: data.length / size, type }
    if (bounds) {
      accessor.min = Array(size).fill(Infinity)
      accessor.max = Array(size).fill(-Infinity)
      data.forEach((val, i) => {
        accessor.min[i % size] = Math.min(val, accessor.min[i % size])
        accessor.max[i % size] = Math.max(val, accessor.max[i % size])
      })
    }
    return doc.accessors.push(accessor) - 1
  }
  const primitives = []
  for (const [top, bottom, length, z, color] of [
    [0.014, 0.023, 0.84, 0.53, [0.54, 0.25, 0.082]],
    [0.061, 0.061, 0.024, 0.105, [0.32, 0.13, 0.029]],
    [0.019, 0.019, 0.32, -0.054, [0.056, 0.036, 0.024]],
  ]) {
    const g = new CylinderGeometry(top, bottom, length, 12)
      .rotateX(Math.PI / 2)
      .translate(0, 0, z)
      .toNonIndexed()
    const material =
      doc.materials.push({
        pbrMetallicRoughness: {
          baseColorFactor: [...color, 1],
          metallicFactor: 0,
          roughnessFactor: 0.68,
        },
      }) - 1
    primitives.push({
      material,
      attributes: {
        POSITION: add(g.attributes.position.array, 'VEC3', true),
        NORMAL: add(g.attributes.normal.array, 'VEC3'),
      },
    })
  }
  const mesh = doc.meshes.push({ name: 'Practice sword', primitives }) - 1
  const sword =
    nodes.push({
      name: 'Bokken',
      mesh,
      translation: [0, 0.03, 0.39],
      rotation: rotation(-0.78, 0).toArray(),
    }) - 1
  nodes[index('Chest')].children.push(sword)
  const count = 181
  const input = add(
    Array.from({ length: count }, (_, i) => i / 60),
    'SCALAR',
    true,
  )
  const tracks = new Map()
  function key(name, value, path = 'rotation') {
    const node = index(name)
    const id = node + '/' + path
    if (!tracks.has(id)) tracks.set(id, { node, path, data: [] })
    tracks.get(id).data.push(...value.toArray())
  }
  for (let i = 0; i < count; i++) {
    const ramp = (a, b) =>
      0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, (i / 2 - a) / (b - a))))
    const guard = ramp(3, 14) - ramp(18, 30)
    const lift = ramp(24, 40) - ramp(41, 50)
    const cut = ramp(41, 50) - ramp(55, 84)
    const turn = side * (0.32 * lift - 0.49 * cut - 0.17 * guard)
    key('Chest', rotation(0.13 * cut - 0.04 * lift, turn, side * (0.08 * lift - 0.07 * cut)))
    key('Head', rotation(-0.08 * cut, -turn * 0.85))
    const grip = vector(
      side * (0.044 * lift - 0.047 * cut + 0.077 * guard),
      0.035 + 0.282 * lift + 0.066 * guard - 0.038 * cut,
      0.39 + 0.092 * cut - 0.025 * guard,
    )
    const aim = rotation(
      -0.78 - 1.02 * lift + 0.88 * cut,
      side * (-0.92 * guard + 0.26 * cut - 0.19 * lift),
    )
    key('Bokken', grip, 'translation')
    key('Bokken', aim)
    for (const [s, prefix] of [
      [-1, 'Right'],
      [1, 'Left'],
    ]) {
      const shoulder = rest('UpperChest')
        .add(rest(prefix + 'Shoulder'))
        .add(rest(prefix + 'UpperArm'))
      const armScale = scale(prefix + 'UpperArm')
      const foreScale = armScale * scale(prefix + 'LowerArm')
      const handScale = foreScale * scale(prefix + 'Hand')
      const upper = rest(prefix + 'LowerArm').multiplyScalar(armScale),
        lower = rest(prefix + 'Hand').multiplyScalar(foreScale)
      // Keep the finger row parallel to the shaft and curl around its radius.
      const hand = aim.clone().multiply(rotation(-0.18 * cut, 0, -s * 0.31))
      const wrist = vector(0, 0, s < 0 ? 0 : -0.138)
        .applyQuaternion(aim)
        .add(grip)
        .sub(
          vector(-s * 0.025, -0.068, 0)
            .multiplyScalar(handScale)
            .applyQuaternion(hand),
        )
      const axis = wrist.clone().sub(shoulder),
        d = axis.length()
      const a = upper.length(),
        b = lower.length()
      assert.ok(d < a + b && d > Math.abs(a - b), 'Unreachable grip at frame ' + i)
      axis.normalize()
      const along = (d * d + a * a - b * b) / (2 * d)
      const bend = vector(s * 0.84, -1, -0.11)
      bend.addScaledVector(axis, -axis.dot(bend)).normalize()
      const elbow = bend
        .multiplyScalar(Math.sqrt(a * a - along * along))
        .addScaledVector(axis, along)
      const arm = new Quaternion().setFromUnitVectors(upper.normalize(), elbow.clone().normalize())
      const fore = new Quaternion().setFromUnitVectors(
        lower.normalize(),
        axis.multiplyScalar(d).sub(elbow).normalize(),
      )
      key(prefix + 'UpperArm', arm)
      key(prefix + 'LowerArm', arm.clone().invert().multiply(fore))
      key(prefix + 'Hand', fore.clone().invert().multiply(hand))
      key(prefix[0] + 'Thumb0', rotation(0.22, 0, -s * 0.57))
      key(prefix[0] + 'Thumb1', rotation(0.56, 0, -s * 0.42))
      for (const finger of ['Index', 'Middle', 'Ring', 'Little']) {
        const name = prefix[0] + finger

        for (let j = 0; j < 3; j++) key(name + j, rotation(0, 0, -s * (j === 0 ? 1.24 : 0.96)))
      }
    }
  }
  const animation = { name: 'Guard and return', samplers: [], channels: [] }
  for (const { node, path, data } of tracks.values()) {
    const output = add(data, path === 'rotation' ? 'VEC4' : 'VEC3')
    const sampler = animation.samplers.push({ input, output, interpolation: 'LINEAR' }) - 1
    animation.channels.push({ sampler, target: { node, path } })
  }
  doc.animations = [animation]
}
