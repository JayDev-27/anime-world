import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three/webgpu'
import { drapeSamples } from '../scripts/inspect-cast-drape.mjs'
import { galleries, loadCast } from '../src/shared/cast/roster.js'
import { combCostume } from '../src/shared/cast/morphora-hair.js'
import { figures, prepareFigure } from '../src/shared/figure.js'
import { createAlly } from '../src/shared/guest.js'
import { corps } from '../src/world/demon-slayer/character/corps-cast.js'
import { readFigure } from './figures.js'

test('comb coordinates follow the 17 original Morphora hair meshes and preserve the skin', async () => {
  for (const id of ['naruto', 'sakura', 'itachi', 'kakashi', ...Object.keys(corps)]) {
    const { scene } = await readFigure(figures[id])
    const cloth = scene.getObjectByName('cloth')
    const { attributes, index } = cloth.geometry
    const { position, skinIndex, skinWeight, color } = attributes
    const points = position.array.slice()
    const paint = color.array.slice()
    const joints = skinIndex.array.slice()
    const weights = skinWeight.array.slice()
    combCostume(scene, id, corps)
    const { comb } = attributes
    assert.equal(comb.count, position.count, id)
    const names = cloth.skeleton.bones.map((b) => b.name)
    let fixed = 0, weighted = 0, dyed = 0
    for (let i = 0; i < comb.count; i++) {
      const k = 4 * i
      if (comb.getX(i) === 0) {
        for (let j = 0; j < 4; j++) {
          assert.equal(skinIndex.array[k + j], joints[k + j])
          assert.equal(skinWeight.array[k + j], weights[k + j])
          assert.equal(color.array[k + j], paint[k + j])
          if (j < 3) assert.equal(position.array[3 * i + j], points[3 * i + j])
        }
        continue
      }
      assert.equal(color.getW(i), 0)
      assert.equal(names[skinIndex.getX(i)], 'Head')
      assert.ok(Math.abs(1 - skinWeight.getX(i) - skinWeight.getY(i)) < 1e-6)
      if (skinWeight.getY(i)) {
        weighted++
        assert.equal(names[skinIndex.getY(i)], 'Hair')
        assert.ok(comb.getY(i) > 0.29)
      } else fixed++
      if (paint[k + 1] !== color.array[k + 1]) dyed++
      if (id === 'sakura') assert.ok(color.getZ(i) > color.getY(i), 'eye, ear or face in the comb')
      if (id === 'kakashi') assert.ok(color.getZ(i) > 0.46, 'scar in the comb')
      if (id === 'itachi') assert.ok(color.getZ(i) > color.getX(i), 'tie or nail in the comb')
    }
    assert.ok(fixed > 150 && weighted > 100, id)
    assert.equal(dyed > 0, id === 'flame')
    const coarse = scene.getObjectByName('cloth-far')
    if (coarse) assert.equal(coarse.geometry.hasAttribute('comb'), false)
    combCostume(scene, id, corps)
    assert.equal(attributes.comb, comb, 'repeat load must preserve the shared attribute')
    assert.equal(cloth.geometry.index, index)
  }
})

test('long tips lift on the actual joint while the roots stay on the head', async () => {
  await prepareFigure('nezuko', readFigure)
  const hero = createAlly('nezuko')
  try {
    const mesh = hero.actor.getObjectByName('cloth')
    const { comb, position, skinWeight } = mesh.geometry.attributes
    let tip, root
    for (let i = 0; i < comb.count; i++) {
      if (!comb.getX(i)) continue
      if (skinWeight.getY(i) === 0) root = i
      if (position.getY(i) < 0.83 && skinWeight.getY(i) > 0.75) tip = i
    }
    const pose = (pace) => {
      hero.rig.wind = { time: 0, pace }
      hero.actor.updateMatrixWorld(true)
      return [root, tip].map((i) => mesh.getVertexPosition(i, new Vector3()))
    }
    const [still, a] = pose(0), [moved, b] = pose(1.4)
    assert.ok(still.distanceTo(moved) < 1e-5)
    assert.ok(b.z < a.z - 0.035, 'long hair should trail behind the moving body')
    assert.ok(a.distanceTo(b) < 0.12)
  } finally {
    hero.dispose()
  }
})

test('the two earlier hand-sculpted cuts use the same strokes without a separate mesh per strand', () => {
  for (const id of ['sasuke', 'annie']) {
    const ally = createAlly(id)
    try {
      const materials = new Set(), clusters = []
      ally.actor.traverse((node) => {
        const comb = node.geometry?.attributes.comb
        if (comb) materials.add(node.material)
        if (comb?.array.some((v) => v !== 0)) clusters.push(node)
      })
      assert.equal(materials.size, 1)
      assert.ok(clusters.length > 0 && clusters.length <= 3)
      for (const { geometry } of clusters) {
        const { comb, position } = geometry.attributes
        assert.equal(comb.count, position.count)
        assert.ok(comb.normalized)
      }
    } finally {
      ally.dispose?.()
    }
  }
})

test('short locks follow turns while long locks trail from the shoulders at 30, 60 and 120 Hz', async () => {
  const { create } = await loadCast('frieren')
  const trace = (hz) => {
    const model = create('fern')
    try {
      const actor = model.actor
      const skin = actor.getObjectByName('Costume')
      const { skinIndex, skinWeight, uv } = skin.geometry.attributes
      const names = skin.skeleton.bones.map((joint) => joint.name)
      const trailing = names.indexOf('TrailingHair')
      const left = names.indexOf('LocksLeft')
      const head = names.indexOf('Head')
      let tail = 0, side = 0, face = 0, roots = 0
      for (let i = 0; i < uv.count; i++) {
        if (uv.getX(i) > 0) {
          assert.equal(skinIndex.getX(i), head)
          assert.equal(skinWeight.getX(i), 1)
          face++
        }
        if (uv.getX(i) > -1) continue
        if (uv.getY(i) < 0.1 && skinIndex.getX(i) === head && skinWeight.getX(i) === 1) roots++
        for (let k = 0; k < 4; k++) {
          const j = skinIndex.getComponent(i, k)
          if (skinWeight.getComponent(i, k) < 0.1) continue
          if (j === trailing) tail++
          if (j === left) side++
        }
      }
      assert.ok(tail > 100 && side > 100 && face > 1000 && roots > 100)
      const lower = skin.skeleton.bones[trailing], upper = skin.skeleton.bones[left]
      const poses = []
      for (let i = 1; i <= 3 * hz; i++) {
        const t = i / hz
        // Turn past the yaw seam, sprint, jump, land and settle.
        actor.rotation.y = ((2.84 + Math.min(t, 1) * 1.7 + Math.PI) % (2 * Math.PI)) - Math.PI
        model.animate(1 / hz, t <= 1.5 ? 7 : 0, t > 1 && t <= 1.5, -1, { land: Math.max(0, t - 1.5) })
        assert.ok(Math.abs(lower.rotation.z) < 0.18)
        if (!(i % (hz / 2))) poses.push(lower.rotation.x, lower.rotation.z, upper.rotation.y)
      }
      assert.ok(poses[0] > 0.16 && Math.abs(poses[2]) > 0.01)
      assert.ok(Math.abs(poses.at(-3)) < 0.03 && Math.abs(poses.at(-1)) < 0.001)
      return poses
    } finally {
      model.dispose()
    }
  }
  const reference = trace(60)
  for (const hz of [30, 120]) {
    const sample = trace(hz)
    sample.forEach((value, i) => assert.ok(Math.abs(value - reference[i]) < 0.006, hz + ' Hz at ' + i))
  }
})

test('a solid helmet keeps the original rig without extra hair bones', async () => {
  const { create } = await loadCast('alchemy')
  const armor = create('alphonse-elric')
  try {
    assert.equal(armor.actor.getObjectByName('LocksLeft'), undefined)
    assert.equal(armor.actor.getObjectByName('TrailingHair'), undefined)
  } finally {
    armor.dispose()
  }
})

test('long locks clear the coat, hood or wings through eight poses', async () => {
  for (const [realm, id] of [
    ['frieren', 'frieren'], ['tempest', 'milim-nava'], ['tempest', 'shion'], ['alchemy', 'edward-elric'],
    ['chainsaw', 'power'], ['bleach', 'yoruichi-shihoin'], ['bleach', 'kenpachi-zaraki'],
    ['clover', 'nacht-faust'], ['clover', 'noelle-silva'],
  ]) {
    const model = (await loadCast(realm)).create(id, false, true)
    try {
      const poses = drapeSamples(model)
      assert.equal(poses.length, 8)
      for (const { pose, hidden, checked, deepest } of poses) {
        assert.ok(checked > 100, id + ' ' + pose + ' has enough overlap to check')
        assert.equal(hidden, 0, id + ' ' + pose + ' deepest point ' + deepest.toFixed(2) + ' mm')
      }
    } finally {
      model.dispose()
    }
  }
})

test('turning, sprinting and swimming keep the locks open around the nape', async () => {
  const p = new Vector3(), q = new Vector3()
  for (const [realm, id] of [['tempest', 'milim-nava'], ['frieren', 'frieren'], ['bleach', 'yoruichi-shihoin']]) {
    const model = (await loadCast(realm)).create(id, false, true)
    try {
      const mesh = model.actor.getObjectByName('Costume')
      const { position, uv } = mesh.geometry.attributes
      const triangles = mesh.geometry.index.array
      const edges = []
      for (let i = 0; i < triangles.length; i += 3) {
        for (let j = 0; j < 3; j++) {
          const a = triangles[i + j], b = triangles[i + (j + 1) % 3]
          if (a >= b || uv.getX(a) > -1 || uv.getX(b) > -1 || position.getZ(a) > -0.08) continue
          const drop = model.eye / model.size - position.getY(a)
          if (drop < -0.1 || drop > 0.35 || Math.abs(uv.getY(a) - uv.getY(b)) < 0.005) continue
          const length = p.fromBufferAttribute(position, a).distanceTo(q.fromBufferAttribute(position, b))
          if (length >= 0.015) edges.push([a, b, length])
        }
      }
      assert.ok(edges.length > 500)
      for (const pose of ['sprint', 'turn', 'swim']) {
        const swim = pose === 'swim'
        for (let i = 0; i < 44; i++) {
          if (pose === 'turn') model.actor.rotation.y += 0.077
          model.animate(1 / 60, swim ? 4 : 8.5, false, -1, swim ? { water: { swim: 1 } } : {})
        }
        model.actor.updateMatrixWorld(true)
        const ratios = edges.map(([a, b, length]) =>
          mesh.getVertexPosition(a, p).distanceTo(mesh.getVertexPosition(b, q)) / length)
        // Small tip triangles can compress a little. No long section should
        // collapse, invert into the lock or stretch to twice its rest length.
        assert.ok(Math.min(...ratios) > 0.22, id + ' fold during ' + pose)
        assert.ok(Math.max(...ratios) < 1.8, id + ' stretch during ' + pose)
      }
    } finally {
      model.dispose()
    }
  }
})

test('pointed styles have individual crown and nape contours, including alternate cuts', async () => {
  const shapes = new Map()
  for (const group of galleries) {
    for (const hero of (await group.load()).cast) {
      for (const look of [hero, hero.alternate]) {
        if (!look?.spikes || look.coils) continue
        assert.ok(look.tufts, look.id)
        const { edge, back } = look.tufts
        assert.ok(edge.length >= 12 && back.length >= 4, look.id)
        assert.ok(edge.some(([x]) => x < -95) && edge.some(([x]) => x > 95), look.id)
        assert.ok(edge.some(([, y]) => y > 155), look.id)
        assert.ok(back.every(([, z]) => z < -55), look.id)
        const key = JSON.stringify({ edge, back })
        assert.equal(shapes.get(key) || hero.id, hero.id, look.id)
        shapes.set(key, hero.id)
      }
    }
  }
  assert.ok(shapes.size >= 25)
})
