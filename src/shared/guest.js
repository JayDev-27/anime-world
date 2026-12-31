import { performer } from '../world/naruto/character/ensemble.js'
import { cast, shinobi } from '../world/naruto/character/shinobi.js'
import { original, slayers } from './original.js'
import { onRealmExit } from './realm-life.js'
import { dressForm, mount, rollGrip } from './cast/anchors.js'
import { fighterModel } from './cast/playable.js'
import { party, playableId } from './allies.js'
import { corps } from '../world/demon-slayer/character/corps-cast.js'

// Lazy-loaded so the initial entry bundle stays small and legacy GLB tests
// can still inspect original(slayer) directly.
let slayersLibrary = null
let slayersPromise = null
export function prepareSlayers(id) {
  if (id !== undefined && !(playableId(id) in corps)) return Promise.resolve()
  if (slayersLibrary) return Promise.resolve()
  if (!slayersPromise) {
    slayersPromise = import('../world/demon-slayer/character/cast.js')
      .then((mod) => { slayersLibrary = mod })
      .finally(() => { slayersPromise = null })
  }
  return slayersPromise
}

export function createAlly(id, alternate) {
  id = playableId(id)
  const fighter = fighterModel(id, alternate)
  if (fighter) return fighter
  if (id in corps && slayersLibrary) return slayersLibrary.slayerModel(id)
  const hero = cast.find((a) => a.id === id)
  if (hero) return shinobi(hero)
  const slayer = slayers.find((a) => a.id === id)
  return slayer ? original(slayer) : performer(id[0].toUpperCase() + id.slice(1))
}

// Party members stay built for the whole realm, so switching never waits for
// a body. A preview on another canvas builds its own.
const pool = new Map()
const activeGuests = new WeakMap()

export function registerAppearanceSwap(root, id, swap) {
  if (root) activeGuests.set(root, { id, swap })
}

export function swapGuestAppearance(root, id, alternate) {
  const handle = activeGuests.get(root)
  if (!handle || handle.id !== id) return null
  return handle.swap(alternate)
}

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
  const baseHero = shared ? ready(id) : createAlly(id)
  const variants = new Map([['default', baseHero]])
  let hero = baseHero
  let currentKey = 'default'
  let detach
  let actor
  let pairs = []
  let size = 1
  let rest = 0
  let last,
    x = 0,
    z = 0,
    speed = 0,
    damp = 0
  let disposed = false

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
      hero.rig.body.rotation.y = rig.chest.rotation.y * 0.28
      hero.rig.head.rotation.y = rig.head.rotation.y * 0.56
      return
    }
    for (const [dst, src] of pairs) dst.quaternion.copy(src.quaternion)
    if (hero.gripWeight) rollGrip(hero)
    const { hips } = rig
    hero.rig.hip.position.set(
      hips.position.x / size,
      rest + (hips.position.y - standing) / size,
      hips.position.z / size,
    )
  }

  function bindActor(nextHero) {
    if (actor) {
      detach?.()
      nextHero.actor.visible = actor.visible
      nextHero.actor.layers.mask = actor.layers.mask
      let source
      actor.traverse((o) => {
        if (!source && o.isMesh) source = o
      })
      if (source) {
        nextHero.actor.traverse((n) => {
          if (n.isMesh) {
            n.castShadow = source.castShadow
            n.layers.mask = source.layers.mask
          }
        })
      }
      hero.poseHands?.(null)
      delete actor.updateMatrixWorld
      actor.removeFromParent()
    }
    hero = nextHero
    actor = hero.actor
    size = actor.scale.y
    rest = hero.rig.hip.position.y
    detach = hero.appearance || hero.poseHands ? mount(rig.root, hero) : dressForm(rig.root, hero)
    pairs = [
      [hero.rig.hip, rig.hips],
      [hero.rig.body, rig.chest],
      [hero.rig.head, rig.head],
    ]
    for (const limb of hero.rig.limbs) {
      const l = rig.limbs.find((other) => other.s === limb.s)
      pairs.push(
        [limb.thigh, l.thigh],
        [limb.shin, l.knee],
        [limb.foot, l.foot],
        [limb.arm, l.arm],
        [limb.elbow, l.fore],
      )
    }
    const update = actor.updateMatrixWorld
    actor.updateMatrixWorld = function (force) {
      follow()
      update.call(this, force)
    }
    rig.root.add(actor)
  }

  function swap(alternate) {
    if (disposed) return hero
    const key = alternate === null || alternate === undefined ? 'default' : alternate ? 'alt' : 'base'
    if (key === currentKey) return hero
    let next = variants.get(key)
    if (!next) {
      next = fighterModel(id, alternate)
      if (!next) return hero
      variants.set(key, next)
    }
    currentKey = key
    bindActor(next)
    entry.model = actor
    return hero
  }

  bindActor(baseHero)
  const entry = {
    model: actor,
    wet: (amount) => (damp = amount),
    dispose() {
      disposed = true
      if (activeGuests.get(rig.root) === handle) activeGuests.delete(rig.root)
      detach?.()
      hero.poseHands?.(null)
      delete actor.updateMatrixWorld
      actor.removeFromParent()
      for (const [k, v] of variants) {
        if (k !== 'default' || !shared) v.dispose?.()
      }
      variants.clear()
    },
  }
  const handle = { id, swap }
  activeGuests.set(rig.root, handle)
  return entry
}
