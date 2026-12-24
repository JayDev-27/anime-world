import * as T from 'three/webgpu'
import { aimBoom, glideBoom, lensRadius, settleBoom, shoulderLift } from '../../render/boom.ts'
import { impact, reactions } from '../../render/reactions.ts'
import { device } from '../../render/device.ts'
import { timeline } from '../../render/timeline.ts'
import { captureMouse } from '../../entry/cursor.js'
import { explorer } from '../../entry/explorer.js'
import { explorationFov } from '../../entry/options.js'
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
import { mountains, skyAndBarrier, terrain } from './maps/land.js'
import { soulLand, soulMasonry } from './maps/nodes.js'
import { trees } from './maps/trees.js'
import { blocked, clamp, edge, footing, ground, nearest, stops, topAt, wall } from './maps/plan.js'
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
  document.title = 'Anime World · Soul Society'
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.08, 5200)
  const renderer = await device()
  ownRenderer(renderer, scene)
  const particles = reactions(renderer, scene)
  const canvas = renderer.domElement
  renderer.shadowMap.enabled = true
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
  scene.fog = new T.Fog(0xd5e3ef, 940, 3200)

  // Warm afternoon Soul Society sunlight paired with cool sky bounce.
  const sunDir = new T.Vector3(-0.46, 0.72, 0.52).normalize()
  const sun = new T.DirectionalLight(0xfff4e2, 2.05)
  const shadowHalf = 135
  const shadowStep = (2 * shadowHalf) / 2048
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
  const masonryMat = soulMasonry(clock, night)
  const landMat = soulLand()
  onRealmExit(releaseNodes)
  const { sky } = skyAndBarrier(scene, clock, sunDir)
  mountains(scene)
  const gate = realmGate(scene, portal)
  terrain(scene, landMat)
  landmarks(scene, masonryMat, clock)
  cityBlocks(scene, masonryMat)
  houses(scene, masonryMat)
  const grove = trees(scene, clock)

  const ui = document.createElement('section')
  ui.id = 'valley'
  ui.dataset.gate = 'bleach'
  ui.innerHTML = `<header><small>REALM 05  /  BLEACH</small><strong></strong></header>
 <div id="notice" role="status"></div>
 <nav><button id="route" aria-expanded="false">Map · M</button><a href="?">Exit to title</a></nav>
 <div id="ridge-atlas" hidden></div>
 <footer></footer>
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
    speaking = 0
  const keys = new Set(),
    body = {}
  let tap = false
  const folk = bystanders({ puff: (at) => impact(scene, at, 'earth') })
  const town = souls(scene, folk)

  const paint = ink(renderer, camera)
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
      folk.strike(point, attack.radius, slot, { x, y: body.y, z })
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
    keys.clear()
    const wasOpen = !panel.hidden
    panel.hidden = !open
    for (const child of ui.children) if (child !== panel) child.inert = open
    if (open) {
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
    tilt = 0.08
  }
  travel(new URL(location.href).searchParams.get('stop'), arriving(portal.id))
  gate.reset()

  route.onclick = () => menu(panel.hidden)
  const walkable = (u, v) => !blocked(u, v) && ground(u, v) - footing(x, z) < 0.5 && v < edge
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
      if (e.code === 'Space') tap = true
    }
    keys.add(e.code)
  })
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm('blur', () => keys.clear())
  function look(dx, dy) {
    if (!panel.hidden) return
    yaw -= (dx * 0.004 * preferences.sensitivity) / 100
    tilt = clamp(
      tilt + ((dy * 0.004 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
      firstPerson() ? -1.1 : -0.24,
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
    lastBoom,
    camY
  const target = new T.Vector3(),
    arm = {}
  function frame(_now, dt) {
    sight.unveil()
    t += dt
    clock.value = t
    folk.begin(dt, { x, y: body.y, z })
    if (document.querySelector('dialog[open]')) keys.clear()
    if (!firstPerson() && tilt < -0.24) tilt = min(-0.24, tilt + dt * 4)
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
    const pace = 4.35 + 4.65 * body.sprint
    const step = (pace * dt) / max(1, hypot(forward, right))
    const dx = (right * cz - forward * sx) * step + swing.x,
      dz = (-forward * cz - right * sx) * step + swing.z
    const from = footing(x, z)
    const up = hypot(dx, dz) ? clamp(footing(x + dx, z + dz) - from, -0.4, 0.4) : 0
    const k = up ? hypot(dx, dz) / hypot(hypot(dx, dz), up) : 1
    const stuck = !walkable(x, z)
    if (dx && (stuck || walkable(x + dx * k, z))) x += dx * k
    if (dz && (stuck || walkable(x, z + dz * k))) z += dz * k
    // Jump: only on Jump, and it lands on whatever is below.
    if (tap && !swing.held && !lift) velocity = 7.2
    tap = false
    velocity -= 18 * dt
    lift = max(0, lift + velocity * dt)
    if (!lift) velocity = 0
    const base = footing(x, z)
    const y = base + lift
    const len = hypot(x - a, z - b)
    if (len > 0.00001 && !swing.held) body.yaw = atan2(x - a, z - b)
    body.gait = damp(body.gait ?? 0, len > 0.00001 ? 1 : 0, 19, dt)
    body.stride = (body.stride ?? 0) + hypot(len, 0) * (3.32 - 1.26 * body.sprint)
    if (swing.held) body.yaw = swing.yaw
    speaking = clamp(speaking + dt * -3.5)
    const cut = body.reset
    pose(
      Object.assign(body, {
        x,
        y,
        z,
        air: min(lift * 4, 1),
        altitude: lift,
        run: body.sprint * body.gait,
      }),
      t,
    )
    strikes.pose(dt, pose.rig.root, pose.rig, camera)
    flush()
    body.reset = false

    // Camera: a boom that glides smoothly along walls and never vibrates across doorways/floors.
    const reach = distance
    camY = firstPaint || cut || camY === undefined ? y + 1.32 : damp(camY, y + 1.32, 14, dt)
    target.set(x, camY, z)
    let boom = reach * cos(tilt),
      incline = Math.tan(tilt)
    const obstacle = (u, v) => {
      const top = topAt(u, v, 0.08)
      return top !== null && top > y + 0.75
    }
    boom = glideBoom(arm, x, z, sx, cz, boom, lensRadius(camera), obstacle, dt, firstPaint || cut)
    for (let s = 0.32; s <= boom + 0.1; s += 0.2) {
      const d = min(boom, s)
      incline = max(incline, (max(ground(x + sx * d, z + cz * d), 0) + 0.45 - target.y) / d)
      boom = min(boom, max(1.65, reach / hypot(1, incline)))
    }
    lastBoom = boom = settleBoom(lastBoom, boom, dt, firstPaint || cut)
    const aim = aimBoom(boom, 1.65)
    if (aim > boom) {
      target.x -= sx * (aim - boom)
      target.z -= cz * (aim - boom)
    }
    camera.position.set(x + sx * boom, target.y + shoulderLift(aim, incline), z + cz * boom)
    camera.lookAt(target)
    strikes.lens(camera)
    if (!speaking)
      sight.apply(
        camera,
        { x, y: y + 1.56, z, yaw, pitch: -tilt },
        traveler,
        dt,
        !!strikes.casting,
        cut,
      )
    camera.updateMatrixWorld()

    town.update(t, dt, body)
    grove.step(t)
    sky.position.set(x, 0, z)
    const indoors = footing(x, z) > ground(x, z) + 0.05
    hearth.intensity = damp(hearth.intensity, indoors ? 18 + Math.sin(t * 7.2) * 1.6 : 0, 8, dt)
    if (hearth.intensity > 0.05) hearth.position.set(x, y + 2.1, z)
    const snapX = Math.round(x / shadowStep) * shadowStep
    const snapZ = Math.round(z / shadowStep) * shadowStep
    sun.target.position.set(snapX, 0, snapZ)
    sun.position.set(
      snapX + sunDir.x * 320,
      sunDir.y * 320,
      snapZ + sunDir.z * 320,
    )
    const near = nearest(x, z)
    const name = hypot(near.x - x, near.z - z) < 130 ? near.name : 'Soul Society'
    if (title.textContent !== name) title.textContent = name
    explore.update({ x, z, yaw, facing: body.yaw - PI, visible: true, radius: 90 })
    const hint = 'WASD  Move   Shift  Run   Space  Jump   V  View   M  Map'
    const foot = get('footer')
    if (foot.textContent !== hint) foot.textContent = hint
    particles.step(dt, { x, y, z }, hypot(x, z) < wall.r ? 'stone' : 'grass', lift > 0, {
      beat: body.stride / PI - 0.5,
      indoors: false,
    })
    frames.screen.submit(
      scene,
      camera,
      () => {
        particles.draw()
        paint(
          scene,
          0,
          0,
          () => {
            renderer.render(scene, camera)
            if (firstPaint) {
              firstPaint = false
              void renderer.compileAsync(scene, camera)
            }
          },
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
  frames.prime()
  clearStage()
  document.getElementById('launch').remove()
  frames.start()
  if (import.meta.env.DEV) {
    onRealmExit(() => {
      delete window.bleachPose
      delete window.bleachScene
      delete window.bleachStats
    })
    window.bleachScene = scene
    window.bleachPose = (a, b, angle, pitch = 0.1, dist = 5) => {
      place(a, b, angle)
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
      reach: abs(edge),
      draws: renderer.info.render.drawCalls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
      ...town.count,
    })
  }
}
