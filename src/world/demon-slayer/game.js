import { conversations } from './character/chat.js'
import { climbing } from './character/climbing.js'
import { stairwell } from './maps/stairs.js'
import { furnish, nearDoor, doors } from './maps/interiors.js'
import { courtyard } from './maps/courtyard.js'
import * as T from 'three'
import { travelerAvatar } from '../../shared/traveler.js'
import { buildArchitecture } from './maps/architecture.js'
import { buildForest } from './maps/forest.js'
import { buildStreet } from './maps/street.js'
import { buildArtisans } from './character/artisans.js'
import { landscape } from './maps/landscape.js'
import { weather } from './maps/weather.js'
import { buildings, clear, ground, blocked, overlaps, stops, floor, clamp } from './maps/route.js'
import './valley.css'

export function explore() {
  document.title = 'Anime World · Swordsmith Village'
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.06, 450)
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  const canvas = renderer.domElement
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7))
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', resize)
  const forest = buildForest(scene, ground, clear, camera)
  const architecture = buildArchitecture(scene, buildings)
  const artisans = buildArtisans(scene)
  const effects = [landscape(scene), buildStreet(scene), weather(scene, camera), forest]
  courtyard(scene)
  const actor = travelerAvatar()
  const ui = document.createElement('section')
  ui.id = 'valley'
  ui.innerHTML = `<header><small>REALM 03  /  DEMON SLAYER</small><strong></strong></header>
 <div id="actions"><button id="talk" hidden></button><button id="upstairs" hidden></button><button id="downstairs" hidden></button><button id="threshold" hidden></button></div>
 <article id="speech" hidden aria-live="polite"><b></b><p></p><div></div></article><div id="screen"></div><nav><button id="storm">Rain</button><button id="route" aria-expanded="false">Travel ⌄</button><button id="light">Dusk</button><a href="./">Exit</a></nav>
 <aside hidden>${stops.map(([id, label]) => '<button data-stop="' + id + '">' + label + '</button>').join('')}</aside>
 <footer>WASD  Move   Shift  Run   Space  Jump   Drag  Look   M  Travel</footer>
 <div id="valley-pad"><button data-key="KeyW">↑</button><button data-key="KeyA">←</button><button data-key="KeyS">↓</button><button data-key="KeyD">→</button><button data-key="Space">Jump</button></div>`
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
    screen = ui.querySelector('#screen'),
    rain = ui.querySelector('#storm')
  let room = null,
    crossing = null,
    shower = 0
  const keys = new Set(),
    body = {}
  const chat = conversations(ui, keys)
  const up = ui.querySelector('#upstairs'),
    down = ui.querySelector('#downstairs')
  let flight = null
  function ascend(direction) {
    if (!room || crossing || flight || lift || !panel.hidden) return
    const level = room.level + direction
    if (level < 0 || level >= room.door.building.floors) return
    keys.clear()
    flight = { ...stairwell(), direction, level, age: 0 }
  }
  up.onclick = () => ascend(1)
  down.onclick = () => ascend(-1)
  function stairFrame(dt) {
    const { direction, level } = flight
    flight.age += dt
    const step = Math.min(16, flight.age * 6.4)
    const at = direction === 1 ? step : 16 - step
    const px = (at - 8) * 0.27,
      py = at * 0.2
    const view = flight.scene
    actor(
      view,
      {
        ...body,
        x: px,
        y: py,
        z: 0,
        yaw: (direction * Math.PI) / 2,
        stride: step * Math.PI,
        reset: step < 0.36,
        terrainPose: climbing,
        tread: step,
        direction,
        gait: 1,
        run: 0,
        air: 0,
        altitude: 0,
      },
      t,
    )
    camera.position.set(px - direction * 1.22, py + 1.47, 3.41)
    camera.lookAt(px, py + 1.01, 0)
    renderer.render(view, camera)
    if (step >= 16) {
      const door = room.door
      release()
      room = furnish(door, level)
      x = 0
      z = room.spawn
      yaw = 0
      tilt = 0.17
      Object.assign(body, { reset: true, yaw: Math.PI, gait: 0, grade: 0 })
      keys.clear()
    }
  }
  const url = new URL(location.href)
  let dark = url.searchParams.get('time') === 'night'
  night = +dark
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
    actor(scene, body, 0)
    flight?.dispose()
    flight = null
    room.dispose()
    room = null
  }
  function interact() {
    if (crossing || flight || chat.id || !panel.hidden || lift > 0) return
    const dest = room ? room.door : nearDoor(x, z)
    if (!dest) return
    keys.clear()
    crossing = { ...dest, startX: x, startZ: z, progress: 0, leaving: !!room, open: 0 }
    if (!room) {
      yaw = dest.building.yaw
      tilt = 0.13
    }
  }
  threshold.onclick = interact
  function changeSpace(d) {
    if (d.leaving) {
      release()
      x = d.x
      z = d.z
      yaw = d.building.yaw + Math.PI
    } else {
      room = furnish(d)
      x = 0
      z = room.spawn
      yaw = 0
    }
    tilt = 0.17
    Object.assign(body, { reset: true, yaw: yaw + Math.PI, gait: 0 })
  }
  function menu(open) {
    chat.close()
    panel.hidden = !open
    route.setAttribute('aria-expanded', String(open))
    keys.clear()
  }
  route.onclick = () => menu(panel.hidden)
  function travel(id) {
    release()
    crossing = null
    screen.style.opacity = 0
    const [key, , a, b, angle] = stops.find((s) => s[0] === id) ?? stops[0]
    x = a
    z = b
    yaw = angle
    tilt =
      key === 'crown' || key === 'overlook'
        ? 0.49
        : key === 'pass'
          ? 0.54
          : key === 'summit'
            ? 0.05
            : 0.16
    velocity = lift = 0
    Object.assign(body, { yaw: yaw + Math.PI, stride: 0, reset: true, gait: 0 })
    url.searchParams.set('stop', key)
    history.replaceState(null, '', url)
    menu(false)
  }
  for (const button of panel.children) button.onclick = () => travel(button.dataset.stop)
  travel(url.searchParams.get('stop'))
  function clock() {
    light.textContent = dark ? 'Daylight' : 'Dusk'
    url.searchParams.set('time', dark ? 'night' : 'day')
    history.replaceState(null, '', url)
  }
  clock()
  light.onclick = () => {
    dark = !dark
    clock()
  }
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return
    if (chat.key(e) || flight) return
    if (e.code === 'KeyR' && !e.repeat) ascend(1)
    if (e.code === 'KeyG' && !e.repeat) ascend(-1)
    if (e.code === 'KeyE' && !e.repeat) interact()
    if (crossing) return
    if (e.code === 'KeyM' && !e.repeat) menu(panel.hidden)
    if (e.code === 'Escape') menu(false)
    if (e.code === 'Space') {
      if (e.repeat) return
      e.preventDefault()
    }
    if (panel.hidden) keys.add(e.code)
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())
  for (const button of ui.querySelectorAll('[data-key]')) {
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId)
      keys.add(button.dataset.key)
    }
    button.onlostpointercapture = () => keys.delete(button.dataset.key)
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    menu(false)
  }
  canvas.onpointermove = (e) => {
    if (crossing) return
    if (!canvas.hasPointerCapture(e.pointerId)) return
    yaw -= e.movementX * 0.004
    tilt = clamp(tilt + e.movementY * 0.004, -0.12, 1.05)
  }
  canvas.onwheel = (e) => (distance = clamp(distance + 0.004 * e.deltaY, 2.8, 8))
  let last = performance.now(),
    t = 0
  const target = new T.Vector3()
  function frame(now) {
    const dt = clamp((now - last) * 0.001, 0, 0.05)
    last = now
    t += dt
    night += (+dark - night) * (1 - Math.exp(-dt * 1.55))
    if (document.querySelector('dialog[open]')) keys.clear()
    shower += (+wet - shower) * (1 - Math.exp(-dt * 1.25))
    if (flight) {
      ui.querySelector('#actions').hidden = true
      stairFrame(dt)
      return
    }
    ui.querySelector('#actions').hidden = !!chat.id
    if (crossing || chat.id) keys.clear()
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight')
    const forward = keys.has('KeyW') - keys.has('KeyS'),
      right = keys.has('KeyD') - keys.has('KeyA')
    const step = ((run ? 9 : 4.35) * dt) / Math.max(1, Math.hypot(forward, right))
    const sx = Math.sin(yaw),
      cz = Math.cos(yaw)
    const dx = (right * cz - forward * sx) * step,
      dz = (-forward * cz - right * sx) * step
    if (crossing) {
      const prev = crossing.progress
      const q = (crossing.progress = Math.min(1, prev + dt / (crossing.leaving ? 0.68 : 1.14)))
      crossing.open = clamp((crossing.leaving ? 1 - q : q) * 3, 0, 1)
      screen.style.opacity = String(clamp(1 - Math.abs(q - 0.69) * 6, 0, 1))
      if (prev < 0.69 && q >= 0.69) changeSpace(crossing)
      if (q >= 1) crossing = null
    }
    const a = x,
      b = z
    let deck = 0
    if (crossing && !room && !crossing.leaving) {
      const f = clamp((crossing.progress - 0.09) / 0.6, 0, 1)
      x = T.MathUtils.lerp(crossing.startX, crossing.x - crossing.dx * 1.98, f)
      z = T.MathUtils.lerp(crossing.startZ, crossing.z - crossing.dz * 1.98, f)
      deck = 0.35 * T.MathUtils.smoothstep(f, 0.23, 0.67)
    } else if (!crossing) {
      const collides = room ? room.blocked : (a, b) => blocked(a, b, forest.trunks)
      // Bound surface speed, including steep uphill and downhill sections.
      const horizontal = Math.hypot(dx, dz)
      const rise = room || !horizontal ? 0 : floor(x + dx, z + dz) - floor(x, z)
      const scale = rise ? horizontal / Math.hypot(horizontal, rise) : 1
      if (dx && !collides(x + dx * scale, z)) x += dx * scale
      if (dz && !collides(x, z + dz * scale)) z += dz * scale
    }
    if (keys.delete('Space') && !crossing && lift === 0) velocity = room ? 5 : 7.2
    velocity -= 18 * dt
    lift = Math.max(0, lift + velocity * dt)
    if (!lift) velocity = 0
    const y = (room ? 0 : floor(x, z)) + lift + deck,
      len = Math.hypot(x - a, z - b)
    if (len > 0.00001) body.yaw = Math.atan2(x - a, z - b)
    const climb = room || crossing || !len ? 0 : floor(x, z) - floor(a, b)
    const grade = len > 0.00001 && !lift ? clamp(climb / len, -2, 2) : 0
    body.grade = ((body.grade ?? 0) - grade) * Math.exp(-dt * 12) + grade
    body.terrainPose = climbing
    body.tread = null
    body.stride += Math.hypot(len, climb) * (run ? 2.2 : 3.6)
    body.gait += ((len > 0.00001 ? 1 : 0) - body.gait) * (1 - Math.exp(-dt * 19))
    actor(
      room?.scene ?? scene,
      Object.assign(body, {
        x,
        y,
        z,
        air: Math.min(lift * 4, 1),
        altitude: lift,
        run: run ? body.gait : 0,
      }),
      t,
    )
    body.reset = false
    target.set(x, y + 1.32, z)
    let boom = distance * Math.cos(tilt)
    let incline = Math.tan(tilt)
    for (let s = 0.4; !room && s < boom; s += 0.22) {
      const u = x + sx * s,
        v = z + cz * s
      if (
        overlaps(u, v, 0.19) ||
        forest.trunks.some((p) => (p.x - u) ** 2 + (p.z - v) ** 2 < (p.r + 0.23) ** 2)
      ) {
        boom = s
        break
      }
      // Lift the camera over the hillside instead of pushing it into the traveler.
      incline = Math.max(incline, (ground(u, v) + 0.54 - target.y) / s)
      boom = Math.min(boom, Math.max(1.65, distance / Math.hypot(1, incline)))
    }
    camera.position.set(
      x + sx * boom,
      target.y + Math.max(boom * incline, boom < 1.5 ? 1.45 : 0),
      z + cz * boom,
    )
    if (room) {
      const radius = Math.min(3.47, distance * 0.79)
      camera.position.set(
        x + sx * radius,
        clamp(target.y + radius * Math.tan(tilt), 1.2, 3.06),
        z + cz * radius,
      )
    }
    camera.lookAt(target)
    camera.updateMatrixWorld()
    if (room) room.update(camera, t, night)
    else {
      architecture(t, night, crossing)
      artisans(t, night, body, chat.id)
      for (const effect of effects) effect(t, night, body, shower)
    }
    chat.update(!room && !crossing && !lift && panel.hidden ? artisans.nearest(x, z) : null)
    up.hidden =
      !room || room.level + 1 >= room.door.building.floors || !!crossing || !panel.hidden || !!lift
    down.hidden = !room || room.level === 0 || !!crossing || !panel.hidden || !!lift
    if (!up.hidden) up.textContent = 'R · Up to ' + (room.level + 2) + 'F'
    if (!down.hidden) down.textContent = 'G · Down to ' + room.level + 'F'
    const nearby = room ? room.door : nearDoor(x, z)
    threshold.hidden = !!crossing || !nearby || !panel.hidden || lift > 0
    const prompt = room ? 'E  ·  Return outside' : 'E  ·  Enter ' + nearby?.name
    if (!threshold.hidden && threshold.textContent !== prompt) threshold.textContent = prompt
    const name = room
      ? room.name + ' · ' + (room.level + 1) + 'F'
      : Math.abs(x) < 18 && z >= -19 && z < 52
        ? 'Swordsmith Village'
        : stops.reduce((p, q) =>
            Math.hypot(x - q[2], z - q[3]) < Math.hypot(x - p[2], z - p[3]) ? q : p,
          )[1]
    if (title.textContent !== name) title.textContent = name
    renderer.render(room?.scene ?? scene, camera)
  }
  frame(last)
  document.getElementById('launch').remove()
  renderer.setAnimationLoop(frame)
  if (import.meta.env.DEV) {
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
    window.valleyStats = () => ({
      x,
      y: body.y,
      level: room?.level,
      stairs: !!flight,
      conversation: chat.id,
      grade: body.grade,
      pending: forest.pending(),
      room: room?.door.index ?? null,
      crossing: !!crossing,
      z,
      draws: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
    })
  }
}
