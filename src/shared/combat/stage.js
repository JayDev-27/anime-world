import { Color, Euler, Group, MathUtils, Matrix4, Quaternion, Vector3 } from 'three/webgpu'
import { locate, mounted, rollGrip } from '../cast/anchors.js'
import { fighterModel } from '../cast/playable.js'
import { createAlly } from '../guest.js'
import { onRealmExit } from '../realm-life.js'
import { effects } from './effects.js'
import { sheathPose, unsheathed } from './katana.js'
import { defaults, forget, gain, kinds, piece } from './paints.js'
import { lengthOf, strike } from './poses.js'
import { carried, makeProp } from './props.js'

// Every rig in the game under one set of names.
export const bones = (rig) => ({
  beast: !!rig.action,
  hips: rig.hips ?? rig.hip,
  chest: rig.chest ?? rig.body,
  head: rig.head,
  limbs: rig.limbs.map((l) => ({
    s: l.s,
    arm: l.arm,
    fore: l.fore ?? l.elbow,
    thigh: l.thigh,
    knee: l.knee ?? l.shin,
    foot: l.foot,
  })),
})

const grip = new Quaternion().setFromEuler(new Euler(0.86, 0, 0))
const turn = new Quaternion(),
  hip = new Matrix4(),
  spot = new Vector3(),
  hang = new Quaternion(),
  unit = new Vector3()

// Runs the effects of any number of attacks. It knows nothing about keys,
// cooldowns or enemies, so a duel or a cutscene can use it as well.
// Only the traveler's own stage may say whether their sword is drawn.
export function stage(scene, traveler = true, preferences = { flashes: true }) {
  const root = new Group()
  root.name = 'Combat effects'
  // A held backdrop must not freeze these.
  root.userData.live = true
  scene.add(root)
  const free = new Map(),
    runs = new Set(),
    guests = new Map(),
    clones = []
  let camera,
    body,
    rollingGrip = null,
    posedHands = null,
    focused = null,
    surge = null,
    uncover = null,
    beast = null,
    hiding = 0,
    warming = [],
    // The run whose sword is in the hand. A combo passes it on.
    armed = null

  const make = (id) => (id.startsWith('prop:') ? makeProp(id.slice(5)) : piece(id))
  function take(id) {
    const node = free.get(id)?.pop() ?? make(id)
    if (node.userData.fx) node.userData.fx = defaults()
    node.position.set(0, 0, 0)
    node.rotation.set(0, 0, 0, 'XYZ')
    node.scale.setScalar(1)
    node.visible = true
    root.add(node)
    return node
  }
  function give(id, node) {
    node.removeFromParent()
    if (!free.has(id)) free.set(id, [])
    free.get(id).push(node)
  }
  function clone(i) {
    if (!clones[i]) {
      const hero = createAlly('naruto')
      // Effect actors never enter the list of targetable residents.
      hero.actor.userData.cloneOf = 'naruto'
      clones[i] = { hero, rig: bones(hero.rig), size: hero.actor.scale.clone(), owner: null }
    }
    return clones[i]
  }

  // Summons borrow the already loaded realm library. Keep the two actors
  // separate from the party so switching, cooldowns and saves stay intact.
  function summon(id) {
    if (!guests.has(id)) {
      const model = fighterModel(id)
      model.contact.visible = true
      guests.set(id, { model, rig: bones(model.rig) })
    }
    return guests.get(id)
  }

  // Build and draw everything a character needs before it is asked for.
  const known = new Set()
  function warm(ids) {
    const show = (node) => {
      node.position.set(0, -60, 0)
      node.scale.setScalar(0.001)
      root.add(node)
      return node
    }
    const add = (id) => {
      const node = show(take(id))
      if (node.userData.fx) node.userData.fx.alpha = 0
      warming.push(() => give(id, node))
    }
    if (!known.has('pieces')) {
      known.add('pieces')
      kinds.forEach(add)
    }
    for (const id of ids) {
      if (known.has(id)) continue
      known.add(id)
      for (const name of carried[id] ?? []) add('prop:' + name)
      if (id === 'naruto')
        for (const i of [0, 1]) {
          const slot = clone(i)
          const { actor } = slot.hero
          if (slot.owner) continue
          show(actor)
          warming.push(() => {
            if (slot.owner) return
            actor.removeFromParent()
            actor.scale.copy(slot.size)
          })
        }
    }
    let left = 4
    const { length } = warming
    warm.tick = () => {
      if (--left > 0) return
      warming.splice(0, length).forEach((done) => done())
      if (!warming.length) warm.tick = null
    }
  }

  function play(attack, { from, to, yaw, step = 0, wind = attack.wind, fly = attack.fly, floor }) {
    const pieces = []
    const s = {
      attack,
      id: attack.id,
      color: attack.color,
      radius: attack.radius,
      step,
      wind,
      hit: wind + fly,
      end: wind + fly + attack.rest,
      yaw,
      dir: new Vector3(Math.sin(yaw), 0, Math.cos(yaw)),
      from: from.clone(),
      to: to.clone(),
      span: Math.max(0.1, Math.hypot(to.x - from.x, to.z - from.z)),
      feet: from.clone(),
      hand: from.clone().setY(from.y + 1.2),
      off: from.clone().setY(from.y + 1.2),
      palms: from.clone().setY(from.y + 1.2),
      tip: from.clone().setY(from.y + 1.9),
      otherTip: from.clone().setY(from.y + 1.2),
      heel: from.clone(),
      toe: from.clone(),
      scale: 1,
      eye: from.clone().setY(from.y + 1.6),
      seed: Math.random() * 40,
      soil: new Color('#7d6248'),
      age: 0,
      fell: false,
      put(kind, t0, t1, draw) {
        pieces.push({ id: kind, t0, t1, draw })
      },
      prop(name, t0, t1, draw) {
        pieces.push({ id: 'prop:' + name, t0, t1, draw })
      },
      // `worn` is for a weapon that also hangs on the body. It leaves its place
      // there, and the next attack takes it over.
      hold(name, t0, t1, left = false, worn = false, pitch) {
        const tilt = pitch === undefined ? grip : new Quaternion().setFromEuler(new Euler(pitch, 0, 0))
        if (worn) armed = s
        s.prop(name, t0, t1, (u, _, m) => {
          if (!body) return
          if (worn) {
            m.visible = armed === s && !!body.root.visible
            if (!m.visible) return
          }
          const { fore } = body.rig.limbs.find((l) => l.s < 0 !== left)
          m.position.copy(left ? s.off : s.hand)
          m.quaternion.copy(fore.getWorldQuaternion(turn)).multiply(tilt)
          m.scale.setScalar(worn ? 1 : Math.min(1, u * 14, (1 - u) * 14))
        })
        pieces.at(-1).saber = worn
      },
      // A sword drawn from the hip and put back there, in one movement.
      saber(name, t0, t1) {
        const drawn = !!armed
        armed = s
        s.prop(name, t0, t1, (u, age, m) => {
          m.visible = armed === s && !!body?.root.visible
          if (!m.visible) return
          const { fore } = body.rig.limbs.find((l) => l.s < 0)
          m.position.copy(s.hand)
          m.quaternion.copy(fore.getWorldQuaternion(turn)).multiply(grip)
          const out = drawn ? 1 : MathUtils.smoothstep(age, t0, t0 + 0.07)
          const back = MathUtils.smoothstep(age, t1 - 0.2, t1 - 0.02)
          const held = out * (1 - back)
          if (held === 1) return
          sheathPose(body.rig.hips, hip).decompose(spot, hang, unit)
          m.position.lerpVectors(spot, m.position, held)
          m.quaternion.slerpQuaternions(hang, m.quaternion, held)
        })
        pieces.at(-1).saber = true
      },
      summon(id, t0, t1, draw) {
        const { model, rig } = summon(id)
        pieces.push({ t0, t1,
          start() { root.add(model.actor) },
          stop() { model.actor.removeFromParent() },
          draw(u, age, dt) { draw(model, rig, u, age, dt, floor) },
        })
      },
      clone(i, t0, t1, side, move, late = 0) {
        const slot = clone(i)
        const { hero, rig } = slot
        const { actor } = hero
        // Stand outside the caster's central swing, closing from the flanks.
        // Rasengan's helper stays a step behind the striking hand.
        const spot = (m) => {
          const approach = move === 'seals' ? 0 : MathUtils.smoothstep(s.age, t0, s.hit)
          const forward = -0.24 + approach * 0.49
          const gap = side * (1.16 - approach * 0.17)
          m.copy(s.feet)
          m.x += s.dir.x * forward - s.dir.z * gap
          m.z += s.dir.z * forward + s.dir.x * gap
          const y = floor?.(m.x, m.z, m.y)
          if (Math.abs(y - m.y) < 0.35) m.y = y
        }
        pieces.push({
          t0,
          t1,
          start() {
            slot.owner = s
            actor.scale.copy(slot.size)
            root.add(actor)
          },
          stop() {
            if (slot.owner !== s) return
            slot.owner = null
            actor.removeFromParent()
          },
          draw(u, age, dt) {
            if (slot.owner !== s) return
            spot(actor.position)
            const dx = s.to.x - actor.position.x, dz = s.to.z - actor.position.z
            // If a target dashes past, finish the strike forward. Never
            // turn a copy through its owner to track somebody behind them.
            const front = dx * s.dir.x + dz * s.dir.z
            actor.rotation.set(0, front > 0.35 ? Math.atan2(dx, dz) : yaw + side * 0.58, 0)
            actor.visible = age - t0 > 0.05
            hero.animate(dt, 0, false, -1, { water: { swim: 0, damp: 0, line: actor.position.y } })
            const whole = lengthOf(move)
            actor.position.y += strike(
              rig,
              move,
              Math.min(age - t0 + late, whole - 0.25),
              whole,
            ).lift
          },
        })
        for (const t of [t0, t1 - 0.08])
          s.put('flame', t, t + 0.42, (u, _, m, f) => {
            spot(m.position)
            Object.assign(f, {
              spread: 0.4,
              rise: 1.5,
              size: 0.95,
              alpha: 0.2 * Math.min(1, u * 9) * (1 - u),
            })
            f.tone.set('#d9d3c8')
            f.edge.set('#ffffff')
          })
      },
      // The controller hides the body after the realm's own camera has run.
      fadeBody(t0, t1) {
        pieces.push({ t0, t1, start: () => hiding++, draw() {}, stop: () => hiding-- })
      },
      face: (m) => camera && m.quaternion.copy(camera.quaternion),
      at(distance, side = 0) {
        const x = s.from.x + s.dir.x * distance + s.dir.z * side,
          z = s.from.z + s.dir.z * distance - s.dir.x * side
        return new Vector3(x, floor ? floor(x, z, s.from.y) : s.from.y, z)
      },
      stop() {
        for (const p of pieces) hide(p)
        runs.delete(s)
        if (armed === s) armed = null
      },
    }
    s.pieces = pieces
    effects[attack.id](s)
    runs.add(s)
    return s
  }
  function hide(p) {
    if (!p.live) return
    p.live = false
    if (p.stop) p.stop()
    else give(p.id, p.node)
    p.node = null
  }

  const hand = (limb, v) => limb.fore.localToWorld(v.set(0, -0.36, 0.03))
  // After the body has its pose for this frame.
  function draw(dt, view, wearer) {
    camera = view
    body = wearer
    gain.value = preferences.flashes ? 1 : 0.45
    warm.tick?.()
    const model = body && mounted(body.root)
    if (traveler && model?.summons) {
      // Fit one ally per frame while the player is idle, before the release.
      const next = model.summons.find((id) => !guests.has(id))
      if (next) summon(next)
    }
    let active
    if (rollingGrip && (rollingGrip !== model || !runs.size)) resetGrip()
    if (model?.poseHands || model?.expression || model?.grip || model?.rig?.action || model?.surge || model?.crank || model?.uncover)
      for (const run of runs) {
        // A projectile may outlive its caster. Never transfer the previous
        // grip, expression or release socket to the incoming fighter.
        if (model.expression && run.attack.hero !== model.id) run.loose = true
        if (!run.loose) active = run
      }
    if (posedHands && (posedHands !== model?.poseHands || !active)) {
      posedHands(null)
      posedHands = null
    }
    if (active && model.poseHands) {
      posedHands = model.poseHands
      posedHands(active, active.age + dt)
    }
    const face = active && (!model.selective || active.attack.awaken) &&
      active.age + dt < active.hit + 0.29 ? model.expression : null
    if (face !== focused) {
      focused?.focus(false)
      focused = face
      focused?.focus(true)
    }
    face?.articulate?.(active.age + dt, active.wind, active.hit)
    if (model?.crank && active?.attack.rev) {
      const pedal = 1 - MathUtils.smoothstep(active.age, active.hit, active.hit + 0.45)
      model.crank(dt * active.attack.rev * pedal)
    }
    if (uncover && (uncover !== model?.uncover || !active?.attack.reveal)) resetCover()
    if (model?.uncover && active?.attack.reveal) {
      uncover = model.uncover
      const t = active.age + dt
      uncover(MathUtils.smoothstep(t, 0, Math.min(0.38, active.wind * 0.76)) *
        (1 - MathUtils.smoothstep(t, active.hit + 0.08, active.hit + 0.49)), active.attack.gesture)
    }
    if (surge && (surge !== model?.surge || !active?.attack.surge)) resetSurge()
    if (model?.surge && active?.attack.surge) {
      surge = model.surge
      const t = active.age + dt
      surge.value = MathUtils.smoothstep(t, 0, active.wind * 0.61) *
        (1 - MathUtils.smoothstep(t, active.hit + 0.12, active.hit + 0.44))
    }
    if (beast && (model !== beast || !active)) {
      beast.rig.action(null)
      beast = null
    }
    if (active && model.rig?.action) {
      beast = model
      beast.rig.action(active, active.age + dt)
    }
    if (model?.grip) {
      if (active) {
        const elapsed = active.age + dt
        const ease = MathUtils.smoothstep(elapsed, 0, Math.min(0.28, active.wind * 0.85))
        const settle = MathUtils.smoothstep(elapsed - active.hit, 0.042, 0.29)
        model.gripWeight = ease * (1 - settle)
        if (model.gripWeight) {
          if (model.bowGrip) model.gripYaw = active.yaw
          rollGrip(model)
          rollingGrip = model
        } else resetGrip()
      }
    }
    for (const s of runs) {
      s.age += dt
      if (body && !s.loose) {
        body.root.getWorldPosition(s.feet)
        s.feet.y -= body.lift ?? 0
        if (!locate(body.root, s)) {
          const [a, b] = body.rig.limbs
          const right = a.s < 0 ? a : b,
            left = a.s < 0 ? b : a
          hand(right, s.hand)
          hand(left, s.off)
          s.tip.copy(s.hand)
          s.otherTip.copy(s.off)
          right.foot.getWorldPosition(s.heel)
          left.foot.getWorldPosition(s.toe)
          body.rig.head.localToWorld(s.eye.set(0, 0.12, 0.06))
        }
        s.palms.lerpVectors(s.hand, s.off, 0.5)
      }
      if (!s.release && s.age >= s.wind) s.release = s[s.releaseSocket || s.attack.hand || 'hand'].clone()
      for (const p of s.pieces) {
        const on = s.age >= p.t0 && s.age < p.t1
        if (!on) {
          hide(p)
          continue
        }
        if (!p.live) {
          p.live = true
          if (p.start) p.start()
          else p.node = take(p.id)
        }
        const u = (s.age - p.t0) / (p.t1 - p.t0)
        if (p.start) p.draw(u, s.age, dt)
        else p.draw(u, s.age, p.node, p.node.userData.fx)
      }
      if (s.age >= s.end + 0.1) s.stop()
    }
    if (traveler) unsheathed(!!body && !!armed?.pieces.some((p) => p.saber && p.live))
  }
  function resetGrip() {
    if (!rollingGrip) return
    rollingGrip.gripWeight = 0
    for (const { s, held } of rollingGrip.rig.limbs)
      if (rollingGrip.bowGrip ? s > 0 : s < 0 || rollingGrip.dualGrip)
        held.rotation.set(rollingGrip.grip[0], 0, -s * 0.25)
    rollingGrip = null
  }
  function resetCover() {
    uncover?.(0)
    uncover = null
  }
  function resetSurge() {
    if (surge) surge.value = 0
    surge = null
  }
  function clear() {
    focused?.focus(false)
    focused = null
    posedHands?.(null)
    posedHands = null
    resetCover()
    resetSurge()
    resetGrip()
    beast?.rig.action(null)
    beast = null
    for (const s of [...runs]) s.stop()
    if (traveler) unsheathed(false)
  }
  onRealmExit(() => {
    clear()
    for (const one of clones) one?.hero.dispose?.()
    for (const { model } of guests.values()) model.dispose()
    guests.clear()
    // Props are normally off-scene in the free pool on exit, so the
    // renderer's scene traversal cannot find their skins or materials.
    const resources = new Set()
    for (const [id, pool] of free) {
      if (!id.startsWith('prop:')) continue
      for (const prop of pool) prop.traverse((mesh) => {
        if (mesh.geometry) resources.add(mesh.geometry)
        if (mesh.skeleton) resources.add(mesh.skeleton)
        if (mesh.material) for (const m of [mesh.material].flat()) resources.add(m)
      })
    }
    for (const resource of resources) resource.dispose()
    free.clear()
    root.removeFromParent()
    forget()
  })
  return {
    play,
    draw,
    clear,
    warm,
    runs,
    get hiding() {
      return hiding > 0
    },
  }
}
