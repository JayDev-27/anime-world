import { environmentClock } from '../../render/lighting-cycle.js'
import { flightGesture, flightVelocity } from '../../shared/flight-gesture.js'
import { stageParty } from '../../entry/party.js'
import { screeObstacle } from './maps/scree.js'
import { aimBoom, flightOrbit, glideBoom, lensRadius, settleBoom, traceBoom, shoulderLift } from '../../render/boom.ts'
import { impact, reactions } from '../../render/reactions.ts'
import { combat } from '../../shared/combat/controller.js'
import { bystanders } from '../../shared/combat/bystanders.js'
import { eyeView, firstPerson } from '../../shared/view.js'
import { timeline } from '../../render/timeline.ts'
import { device } from '../../render/device.ts'
import { activatesControl, listenRealm, ownRenderer, onRealmExit } from '../../shared/realm-life.js'
import { explorationFov, resolve } from '../../entry/options.js'
import { onPreferences, preferences } from '../../entry/settings.js'
import { atlas, drawValley, nearestStop } from './maps/atlas.js'
import { explorer } from '../../entry/explorer.js'
import { dress, keyButton, sprinting, stick, touchControls } from '../../entry/touch.js'
import { captureMouse } from '../../entry/cursor.js'
import { realmGate, arriving, depart, travelerSlot } from '../../shared/realm-gate.js'
import { banner, hallObstacle, castlegate } from './maps/castlegate.js'
import { shrine, shrineSetting, shrineObstacle } from './maps/shrine.js'
import { grove } from './maps/orchard.js'
import { practice } from './character/practice.js'
import { anchors, portalPoint, portalStep, doorwayView } from './maps/threshold.js'
import { ink } from './maps/ink.js'
import { landmarks } from './maps/landmarks.js'
import { verge } from './maps/verge.js'
import { wildlife } from './character/wildlife.js'
import { conversations } from './character/chat.js'
import { storey, roomCamera } from './maps/stairs.js'
import { openHouse, nearDoor, doors } from './maps/interiors.js'
import * as T from 'three/webgpu'
import { company } from './character/swordsman.js'
import { sparring } from './character/spar.js'
import { buildArchitecture } from './maps/architecture.js'
import { buildForest } from './maps/forest.js'
import { buildStreet } from './maps/street.js'
import { buildArtisans, dressing } from './character/artisans.js'
import { landscape } from './maps/landscape.js'
import { weather } from './maps/weather.js'
import {
  buildings,
  nearSite,
  courtWall,
  gateCamera,
  clear,
  ground,
  blocked,
  overlaps,
  stops,
  floor,
  plateau,
  swimming,
  bridges,
  river,
  clamp,
} from './maps/route.js'
import { leapTarget, mantle, nearestBank, plunge } from '../../shared/mantle.js'
import './valley.css'

export async function explore() {
  document.title = 'Anime World · Swordsmith Village'
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.06, 450)
  const renderer = await device()
  ownRenderer(renderer, scene)
  const particles = reactions(renderer, scene)
  const canvas = renderer.domElement
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  function resize() {
    renderer.setPixelRatio((Math.min(devicePixelRatio, 1.7) * preferences.renderScale) / 100)
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  let renderScale,
    configureWater = () => {}
  onPreferences((q) => {
    camera.fov = explorationFov(q.fov, 'demon-slayer')
    camera.updateProjectionMatrix()
    configureWater(resolve(q))
    if (renderScale === q.renderScale) return
    renderScale = q.renderScale
    resize()
  })
  listenRealm('resize', resize)
  const gate = realmGate(scene, shrine)
  const forest = buildForest(scene, ground, clear, camera)
  const architecture = buildArchitecture(scene, buildings)
  const folk = bystanders({ puff: (at) => impact(scene, at, 'earth') })
  const artisans = buildArtisans(scene, camera, folk)
  const terrain = landscape(scene)
  configureWater = terrain.configureWater
  configureWater(resolve(preferences))
  const effects = [
    terrain,
    shrineSetting(scene),
    grove(scene),
    buildStreet(scene),
    weather(scene, camera),
    forest,
    wildlife(scene),
    verge(scene),
    landmarks(scene),
    castlegate(scene, ground),
  ]
  forest.prepareStops()

  const ui = document.createElement('section')
  ui.id = 'valley'
  ui.innerHTML = `<header><small>REALM 03  /  DEMON SLAYER</small><strong></strong></header>
 <div id="practice" hidden><span></span><div><i></i></div></div><div id="bout" hidden></div><div id="actions"><button id="spar" hidden></button><button id="train" hidden></button><button id="talk" hidden></button><span id="threshold" hidden></span></div><div class="skills"><button id="strike" hidden></button><button id="guard" hidden></button></div>
 <article id="speech" hidden aria-live="polite"><b></b><p></p><div></div></article><nav><button id="storm">Rain</button><button id="route" aria-expanded="false">Map · M</button><button id="light">Dusk</button><a href="./">Exit</a></nav>
 <aside id="ridge-atlas" role="dialog" aria-modal="true" aria-label="Valley map" hidden></aside>
 <footer>WASD  Move   Shift  Run   Space  Jump   V  View   M  Map   ~  Menu</footer>
 <button id="valley-jump" data-key="Space">Jump</button>`
  document.getElementById('hud').style.display = 'none'
  document.body.append(canvas, ui)
  const title = ui.querySelector('strong'),
    panel = ui.querySelector('aside'),
    route = ui.querySelector('#route'),
    light = ui.querySelector('#light')
  let x,
    z,
    yaw,
    tilt,
    velocity = 0,
    lift = 0,
    distance = 5,
    night = 0
  const threshold = ui.querySelector('#threshold'),
    rain = ui.querySelector('#storm')
  let room = null,
    crossing = null,
    shower = 0
  const flightTap = flightGesture()
  let toggleFlight = false,
    flying = false,
    spaceHeld = false
  const keys = new Set(),
    body = {}
  const duel = sparring(scene, ui, artisans)
  const drill = practice(scene, ui)
  const chat = conversations(ui, keys)
  let house = null,
    surface = null,
    speaking = 0
  const focus = new T.Vector3()
  const busy = () => !!chat.id
  function clearPrompt() {
    duel.reset()
    drill.reset()
    chat.update(null)
    keys.clear()
  }
  const url = new URL(location.href)
  let dark = url.searchParams.get('time') === 'night'
  const daylight=environmentClock(11.75)
  night=daylight.step(0).twilight
  let wet = url.searchParams.get('weather') === 'rain'
  shower = +wet
  function weatherLabel() {
    rain.textContent = wet ? 'Clear' : 'Rain'
    rain.setAttribute('aria-pressed', String(wet))
  }
  weatherLabel()
  rain.onclick = () => {
    wet = !wet
    url.searchParams.set('weather', wet ? 'rain' : 'clear')
    history.replaceState(null, '', url)
    weatherLabel()
  }
  function release() {
    if (!room) return
    scene.add(traveler)
    house.dispose()
    surface = house = null
    room = null
  }
  function thresholdAt(dx, dz) {
    if (!dx && !dz) return
    if (lift || room?.level || surface?.at != null || !panel.hidden || chat.id) return
    const door = room?.door ?? nearDoor(x, z)
    if (!door) return
    const d = { ...door, ...anchors(door, room ?? { depth: door.building.d / 2 - 0.18 }) }
    const here = portalPoint(d, !!room, x, z)
    const next = portalPoint(d, !!room, x + dx, z + dz)
    if (Math.abs(next.across) > d.width * 0.5 - 0.34 || Math.abs(here.across) > d.width * 0.5 - 0.2)
      return
    if (
      room
        ? next.along <= -d.depth || here.along > 0 || next.along <= here.along
        : next.along >= 1.71 || next.along >= here.along
    )
      return
    return { ...d, house: house ?? openHouse(door), open: 1 }
  }
  // Pressing against the frame beside an open door slides toward the opening.
  function towardDoor(dx, dz) {
    const door = !room && !lift && (dx || dz) && nearDoor(x, z)
    if (!door) return 0
    const d = { ...door, ...anchors(door, { depth: door.building.d / 2 - 0.18 }) }
    const { along, across } = portalPoint(d, false, x, z)
    const inward = -(dx * d.dx + dz * d.dz)
    const off = Math.abs(across) - (d.width * 0.5 - 0.38)
    if (off <= 0 || off > 0.8 || along > 2.6 || inward < Math.hypot(dx, dz) * 0.6) return 0
    return -Math.sign(across) * Math.min(off, inward)
  }
  const paint = ink(renderer, camera)
  const traveler = new T.Group()
  const squad = company(traveler),
    pose = squad.recruit(0x3b4a66, 0, travelerSlot()),
    flush = squad.seal()
  const strikes = combat(scene, {
    open: (u, v) => !blocked(u, v, forest.trunks) && !screeObstacle(u, v),
    floor: (u, v) => floor(u, v),
    aim: (range, heading) => folk.aim({ x, y: body.y, z }, heading, range),
    land(attack, point, slot) {
      folk.strike(point, attack.radius, slot, { x, y: body.y, z }, attack)
      impact(scene, point, 'earth', attack.radius > 3)
    },
  })
  const sight = eyeView({ blocked: () => !panel.hidden || !!chat.id || !!duel.state })
  ui.querySelector('#light').after(sight.button)
  const renderDoor = doorwayView(renderer, traveler)
  const showAtlas = atlas(panel, travel, () => menu(false))
  const explore = explorer({
    name: 'Swordsmith Village',
    openMap: () => menu(true),
    paint: drawValley,
    controls: [
      [rain, 'rain', 'Change weather'],
      [route, 'map', 'Map (M)'],
      [light, 'sun', 'Change time of day'],
      [sight.button, 'eye', 'Change view (V)'],
      [ui.querySelector('nav a'), 'exit', 'Exit to title'],
    ],
    pins: stops.map(([, , a, b]) => ({ x: a, z: b })),
  })
  let previous
  function position() {
    const door = room?.door
    return door ? [door.x, door.z, door.building.yaw] : [x, z, yaw]
  }
  function menu(open) {
    if (open && busy()) return
    clearPrompt()
    const wasOpen = !panel.hidden
    panel.hidden = !open
    for (const child of ui.children) if (child !== panel) child.inert = open
    if (open) {
      gate.update({ x, y: body.y, z }, 0, false)
      showAtlas(...position(), previous)
    }
    // Let go of the keys at once, or the next one would press what the map hid.
    else if (wasOpen) document.activeElement?.blur()
    route.setAttribute('aria-expanded', String(open))
    keys.clear()
  }
  route.onclick = () => menu(panel.hidden)
  // A dive or a climb out owns the traveler until it finishes.
  let act = null
  function travel(id, arrival = false) {
    if (busy()) return
    act = null
    if (Number.isFinite(x)) previous = nearestStop(...position())[0]
    gate.reset()
    if (!arrival) url.searchParams.delete('gate')
    speaking = 0
    if (crossing && !house) crossing.house.dispose()
    release()
    crossing = null
    const [key, , a, b, angle] = stops.find((s) => s[0] === id) ?? stops[0]
    x = a
    z = b
    yaw = angle
    tilt =
      key === 'training'
        ? -0.12
        : key === 'falls'
          ? -0.1
          : key === 'crown' || key === 'overlook'
            ? 0.451
            : key === 'pass'
              ? 0.39
              : key === 'summit'
                ? 0.05
                : 0.16
    if (key === 'shrine') tilt = 0.065
    velocity = lift = 0
    flying = toggleFlight = spaceHeld = false
    flightTap.reset()
    keys.clear()
    Object.assign(body, {
      yaw: yaw + Math.PI,
      stride: 0,
      reset: true,
      gait: 0,
      grade: 0,
      sprint: 0,
      swim: 0,
    })
    url.searchParams.set('stop', key)
    history.replaceState(null, '', url)
    menu(false)
  }
  // Whoever leaves the Infinity Castle comes out of the ruined hall, not the shrine.
  const arrival = arriving(shrine.id) && url.searchParams.get('stop') !== 'castlegate'
  travel(arrival ? 'shrine' : url.searchParams.get('stop'), arrival)
  let previousMode
  function lightLabel(){
    const selected=daylight.mode
    if(previousMode!==selected){
      previousMode=selected
      if(daylight.local)url.searchParams.set('time',selected)
      else url.searchParams.delete('time')
      history.replaceState(null,'',url)
    }
    const target=selected==='night'||(selected==='cycle'&&dark)
    const title=target?'Daylight':'Dusk'
    if(light.textContent!==title)light.textContent=title
  }
  lightLabel()
  light.onclick=()=>{
    const nightNow=daylight.mode==='cycle'?dark:daylight.mode==='night'
    daylight.set(nightNow?'day':'night',true)
    lightLabel()
  }
  listenRealm('keydown', (e) => {
    if (activatesControl(e)) return
    if (document.querySelector('dialog[open]')) return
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
    if (!chat.id && panel.hidden && duel.key(e)) return
    if (!chat.id && panel.hidden && drill.key(e)) return
    if (chat.key(e)) {
      spaceHeld = toggleFlight = false
      flightTap.reset()
      if (e.code === 'Space' && !e.target.closest('#speech')) e.preventDefault()
      return
    }
    if (e.code === 'KeyM' && !e.repeat) {
      spaceHeld = toggleFlight = false
      flightTap.reset()
      menu(panel.hidden)
    }

    if (e.code === 'Space') {
      if (e.repeat) return
      e.preventDefault()
      spaceHeld = true
      if (flightTap.press(e.timeStamp)) toggleFlight = true
    }
    if (panel.hidden) keys.add(e.code)
  })
  // A quick tap can end before the next frame reads it. The frame clears Space.
  listenRealm('keyup', (e) => {
    if (e.code === 'Space') spaceHeld = false
    else keys.delete(e.code)
  })
  listenRealm('blur', () => {
    keys.clear()
    spaceHeld = toggleFlight = false
    flightTap.reset()
  })
  touchControls({ canvas, turn: (dx, dy) => !busy() && look(dx, dy), still: () => busy() })
  keyButton(dress(ui.querySelector('#valley-jump'), 'jump', 'jump'), ['Space'])
  canvas.onpointerdown = (e) => {
    if (busy()) return
    // A hidden mouse already belongs to the canvas, and capturing it throws.
    if (!document.pointerLockElement) canvas.setPointerCapture(e.pointerId)
    if (!panel.hidden) menu(false)
  }
  // Keep a held look after the second tap until the feet reach a walkable surface.
  const airborne = () => flying || (lift > 0 && arm.orbit > 0 && !body.reset)
  const pitchFloor = flying => firstPerson() ? -1.1 : flying ? -0.62 : -0.12
  function look(dx, dy) {
    yaw -= (dx * 0.004 * preferences.sensitivity) / 100
    tilt = clamp(
      tilt + ((dy * 0.004 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
      // Through the traveler's own eyes (or while flying) there is a sky to look up at.
      pitchFloor(airborne()),
      1.05,
    )
  }
  canvas.onpointermove = (e) => {
    if (busy() || document.pointerLockElement || e.pointerType === 'touch') return
    if (canvas.hasPointerCapture(e.pointerId)) look(e.movementX, e.movementY)
  }
  captureMouse(canvas, {
    turn: (dx, dy) => look(dx * 0.55, dy * 0.55),
    blocked: () => busy() || !panel.hidden,
  })
  canvas.onwheel = (e) => {
    if (!busy()) distance = clamp(distance + 0.004 * e.deltaY, 2.8, 8)
  }
  let t = 0
  const target = new T.Vector3()
  const deep = (u, v) => swimming(u, v) > 0.6
  const dry = (u, v) =>
    swimming(u, v) < 0.02 &&
    !bridges.some((k) => Math.abs(v - k) < 2.7 && Math.abs(u - river(k)) < 7) &&
    !screeObstacle(u, v) &&
    !blocked(u, v, forest.trunks)
  function splashOrClimb(depth, dx, dz) {
    if (depth >= 0.2) {
      const bank = nearestBank(x, z, body.yaw, dry, 4.6, (u, v) => swimming(u, v) > 0)
      if (bank)
        act = { path: mantle({ x, y: body.y, z }, bank, floor(bank.to.x, bank.to.z)), time: 0 }
      return true
    }
    const to =
      dx || dz
        ? leapTarget(x, z, dx, dz, deep, 5)
        : leapTarget(x, z, Math.sin(body.yaw), Math.cos(body.yaw), deep, 3)
    if (to)
      act = {
        path: plunge({ x, y: floor(x, z), z }, { ...to, y: plateau(to.z) - 1.72 }),
        time: 0,
      }
    return !!to
  }
  let firstPaint = true,
    lastBoom
  const arm = {}
  function frame(_now, dt) {
    sight.unveil()
    t += dt
    folk.begin(dt, { x, y: body.y, z })
    const lightPhase=daylight.step(dt)
    dark=lightPhase.night>.55
    lightLabel()
    night=lightPhase.twilight
    const phaseName=lightPhase.name
    if (canvas.dataset.light!==phaseName)canvas.dataset.light=phaseName
    if (document.querySelector('dialog[open]')) keys.clear()
    shower += (+wet - shower) * (1 - Math.exp(-dt * 1.25))
    route.disabled = busy()
    ui.querySelector('#actions').hidden = !!chat.id
    if (chat.id) keys.clear()
    const swing = strikes.move(dt, {
      on:
        !room &&
        !crossing &&
        !act &&
        panel.hidden &&
        !chat.id &&
        !duel.state &&
        !drill.state &&
        !house &&
        !flying &&
        swimming(x, z) < 0.2,
      x,
      y: body.y,
      z,
      yaw,
      air: lift > 0 || flying,
      moving: ['KeyW', 'KeyA', 'KeyS', 'KeyD'].some((k) => keys.has(k)) || !!stick.x || !!stick.y,
    })
    const run = !drill.carrying && (keys.has('ShiftLeft') || keys.has('ShiftRight') || sprinting())
    const forward = act || swing.held ? 0 : clamp(keys.has('KeyW') - keys.has('KeyS') + stick.y, -1, 1),
      right = act || swing.held ? 0 : clamp(keys.has('KeyD') - keys.has('KeyA') + stick.x, -1, 1)
    const onSteps = surface?.at != null
    const wetFeet = room || crossing ? 0 : swimming(x, z)
    body.sprint += ((run && (forward || right) ? 1 : 0) - body.sprint) * (1 - Math.exp(-dt * 12))
    const pace = flying
      ? 24 + 18 * body.sprint
      : drill.carrying
      ? 2.46
      : onSteps
        ? run
          ? 1.48
          : 0.9
        : room
          ? run
            ? 4.35
            : 2.75
          : T.MathUtils.lerp(4.35 + 4.65 * body.sprint, 2.15 + 1.13 * body.sprint, wetFeet)
    const step = (pace * dt) / Math.max(1, Math.hypot(forward, right))
    const sx = Math.sin(yaw),
      cz = Math.cos(yaw)
    let dx = (right * cz - forward * sx) * step + swing.x,
      dz = (-forward * cz - right * sx) * step + swing.z
    if (!crossing && !swing.held) {
      const slide = towardDoor(dx, dz)
      const door = slide && nearDoor(x, z)
      if (door) {
        dx += door.dz * slide
        dz -= door.dx * slide
      }
    }
    let a = x,
      b = z,
      deck = 0
    if (!swing.held && !flying) crossing ??= thresholdAt(dx, dz)
    if (toggleFlight && !act && !swing.held && !crossing && !room && !duel.state && !chat.id && !drill.carrying) {
      flying = !flying
      velocity = flying ? 12 : 0
      keys.delete('Space')
    }
    toggleFlight = false
    if (room || crossing || duel.state || chat.id || drill.carrying) flying = false
    if (flying) {
      x = clamp(x + dx, -320, 320)
      z = clamp(z + dz, -320, 320)
    } else if (crossing) {
      const d = crossing
      const wasInside = !!room
      const step = portalStep(d, wasInside, x, z, dx, dz)
      Object.assign(d, step)
      if (step.room !== wasInside) {
        const turn = (wasInside ? 1 : -1) * d.building.yaw
        yaw += turn
        body.yaw += turn
        const before = portalStep(d, wasInside, x, z, 0, 0)
        const u = step.across - before.across,
          v = step.along - before.along
        a = step.x - (step.room ? u : u * d.dz + v * d.dx)
        b = step.z - (step.room ? v : v * d.dz - u * d.dx)
      }
      x = step.x
      z = step.z
      house = step.room ? d.house : null
      room = house?.rooms[0] ?? null
      surface = room ? { level: 0, y: 0 } : null
      if (!room)
        deck = (d.outer.y - floor(x, z)) * (1 - T.MathUtils.smoothstep(d.along, 0.86, 1.71))
      d.open = 1 - T.MathUtils.smoothstep(d.along, 0.65, 1.71)
      d.yaw = yaw
      d.tilt = tilt
      if (d.along >= 1.71 || d.along <= -d.depth) {
        if (!room) d.house.dispose()
        crossing = null
      }
    } else if (!crossing && house) {
      // Resolve axes separately so a diagonal input can slide along a rail.
      const move = (u, v) => {
        const next = house.surface(u, v, surface.y)
        if (!next || (lift && next.at != null)) return
        x = u
        z = v
        surface = next
        room = house.rooms[next.level]
      }
      if (dx) move(x + dx, z)
      if (dz) move(x, z + dz)
    } else if (!crossing) {
      const collides = (a, b) => {
        const teacher = b < -65 && artisans.speaker(artisans.nearest(a, b))
        return (
          (teacher && Math.hypot(a - teacher.x, b - teacher.z) < 0.46) ||
          duel.blocked(a, b) ||
          screeObstacle(a, b) ||
          blocked(a, b, forest.trunks)
        )
      }
      // Bound surface speed, including steep uphill and downhill sections.
      const horizontal = Math.hypot(dx, dz)
      const rise = room || !horizontal ? 0 : floor(x + dx, z + dz) - floor(x, z)
      const scale = rise ? horizontal / Math.hypot(horizontal, rise) : 1
      if (dx && !collides(x + dx * scale, z)) x += dx * scale
      if (dz && !collides(x, z + dz * scale)) z += dz * scale
    }
    const water = room || crossing ? 0 : swimming(x, z)
    const height = surface?.y ?? floor(x, z)
    const support = T.MathUtils.lerp(height, plateau(z) - 1.72 + .397 * body.gait, water)
    if (flying) {
      keys.delete('Space')
      const climb = Number(spaceHeld) - Number(keys.has('KeyC'))
      velocity = flightVelocity(velocity, climb, dt)
      // The river, bridge and trail have different floors. Hold world
      // altitude across them so a bank cannot tug the player or lens down.
      const previous = body.reset ? support + lift : body.y
      lift = clamp(previous + velocity * dt - support, 0, 260 - support)
      if (climb < 0 && lift <= 0.05) {
        flying = false
        lift = velocity = 0
      }
    } else {
      if (keys.delete('Space') && !act && !swing.held && !crossing && surface?.at == null && lift === 0) {
        const watered = !room && !drill.carrying && !duel.state && splashOrClimb(wetFeet, dx, dz)
        if (!watered && wetFeet < 0.2) velocity = room ? 5 : 7.2
      }
      velocity -= 18 * dt
      lift = Math.max(0, lift + velocity * dt)
      if (!lift) velocity = 0
    }
    let moment = null
    if (act) {
      moment = act.path.at((act.time += dt))
      x = a = moment.x
      z = b = moment.z
      body.yaw = moment.yaw
      if (moment.done) act = null
    }
    if (swing.held) body.yaw = swing.yaw
    const swim = water * (1 - T.MathUtils.smoothstep(lift, 0, 1.28))
    body.swim = moment ? 0 : swim
    body.mantle = moment?.mantle
    body.plunge = moment?.plunge
    let y = support + lift + deck,
      len = Math.hypot(x - a, z - b)
    if (moment) y = moment.plunge === undefined ? Math.max(moment.y, height) : moment.y
    if (len > 0.00001 && !swing.held) body.yaw = Math.atan2(x - a, z - b)
    const climb = room || crossing || !len ? 0 : floor(x, z) - floor(a, b)
    const grade = len > 0.00001 && !lift ? clamp(climb / len, -2, 2) : 0
    body.grade = ((body.grade ?? 0) - grade) * Math.exp(-dt * 12) + grade
    body.tread = null
    if (surface?.at != null) {
      if (Math.abs(x - a) > 0.00001) body.direction = Math.sign(x - a)
      body.yaw = (body.direction * Math.PI) / 2
      body.tread = body.direction > 0 ? surface.at : 16 - surface.at
    }
    if (!flying) body.stride += Math.hypot(len, climb) * (3.32 - 1.26 * body.sprint)
    body.gait += ((len > 0.00001 && !flying ? 1 : 0) - body.gait) * (1 - Math.exp(-dt * 19))
    const speaker = chat.id && (chat.id === 'ledger' ? room?.ledger : artisans.speaker(chat.id))
    if (speaker) {
      body.yaw = Math.atan2(speaker.x - x, speaker.z - z)
      focus.set(speaker.x, speaker.y ?? room.level * storey, speaker.z)
    }
    speaking = clamp(speaking + dt * (speaker ? 2.6 : -3.5), 0, 1)
    const world = house?.scene ?? scene
    if (traveler.parent !== world) world.add(traveler)
    const opponent = duel.update(x, z, t, dt, !room && !crossing && !chat.id && panel.hidden)
    body.combat = opponent?.combat
    if (opponent) body.yaw = opponent.yaw
    const blade = pose(
      Object.assign(body, {
        x,
        y,
        z,
        air: flying ? 1 : Math.min(lift * 4, 1),
        altitude: lift,
        flying,
        run: body.sprint * body.gait,
      }),
      t,
    )
    strikes.pose(dt, pose.rig.root, pose.rig, camera)
    duel.playerTrail(blade, t, body.combat?.cut ?? 0)
    flush()
    const cut = body.reset
    body.reset = false
    target.set(x, y + 1.32 + 0.43 * swim, z)
    let boom = distance * Math.cos(tilt)
    let incline = Math.tan(tilt)
    const orbit = flightOrbit(arm, airborne(), dt, firstPaint || cut)
    const minTilt = pitchFloor(airborne())
    if (tilt < minTilt) tilt = Math.min(minTilt, tilt + dt * 4)
    const obstacle = (u, v) => {
      if (flying) {
        const feet = y
        const groundAt = ground(u, v)
        if (buildings.some((b) => Math.abs(u - b.x) < b.rx + 0.19 && Math.abs(v - b.z) < b.rz + 0.19 && feet < b.y + b.floors * storey + 2.8))
          return true
        return (
          feet < groundAt + 6 &&
          (screeObstacle(u, v, 0.15) ||
            shrineObstacle(u, v, 0.16) ||
            hallObstacle(u, v, 0.16) ||
            nearSite(u, v, 0.16) ||
            courtWall(u, v, 0.12) ||
            gateCamera(u, v) ||
            forest.trunks.some((p) => (p.x - u) ** 2 + (p.z - v) ** 2 < (p.r + 0.23) ** 2))
        )
      }
      return (
        screeObstacle(u, v, 0.15) ||
        shrineObstacle(u, v, 0.16) ||
        hallObstacle(u, v, 0.16) ||
        overlaps(u, v, 0.19) ||
        nearSite(u, v, 0.16) ||
        courtWall(u, v, 0.12) ||
        gateCamera(u, v) ||
        forest.trunks.some((p) => (p.x - u) ** 2 + (p.z - v) ** 2 < (p.r + 0.23) ** 2)
      )
    }
    if (!room) {
      boom = glideBoom(
        arm,
        x,
        z,
        sx,
        cz,
        boom,
        lensRadius(camera),
        obstacle,
        dt,
        firstPaint || cut,
      )
      for (let s = 0.32; s <= boom + 0.1; s += 0.1) {
        const d = Math.min(boom, s)
        incline = Math.max(incline, (ground(x + sx * d, z + cz * d) + 0.54 - target.y) / d)
        boom = Math.min(boom, Math.max(1.65, distance / Math.hypot(1, incline)))
      }
      lastBoom = boom = settleBoom(lastBoom, boom, dt, firstPaint || cut)
    } else lastBoom = arm.boom = undefined
    // A wall behind the traveler pulls the lens in. Aim past the traveler
    // with a floored arm (and lift to match) so lookAt keeps the angle it
    // had in the open instead of pitching at the traveler's feet.
    const aim = aimBoom(boom, 1.65)
    if (!room && aim > boom) {
      target.x -= sx * (aim - boom)
      target.z -= cz * (aim - boom)
    }
    camera.position.set(
      x + sx * boom,
      target.y + shoulderLift(room ? boom : aim, incline, orbit),
      z + cz * boom,
    )
    if (room) {
      target.y = y + 1.13
      roomCamera(
        camera.position,
        target,
        room,
        surface,
        sx,
        cz,
        Math.min(3.05, distance * 0.79),
        tilt,
      )
    }
    if (speaking) {
      // Swing around the traveler, staying on the street side of the shop.
      const k = T.MathUtils.smoothstep(speaking, 0, 1)
      const bearing = Math.atan2(x - focus.x, z - focus.z)
      const turn = Math.atan2(Math.sin(bearing - yaw), Math.cos(bearing - yaw))
      const angle = yaw + k * (turn + (turn > 0 ? -0.91 : 0.91))
      let radius = T.MathUtils.lerp(
        Math.hypot(camera.position.x - x, camera.position.z - z),
        Math.max(2.45, 2.1 / camera.aspect),
        k,
      )
      if (!room)
        radius = traceBoom(
          x,
          z,
          Math.sin(angle),
          Math.cos(angle),
          radius,
          lensRadius(camera),
          obstacle,
        )
      camera.position.set(
        x + radius * Math.sin(angle),
        T.MathUtils.lerp(camera.position.y, y + (room ? 2.25 : 1.62), k),
        z + radius * Math.cos(angle),
      )
      const weight = camera.aspect < 0.75 ? 0.48 : 0.55
      target.x += (focus.x - x) * k * weight
      target.z += (focus.z - z) * k * weight
      target.y += ((focus.y - y) * 0.5 - (room ? 0.64 : 0.35)) * k
    }
    camera.lookAt(target)
    strikes.lens(camera, room ? null : obstacle)
    if (!chat.id && !speaking && !duel.state)
      sight.apply(
        camera,
        { x, y: y + 1.56 - 0.9 * swim, z, yaw, pitch: -tilt },
        traveler,
        dt,
        !!strikes.casting,
        cut,
      )
    camera.updateMatrixWorld()
    canvas.dataset.folk = folk.report({ x, y, z }, yaw)
    if (!crossing && house) house.update(camera, t, night, body)
    else if (!crossing) {
      architecture(t, night, crossing, shower, camera.position)
      artisans(t, night, body, chat.id, shower)
      for (const effect of effects) effect(t, night, body, shower)
    }
    // Walking through the torn banner leads into the Infinity Castle.
    if (
      !room &&
      !crossing &&
      !chat.id &&
      !duel.state &&
      panel.hidden &&
      Math.abs(x - banner.x) < banner.half &&
      b < banner.z - 0.35 &&
      z >= banner.z - 0.35
    )
      depart('castle')
    drill.update(
      dt,
      x,
      z,
      lift > 0,
      !duel.state && !room && !crossing && !chat.id && panel.hidden,
      !!(forward || right || lift),
      yaw,
      body.yaw,
    )
    const ledger = room?.ledger
    const readable = ledger && Math.hypot(x - ledger.x, z - ledger.z) <= 2
    gate.update(
      { x, y, z },
      dt,
      !room && !crossing && panel.hidden && !chat.id && !duel.state && !drill.state && !lift,
    )
    const nearbyId = room ? (readable ? 'ledger' : null) : artisans.nearest(x, z)
    chat.update(!duel.state && !crossing && !lift && panel.hidden ? nearbyId : null)
    const nearby = room ? room.door : nearDoor(x, z)
    const nearExit =
      room &&
      Math.abs(x - (house.rooms.length > 1 ? -3.06 : 0)) < 1.12 &&
      z > room.depth + (house.rooms.length > 1 ? 0.05 : -1.8)
    threshold.hidden =
      !!room?.level ||
      (room && !nearExit) ||
      surface?.at != null ||
      !!crossing ||
      !nearby ||
      !panel.hidden ||
      lift > 0
    const prompt = room ? 'Walk out through the screen' : 'Walk in  ·  ' + nearby?.name
    if (!threshold.hidden && threshold.textContent !== prompt) threshold.textContent = prompt
    const name = room
      ? room.name + ' · ' + (room.level + 1) + 'F'
      : z < -160 && Math.abs(x + 20) < 14
        ? 'Corps Meeting Estate'
        : Math.abs(x) < 18 && z >= -19 && z < 52
          ? 'Swordsmith Village'
          : stops.reduce((p, q) =>
              Math.hypot(x - q[2], z - q[3]) < Math.hypot(x - p[2], z - p[3]) ? q : p,
            )[1]
    if (title.textContent !== name) title.textContent = name
    const [mapX, mapZ] = position()
    explore.update({
      x: mapX,
      z: mapZ,
      yaw,
      facing: Number.isFinite(body.yaw) ? body.yaw - Math.PI : yaw,
      visible: panel.hidden && !chat.id,
    })
    const hint = ui.querySelector('footer')
    const controls = duel.state
      ? 'Click  Cut    K  Guard    B  Leave    First to three'
      : swim > 0.2
        ? 'WASD  Swim    Shift  Fast stroke    Mouse  Look'
        : room && house.rooms.length > 1
          ? 'WASD  Walk   Mouse  Look   Follow the wooden steps between floors'
          : 'WASD  Move   Shift  Run   Space  Jump   V  View   M  Map   ~  Menu'
    if (hint.textContent !== controls) hint.textContent = controls
    particles.step(
      dt,
      crossing ? null : { x, y: swim > 0.05 ? y + swim * 0.72 : y, z },
      room ? 'wood' : swim > 0.05 ? 'water' : Math.abs(x) < 5 ? 'stone' : 'grass',
      lift > 0 || !!moment,
      {
        beat: body.stride / Math.PI - 0.5,
        paddle: swim > 0.6 ? t * 0.64 : undefined,
        indoors: !!room,
      },
    )
    frames.screen.submit(
      world,
      camera,
      () => {
        // Use the presented pose. A slow frame can contain several physics ticks.
        if (!room && !crossing) terrain.reflect(renderer, camera, t, traveler)
        particles.draw()
        paint(
          world,
          night,
          shower,
          () => {
            if (crossing) {
              const door = crossing
              renderDoor(camera, scene, door, t, night, (outside) => {
                architecture(t, night, door, shower, outside.position)
                if (room) return
                const active = camera.clone()
                camera.copy(outside)
                artisans(t, night, body, null, shower)
                for (const effect of effects) effect(t, night, body, shower)
                camera.copy(active)
              })
            } else renderer.render(house?.scene ?? scene, camera)
            if (firstPaint) {
              // Include off-camera destination materials with the same lights
              // and offscreen color space as the live scene.
              firstPaint = false
              void renderer.compileAsync(scene, camera)
            }
          },
          !room && !crossing && swim < 0.05 ? { object: traveler, anchor: body } : undefined,
        )
      },
      traveler,
    )
  }
  const frames = timeline(
    renderer,
    frame,
    () => !panel.hidden || !!document.querySelector('dialog[open]'),
  )
  await dressing().catch((e) => console.error('The villagers keep their simple bodies.', e))
  const clearStage = await stageParty(scene)
  frames.prime()
  clearStage()
  document.getElementById('launch').remove()
  frames.start()
  if (import.meta.env.DEV) {
    onRealmExit(() => {
      delete window.valleyPose
      delete window.valleyDoor
      delete window.valleySpeaker
      delete window.valleyStats
    })
    window.valleyPose = (a, b, angle) => {
      travel('village')
      x = a
      z = b
      yaw = angle
      body.yaw = yaw + Math.PI
    }
    window.valleyDoor = (i) => {
      const d = doors[i]
      window.valleyPose(d.x, d.z, d.building.yaw)
    }
    window.valleySpeaker = (id) => artisans.speaker(id)?.clone()
    window.valleyStats = () => ({
      x,
      y: body.y,
      level: room?.level,
      stairs: surface?.at != null,
      tread: surface?.at,
      depth: room?.depth,
      yaw,
      conversation: chat.id,
      practice: drill.state,
      duel: duel.state,
      swim: body.swim,
      sprint: body.sprint,
      grade: body.grade,
      pending: forest.pending(),
      room: room?.door.index ?? null,
      crossing: !!crossing,
      passage: crossing?.along,
      z,
      draws: renderer.info.render.drawCalls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
    })
  }
}
