import { mechanisms } from './maps/enies/mechanisms.js'
import { campaign,phases } from './maps/enies/campaign.js'
import { labels } from './maps/enies/tides.js'
import { climbRoute } from './maps/enies/roofs.js'
import { walker, trimBoom } from './maps/enies/levels.js'
import { environmentClock } from '../../render/lighting-cycle.js'
import { FLIGHT_TAP_MS, flightGesture, flightVelocity } from '../../shared/flight-gesture.js'
import { stageParty } from '../../entry/party.js'
import { lightLevels } from '../../render/daylight.ts'
import { impact, reactions } from '../../render/reactions.ts'
import { timeline } from '../../render/timeline.ts'
import { finish as pipeline } from '../../render/finish.ts'
import { resolve, explorationFov } from '../../entry/options.js'
import { device } from '../../render/device.ts'
import { activatesControl, listenRealm, ownRenderer, onRealmExit } from '../../shared/realm-life.js'
import { seaAtlas } from './maps/atlas.js'
import { realmGate, arriving, travelerSlot } from '../../shared/realm-gate.js'
import { crewAt } from './character/crew.js'
import { rescueActor } from './character/rescue-actor.js'
import { approach, inlay, landfalls, oceanArch } from './maps/landfalls.js'
import { rescue } from './maps/rescue.js'
import { caravel } from './maps/caravel.js'
import { voyager } from './maps/voyage.js'
import {
  toggleSeat,
  seatAction,
  service,
  passenger,
  passengerCamera,
  passengerEye,
  passengerLook,
  seatGaze,
  passengerStep,
} from './maps/express.js'
import { whistle } from './maps/whistle.js'
import { detailedPort } from './maps/visibility.js'
import { portSilhouette } from './maps/skyline.js'
import { locomotion, follow } from './maps/follow.js'
import { civicEntry, civicPlan } from './maps/precinct.js'
import { justice } from './maps/justice.js'
import { explorer } from '../../entry/explorer.js'
import { drawLand } from './maps/cartography.js'
import { waterLift, nearLift } from './maps/canal.js'
import { yagaraBull } from './maps/yagara.js'
import { doorsteps } from '../../shared/doorway.js'
import { doorSpec } from './maps/doors.js'
import {
  covered,
  climbOut,
  climb,
  waterEntry,
  leapEntry,
  dive,
  stroke,
  swimView,
  clearOfBoats,
  passable,
} from './maps/swim.js'
import {
  ashore,
  bankSpot,
  callSpot,
  haulIn,
  hop,
  nearest,
  overside,
  seat as saddleSeat,
} from './maps/saddle.js'
import { conversation } from './character/conversation.js'
import { floorPlan } from './maps/households.js'
import { portHour } from './character/routine.js'
import { harbour } from './maps/harbour.js'
import { dress, plain, sprinting, stick, touchControls } from '../../entry/touch.js'
import { captureMouse } from '../../entry/cursor.js'
import { travelerAvatar } from '../../shared/traveler.js'
import { combat } from '../../shared/combat/controller.js'
import { bystanders } from '../../shared/combat/bystanders.js'
import { eyeView, firstPerson } from '../../shared/view.js'
import { population } from './character/people.js'
import { addresses, venues, moveInside, wharf, sailing, offshore, returnToStreet } from './maps/access.js'
import { interiors } from './maps/rooms.js'
import * as T from 'three/webgpu'
import { atmosphere } from '../../shared/atmosphere.js'
import { singleChannel } from './maps/reflection.js'
import { onPreferences, preferences, seaDestination } from '../../entry/settings.js'
import { city } from './maps/city.js'
import { ocean } from './maps/water.js'
import { railway, locomotive } from './maps/line.js'
import {
  points,
  landing,
  streetHeight,
  walkable,
  radius,
  move,
  trainX,
  rideSeconds,
  aboard,
} from './maps/route.js'
import { daylightWeight } from './maps/enies/layout.js'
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
  const folk = bystanders({ puff: (at) => impact(scene, at, 'earth') })
  const residents = population(scene, folk)
  const crew = crewAt(scene, folk)
  onRealmExit(crew.dispose)
  const traffic = harbour(scene)
  const avatar = travelerAvatar(travelerSlot(), true)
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
  const court = justice(scene, clock, grain, folk)
  const wakes = Array.from({ length: 6 }, () => new T.Vector4())
  const swimmer = new T.Vector4(0, 0, 0, -1),
    light = { value: 1 }
  const railWake = new T.Vector3()
  const shipWake = new T.Vector4()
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
    exitWater = null,
    handoff = null,
    shown = null
  const train = locomotive(scene)
  const whistleSound = whistle()
  const mechanicalSound=mechanisms()
  let rider = null,
    steady = false,
    volume = 0
  // Water Seven canals and harbour are ridden on Yagara Bulls; the Going Merry
  // is the only vessel that sails the open sea.
  const launch = new T.Group()
  const mount = { ...yagaraBull({ variant: 'teal', saddle: true }), own: true }
  mount.root.scale.setScalar(1.12)
  mount.root.position.y = -0.04
  mount.root.visible = false
  launch.add(mount.root)
  // The bull under the traveler, or waiting where they left it.
  let steed = null
  const floatAt = (x, z) =>
    T.MathUtils.smoothstep(Math.hypot(x, z + 248), 264, 310) *
      T.MathUtils.smoothstep(Math.max(Math.abs(x), z), 100, 160) *
      (0.21 * Math.sin(z * 0.19 + clock.value * 1.32) +
        0.084 * Math.sin(x * 0.23 - z * 0.12 - clock.value * 1.57)) +
    0.043 * Math.sin(clock.value * 3.5)
  scene.add(launch)
  const merry = caravel(clock)
  scene.add(merry.ship)
  const channel=court.escape
  const voyage = voyager(scene, merry, clock,channel)
  const oceanFree=(x,z)=>passable(x,z) && channel.sea(x,z)
  const cellarFree=(x,z)=>channel.wet(x,z)!==null
  const liftView = waterLift(scene)
  let lift = null
  const root = document.createElement('section')
  root.id = 'seaway'
  root.innerHTML = `<header><div class="rose">✥</div><div><small>REALM 02 &nbsp; / &nbsp; GRAND LINE</small><h1></h1></div></header>
 <nav><button id="atlas-open" aria-haspopup="dialog" aria-keyshortcuts="M"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/></svg>Map · M</button><button id="vista">Panorama</button><button id="route">Destinations</button><a href="./">Exit</a></nav>
 <aside hidden></aside>
 <div class="guides"><span>WASD · Move</span><span>Mouse · Look</span><span>Shift · Run</span><span>Space · Jump</span><span>~ · Menu</span></div>
 <button id="sea-jump" hidden>Jump</button><button id="travel" hidden></button>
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
  const merryStop = points.findIndex(v=>v.name==='Going Merry')
  const keelStop = points.findIndex(v=>v.name==='Keelhouse')
  let ladder = null
  const walking = walker(court.strata, streetHeight, walkable)
  const feetAt = (x,z) => walking.state.x === x && walking.state.z === z
    ? walking.state.ground : streetHeight(x,z)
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
  const pressed = new Set()
  // Rides and scenes carry the traveler, so the stick steps aside.
  let grounded = false
  const start = new URLSearchParams(location.search)
  const developer=start.get('eniesDev')==='1'
  let storage
  try { storage=localStorage } catch { /* Private mode. */ }
  const island=campaign(court,storage)
  listenRealm('pagehide',island.save)
  const sight = eyeView({
    blocked: () => overview || !!chat.active || !menu.hidden || !!lift || !!encounter,
    ride: () => {
      if (boat?.merry && voyage.helming) voyage.look()
      else return false
      return true
    },
  })
  // The four attacks work on every street. Nobody swings a sword in a saloon,
  // at the helm or in the middle of a conversation.
  const targetFloor = {}
  function strikeGround(x,z,y) {
    if(!stop || !Number.isFinite(y)) return feetAt(x,z)
    if(!court.strata.sample(targetFloor,x-760,z,y,streetHeight(x,z))) return null
    if(targetFloor.id==='street' && !walkable(x,z)) return null
    return targetFloor.ground
  }
  const strikes = combat(scene, {
    open: (x, z, y) => strikeGround(x, z, y) !== null && (!stop || court.free(x, z, p, y)),
    floor: (x, z, y) => strikeGround(x, z, y) ?? y,
    aim: (range, yaw) => folk.aim({ x: p.x, y: feetAt(p.x, p.z), z: p.z }, yaw, range),
    land: (attack, point, slot) => {
      if (stop) {
        court.damage.hit(point, attack.radius, feetAt(p.x, p.z))
        if (!island.state.phase) court.security.strike()
      }
      return folk.strike(point, attack.radius, slot, p, attack)
    },
  })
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
  const threshold = doorsteps(scene)
  function place(i, v = points[i]) {
    threshold.cancel()
    exitWater = null
    previousMode = null
    lift = null
    swim = null
    room = null
    walking.reset()
    ladder = null
    flying = false
    Object.assign(p, v)
    jump = vy = 0
    boat = null
    dismiss()
    voyage.abandon()
    pitch = v.pitch ?? (i === 2 ? -0.07 : i === 3 ? 0.48 : 0.24)
    overview = false
    menu.hidden = true
    refresh()
  }
  // Share a garden view without changing the station saved by a train ride.
  const gardens = start.get('stop') === 'enies-lobby'
  if (gardens) stop = 1
  let flying = false, flyY = 0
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
    encounter = rescue(scene, clock, rescueActor(), p, travelerSlot(), merry)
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
    boat?.merry ||
    !menu.hidden
      ? null
      : waterEntry(p, boat)
  // Ease between cameras that belong to different kinds of movement. The lens
  // orbits the traveler, so a half turn never sweeps through them.
  // Heading is stored relative to the orbit, or a half turn could send the lens
  // one way and its aim the other.
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
  const polar = (view, pivot) => {
    const angle = Math.atan2(view.position.x - pivot.x, view.position.z - pivot.z)
    return {
      angle,
      aim: wrap(view.rotation.y - angle),
      pitch: view.rotation.x,
      reach: Math.hypot(view.position.x - pivot.x, view.position.z - pivot.z),
      height: view.position.y - pivot.y,
    }
  }
  function blendView() {
    handoff = shown && !steady ? { ...polar(shown.view, shown.pivot), time: 0 } : null
  }
  function swing(view, pivot, dt) {
    if (handoff) {
      handoff.time += dt
      const k = T.MathUtils.smootherstep(handoff.time / 0.7, 0, 1)
      const next = polar(view, pivot)
      const rest = { position: view.position.clone(), rotation: view.rotation.clone() }
      // Hold the side chosen first, so the swing cannot reverse at a half turn.
      handoff.turn ??= wrap(next.angle - handoff.angle)
      handoff.turn += wrap(next.angle - handoff.angle - handoff.turn)
      const angle = handoff.angle + handoff.turn * k,
        reach = T.MathUtils.lerp(handoff.reach, next.reach, k)
      // Wide turns rise over posts and boats at the edge.
      const arc = (0.5 + 2.6 * Math.sin((next.angle - handoff.angle) / 2) ** 2) * Math.sin(Math.PI * k)
      view.position.set(
        pivot.x + reach * Math.sin(angle),
        pivot.y + T.MathUtils.lerp(handoff.height, next.height, k) + arc,
        pivot.z + reach * Math.cos(angle),
      )
      view.rotation.set(
        T.MathUtils.lerp(handoff.pitch, next.pitch, k) - 0.85 * Math.atan2(arc, reach + 0.5),
        angle + handoff.aim + wrap(next.aim - handoff.aim) * k,
        0,
        'YXZ',
      )
      // Cut rather than drag the lens through a bridge deck.
      const { x, y, z } = view.position
      if (k === 1) handoff = null
      else if (y > 1.6 && y < 5.8 && covered(x, z)) {
        handoff = null
        view.position.copy(rest.position)
        view.rotation.copy(rest.rotation)
      }
    }
    shown = { view, pivot: { x: pivot.x, y: pivot.y, z: pivot.z } }
  }
  const mounted = () => ({
    bull: steed,
    x: launch.position.x,
    z: launch.position.z,
    yaw: launch.rotation.y,
  })
  const others = () => [...traffic.herd(), ...voyage.hull.map((h) => ({ x: h.x, z: h.y }))]
  const inTheWater = () => [
    ...voyage.hull,
    ...[...traffic.herd(), ...(steed && !boat ? [mounted()] : [])].map((b) => ({
      x: b.x,
      y: b.z,
      yaw: b.yaw,
    })),
  ]
  // A bull close enough to climb onto, from the water or from the bank.
  const bullBeside = () =>
    nearest(
      p,
      [...traffic.herd(), ...(steed && !boat ? [mounted()] : [])],
      swim ? 2.9 : 6,
      swim ? 4 : 4.6,
    )
  function dismiss() {
    if (!steed) return
    if (steed.own) steed.root.visible = false
    else traffic.home(steed, [{ x: p.x, z: p.z }])
    steed = null
  }
  // Swimmers haul themselves over the side. From the bank it is a leap.
  function saddleUp(at) {
    const bull = at.bull ?? mount
    const surfacing = !at.bull
    const { x, z, yaw } = at
    if (steed !== bull) {
      dismiss()
      if (bull.own) bull.root.visible = true
      else traffic.take(bull, launch)
      steed = bull
    }
    const origin = { x: p.x, z: p.z, yaw: p.yaw }
    const spot = { x, z, yaw }
    const path = swim
      ? haulIn(p, spot)
      : hop({ x, z, ...origin, y: feetAt(p.x, p.z) }, { x, z, y: saddleSeat }, true)
    blendView()
    reset()
    exitWater = { path, time: 0, surfacing }
    boat = { origin, bank: p.x }
    launch.position.set(x, surfacing ? -3.4 : 0, z)
    launch.rotation.set(0, yaw, 0)
    Object.assign(p, spot)
    swim = null
    pitch = 0.015
    jump = vy = 0
    refresh()
  }
  function stepAshore(bank) {
    const path = hop({ x: p.x, y: saddleSeat, z: p.z }, bank)
    blendView()
    reset()
    exitWater = { path, time: 0 }
    boat = null
    Object.assign(p, { x: bank.x, z: bank.z, yaw: path.yaw + Math.PI })
    pitch = 0.05
    arrive()
    refresh()
  }
  // Someone who swims or rides across belongs to the shore they stand on.
  function arrive() {
    const landed = Number(p.x > 600)
    if (landed === stop) return
    stop = landed
    remember()
    sun.target.position.x = stop * 760
    sun.position.x = stop * 760 - 259
    renderer.shadowMap.needsUpdate = true
  }
  function climbAshore(land) {
    const { to, path } = climbOut(p, land)
    exitWater = { path, time: 0 }
    blendView()
    reset()
    p.yaw = path.yaw + Math.PI
    Object.assign(p, to)
    swim = null
    arrive()
    pitch = 0
    refresh()
  }
  function enterWater(target, leapt = false) {
    if (!target) return false
    blendView()
    // Avoid landing in a moving passenger launch.
    for (const b of wakes) {
      if (Math.abs(b.x - target.x) < 1.25 && Math.abs(b.y - target.z) < 3.25) {
        target.x = b.x - Math.sign(b.x - 60 * Math.round(b.x / 60)) * 1.56
      }
    }
    // Never land inside the Going Merry's hull: jump and walk-off entries
    // aimed at the quay beside her would otherwise trap the swimmer.
    const clear = clearOfBoats(target.x, target.z, inTheWater())
    if (!clear) return false
    target.x = clear.x
    target.z = clear.z
    swim = dive(p, boat, target, jump, vy, leapt)
    pitch = -0.12
    boat = null
    jump = vy = 0
    refresh()
    return true
  }
  const inGrandCanal = () => boat && { center: Math.abs(p.x) < 9 && p.z > 0 ? 0 : null }
  function board() {
    if(swim?.cellar) return
    if (encounter) return encounter.action()
    if (rider) {
      toggleSeat(rider, service(stop, ride))
      if (rider.seat?.sit) rider.guide = seatGaze(rider, firstPerson())
      return
    }
    if (overview) {
      overview = false
      refresh()
      return
    }
    if (ride !== null || lift || exitWater || threshold.busy) return
    if (ladder) return
    if (stop && !room && !boat && !swim && !jump && !flying) {
      const control=channel.control(p)
      if(control && Math.abs(feetAt(p.x,p.z)-2.54)<0.3) return channel.toggle(control)
      if(court.bridge.control(p)) {
        court.bridge.toggle(p)
        return
      }
      ladder=climbRoute(p,feetAt(p.x,p.z))
      if(ladder) {
        p.yaw=Math.PI/2
        pitch=-0.13
        return
      }
    }
    const gate = stop && !room && !boat && !swim && court.entry.control(p)
    if (gate) {
      if(!gate.restricted) gate.locked = !gate.locked
      return
    }
    if (boat?.merry) {
      const left = voyage.act()
      if (!left) return
      boat = null
      Object.assign(p, left)
      pitch = 0.04
      refresh()
      return
    }
    if (voyage.near(p, swim)) {
      blendView()
      swim = null
      jump = vy = 0
      boat = { merry: true }
      p.yaw = voyage.board(p)
      pitch = 0.02
      menu.hidden = true
      refresh()
      return
    }
    if (swim) {
      const beside = bullBeside()
      const land = !beside && climb(p)
      if (land) return climbAshore(land)
      const at = beside ?? callSpot(p, swim.heading, others())
      if (at) saddleUp(at)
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
        threshold.leave(doorSpec(room.door), () => {
          returnToStreet(p, room)
          room = null
          pitch = 0.04
          refresh()
        })
      }
      return
    }
    if (!stop && nearLift(p, inGrandCanal())) {
      lift = { time: 0 }
      boat = null
      dismiss()
      jump = vy = 0
      menu.hidden = true
      refresh()
      return
    }
    if (boat) {
      const bank = ashore(p)
      if (bank) stepAshore(bank)
      else enterWater(overside(p, passable))
      return
    }
    if (wharf(p)) {
      const waiting = bullBeside()
      saddleUp(waiting ?? { x: p.x, z: 97.2, yaw: Math.PI })
      return
    }
    const door = stop ? (feetAt(p.x,p.z)<3 ? civicEntry(p) : null) : directory.nearest(p)
    if (door) {
      const plan = stop ? civicPlan(door) : floorPlan(door.home)
      const outside = { ...p }
      jump = vy = 0
      menu.hidden = true
      // Prebuild the interior while the traveler walks in so the dark curtain never stalls.
      requestAnimationFrame(() => rooms(plan))
      threshold.enter(doorSpec(door), outside, () => {
        room = { door, plan, outside, x: 0, z: plan.entrance, up: false, walk: 0.95 }
        p.yaw = 0
        pitch = -0.045
      })
      return
    }
    const canal = landing(p.x, p.z)
    if (canal !== undefined) {
      const at = bullBeside() ?? bankSpot(p, canal, others())
      if (at) saddleUp(at)
      return
    }
    const waiting = ride === null && !aboard(p, stop) && bullBeside()
    if (waiting) return saddleUp(waiting)
    if (ride !== null || !aboard(p, stop)) return
    reset()
    rider = passenger(stop ? -1 : 1)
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
    rider.height = rider.angle = 0
  }
  find('#route').onclick = () => {
    if (!menu.hidden) {
      menu.hidden = true
      return
    }
    menu.replaceChildren()
    for (const index of stop
      ? [4, ...points.flatMap((point, i) => (i >= 15 && point.x > 600 ? [i] : []))]
      : [0, merryStop, 10, 11, 5, 6, 7, 8, 9, 12, 14, 3, 1, 2, 13, keelStop]) {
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
  const flightTap = flightGesture()
  let pendingDive

  const reset = () => {
    pressed.clear()
    flightTap.reset()
    pendingDive = null
  }
  const chat = conversation(root, reset, () => !travel.hidden)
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
        : threshold.busy || room || boat || swim || exitWater || lift || jump || vy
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
  find('#vista').before(sight.button)
  const explore = explorer({
    name: 'Water Seven',
    openMap: () => find('#atlas-open').click(),
    paint: drawLand,
    controls: [
      [find('#atlas-open'), 'map', 'Map (M)'],
      [sight.button, 'eye', 'Change view (V)'],
      [find('#vista'), 'view', 'Panorama'],
      [find('#route'), 'pin', 'Destinations'],
      [find('nav a'), 'exit', 'Exit to title'],
    ],
    pins: [
      ...points.map(({ x, z }) => ({ x, z })),
      ...landfalls.map(({ x, z }) => ({ x, z, portal: true })),
    ],
  })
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
  function leap(event) {
    if (swim?.cellar || (stop && !flying && !boat && !swim && feetAt(p.x, p.z) < 2.45)) return
    if (ladder) return
    if (encounter) return
    if (
      menu.hidden &&
      !overview &&
      !room &&
      ride === null &&
      !lift &&
      !exitWater &&
      !boat &&
      !chat.active &&
      !threshold.busy &&
      flightTap.press(event?.timeStamp ?? performance.now())
    ) {
      pendingDive = null
      flying = !flying
      if (flying) {
        flyY = swim ? floatAt(p.x, p.z) - 1.13 : feetAt(p.x, p.z) + jump
        swim = null
        vy = 12
      } else {
        vy = 0
      }
      return
    }
    if (flying) return
    if (swim && !overview && climb(p)) return climbAshore(climb(p))
    if (boat?.merry && menu.hidden && !overview) {
      const over = voyage.overboard()
      if (!over) return
      boat = over
      p.yaw = Math.atan2(p.x - over.target.x, p.z - over.target.z)
      return enterWater(over.target, true)
    }
    if (
      threshold.busy ||
      exitWater ||
      ride !== null ||
      overview ||
      chat.active ||
      room ||
      lift ||
      swim ||
      boat?.merry ||
      !menu.hidden ||
      jump ||
      vy > 0
    )
      return
    if (boat) return enterWater(overside(p, passable), true)
    // Leap along the held direction, or the way the traveler faces.
    const { x: u, y: v } = motion(1)
    const a = Math.cos(p.yaw),
      b = Math.sin(p.yaw)
    const target =
      entry() &&
      (u || v
        ? leapEntry(p, u * a - v * b, -u * b - v * a)
        : leapEntry(p, Math.sin(body.yaw), Math.cos(body.yaw)))
    // A dive immediately moves p to the destination and changes pitch. Start
    // the jump now, but let a second tap launch from the actual quay instead.
    if (target) pendingDive = { target, x: p.x, z: p.z, until: performance.now() + FLIGHT_TAP_MS }
    vy = 6.8
  }
  jumpButton.onclick = leap
  listenRealm('keydown', (e) => {
    if (activatesControl(e)) return
    if (document.querySelector('dialog[open]')) return
    if (chat.key(e)) return
    if(developer && stop && !room && !e.repeat && !chat.active && ride===null){
      if(e.code==='KeyB') return island.trigger()
      if(e.code==='KeyR') {
        place(points.findIndex(v=>v.name==='Judicial Avenue'))
        island.reset()
        return
      }
    }
    if (e.code === 'KeyC' && !e.repeat && !flying) boat?.merry ? voyage.look() : viewSwitch.onclick()
    if (e.code === 'KeyF' && !e.repeat) board()
    if (e.code === 'Space' && menu.hidden) {
      e.preventDefault()
      if (!e.repeat) leap(e)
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
      if (!document.pointerLockElement) node.setPointerCapture(e.pointerId)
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
  const look = (x, y) => {
    x *= preferences.sensitivity / 100
    y *= ((preferences.invert ? -1 : 1) * preferences.sensitivity) / 100
    if (ride !== null) {
      passengerLook(rider, x, y)
      return
    }
    if (overview) {
      orbit -= x * 0.005
      altitude = T.MathUtils.clamp(altitude + y * 0.003, 0.019, 1.42)
    } else {
      p.yaw -= x * 0.004
      pitch -= y * 0.004
    }
  }
  viewSwitch.addEventListener('click', () => boat?.merry && voyage.look())
  drag(canvas, look)
  captureMouse(canvas, {
    // Capture turns with every hand movement, so it needs a gentler rate.
    turn: (x, y) => look(x * 0.55, y * 0.55),
    blocked: () => atlas.open || !menu.hidden || !!chat.active || overview,
  })
  canvas.addEventListener('wheel', (e) => {
    if (overview) distance = T.MathUtils.clamp(distance + e.deltaY * 0.56, 345, 820)
  })
  touchControls({ still: () => grounded })
  dress(jumpButton, 'jump', 'jump')
  const key = (k) => Number(pressed.has(k))
  const direction = new T.Vector2(),
    seat = new T.Vector3()
  const write = (o, text) => {
    const s = plain(text)
    if (o.textContent !== s) o.textContent = s
  }
  function motion(dt) {
    const distance = (key('ShiftLeft') || key('ShiftRight') || sprinting() ? 8.6 : 4) * dt
    return direction
      .set(key('KeyD') - key('KeyA') + stick.x, key('KeyW') - key('KeyS') + stick.y)
      .clampLength(0, 1)
      .multiplyScalar(distance)
  }
  const daylight=environmentClock(8, hour => {
    timeOffset=((hour+16)%24)*20-clock.value
  })
  function draw(_now, dt) {
    seaDestination(encounter ? 'ocean' : stop ? 'enies' : 'water')
    clock.value += dt
    sight.unveil()
    const lightPhase=daylight.step(dt,portHour(clock.value+timeOffset))
    const townTime=daylight.mode==='cycle'?clock.value+timeOffset:((lightPhase.hour+16)%24)*20
    const localDay = encounter ? 0 : ride === null
      ? daylightWeight(p.x, p.z)
      : daylightWeight(trainX(stop, ride), 96)
    const elevation = T.MathUtils.lerp(lightPhase.elevation, 1, localDay)
    const skyPhase = localDay === 1 ? 'day' : lightPhase.name
    if(canvas.dataset.light!==skyPhase) canvas.dataset.light=skyPhase
    const day = T.MathUtils.smoothstep(elevation, -0.34, 0.25)
    const night = 1 - T.MathUtils.smoothstep(elevation, -0.45, -0.08)
    sky.uniforms.dusk.value = Math.max(1-day,lightPhase.glow*.74*(1-localDay))
    sky.uniforms.night.value = night
    scene.fog.density = ride === null && stop && !overview && !boat?.merry ? 0.0032 : 0.00131
    scene.fog.color.lerpColors(morning, midnight, night)
    hemi.intensity = T.MathUtils.lerp(sea.fill, harborNight.fill, night)
    sun.intensity = T.MathUtils.lerp(harborNight.key, sea.key, day)
    if (pendingDive && performance.now() > pendingDive.until) {
      const { target, x, z } = pendingDive
      pendingDive = null
      if (!flying && jump && entry() && Math.hypot(p.x - x, p.z - z) < 2.6)
        enterWater(target, true)
    }
    p.yaw += (key('ArrowLeft') - key('ArrowRight')) * dt * 1.65
    pitch = T.MathUtils.clamp(pitch + (key('ArrowUp') - key('ArrowDown')) * dt * 1.35, -1.45, 1.35)
    if (encounter) {
      strikes.rest(dt)
      const result = encounter.frame(dt, camera, avatar, swimmer, motion(dt), pitch, steady)
      caption.hidden = !result.cue
      if (result.cue) {
        write(caption.firstElementChild, result.cue[0])
        write(caption.lastElementChild, result.cue[1])
      }
      shipWake.set(-29, result.z ?? 380, result.speed ?? 0, 0)
      if (result.phase === 'ashore') {
        shipWake.z = 0
        encounter.dispose()
        encounter = null
        voyage.abandon()
        reset()
        land(0)
        renderer.shadowMap.needsUpdate = true
        history.replaceState(null, '', '?realm=water-seven&gate=water&traveler=' + travelerSlot())
        document.title = 'Anime World · Water Seven'
        backdrop.dispose()
        backdrop = null
        find('.guides').hidden = grounded = false
      } else {
        const swimming = result.phase === 'rescue'
        const feet = { ...p, y: swimming ? -1.3 : 2.84 }
        for (const gate of gates) gate.update(feet, dt, false)
        backdrop.update(feet, dt, false)
        write(title, result.title)
        write(travel, 'F · ' + result.action)
        travel.hidden = !result.action
        jumpButton.hidden = find('#route').hidden = find('#vista').hidden = true
        find('.guides').hidden = grounded = !swimming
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
          merry.ship,
          ...encounter.subjects,
        )
        return
      }
    }
    island.tick(dt,stop && !room && ride===null,p)
    court.bombard(island.state,clock.value,p)
    if(stop && !room) mechanicalSound(dt,volume,court,island.state.phase,p)
    canvas.dataset.busterCall=phases[island.state.phase]
    court.security.tick(dt)
    canvas.dataset.security=court.security.state.level
    channel.update(dt,p,voyage.position,clock.value)
    canvas.dataset.flood=labels[channel.state.level]
    canvas.dataset.seaGate=channel.state.gap.toFixed(2)
    canvas.dataset.hesitation=channel.state.span.toFixed(2)
    canvas.dataset.escort=channel.state.transfer.toFixed(2)
    court.entry.update(dt,p)
    if (court.bridge.update(dt,p) && stop) renderer.shadowMap.needsUpdate=true
    canvas.dataset.drawbridge=court.bridge.state.phase
    let ridingPose
    if (ride !== null) {
      const previous = ride
      ride += dt
      if (previous < rideSeconds - 2.6 && ride >= rideSeconds - 2.6) {
        rider.external = false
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
    grounded = ride !== null || overview
    viewSwitch.hidden = ride === null || trip.boarding || trip.arrival
    if (ride !== null) {
      write(viewSwitch, rider.external ? 'C · Back inside' : 'C · Outside')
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
    // A bull waits where it was left until its rider has gone on their way.
    if (steed && !boat && Math.hypot(p.x - launch.position.x, p.z - launch.position.z) > 45)
      dismiss()
    if (steed) {
      steed.pose(clock.value, Math.min(1, boat?.pace ?? 0.1), boat?.bank ?? 0)
      const size = steed.root.scale.x
      steed.root.scale.setScalar(size + (1.12 - size) * (1 - Math.exp(-dt * 3)))
      if (!boat) launch.position.y = floatAt(launch.position.x, launch.position.z)
    }
    launch.visible = !!steed && !overview
    let strokePose,
      climbing,
      facing = null
    const fighting =
      ride === null &&
      !(room || boat || swim || lift || exitWater || overview || chat.active || threshold.busy || flying) &&
      menu.hidden
    if (!fighting) strikes.rest(dt)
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
        if(swim?.cellar) {
          const ground=channel.wet(p.x,p.z)
          if(ground===null || channel.water()-ground<0.94) {
            walking.place(p,ground??walking.state.ground)
            swim=null
          }
        } else if(stop && !room && !boat && !swim && !flying && !jump &&
          feetAt(p.x,p.z)<channel.water()-1.14 && channel.wet(p.x,p.z)!==null) {
          swim=dive(p,null,{x:p.x,z:p.z})
          Object.assign(swim,{cellar:true,elapsed:1,entry:0})
        }
        const stride = threshold.step(dt)
        // Hold still while the veil hides a change of scene.
        if (threshold.busy && !stride) direction.set(0, 0)
        if (ladder) {
          ladder.elapsed=Math.min(ladder.duration,ladder.elapsed+dt)
          const pos=ladder.at(ladder.elapsed)
          p.x=pos.x
          p.z=pos.z
          climbing={...pos,yaw:-Math.PI/2,altitude:0,gait:1,stride:ladder.elapsed*8}
          camera.position.set(p.x,pos.y+1.69,p.z)
          if (ladder.elapsed===ladder.duration) {
            walking.place(p,pos.y)
            ladder=null
          }
        } else if (stride) {
          p.x = stride.x
          p.z = stride.z
          pitch += (0.04 - pitch) * (1 - Math.exp(-dt * 5))
          if (stride.open !== undefined) {
            const turn = stride.look - p.yaw
            p.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 5))
          }
          // Terraces step up again behind a facade. Keep to the doorstep's level.
          const ground = threshold.passage(p.x, p.z) ? stride.ground : feetAt(p.x, p.z)
          camera.position.set(p.x, ground + stride.rise + 1.69, p.z)
        } else if (exitWater) {
          exitWater.time += dt
          climbing = exitWater.path.at(exitWater.time)
          camera.position.set(climbing.x, climbing.y + 1.69, climbing.z)
          if (boat && !boat.merry) {
            // A called bull breaks the surface as its rider reaches for it.
            const rise = exitWater.surfacing ? T.MathUtils.smootherstep(exitWater.time, 0, 0.6) : 1
            launch.position.set(p.x, floatAt(p.x, p.z) - 3.4 * (1 - rise), p.z)
          }
          if (climbing.done) exitWater = null
        } else if (room) {
          // Carry the walk through the door into the room.
          if (room.walk > 0) {
            moveInside(room, 0, -2.35 * dt)
            room.walk -= dt
          }
          moveInside(room, direction.x * a - direction.y * b, -direction.x * b - direction.y * a)
          camera.position.set(room.x, 1.65, room.z)
        } else if (swim) {
          swim.allowed=swim.cellar?cellarFree:oceanFree
          swim.surface=swim.cellar?channel.water():0
          const drift=channel.flow(p,dt)
          const obstacles = swim.cellar ? [] : inTheWater()
          const t = stroke(
            p,
            swim,
            (direction.x * a - direction.y * b) * 0.64+drift.x,
            (-direction.x * b - direction.y * a) * 0.64+drift.z,
            dt,
            obstacles,
          )
          strokePose = swimView(camera, p, swim, t, pitch, obstacles, clock.value)
        } else if (boat?.merry) {
          const turn = voyage.step(
            dt,
            {
              x: key('KeyD') - key('KeyA') + stick.x,
              y: key('KeyW') - key('KeyS') + stick.y,
              boost: !!(key('ShiftLeft') || key('ShiftRight')) || sprinting(),
              still: !!preferences.steady,
            },
            p.yaw,
          )
          p.yaw += turn
          p.x = voyage.traveler.x
          p.z = voyage.traveler.z
          camera.position.set(p.x, voyage.traveler.y + 1.69, p.z)
        } else if (boat) {
          // Real directional Yagara Bull steering: W/S swims forward/back with
          // momentum along the heading, A/D turns smoothly and banks the hull.
          const forwardInput = key('KeyW') - key('KeyS') + stick.y
          const turnInput = key('KeyD') - key('KeyA') + stick.x
          const sprint = !!(key('ShiftLeft') || key('ShiftRight')) || sprinting()
          const top = offshore(p) ? 13.5 : 8.2
          const maxSpeed = top * (sprint ? 1.55 : 1)
          const targetSpeed = forwardInput * maxSpeed
          boat.speed = (boat.speed ?? 0) + (targetSpeed - (boat.speed ?? 0)) * (1 - Math.exp(-dt * 4.2))
          if (Math.abs(boat.speed) < 0.03 && !forwardInput) boat.speed = 0
          const turnRate = 1.95 * (Math.abs(forwardInput) > 0.05 || Math.abs(boat.speed) > 0.5 ? 1 : 0.72)
          const turnSign = boat.speed < -0.5 ? -1 : 1
          p.yaw -= turnInput * turnRate * turnSign * dt
          boat.bank = (boat.bank ?? 0) + (turnInput - (boat.bank ?? 0)) * (1 - Math.exp(-dt * 7))
          boat.pace = Math.min(1, Math.abs(boat.speed) / top)
          sailing(boat, p, boat.speed * dt, 0, others(),channel,dt)
          launch.rotation.y = p.yaw
          launch.position.set(p.x, floatAt(p.x, p.z), p.z)
          launch.rotation.z =
            0.032 * Math.sin(clock.value * 2.42) - boat.bank * (0.08 + 0.1 * boat.pace)
          camera.position.set(p.x, 1.88 + launch.position.y, p.z)
        } else if (flying) {
          const pace = (key('ShiftLeft') || key('ShiftRight') || sprinting() ? 42 : 24) * dt
          const d = direction
            .set(key('KeyD') - key('KeyA') + stick.x, key('KeyW') - key('KeyS') + stick.y)
            .clampLength(0, 1)
            .multiplyScalar(pace)
          const dx = d.x * a - d.y * b,
            dz = -d.x * b - d.y * a
          p.x = stop ? T.MathUtils.clamp(p.x + dx, 500, 1020) : T.MathUtils.clamp(p.x + dx, -380, 380)
          p.z = T.MathUtils.clamp(p.z + dz, -420, 420)
          const climb = key('Space') - key('KeyC')
          vy = flightVelocity(vy, climb, dt)
          const base = stop ? court.strata.landing(p.x-760,p.z,flyY,streetHeight(p.x,p.z)) : streetHeight(p.x,p.z)
          flyY = T.MathUtils.clamp(flyY + vy * dt, base, 260)
          jump = flyY - base
          if (climb < 0 && jump <= 0.05) {
            flying = false
            jump = vy = 0
            if (stop) walking.place(p, base)
          }
          camera.position.set(p.x, 1.69 + base + jump, p.z)
        } else {
          const dx = direction.x * a - direction.y * b,
            dz = -direction.x * b - direction.y * a
          // Walking stops at the water's edge. Only a jump goes in.
          const swing = strikes.move(dt, {
            on: fighting,
            x: p.x,
            y: feetAt(p.x, p.z),
            z: p.z,
            yaw: p.yaw,
            air: !!jump,
            moving: !!(dx || dz),
          })
          facing = swing.held ? swing.yaw : null
          const stepX = swing.held ? swing.x : dx
          const stepZ = swing.held ? swing.z : dz
          if (stop) {
            const floor = walking.stepFrame(p, stepX, stepZ, dt, jump, vy, court.free)
            jump = floor.y - floor.ground
            vy = floor.speed
            canvas.dataset.surface = floor.id
          } else {
            walking.reset()
            move(p, stepX, stepZ)
            jump = Math.max(0, jump + vy * dt - 8 * dt * dt)
            vy = jump ? vy - 16 * dt : 0
          }
          camera.position.set(p.x, 1.69 + feetAt(p.x, p.z) + jump, p.z)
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
          moving ? (key('KeyW') - key('KeyS') + stick.y) * stride : 0,
          firstPerson(),
        )
        passengerCamera(camera, rider, trip, ride, ridingPose, steady, dt)
      }
      if (!swim && ride === null) camera.rotation.set(pitch, p.yaw, 0, 'YXZ')
    }
    write(
      title,
      stop && island.state.phase ? 'Buster Call · '+phases[island.state.phase] : lift
        ? 'Water Lift'
        : swim
          ? 'Swimming'
          : room
            ? (room.door.name ??
              (room.up ? 'Upstairs' : venues[room.door.kind]) +
                ' · ' +
                String(room.door.id + 1).padStart(3, '0'))
            : boat?.merry
              ? 'Going Merry'
            : boat && offshore(p)
              ? 'Open Sea'
              : ride !== null
                ? 'Sea Railway'
                : stop
                  ? 'Enies Lobby'
                  : overview
                    ? 'Water Seven'
                    : boat
                      ? 'Yagara Bull'
                      : p.z < -10
                        ? radius(p.x, p.z) > 237
                          ? 'Waterfront'
                          : radius(p.x, p.z) < 72
                            ? 'Crown Walk'
                            : 'Terrace ' + (1 + Math.round((feetAt(p.x, p.z) - 22) / 12))
                        : p.z < 1
                          ? 'Fountain Quay'
                          : Math.abs(p.x) > 26 && p.z < 77
                            ? Math.abs(p.x) > 45
                              ? 'Canal Quarter'
                              : 'Shipwright Street'
                            : p.x > 21
                              ? 'Blue Station'
                              : p.x < -21
                                ? p.x < -84
                                  ? 'Keelhouse'
                                  : 'Dock One'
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
            : boat?.merry && voyage.helming
              ? 'W / S · Sails'
            : boat && !boat.merry
              ? 'W / S · Sail'
              : 'WASD · Move',
    )
    find('.guides span:nth-child(2)').hidden = !!rider?.external
    for (const k of [3, 4])
      find('.guides span:nth-child(' + k + ')').hidden =
        overview || !!boat || !!room || !!rider || (!!swim && (k === 3 || !climb(p)))
    write(find('.guides span:nth-child(4)'), !swim ? 'Space · Jump' : climb(p) ? 'Space · Climb out' : 'Swim to a wall to climb out')
    jumpButton.hidden = !!(
      exitWater ||
      lift ||
      ride !== null ||
      room ||
      chat.active ||
      overview ||
      (swim && !climb(p)) ||
      !menu.hidden
    )
    write(jumpButton, swim ? 'Climb' : 'Jump')
    canvas.dataset.altitude = jump.toFixed(2)
    if (boat) {
      const shore = Number(p.x > 400)
      if (shore !== stop) {
        stop = shore
        remember()
        sun.target.position.x = stop * 760
        sun.position.x = stop * 760 - 259
        renderer.shadowMap.needsUpdate = true
        document.title = 'Anime World · ' + (stop ? 'Enies Lobby' : 'Water Seven')
      }
      if (boat.merry) viewSwitch.hidden = !voyage.helming
      if (boat.merry && voyage.helming) write(viewSwitch, voyage.close ? 'V · Whole ship' : 'V · Bow lookout')
    }
    if (voyage.settled()) renderer.shadowMap.needsUpdate = true
    const spot = chartPosition()
    explore.update({
      ...spot,
      yaw: rider ? spot.yaw : p.yaw,
      facing: spot.yaw,
      visible: !overview && !chat.active,
      radius: rider || (boat && offshore(p)) || voyage.helming ? 260 : 90,
    })
    journey.hidden = ride === null
    find('#route').hidden = !!lift || ride !== null
    find('#vista').hidden = !!exitWater || !!lift || ride !== null || !!room
    const door =
      ride === null && !room && !boat && !swim && !overview
        ? stop
          ? (feetAt(p.x,p.z)<3 ? civicEntry(p) : null)
          : directory.nearest(p)
        : null
    const gateControl = stop && !overview && !room && !boat && !swim && court.entry.control(p)
    canvas.dataset.judicialGates = court.entry.doors.map(d=>d.phase).join(',')
    const ladderControl = stop && !overview && !room && !boat && !swim && !jump && !flying && !ladder && climbRoute(p,feetAt(p.x,p.z))
    const bridgeControl=stop && !room && !boat && !swim && !overview && court.bridge.control(p)
    const terminal=stop && !overview && !room && !boat && !swim && Math.abs(feetAt(p.x,p.z)-2.54)<0.3 && channel.control(p)
    const action = (terminal && channel.state.locked || gateControl?.restricted || bridgeControl && court.bridge.state.locked) ? 'Lockdown'
      : terminal==='transfer' ? 'Begin prisoner transfer'
      : terminal==='sluice' ? 'Set B1 '+labels[(channel.state.level+1)%4]
      : terminal==='gates' ? (channel.state.open?'Close':'Open')+' Gates of Justice'
      : terminal==='span' ? (channel.state.split?'Lower':'Raise')+' escape span'
      : swim?.cellar ? 'Swim to either stair' : bridgeControl ? (court.bridge.state.raised ? 'Lower drawbridge' : 'Raise drawbridge') : ladderControl ? (ladderControl.down ? 'Descend ladder' : 'Climb to rooftops') : gateControl ? (gateControl.locked ? 'Unlock gate' : 'Lock gate') : rider
      ? seatAction(rider, trip)
      : overview
        ? 'Return to play'
        : boat?.merry
          ? voyage.prompt
        : voyage.near(p, swim)
          ? 'Board the Going Merry'
        : swim
          ? bullBeside()
            ? 'Ride Yagara Bull'
            : climb(p)
              ? ''
              : callSpot(p, swim.heading, others())
                ? 'Call a Yagara Bull'
                : ''
          : !room && !stop && nearLift(p, inGrandCanal())
            ? 'Water lift · Upper city'
            : room
              ? atStairs()
                ? room.up
                  ? 'Go downstairs'
                  : 'Go upstairs'
                : 'Leave building'
              : boat
                ? ashore(p)
                  ? 'Step ashore'
                  : 'Slip into the water'
                  : wharf(p)
                    ? 'Ride Yagara Bull'
                    : door
                      ? 'Enter ' + (door.name ?? venues[door.kind])
                      : landing(p.x, p.z) !== undefined
                        ? 'Ride Yagara Bull'
                        : aboard(p, stop)
                          ? 'Board for ' + label()
                          : bullBeside()
                            ? 'Ride Yagara Bull'
                            : ''
    travel.classList.toggle('return-from-vista', overview)
    travel.hidden = threshold.busy || !!exitWater || !!lift || !action
    write(travel, overview ? action : 'F · ' + action)
    canvas.dataset.room = room ? String(room.door.id) : ''
    canvas.dataset.inside = room ? [room.x.toFixed(2), room.z.toFixed(2)].join(',') : ''
    canvas.dataset.height = camera.position.y.toFixed(2)
    canvas.dataset.stop = String(stop)
    canvas.dataset.folk = folk.report({ x: p.x, y: feetAt(p.x, p.z), z: p.z }, p.yaw)
    canvas.dataset.position = [p.x.toFixed(2), p.z.toFixed(2)].join(',')
    canvas.dataset.stroke = swim ? swim.cycle.toFixed(2) : ''
    canvas.dataset.swimming = String(!!swim)
    light.value = day
    swimmer.set(p.x, p.z, swim?.motion ?? 0, swim ? swim.elapsed - swim.duration : -1)
    if (!boat?.merry) voyage.rest(dt)
    voyage.wake(shipWake)
    merry.ship.visible = !room
    traffic(clock.value, !room && !stop && camera.position.x < 330, wakes, swim ? p : null, dt, steed ? [mounted()] : [])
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
          run: 0,
          altitude: climbing.altitude ?? Math.max(0, climbing.y - feetAt(p.x, p.z)),
        },
        clock.value,
      )
      view = chase
      previousMode = mode
    } else if (boat?.merry) {
      avatar(current, voyage.traveler, clock.value)
      voyage.view(chase, p.yaw, pitch, dt)
      view = chase
      previousMode = 'merry'
    } else if (mode === 'street' || mode === 'room' || mode === 'boat' || mode === 'lift') {
      const vehicle = boat ? 'boat' : lift ? 'lift' : null
      const base = room?.plan ?? mode
      const floor = room
        ? 0
        : boat
          ? launch.position.y + 0.34
          : lift
            ? camera.position.y - 1.76
            : camera.position.y - 1.69
      const yaw = lift ? camera.rotation.y : p.yaw
      const seatOffset = boat ? -0.09 : 0
      const seatX = camera.position.x + Math.sin(launch.rotation.y) * seatOffset
      const seatZ = camera.position.z + Math.cos(launch.rotation.y) * seatOffset
      body.flying = flying
      locomotion(
        body,
        seatX,
        floor,
        seatZ,
        yaw,
        dt,
        jump,
        vehicle,
        previousMode !== base,
      )
      body.sitting = boat ? 1 : 0
      body.reins = boat ? 1 : 0
      body.pace = boat?.pace ?? 0
      body.bank = boat?.bank ?? 0
      if (facing !== null) body.yaw = facing
      const upper = stop && !room && !vehicle && (floor>10 || /^(justice|tribunal|B1|tower-deck)/.test(walking.state.id)) && !flying
      const obstacle = follow(chase, boom, body, yaw, lift ? 0.04 : pitch, dt, room, vehicle, upper ? () => true : threshold.passage)
      if (stop && !room && !vehicle) trimBoom(court.strata, chase, body, court.obstacle)
      avatar(current, body, clock.value)
      view = chase
      previousMode = base
      if (fighting) {
        strikes.pose(dt, avatar.subjects[0], avatar.bones, chase)
        strikes.lens(chase, obstacle)
      }
    } else {
      previousMode = mode
      avatar(current, strokePose, clock.value, swim)
    }
    // A swimmer floats at the surface. Measure from the feet, as on land.
    swing(
      view,
      climbing ??
        (strokePose
          ? { ...strokePose, y: strokePose.y - 1.27 }
          : boat?.merry
            ? voyage.traveler
            : body),
      dt,
    )
    // Look out of the traveler's own eyes wherever they stand, sit or swim.
    if (rider ? !rider.external : !overview && !lift && !(boat?.merry && voyage.helming)) {
      const eyes = rider
        ? { ...passengerEye(ridingPose), yaw: rider.gaze, pitch: rider.tilt }
        : swim
          ? { x: p.x, y: 0.42+(swim.surface??0), z: p.z, yaw: p.yaw, pitch }
          : { ...seat.copy(camera.position), yaw: p.yaw, pitch }
      sight.apply(
        view,
        eyes,
        avatar.subjects[0],
        dt,
        !!climbing || swim?.entry > 0 || !!strikes.casting || !!chat.active,
      )
    }
    canvas.dataset.view = boat?.merry ? (voyage.helming ? 'helm' : 'deck') : mode
    canvas.dataset.ship = voyage.report
    canvas.dataset.thirdPerson = String(
      view === chase || !!strokePose || (!!rider && !rider.external),
    )
    canvas.dataset.train = rider ? (rider.external ? 'exterior' : trip.stage) : ''
    canvas.dataset.seated = String(ridingPose?.sitting === 1)
    canvas.dataset.aisle = rider ? rider.u.toFixed(2) : ''
    folk.begin(dt, p)
    const speaker = crew.update(townTime, dt, { x: p.x, y: body.y ?? streetHeight(p.x, p.z), z: p.z },
      !!room || overview || ride !== null || !!stop)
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
    const person = stop && !room && (body.y>9 || body.y<2) ? null : room
      ? keeper
      : lift || boat || swim || jump || climbing
        ? null
        : stop
          ? guard
          : speaker ?? pedestrian
    chat.update(menu.hidden ? person : null, townTime)
    if (room) current.userData.illuminate(day, clock.value)
    if (chat.active) {
      view = camera
      avatar(current, null, clock.value)
      const target = chat.active
      const angle = room
        ? target.facing
        : Math.atan2(camera.position.x - target.x, camera.position.z - target.z)
      const distance = target.height>3 ? 5.6 : room
        ? 1.14
        : target.spacing ?? Math.min(
            1.19,
            Math.max(1.09, Math.hypot(camera.position.x - target.x, camera.position.z - target.z)),
          )
      target.focus = Math.min(1, (target.focus ?? 0) + dt * 4)
      const mix = T.MathUtils.smoothstep(target.focus, 0, 1)
      const eyeY = target.y + (target.eye ?? 1.696 * target.height)
      camera.position.x += (target.x + distance * Math.sin(angle) - camera.position.x) * mix
      camera.position.y += (eyeY - camera.position.y) * mix
      camera.position.z += (target.z + distance * Math.cos(angle) - camera.position.z) * mix
      const drop = (camera.aspect < 0.9 ? 0.301 : 0.206) * (target.eye ? Math.min(1, target.height) : 1)
      camera.lookAt(target.x, eyeY - drop, target.z)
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
      mode === 'swimming'
        ? { x: swimmer.x, y: 0, z: swimmer.y }
        : (climbing ?? (mode === 'street' || mode === 'room' ? body : null)),
      mode === 'swimming' ? (swim.entry > 0 ? 'stone' : 'water') : room ? 'wood' : 'stone',
      jump > 0 || !!climbing || swim?.entry > 0,
      {
        beat: body.stride / Math.PI,
        paddle: swim ? swim.cycle / Math.PI : undefined,
        indoors: !!room,
      },
    )
    frames.screen.submit(
      current,
      view,
      () => {
        particles.draw()
        // These bodies are drawn between two ticks. Their wakes go with them.
        if (boat?.merry) {
          shipWake.x = merry.ship.position.x
          shipWake.y = merry.ship.position.z
        }
        railWake.x = train.group.position.x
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
      // Everything that carries the traveler moves on the same smooth clock as
      // the camera. Left out, it shakes against the view at speed.
      merry.ship,
      launch,
      train.group,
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
  const clearStage = await stageParty(scene)
  frames.prime()
  clearStage()
  frames.start()
  document.getElementById('launch').remove()
}
