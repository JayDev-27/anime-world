import { contactShade } from '../../../render/contact.ts'
import { aimBoom, flightOrbit, floorOrbit, frameTorso, glideBoom, lensRadius, settleBoom } from '../../../render/boom.ts'
import { fighters } from '../../../shared/cast/techniques.js'
import { fighterModel } from '../../../shared/cast/playable.js'
import { listenRealm, onRealmExit } from '../../../shared/realm-life.js'
import { wayfarer } from './wayfarer.js'
import { travelerSlot } from '../../../shared/realm-gate.js'
import { activeAlly, playableId, unlocked } from '../../../shared/allies.js'
import { original, slayers } from '../../../shared/original.js'
import { createAlly, registerAppearanceSwap } from '../../../shared/guest.js'
import { ownCast, playAs } from '../../../shared/wayfarer.js'
import { tempest } from './tempest.js'
import { performer } from './ensemble.js'
import { cast, shinobi } from './shinobi.js'
import { formsFor } from '../../../shared/combat/awakenings.js'
import { skill } from '../../../entry/skills.js'
import { controlGuide } from '../../../entry/control-guide.js'
import { partyRail } from '../../../entry/party.js'
import { costumes, courier } from './courier.js'
import * as T from 'three'
import { eye, clamp } from '../maps/route.js'
import { free, groundLevel } from '../maps/city.js'
import { flightRoof } from '../maps/roofs.js'

// User-supplied binary glTF files only. Deny referenced network resources
// and release model resources when replaced. No asset is sent to a server.
export async function loadForm(file) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  const manager = new T.LoadingManager()
  manager.setURLModifier((url) => {
    if (!url.startsWith('blob:') && !url.startsWith('data:'))
      throw new Error('Embed all resources in the GLB.')
    return url
  })
  const data = await file.arrayBuffer()
  if (data.byteLength < 20 || new DataView(data).getUint32(0, true) !== 0x46546c67)
    throw new Error('Use a binary GLB file.')
  const gltf = await new GLTFLoader(manager).parseAsync(data, '')
  const root = new T.Group()
  root.add(gltf.scene)
  const bounds = new T.Box3().setFromObject(gltf.scene)
  const centre = bounds.getCenter(new T.Vector3())
  const h = bounds.max.y - bounds.min.y
  if (!Number.isFinite(h) || h < 1e-5) throw new Error('No visible geometry.')
  const actor = new T.Group()
  root.scale.setScalar(1.78 / h)
  root.position.set(-centre.x, -bounds.min.y, -centre.z).multiplyScalar(1.78 / h)
  actor.add(root)
  const mixer = new T.AnimationMixer(gltf.scene)
  const actions = gltf.animations.map((clip) => mixer.clipAction(clip))
  let current
  const choose = (pattern) => actions.find((a) => pattern.test(a.getClip().name))
  const idle = choose(/idle|stand|rest/i) || actions[0]
  const walk = choose(/walk|stride/i) || choose(/run/i) || idle
  const run = choose(/run|sprint/i) || walk
  const jump = choose(/jump|leap|fly/i) || run
  function animate(dt, speed, leaping, clip = -1) {
    const action = actions[clip] || (leaping ? jump : speed > 5 ? run : speed > 0.22 ? walk : idle)
    if (action && current !== action) {
      current?.fadeOut(0.16)
      action.reset().fadeIn(0.16).play()
      current = action
    }
    if (action && clip < 0 && speed > 0.22 && !leaping)
      action.timeScale = clamp(speed / (speed > 5 ? 7 : 3.7), 0.64, 1.42)
    else if (action) action.timeScale = 1
    mixer.update(dt)
  }
  function dispose() {
    mixer.stopAllAction()
    mixer.uncacheRoot(gltf.scene)
    actor.removeFromParent()
    const resources = new Set()
    actor.traverse((obj) => {
      if (obj.geometry) resources.add(obj.geometry)
      if (obj.skeleton) resources.add(obj.skeleton)
      for (const m of [].concat(obj.material || [])) {
        resources.add(m)
        for (const v of Object.values(m)) if (v?.isTexture) resources.add(v)
      }
    })
    for (const item of resources) {
      item.source?.data?.close?.()
      item.dispose()
    }
  }
  return {
    actor,
    animate,
    dispose,
    clips: gltf.animations.map((c) => c.name),
    name: file.name.replace(/\.glb$/i, ''),
  }
}

// If a tank or chimney forces the boom inward, move the lens up over
// the landing. Preserve the same yaw so forward input still aims correctly.
export function roofFraming(distance) {
  const clearance = clamp((3.6 - distance) / 2.9, 0, 1)
  return {
    lift: 1.65 * clearance * clearance * (3 - 2 * clearance),
    pitch: clamp((distance - 2.5) / 1.7, 0, 1),
  }
}

export function forms(onActivate) {
  const training = tempest()
  const get = (id) => document.getElementById(id)
  const modal = get('wardrobe'),
    slot = get('model-slot'),
    picker = get('model-files'),
    motion = get('motion'),
    status = get('form-status')
  const allVariants = new Set()
  function attachSwap(baseEntry, colorHex) {
    const variants = new Map([['default', baseEntry]])
    allVariants.add(baseEntry)
    let currentKey = 'default'
    let current = baseEntry
    function swap(alternate) {
      const key = alternate === null || alternate === undefined ? 'default' : alternate ? 'alt' : 'base'
      if (key === currentKey) return current
      let next = variants.get(key)
      if (!next) {
        const built = fighterModel(baseEntry.id, alternate)
        if (!built) return current
        next = { ...built, color: colorHex }
        variants.set(key, next)
        allVariants.add(next)
        registerAppearanceSwap(next.actor, baseEntry.id, swap)
      }
      const prev = current
      currentKey = key
      current = next
      if (active === prev) {
        const parent = prev.actor.parent
        next.actor.position.copy(prev.actor.position)
        next.actor.rotation.copy(prev.actor.rotation)
        next.actor.visible = prev.actor.visible
        next.actor.layers.mask = prev.actor.layers.mask
        prev.actor.removeFromParent()
        if (parent) parent.add(next.actor)
        active = next
        const i = place(baseEntry.id)
        if (i >= 0 && library === defaults) library[i] = next
      }
      return next
    }
    registerAppearanceSwap(baseEntry.actor, baseEntry.id, swap)
    return baseEntry
  }
  const defaults = [
    ...cast.map((hero) => ({ ...hero, create: () => shinobi(hero) })),
    { id: 'annie', name: 'Annie', color: 0x9fd0ff, create: () => performer('Annie') },
    ...slayers.map((hero) => ({ ...hero, create: () => createAlly(hero.id) ?? original(hero) })),
  ]
  for (const { id, name, color } of fighters) {
    const hex = Number.parseInt(color.slice(1), 16)
    const entry = { id, name, create: () => attachSwap({ ...fighterModel(id), color: hex }, hex) }
    // Keep existing numbered shortcuts and the original first six positions.
    if (id === 'sasuke-uchiha') defaults.splice(1, 0, entry)
    else defaults.push(entry)
  }
  onRealmExit(() => {
    for (const actor of defaults) if (actor.appearance && !allVariants.has(actor)) actor.dispose()
    for (const variant of allVariants) variant.dispose?.()
    allVariants.clear()
  })
  const place = (id) => defaults.findIndex((hero) => hero.id === playableId(id))
  const pick = (i) => playAs(defaults[i]?.id ?? travelerSlot())
  // The party rail lives at the end of setup, once a body is on stage.
  const showParty = (_, show) => (get('party').hidden = !show)
  ownCast({
    body: () => (active ?? traveler())?.actor,
    stock(id) {
      const i = place(id)
      if (i < 0) return traveler(id)?.actor
      if (defaults[i].create) defaults[i] = defaults[i].create()
      return defaults[i].actor
    },
    choose(id) {
      if (library !== defaults) restoreDefaults()
      choose(place(id))
      burst = 0
    },
  })
  const params = new URLSearchParams(location.search)
  const gestureButton = skill(
    'G',
    'Gesture',
    'M12 1 14.5 9 23 12 14.5 15 12 23 9.5 15 1 12 9.5 9Z',
    '#ffdf94',
    get('gesture'),
  )
  gestureButton.title = 'Signature gesture (G)'
  let close = false
  const couriers = costumes.map((name, i) => ({ name, create: () => courier(i) }))
  // Selection may change after the title-screen warmup.
  let stand = null
  const stands = new Map()
  const bare = params.has('clean')
  function traveler(slot) {
    if (bare) return null
    const id = slot ?? travelerSlot()
    if (!stands.has(id)) stands.set(id, { ...wayfarer(id, true), slot: id })
    if (slot) return stands.get(id)
    // Both travelers can be on stage in a story scene. This one is in play.
    document.body.dataset.travelerModel = id + '-v2'
    if (stand?.slot !== id) {
      stand?.actor.removeFromParent()
      stand = stands.get(id)
    }
    return stand
  }
  let cut = -1,
    heading = 0,
    library = [],
    active,
    index = -1,
    gesture = 0,
    clip = -1,
    burst = 0,
    phase = 0,
    front = false
  function populate() {
    showParty(index, library === defaults)
    slot.replaceChildren(new Option('Traveler', '-1'))
    const open = unlocked()
    library.forEach((form, i) => {
      const option = new Option(form.name, i)
      option.disabled = library === defaults && !open.has(form.id)
      slot.add(option)
    })
    get('clear-forms').disabled = library === defaults
    get('couriers').disabled = library === couriers
  }
  const previous = new T.Vector3(),
    camera = new T.PerspectiveCamera()
  const fx = new T.Group()
  const energy = new T.MeshBasicMaterial({
    color: 0xffcf6a,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const ring = new T.TorusGeometry(1, 0.017, 5, 64, 5.42)
  for (let i = 0; i < 7; i++) fx.add(new T.Mesh(ring, energy))
  const shadow = new T.Mesh(new T.CircleGeometry(0.54, 24), contactShade(0x201725, 0.64))
  shadow.rotation.x = -Math.PI / 2
  shadow.scale.y = 0.65
  function invoke() {
    if (!active || !(library === defaults || library === couriers)) return
    gesture = 1.8
    if (library === couriers) burst = 0.67
  }
  function inspect(portrait) {
    if (!active) return
    front = !(front && close === portrait)
    close = front && portrait
    get('front').checked = front
    get('closeup').checked = close
    cut = -1
  }
  get('gesture').onclick = invoke
  function choose(next) {
    cut = -1
    index = next
    active?.actor.removeFromParent()
    stand?.actor.removeFromParent()
    if (library[index]?.create) library[index] = library[index].create()
    active = library[index]
    follow.hero = active?.id
    if (active) onActivate()
    else close = front = false
    showParty(index, library === defaults)
    const canInspect = !!active && !!formsFor(active.id).length
    get('special-actions').hidden = !active?.forms
    get('closeup').disabled = !canInspect
    if (!canInspect) close = false
    get('closeup').checked = close
    follow.combat?.equip(active?.id ?? travelerSlot())
    get('front').checked = front
    get('front').disabled = !active
    energy.color.setHex(active?.color ?? 0xffcf6a)
    gesture = 0
    clip = -1
    motion.replaceChildren(new Option('Automatic movement', '-1'))
    active?.clips.forEach((name, i) => motion.add(new Option(name || 'Clip ' + (i + 1), i)))
    motion.disabled = !active?.clips.length
    slot.value = String(index)
    burst = active ? 0.86 : 0
    status.textContent = active
      ? active.name + ' · ' + active.clips.length + ' animation clips'
      : 'Traveler · third person'
    if (!active) {
      fx.removeFromParent()
      shadow.removeFromParent()
    }
  }
  async function importFiles() {
    const files = Array.from(picker.files)
    if (!files.length) return
    picker.disabled = true
    status.textContent = 'Reading local forms…'
    const batch = []
    try {
      for (const file of files) batch.push(await loadForm(file))
      choose(-1)
      if (library !== defaults && library !== couriers) library.forEach((form) => form.dispose())
      library = batch
      populate()
      choose(0)
    } catch (error) {
      batch.forEach((form) => form.dispose())
      status.textContent = 'Could not load this pack. ' + error.message
    } finally {
      picker.disabled = false
      picker.value = ''
    }
  }
  picker.onchange = importFiles
  get('forms').title = 'Characters'
  get('forms').setAttribute('aria-label', 'Characters')
  get('forms').onclick = async () => {
    const { openCharacters } = await import('../../../entry/characters.js')
    openCharacters()
  }
  get('close-forms').onclick = () => modal.close()
  function restoreDefaults(target = defaults) {
    choose(-1)
    if (library !== defaults && library !== couriers) library.forEach((item) => item.dispose())
    library = target
    populate()
  }
  get('clear-forms').onclick = () => restoreDefaults()
  get('couriers').onclick = () => {
    restoreDefaults(couriers)
    choose(0)
  }
  restoreDefaults()
  const initial = place(params.get('hero'))
  if (
    initial >= 0 ||
    (!params.has('view') && !params.has('walk') && !params.has('clean'))
  ) {
    choose(initial >= 0 ? initial : place(activeAlly()))
    burst = 0
    if (params.has('portrait')) inspect(true)
    if (params.has('form')) follow.initialForm = Number.parseInt(params.get('form'), 10)
  }
  partyRail(get('party'))
  const guide = controlGuide(get('hud'))
  get('closeup').onchange = () => {
    close = get('closeup').checked
    front = get('front').checked = true
    cut = -1
  }
  get('front').onchange = () => {
    front = get('front').checked
    close = get('closeup').checked = false
    cut = -1
  }
  slot.onchange = () => {
    const next = Number(slot.value)
    // The list shows who is on stage until the switch has happened.
    slot.value = String(index)
    ;(library === defaults ? pick : choose)(next)
  }
  motion.onchange = () => {
    clip = Number(motion.value)
  }
  let inFlight = false
  listenRealm('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]'))
      return
    if (e.code === 'KeyC' && !inFlight) modal.showModal()
    if (e.code === 'KeyB') inspect(false)
    if (e.code === 'KeyN') inspect(true)
    if (e.code === 'KeyG') invoke()
    if (e.code === 'Digit0') pick(-1)
  })
  const arm = {}
  function follow(scene, view, dt, state) {
    inFlight = !!state?.flying
    guide(state.talking || state.elevated || state.guided || front || close ? null :
      inFlight ? 'flight' : state.interior ? 'indoors' :
        state.motion.water?.swim > 0.2 ? 'swim' : 'leaf')
    get('special-actions').hidden = !active?.forms || state.elevated
    const body = active ?? traveler()
    if (!body || state?.elevated || state.talking) {
      training.clear()
      body?.actor.removeFromParent()
      shadow.removeFromParent()
      fx.removeFromParent()
      return view
    }
    const pos = view.position,
      yaw = view.rotation.y
    const reset = state.cut !== cut || body.actor.parent !== scene
    cut = state.cut
    const dx = pos.x - previous.x,
      dz = pos.z - previous.z
    const speed =
      state.flying || reset || state.guided
        ? 0
        : Math.hypot(dx, dz) / Math.max(0.001, dt)
    // Inspection should never force a moving player to run backwards.
    if (speed > 0.12 || state.jump) {
      if (front) {
        get('front').checked = front = false
        get('closeup').checked = close = false
      }
      if (clip >= 0) {
        clip = -1
        motion.value = '-1'
      }
      gesture = 0
    }
    if (reset) heading = yaw + Math.PI
    if (!reset && Math.hypot(dx, dz) > 0.001) {
      const turn = Math.atan2(dx, dz) - heading
      heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 22))
    }
    if (state.motion?.facing !== undefined) {
      const turn = state.motion.facing - heading
      heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 18))
    }
    previous.copy(pos)
    const actor = body.actor
    if (actor.parent !== scene) scene.add(actor, shadow, fx)
    actor.position.copy(pos)
    actor.position.y -= eye
    actor.rotation.y = front ? yaw : heading
    gesture = Math.max(0, gesture - dt)
    body.animate(dt, speed, state.jump, gesture > 0 ? 4 : clip, state.motion)
    if (body.rig?.limbs) follow.combat?.pose(dt, actor, body.rig, camera)
    if (front || close || clip >= 0 || document.querySelector('dialog[open]')) training.clear()
    else training.step(scene, body, state, dt, yaw, state.lens || free, reset)
    shadow.position.copy(actor.position)
    shadow.position.y += (state.interior ? 0.064 : 0.022) - state.motion.height
    shadow.visible = !state.guided && !state.motion.water?.depth
    shadow.material.opacity = 0.64 / (1 + state.motion.height * 1.3)
    shadow.scale.setScalar(1 + state.motion.height * 0.19)
    shadow.scale.y *= 0.65
    if (close) burst = 0
    if (burst > 0) {
      burst = Math.max(0, burst - dt)
      const progress = 1 - burst / 0.86
      energy.opacity = Math.sin(Math.PI * progress)
      fx.position.copy(actor.position)
      fx.children.forEach((r, i) => {
        r.rotation.set(Math.PI / 2 + 0.32 * Math.sin(i), 0.33 * Math.cos(i), phase + i * 1.7)
        r.position.y = progress * 2.33 + 0.096 * i
        r.scale.setScalar(0.34 + (1 - progress) * 0.71 + 0.21 * Math.sin(i + phase))
      })
    }
    phase += dt * 6
    fx.visible = burst > 0
    const eyePitch = view.rotation.x
    camera.copy(view, false)
    const open = state?.interior?.free || state.lens || free
    const giant = follow.combat?.form?.giant
    const reach = close
      ? Math.max(0.84, 0.62 / camera.aspect)
      : front
        ? giant
          ? 4.63
          : 3.27
        : giant
          ? 4.76
          : 4.2
    // A change of pitch in open air moves the lens around the traveler.
    // Keep the orbit during a long free fall, then ease back to foot framing.
    const soar = state.flying || (state.motion.air && state.motion.height > 1.5 && arm.orbit > 0)
    const flyingBlend = flightOrbit(arm, !front && !close && soar, dt, reset)
    const freeOrbit = !(front || close || state.interior || state.guided)
    // Keep using the orbit for a steep look when the player touches down.
    // The old on-foot lens would stay still and rotate past the character.
    const tilt = freeOrbit ? clamp((Math.abs(eyePitch) - .15) / .64, 0, 1) : 0
    const orbit = flyingBlend + (1 - flyingBlend) * tilt * tilt * (3 - 2 * tilt)
    const tiltAngle = clamp(Math.atan2(eye + 0.78 - 1.32, reach) - eyePitch, -0.94, 1.12)
    // The arm extends at a limited speed. Start swinging it clear of a
    // landing about eight frames ahead, without moving the player's eyes.
    const clearance = Math.max(0, state.motion.height + .14 * Math.min(0, state.motion.vy))
    const angle = orbit && tiltAngle < 0
      ? floorOrbit(tiltAngle, reach, .9 + clearance)
      : tiltAngle
    const radius = reach * (1 + orbit * (Math.cos(angle) - 1))
    const sx = Math.sin(yaw),
      sz = Math.cos(yaw)
    const obstacle = (x, z) => {
      if (state.roof) return !!state.roof.obstructed?.(x, z)
      if (soar) {
        const deck = flightRoof(x,z,.34)
        if (!deck) return false
        const feet = pos.y-eye
        return feet+.05 < deck.y || (feet < deck.y+3 && !!deck.obstructed?.(x,z))
      }
      return !open(x, z)
    }
    const distance = state.guided
      ? (arm.boom = settleBoom(arm.boom, reach, dt, reset))
      : glideBoom(
          arm,
          pos.x,
          pos.z,
          sx,
          sz,
          radius,
          lensRadius(camera),
          obstacle,
          dt,
          reset,
        )
    actor.visible = distance > 0.65
    // Hide the head when the near plane reaches it, without swapping to
    // the interaction camera and jumping the last 65 cm through the player.
    if (!actor.visible) shadow.visible = fx.visible = false
    camera.position.x += sx * distance
    camera.position.z += sz * distance
    if (close) {
      camera.position.y = actor.position.y + 1.627 * (body.size ?? 1)
      camera.rotation.x = 0
      return camera
    }
    camera.position.y += (state.motion.water?.depth ?? 0) * 0.46
    camera.position.y +=
      (front ? -0.15 : Math.min(0.78, distance * 0.22)) -
      Math.min(0.32, (state.flying ? 0 : state.motion.height * 0.27))
    const framing = state.roof && !state.guided ? roofFraming(distance) : null
    if (framing) camera.position.y += framing.lift
    // Aim with a floored arm: a wall behind the traveler pulls the lens in,
    // and dividing by that short arm would pitch the view at the ground.
    // Blend back to the eye pitch as the arm reaches the hidden range so
    // crossing that threshold cannot pop the angle either.
    const aim = aimBoom(distance, 1.6)
    const above =
      camera.position.y -
      actor.position.y +
      (front ? 0 : Math.min(0.78, aim * 0.22) - Math.min(0.78, distance * 0.22))
    const computed = clamp(
      Math.atan2(
        (front ? (giant ? 1.32 : 0.9) : 0.97 + (state.motion.water?.depth ?? 0) * 0.34) - above,
        aim,
      ) + (front ? 0 : clamp(eyePitch * 0.7, -0.6, 0.64) * (framing?.pitch ?? 1)),
      -1.28,
      0.98,
    )
    let pitch = computed
    if (orbit > 0) {
      const pivot = actor.position.y + 1.32
      const { x, z } = camera.position
      const deck = soar || state.roof ? flightRoof(x,z) : null
      const surface = deck && deck.y <= pos.y-eye+.05 ? deck.y : groundLevel(x,z)
      const height = Math.max(pivot + distance * Math.tan(angle), surface + .42)
      camera.position.y += (height - camera.position.y) * orbit
      pitch += (Math.atan2(pivot - height, aim) - pitch) * orbit
    }
    if (freeOrbit) pitch = frameTorso(pitch, distance, camera.position.y - pos.y + .66, camera.fov, eye - .66)
    if (distance < 0.65) {
      const t = distance / 0.65
      camera.position.y = T.MathUtils.lerp(pos.y, camera.position.y, t * t * (3 - 2 * t))
    }
    const near = front ? 1 : clamp((distance - 0.65) / 1.6, 0, 1)
    camera.rotation.x = eyePitch + (pitch - eyePitch) * (near * near * (3 - 2 * near))
    follow.combat?.lens(camera, state.guided || front || close ? null : obstacle)
    return camera
  }
  // The attacks belong to whoever is on stage.
  follow.training = training
  follow.fighter = () => active?.id ?? travelerSlot()
  follow.ready = () => {
    const body = active ?? traveler()
    return !!body?.rig?.limbs && !front && !close && clip < 0
  }
  // A face close-up stands nearer than the lens rule in view.js allows.
  follow.closeup = () => close
  follow.subjects = () => [(active ?? stand)?.actor, shadow, fx]
  follow.duelist = () => {
    const body = active ?? traveler()
    if (!body?.rig) return null
    training.clear()
    shadow.visible = fx.visible = false
    return body
  }
  follow.assume = (id, mastered = false) => {
    active?.transform?.(0)
    choose(place(id))
    // The campaign timer in the journal owns both appearance and ability.
    if (mastered) active?.transform?.(1)
  }
  follow.companion = (id) => {
    const i = place(id)
    if (defaults[i].create) defaults[i] = defaults[i].create()
    return defaults[i]
  }
  return follow
}
