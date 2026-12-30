import { environmentClock } from '../../render/lighting-cycle.js'
import { flightGesture } from '../../shared/flight-gesture.js'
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
import { dress, keyButton, plain, sprinting, stick, touchControls } from '../../entry/touch.js'
import { combat } from '../../shared/combat/controller.js'
import { bystanders } from '../../shared/combat/bystanders.js'
import { emerge } from '../../shared/emerge.js'
import { folio } from '../../shared/folio.js'
import { arriving, realmGate, travelerSlot } from '../../shared/realm-gate.js'
import { activatesControl, listenRealm, onRealmExit, ownRenderer } from '../../shared/realm-life.js'
import { eyeView, firstPerson } from '../../shared/view.js'
import { company } from '../demon-slayer/character/swordsman.js'
import { ink } from '../demon-slayer/maps/ink.js'
import { broom } from './character/broom.js'
import { damp } from './character/ease.js'
import { grimoire } from './character/grimoire.js'
import { talks } from './character/talk.js'
import { townsfolk } from './character/townsfolk.js'
import { residents } from './character/residents.js'
import { locals } from '../../shared/locals.js'
import { chart, drawKingdom, half } from './maps/atlas.js'
import { doors } from './maps/doors.js'
import { houses } from './maps/houses.js'
import { interiors, release as clearRooms } from './maps/interiors.js'
import { horizon, land, water } from './maps/land.js'
import { landmarks } from './maps/landmarks.js'
import { lamplight } from './maps/lamplight.js'
import { forest, meadowland, plantings } from './maps/nature.js'
import {
  blocked,
  clamp,
  edge,
  footing,
  gate as arch,
  grade,
  ground,
  nearest,
  roof,
  smooth,
  stops,
  wall,
  way,
  within,
} from './maps/plan.js'
import * as nodes from './maps/surface-nodes.js'
import { weather } from './maps/weather.js'
import '../demon-slayer/valley.css'
import './kingdom.css'

const { sin, cos, hypot, atan2, PI, max, min, abs } = Math
const ceiling = 210
export const portal = {
  id: 'clover',
  x: arch.x,
  y: ground(arch.x, arch.z),
  z: arch.z,
  yaw: arch.yaw,
}
export const landing = emerge(portal)
// The camera stands behind, so it looks the way the stop faces.
const places = stops.map(({ id, name, x, z, yaw }) => [id, name, x, z, yaw + PI])
const depth = (x, z) => (z > 280 ? max(0, -ground(x, z)) : 0)
const afloat = (x, z) => smooth(depth(x, z), 0.85, 1.4)

export async function explore() {
  document.title = 'Anime World · Clover Kingdom'
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.08, 2600)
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
    camera.fov = explorationFov(q.fov, 'black-clover') + 9
    camera.updateProjectionMatrix()
    if (renderScale === q.renderScale) return
    renderScale = q.renderScale
    resize()
  })
  listenRealm('resize', resize)

  // The kingdom.
  const clock = { value: 0 },
    night = { value: 0 },
    here = { value: new T.Vector3() }
  const stone = nodes.masonry(night),
    leaves = nodes.foliage(clock),
    glow = nodes.spell(clock)
  onRealmExit(nodes.release)
  onRealmExit(clearRooms)
  const gate = realmGate(scene, portal)
  const layers = {
    land: land(scene, nodes.land()),
    houses: houses(scene, stone),
    rooms: interiors(scene, stone, glow),
    forest: forest(scene, leaves, nodes.foliage(clock, false), plantings()),
    meadow: meadowland(scene, nodes.meadow(clock, here), leaves),
  }
  water(scene, nodes.sea(clock, night))
  horizon(scene, nodes.ranges())
  const { lamps, halos } = landmarks(scene, stone, glow)
  const lamplit = lamplight(scene, lamps, halos)
  const entrances = doors(scene, stone)
  const sky = weather(scene, clock, night)
  const plainWood = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.8 })
  const folk = bystanders({ puff: (at) => impact(scene, at, 'earth') })
  const town = townsfolk(scene, folk, plainWood)
  onRealmExit(town.dispose)
  const mages = locals(scene, folk, residents, {
    floor: footing,
    open: (u, v) => !blocked(u, v, 0.4) && ground(u, v) > -0.2,
  })
  const person = (id) => mages.at(id) ?? town.at(id)

  const ui = document.createElement('section')
  ui.id = 'valley'
  ui.dataset.gate = 'clover'
  ui.innerHTML = `<header><small>REALM 04  /  BLACK CLOVER</small><strong></strong></header>
 <div id="notice" role="status"></div><div id="actions"><button id="talk" hidden></button><button id="receive" hidden></button></div>
 <article id="speech" hidden aria-live="polite"><b></b><p></p><div></div></article><nav><button id="ride">Broom</button><button id="route" aria-expanded="false">Map · M</button><button id="light">Dusk</button><a href="./">Exit</a></nav>
 <aside id="ridge-atlas" role="dialog" aria-modal="true" aria-label="Kingdom map" hidden></aside>
 <footer></footer>
 <button id="valley-jump" data-key="Space">Jump</button>`
  document.getElementById('hud').style.display = 'none'
  document.body.append(canvas, ui)
  const get = (s) => ui.querySelector(s)
  const title = get('strong'),
    panel = get('aside'),
    route = get('#route'),
    light = get('#light'),
    ride = get('#ride'),
    receive = get('#receive'),
    notice = get('#notice')
  let x,
    z,
    yaw,
    tilt,
    velocity = 0,
    lift = 0,
    distance = 5,
    dark = false,
    speaking = 0
  // On the broom the traveler has a height of their own.
  let sky3 = null
  const keys = new Set(),
    body = {}
  const chat = talks(
    ui,
    keys,
    person,
    (id) => mages.at(id) && (() => mages.show(id, { x, y: body.y, z })),
  )
  const focus = new T.Vector3()
  const busy = () => !!chat.id
  const url = new URL(location.href)
  dark = url.searchParams.get('time') === 'night'
  const daylight=environmentClock(11.75)
  night.value=daylight.step(0).twilight
  let hush
  function tell(text) {
    notice.textContent = text
    notice.classList.add('shown')
    clearTimeout(hush)
    hush = setTimeout(() => notice.classList.remove('shown'), 2400)
  }
  onRealmExit(() => clearTimeout(hush))

  const paint = ink(renderer, camera, 'clover')
  const traveler = new T.Group()
  scene.add(traveler)
  const squad = company(traveler),
    pose = squad.recruit(0x3b4a66, 0, travelerSlot()),
    flush = squad.seal()
  const stickBroom = broom(scene, plainWood)
  const book = grimoire(scene, stone, glow, travelerSlot())
  const strikes = combat(scene, {
    open: (u, v) => !blocked(u, v),
    floor: footing,
    aim: (range, heading) => folk.aim({ x, y: body.y, z }, heading, range),
    land(attack, point, slot) {
      folk.strike(point, attack.radius, slot, { x, y: body.y, z }, attack)
      impact(scene, point, way(point.x, point.z).d < 0 ? 'stone' : 'earth', attack.radius > 3)
    },
  })
  const sight = eyeView({ blocked: () => !panel.hidden || !!chat.id })
  light.after(sight.button)
  const showAtlas = folio(panel, {
    half,
    title: 'Clover Kingdom',
    number: '04',
    stops: places,
    draw: chart,
    size: 1580,
    fallback: ['hage', 'capital'],
    travel,
    close: () => menu(false),
  })
  const explore = explorer({
    name: 'Clover Kingdom',
    openMap: () => menu(true),
    paint: drawKingdom,
    controls: [
      [ride, 'broom', 'Ride the broom (B)'],
      [route, 'map', 'Map (M)'],
      [light, 'sun', 'Change time of day'],
      [sight.button, 'eye', 'Change view (V)'],
      [get('nav a'), 'exit', 'Exit to title'],
    ],
    pins: [...stops.map(({ x, z }) => ({ x, z })), { x: portal.x, z: portal.z, portal: true }],
  })
  let previous
  function menu(open) {
    if (open && busy()) return
    keys.clear()
    chat.update(null)
    const wasOpen = !panel.hidden
    panel.hidden = !open
    for (const child of ui.children) if (child !== panel) child.inert = open
    if (open) {
      gate.update({ x, y: body.y, z }, 0, false)
      showAtlas(x, z, yaw, previous)
    }
    // Let go of the keys at once, or the next one would press what the map hid.
    else if (wasOpen) document.activeElement?.blur()
    route.setAttribute('aria-expanded', String(open))
  }
  route.onclick = () => menu(panel.hidden)
  function place(a, b, angle) {
    x = a
    z = b
    yaw = angle
    velocity = lift = 0
    sky3 = null
    stickBroom.leave()
    Object.assign(body, {
      yaw: yaw + PI,
      stride: 0,
      reset: true,
      gait: 0,
      grade: 0,
      sprint: 0,
      swim: 0,
    })
    refresh(true)
  }
  const gaze = new T.Vector3()
  /** Bring detail to where the traveler is standing. */
  function refresh(all = false) {
    const at = { x, z }
    layers.land(at, all)
    layers.houses(at)
    layers.rooms(at, all)
    // Looking steeply down shows ground on every side.
    camera.getWorldDirection(gaze)
    const wide = Math.atan(Math.tan((camera.fov * PI) / 360) * camera.aspect)
    layers.forest(at, {
      yaw: atan2(-gaze.x, -gaze.z),
      half: all || Math.abs(gaze.y) > 0.6 ? PI : wide,
    })
    if (!sky3 || sky3.y - ground(x, z) < 24) layers.meadow(at, preferences.density ?? 1)
  }
  function travel(id, arrival = false) {
    if (busy()) return
    if (Number.isFinite(x)) previous = nearest(x, z).id
    gate.reset()
    speaking = 0
    if (arrival) place(landing.x, landing.z, landing.yaw)
    else {
      url.searchParams.delete('gate')
      const [key, , a, b, angle] = places.find((s) => s[0] === id) ?? places[0]
      place(a, b, angle)
      url.searchParams.set('stop', key)
    }
    tilt = 0.1
    history.replaceState(null, '', url)
    menu(false)
  }
  travel(url.searchParams.get('stop'), arriving(portal.id))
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
  const walkable = (u, v) =>
    !blocked(u, v) && !(ground(u, v) > 0 && grade(u, v) > 1.15 && way(u, v).d > 0) && v < 520
  const landable = (u, v) => walkable(u, v) && roof(u, v, 0.34) === null
  function mount() {
    if (busy() || !panel.hidden) return
    if (!sky3) {
      if (body.swim > 0.2) return tell('Find dry land to take off')
      if (lift === 0 && roof(x, z, 0.1) !== null) return tell('Step outside to ride the broom')
      sky3 = { y: body.y + 0.02, vx: 0, vy: 5.5, vz: 0, turn: 0, landing: false }
      velocity = lift = 0
      impact(scene, { x, y: ground(x, z), z }, 'earth')
    } else if (!landable(x, z)) tell('No room to land here')
    else sky3.landing = !sky3.landing
  }
  ride.onclick = () => {
    ride.blur()
    mount()
  }
  receive.onclick = () => {
    if (!book.offered(x, z)) return
    book.receive(body)
    tell('A grimoire has chosen you')
  }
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
    if (chat.key(e)) {
      if (e.code === 'Space' && !e.target.closest('#speech')) e.preventDefault()
      return
    }
    if (e.code === 'Space') e.preventDefault()
    if (!e.repeat) {
      if (e.code === 'KeyM') return menu(true)
      if (e.code === 'KeyB') return mount()
      if (e.code === 'KeyF' && !receive.hidden) return receive.click()
      if (e.code === 'Space') {
        // The second press remains down for several simulation frames. Only
        // a fresh press after the landing gesture can cancel the descent.
        if (flightTap.press(e.timeStamp)) mount()
        else if (sky3?.landing) sky3.landing = false
        else tap = true
      }
    }
    keys.add(e.code)
  })
  const flightTap = flightGesture()
  let tap = false
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm('blur', () => {
    keys.clear()
    flightTap.reset()
  })
  function look(dx, dy) {
    yaw -= (dx * 0.004 * preferences.sensitivity) / 100
    tilt = clamp(
      tilt + ((dy * 0.004 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
      firstPerson() ? -1.1 : sky3 ? -0.62 : -0.24,
      1.05,
    )
  }
  touchControls({ canvas, turn: (dx, dy) => !busy() && look(dx, dy), still: () => busy() })
  keyButton(dress(get('#valley-jump'), 'jump', 'jump'), ['Space'])
  canvas.onpointerdown = (e) => {
    if (busy()) return
    // A hidden mouse already belongs to the canvas, and capturing it throws.
    if (!document.pointerLockElement) canvas.setPointerCapture(e.pointerId)
    if (!panel.hidden) menu(false)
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
    if (!busy()) distance = clamp(distance + 0.004 * e.deltaY, 2.8, 9)
  }

  let t = 0,
    firstPaint = true,
    lastBoom,
    rise = 0
  const target = new T.Vector3(),
    arm = {}
  /** Fly where the view points. Space climbs and C sinks. */
  function fly(dt, forward, right) {
    const s = sky3
    const fast = keys.has('ShiftLeft') || keys.has('ShiftRight') || sprinting()
    const top = fast ? 34 : 17
    const slope = clamp(0.16 - tilt, -0.9, 0.8)
    const floor = max(ground(x, z), 0, s.y >= (roof(x, z, 0.7) ?? 1e9) ? roof(x, z, 0.7) : -1e9)
    let vx = (right * cos(yaw) - forward * sin(yaw)) * top,
      vz = (-forward * cos(yaw) - right * sin(yaw)) * top
    let vy = forward * top * slope + (keys.has('Space') ? 10 : 0) - (keys.has('KeyC') ? 11 : 0)
    if (s.landing) {
      vx *= 0.15
      vz *= 0.15
      vy = -max(2.6, min(15, (s.y - floor) * 1.5))
    }
    const old = atan2(s.vx, s.vz)
    s.vx = damp(s.vx, vx, 2.6, dt)
    s.vz = damp(s.vz, vz, 2.6, dt)
    s.vy = damp(s.vy, vy, 3.4, dt)
    if (!blocked(x + s.vx * dt, z, 0.72, s.y)) x += s.vx * dt
    else s.vx *= 0.2
    if (!blocked(x, z + s.vz * dt, 0.72, s.y)) z += s.vz * dt
    else s.vz *= 0.2
    const under = roof(x, z, 0.72)
    const bed = max(ground(x, z), 0, under !== null && s.y >= under ? under : -1e9)
    s.y = clamp(s.y + s.vy * dt, bed + (s.landing ? 0 : 0.35), ceiling)
    const pace = hypot(s.vx, s.vz)
    if (pace > 0.7) {
      const next = atan2(s.vx, s.vz)
      s.turn =
        clamp(atan2(sin(next - old), cos(next - old)) / max(dt, 0.004), -2.4, 2.4) *
        min(1, pace / 12)
      body.yaw = next
    } else s.turn = 0
    if (s.landing && s.y <= bed + 0.03) {
      if (landable(x, z)) {
        sky3 = null
        lift = velocity = 0
        impact(scene, { x, y: bed, z }, 'earth')
      } else {
        s.landing = false
        tell('No room to land here')
      }
    }
  }
  function frame(_now, dt) {
    sight.unveil()
    t += dt
    clock.value = t
    folk.begin(dt, { x, y: body.y, z })
    if (document.querySelector('dialog[open]') || chat.id) {
      keys.clear()
      flightTap.reset()
    }
    if (!firstPerson() && !sky3 && tilt < -0.24) tilt = min(-0.24, tilt + dt * 4)
    const lightPhase=daylight.step(dt)
    dark=lightPhase.night>.55
    lightLabel()
    rise=lightPhase.twilight
    const phaseName=lightPhase.name
    if (canvas.dataset.light!==phaseName)canvas.dataset.light=phaseName
    get('#actions').hidden = !!chat.id
    route.disabled = busy()
    const wet = sky3 ? 0 : afloat(x, z)
    const moving =
      ['KeyW', 'KeyA', 'KeyS', 'KeyD'].some((k) => keys.has(k)) || !!stick.x || !!stick.y
    const swing = strikes.move(dt, {
      on: panel.hidden && !chat.id && !sky3 && wet < 0.2,
      x,
      y: body.y,
      z,
      yaw,
      air: lift > 0,
      moving,
    })
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || sprinting()
    const forward = swing.held ? 0 : clamp(keys.has('KeyW') - keys.has('KeyS') + stick.y, -1, 1),
      right = swing.held ? 0 : clamp(keys.has('KeyD') - keys.has('KeyA') + stick.x, -1, 1)
    const sx = sin(yaw),
      cz = cos(yaw)
    const a = x,
      b = z
    let y
    if (sky3) {
      fly(dt, forward, right)
      y = sky3?.y ?? footing(x, z)
      body.sprint = body.gait = 0
      body.swim = 0
      body.grade = 0
    } else {
      body.sprint = damp(body.sprint, run && (forward || right) ? 1 : 0, 12, dt)
      const pace = T.MathUtils.lerp(4.35 + 4.65 * body.sprint, 2.15 + 1.13 * body.sprint, wet)
      const step = (pace * dt) / max(1, hypot(forward, right))
      const dx = (right * cz - forward * sx) * step + swing.x,
        dz = (-forward * cz - right * sx) * step + swing.z
      const flat = hypot(dx, dz)
      const from = footing(x, z)
      const up = flat && wet < 0.5 ? clamp(footing(x + dx, z + dz) - from, -0.4, 0.4) : 0
      const k = up ? flat / hypot(flat, up) : 1
      // A step that starts inside something may always leave it.
      const stuck = !walkable(x, z)
      // Stairs are climbed; the side of a platform is a wall you can jump.
      const fits = (u, v) => walkable(u, v) && (!mages.blocks(u, v) || mages.blocks(x, z)) && footing(u, v) - from - lift < 0.5
      if (dx && (stuck || fits(x + dx * k, z))) x += dx * k
      if (dz && (stuck || fits(x, z + dz * k))) z += dz * k
      const fall = from - footing(x, z)
      if (fall > 0.5) lift += fall
      if (tap && !swing.held && !lift) velocity = wet > 0.5 ? 4.4 : 7.2
      velocity -= 18 * dt
      lift = max(0, lift + velocity * dt)
      if (!lift) velocity = 0
      const swim = lift > 0.25 ? 0 : afloat(x, z)
      body.swim = damp(body.swim, swim, 12, dt)
      const len = hypot(x - a, z - b)
      const base = footing(x, z)
      y = T.MathUtils.lerp(base, -1.2 + 0.39 * body.gait + 0.05 * sin(t * 1.3), afloat(x, z)) + lift
      if (len > 0.00001 && !swing.held) body.yaw = atan2(x - a, z - b)
      const climb = len && !lift ? base - from : 0
      body.grade = damp(
        body.grade ?? 0,
        len > 0.00001 && !lift && wet < 0.2 ? clamp(climb / len, -2, 2) : 0,
        12,
        dt,
      )
      body.stride += hypot(len, climb) * (3.32 - 1.26 * body.sprint)
      body.gait = damp(body.gait, len > 0.00001 ? 1 : 0, 19, dt)
    }
    tap = false
    if (swing.held) body.yaw = swing.yaw
    const speaker = chat.id && person(chat.id)
    if (speaker) {
      body.yaw = atan2(speaker.x - x, speaker.z - z)
      focus.set(speaker.x, speaker.y, speaker.z)
    }
    speaking = clamp(speaking + dt * (speaker ? 2.6 : -3.5))
    const cut = body.reset
    pose(
      Object.assign(body, {
        x,
        y,
        z,
        air: sky3 ? 0 : min(lift * 4, 1),
        altitude: sky3 ? max(0, y - ground(x, z)) : lift,
        run: body.sprint * body.gait,
      }),
      t,
    )
    stickBroom.update(
      dt,
      !!sky3,
      body,
      sky3 ? min(1, hypot(sky3.vx, sky3.vz) / 30) : 0,
      sky3 ? sky3.turn / 2.4 : 0,
      sky3 ? clamp(sky3.vy / 20, -1, 1) : 0,
      pose.rig,
      t,
    )
    strikes.pose(dt, pose.rig.root, pose.rig, camera)
    flush()
    body.reset = false
    here.value.set(x, y, z)
    book.update(dt, t, body, false)
    refresh(false)

    // Camera: a boom that glides along walls and stays above the ground.
    const soar = stickBroom.riding
    const reach = distance * (1 + 0.45 * soar)
    target.set(x, y + 1.32 + 0.43 * body.swim + 0.1 * soar, z)
    let boom = reach * cos(tilt),
      incline = Math.tan(tilt)
    const obstacle = (u, v) => {
      const top = wall(u, v, 0.18)
      return top !== null && top > y + 0.7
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
    camera.position.set(x + sx * boom, target.y + shoulderLift(aim, incline, soar), z + cz * boom)
    if (speaking) {
      const k = smooth(speaking, 0, 1)
      const bearing = atan2(x - focus.x, z - focus.z)
      const turn = atan2(sin(bearing - yaw), cos(bearing - yaw))
      const angle = yaw + k * (turn + (turn > 0 ? -0.91 : 0.91))
      let r = T.MathUtils.lerp(
        hypot(camera.position.x - x, camera.position.z - z),
        max(2.45, 2.1 / camera.aspect),
        k,
      )
      for (let s = 0.4; s < r; s += 0.15)
        if (obstacle(x + sin(angle) * (s + 0.25), z + cos(angle) * (s + 0.25))) {
          r = s
          break
        }
      camera.position.set(
        x + r * sin(angle),
        T.MathUtils.lerp(camera.position.y, y + 1.62, k),
        z + r * cos(angle),
      )
      target.x += (focus.x - x) * k * 0.55
      target.z += (focus.z - z) * k * 0.55
      target.y += ((focus.y - y) * 0.5 - 0.1) * k
    }
    const room = within(x, z)?.room
    if (room && !sky3) camera.position.y = min(camera.position.y, room.y + room.h - 0.28)
    camera.lookAt(target)
    strikes.lens(camera, obstacle)
    if (!chat.id && !speaking)
      sight.apply(
        camera,
        { x, y: y + 1.56 - 0.9 * body.swim, z, yaw, pitch: -tilt },
        traveler,
        dt,
        !!strikes.casting,
        cut,
      )
    camera.updateMatrixWorld()
    layers.forest.show(camera)
    layers.meadow.show(camera)

    sky(rise, body)
    lamplit(dt, t, rise, body)
    town.update(t, dt, body, chat.id)
    mages.update(dt, body, chat.id, camera)
    entrances.update(dt, body, !!sky3)
    canvas.dataset.folk = folk.report({ x, y, z }, yaw)
    const calm = panel.hidden && !chat.id && !sky3 && !lift
    gate.update({ x, y, z }, dt, calm)
    chat.update(calm ? (mages.near ?? town.near) : null)
    const offered = calm && book.offered(x, z)
    if (receive.hidden === offered) {
      receive.hidden = !offered
      receive.textContent = plain('F · Receive a grimoire')
    }
    ride.setAttribute('aria-pressed', String(!!sky3))
    const near = nearest(x, z)
    const name =
      hypot(near.x - x, near.z - z) < 130 ? near.name : z > 380 ? 'Southern Sea' : 'Clover Kingdom'
    if (title.textContent !== name) title.textContent = name
    explore.update({
      x,
      z,
      yaw,
      facing: body.yaw - PI,
      visible: panel.hidden && !chat.id,
      radius: 90 + 90 * soar,
    })
    const hint = sky3
      ? 'WASD  Fly    Mouse  Steer    Space  Climb    C  Sink    Shift  Fast    B  Land'
      : wet > 0.2
        ? 'WASD  Swim    Shift  Fast stroke    Mouse  Look'
        : 'WASD  Move   Shift  Run   Space  Jump   B  Broom   V  View   M  Map   ~  Menu'
    const foot = get('footer')
    if (foot.textContent !== hint) foot.textContent = hint
    const road = way(x, z)
    particles.step(
      dt,
      sky3 ? null : { x, y: body.swim > 0.05 ? 0.03 : y, z },
      wet > 0.05
        ? 'water'
        : room
          ? room.plan.wood
            ? 'wood'
            : 'stone'
          : z > 342 && ground(x, z) < 3
            ? 'sand'
            : road.d < 0.3 || hypot(x, z) < 170
              ? 'stone'
              : 'grass',
      lift > 0,
      {
        beat: body.stride / PI - 0.5,
        paddle: body.swim > 0.6 ? t * 0.64 : undefined,
        indoors: !!room,
      },
    )
    frames.screen.submit(
      scene,
      camera,
      () => {
        particles.draw()
        paint(
          scene,
          rise,
          0,
          () => {
            renderer.render(scene, camera)
            if (firstPaint) {
              firstPaint = false
              void renderer.compileAsync(scene, camera)
            }
          },
          !sky3 && body.swim < 0.05 ? { object: traveler, anchor: body } : undefined,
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
  const clearStage = await stageParty(scene)
  frames.prime()
  clearStage()
  document.getElementById('launch').remove()
  frames.start()
  if (import.meta.env.DEV) {
    onRealmExit(() => {
      delete window.kingdomPose
      delete window.kingdomScene
      delete window.kingdomStats
      delete window.kingdomSpeaker
    })
    window.kingdomScene = scene
    window.kingdomPose = (a, b, angle, pitch = 0.1, up = 0) => {
      place(a, b, angle)
      tilt = pitch
      if (up) sky3 = { y: up, vx: 0, vy: 0, vz: 0, turn: 0, landing: false }
    }
    window.kingdomSpeaker = (id) => {
      const p = person(id)
      return p && [p.x, p.z]
    }
    window.kingdomStats = () => ({
      x,
      y: body.y,
      z,
      yaw,
      tilt,
      swim: body.swim,
      lift,
      flying: !!sky3,
      riding: stickBroom.riding,
      conversation: chat.id,
      near: mages.near ?? town.near,
      showing: mages.showing,
      grimoire: book.owned,
      reach: abs(edge),
      draws: renderer.info.render.drawCalls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
      ...town.count,
    })
  }
}
