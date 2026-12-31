import { Group } from 'three/webgpu'
import { bindModel, prepareModel } from './morphora.js'
import { onLook, readLook } from './look.js'
import { onRealmExit } from './realm-life.js'
import { activeAlly, announceParty, everyone, isTraveler, party, playableId, setAlly, setParty, unlocked } from './allies.js'
import { corps } from '../world/demon-slayer/character/corps-cast.js'
import { travelerSlot } from './realm-gate.js'
import { forms } from './cast/forms.js'
import { sheath } from './combat/katana.js'

const wearers = new Set()
onLook((slot, look) => {
  for (const entry of wearers) if (entry.slot === slot) entry.worn.apply(look)
})

const meshes = (model) => {
  const list = []
  model.traverse((node) => node.isMesh && list.push(node))
  return list
}

// All realms drive the same skinned outfit with their local pose solver.
// `guest` is true where the party's active ally stands in for the traveler,
// or an ally's id to show that ally alone.
// A `fitted` body was built to one traveler's measurements and keeps them.
export function dressTraveler(
  rig,
  slot = 'male',
  standingHeight = rig.hips.position.y,
  guest,
  fitted = false,
) {
  const entry = {
    slot,
    worn: null,
    guest: null,
    damp: 0,
    ready: null,
    player: guest === true,
    fitted,
  }
  // The player's outfits stay made, so going back and forth is instant.
  const closet = new Map()
  Object.defineProperty(entry, 'model', { get: () => entry.guest?.model ?? entry.worn.model })
  // A realm sets shadow and layer flags once, on the first model it receives.
  function match(model, source) {
    for (const node of meshes(model)) {
      node.castShadow = source.castShadow
      node.layers.mask = source.layers.mask
    }
  }
  function wear(id) {
    const flags = entry.worn && meshes(entry.worn.model)[0]
    if (entry.player) entry.worn?.model.removeFromParent()
    else entry.worn?.dispose()
    entry.slot = id
    // Names the traveler in play, never a portrait, a preview or a spare outfit.
    if (entry.player && typeof document !== 'undefined')
      document.body.dataset.travelerModel = id + '-v2'
    rig.root.name = id === 'female' ? 'Anya · V2' : 'Alex · V2'
    entry.worn = closet.get(id) ?? bindModel(id, rig, standingHeight)
    if (entry.player) closet.set(id, entry.worn)
    rig.root.add(entry.worn.model)
    if (flags) match(entry.worn.model, flags)
    entry.worn.apply(readLook(id))
    entry.worn.wet(entry.damp)
    entry.worn.model.visible = !entry.guest
    arm(id)
  }
  // Only the player carries a sword, and only as one of the two travelers.
  function arm(id) {
    if (!entry.player) return
    entry.sword?.userData.dispose()
    entry.sword = sheath(id)
    if (!entry.sword) return
    rig.hips.add(entry.sword)
    entry.sword.visible = !entry.guest
    match(entry.sword, meshes(entry.worn.model)[0])
  }
  async function join() {
    const wanted = guest === true ? (nativeCast ? null : activeAlly()) : guest
    if (!wanted) {
      entry.guest?.dispose()
      entry.guest = null
      entry.worn.model.visible = true
      if (entry.sword) entry.sword.visible = true
      return
    }
    if (entry.guest?.id === wanted) return
    const [{ embody, prepareSlayers }, { prepareFigure }] = await Promise.all([
      import('./guest.js'),
      import('./figure.js'),
    ])
    const isCorps = playableId(wanted) in corps
    await (isCorps ? prepareSlayers(wanted) : prepareFigure(wanted))
    if (!wearers.has(entry) || (guest === true && activeAlly() !== wanted)) return
    entry.guest?.dispose()
    entry.guest = { id: wanted, ...embody(wanted, rig, standingHeight, guest === true) }
    entry.guest.wet(entry.damp)
    match(entry.guest.model, meshes(entry.worn.model)[0])
    entry.worn.model.visible = false
    if (entry.sword) entry.sword.visible = false
  }
  // Make an outfit ahead of time and hang it on the rig without wearing it.
  entry.stock = (id) => {
    if (!closet.has(id)) {
      const made = bindModel(id, rig, standingHeight)
      made.apply(readLook(id))
      match(made.model, meshes(entry.worn.model)[0])
      closet.set(id, made)
    }
    const { model } = closet.get(id)
    rig.root.add(model)
    return () => model !== entry.worn.model && model.removeFromParent()
  }
  entry.match = match
  entry.wear = wear
  entry.join = join
  wear(slot)
  wearers.add(entry)
  if (guest) entry.ready = join()
  onRealmExit(() => wearers.delete(entry))
  return {
    ready: entry.ready,
    get model() {
      return entry.worn.model
    },
    wet(amount) {
      entry.damp = amount
      entry.worn.wet(amount)
      entry.guest?.wet(amount)
    },
    dispose() {
      wearers.delete(entry)
      entry.worn.dispose()
      for (const made of closet.values()) if (made !== entry.worn) made.dispose()
      entry.guest?.dispose()
      entry.sword?.userData.dispose()
    },
  }
}

// The Hidden Leaf animates its own shinobi. It needs to be told who is next,
// and says which body is on stage.
let nativeCast
export function ownCast(cast) {
  nativeCast = cast
  onRealmExit(() => {
    nativeCast = undefined
  })
}
function onStage() {
  const own = nativeCast?.body()
  if (own) return [own]
  return [...wearers].filter((entry) => entry.player).map((entry) => entry.model)
}
const paused = () => !!document.querySelector('dialog[open]')

// Put the whole party on stage for one drawn frame, so the GPU has every
// material and the light ready before a number key asks for them. The returned
// function clears the stage again.
export async function wings(scene, ids) {
  const undo = []
  const crew = new Group()
  crew.name = 'Party in the wings'
  // Out of sight, and never culled, wherever the camera looks.
  crew.position.y = -400
  scene.add(crew)
  const [{ prepareSlayers, ready }, { rehearse }, { prepareFigure }] = await Promise.all([
    import('./guest.js'),
    import('./entrance.js'),
    import('./figure.js'),
  ])
  const player = [...wearers].find((entry) => entry.player)
  const own = onStage()
  const bodies = [...own]
  for (const id of ids) {
    if (isTraveler(id)) {
      await prepareModel(id)
      if (!nativeCast) {
        if (player) undo.push(player.stock(id))
        continue
      }
    }
    if (!isTraveler(id)) {
      await (playableId(id) in corps ? prepareSlayers(id) : prepareFigure(id))
    }
    const body = nativeCast ? nativeCast.stock(id) : ready(id).actor
    if (!body || body.parent || own.includes(body)) continue
    if (!nativeCast && player) player.match(body, meshes(player.worn.model)[0])
    crew.add(body)
    bodies.push(body)
    // Let the page breathe between bodies.
    await new Promise((resolve) => setTimeout(resolve))
  }
  const culled = bodies.flatMap(meshes).filter((node) => node.frustumCulled)
  for (const node of culled) node.frustumCulled = false
  const quiet = rehearse(bodies, crew)
  return () => {
    quiet()
    for (const node of culled) node.frustumCulled = true
    for (const back of undo) back()
    for (const body of [...crew.children]) body.removeFromParent()
    crew.removeFromParent()
  }
}

// One entry point for the party rail, the number keys and the Characters
// screen. The old body turns to light and the new one steps out of it.
let changing = false
export async function playAs(id) {
  if (changing) return false
  if (!isTraveler(id) && !unlocked().has(id)) return false
  changing = true
  try {
    if (isTraveler(id)) await prepareModel(id)
    else if (playableId(id) in corps) {
      const { prepareSlayers } = await import('./guest.js')
      await prepareSlayers(id)
    } else {
      await (await import('./figure.js')).prepareFigure(id)
    }
    const { depart, emerge } = await import('./entrance.js')
    const color = everyone.find((one) => one.id === id).color
    if (!paused()) await depart(onStage(), color)
    if (isTraveler(id)) {
      if (!(await switchTraveler(id))) return false
      setAlly(null)
    } else setAlly(id)
    nativeCast?.choose(activeAlly())
    await Promise.all([...wearers].map((entry) => entry.join()))
    announceParty()
    if (!paused()) emerge(onStage(), color)
    return true
  } finally {
    changing = false
  }
}
// Change only this seat, after its other model has loaded successfully.
export async function changeForm(id) {
  const next = forms[id]?.next
  if (!next || !party().includes(id) || !unlocked().has(next)) return false
  if (activeAlly() === id && !await playAs(next)) return false
  setParty(party().map(entry => entry === id ? next : entry))
  return true
}
// After a change behind a menu, greet the player when the world is back.
export async function greet() {
  const { emerge } = await import('./entrance.js')
  const id = activeAlly() ?? travelerSlot()
  emerge(onStage(), everyone.find((one) => one.id === id).color)
}

// Swap the active traveler in place. Position, realm and progress are kept.
let request = 0
export async function switchTraveler(slot) {
  const ticket = ++request
  await prepareModel(slot)
  if (ticket !== request) return false
  document.body.dataset.traveler = slot
  try {
    sessionStorage.setItem('anime-world:traveler', slot)
  } catch {
    /* Storage is optional */
  }
  const url = new URL(location.href)
  if (url.searchParams.has('traveler')) {
    url.searchParams.set('traveler', slot)
    history.replaceState(history.state, '', url)
  }
  for (const entry of [...wearers]) if (!entry.fitted && entry.slot !== slot) entry.wear(slot)
  return true
}
