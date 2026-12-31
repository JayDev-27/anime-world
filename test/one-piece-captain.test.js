import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { loadCast } from '../src/shared/cast/roster.js'
import { castKits } from '../src/shared/combat/cast-kits.js'
import { makeProp } from '../src/shared/combat/props.js'
import { rubberEffects } from '../src/world/one-piece/character/captain-effects.js'
import { captainMotion } from '../src/world/one-piece/character/captain-poses.js'
import fit from '../src/world/one-piece/character/captain-fit.json' with { type: 'json' }

const id = 'monkey-d-luffy'
test('the fitted hat, hair and clothing are valid indexed parts of one cast skin', async () => {
  for (const { vertices, index } of Object.values(fit)) {
    assert.equal(vertices.length % 4, 0)
    assert.equal(index.length % 3, 0)
    assert.ok(index.every((i) => i >= 0 && i < vertices.length / 4))
    assert.equal(new Set(index).size, vertices.length / 4)
  }
  const { create } = await loadCast('water')
  const model = create(id, false, true)
  try {
    const costume = model.actor.getObjectByName('Costume')
    assert.equal(model.cm, 174)
    assert.ok(model.rig.jaw)
    assert.ok(model.triangles < 81000)
    const { position, skinIndex } = costume.geometry.attributes
    const top = costume.skeleton.bones.indexOf(model.rig.head)
    const brim = []
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) > 1.63 && Math.abs(position.getX(i)) > 0.22) {
        assert.equal(skinIndex.getX(i), top)
        brim.push(position.getX(i))
      }
    }
    assert.ok(Math.max(...brim) - Math.min(...brim) > 0.48)
  } finally {
    model.dispose()
  }
})

test('seven distinct clips drive connected rubber wrists through the target and back', () => {
  const clips = new Set()
  for (const attack of castKits[id])
    for (const [step] of [attack.move].flat().entries()) {
      const keys = captainMotion(attack, step)
      clips.add(JSON.stringify(keys))
      for (let i = 1; i < keys.length; i++) assert.ok(keys[i][0] > keys[i - 1][0])
      const props = []
      const run = {
        attack,
        step,
        wind: attack.wind,
        hit: attack.wind + attack.fly,
        radius: attack.radius,
        end: attack.wind + attack.fly + attack.rest,
        dir: new Vector3(0, 0, 1),
        to: new Vector3(0.4, 0.27, 7),
        hand: new Vector3(-0.24, 1.24, 0.44),
        off: new Vector3(0.22, 1.28, 0.45),
        prop: (...args) => props.push(args),
        put: () => {},
      }
      rubberEffects[attack.effect](run)
      assert.equal(props.length, [1, 8, 2, 1, 1][attack.slot])
      for (const [j, [name, start, end, draw]] of props.entries()) {
        const node = makeProp(name)
        const hand = (attack.slot === 0 ? step === 1 : j % 2) ? run.off : run.hand
        const hit = attack.slot === 1 ? end - 0.123 : run.hit
        for (const t of [start, (start + hit) / 2, hit, end - 0.001]) {
          hand.x += 0.008
          run.to.x += 0.11
          draw(0, t, node)
          node.updateMatrixWorld(true)
          const wrist = node.fore.localToWorld(new Vector3(0, 0, -0.5))
          assert.ok(wrist.distanceTo(hand) < 1e-5)
          if (t === hit) assert.ok(node.position.z > 5.8, attack.name)
          if (t === end - 0.001) assert.ok(node.position.distanceTo(hand) < 0.03)
        }
        node.traverse((o) => {
          o.geometry?.dispose()
          o.material?.dispose()
          o.skeleton?.dispose()
        })
      }
    }
  assert.equal(clips.size, 7)
})
