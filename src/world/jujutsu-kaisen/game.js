import { lights } from '../../render/lighting-cycle.js'
import { flightGesture, flightVelocity } from '../../shared/flight-gesture.js'
import { districtVisibility } from './maps/visibility.js'
import { lobby } from './maps/skyline.js'
import {
  innerDoor,
  exitDoor,
  onDoor,
  doorMotion,
  pullHandle,
  crossingTime,
  doorDuration,
} from './maps/doorway.js'
import './field.css'
import { sea, swimDepth, span } from './maps/coast.js'
import { shoreline } from './maps/water.js'
import { resolve } from '../../entry/options.js'
import { landscape, chart, drawMap } from './maps/landscape.js'
import { architecture } from './maps/architecture.js'
import { stops, nearest, half, streetExit, harajuku } from './maps/plan.js'
import {
  east,
  eastAt,
  eastStops,
  chiyoda,
  extension,
  passages,
  decks,
  axis,
  lip,
  entrances,
  rooms,
  observatories,
  gateStops,
  entrance,
  navigation,
  deckAt,
} from './maps/routes.js'
import { subway } from './maps/subway.js'
import { insideMaterial, freeGroup } from './maps/fitout.js'
import { interior } from './maps/interior.js'
import { residents } from './character/residents.js'
import { clamp } from '../../shared/terrain-math.js'
import * as T from 'three/webgpu'
import { aimBoom, flightOrbit, followHeight, glideBoom, lensRadius, pavementLook, settleBoom, shoulderLift } from '../../render/boom.ts'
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
import '../demon-slayer/valley.css'

const { sin, cos, hypot, atan2, PI, max, min } = Math
export const portal = { id: 'jjk', x: 0, y: 0, z: 31.8, yaw: PI }
export const landing = emerge(portal)
export async function explore() {
  document.title = 'Uncanon · Jujutsu Kaisen'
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
    camera.fov = explorationFov(q.fov, 'jjk') + 9
    camera.updateProjectionMatrix()
    if (renderScale === q.renderScale) return
    renderScale = q.renderScale
    resize()
  })
  listenRealm('resize', resize)
  scene.background = new T.Color(0xffdbbe)
  scene.fog = new T.FogExp2(0xdabcd0, 0.0078)

  const sunDir = new T.Vector3(-0.46, 0.72, 0.52).normalize()
  const sun = new T.DirectionalLight(0xffdfa7, 2.65)
  const shadowHalf = 76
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
  const skyLight = new T.HemisphereLight(0xffebef, 0xb99d86, 1.4)
  scene.add(skyLight)
  scene.add(new T.DirectionalLight(0xaac8eb, 0.38).translateX(200).translateY(140).translateZ(-220))
  const clock = { value: 0 }
  beam.value.copy(sunDir)
  beamTint.value.setRGB(0.28, 0.22, 0.16)
  onRealmExit(releaseNodes)
  const district = new T.Group()
  scene.add(district)
  const land = new T.Group()
  const horizon = landscape(land, clock)
  district.add(land, horizon)
  const swingStreet = architecture(land)
  // Keep the daylight depth map static. The shared traveler pass draws the
  // skinned silhouette separately every frame.
  sun.shadow.camera.layers.set(2)
  district.traverse((o) => {
    if (o.castShadow) o.layers.enable(2)
  })
  const water = shoreline(district, clock)
  onRealmExit(water.dispose)
  onPreferences((q) => water.configure(resolve(q), q.quality !== 'low' && q.jjkReflections))
  const nav = navigation()
  const materials = insideMaterial()
  const lobbies = new Map()
  for (const r of rooms.filter((r) => r.up)) {
    const hall = lobby(r, materials)
    hall.position.set(r.door[0], 0, r.door[1])
    hall.userData.swing = (_, a) => swingStreet(r, -a)
    lobbies.set(r, hall)
    land.add(hall)
  }
  const showDistrict = districtVisibility(district, land)
  const underground = new T.Group()
  scene.add(underground)
  const showDecks = subway(underground, materials)
  const openAir = scene.fog
  const daylight=lights(scene,renderer,sun,skyLight,sunDir,{sky:horizon,baseFog:openAir,initial:15.6})
  const overlookFog = new T.FogExp2(0xe6cbd1, 0.00465)
  const enclosed = new T.FogExp2(0x526277, 0.009)
  let cachedRoom
  function enter(target) {
    nav.set(target)
    const tower = nav.room?.tower
    // The room's rear wall is the north edge of the selected tower.
    district.rotation.y = tower ? PI : 0
    if (tower) district.position.set(tower.x, -tower.h - 0.28, tower.z - tower.d / 2)
    else if (nav.room?.up) district.position.set(-nav.room.door[0], 0, -nav.room.door[1])
    else district.position.set(0, 0, 0)
    if (cachedRoom) cachedRoom.model.removeFromParent()
    if (!nav.room || nav.room.up) return
    if (cachedRoom?.room !== nav.room) {
      if (cachedRoom) freeGroup(cachedRoom.model, materials)
      cachedRoom = { room: nav.room, model: interior(nav.room, materials, clock) }
      if (!nav.room.link && !nav.room.down) innerDoor(cachedRoom.model, nav.room, materials)
    }
    scene.add(cachedRoom.model)
  }
  onRealmExit(() => {
    if (cachedRoom) freeGroup(cachedRoom.model, materials)
    for (const hall of lobbies.values()) freeGroup(hall, materials)
    freeGroup(underground, materials)
    materials.dispose()
  })
  const gate = realmGate(scene, portal)
  onRealmExit(() => {
    gate.dispose()
    const shapes = new Set()
    district.traverse((o) => {
      if (o.geometry) shapes.add(o.geometry)
      if (o.material?.map?.isCanvasTexture) o.material.map.dispose()
      if (o.isInstancedMesh && o.material?.transparent) o.material.dispose()
      if (o.isInstancedMesh) o.dispose()
    })
    for (const shape of shapes) shape.dispose()
    sun.shadow.dispose()
  })
  const ui = document.createElement('section')
  ui.id = 'valley'
  ui.dataset.gate = 'jjk'
  ui.innerHTML = `<header><small>REALM 06  /  JUJUTSU KAISEN</small><strong></strong></header>
 <div id="notice" role="status"></div>
 <nav><button id="route" aria-expanded="false">Map · M</button><a href="?">Exit to title</a></nav>
 <aside id="ridge-atlas" role="dialog" aria-modal="true" aria-label="Jujutsu Kaisen map" hidden></aside>
<button id="ask" hidden>Talk</button>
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
  const ask = get('#ask')
  const flightTap = flightGesture()
  let tap = false,
    toggleFlight = false,
    flying = false,
    flyY = 0
  let crossing = null
  const veil = document.createElement('div')
  veil.className = 'door-veil'
  ui.append(veil)
  function clearInput() {
    keys.clear()
    tap = toggleFlight = false
    flightTap.reset()
  }
  function hint(message) {
    notice.textContent = message
    notice.classList.toggle('shown', !!message)
    noticeTime = message ? 5 : 0
  }
  const folk = bystanders({ puff: (at) => impact(scene, at, 'earth') })
  const town = residents(scene, folk, hint)
  onRealmExit(town.dispose)
  function interactTarget() {
    if (nav.room?.up && Math.abs(x) < 1.85 && z < -7.55)
      return { label: 'Lift to 21F · Observatory', id: nav.room.up, elevator: true }
    if (nav.room?.down)
      return Math.abs(x) < 1.85 && z > -3.65
        ? { label: 'Lift to 1F · Lobby', id: nav.room.down, elevator: true }
        : null
    if (nav.room?.link && Math.abs(x) < 2 && z < 3 - nav.room.depth)
      return { label: 'Lift to ' + nav.room.link.name, id: nav.room.link.id }
    if (nav.room) return Math.abs(x) < 2 && z > -3.3 ? { label: 'Return outside', id: 'out' } : null
    if (nav.below) {
      if (eastAt(x) === chiyoda && x > chiyoda.x + chiyoda.depth - 3 && Math.abs(z - chiyoda.z) < 2)
        return { label: 'Exit 2 to Harajuku', id: 'street2' }
      const wing = extension(deckAt(z), x, z)
      if (wing && wing.depth > wing.p.depth - 3 && Math.abs(wing.across) < 2) {
        const gate = gateStops.find((g) => g.link === wing.p)
        if (gate) return { label: 'Lift to ' + gate.name, id: 'lift-' + gate.id }
      }
      return wing?.p.id === 'exit13' && wing.depth > wing.p.depth - 3
        ? { label: 'Exit 13 to Shibuya', id: 'street13' }
        : null
    }
    if (
      Math.abs(x - streetExit.x) < streetExit.w / 2 &&
      z > streetExit.z + streetExit.d / 2 &&
      z < streetExit.z + 4.5
    )
      return { label: 'Exit 13 to B1', id: 'exit13' }
    if (
      Math.abs(x - harajuku.x) < harajuku.w / 2 &&
      z > harajuku.z + harajuku.d / 2 &&
      z < harajuku.z + 4.5
    )
      return { label: 'Exit 2 to Chiyoda line', id: 'exit2' }
    const door = entrance(x, z)
    return door ? { label: door.name, id: door.id } : null
  }
  function interact() {
    const next = interactTarget()
    if (crossing) return
    const room = nav.room ?? (next && entrance(x, z))
    if (next && room && !room.link && (next.elevator || next.id === room.id || next.id === 'out')) {
      if (lift || strikes.casting) return
      clearInput()
      const model = nav.room && (lobbies.get(room) ?? cachedRoom.model)
      const exit = room.up ? [0, 0.26, PI] : exitDoor
      crossing = {
        elevator: next.elevator,
        room,
        id: next.id,
        door: next.elevator
          ? room.up
            ? [0, -10.82, 0]
            : [0, -0.71, PI]
          : nav.room
            ? exit
            : room.door,
        swing: next.elevator
          ? (_, a) => model.userData.lift(a)
          : nav.room
            ? model.userData.swing
            : swingStreet,
        x,
        z,
        yaw,
        tilt,
        time: 0,
        arrived: false,
      }
    } else if (next) travel(next.id)
    else if (!nav.inside) town.interact()
  }
  ask.onclick = interact

  const paint = ink(renderer, camera, 'jjk')
  const traveler = new T.Group()
  scene.add(traveler)
  const squad = company(traveler),
    pose = squad.recruit(0x3b4a66, 0, travelerSlot()),
    flush = squad.seal()
  const strikes = combat(scene, {
    open: (u, v) => !nav.solid(u, v),
    floor: nav.height,
    aim: (range, heading) => (nav.inside ? null : folk.aim({ x, y: body.y, z }, heading, range)),
    land(attack, point, slot) {
      if (!nav.inside) folk.strike(point, attack.radius, slot, { x, y: body.y, z }, attack)
      impact(scene, point, 'stone', attack.radius > 3)
    },
  })
  const sight = eyeView({ blocked: () => !panel.hidden })
  get('nav').insertBefore(sight.button, get('nav a'))
  let previous
  const showAtlas = folio(panel, {
    half,
    title: 'Jujutsu Kaisen',
    number: '06',
    stops,
    draw: chart,
    size: 1200,
    fallback: ['village', 'high'],
    travel(id) {
      travel(id)
      menu(false)
    },
    close: () => menu(false),
  })
  function menu(open) {
    if (crossing) return
    clearInput()
    const wasOpen = !panel.hidden
    panel.hidden = !open
    for (const child of ui.children) if (child !== panel) child.inert = open
    if (open) {
      gate.update({ x, y: body.y, z }, 0, false)
      notice.classList.remove('shown')
      const [u, v] = nav.room?.door ?? (nav.below ? [102, 1] : [x, z])
      showAtlas(u, v, yaw, previous)
      for (const d of panel.querySelectorAll('[data-floor]')) d.remove()
      for (const d of [...decks, ...eastStops, ...gateStops]) {
        const jump = document.createElement('button')
        jump.dataset.floor = d.id
        jump.textContent = d.name
        jump.onclick = () => {
          travel(d.id)
          menu(false)
        }
        panel.querySelector('.places').append(jump)
      }
    } else if (wasOpen) document.activeElement?.blur()
    route.setAttribute('aria-expanded', String(open))
  }
  const outdoorPins = [
    ...stops.map(([, , x, z]) => ({ x, z })),
    { x: portal.x, z: portal.z, portal: true },
  ]
  const pins = []
  let sheet
  const explore = explorer({
    name: 'Jujutsu Kaisen',
    openMap: () => menu(true),
    paint(ctx) {
      if (!nav.inside) return drawMap(ctx)
      ctx.fillStyle = '#202c43'
      ctx.fillRect(-400, -400, 800, 800)
      if (nav.below)
        for (const p of passages) {
          const u = axis + p.x,
            v = p.deck.z + p.z
          ctx.fillStyle = '#bdbdb1'
          ctx.fillRect(u, v - p.width / 2, p.side * p.depth, p.width)
          ctx.fillStyle = '#657184'
          for (const f of p.items)
            ctx.fillRect(u - p.side * f.z - f.d / 2, v + p.side * f.x - f.w / 2, f.d, f.w)
        }
      if (nav.below)
        for (const r of east) {
          ctx.fillStyle = r.flight ? '#ebba65' : '#bdbdb1'
          ctx.fillRect(r.x, r.z - r.width / 2, r.depth, r.width)
          ctx.fillStyle = '#657184'
          for (const f of r.items) ctx.fillRect(r.x - f.z - f.d / 2, r.z + f.x - f.w / 2, f.d, f.w)
        }
      for (const r of nav.room ? [nav.room] : decks) {
        const a = r.level ? axis : 0,
          b = r.level ? r.z : 0
        ctx.fillStyle = '#bdbdb1'
        ctx.fillRect(a - r.width / 2, b - r.depth, r.width, r.depth)
        ctx.fillStyle = '#ebba65'
        ctx.fillRect(a - 2.5, b - 0.2, 5, r.level ? 10.2 : 1)
        ctx.fillStyle = '#657184'
        for (const f of r.items) {
          if (f.kind === 'overlook') {
            ctx.beginPath()
            ctx.ellipse(a + f.x, b + f.z, f.w / 2, f.d / 2, 0, 0, PI * 2)
            ctx.fill()
          } else ctx.fillRect(a + f.x - f.w / 2, b + f.z - f.d / 2, f.w, f.d)
        }
      }
    },
    controls: [
      [route, 'map', 'Map (M)'],
      [sight.button, 'eye', 'Change view (V)'],
      [get('nav a'), 'exit', 'Exit to title'],
    ],
    pins,
  })

  function place(a, b, angle) {
    town.reset()
    x = a
    z = b
    yaw = angle
    clearInput()
    hint('')
    velocity = lift = 0
    nav.locate(x, z)
    Object.assign(body, {
      y: nav.height(x, z),
      yaw: yaw + PI,
      stride: 0,
      reset: true,
      gait: 0,
      grade: 0,
      sprint: 0,
      swim: 0,
    })
  }
  function endCrossing() {
    if (!crossing) return
    crossing.swing(crossing.room, 0)
    crossing = null
    veil.style.opacity = '0'
  }
  function tickDoor(dt) {
    const c = crossing
    c.time = Math.min(doorDuration, c.time + dt)
    const m = doorMotion(c.time)
    if (c.elevator) {
      m.reach = 0
      m.walk = 1.45 * (1 - T.MathUtils.smoothstep(c.time, 0.96, 1.58))
      m.angle = 1.47 * T.MathUtils.smoothstep(c.time, 0.38, 0.96)
    }
    c.motion = m
    veil.style.opacity = String(m.veil)
    if (c.time < crossingTime) {
      const angle = c.door[2]
      yaw = c.yaw + atan2(sin(angle - c.yaw), cos(angle - c.yaw)) * m.align
      tilt = T.MathUtils.lerp(c.tilt, 0.13, m.align)
      c.swing(c.room, m.angle)
    } else if (!c.arrived) {
      c.swing(c.room, 0)
      c.arrived = true
      travel(c.id, false, true)
      c.endX = x
      c.endZ = z
    }
  }
  function moveDoor() {
    const c = crossing
    const m = c.motion
    if (!c.arrived) {
      const [u, v] = onDoor(c.door, 0, m.walk)
      x = T.MathUtils.lerp(c.x, u, m.align)
      z = T.MathUtils.lerp(c.z, v, m.align)
      body.yaw = c.door[2] + PI
    } else {
      const delta = (nav.room ? 2.45 : 0.88) * (1 - m.arrival)
      x = c.endX + sin(yaw) * delta
      z = c.endZ + cos(yaw) * delta
      if (c.time >= doorDuration) endCrossing()
    }
  }
  function travel(id, arrival = false, throughDoor = false) {
    if (!throughDoor) endCrossing()
    gate.reset()
    tilt = 0.11
    const lift = gateStops.find((g) => 'lift-' + g.id === id)
    const room =
      lift ?? entrances.find((r) => r.id === id) ?? observatories.find((r) => r.id === id)
    const deck = decks.find((r) => r.id === id)
    const eastStop = eastStops.find((r) => r.id === id)
    if (!arrival && (eastStop || id === 'street2' || id === 'exit2' || id === 'meiji')) {
      enter(id === 'street2' ? null : decks[4])
      if (id === 'street2') place(harajuku.x, harajuku.z + 3, PI)
      else if (id === 'exit2') place(chiyoda.x + chiyoda.depth - 2, chiyoda.z, PI / 2)
      else if (id === 'meiji') place(155, -161, -PI / 2)
      else place(eastStop.x + 3, eastStop.z, -PI / 2)
      const url = new URL(location.href)
      url.searchParams.delete('gate')
      url.searchParams.set('stop', id)
      history.replaceState(null, '', url)
      return
    }
    const lower = gateStops.find((g) => g.link.id === id)
    if (!arrival && (lower || id === 'street13' || id === 'exit13')) {
      const p = lower?.link ?? passages.find((p) => p.id === 'exit13')
      const street = id === 'street13'
      enter(street ? null : p.deck)
      if (street) place(streetExit.x, streetExit.z + 3, PI)
      else place(axis + p.x + p.side * (p.depth - 2), p.deck.z + p.z, (p.side * PI) / 2)
      const url = new URL(location.href)
      url.searchParams.delete('gate')
      url.searchParams.set('stop', id)
      history.replaceState(null, '', url)
      return
    }
    const source = nav.room
    enter(arrival ? null : (room ?? deck ?? null))
    if (arrival) place(landing.x, landing.z, landing.yaw)
    else if (room || deck || (id === 'out' && source)) {
      const url = new URL(location.href)
      url.searchParams.delete('gate')
      if (id === 'out') {
        const [a, b, angle] = source.door
        place(a + 1.6 * sin(angle), b + 1.6 * cos(angle), angle + PI)
        url.searchParams.set('stop', nearest(x, z)[0])
      } else {
        if (deck) place(axis, deck.z - 4, 0)
        else if (lift) place(0, 2 - lift.depth, PI)
        else if (source?.down === room?.id && room?.up) place(0, -7, PI)
        else place(0, -3.8, 0)
        url.searchParams.set('stop', id)
      }
      history.replaceState(null, '', url)
    } else {
      const url = new URL(location.href)
      url.searchParams.delete('gate')
      const [key, , a, b, angle, pitch = 0.11] = stops.find((s) => s[0] === id) ?? stops[0]
      if (x !== undefined) {
        const prev = nearest(x, z)
        if (prev && prev[0] !== key) previous = prev[0]
      }
      place(a, b, angle)
      tilt = pitch
      url.searchParams.set('stop', key)
      history.replaceState(null, '', url)
    }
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
    if (crossing) return
    if (!e.repeat) {
      if (e.code === 'KeyM') {
        e.preventDefault()
        return menu(true)
      }
      if (e.code === 'Space') {
        if (flightTap.press(e.timeStamp)) toggleFlight = true
        else tap = true
      }
      if (e.code === 'KeyF') interact()
    }
    keys.add(e.code)
  })
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm('blur', clearInput)
  function look(dx, dy) {
    if (crossing || !panel.hidden) return
    yaw -= (dx * 0.004 * preferences.sensitivity) / 100
    tilt = clamp(
      tilt + ((dy * 0.004 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
      firstPerson() ? -1.1 : -0.88,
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
  captureMouse(canvas, {
    turn: (dx, dy) => look(dx * 0.55, dy * 0.55),
    blocked: () => !panel.hidden,
  })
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
    if (crossing) tickDoor(dt)
    if (nav.room && !nav.room.up) cachedRoom.model.userData.update?.(t)
    folk.begin(dt, { x, y: body.y, z })
    if (document.querySelector('dialog[open]')) clearInput()
    if (!firstPerson() && tilt < -0.88) tilt = min(-0.88, tilt + dt * 4)
    const moving =
      ['KeyW', 'KeyA', 'KeyS', 'KeyD'].some((k) => keys.has(k)) || !!stick.x || !!stick.y
    if (crossing || nav.inside) flying = false
    const wet = nav.inside || flying ? 0 : swimDepth(nav.height(x, z))
    const swing = strikes.move(dt, {
      on: !crossing && !flying && wet < 0.4,
      x,
      y: body.y,
      z,
      yaw,
      air: lift > 0 || flying,
      moving,
    })
    if (toggleFlight && !crossing && !swing.held && !nav.inside) {
      flying = !flying
      if (flying) {
        flyY = Number.isFinite(body.y) ? body.y : nav.height(x, z) + lift
        velocity = 12
        hint('Hold Space to climb or C to descend')
      } else {
        velocity = 0
        hint('Landing')
      }
    }
    toggleFlight = false
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || sprinting()
    const forward = swing.held ? 0 : clamp(keys.has('KeyW') - keys.has('KeyS') + stick.y, -1, 1),
      right = swing.held ? 0 : clamp(keys.has('KeyD') - keys.has('KeyA') + stick.x, -1, 1)
    const sx = sin(yaw),
      cz = cos(yaw)
    const a = x,
      b = z
    body.sprint = damp(body.sprint, run && (forward || right) ? 1 : 0, 12, dt)
    const pace = flying
      ? 24 + 18 * body.sprint
      : T.MathUtils.lerp(4.35 + 4.65 * body.sprint, 2.65 + 2.55 * body.sprint, wet)
    const step = (pace * dt) / max(1, hypot(forward, right))
    const dx = (right * cz - forward * sx) * step + swing.x,
      dz = (-forward * cz - right * sx) * step + swing.z
    if (crossing) moveDoor()
    else if (flying) {
      x = clamp(x + dx, -620, 620)
      z = clamp(z + dz, -620, 620)
    } else if (dx || dz) [x, z] = nav.move(x, z, dx, dz)
    const base = nav.height(x, z)
    const depth = nav.inside ? 0 : Math.max(0, sea - base)
    const afloat = nav.inside || flying ? 0 : swimDepth(base)
    if (flying) {
      const climb = Number(keys.has('Space')) - Number(keys.has('KeyC'))
      velocity = flightVelocity(velocity, climb, dt)
      flyY = clamp(flyY + velocity * dt, base, 260)
      lift = flyY - base
      if (climb < 0 && lift <= 0.05) {
        flying = false
        lift = velocity = 0
      }
      tap = false
    } else {
      if (!crossing && tap && !lift && !swing.held) velocity = afloat > 0.5 ? 4.4 : 7.2
      tap = false
      velocity -= 18 * dt
      lift = max(0, lift + velocity * dt)
      if (!lift) velocity = 0
    }
    const deep = nav.below && z < lip - 12
    const indoors = nav.room || deep
    district.visible = !indoors || !!nav.room?.tower || !!nav.room?.up
    // The tinted entrance glass becomes opaque beyond the approach.
    for (const [r, hall] of lobbies)
      hall.visible = nav.room === r || (!indoors && hypot(x - r.door[0], z - r.door[1]) < 28)
    // At this range the closest point on land is more than 3 fog
    // lengths away. Keep sky and moving water without the hidden city.
    land.visible = Math.max(Math.abs(x), Math.abs(z)) < 655
    underground.visible = !nav.room
    scene.fog = nav.room?.tower ? overlookFog : indoors && !nav.room?.up ? enclosed : openAir
    skyLight.intensity = nav.room?.tower || nav.room?.up ? 3.2 : indoors ? 2.28 : 1.4
    sun.intensity = indoors ? 1.28 : 2.65
    daylight.tick(dt,indoors)
    beam.value.copy(sunDir)
    if (nav.below && z > lip - 11) lift = Math.min(lift, 0.49)
    if (nav.below && z < decks[4].z - 19) lift = min(lift, 0.77)
    const submerged = nav.under && span(z, 0.4)
    if (submerged) lift = Math.min(lift, 0.21)
    const blend = lift > 0.25 ? 0 : afloat
    body.swim = nav.inside ? 0 : body.reset ? blend : damp(body.swim, blend, 12, dt)
    if (body.swim < 0.001) body.swim = 0
    const floatY = sea - 1.13 + 0.32 * (body.gait ?? 0) + 0.045 * sin(t * 2.1)
    const y = T.MathUtils.lerp(base, floatY, afloat) + lift
    const len = body.reset ? 0 : hypot(x - a, z - b)
    if (len > 0.00001 && !crossing && !swing.held) body.yaw = atan2(x - a, z - b)
    body.gait = damp(body.gait ?? 0, len > 0.00001 && !flying ? 1 : 0, 19, dt)
    if (!flying) body.stride = (body.stride ?? 0) + hypot(len, 0) * (3.32 - 1.26 * body.sprint)
    if (swing.held) body.yaw = swing.yaw
    if (noticeTime > 0) {
      noticeTime -= dt
      if (noticeTime <= 0) hint('')
    }
    const cut = body.reset
    pose(
      Object.assign(body, {
        x,
        y,
        z,
        air: flying ? 1 : min(lift * 4, 1),
        altitude: lift,
        flying,
        run: body.sprint * body.gait,
      }),
      t,
    )
    strikes.pose(dt, pose.rig.root, pose.rig, camera)
    if (crossing?.motion.reach) {
      crossing.error = pullHandle(pose.rig, crossing.door, crossing.motion)
      if (crossing.motion.reach === 1) crossing.peak = Math.max(crossing.peak ?? 0, crossing.error)
    }
    flush()
    body.reset = false

    // Camera: a boom that glides smoothly along walls and never vibrates across doorways/floors.
    const closeup = crossing && !crossing.arrived && !firstPerson() ? crossing.motion.align : 0
    const reach = T.MathUtils.lerp(distance, 2.42, closeup)
    const aimY = y + 1.32 + 0.42 * body.swim
    const soaring = flying || (lift > 0 && arm.orbit > 0 && !cut)
    const orbit = flightOrbit(arm, soaring, dt, firstPaint || cut)
    target.set(x, followHeight(arm, aimY, flying || lift > 0, dt, firstPaint || cut), z)
    let boom = reach * cos(tilt),
      incline = Math.tan(tilt)
    const obstacle = (u, v) => {
      const top = nav.obstacle(u, v, 0.1)
      return nav.inside ? top > 0.72 : top > max(0, y) + 0.75
    }
    boom = glideBoom(arm, x, z, sx, cz, boom, lensRadius(camera), obstacle, dt, firstPaint || cut)
    for (let s = 0.32; s <= boom + 0.1; s += 0.2) {
      const d = min(boom, s)
      incline = max(incline, (nav.height(x + sx * d, z + cz * d) + 0.45 - target.y) / d)
      boom = min(boom, max(1.65, reach / hypot(1, incline)))
    }
    lastBoom = boom = settleBoom(lastBoom, boom, dt, firstPaint || cut)
    const aim = aimBoom(boom, 1.65)
    if (aim > boom) {
      target.x -= sx * (aim - boom)
      target.z -= cz * (aim - boom)
    }
    camera.position.set(x + sx * boom, target.y + shoulderLift(aim, incline, orbit), z + cz * boom)
    const eye = camera.position
    if (nav.inside) {
      const car = nav.below && eye.z < decks[4].z - 19
      eye.y = min(
        eye.y,
        nav.height(eye.x, eye.z) + (nav.room ? nav.room.height - 0.48 : car ? 2.71 : 3.58),
      )
    } else {
      eye.y = max(eye.y, sea + 0.36)
      if (!flying && nav.under && y < 3.5 && (span(eye.z, 0.35) || submerged))
        eye.y = min(eye.y, 1.74)
    }
    if (nav.below && eye.z <= -18 && eye.z > -23) eye.y = min(eye.y, -0.28)
    if (
      !flying &&
      !nav.inside &&
      y < 3.5 &&
      Math.abs(eye.x) < 37 &&
      Math.abs(eye.z - 12) < 20 &&
      nav.height(eye.x, eye.z) > 0.3
    )
      eye.y = min(2.86, eye.y)
    if (!flying && !nav.inside && y < 3.5 && Math.abs(eye.x - 102) < 14 && eye.z < -4 && eye.z > -18)
      eye.y = min(3.25, eye.y)
    if (closeup) {
      const shift = 0.85 * closeup
      if (!obstacle(eye.x + cz * shift, eye.z - sx * shift)) {
        eye.x += cz * shift
        eye.z -= sx * shift
        target.x += cz * shift * 0.33
        target.z -= sx * shift * 0.33
      }
    }
    // Once the boom skims the pavement the lens can still pitch up.
    // Pitch follows the requested angle without driving the camera underground.
    if (tilt < -0.24 && !firstPerson())
      target.y += pavementLook(tilt, aim, orbit, eye.y, target.y, y + 0.9, camera.fov)
    camera.lookAt(target)
    strikes.lens(camera, closeup ? null : obstacle)
    sight.apply(
      camera,
      {
        x,
        y: nav.inside ? y + 1.56 : max(sea + 0.37, y + 1.56 - 0.27 * body.swim),
        z,
        yaw,
        pitch: -tilt,
      },
      traveler,
      dt,
      !!strikes.casting,
      cut,
    )
    horizon.position.set(camera.position.x, 0, camera.position.z)
    if (nav.room?.tower || nav.room?.up) district.worldToLocal(horizon.position)
    camera.updateMatrixWorld()

    gate.update({ x, y, z }, dt, panel.hidden && !lift && !nav.inside)
    town.update(t, dt, body, nav.inside)
    const link = interactTarget()
    const action = link ? 'F · ' + link.label : town.action
    ask.hidden = !!crossing || !action
    if (action && ask.textContent !== action) ask.textContent = action
    // Move the shadow frustum in coarse increments so the outer districts stay covered.
    const tx = Math.round(x / 32) * 32,
      tz = Math.round(z / 32) * 32
    const refresh =
      cut ||
      tx !== sun.target.position.x ||
      tz !== sun.target.position.z ||
      scene.userData.sunless !== !!indoors
    scene.userData.sunless = !!indoors
    sun.target.position.set(tx, 0, tz)
    sun.position.copy(sunDir).multiplyScalar(320).add(sun.target.position)
    renderer.shadowMap.needsUpdate ||= refresh
    const name =
      nav.room?.name ??
      (nav.below
        ? (eastAt(x)?.name ?? extension(deckAt(z), x, z)?.p.name ?? deckAt(z).name)
        : Math.max(Math.abs(x), Math.abs(z)) > 211
          ? 'Open sea'
          : z > 128 && base > sea
            ? 'Kerama · Outer islets'
            : nav.under && z < 106 && z > -191
              ? 'Yasohachi River'
              : nearest(x, z)[1])
    if (title.textContent !== name) title.textContent = name
    const mapId = nav.room?.id ?? (nav.below ? 'below' : 'surface')
    if (sheet !== mapId) {
      sheet = mapId
      pins.length = 0
      if (nav.room) {
        pins.push({ x: 0, z: -1, portal: true })
        if (nav.room.up) pins.push({ x: 0, z: -10, portal: true })
      } else if (nav.below) pins.push(...[...decks, ...eastStops].map((d) => ({ x: d.x, z: d.z })))
      else pins.push(...outdoorPins)
      explore.invalidateMap()
    }
    explore.update({
      controls: flying ? 'flight' : body.swim > 0.2 ? 'swim' : nav.room ? 'indoors' : 'field',
      x,
      z,
      yaw,
      facing: body.yaw - PI,
      visible: true,
      radius: nav.room ? nav.room.width : nav.below ? 32 : 48,
    })
    particles.step(
      dt,
      { x, y: depth > 0 ? sea + 0.04 : y, z },
      depth > 0 ? 'water' : base > 0 || nav.inside ? 'stone' : z > 91 ? 'sand' : 'grass',
      lift > 0,
      {
        paddle: body.swim > 0.55 ? t * 0.68 : undefined,
        beat: body.stride / PI - 0.5,
        indoors:
          !!nav.inside || (base > 0.3 && z > -6) || (Math.abs(x - 102) < 14 && z < -6 && z > -18),
      },
    )
    frames.screen.submit(
      scene,
      camera,
      () => {
        if (district.visible && land.visible) showDistrict(camera)
        if (!nav.room) showDecks(camera, nav.below)
        if (nav.inside) water.weight.value = 0
        else water.draw(renderer, scene, camera, sun, t, body, showDistrict)
        particles.draw()
        paint(
          scene,
          daylight.night.value,
          0,
          () => renderer.render(scene, camera),
          depth > 0.35 ? undefined : { object: traveler, anchor: body },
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
    window.jjkStats = () => ({
      x,
      z,
      y: body.y,
      yaw,
      stage: town.stage,
      door: crossing
        ? {
            time: crossing.time,
            angle: crossing.motion?.angle,
            reach: crossing.motion?.reach,
            error: crossing.error,
            peak: crossing.peak,
          }
        : null,
      inside: nav.room?.id ?? (nav.below ? (eastAt(x)?.id ?? deckAt(z).id) : null),
      swim: body.swim,
      under: nav.under,
      eye: camera.position.y,
      reflection: water.weight.value,
      draws: renderer.info.render.drawCalls,
      triangles: renderer.info.render.triangles,
    })
    window.jjkTravel = travel
    window.jjkPose = (u, v, a, p = 0.11) => {
      endCrossing()
      place(u, v, a)
      tilt = p
    }
    onRealmExit(() => {
      delete window.jjkTravel
      delete window.jjkStats
      delete window.jjkPose
    })
  }
}
