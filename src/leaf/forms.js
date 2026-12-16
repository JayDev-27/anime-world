import { costumes, courier } from './courier.js'
import * as T from 'three'
import { eye, clamp } from './route.js'
import { free } from './city.js'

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

export function forms(onActivate) {
  const get = (id) => document.getElementById(id)
  const modal = get('wardrobe'),
    slot = get('model-slot'),
    picker = get('model-files'),
    motion = get('motion'),
    status = get('form-status')
  const defaults = costumes.map((name, i) => ({ name, create: () => courier(i) }))
  let cut = -1,
    boom = 0,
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
    slot.replaceChildren(new Option('First person', '-1'))
    library.forEach((form, i) => slot.add(new Option(form.name, i)))
    get('clear-forms').disabled = library === defaults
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
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.39, 24),
    new T.MeshBasicMaterial({ color: 0x251b12, transparent: true, opacity: 0.46, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.scale.y = 0.65
  function choose(next) {
    cut = -1
    index = next
    active?.actor.removeFromParent()
    if (library[index]?.create) library[index] = library[index].create()
    active = library[index]
    if (active) onActivate()
    else front = false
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
      : 'First-person exploration'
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
      if (library !== defaults) library.forEach((form) => form.dispose())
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
  function cycle() {
    choose((index + 1) % library.length)
  }
  picker.onchange = importFiles
  get('forms').onclick = () => modal.showModal()
  get('close-forms').onclick = () => modal.close()
  function restoreDefaults() {
    choose(-1)
    if (library !== defaults) library.forEach((item) => item.dispose())
    library = defaults
    populate()
  }
  get('clear-forms').onclick = restoreDefaults
  restoreDefaults()
  get('front').onchange = () => {
    front = get('front').checked
  }
  slot.onchange = () => choose(Number(slot.value))
  motion.onchange = () => {
    clip = Number(motion.value)
  }
  addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return
    if (e.code === 'KeyC') modal.showModal()
    if (e.code === 'KeyV') cycle()
    if (e.code === 'KeyB' && active) get('front').checked = front = !front
    if (e.code === 'KeyG' && active && library === defaults) {
      gesture = 1.8
      burst = 0.86
    }
    if (e.code === 'Digit0') choose(-1)
  })
  function follow(scene, view, dt, state) {
    if (!active || state?.elevated) {
      active?.actor.removeFromParent()
      shadow.removeFromParent()
      fx.removeFromParent()
      return view
    }
    const pos = view.position,
      yaw = view.rotation.y
    const reset = state.cut !== cut || active.actor.parent !== scene
    cut = state.cut
    const dx = pos.x - previous.x,
      dz = pos.z - previous.z
    const speed = reset || state.guided ? 0 : Math.hypot(dx, dz) / Math.max(0.001, dt)
    // Inspection should never force a moving player to run backwards.
    if (speed > 0.12 || state.jump) {
      if (front) get('front').checked = front = false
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
    previous.copy(pos)
    const actor = active.actor
    if (actor.parent !== scene) scene.add(actor, shadow, fx)
    actor.position.copy(pos)
    actor.position.y -= eye
    actor.rotation.y = front ? yaw : heading
    gesture = Math.max(0, gesture - dt)
    active.animate(dt, speed, state.jump, gesture > 0 ? 4 : clip, state.motion)
    shadow.position.copy(actor.position)
    shadow.position.y += (state.interior ? 0.064 : 0.022) - state.motion.height
    shadow.visible = !state.guided
    shadow.material.opacity = 0.46 / (1 + state.motion.height * 1.3)
    shadow.scale.setScalar(1 + state.motion.height * 0.19)
    shadow.scale.y *= 0.65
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
    camera.copy(view, false)
    const open = state?.interior?.free || free
    let distance = 0
    const sx = Math.sin(yaw),
      sz = Math.cos(yaw)
    for (let d = 0.14; d < (front ? 2.94 : 4.2); d += 0.14) {
      const x = pos.x + sx * d,
        z = pos.z + sz * d
      if (!state.guided && (state?.roof ? state.roof.obstructed?.(x, z) : !open(x, z))) break
      distance = d
    }
    // Contract immediately to keep walls in front of the lens. Only
    // smooth the recovery, or a narrow doorway can pull the lens through.
    boom = reset ? distance : Math.min(distance, boom + (distance - boom) * (1 - Math.exp(-dt * 10)))
    distance = boom
    actor.visible = distance > 0.65
    if (!actor.visible) {
      shadow.visible = fx.visible = false
      return view
    }
    camera.position.x += sx * distance
    camera.position.z += sz * distance
    camera.position.y += (front ? -0.15 : Math.min(0.78, distance * 0.22)) - state.motion.height * 0.27
    camera.rotation.x = clamp(
      Math.atan2((front ? 1 : 0.97) - (camera.position.y - actor.position.y), distance) +
        (front ? 0 : clamp(view.rotation.x * 0.7, -0.6, 0.64)),
      -1.28,
      0.98,
    )
    return camera
  }
  return follow
}
