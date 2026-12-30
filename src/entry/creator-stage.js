import { castRealm } from '../shared/cast/techniques.js'
import { fighterModel, prepareFighter } from '../shared/cast/playable.js'
import { slayers } from '../shared/original.js'
import * as T from 'three/webgpu'
import { device } from '../render/device.ts'
import { hairstyle, scalps } from '../shared/hair.js'
import { prepareModel } from '../shared/morphora.js'
import { travelerAvatar } from '../shared/traveler.js'

// Camera framing for each part of the creator: height, distance and turn.
const statures = Object.fromEntries(slayers.map((one) => [one.id, one.size]))
const views = {
  face: [1.52, 1.28, 0.22],
  eyes: [1.545, 0.86, 0.1],
  hair: [1.53, 1.62, 0.5],
  body: [0.8, 5, 0.32],
  outfit: [0.8, 4.9, 0.4],
  full: [0.79, 6.5, 0.34],
}
const ease = (rate, dt) => 1 - Math.exp(-rate * dt)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// A lit turntable with its own renderer. It exists only while the creator is
// open and leaves no GPU resources behind.
export async function creatorStage(canvas, { gap = () => 0, view = 'face', partyArea } = {}) {
  const renderer = await device(canvas)
  renderer.toneMapping = T.NeutralToneMapping
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(24, 1, 0.05, 40)
  const owned = []
  const keep = (x) => (owned.push(x), x)

  const sky = keep(new T.SphereGeometry(18, 32, 20))
  const tones = [new T.Color('#141a36'), new T.Color('#5a5583'), new T.Color('#d9a184')]
  const shades = new Float32Array(sky.attributes.position.count * 3)
  for (let i = 0; i < shades.length / 3; i++) {
    const h = sky.attributes.position.getY(i) / 18
    const c =
      h > 0.1
        ? tones[1].clone().lerp(tones[0], Math.min(1, (h - 0.1) * 1.7))
        : tones[2].clone().lerp(tones[1], Math.max(0, Math.min(1, (h + 0.16) / 0.26)))
    c.toArray(shades, i * 3)
  }
  sky.setAttribute('color', new T.BufferAttribute(shades, 3))
  const sphere = new T.Mesh(
    sky,
    keep(new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, toneMapped: false })),
  )
  scene.add(sphere)
  const white = new T.Color('#ffffff')
  const mood = white.clone()
  const plinth = new T.Mesh(
    keep(new T.CylinderGeometry(0.92, 1.02, 0.1, 96)),
    keep(new T.MeshStandardMaterial({ color: '#3a3b5e', roughness: 0.62 })),
  )
  plinth.position.y = -0.052
  plinth.receiveShadow = true
  const rim = new T.Mesh(
    keep(new T.TorusGeometry(0.925, 0.008, 8, 128).rotateX(Math.PI / 2)),
    keep(new T.MeshStandardMaterial({ color: '#f0c77e', emissive: '#9a6a2c', roughness: 0.3 })),
  )
  scene.add(plinth, rim)
  const fill = new T.HemisphereLight('#f3f1ff', '#8d7682', 2.7)
  scene.add(fill)
  const key = new T.DirectionalLight('#fff0dc', 2.5)
  key.position.set(1.7, 3.6, 3.4)
  key.target.position.set(0, 0.9, 0)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, {
    left: -1.2,
    right: 1.2,
    top: 1.4,
    bottom: -1.2,
    near: 1,
    far: 8,
  })
  key.shadow.normalBias = 0.012
  key.shadow.bias = -0.0004
  const back = new T.DirectionalLight('#a9c2ff', 2.2)
  back.position.set(-2.4, 2.6, -3)
  scene.add(key, key.target, back)
  const levels = [fill, key, back].map((light) => [light, light.intensity])

  const avatars = new Map()
  let current,
    study,
    sample,
    clip = 0,
    closeUp = false,
    aperture,
    slot,
    pose = 'idle',
    turn = views[view][2],
    zoom = 1,
    height = views[view][0],
    focusZ = 0,
    focusX = 0,
    distance = views[view][1],
    stride = 0,
    gait = 0,
    run = 0,
    shift = 0,
    closed = false,
    last
  async function avatarOf(id) {
    const ally = id !== 'male' && id !== 'female'
    const base = ally ? 'male' : id
    await prepareModel(base)
    if (closed) return
    if (!avatars.has(id)) avatars.set(id, travelerAvatar(base, ally ? id : undefined))
    const avatar = avatars.get(id)
    await avatar.ready
    return avatar
  }
  function endStudy() {
    if (!study) return
    study.dispose()
    study = undefined
    aperture = undefined
    turn = views[view][2]
    zoom = 1
  }
  function examine(model, { motion, face, aperture: area }) {
    if (current) current(scene, null)
    current = undefined
    slot = undefined
    if (study !== model) {
      endStudy()
      study = model
      turn = -0.25
      zoom = 1
      scene.add(model.actor)
    }
    if (closeUp !== face) zoom = 1
    closeUp = face
    aperture = area
    clip = motion
  }
  async function show(id) {
    if (study?.appearance && study.id === id) return
    endStudy()
    slot = id
    if (castRealm.has(id)) {
      await prepareFighter(id)
      if (closed || slot !== id) return
      const hero = fighterModel(id)
      hero.contact.visible = true
      examine(hero, { motion: 0, face: false })
      return
    }
    const next = await avatarOf(id)
    if (closed || slot !== id) return
    if (current && current !== next) current(scene, null)
    current = next
    for (const root of next.subjects) root.traverse((n) => (n.castShadow = n.isMesh))
  }

  // Framing eases to the chosen part. Dragging turns, the wheel moves closer.
  let grab
  const signal = new AbortController()
  const on = (name, f, options) =>
    canvas.addEventListener(name, f, { ...options, signal: signal.signal })
  on('pointerdown', (e) => {
    grab = e.clientX
    canvas.setPointerCapture(e.pointerId)
  })
  on('pointermove', (e) => {
    if (grab === undefined) return
    turn += (e.clientX - grab) * 0.0085
    grab = e.clientX
  })
  for (const name of ['pointerup', 'pointercancel']) on(name, () => (grab = undefined))
  on(
    'wheel',
    (e) => {
      e.preventDefault()
      zoom = Math.max(0.66, Math.min(1.7, zoom * Math.exp(e.deltaY * 0.0012)))
    },
    { passive: false },
  )

  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio, 2)
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
    }
    camera.aspect = w / h
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
    last = now
    if (!current && !study) return
    resize()
    const [h, d] = views[view]
    const k = reduced.matches ? 1 : ease(6, dt)
    const tall = slot === 'male' ? 0 : -0.075 * (h / 1.5)
    // A giant needs a step back, but only half of one: he should tower here too.
    const size = view === 'full' ? Math.max(1, statures[slot] ?? 1) : 1
    const back = 1 + (size - 1) * 0.5
    const target = study ? (closeUp ? study.eye : study.bounds.max.y * 0.5)
      : h * (1 + (size - 1) * 0.92) + tall
    height += (target - height) * k
    // Narrow windows need more distance to keep the shoulders in frame.
    const fit = Math.max(1, 0.72 / (camera.aspect * (1 - gap())))
    let framing = d * back * fit
    const area = aperture ?? (partyArea?.width && partyArea?.height ? partyArea : null)
    const vertical = area ? canvas.clientHeight / (area.height || canvas.clientHeight) : 1.28
    const aspect = Math.max(0.07, (area?.width || canvas.clientWidth * 0.39) / canvas.clientHeight)
    if (study) {
      const { min, max } = study.bounds
      const width = 2 * Math.max(-min.x, max.x, -min.z, max.z)
      framing = closeUp ? (study.portraitDistance ?? study.size * 1.59) * Math.max(vertical, 0.69 / aspect) :
        Math.max(max.y * (clip ? 2.99 : 2.68) * vertical, width * 2.54 / aspect)
    } else if (area) framing = Math.max(5.05 * size * vertical, 2.34 * size / aspect)
    distance += (framing * zoom - distance) * k
    const move = pose === 'idle' ? 0 : 1
    gait += (move - gait) * ease(7, dt)
    run += ((pose === 'run' ? 1 : 0) - run) * ease(5, dt)
    stride += gait * dt * (1.45 + 3.6 * run)
    const front = study && closeUp ? study.focusZ : 0
    focusZ += (front * Math.cos(turn) - focusZ) * k
    focusX += (front * Math.sin(turn) - focusX) * k
    camera.position.set(focusX, height + distance * 0.035, distance + focusZ)
    camera.lookAt(focusX, height, focusZ)
    shift += ((study && aperture ? 0 : gap()) - shift) * k
    sphere.material.color.lerp(mood, k)
    // Giant models can move the camera beyond the radius of the backdrop
    // on narrow displays. Keep its back faces between the model and far plane.
    camera.far = Math.max(40, distance + 24)
    sphere.scale.setScalar(Math.max(1, (distance + 3) / 18))
    // Center the traveler in the space beside the panel.
    camera.setViewOffset(
      canvas.clientWidth,
      canvas.clientHeight,
      area?.left != null ? (canvas.clientWidth - area.width) / 2 - area.left : (shift * canvas.clientWidth) / 2,
      area?.height ? (canvas.clientHeight - area.height) / 2 - area.top :
        study && !area ? canvas.clientHeight * 0.07 : 0,
      canvas.clientWidth,
      canvas.clientHeight,
    )
    camera.updateProjectionMatrix()
    if (study && sample) {
      const draw = sample
      sample = undefined
      draw()
    }
    if (study) {
      study.actor.rotation.y = turn
      study.animate(dt, 0, false, clip)
    } else current(
      scene,
      { x: 0, y: 0, z: 0, yaw: turn, stride, gait, run, air: 0, altitude: 0 },
      now / 1000,
    )
    snap()
    renderer.render(scene, camera)
  }
  renderer.setAnimationLoop(frame)

  // Hairstyle thumbnails use the same canvas between two frames, so the option
  // grid always matches the real geometry.
  const booth = new T.Scene()
  booth.background = new T.Color('#4a4d78')
  booth.add(new T.HemisphereLight('#ffffff', '#8d7682', 2.6))
  const lamp = new T.DirectionalLight('#fff4e4', 2.6)
  lamp.position.set(1, 1.4, 2)
  booth.add(lamp)
  const skull = new T.Mesh(
    keep(new T.SphereGeometry(1, 32, 24)),
    keep(new T.MeshStandardMaterial({ color: '#ffd0b6', roughness: 0.9 })),
  )
  const { y, z, r } = scalps.male
  skull.scale.set(...r)
  skull.position.set(0, y, z)
  const jaw = new T.Mesh(skull.geometry, skull.material)
  jaw.scale.set(0.052, 0.075, 0.062)
  jaw.position.set(0, 0.046, 0.034)
  const bust = new T.Group()
  bust.add(skull, jaw)
  bust.rotation.y = 0.5
  booth.add(bust)
  const paint = keep(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: 2 }))
  const lens = new T.PerspectiveCamera(20, 1, 0.1, 5)
  lens.position.set(0, 0.13, 1.28)
  lens.lookAt(0, 0.085, 0)
  const queue = []
  function snap() {
    const job = queue.shift()
    if (!job) return
    const { look, sheet } = job
    let hair, geometry
    if (look.style === 'original') {
      current.subjects[0].traverse((n) => {
        if (/Body_Hair$/.test(n.name)) geometry ??= n
      })
      hair = new T.Mesh(geometry.geometry, geometry.material)
      hair.position.copy(geometry.position)
      hair.quaternion.copy(geometry.quaternion)
      hair.scale.copy(geometry.scale)
      geometry = null
    } else {
      const cut = hairstyle(slot, look)
      geometry = cut.geometry
      const c = new T.Color(look.hair ?? '#6d558f')
      geometry.setAttribute(
        'color',
        new T.Float32BufferAttribute(
          cut.shade.flatMap((v) => [c.r * v, c.g * v, c.b * v]),
          3,
        ),
      )
      hair = new T.Mesh(geometry, paint)
    }
    skull.material.color.set(look.skin ?? '#ffd0b6')
    bust.add(hair)
    renderer.render(booth, lens)
    const w = canvas.width,
      h = canvas.height,
      side = Math.min(w, h)
    lens.aspect = w / h
    lens.updateProjectionMatrix()
    renderer.render(booth, lens)
    sheet
      .getContext('2d')
      .drawImage(
        canvas,
        (w - side) / 2,
        (h - side) / 2,
        side,
        side,
        0,
        0,
        sheet.width,
        sheet.height,
      )
    hair.removeFromParent()
    geometry?.dispose()
  }

  // Draw portrait cards with this stage's renderer between full-size frames.
  // Only one preview skin is attached to the showcase at once.
  function portraitOf(model, sheet) {
    if (closed || !canvas.width || !canvas.height) return
    const w = canvas.width, h = canvas.height
    const group = model.actor
    const old = group.rotation.y
    const parent = group.parent
    group.rotation.y = -0.19
    booth.add(group)
    bust.visible = false
    const distance = (model.portraitDistance ?? 1.69 * model.size) * Math.max(1, h / w)
    lens.aspect = w / h
    lens.far = Math.max(6, distance * 3)
    const cx = Math.sin(group.rotation.y) * model.focusZ
    const cz = Math.cos(group.rotation.y) * model.focusZ
    lens.position.set(cx, model.eye, distance + cz)
    lens.lookAt(cx, model.eye, cz)
    lens.updateProjectionMatrix()
    renderer.render(booth, lens)
    const size = Math.min(w, h)
    sheet.getContext('2d').drawImage(canvas, (w - size) / 2, (h - size) / 2,
      size, size, 0, 0, sheet.width, sheet.height)
    group.removeFromParent()
    group.rotation.y = old
    parent?.add(group)
    bust.visible = true
    lens.far = 5
    lens.position.set(0, 0.13, 1.28)
    lens.lookAt(0, 0.085, 0)
  }

  return {
    show, examine, portraitOf,
    betweenFrames(draw) { sample = draw },
    focus(name) {
      if (name === view) return
      view = name
      zoom = 1
      turn = views[name][2]
    },
    pose: (name) => (pose = name),
    spin: (amount) => (turn += amount),
    // The backdrop leans toward the colour of whoever stands in front of it.
    tint: (color) => mood.set(color).lerp(white, 0.55),
    // Someone the story has not introduced yet stands in shadow.
    shroud(on) {
      for (const [light, level] of levels) light.intensity = on ? level * 0.2 : level
    },
    thumbnails(jobs) {
      queue.length = 0
      queue.push(...jobs)
    },
    dispose() {
      closed = true
      signal.abort()
      endStudy()
      renderer.setAnimationLoop(null)
      for (const avatar of avatars.values()) avatar.dispose()
      for (const x of owned) x.dispose()
      key.shadow.dispose()
      renderer.dispose()
    },
  }
}
