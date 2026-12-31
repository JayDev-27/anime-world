import { lights } from '../../render/lighting-cycle.js'
import './flight.css'
import { landingSurfaces } from './maps/surfaces.js'
import { flightArm, fly, jumpGesture, takeOff, traverse } from './maps/flight.js'
import { behindCityWall, behindHill, visibleBeyondWall } from './maps/visibility.js'
import * as T from 'three/webgpu'
import { aimBoom, flightOrbit, floorOrbit, followHeight, glideBoom, lensRadius, pavementLook, settleBoom, shoulderLift } from '../../render/boom.ts'
import { impact, reactions } from '../../render/reactions.ts'
import { device } from '../../render/device.ts'
import { timeline } from '../../render/timeline.ts'
import { captureMouse } from '../../entry/cursor.js'
import { explorer } from '../../entry/explorer.js'
import { explorationFov, resolve } from '../../entry/options.js'
import { stageParty } from '../../entry/party.js'
import { onPreferences, preferences } from '../../entry/settings.js'
import { dress, keyButton, sprinting, stick, touchControls } from '../../entry/touch.js'
import { combat } from '../../shared/combat/controller.js'
import { bystanders } from '../../shared/combat/bystanders.js'
import { emerge } from '../../shared/emerge.js'
import { folio } from '../../shared/folio.js'
import { arriving, realmGate, travelerSlot } from '../../shared/realm-gate.js'
import { activatesControl, listenRealm, onRealmExit, ownRenderer } from '../../shared/realm-life.js'
import { eyeView, firstPerson } from '../../shared/view.js'
import { company } from '../demon-slayer/character/swordsman.js'
import { ink } from '../demon-slayer/maps/ink.js'
import { damp } from '../black-clover/character/ease.js'
import { beam, beamTint, release as releaseNodes } from '../black-clover/maps/surface-nodes.js'
import { chart, drawCity, half } from './maps/atlas.js'
import { cityBlocks } from './maps/city.js'
import { houses } from './maps/houses.js'
import { landmarks } from './maps/landmarks.js'
import { boundary, mountains, skyAndBarrier, terrain } from './maps/land.js'
import { soulLand, soulMasonry } from './maps/nodes.js'
import { gardenReflection } from './maps/pond.js'
import { trees } from './maps/trees.js'
import { blocked, clamp, edge, footing, ground, hill, nearest, slide, stops, topAt, wall } from './maps/plan.js'
import { souls } from './character/souls.js'
import '../demon-slayer/valley.css'

const { sin, cos, hypot, atan2, PI, max, min, abs } = Math
export const portal = {
  id: 'bleach',
  x: 0,
  y: ground(0, 1000),
  z: 1000,
  yaw: PI,
}
export const landing = emerge(portal)
const places = stops.map(({ id, name, x, z, yaw }) => [id, name, x, z, yaw])

export async function explore() {
  document.title = 'Uncanon · Soul Society'
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.08, 5200)
  const renderer = await device()
  ownRenderer(renderer, scene)
  const particles = reactions(renderer, scene)
  const canvas = renderer.domElement
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.shadowMap.type = T.PCFShadowMap
  function resize() {
    renderer.setPixelRatio((min(devicePixelRatio, 1.7) * preferences.renderScale) / 100)
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  let renderScale
  onPreferences((q) => {
    camera.fov = explorationFov(q.fov, 'bleach') + 9
    camera.updateProjectionMatrix()
    if (renderScale === q.renderScale) return
    renderScale = q.renderScale
    resize()
  })
  listenRealm('resize', resize)
  scene.background = new T.Color(0xc5dcf0)
  scene.fog = new T.FogExp2(0xd5e3ef, 0.00036)

  // Warm afternoon Soul Society sunlight paired with cool sky bounce.
  const sunDir = new T.Vector3(-0.46, 0.72, 0.52).normalize()
  const sun = new T.DirectionalLight(0xfff4e2, 2.05)
  const shadowHalf = 135
  const shadowSpan = 2 * shadowHalf
  sun.position.copy(sunDir).multiplyScalar(320)
  sun.castShadow = true
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.06
  Object.assign(sun.shadow.camera, {
    left: -shadowHalf,
    right: shadowHalf,
    top: shadowHalf,
    bottom: -shadowHalf,
    near: 10,
    far: 920,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  scene.add(sun, sun.target)
  scene.add(new T.HemisphereLight(0xcbe2f8, 0x766e60, 0.95))
  scene.add(new T.DirectionalLight(0xaac8eb, 0.38).translateX(200).translateY(140).translateZ(-220))
  // Single cozy warm hearth light that smoothly turns on inside any Rukongai house.
  const hearth = new T.PointLight(0xffb566, 0, 18, 1.35)
  scene.add(hearth)
  beam.value.copy(sunDir)
  beamTint.value.setRGB(0.28, 0.22, 0.24)

  // Procedural Soul Society shaders & pure-3D world geometry.
  const clock = { value: 0 },
    night = { value: 0 }
  const masonryMat = soulMasonry(clock, night, sunDir)
  const landMat = soulLand()
  onRealmExit(releaseNodes)
  const { sky } = skyAndBarrier(scene, clock, sunDir)
  const daylight=lights(scene,renderer,sun,scene.getObjectByProperty('isHemisphereLight',true),sunDir,{night,sky,initial:12})
  mountains(scene)
  const updateBoundary = boundary(scene)
  const gate = realmGate(scene, portal)
  const land = terrain(scene, landMat)
  const reflection = gardenReflection()
  onRealmExit(reflection.dispose)
  onPreferences((q) => reflection.configure(resolve(q), q.quality !== 'low' && q.bleachReflections))
  const { pond, mesh } = landmarks(scene, masonryMat, clock, reflection)
  const city = cityBlocks(scene, masonryMat)
  const outskirts = houses(scene, masonryMat).children.map((mesh) => {
    mesh.geometry.computeBoundingBox()
    const box = mesh.geometry.boundingBox
    const center = box.getCenter(new T.Vector3())
    const radius = Math.hypot(box.max.x - center.x, box.max.z - center.z)
    return { mesh, center, radius, top: box.max.y }
  })
  const surface = landingSurfaces([...mesh.children, ...city.children, ...outskirts.map((o) => o.mesh)])
  const grove = trees(scene, clock)
  // Only the main lens uses hill occlusion. Layer 1 still sees the garden
  // reflection, and layer 2 keeps hidden casters in the key shadow map.
  // The moving traveler has a separate silhouette pass. Keep it out of
  // cached daylight depth so it cannot leave a shadow behind.
  sun.shadow.camera.layers.set(2)
  const cells = [
    ...mesh.children, ...city.children, ...land.children,
    ...outskirts.map((cell) => cell.mesh),
    ...grove.trees,
  ].map((object) => {
    const bounds = object.isInstancedMesh ? object : object.geometry
    if (!bounds.boundingBox) bounds.computeBoundingBox()
    return { object, box: bounds.boundingBox }
  })
  const frustum = new T.Frustum()
  const clip = new T.Matrix4()
  for (const obj of [sky, ...mesh.children, ...grove.meshes, ...scene.children.filter((o) => o.isLight)])
    obj.layers.enable(1)

  const ui = document.createElement('section')
  ui.id = 'valley'
  ui.dataset.gate = 'bleach'
  ui.innerHTML = `<header><small>REALM 05  /  BLEACH</small><strong></strong></header>
 <div id="notice" role="status"></div>
 <nav><button id="route" aria-expanded="false">Map · M</button><a href="?">Exit to title</a></nav>
 <aside id="ridge-atlas" role="dialog" aria-modal="true" aria-label="Soul Society map" hidden></aside>
 <button id="valley-jump" data-key="Space">Jump</button>`
  document.getElementById('hud').style.display = 'none'
  document.body.append(canvas, ui)
  const get = (s) => ui.querySelector(s)
  const title = get('strong'),
    route = get('#route'),
    panel = get('#ridge-atlas'),
    notice = get('#notice')
  let x,
    z,
    yaw,
    tilt,
    velocity = 0,
    lift = 0,
    distance = 5,
    noticeTime = 0
  const keys = new Set(),
    body = {}
  const jump = jumpGesture()
  let tap = false, toggle = false, flight = null, perch = null
  function clearInput() {
    keys.clear()
    tap = toggle = false
    jump.reset()
  }
  function hintFlight(message) {
    notice.textContent = message
    notice.classList.toggle('shown', !!message)
    noticeTime = message ? 3 : 0
  }
  const folk = bystanders({ puff: (at) => impact(scene, at, 'earth') })
  const town = souls(scene, folk)
  onRealmExit(town.dispose)
  let greeted = null

  const paint = ink(renderer, camera, 'bleach')
  const traveler = new T.Group()
  scene.add(traveler)
  const squad = company(traveler),
    pose = squad.recruit(0x3b4a66, 0, travelerSlot()),
    flush = squad.seal()
  const strikes = combat(scene, {
    open: (u, v) => !blocked(u, v),
    floor: footing,
    aim: (range, heading) => folk.aim({ x, y: body.y, z }, heading, range),
    land(attack, point, slot) {
      folk.strike(point, attack.radius, slot, { x, y: body.y, z }, attack)
      impact(scene, point, 'stone', attack.radius > 3)
    },
  })
  const sight = eyeView({ blocked: () => !panel.hidden })
  get('nav').insertBefore(sight.button, get('nav a'))
  let previous
  const showAtlas = folio(panel, {
    half,
    title: 'Soul Society',
    number: '05',
    stops: places,
    draw: chart,
    size: 1200,
    fallback: ['gate', 'centre'],
    travel(id) {
      travel(id)
      menu(false)
    },
    close: () => menu(false),
  })
  function menu(open) {
    clearInput()
    const wasOpen = !panel.hidden
    panel.hidden = !open
    for (const child of ui.children) if (child !== panel) child.inert = open
    if (open) {
      gate.update({ x, y: body.y, z }, 0, false)
      notice.classList.remove('shown')
      showAtlas(x, z, yaw, previous)
    } else if (wasOpen) document.activeElement?.blur()
    route.setAttribute('aria-expanded', String(open))
  }
  const explore = explorer({
    name: 'Soul Society',
    openMap: () => menu(true),
    paint: drawCity,
    controls: [
      [route, 'map', 'Map (M)'],
      [sight.button, 'eye', 'Change view (V)'],
      [get('nav a'), 'exit', 'Exit to title'],
    ],
    pins: [...stops.map(({ x, z }) => ({ x, z })), { x: portal.x, z: portal.z, portal: true }],
  })

  function place(a, b, angle) {
    x = a
    z = b
    yaw = angle
    clearInput()
    flight = perch = null
    hintFlight('')
    velocity = lift = 0
    Object.assign(body, {
      yaw: yaw + PI,
      stride: 0,
      reset: true,
      gait: 0,
      grade: 0,
      sprint: 0,
      swim: 0,
    })
  }
  function travel(id, arrival = false) {
    gate.reset()
    if (arrival) place(landing.x, landing.z, landing.yaw)
    else {
      const url = new URL(location.href)
      url.searchParams.delete('gate')
      const [key, , a, b, angle] = places.find((s) => s[0] === id) ?? places[0]
      if (x !== undefined) {
        const prev = nearest(x, z)
        if (prev && prev.id !== key) previous = prev.id
      }
      place(a, b, angle)
      url.searchParams.set('stop', key)
      history.replaceState(null, '', url)
    }
    const landmark = ['centre', 'senzaikyu', 'senkaimon'].includes(id)
    tilt = !arrival && landmark ? -0.24 : 0.08
  }
  travel(new URL(location.href).searchParams.get('stop'), arriving(portal.id))

  route.onclick = () => menu(panel.hidden)
  listenRealm('keydown', (e) => {
    if (activatesControl(e) || document.querySelector('dialog[open]')) return
    if (!panel.hidden) {
      if (e.key === 'Tab') {
        const items = panel.querySelectorAll('button:not([hidden]):enabled')
        const first = items[0],
          last = items[items.length - 1]
        if (document.activeElement === (e.shiftKey ? first : last)) {
          e.preventDefault()
          ;(e.shiftKey ? last : first).focus()
        }
      }
      if (!e.repeat && (e.code === 'KeyM' || e.code === 'Escape')) {
        e.preventDefault()
        menu(false)
      }
      return
    }
    if (e.code === 'Space') e.preventDefault()
    if (!e.repeat) {
      if (e.code === 'KeyM') {
        e.preventDefault()
        return menu(true)
      }
      if (e.code === 'Space') {
        if (jump.press(e.timeStamp)) toggle = true
        else tap = true
      }
    }
    keys.add(e.code)
  })
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm('blur', clearInput)
  function look(dx, dy) {
    if (!panel.hidden) return
    yaw -= (dx * 0.004 * preferences.sensitivity) / 100
    tilt = clamp(
      tilt + ((dy * 0.004 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
      firstPerson() ? -1.1 : flight ? -0.62 : -0.24,
      1.05,
    )
  }
  touchControls({ canvas, turn: (dx, dy) => look(dx, dy), still: () => !panel.hidden })
  keyButton(dress(get('#valley-jump'), 'jump', 'jump'), ['Space'])
  canvas.onpointerdown = (e) => {
    if (!document.pointerLockElement) canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (document.pointerLockElement || e.pointerType === 'touch') return
    if (canvas.hasPointerCapture(e.pointerId)) look(e.movementX, e.movementY)
  }
  captureMouse(canvas, { turn: (dx, dy) => look(dx * 0.55, dy * 0.55), blocked: () => !panel.hidden })
  canvas.onwheel = (e) => {
    distance = clamp(distance + 0.004 * e.deltaY, 2.8, 9)
  }

  let t = 0,
    firstPaint = true,
    lastBoom
  const target = new T.Vector3(),
    arm = {}
  function frame(_now, dt) {
    sight.unveil()
    t += dt
    clock.value = t
    folk.begin(dt, { x, y: body.y, z })
    if (document.querySelector('dialog[open]')) clearInput()
    const minTilt = firstPerson() ? -1.1 : flight ? -0.62 : -0.24
    if (tilt < minTilt) tilt = min(minTilt, tilt + dt * 4)
    const moving =
      ['KeyW', 'KeyA', 'KeyS', 'KeyD'].some((k) => keys.has(k)) || !!stick.x || !!stick.y
    const swing = strikes.move(dt, { on: true, x, y: body.y, z, yaw, air: lift > 0, moving })
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || sprinting()
    const forward = swing.held ? 0 : clamp(keys.has('KeyW') - keys.has('KeyS') + stick.y, -1, 1),
      right = swing.held ? 0 : clamp(keys.has('KeyD') - keys.has('KeyA') + stick.x, -1, 1)
    const sx = sin(yaw),
      cz = cos(yaw)
    const a = x,
      b = z
    body.sprint = damp(body.sprint, run && (forward || right) ? 1 : 0, 12, dt)
    if (toggle && !swing.held) {
      if (flight) {
        flight.landing = !flight.landing
        hintFlight(flight.landing ? 'Landing · Steer to open ground' : 'Hovering')
      } else {
        flight = takeOff(x, z, (perch ?? footing(x, z)) + lift, perch !== null, surface)
        if (flight) perch = null
        hintFlight(flight ? 'Sky walk · Hold Jump to rise · Double-tap to land' : 'Find open sky')
      }
    }
    toggle = false
    const pace = flight ? 15 + 17 * body.sprint : 4.35 + 4.65 * body.sprint
    const step = (pace * dt) / max(1, hypot(forward, right))
    const dx = (right * cz - forward * sx) * step + swing.x,
      dz = (-forward * cz - right * sx) * step + swing.z
    let support
    if (flight) {
      const rise = Number(keys.has('Space')) - Number(keys.has('KeyC'))
      const next = fly(flight, x, z, dx, dz, rise, dt, surface)
      x = next.x
      z = next.z
      velocity = 0
      support = next.support
      lift = flight.y - footing(x, z)
      if (next.landed) {
        perch = next.raised
        lift = 0
        flight = null
        hintFlight('')
        jump.reset()
      }
    } else {
      if (perch !== null) {
        const next = traverse(surface, x, z, perch, dx, dz)
        x = next.x
        z = next.z
        perch = next.y
      } else {
        const from = footing(x, z)
        const up = hypot(dx, dz) ? clamp(footing(x + dx, z + dz) - from, -0.4, 0.4) : 0
        const k = up ? hypot(dx, dz) / hypot(hypot(dx, dz), up) : 1
        if (dx || dz) [x, z] = slide(x, z, dx * k, dz * k)
      }
      if (tap && !swing.held && !lift) velocity = 7.2
      velocity -= 18 * dt
      lift = max(0, lift + velocity * dt)
      if (!lift) velocity = 0
    }
    tap = false
    const base = perch ?? footing(x, z)
    const y = base + lift
    const len = hypot(x - a, z - b)
    if (len > 0.00001 && !swing.held) body.yaw = atan2(x - a, z - b)
    body.gait = damp(body.gait ?? 0, len > 0.00001 && !flight ? 1 : 0, 19, dt)
    if (!flight) body.stride = (body.stride ?? 0) + hypot(len, 0) * (3.32 - 1.26 * body.sprint)
    if (swing.held) body.yaw = swing.yaw
    if (noticeTime > 0) {
      noticeTime -= dt
      if (noticeTime <= 0) hintFlight('')
    }
    const cut = body.reset
    pose(
      Object.assign(body, {
        x,
        y,
        z,
        flying: !!flight,
        air: flight ? 1 : min(lift * 4, 1),
        altitude: flight ? max(0, y - support) : lift,
        run: body.sprint * body.gait,
      }),
      t,
    )
    strikes.pose(dt, pose.rig.root, pose.rig, camera)
    flush()
    body.reset = false

    // Camera: a boom that glides smoothly along walls and never vibrates across doorways/floors.
    const orbit = flightOrbit(arm, flight, dt, firstPaint || cut)
    const reach = distance * (1 + 0.35 * orbit)
    target.set(x, followHeight(arm, y + 1.32, flight || lift > 0, dt, firstPaint || cut), z)
    const raised = !!flight || perch !== null
    const pitch = raised ? floorOrbit(tilt, reach, target.y - (support ?? base) - 0.3) : tilt
    let boom = reach * cos(pitch),
      incline = Math.tan(pitch),
      cover = Infinity
    const obstacle = (u, v) => {
      const top = topAt(u, v, 0.08)
      return top !== null && top > y + 0.75
    }
    boom = glideBoom(arm, x, z, sx, cz, boom, lensRadius(camera), obstacle, dt, firstPaint || cut)
    if (raised) {
      const sweep = flightArm(surface, x, y, z, sx, cz, target.y, boom, incline)
      boom = sweep.boom
      incline = sweep.incline
      cover = sweep.cover
    } else for (let s = 0.32; s <= boom + 0.1; s += 0.2) {
      const d = min(boom, s)
      incline = max(incline, (max(footing(x + sx * d, z + cz * d), 0) + 0.45 - target.y) / d)
      boom = min(boom, max(1.65, reach / hypot(1, incline)))
    }
    lastBoom = boom = settleBoom(lastBoom, boom, dt, firstPaint || cut)
    const aim = aimBoom(boom, 1.65)
    if (aim > boom) {
      target.x -= sx * (aim - boom)
      target.z -= cz * (aim - boom)
    }
    camera.position.set(x + sx * boom, target.y + shoulderLift(aim, incline, orbit), z + cz * boom)
    camera.position.y = min(camera.position.y, cover - 0.25)
    if (tilt < -0.24 && !firstPerson())
      target.y += pavementLook(tilt, aim, orbit, camera.position.y, target.y, y + 0.9, camera.fov)
    camera.lookAt(target)
    strikes.lens(camera, obstacle)
    sight.apply(
      camera,
      { x, y: y + 1.56, z, yaw, pitch: -tilt },
      traveler,
      dt,
      !!strikes.casting,
      cut,
    )
    camera.updateMatrixWorld()

    gate.update({ x, y, z }, dt, panel.hidden && !lift)
    town.update(t, dt, body)
    if (!town.near) greeted = null
    else if (!flight && !lift && noticeTime <= 0 && greeted !== town.near.id) {
      hintFlight(town.near.message)
      greeted = town.near.id
    }
    grove.step(t, camera.position)
    daylight.tick(dt)
    beam.value.copy(sunDir)
    sky.position.set(x, 0, z)
    const margin = edge - hypot(x, z)
    updateBoundary(margin)
    if (margin < 10 && noticeTime <= 0) hintFlight('Realm boundary · Turn back toward Seireitei')
    const indoors = !flight && perch === null && hypot(x, z) > wall.r && base > ground(x, z) + 0.05
    hearth.intensity = damp(hearth.intensity, indoors ? 18 + Math.sin(t * 7.2) * 1.6 : 0, 8, dt)
    if (hearth.intensity > 0.05) hearth.position.set(x, y + 2.1, z)
    // Move a static shadow window in whole texel groups, with ample
    // overlap around the traveler. The moving silhouette stays at full rate.
    const shadowStep = Math.min(16, 256 * shadowSpan / sun.shadow.mapSize.x)
    const snapX = Math.round(x / shadowStep) * shadowStep
    const snapZ = Math.round(z / shadowStep) * shadowStep
    if (snapX !== sun.target.position.x || snapZ !== sun.target.position.z || cut)
      renderer.shadowMap.needsUpdate = true
    sun.target.position.set(snapX, 0, snapZ)
    sun.position.set(
      snapX + sunDir.x * 320,
      sunDir.y * 320,
      snapZ + sunDir.z * 320,
    )
    const near = nearest(x, z)
    const name = hypot(x, z) <= hill.r || hypot(near.x - x, near.z - z) < 130 ? near.name : 'Soul Society'
    if (title.textContent !== name) title.textContent = name
    explore.update({
      controls: flight ? 'flight' : indoors ? 'indoors' : 'jump',
      x, z, yaw, facing: body.yaw - PI, visible: panel.hidden, radius: 90,
    })
    particles.step(dt, { x, y, z }, hypot(x, z) < wall.r ? 'stone' : 'grass', lift > 0, {
      beat: body.stride / PI - 0.5,
      indoors,
    })
    frames.screen.submit(
      scene,
      camera,
      () => {
        for (const cell of outskirts)
          cell.mesh.visible = visibleBeyondWall(camera.position, cell.center, cell.radius, cell.top)
        camera.updateWorldMatrix(true, false)
        clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        frustum.setFromProjectionMatrix(clip, camera.coordinateSystem)
        // Three tests a bounding sphere by default. The long, low city
        // batches have much tighter boxes, particularly from above.
        const refresh = renderer.shadowMap.needsUpdate || sun.shadow.needsUpdate
        if (refresh) sun.updateMatrixWorld()
        if (refresh) {
          sun.target.updateMatrixWorld()
          sun.shadow.updateMatrices(sun)
        }
        const shadowView = sun.shadow.getFrustum()
        for (const { object, box } of cells) {
          if (frustum.intersectsBox(box) && !behindHill(camera.position, box)
              && !behindCityWall(camera.position, box)) object.layers.enable(0)
          else object.layers.disable(0)
          if (refresh && object.castShadow) {
            if (shadowView.intersectsBox(box)) object.layers.enable(2)
            else object.layers.disable(2)
          }
        }
        reflection.draw(renderer, scene, camera, pond, sun, t)
        particles.draw()
        paint(
          scene,
          night.value,
          0,
          () => renderer.render(scene, camera),
          { object: traveler, anchor: body },
        )
      },
      traveler,
    )
  }
  const frames = timeline(
    renderer,
    frame,
    () => !!document.querySelector('dialog[open]') || !panel.hidden,
  )
  const clearStage = await stageParty(scene)
  // Prime already renders the visible materials into the real HDR target.
  // Let that submission finish before enabling play and starting the clock.
  frames.prime()
  firstPaint = false
  await renderer.backend.device?.queue.onSubmittedWorkDone()
  clearStage()
  document.getElementById('launch').remove()
  frames.start()
  if (import.meta.env.DEV) {
    onRealmExit(() => {
      delete window.bleachPose
      delete window.bleachScene
      delete window.bleachSurface
      delete window.bleachStats
    })
    window.bleachScene = scene
    window.bleachSurface = surface
    window.bleachPose = (a, b, angle, pitch = 0.1, dist = 5, altitude = null) => {
      place(a, b, angle)
      if (altitude !== null) {
        flight = { y: altitude, vy: 0, landing: false }
        lift = altitude - footing(x, z)
      }
      tilt = pitch
      distance = dist
    }
    window.bleachStats = () => ({
      x,
      y: body.y,
      z,
      yaw,
      tilt,
      lift,
      flying: !!flight,
      perch,
      landing: !!flight?.landing,
      reach: abs(edge),
      reflection: reflection.strength.value,
      draws: renderer.info.render.drawCalls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
      ...town.count,
    })
  }
}
