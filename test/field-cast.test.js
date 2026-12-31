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
import { fighterFraming } from '../src/shared/combat/framing.js'
import { expression } from '../src/shared/cast/portrait.js'
import { makeProp } from '../src/shared/combat/props.js'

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
  test(gallery.id + ' plays every combo beat and power, including effects and interruption', async () => {
    const actors = fighters.filter((f) => f.realm === gallery.id)
    const { cast } = await gallery.load()
    const names = ({ id, name }) => [id, name]
    const expected = cast.map(names)
    if (gallery.id === 'tempest') expected.push(['rimuru-slime', 'Rimuru Tempest'])
    if (gallery.id === 'chainsaw') expected.push(['denji-human', 'Denji'])
    assert.deepEqual(actors.map(names), expected)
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
          if (['shock', 'blackArc', 'curtain', 'roar', 'impulse', 'dismantle', 'needles',
            'drops', 'bolt', 'blossoms', 'seconds', 'cinders'].includes(attack.effect))
            assert.ok(run.pieces.some(p => p.t0 < run.wind * 0.72), attack.id + ' visible preparation')
          if (attack.effect === 'sidearm')
            assert.ok(run.pieces.filter(p => p.id === 'tether').every(p => p.t0 >= run.wind),
              attack.id + ' does not fire while aiming')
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
            if (i === 3 && run.releaseSocket)
              assert.ok(run.release.distanceTo(run[run.releaseSocket]) < 0.0001, attack.id + ' release socket')
            if (model.rig.jaw && i === 3 && (!model.selective || attack.awaken)) {
              assert.ok(model.rig.jaw.rotation.x > 0.045, attack.id + ' jaw opens at release')
              assert.equal(model.expression.speech.x, 1, attack.id + ' lip aperture')
            }
            charged ||= model.surge?.value > 0.5
            if (attack.bow && run.bowTop && i === 3) {
              const strand = run.bowTop.clone().sub(run.bowBottom)
              assert.ok(Math.abs(strand.y - 1.084 * model.size) < 0.0001, attack.id + ' bow height')
              assert.ok(Math.hypot(strand.x, strand.z) < 0.0001, attack.id + ' bow upright')
              assert.ok(run.release.distanceTo(run.off) < 0.0001, attack.id + ' bow release')
            }
            if (i === 3 && run.mouth) {
              assert.ok(run.release.distanceTo(run.mouth) < 0.001, attack.id + ' lip placement')
              assert.ok(run.release.y < run.eye.y - 0.029, attack.id + ' mouth below the eyes')
            }
            if (i === 3 && run.gourd) {
              assert.ok(run.release.distanceTo(run.gourd) < 0.001, attack.id + ' release')
              const origin = model.rig.attachments[0].worldToLocal(run.gourd.clone())
              assert.ok(origin.distanceTo(new Vector3(0, 0.494, 0)) < 0.001, 'Sand must leave the spout')
            }
            if (i === 3 && ['tigerSeal', 'oilSeal', 'bristle'].includes(attack.motion)) {
              const [r, l] = model.rig.limbs.map(({ s, hand }) =>
                hand.localToWorld(new Vector3(-s * 0.042, -0.142, 0.002)))
              const distance = r.distanceTo(l)
              assert.ok(distance > 0.002 && distance < 0.025, attack.id + ' hand seal gap ' + distance)
            }
            if (i === 3 && run.leftProng) {
              const width = run.leftProng.distanceTo(run.rightProng)
              assert.ok(Math.abs(width - 0.246 * model.size) < 0.0001, attack.id + ' sling width')
              assert.ok(run.release.distanceTo(run.tip) < 0.0001, attack.id + ' sling release')
            }
            if (i === 3 && run.jawEdge && !attack.slot && step === 0) {
              const skin = actor.getObjectByName('Costume')
              const p = new Vector3()
              let distance = Infinity
              for (let k = 0; k < skin.geometry.attributes.position.count; k++) {
                skin.getVertexPosition(k, p).applyMatrix4(skin.matrixWorld)
                distance = Math.min(p.distanceTo(run.jawEdge), distance)
              }
              assert.ok(distance < 0.002, 'tip must touch the mouth blade, distance ' + distance)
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
        if (model.expression) {
          const active = !model.selective || !!attack.awaken
          assert.equal(model.expression.offset.x, Number(active), attack.id + ' face focus')
          if (active) assert.equal(model.expression.offset.y, 0, 'Eyes stay open during a gesture')
        }
        const costume = actor.getObjectByName('Costume')
        const layers = costume.geometry.userData.layers
        const layer = layers?.fold ?? layers?.[attack.gesture]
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
        if (model.expression) assert.equal(model.expression.offset.x, 0, attack.id + ' clear face focus')
        if (model.rig.jaw) {
          assert.equal(model.rig.jaw.rotation.x, 0, attack.id + ' interrupted jaw')
          assert.equal(model.expression.speech.x, 1, attack.id + ' rest mouth')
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

test('wide fighters leave room for aim on an open arm without slipping into cover', async () => {
  await prepareFighter('jinbe')
  const model = fighterModel('jinbe')
  const camera = new PerspectiveCamera(58, 16 / 9, 0.029, 280)
  const frame = fighterFraming()
  const origin = new Vector3(0, 2.67, 4)
  const sweep = (strength, steady, obstacle, aspect = 16 / 9) => {
    camera.aspect = aspect
    camera.position.copy(origin)
    camera.lookAt(0, 1.34, 0)
    return { ...frame(camera, model, 1 / 60, strength, steady, obstacle) }
  }
  const clear = () => false
  try {
    const idle = sweep(0, false, clear)
    assert.ok(idle.tilt > 0 && idle.widen > 0 && idle.offset === 0)
    let previous = 0
    for (let i = 0; i < 75; i++) {
      const { offset } = sweep(1, false, clear)
      assert.ok(offset >= previous && offset <= 2.47)
      assert.ok(camera.position.distanceTo(origin) <= offset + 0.0001)
      previous = offset
    }
    assert.ok(previous > 2.25)
    const wall = (x, z) => x > 0.53 && z > 3.2
    for (let i = 0; i < 20; i++) assert.equal(sweep(1, false, wall).offset, 0)
    assert.equal(sweep(1, false, (x, z) => z > 1.95 && z < 2.42 && x > 0.13).offset, 0)
    for (let i = 0; i < 90; i++) sweep(1, false, clear, 0.52)
    assert.ok(camera.position.x > 0.4 && camera.position.x < 0.83)
    assert.equal(sweep(1, true, clear).offset, 0)
    assert.equal(sweep(1, false, undefined).offset, 0)
    assert.deepEqual(camera.position, origin)
  } finally { model.dispose() }
})

test('the growth form keeps both front hooves on the impact plane at different animation phases', () => {
  const form = makeProp('heavy-hoof')
  const mesh = form.children.find((m) => m.isSkinnedMesh)
  const p = new Vector3()
  const { position, skinIndex } = mesh.geometry.attributes
  try {
    for (const t of [0, 0.33, 1.58, 1.73, 3.49]) {
      const low = [Infinity, Infinity]
      form.pose(t, 0, 1, 1)
      form.updateMatrixWorld(true)
      for (let i = 0; i < position.count; i++) {
        mesh.getVertexPosition(i, p)
        assert.ok(p.y >= -0.001, 'ground penetration at ' + t)
        if (p.z < 2.9 || p.z > 3.65 || !skinIndex.getX(i)) continue
        const side = p.x < 0 ? 0 : 1
        low[side] = Math.min(low[side], p.y)
      }
      assert.ok(low.every((y) => Math.abs(y) < 0.001), 'impact height ' + low)
    }
  } finally {
    mesh.skeleton.dispose()
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
})

test('blink poses are staggered, deterministic and interrupted by a technique', () => {
  const times = (id) => {
    const face = expression(id)
    const stamps = []
    for (let i = 0; i <= 1200; i++) {
      face.update(i / 60)
      if (face.offset.y === 2) stamps.push(i)
    }
    assert.ok(stamps.length > 8 && stamps.length < 51)
    face.focus(true)
    face.update(24)
    assert.deepEqual(face.offset.toArray(), [1, 0])
    face.focus(false)
    assert.deepEqual(face.offset.toArray(), [0, 0])
    return stamps
  }
  assert.deepEqual(times('gaara'), times('gaara'))
  assert.notDeepEqual(times('neji-hyuga'), times('hinata-hyuga'))
})

test('pressure points double through six sets, and shadow follows the sampled hillside', () => {
  const pulses = makeProp('palm-grid')
  const data = pulses.geometry.attributes.contact
  assert.equal(pulses.geometry.instanceCount, 64)
  const counts = [0, 0, 0, 0, 0, 0]
  for (let i = 0; i < data.count; i++) counts[Math.floor(data.getW(i) * 6 + 0.0001)]++
  assert.deepEqual(counts, [2, 2, 4, 8, 16, 32])
  const path = makeProp('shadow-tape')
  const hill = (d) => 0.12 * d + Math.sin(0.5 * d)
  path.fit({ from: new Vector3(5, 7, 9), span: 17, at: (d) => ({ y: hill(d) + 7 }) })
  path.pose(1, 1)
  const pos = path.geometry.attributes.position
  for (let i = 1; i < pos.count; i += 3)
    assert.ok(Math.abs(pos.getY(i) - hill(pos.getZ(i)) - 0.042) < 0.001)
  assert.equal(path.geometry.drawRange.count, path.geometry.index.count)
  for (const prop of [pulses, path]) {
    prop.geometry.dispose()
    prop.material.dispose()
  }
})

test('a new party leader releases the previous jaw and returns the chin to rest', async () => {
  const scene = new Scene()
  const scope = new globalThis.AbortController()
  const fx = untilAborted(scope.signal, () => stage(scene, false))
  const actors = []
  try {
    for (const id of ['edward-elric', 'winry-rockbell']) {
      await prepareFighter(id)
      const model = fighterModel(id)
      actors.push(model)
      scene.add(model.actor)
      model.actor.updateMatrixWorld(true)
    }
    const [edward, winry] = actors
    const camera = new PerspectiveCamera()
    const wear = (model) => ({ root: model.actor, rig: bones(model.rig) })
    const skin = edward.actor.getObjectByName('Costume')
    const { uv, position, skinIndex, skinWeight } = skin.geometry.attributes
    const jaw = skin.skeleton.bones.indexOf(edward.rig.jaw)
    let chin = -1
    for (let i = 0; i < position.count; i++) {
      if (skinIndex.getY(i) !== jaw || skinWeight.getY(i) === 0) continue
      assert.ok(uv.getX(i) > 0, 'Only the painted face can move with the jaw')
      if (chin === -1 || position.getY(i) < position.getY(chin)) chin = i
    }
    assert.ok(chin >= 0)
    const at = () => {
      edward.actor.updateMatrixWorld(true)
      return skin.getVertexPosition(chin, new Vector3())
    }
    const before = at()
    const move = castKits[edward.id][1]
    fx.play(move, { from: new Vector3(), to: new Vector3(0, 0, 6), yaw: 0, floor: () => 0 })
    fx.draw(move.wind, camera, wear(edward))
    assert.ok(at().y < before.y - 0.003)
    fx.draw(0.001, camera, wear(winry))
    assert.equal(winry.expression.offset.x, 0)
    assert.equal(edward.expression.offset.x, 0)
    assert.equal(edward.rig.jaw.rotation.x, 0)
    assert.ok(at().distanceTo(before) < 1e-6)
  } finally {
    scope.abort()
    for (const model of actors) model.dispose()
  }
})
