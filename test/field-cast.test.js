import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Scene, Vector3 } from 'three/webgpu'
import { prepareFighter, fighterModel } from '../src/shared/cast/playable.js'
import { galleries } from '../src/shared/cast/roster.js'
import { fighters } from '../src/shared/cast/techniques.js'
import { castKits } from '../src/shared/combat/cast-kits.js'
import { bones, stage } from '../src/shared/combat/stage.js'
import { strike, lengthOf } from '../src/shared/combat/poses.js'
import { activeAlly, party, setParty, setAlly, unlocked } from '../src/shared/allies.js'
import { untilAborted } from '../src/shared/realm-life.js'
import { mount, mounted } from '../src/shared/cast/anchors.js'

test('free-roam appearances never create a story bond or enlarge a party', () => {
  const members = fighters.map(({ id }) => id)
  const story = () => ({ data: { bonds: Object.fromEntries(members.map((id) => [id, 2])) } })
  assert.equal(unlocked(story, true).size, 0)
  assert.deepEqual(setParty(members), members.slice(0, 4))
  setAlly(members[0])
  assert.equal(activeAlly(), party()[0])
  setAlly(null)
})

test('a stale model release cannot detach the next fighter from a moving rig', () => {
  const root = new Group(), current = {}
  const stale = mount(root, {})
  const release = mount(root, current)
  stale()
  assert.equal(mounted(root), current)
  release()
  assert.equal(mounted(root), undefined)
})

for (const gallery of galleries) {
  if (!fighters.some((f) => f.realm === gallery.id)) continue
  test(gallery.id + ' plays every combo beat and power, including effects and interruption', async () => {
    const actors = fighters.filter((f) => f.realm === gallery.id)
    const { cast } = await gallery.load()
    const names = ({ id, name }) => [id, name]
    assert.deepEqual(actors.map(names), cast.map(names))
    const scene = new Scene()
    const camera = new PerspectiveCamera()
    camera.position.set(2, 4, 7)
    const scope = new globalThis.AbortController()
    const fx = untilAborted(scope.signal, () => stage(scene, false))
    const root = scene.getObjectByName('Combat effects')
    const from = new Vector3(8, 4, 12), to = new Vector3(8, 4, 17)
    const aim = { from, to, yaw: 0, floor: () => 4 }
    for (const { id } of actors) {
      await prepareFighter(id)
      const model = fighterModel(id)
      assert.equal(model.id, id)
      assert.equal(model.contact.visible, false)
      const actor = model.actor
      const body = { root: actor, rig: bones(model.rig) }
      scene.add(actor)
      const kit = castKits[id]
      assert.equal(kit.length, 5)
      for (const attack of kit) {
        assert.ok(attack.cool > 0 && attack.fly >= 0 && attack.rest > 0)
        const clips = [attack.move].flat()
        if (!attack.slot) assert.ok(clips.length >= 3)
        for (const [step, key] of clips.entries()) {
          const run = fx.play(attack, { ...aim, step })
          assert.ok(run.pieces.length, attack.id)
          assert.ok(lengthOf(key) >= run.hit)
          let charged = false
          let shown = false
          for (let i = 0; i < 8; i++) {
            const age = run.wind * [0.12, 0.45, 0.81, 1][i] ||
              [run.wind + (run.hit - run.wind) * 0.5, run.hit + 0.04,
                run.hit + attack.rest * 0.45, run.end + 0.13][i - 4]
            const dt = age - run.age
            actor.position.copy(from)
            model.animate(Math.min(dt, 1 / 30), 0)
            const pose = strike(body.rig, key, Math.min(age, lengthOf(key)))
            actor.rotation.y = pose.spin * 2 * Math.PI
            actor.position.y += pose.lift
            actor.updateMatrixWorld(true)
            fx.draw(dt, camera, body)
            charged ||= model.surge?.value > 0.5
            if (attack.bow && run.bowTop && i === 3) {
              const strand = run.bowTop.clone().sub(run.bowBottom)
              assert.ok(Math.abs(strand.y - 1.084 * model.size) < 0.0001, attack.id + ' bow height')
              assert.ok(Math.hypot(strand.x, strand.z) < 0.0001, attack.id + ' bow upright')
              assert.ok(run.release.distanceTo(run.off) < 0.0001, attack.id + ' bow release')
            }
            if (model.otherTip && i === 3) {
              const long = run.hand.distanceTo(run.tip)
              const short = run.off.distanceTo(run.otherTip)
              assert.ok(short > 0 && short < long, attack.id + ' distinct blade lengths')
            }
            for (const node of root.children) {
              shown ||= node.visible
              node.updateMatrix()
              assert.ok(node.matrix.elements.every(Number.isFinite), attack.id + ' effect placement')
              for (const value of Object.values(node.userData.fx || {})) {
                if (typeof value === 'number') assert.ok(Number.isFinite(value), attack.id + ' shader')
                if (value.isColor) assert.ok(value.toArray().every(Number.isFinite), attack.id + ' color')
              }
            }
            for (const v of [run.hand, run.off, run.heel, run.toe, run.eye])
              assert.ok(v.toArray().every(Number.isFinite), id + ' attachment')
          }
          assert.ok(shown, attack.id)
          assert.equal(charged, !!attack.surge, attack.id)
          assert.equal(fx.runs.size, 0)
          assert.equal(root.children.length, 0)
        }
        fx.play(attack, aim)
        fx.draw(attack.wind * 0.65, camera, body)
        const costume = actor.getObjectByName('Costume')
        const layers = costume.geometry.userData.layers
        const layer = layers?.fold
        if (attack.reveal) {
          assert.ok(model.uncover, attack.id)
          const amount = costume.morphTargetInfluences[layer]
          assert.ok(amount > 0.5 && amount <= 1, attack.id + ' uncover')
          assert.equal(actor.getObjectByName('Ink').morphTargetInfluences[layer], amount)
          if (attack.gesture) assert.ok(attack.gesture in layers)
          for (const [key, index] of Object.entries(layers)) {
            const expected = key === 'fold' || key === attack.gesture ? amount : 0
            assert.equal(costume.morphTargetInfluences[index], expected)
            assert.equal(actor.getObjectByName('Ink').morphTargetInfluences[index], expected)
          }
        }
        if (attack.rev) {
          const blade = actor.getObjectByName('Costume').morphTargetInfluences[0]
          const edge = actor.getObjectByName('Ink').morphTargetInfluences[0]
          assert.ok(blade > 0 && blade < 1, attack.id + ' chain pitch')
          assert.equal(edge, blade, attack.id + ' ink and saw phase')
        }
        fx.clear()
        for (const layer of Object.values(layers || {})) {
          assert.equal(costume.morphTargetInfluences[layer], 0, 'Clothing reset ' + attack.id)
          assert.equal(actor.getObjectByName('Ink').morphTargetInfluences[layer], 0)
        }
        assert.equal(fx.hiding, false)
        assert.equal(model.surge?.value ?? 0, 0, 'Surge reset ' + attack.id)
        assert.equal(root.children.length, 0)
      }
      model.dispose()
    }
    scope.abort()
    assert.equal(root.parent, null)
  })
}

test('Arise borrows two moving shadows and returns them on interruption or exit', async () => {
  const scene = new Scene()
  const scope = new globalThis.AbortController()
  const fx = untilAborted(scope.signal, () => stage(scene, false))
  const before = party()
  await prepareFighter('sung-jinwoo')
  const hero = fighterModel('sung-jinwoo')
  const body = { root: hero.actor, rig: bones(hero.rig) }
  const attack = castKits['sung-jinwoo'][4]
  const view = new PerspectiveCamera()
  const from = new Vector3(0, 0, 0), to = new Vector3(0, 0, 8)
  let models
  for (let i = 0; i < 2; i++) {
    const run = fx.play(attack, { from, to, yaw: 0, floor: (x) => x < 0 ? 1.2 : 0.3 })
    fx.draw(attack.wind, view, body)
    const pair = hero.summons.map((id) => scene.getObjectByName(id))
    assert.ok(pair[0].position.x < 0 && pair[1].position.x > 0)
    assert.ok(pair[0].position.y > 1 && pair[1].position.y < 0.6)
    const z = pair.map((m) => m.position.z)
    fx.draw(run.hit - run.age, view, body)
    assert.ok(pair.every((m, j) => m.position.z > z[j]))
    if (i) assert.ok(pair.every((m, j) => models[j] === m))
    models = pair
    fx.clear()
    assert.ok(pair.every((m) => m.parent === null))
  }
  let released = 0
  for (const m of models) m.getObjectByName('Costume').geometry.addEventListener('dispose', () => released++)
  scope.abort()
  assert.equal(released, 2)
  assert.deepEqual(party(), before)
  hero.dispose()
})
