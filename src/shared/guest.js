import { performer } from '../world/naruto/character/ensemble.js'
import { cast, shinobi } from '../world/naruto/character/shinobi.js'
import { original, slayers } from './original.js'
import { onRealmExit } from './realm-life.js'
import { dressForm, mount, rollGrip } from './cast/anchors.js'
import { fighterModel } from './cast/playable.js'
import { party, playableId } from './allies.js'

export function createAlly(id) {
  id = playableId(id)
  const fighter = fighterModel(id)
  if (fighter) return fighter
  const hero = cast.find((a) => a.id === id)
  if (hero) return shinobi(hero)
  const slayer = slayers.find((a) => a.id === id)
  return slayer ? original(slayer) : performer(id[0].toUpperCase() + id.slice(1))
}

// Party members stay built for the whole realm, so switching never waits for
// a body. A preview on another canvas builds its own.
const pool = new Map()
export function ready(id) {
  id = playableId(id)
  if (!pool.has(id)) {
    if (!pool.size)
      onRealmExit(() => {
        for (const hero of pool.values()) hero.dispose?.()
        pool.clear()
      })
    // Replacing party members must not leave the entire gallery in memory.
    const keep = new Set([...party(), id])
    for (const [old, hero] of pool) {
      if (hero.appearance && !keep.has(old) && !hero.actor.parent) {
        hero.dispose()
        pool.delete(old)
      }
    }
    pool.set(id, createAlly(id))
  }
  return pool.get(id)
}

// An ally follows the traveler's solved skeleton. Every realm keeps its own
// walking, swimming, sitting and climbing, and the ally performs all of it.
export function embody(id, rig, standing, shared = false) {
  const hero = shared ? ready(id) : createAlly(id)
  const { actor, rig: own } = hero
  const size = actor.scale.y
  const rest = own.hip.position.y
  const detach = hero.appearance || hero.poseHands ? mount(rig.root, hero) : dressForm(rig.root, hero)
  const pairs = [
    [own.hip, rig.hips],
    [own.body, rig.chest],
    [own.head, rig.head],
  ]
  for (const limb of own.limbs) {
    const l = rig.limbs.find((other) => other.s === limb.s)
    pairs.push(
      [limb.thigh, l.thigh],
      [limb.shin, l.knee],
      [limb.foot, l.foot],
      [limb.arm, l.arm],
      [limb.elbow, l.fore],
    )
  }
  let last,
    x = 0,
    z = 0,
    speed = 0,
    damp = 0
  function follow() {
    const now = performance.now() / 1000
    const dt = Math.min(0.05, now - (last ?? now - 0.016))
    const m = rig.root.matrixWorld.elements
    // Hair, cloth and face still move by the ally's own rules.
    if (dt > 0.004) {
      const step = last === undefined ? 0 : Math.hypot(m[12] - x, m[14] - z)
      speed += ((step > 2 ? 0 : step / dt) - speed) * (1 - Math.exp(-dt * 12))
      last = now
      x = m[12]
      z = m[14]
      hero.animate(dt, speed, false, -1, { water: { swim: 0, damp, line: m[13] + 1.3 } })
    }
    if (hero.appearance) {
      for (const wet of hero.damp) wet.value.set(m[13] + 1.3, damp, 0)
    }
    // Keep the four-paw stride. Forcing human arm rotations onto front
    // legs would fold them into the chest on every step.
    if (hero.creature) {
      own.body.rotation.y = rig.chest.rotation.y * 0.28
      own.head.rotation.y = rig.head.rotation.y * 0.56
      return
    }
    for (const [dst, src] of pairs) dst.quaternion.copy(src.quaternion)
    if (hero.gripWeight) rollGrip(hero)
    const { hips } = rig
    own.hip.position.set(
      hips.position.x / size,
      rest + (hips.position.y - standing) / size,
      hips.position.z / size,
    )
  }
  const update = actor.updateMatrixWorld
  actor.updateMatrixWorld = function (force) {
    follow()
    update.call(this, force)
  }
  rig.root.add(actor)
  return {
    model: actor,
    wet: (amount) => (damp = amount),
    dispose() {
      detach?.()
      hero.poseHands?.(null)
      delete actor.updateMatrixWorld
      actor.removeFromParent()
      if (!shared) hero.dispose?.()
    },
  }
}
