import { lightLevels } from '../../render/daylight.ts'
import { reactions } from '../../render/reactions.ts'
import { timeline } from '../../render/timeline.ts'
import { finish as pipeline } from '../../render/finish.ts'
import { resolve, explorationFov } from '../../entry/options.js'
import { device } from '../../render/device.ts'
import { activatesControl, listenRealm, ownRenderer } from '../../shared/realm-life.js'
import { seaAtlas } from './maps/atlas.js'
import { realmGate, arriving, travelerSlot } from '../../shared/realm-gate.js'
import { rescueActor } from './character/rescue-actor.js'
import { approach, inlay, landfalls, oceanArch } from './maps/landfalls.js'
import { rescue } from './maps/rescue.js'
import {
  toggleSeat,
  seatAction,
  service,
  passenger,
  passengerCamera,
  passengerStep,
} from './maps/express.js'
import { whistle } from './maps/whistle.js'
import { detailedPort } from './maps/visibility.js'
import { portSilhouette } from './maps/skyline.js'
import { locomotion, follow } from './maps/follow.js'
import { civicEntry, civicPlan } from './maps/precinct.js'
import { justice } from './maps/justice.js'
import { waterLift, nearLift, towFish } from './maps/canal.js'
import { climbPose, climb, waterEntry, dive, stroke, stepsOff, swimView } from './maps/swim.js'
import { conversation } from './character/conversation.js'
import { floorPlan } from './maps/households.js'
import { portHour } from './character/routine.js'
import { harbour } from './maps/harbour.js'
import { travelerAvatar } from '../../shared/traveler.js'
import { population } from './character/people.js'
import { addresses, venues, moveInside, wharf, sailing, returnToStreet } from './maps/access.js'
import { interiors } from './maps/rooms.js'
import * as T from 'three/webgpu'
import { atmosphere } from '../../shared/atmosphere.js'
import { singleChannel } from './maps/reflection.js'
import { onPreferences, preferences } from '../../entry/settings.js'
import { kit, gold, green } from './maps/kit.js'
import { city } from './maps/city.js'
import { ocean } from './maps/water.js'
import { railway, locomotive } from './maps/line.js'
import {
  points,
  berth,
  landing,
  streetHeight,
  radius,
  move,
  rideSeconds,
  aboard,
} from './maps/route.js'
import './sea.css'

export async function sail() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(63, 1, 0.08, 1400)
  const renderer = await device()
  ownRenderer(renderer, scene)
  const particles = reactions(renderer, scene)
  const post = pipeline(renderer)
  const canvas = renderer.domElement
  const clock = { value: 0 }
  atmosphere({ scene, mat: { breeze: clock } })(false)
  const sun = scene.getObjectByProperty('isDirectionalLight', true)
  scene.fog = new T.FogExp2(0xb2deef, 0.00131)
  const hemi = scene.getObjectByProperty('isHemisphereLight', true)
  const sky = scene.children.find((o) => o.material?.uniforms?.dusk).material

  const morning = new T.Color(0xb2deef),
    midnight = new T.Color(0x39537c)
  let timeOffset = 0
  const { sea, harborNight } = lightLevels
  sun.intensity = sea.key
  sun.shadow.mapSize.set(4096, 4096)
  Object.assign(sun.shadow.camera, { left: -255, right: 255, top: 255, bottom: -255 })
  sun.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  sun.target.position.z = -172
  sun.position.z = 79
  const directory = addresses()
  const rooms = interiors()
  const port = new T.Group()
  scene.add(port)
  const cityDetail = city(port, clock, directory)
  const skyline = portSilhouette(port)
  scene.add(skyline)
  const residents = population(scene)
  const traffic = harbour(scene)
  const avatar = travelerAvatar(travelerSlot())
  const gates = landfalls.map((gate) => {
    inlay(scene, gate)
    return realmGate(scene, gate)
  })
  const chase = camera.clone(),
    body = {},
    boom = {}
  let previousMode
  let room = null
  railway(scene)
  const grain = singleChannel(sky.uniforms.clouds.value)
  const court = justice(scene, clock, grain)
  const wakes = Array.from({ length: 6 }, () => new T.Vector4())
  const swimmer = new T.Vector4(0, 0, 0, -1),
    light = { value: 1 }
  const railWake = new T.Vector3()
  const shipWake = new T.Vector3()
  const refresh = ocean(
    scene,
    clock,
    grain,
    wakes,
    swimmer,
    light,
    (view, mirror) => {
      if (port.visible) cityDetail(view, mirror)
      court.detail(view, mirror)
    },
    railWake,
    shipWake,
  )
  let swim = null,
    exitWater = null
  const train = locomotive(scene)
  const whistleSound = whistle()
  let rider = null,
    steady = false,
    volume = 0
  const launch = new T.Group()
  const planks = kit(launch)
  for (let i = -15; i <= 15; i++) {
    const v = i / 15,
      w = 1.76 * (1 - 0.9 * v * v)
    const y = 0.32 + 0.37 * v ** 4
    planks.box(0x96532e, 0, y - 0.16, i * 0.19, w, 0.2, 0.183)
    for (const side of [-1, 1]) {
      const yaw = Math.atan((-1.584 * v * side) / 2.85)
      const pitch = -Math.atan((1.48 * v ** 3 * Math.cos(yaw)) / 2.85)
      const depth = 0.194 / (Math.cos(yaw) * Math.cos(pitch))
      planks.box(green, w * 0.5 * side, y, i * 0.19, 0.11, 0.56, depth + 0.09, yaw, pitch)
      planks.box(gold, w * 0.5 * side, y + 0.28, i * 0.19, 0.12, 0.054, depth + 0.012, yaw, pitch)
    }
    if (i % 9 === 0) planks.box(0xdba461, 0, y + 0.16, i * 0.19, w, 0.09, 0.32)
  }
  for (const end of [-1, 1]) {
    planks.post(green, 0, 0.78, 2.83 * end, 0.19, 0.66, 0.19)
    planks.ball(gold, 0, 1.12, 2.83 * end, 0.22, 0.22, 0.22)
    for (let i = 0; i < 4; i++)
      planks.post(0xe2c9a7, 0, 0.84 + i * 0.046, 2.83 * end, 0.23, 0.04, 0.23)
  }
  planks.finish()
  scene.add(launch)
  const tow = towFish(launch)
  const liftView = waterLift(scene)
  let lift = null
  const root = document.createElement('section')
  root.id = 'seaway'
  root.innerHTML = `<header><div class="rose">✥</div><div><small>REALM 02 &nbsp; / &nbsp; GRAND LINE</small><h1></h1></div></header>
 <nav><button id="atlas-open" aria-haspopup="dialog" aria-keyshortcuts="M"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/></svg>Map · M</button><button id="vista">Panorama</button><button id="route">Destinations</button><a href="./">Exit</a></nav>
 <aside hidden></aside>
 <div class="guides"><span>WASD · Move</span><span>Drag · Look</span><span>Shift · Run</span><span>Space · Jump</span></div>
 <button id="sea-jump" hidden>Jump</button><button id="dive" hidden>R · Dive in</button><button id="travel" hidden></button><div id="pad"><i></i></div>
 <div id="voyage-line" role="status" aria-atomic="true" hidden><b></b><span></span></div>
 <button id="coach-view" hidden></button>
 <div id="journey" hidden><small>PUFFING TOM</small><strong></strong><progress max="1"></progress><span></span></div>`
  const find = (id) => root.querySelector(id)
  const title = find('h1'),
    travel = find('#travel'),
    caption = find('#voyage-line'),
    menu = find('aside'),
    journey = find('#journey')
  const p = { ...points[0] }
  let pitch = 0.12,
    stop = 0,
    ride = null,
    orbit = 0.32,
    altitude = 0.21,
    distance = 492,
    boat = null,
    overview = false,
    jump = 0,
    vy = 0
  const pressed = new Set(),
    stick = new T.Vector2()
  const start = new URLSearchParams(location.search)
  try {
    stop = sessionStorage.getItem('aw:sea-stop') === '1' ? 1 : 0
  } catch {
    /* Storage is optional */
  }
  const label = () => (stop ? 'Water Seven' : 'Enies Lobby')
  const resize = () => {
    camera.aspect = innerWidth / innerHeight
    camera.fov = explorationFov(preferences.fov, 'water-seven', camera.aspect)
    camera.updateProjectionMatrix()
    chase.copy(camera)
    renderer.setSize(innerWidth, innerHeight)
    refresh()
  }
  onPreferences((q) => {
    volume = q.volume
    steady = q.steady
    post.configure(resolve(q))
    refresh.configure(resolve(q))
    renderer.setPixelRatio(
      (Math.min(devicePixelRatio, 2, Math.sqrt(8294400 / (innerWidth * innerHeight))) *
        q.renderScale) /
        100,
    )
    resize()
  })
  listenRealm('resize', resize)
  const remember = () => {
    try {
      sessionStorage.setItem('aw:sea-stop', String(stop))
    } catch {
      /* Session-only travel */
    }
  }
  function place(i, v = points[i]) {
    exitWater = null
    previousMode = null
    lift = null
    swim = null
    room = null
    Object.assign(p, v)
    jump = vy = 0
    boat = null
    pitch = v.pitch ?? (i === 2 ? -0.07 : i === 3 ? 0.48 : 0.24)
    overview = false
    menu.hidden = true
    refresh()
  }
  // Share a garden view without changing the station saved by a train ride.
  const gardens = start.get('stop') === 'enies-lobby'
  if (gardens) stop = 1
  place(gardens ? points.findIndex((p) => p.name === 'Main Gate') : stop ? 4 : 0)
  function land(index) {
    stop = index
    Object.assign(p, approach(landfalls[index]))
    pitch = 0
    previousMode = null
    remember()
    refresh()
  }
  const arrival = landfalls.findIndex((g) => arriving(g.id))
  if (arrival >= 0) land(arrival)
  let encounter = null,
    backdrop = null
  if (arriving('ocean')) {
    stop = 0
    pitch = 0.034
    backdrop = realmGate(scene, oceanArch)
    encounter = rescue(scene, clock, rescueActor(), p, travelerSlot())
    launch.visible = false
    liftView(null, camera)
  }
  const entry = () =>
    encounter ||
    exitWater ||
    room ||
    overview ||
    lift ||
    ride !== null ||
    chat.active ||
    swim ||
    !menu.hidden
      ? null
      : waterEntry(p, boat)
  const waterButton = find('#dive')
  waterButton.onclick = () => enterWater(entry())
  function enterWater(target) {
    if (!target) return
    // Avoid landing in a moving passenger launch.
    for (const b of wakes) {
      if (Math.abs(b.x - target.x) < 1.25 && Math.abs(b.y - target.z) < 3.25) {
        target.x = b.x - Math.sign(b.x - 60 * Math.round(b.x / 60)) * 1.56
      }
    }
    swim = dive(p, boat, target, jump, vy)
    pitch = -0.12
    boat = null
    jump = vy = 0
    refresh()
  }
  function board() {
    if (encounter) return encounter.action()
    if (rider) {
      toggleSeat(rider, service(stop, ride))
      return
    }
    if (overview) {
      overview = false
      refresh()
      return
    }
    if (ride !== null || lift || exitWater) return
    if (swim) {
      const land = climb(p)
      if (land && land.x > 600) {
        exitWater = { from: { ...p }, time: 0 }
        reset()
        p.yaw = Math.atan2(p.x - land.x, p.z - land.z)
      }
      if (land) Object.assign(p, land)
      else Object.assign(p, swim.home)
      swim = null
      const landed = Number(p.x > 600)
      if (landed !== stop) {
        stop = landed
        remember()
        sun.target.position.x = stop * 760
        sun.position.x = stop * 760 - 259
        renderer.shadowMap.needsUpdate = true
      }
      pitch = 0
      refresh()
      return
    }
    if (room) {
      if (atStairs()) {
        room.up = !room.up
        room.plan = floorPlan(room.door.home, room.up)
        room.x = 2.38
        room.z = -1.06
        p.yaw = room.up ? 1.61 : Math.PI
        pitch = room.up ? -0.19 : -0.08
      } else {
        returnToStreet(p, room)
        room = null
        pitch = 0.04
        refresh()
      }
      return
    }
    if (!stop && nearLift(p, boat)) {
      lift = { time: 0 }
      boat = null
      jump = vy = 0
      menu.hidden = true
      refresh()
      return
    }
    if (boat) {
      if (boat.sea) Object.assign(p, boat.origin)
      else Object.assign(p, berth(boat.bank, p.z))
      boat = null
      pitch = 0.12
      refresh()
      return
    }
    if (wharf(p)) {
      boat = { sea: true, origin: { ...p } }
      p.x = -16
      p.z = 100
      p.yaw = Math.PI
      pitch = 0.015
      jump = vy = 0
      refresh()
      return
    }
    const door = stop ? civicEntry(p) : directory.nearest(p)
    if (door) {
      const plan = stop ? civicPlan(door) : floorPlan(door.home)
      room = { door, plan, outside: { ...p }, x: 0, z: plan.entrance, up: false }
      moveInside(room, 0, -2.25)
      p.yaw = 0
      pitch = -0.045
      jump = vy = 0
      menu.hidden = true
      return
    }
    const canal = landing(p.x, p.z)
    if (canal !== undefined) {
      boat = { bank: p.x, center: canal }
      p.x = canal
      p.yaw = 0
      pitch = 0.015
      jump = vy = 0
      refresh()
      return
    }
    if (ride !== null || !aboard(p, stop)) return
    reset()
    rider = passenger()
    whistleSound.signal(volume)
    ride = 0
    menu.hidden = true
    p.yaw = stop ? 1.16 : -1.16
    pitch = -0.15
    find('#journey strong').textContent = label()
  }
  const atStairs = () => room && !room.plan.civic && room.x > 1.46 && room.z < -0.76
  travel.onclick = board
  const viewSwitch = find('#coach-view')
  viewSwitch.onclick = () => {
    if (ride === null || ride < 2.6 || ride > rideSeconds - 2.6) return
    rider.external = !rider.external
    rider.tilt = 0
    rider.look = 0
    rider.angle = 0
  }
  find('#route').onclick = () => {
    if (!menu.hidden) {
      menu.hidden = true
      return
    }
    menu.replaceChildren()
    for (const index of stop
      ? [4, ...points.slice(15).map((_, i) => 15 + i)]
      : [0, 10, 11, 5, 6, 7, 8, 9, 12, 14, 3, 1, 2, 13]) {
      const b = document.createElement('button')
      b.textContent = points[index].name
      b.onclick = () => place(index)
      menu.append(b)
    }
    if (!stop && ride === null) {
      const hour = portHour(clock.value + timeOffset)
      const next = [8, 12, 17, 22].find((h) => h > hour) ?? 8
      const wait = document.createElement('button')
      wait.textContent = 'Wait until ' + String(next).padStart(2, '0') + ':00'
      wait.onclick = () => {
        timeOffset += ((next - portHour(clock.value + timeOffset) + 24) % 24) * 20
        menu.hidden = true
      }
      menu.append(wait)
    }
    menu.hidden = false
  }
  find('#vista').onclick = () => {
    overview = !overview
    if (overview && stop) {
      orbit = 0.149
      altitude = 0.842
      distance = 475
    }
    menu.hidden = true
    refresh()
  }
  const reset = () => {
    pressed.clear()
    stick.set(0, 0)
    find('#pad i').style.transform = ''
  }
  const chat = conversation(root, reset)
  function chartPosition() {
    const label = encounter
      ? 'Open Sea'
      : rider
        ? 'Sea Railway'
        : stop
          ? 'Enies Lobby'
          : 'Water Seven'
    const lock = encounter
      ? 'The rescue is paused. Resume to reach Water Seven.'
      : rider
        ? 'The train is paused. Visit after arrival.'
        : room || boat || swim || exitWater || lift || jump || vy
          ? 'Return to the street to visit landmarks.'
          : ''
    const location = { ...p, stop, pitch, label, lock, atSea: !!encounter || !!rider }
    if (rider) {
      const trip = service(stop, ride)
      location.x = trip.x + rider.u
      location.z = 96 + rider.v
      location.yaw = rider.heading - Math.PI
    } else if (encounter) location.yaw = encounter.heading - Math.PI
    else if (swim) location.yaw = swim.heading - Math.PI
    else if (!room && !overview && !boat && !lift && Number.isFinite(body.yaw))
      location.yaw = body.yaw - Math.PI
    if (lift) {
      location.x = camera.position.x
      location.z = camera.position.z
      location.yaw = camera.rotation.y
    }
    location.look = p.yaw
    return location
  }
  const atlas = seaAtlas(
    find('#atlas-open'),
    chartPosition,
    (target) => {
      stop = target.stop
      place(target.index, target.landing)
      if (target.kind === 'Portal') pitch = 0
      remember()
      sun.target.position.x = stop * 760
      sun.position.x = stop * 760 - 259
      renderer.shadowMap.needsUpdate = true
      document.title = 'Anime World · ' + (stop ? 'Enies Lobby' : 'Water Seven')
    },
    () => {
      reset()
      menu.hidden = true
      // The paused frame cannot retire a portal's Enter handler on its own.
      for (const gate of gates) gate.update({ x: p.x, y: body.y ?? 0, z: p.z }, 0, false)
    },
  )
  listenRealm('blur', reset)
  const jumpButton = find('#sea-jump')
  function leap() {
    if (encounter) return
    if (swim && !overview && climb(p)) return board()
    if (
      exitWater ||
      ride !== null ||
      overview ||
      chat.active ||
      room ||
      lift ||
      swim ||
      !menu.hidden ||
      jump ||
      vy > 0
    )
      return
    if (boat) return waterButton.onclick()
    vy = 6.8
  }
  jumpButton.onclick = leap
  listenRealm('keydown', (e) => {
    if (activatesControl(e)) return
    if (document.querySelector('dialog[open]')) return
    if (chat.key(e)) return
    if (e.code === 'KeyC' && !e.repeat) viewSwitch.onclick()
    if (e.code === 'KeyR' && !e.repeat) waterButton.onclick()
    if (e.code === 'KeyE' && !e.repeat) board()
    if (e.code === 'Space' && menu.hidden) {
      e.preventDefault()
      if (!e.repeat) leap()
    }
    pressed.add(e.code)
  })
  listenRealm('keyup', (e) => pressed.delete(e.code))
  function drag(node, fn, release) {
    let id = null,
      x,
      y
    node.onpointerdown = (e) => {
      if (id !== null || chat.active) return
      node.setPointerCapture(e.pointerId)
      id = e.pointerId
      x = e.clientX
      y = e.clientY
    }
    node.onpointermove = (e) => {
      if (e.pointerId !== id) return
      fn(e.clientX - x, e.clientY - y, e)
      x = e.clientX
      y = e.clientY
    }
    node.onlostpointercapture = () => {
      id = null
      release?.()
    }
  }
  drag(canvas, (x, y) => {
    x *= preferences.sensitivity / 100
    y *= ((preferences.invert ? -1 : 1) * preferences.sensitivity) / 100
    if (ride !== null) {
      if (rider.external) rider.angle = T.MathUtils.clamp(rider.angle - x * 0.004, -1.07, 0.54)
      else rider.look = T.MathUtils.clamp(rider.look + x * 0.005, -1.12, 1.12)
      rider.tilt = T.MathUtils.clamp(rider.tilt - y * 0.004, -0.49, 1.09)
      return
    }
    if (overview) {
      orbit -= x * 0.005
      altitude = T.MathUtils.clamp(altitude + y * 0.003, 0.019, 1.42)
    } else {
      p.yaw -= x * 0.004
      pitch -= y * 0.004
    }
  })
  canvas.addEventListener('wheel', (e) => {
    if (overview) distance = T.MathUtils.clamp(distance + e.deltaY * 0.56, 345, 820)
  })
  drag(
    find('#pad'),
    (x, y, e) => {
      const bounds = find('#pad').getBoundingClientRect()
      stick
        .set(e.clientX - bounds.left - bounds.width / 2, e.clientY - bounds.top - bounds.height / 2)
        .clampLength(0, 34)
      find('#pad i').style.transform = 'translate(' + stick.x + 'px,' + stick.y + 'px)'
      stick.divideScalar(34)
    },
    reset,
  )
  const key = (k) => Number(pressed.has(k))
  const direction = new T.Vector2()
  const write = (o, s) => {
    if (o.textContent !== s) o.textContent = s
  }
  function motion(dt) {
    const distance = (key('ShiftLeft') || key('ShiftRight') || stick.length() > 0.9 ? 10 : 5.2) * dt
    return direction
      .set(key('KeyD') - key('KeyA') + stick.x, key('KeyW') - key('KeyS') - stick.y)
      .clampLength(0, 1)
      .multiplyScalar(distance)
  }
  function draw(_now, dt) {
    clock.value += dt
    const townTime = clock.value + timeOffset
    const elevation = stop ? 1 : Math.cos(((portHour(townTime) - 12.5) * Math.PI) / 12)
    const day = T.MathUtils.smoothstep(elevation, -0.34, 0.25)
    const night = 1 - T.MathUtils.smoothstep(elevation, -0.45, -0.08)
    sky.uniforms.dusk.value = 1 - day
    sky.uniforms.night.value = night
    scene.fog.density = ride === null && stop && !overview ? 0.0032 : 0.00131
    scene.fog.color.lerpColors(morning, midnight, night)
    hemi.intensity = T.MathUtils.lerp(sea.fill, harborNight.fill, night)
    sun.intensity = T.MathUtils.lerp(harborNight.key, sea.key, day)
    p.yaw += (key('ArrowLeft') - key('ArrowRight')) * dt * 1.65
    pitch = T.MathUtils.clamp(pitch + (key('ArrowUp') - key('ArrowDown')) * dt * 1.35, -1.45, 1.35)
    if (encounter) {
      const result = encounter.frame(dt, camera, avatar, swimmer, motion(dt), pitch, steady)
      caption.hidden = !result.cue
      if (result.cue) {
        write(caption.firstElementChild, result.cue[0])
        write(caption.lastElementChild, result.cue[1])
      }
      shipWake.set(-29, result.z ?? 380, result.speed ?? 0)
      if (result.phase === 'ashore') {
        shipWake.z = 0
        encounter.dispose()
        encounter = null
        reset()
        land(0)
        renderer.shadowMap.needsUpdate = true
        history.replaceState(null, '', '?realm=water-seven&gate=water&traveler=' + travelerSlot())
        document.title = 'Anime World · Water Seven'
        backdrop.dispose()
        backdrop = null
        find('.guides').hidden = find('#pad').hidden = false
      } else {
        const swimming = result.phase === 'rescue'
        const feet = { ...p, y: swimming ? -1.3 : 2.84 }
        for (const gate of gates) gate.update(feet, dt, false)
        backdrop.update(feet, dt, false)
        write(title, result.title)
        write(travel, 'E · ' + result.action)
        travel.hidden = !result.action
        jumpButton.hidden = find('#route').hidden = find('#vista').hidden = true
        find('.guides').hidden = find('#pad').hidden = !swimming
        write(find('.guides span'), 'WASD · Swim')
        find('.guides span:nth-child(4)').hidden = true
        canvas.dataset.view = result.phase
        canvas.dataset.position = [p.x.toFixed(2), p.z.toFixed(2)].join(',')
        canvas.dataset.swimming = String(swimming)
        canvas.dataset.thirdPerson = 'true'
        canvas.dataset.stop = '0'
        light.value = day
        port.visible = detailedPort(camera.position)
        skyline.visible = !port.visible && skyline.userData.inView(camera)
        train(service(0, 0), clock.value, port.visible, false)
        traffic(clock.value, port.visible, wakes, null, dt)
        residents(camera, townTime, false, chat)
        if (port.visible) cityDetail(camera, false, true)
        court(camera, p, clock.value, false, false, chat, dt, renderer.shadowMap.needsUpdate)
        particles.step(dt, null)
        frames.screen.submit(
          scene,
          camera,
          () => {
            particles.draw()
            refresh.update(renderer, camera)
            post.draw(scene, camera)
          },
          ...avatar.subjects,
        )
        return
      }
    }
    let ridingPose
    if (ride !== null) {
      const previous = ride
      ride += dt
      if (previous < rideSeconds - 2.6 && ride >= rideSeconds - 2.6) {
        rider.external = false
        rider.look = rider.tilt = 0
        whistleSound.signal(volume, true)
      }
      find('progress').value = ride / rideSeconds
      if (ride >= rideSeconds) {
        stop = 1 - stop
        orbit = 0.32
        altitude = 0.21
        distance = 492
        ride = null
        rider = null
        reset()
        place(stop ? 4 : 2)
        remember()
        if (!stop) p.yaw = 0
        sun.target.position.x = stop * 760
        sun.position.x = stop * 760 - 259
        renderer.shadowMap.needsUpdate = true
      }
    }
    const trip = service(stop, ride ?? 0)
    const separation = Math.hypot(p.x - trip.x, p.z - 96)
    railWake.set(trip.engine, trip.dir, trip.speed / 50)
    train(
      trip,
      clock.value,
      ride !== null || overview || (!room && separation < 287),
      ride !== null || separation < 64,
    )
    viewSwitch.hidden = ride === null || trip.boarding || trip.arrival
    if (ride !== null) {
      write(viewSwitch, rider.external ? 'C · Carriage' : 'C · Exterior')
      write(find('#journey span'), trip.stage + ' · ' + Math.round(trip.speed * 3.6) + ' km/h')
    }
    if (lift) {
      lift.time += dt
      if (lift.time >= 5.85) {
        Object.assign(p, { x: 8.1, z: -38, yaw: 0 })
        pitch = 0.12
        lift = null
        refresh()
      }
    }
    tow(!!boat && !boat.sea, clock.value)
    launch.visible = !!boat && !overview
    let strokePose, climbing
    liftView(lift, camera)
    if (lift) {
      /* Camera rides the lock. */
    } else if (overview) {
      const r = stop
        ? distance * 0.69 * Math.max(1, 0.91 / camera.aspect)
        : distance * Math.max(1, 0.88 / camera.aspect)
      const cx = stop ? 760 : 0,
        cz = stop ? -112 : -187
      const cy = stop ? 12 : 70
      camera.position.set(
        cx + r * Math.sin(orbit) * Math.cos(altitude),
        cy + r * Math.sin(altitude),
        cz + r * Math.cos(orbit) * Math.cos(altitude),
      )
      camera.lookAt(cx, cy, cz)
    } else {
      if (ride === null) {
        motion(dt)
        const a = Math.cos(p.yaw),
          b = Math.sin(p.yaw)
        if (exitWater) {
          exitWater.time += dt
          climbing = climbPose(exitWater.from, p, exitWater.time)
          camera.position.set(climbing.x, climbing.y + 1.69, climbing.z)
          if (climbing.done) exitWater = null
        } else if (room) {
          moveInside(room, direction.x * a - direction.y * b, -direction.x * b - direction.y * a)
          camera.position.set(room.x, 1.65, room.z)
        } else if (swim) {
          const t = stroke(
            p,
            swim,
            (direction.x * a - direction.y * b) * 0.64,
            (-direction.x * b - direction.y * a) * 0.64,
            dt,
            wakes,
          )
          strokePose = swimView(camera, p, swim, t, pitch, wakes, clock.value)
        } else if (boat) {
          const boost = boat.sea ? 2.8 : 1
          sailing(boat, p, direction.y * boost, direction.x * boost)
          launch.rotation.y = boat.sea ? p.yaw : 0
          const outside = boat.sea
            ? T.MathUtils.smoothstep(Math.hypot(p.x, p.z + 248), 264, 310) *
              T.MathUtils.smoothstep(Math.max(Math.abs(p.x), p.z), 100, 160)
            : 0
          const swell =
            0.21 * Math.sin(p.z * 0.19 + clock.value * 1.32) +
            0.084 * Math.sin(p.x * 0.23 - p.z * 0.12 - clock.value * 1.57)
          launch.position.set(p.x, outside * swell + 0.043 * Math.sin(clock.value * 3.5), p.z)
          launch.rotation.z = 0.032 * Math.sin(clock.value * 2.42)
          camera.position.set(p.x, 1.39 + launch.position.y, p.z)
        } else {
          const dx = direction.x * a - direction.y * b,
            dz = -direction.x * b - direction.y * a
          if ((dx || dz) && menu.hidden && stepsOff(p, dx, dz)) {
            enterWater(waterEntry(p, null, dx, dz))
          }
          if (swim) {
            strokePose = swimView(camera, p, swim, 0, pitch, wakes, clock.value)
          } else {
            move(p, dx, dz, stop ? court.free : undefined)
            jump = Math.max(0, jump + vy * dt - 8 * dt * dt)
            vy = jump ? vy - 16 * dt : 0
            camera.position.set(p.x, 1.69 + streetHeight(p.x, p.z) + jump, p.z)
          }
        }
      } else {
        const stride = dt * 1.9
        const moving = !rider.external
        ridingPose = passengerStep(
          rider,
          trip,
          ride,
          dt,
          moving ? (key('KeyD') - key('KeyA') + stick.x) * stride : 0,
          moving ? (key('KeyW') - key('KeyS') - stick.y) * stride : 0,
        )
        passengerCamera(camera, rider, trip, ride, ridingPose, steady)
      }
      if (!swim && ride === null) camera.rotation.set(pitch, p.yaw, 0, 'YXZ')
    }
    write(
      title,
      lift
        ? 'Water Lift'
        : swim
          ? 'Swimming'
          : room
            ? (room.door.name ??
              (room.up ? 'Upstairs' : venues[room.door.kind]) +
                ' · ' +
                String(room.door.id + 1).padStart(3, '0'))
            : boat?.sea
              ? 'Open Sea'
              : ride !== null
                ? 'Sea Railway'
                : stop
                  ? 'Enies Lobby'
                  : overview
                    ? 'Water Seven'
                    : boat
                      ? 'Canal launch'
                      : p.z < -10
                        ? radius(p.x, p.z) > 237
                          ? 'Waterfront'
                          : radius(p.x, p.z) < 72
                            ? 'Crown Walk'
                            : 'Terrace ' + (1 + Math.round((streetHeight(p.x, p.z) - 22) / 12))
                        : p.z < 1
                          ? 'Fountain Quay'
                          : Math.abs(p.x) > 26 && p.z < 77
                            ? Math.abs(p.x) > 45
                              ? 'Canal Quarter'
                              : 'Shipwright Street'
                            : p.x > 21
                              ? 'Blue Station'
                              : p.x < -21
                                ? 'Dock One'
                                : 'Water Seven',
    )
    write(
      find('.guides span'),
      rider
        ? rider.external
          ? 'Drag · Orbit'
          : rider.seat
            ? 'Window seat'
            : 'WASD · Walk aisle'
        : overview
          ? 'Scroll · Zoom'
          : swim
            ? 'WASD · Swim'
            : boat
              ? 'W / S · Sail'
              : 'WASD · Move',
    )
    find('.guides span:nth-child(2)').hidden = !!rider?.external
    for (const k of [3, 4])
      find('.guides span:nth-child(' + k + ')').hidden =
        overview || !!boat || !!room || !!swim || !!rider
    waterButton.hidden = !entry()
    jumpButton.hidden = !!(
      exitWater ||
      lift ||
      ride !== null ||
      room ||
      chat.active ||
      overview ||
      swim ||
      !menu.hidden
    )
    write(jumpButton, boat ? 'Dive' : 'Jump')
    canvas.dataset.altitude = jump.toFixed(2)
    journey.hidden = ride === null
    find('#route').hidden = !!lift || ride !== null
    find('#vista').hidden = !!exitWater || !!lift || ride !== null || !!room
    const door =
      ride === null && !room && !boat && !swim && !overview
        ? stop
          ? civicEntry(p)
          : directory.nearest(p)
        : null
    const action = rider
      ? seatAction(rider, trip)
      : overview
        ? 'Return to play'
        : swim
          ? climb(p)
            ? 'Climb out'
            : 'Return to shore'
          : !room && !stop && nearLift(p, boat)
            ? 'Water lift · Upper city'
            : room
              ? atStairs()
                ? room.up
                  ? 'Go downstairs'
                  : 'Go upstairs'
                : 'Leave building'
              : boat?.sea
                ? 'Return to harbour'
                : boat
                  ? 'Step ashore'
                  : wharf(p)
                    ? 'Sail the open sea'
                    : door
                      ? 'Enter ' + (door.name ?? venues[door.kind])
                      : landing(p.x, p.z) !== undefined
                        ? 'Ride canal launch'
                        : aboard(p, stop)
                          ? 'Board for ' + label()
                          : ''
    travel.classList.toggle('return-from-vista', overview)
    travel.hidden = !!exitWater || !!lift || !action
    write(travel, overview ? action : 'E · ' + action)
    canvas.dataset.room = room ? String(room.door.id) : ''
    canvas.dataset.inside = room ? [room.x.toFixed(2), room.z.toFixed(2)].join(',') : ''
    canvas.dataset.height = camera.position.y.toFixed(2)
    canvas.dataset.stop = String(stop)
    canvas.dataset.position = [p.x.toFixed(2), p.z.toFixed(2)].join(',')
    canvas.dataset.stroke = swim ? swim.cycle.toFixed(2) : ''
    canvas.dataset.swimming = String(!!swim)
    light.value = day
    swimmer.set(p.x, p.z, swim?.motion ?? 0, swim ? swim.elapsed - swim.duration : -1)
    traffic(clock.value, !room && !stop && camera.position.x < 330, wakes, swim ? p : null, dt)
    const current = room ? rooms(room.plan) : scene
    let view = camera
    const mode = climbing
      ? 'climbing'
      : overview
        ? 'panorama'
        : ride !== null
          ? 'train'
          : chat.active
            ? 'conversation'
            : swim
              ? 'swimming'
              : boat
                ? 'boat'
                : lift
                  ? 'lift'
                  : room
                    ? 'room'
                    : 'street'
    if (rider) {
      avatar(current, ridingPose, clock.value)
      previousMode = 'train'
    } else if (climbing) {
      follow(chase, boom, { ...climbing, reset: previousMode !== 'climbing' }, p.yaw, -0.18, dt)
      avatar(
        current,
        {
          ...climbing,
          reset: previousMode !== 'climbing',
          stride: 0,
          gait: 0,
          run: 0,
          altitude: 1,
        },
        clock.value,
      )
      view = chase
      previousMode = mode
    } else if (mode === 'street' || mode === 'room' || mode === 'boat' || mode === 'lift') {
      const vehicle = boat ? 'boat' : lift ? 'lift' : null
      const base = room?.plan ?? mode
      const floor = room
        ? 0
        : boat
          ? launch.position.y + 0.265
          : lift
            ? camera.position.y - 1.76
            : camera.position.y - 1.69
      const yaw = lift ? camera.rotation.y : p.yaw
      locomotion(
        body,
        camera.position.x,
        floor,
        camera.position.z,
        yaw,
        dt,
        jump,
        vehicle,
        previousMode !== base,
      )
      follow(chase, boom, body, yaw, lift ? -0.21 : pitch, dt, room, vehicle)
      avatar(current, body, clock.value)
      view = chase
      previousMode = base
    } else {
      previousMode = mode
      avatar(current, strokePose, clock.value, swim)
    }
    canvas.dataset.view = mode
    canvas.dataset.thirdPerson = String(
      view === chase || !!strokePose || (!!rider && !rider.external),
    )
    canvas.dataset.train = rider ? (rider.external ? 'exterior' : trip.stage) : ''
    canvas.dataset.seated = String(ridingPose?.sitting === 1)
    canvas.dataset.aisle = rider ? rider.u.toFixed(2) : ''
    const pedestrian = residents(
      camera,
      townTime,
      !room && !overview && ride === null && !stop,
      chat,
      view,
    )
    const keeper = current.userData.host?.(camera, townTime, chat)
    const guard = court(
      view,
      p,
      clock.value,
      !!stop || ride !== null || overview || camera.position.x > 351,
      !!stop && !room && !overview && ride === null,
      chat,
      dt,
      renderer.shadowMap.needsUpdate,
    )
    const person = room
      ? keeper
      : lift || boat || swim || jump || climbing
        ? null
        : stop
          ? guard
          : pedestrian
    chat.update(menu.hidden ? person : null, townTime)
    if (room) current.userData.illuminate(day, clock.value)
    if (chat.active) {
      view = camera
      avatar(current, null, clock.value)
      const target = chat.active
      const angle = room
        ? target.facing
        : Math.atan2(camera.position.x - target.x, camera.position.z - target.z)
      const distance = room
        ? 1.14
        : Math.min(
            1.19,
            Math.max(1.09, Math.hypot(camera.position.x - target.x, camera.position.z - target.z)),
          )
      target.focus = Math.min(1, (target.focus ?? 0) + dt * 4)
      const mix = T.MathUtils.smoothstep(target.focus, 0, 1)
      const eyeY = target.y + 1.696 * target.height
      camera.position.x += (target.x + distance * Math.sin(angle) - camera.position.x) * mix
      camera.position.y += (eyeY - camera.position.y) * mix
      camera.position.z += (target.z + distance * Math.cos(angle) - camera.position.z) * mix
      camera.lookAt(target.x, eyeY - (camera.aspect < 0.9 ? 0.301 : 0.206), target.z)
      if (stop && !room) court.detail(camera, false, renderer.shadowMap.needsUpdate)
    }
    for (const gate of gates)
      gate.update(
        { x: p.x, y: body.y ?? 0, z: p.z },
        dt,
        mode === 'street' && menu.hidden && !chat.active,
      )
    port.visible = detailedPort(view.position) || (!stop && overview)
    skyline.visible = !port.visible && skyline.userData.inView(view)
    if (!room && port.visible) cityDetail(view, false, !renderer.shadowMap.needsUpdate)
    particles.step(
      dt,
      mode === 'swimming' ? { x: swimmer.x, y: 0, z: swimmer.y } : mode === 'street' ? body : null,
      mode === 'swimming' ? 'water' : 'stone',
      jump > 0,
    )
    frames.screen.submit(
      current,
      view,
      () => {
        particles.draw()
        if (current === scene) refresh.update(renderer, view)
        post.draw(
          current,
          view,
          undefined,
          night,
          0,
          current === scene && !swim && !overview ? { object: avatar.subjects[0] } : undefined,
        )
      },
      ...avatar.subjects,
    )
  }
  if (stop) {
    sun.position.x += 760
    sun.target.position.x = 760
  }
  document.title = encounter
    ? 'Anime World · Open Sea'
    : stop
      ? 'Anime World · Enies Lobby'
      : 'Anime World · Water Seven'
  document.getElementById('hud').style.display = 'none'
  document.body.append(canvas, root)
  if (start.has('clean')) root.hidden = true
  const frames = timeline(
    renderer,
    draw,
    () => atlas.open || !!document.querySelector('dialog[open]'),
  )
  frames.prime()
  frames.start()
  document.getElementById('launch').remove()
}
