import * as T from 'three/webgpu'
import { aimBoom, glideBoom, lensRadius, settleBoom, shoulderLift } from '../../render/boom.ts'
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
import { emerge } from '../../shared/emerge.js'
import { folio } from '../../shared/folio.js'
import { arriving, realmGate, travelerSlot } from '../../shared/realm-gate.js'
import { activatesControl, listenRealm, onRealmExit, ownRenderer } from '../../shared/realm-life.js'
import { eyeView, firstPerson } from '../../shared/view.js'
import { foley } from '../../shared/sound.ts'
import { damp } from '../black-clover/character/ease.js'
import * as shared from '../black-clover/maps/surface-nodes.js'
import { company } from './character/swordsman.js'
import { ink } from './maps/ink.js'
import { air } from './maps/infinity-castle/air.js'
import { chart, drawCastle, half } from './maps/infinity-castle/atlas.js'
import { house } from './maps/infinity-castle/house.js'
import {
  blocked,
  clamp,
  deckAt,
  endless,
  ferries,
  ferryAt,
  nearest,
  roomAt,
  portal,
  screened,
  solids,
  stops,
  stride,
  surface,
} from './maps/infinity-castle/plan.js'
import './valley.css'
import '../black-clover/kingdom.css'

const { sin, cos, hypot, atan2, PI, max, min, abs } = Math
export const landing = emerge(portal)
// The camera stands behind, so it looks the way the stop faces.
const places = stops.map(({ id, name, x, z, yaw }) => [id, name, x, z, yaw])

/**
 * Infinity Castle: one house of decks above an endless drop. Every height here
 * depends on where the feet already are, so a ramp can pass over a gallery.
 */
export async function explore() {
  document.title = 'Anime World · Infinity Castle'
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.08, 1000)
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
  let renderScale,
    configureWater = () => {}
  onPreferences((q) => {
    camera.fov = explorationFov(q.fov, 'black-clover') + 9
    camera.updateProjectionMatrix()
    configureWater(resolve(q))
    if (renderScale === q.renderScale) return
    renderScale = q.renderScale
    resize()
  })
  listenRealm('resize', resize)

  const clock = { value: 0 },
    night = { value: 0 }
  // The house has no daylight, so its windows are always lit.
  const stone = shared.masonry({ value: 1 }),
    leaves = shared.foliage(clock)
  onRealmExit(shared.release)
  const gate = realmGate(scene, portal)
  const rooms = house(scene, stone, leaves, clock)
  configureWater = rooms.configureWater
  configureWater(resolve(preferences))
  const light3 = air(scene, night, rooms.mirrored)
  // Carriers move first. Feet, camera and people then read the same positions.
  let carriers = ferries.map((f) => ({ ...ferryAt(f, 0), r: f.r }))
  const under = (u, v, y) => surface(u, v, y, carriers)

  const ui = document.createElement('section')
  ui.id = 'valley'
  ui.dataset.gate = 'castle'
  ui.innerHTML = `<header><small>REALM 03  /  INFINITY CASTLE</small><strong></strong></header>
 <div id="notice" role="status"></div><div id="actions"></div><nav><button id="route" aria-expanded="false">Map · M</button><button id="light">Dusk</button><a href="./">Exit</a></nav>
 <aside id="ridge-atlas" role="dialog" aria-modal="true" aria-label="Infinity Castle map" hidden></aside>
 <footer></footer>
 <button id="valley-jump" data-key="Space">Jump</button>`
  document.getElementById('hud').style.display = 'none'
  document.body.append(canvas, ui)
  const get = (s) => ui.querySelector(s)
  const title = get('strong'),
    panel = get('aside'),
    route = get('#route'),
    light = get('#light'),
    notice = get('#notice')
  let x,
    y = 0,
    z,
    yaw,
    tilt,
    velocity = 0,
    distance = 5,
    dark = false,
    aloft = false,
    // Which room carries the traveler, and the last deck that was solid.
    aboard = -1,
    caught = 0,
    laps = 0
  const safe = { x: 0, y: 0, z: 118 }
  const keys = new Set(),
    body = {}
  const url = new URL(location.href)
  dark = url.searchParams.get('time') === 'night'
  night.value = +dark
  let hush
  function tell(text) {
    notice.textContent = text
    notice.classList.add('shown')
    clearTimeout(hush)
    hush = setTimeout(() => notice.classList.remove('shown'), 2400)
  }
  onRealmExit(() => clearTimeout(hush))

  const paint = ink(renderer, camera)
  const traveler = new T.Group()
  scene.add(traveler)
  const squad = company(traveler),
    pose = squad.recruit(0x3b4a66, 0, travelerSlot()),
    flush = squad.seal()
  const strikes = combat(scene, {
    open: (u, v, h = y) => {
      const f = under(u, v, h)
      return f !== null && !blocked(u, v, f)
    },
    // Over the edge there is no ground. A strike stays at the height it had.
    floor: (u, v, h = y) => under(u, v, h) ?? h,
    // Nobody lives in the castle, so a strike only marks the boards.
    land(attack, point) {
      impact(scene, point, 'wood', attack.radius > 3)
    },
  })
  const sight = eyeView({ blocked: () => !panel.hidden })
  light.after(sight.button)
  const showAtlas = folio(panel, {
    half,
    title: 'Infinity Castle',
    number: '03',
    stops: places,
    draw: chart,
    size: 1280,
    fallback: ['gate', 'loom'],
    travel,
    close: () => menu(false),
  })
  const explore = explorer({
    name: 'Infinity Castle',
    openMap: () => menu(true),
    paint: drawCastle,
    controls: [
      [route, 'map', 'Map (M)'],
      [light, 'sun', 'Change time of day'],
      [sight.button, 'eye', 'Change view (V)'],
      [get('nav a'), 'exit', 'Exit to title'],
    ],
    pins: [...stops.map(({ x, z }) => ({ x, z })), { x: portal.x, z: portal.z, portal: true }],
  })
  let previous
  function menu(open) {
    keys.clear()
    const wasOpen = !panel.hidden
    panel.hidden = !open
    for (const child of ui.children) if (child !== panel) child.inert = open
    if (open) {
      gate.update({ x, y, z }, 0, false)
      showAtlas(x, z, yaw, previous)
    }
    // Let go of the keys at once, or the next one would press what the map hid.
    else if (wasOpen) document.activeElement?.blur()
    route.setAttribute('aria-expanded', String(open))
  }
  route.onclick = () => menu(panel.hidden)
  function place(a, b, angle, h = Infinity) {
    x = a
    z = b
    y = under(a, b, h) ?? 0
    yaw = angle
    velocity = 0
    aloft = false
    aboard = -1
    Object.assign(safe, { x, y, z })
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
    if (Number.isFinite(x)) previous = nearest(x, z).id
    gate.reset()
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
  function label() {
    light.textContent = dark ? 'Daylight' : 'Dusk'
    url.searchParams.set('time', dark ? 'night' : 'day')
    history.replaceState(null, '', url)
  }
  label()
  light.onclick = () => {
    dark = !dark
    label()
  }
  /** The biwa sounds, and whoever fell is standing on boards again. */
  function rescue() {
    place(safe.x, safe.z, yaw, safe.y)
    caught = 1
    foley('cloth', { gain: 1 })
    impact(scene, { x, y, z }, 'earth')
    tell('The biwa called you back')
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
    if (e.code === 'Space') e.preventDefault()
    if (!e.repeat) {
      if (e.code === 'KeyM') return menu(true)
      if (e.code === 'Space') tap = true
    }
    keys.add(e.code)
  })
  let tap = false
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm('blur', () => keys.clear())
  function look(dx, dy) {
    yaw -= (dx * 0.004 * preferences.sensitivity) / 100
    tilt = clamp(
      tilt + ((dy * 0.004 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
      firstPerson() ? -1.1 : -0.34,
      1.05,
    )
  }
  touchControls({ canvas, turn: look, still: () => false })
  keyButton(dress(get('#valley-jump'), 'jump', 'jump'), ['Space'])
  canvas.onpointerdown = (e) => {
    // A hidden mouse already belongs to the canvas, and capturing it throws.
    if (!document.pointerLockElement) canvas.setPointerCapture(e.pointerId)
    if (!panel.hidden) menu(false)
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
    lastBoom,
    rise = 0
  const target = new T.Vector3(),
    arm = {}
  function frame(_now, dt) {
    sight.unveil()
    t += dt
    clock.value = t
    if (document.querySelector('dialog[open]')) keys.clear()
    if (!firstPerson() && tilt < -0.34) tilt = min(-0.34, tilt + dt * 4)
    rise = damp(rise, +dark, 1.55, dt)
    caught = max(0, caught - dt * 1.6)

    // Sliding rooms. Whoever stands on one moves with it.
    const before = carriers
    carriers = ferries.map((f) => ({ ...ferryAt(f, t), r: f.r }))
    if (aboard >= 0 && dt) {
      x += carriers[aboard].x - before[aboard].x
      y += carriers[aboard].y - before[aboard].y
      z += carriers[aboard].z - before[aboard].z
    }
    const moving =
      ['KeyW', 'KeyA', 'KeyS', 'KeyD'].some((k) => keys.has(k)) || !!stick.x || !!stick.y
    const swing = strikes.move(dt, {
      on: panel.hidden,
      x,
      y,
      z,
      yaw,
      air: aloft,
      moving,
    })
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || sprinting()
    const forward = swing.held ? 0 : clamp(keys.has('KeyW') - keys.has('KeyS') + stick.y, -1, 1),
      right = swing.held ? 0 : clamp(keys.has('KeyD') - keys.has('KeyA') + stick.x, -1, 1)
    const sx = sin(yaw),
      cz = cos(yaw)
    const a = x,
      b = z
    body.sprint = damp(body.sprint, run && (forward || right) ? 1 : 0, 12, dt)
    const step = ((4.35 + 4.65 * body.sprint) * dt) / max(1, hypot(forward, right))
    const dx = (right * cz - forward * sx) * step + swing.x,
      dz = (-forward * cz - right * sx) * step + swing.z
    const from = under(x, z, y) ?? y
    const flat = hypot(dx, dz)
    const next = flat ? under(x + dx, z + dz, y) : null
    const up = next === null || aloft ? 0 : clamp(next - from, -0.4, 0.4)
    const k = up ? flat / hypot(flat, up) : 1
    // A step that starts inside something may always leave it, though never
    // off the edge of a deck.
    const stuck = blocked(x, z, y)
    const fits = (u, v) => {
      if (!stuck && blocked(u, v, y)) return false
      if (aloft) return true
      // Rails hold everybody who is on their feet, a body's width from the
      // edge. A jump clears them.
      const edge = 0.36
      const h = under(u + Math.sign(u - x) * edge, v + Math.sign(v - z) * edge, y)
      return h !== null && y - h <= stride && under(u, v, y) !== null
    }
    if (dx && fits(x + dx * k, z)) x += dx * k
    if (dz && fits(x, z + dz * k)) z += dz * k
    if (tap && !swing.held && !aloft) {
      velocity = 7.2
      aloft = true
    }
    const old = y
    if (aloft) {
      velocity = max(-32, velocity - 18 * dt)
      y += velocity * dt
      // Look from the old height, so a fast fall cannot pass through a deck.
      const floor = under(x, z, max(old, y) - (velocity > 0 ? 0 : stride) + 0.02)
      if (velocity <= 0 && floor !== null && y <= floor) {
        y = floor
        velocity = 0
        aloft = false
      }
    } else {
      const floor = under(x, z, y)
      if (floor === null || y - floor > stride) aloft = true
      else y = floor
    }
    aboard = aloft
      ? -1
      : carriers.findIndex((c) => hypot(x - c.x, z - c.z) <= c.r && abs(y - c.y) < 0.06)
    if (!aloft && aboard < 0 && deckAt(x, z)) Object.assign(safe, { x, y, z })
    // The gallery has no end: a few bays back looks exactly like here.
    const again = endless(x, z, y)
    if (again) {
      z += again
      safe.z += again
      light3.shift(again)
      laps++
    }
    if (y < safe.y - 26) rescue()
    const lift = aloft ? max(0.02, y - (under(x, z, y) ?? y - 4)) : 0
    const len = hypot(x - a, z - again - b)
    if (len > 0.00001 && !swing.held) body.yaw = atan2(x - a, z - again - b)
    const climb = len && !aloft ? clamp(y - old, -0.4, 0.4) : 0
    body.grade = damp(
      body.grade ?? 0,
      len > 0.00001 && !aloft ? clamp(climb / len, -2, 2) : 0,
      12,
      dt,
    )
    body.stride += hypot(len, climb) * (3.32 - 1.26 * body.sprint)
    body.gait = damp(body.gait, len > 0.00001 ? 1 : 0, 19, dt)
    tap = false
    if (swing.held) body.yaw = swing.yaw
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
    // Camera: a boom that glides along walls and stays above the deck.
    target.set(x, y + 1.32, z)
    let boom = distance * cos(tilt),
      incline = Math.tan(tilt)
    const obstacle = (u, v) => {
      if (screened(u, v, y)) return true
      for (const s of solids) {
        // The lens passes over low things, such as the biwa's dais, unless it
        // has dropped to look upward.
        if (y + (incline < -0.05 ? 0.7 : 1.6) > s.top || y + 2.2 < s.y) continue
        const p = abs(u - s.x),
          q = abs(v - s.z)
        if (s.r ? p * p + q * q < (s.r + 0.18) ** 2 : p < s.w + 0.18 && q < s.d + 0.18) return true
      }
      return false
    }
    boom = glideBoom(arm, x, z, sx, cz, boom, lensRadius(camera), obstacle, dt, firstPaint || cut)
    for (let s = 0.32; s <= boom + 0.1; s += 0.2) {
      const d = min(boom, s)
      // Only a deck that rises behind the traveler lifts the lens.
      const h = under(x + sx * d, z + cz * d, y + d * 0.5)
      if (h !== null) incline = max(incline, (h + 0.45 - target.y) / d)
      boom = min(boom, max(1.65, distance / hypot(1, incline)))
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
    sight.apply(
      camera,
      { x, y: y + 1.56, z, yaw, pitch: -tilt },
      traveler,
      dt,
      !!strikes.casting,
      cut,
    )
    camera.updateMatrixWorld()

    light3.light(dt, t, rise, body, camera)
    rooms.update(dt, t, body, carriers, camera.position)
    gate.update({ x, y, z }, dt, panel.hidden && !aloft && aboard < 0)
    const name = aboard >= 0 ? ferries[aboard].name : roomAt(x, z).name
    if (title.textContent !== name) title.textContent = name
    explore.update({
      x,
      z,
      yaw,
      facing: body.yaw - PI,
      visible: panel.hidden,
      radius: 62,
    })
    const hint =
      aboard >= 0
        ? 'Stay aboard. The room waits at each side'
        : 'WASD  Move   Shift  Run   Space  Jump   V  View   M  Map'
    const foot = get('footer')
    if (foot.textContent !== hint) foot.textContent = hint
    particles.step(
      dt,
      { x, y, z },
      deckAt(x, z)?.id === 'garden' && hypot(x - 80, z - 6) < 19.5 ? 'grass' : 'wood',
      aloft,
      { beat: body.stride / PI - 0.5 },
    )
    rooms.reflect(renderer, camera, t, traveler)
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
          { object: traveler, anchor: body },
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
      delete window.castlePose
      delete window.castleScene
      delete window.castleStats
      delete window.castleTime
    })
    window.castleScene = scene
    window.castlePose = (a, b, angle, pitch = 0.1, h) => {
      place(a, b, angle, h)
      tilt = pitch
    }
    window.castleTime = () => t
    window.castleStats = () => ({
      x,
      y,
      z,
      yaw,
      tilt,
      aloft,
      aboard,
      caught,
      laps,
      safe: { ...safe },
      carriers: carriers.map(({ x, y, z, docked }) => ({ x, y, z, docked })),
      draws: renderer.info.render.drawCalls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
    })
  }
}
