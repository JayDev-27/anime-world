import { reactions } from '../../../../render/reactions.ts'
import { timeline } from '../../../../render/timeline.ts'
import { finish as pipeline } from '../../../../render/finish.ts'
import { resolve, explorationFov } from '../../../../entry/options.js'
import { device } from '../../../../render/device.ts'
import {
  activatesControl,
  onRealmExit,
  listenRealm,
  ownRenderer,
} from '../../../../shared/realm-life.js'
import { onPreferences, preferences } from '../../../../entry/settings.js'
import { realmGate, depart, arriving, travelerSlot } from '../../../../shared/realm-gate.js'
import { sandGate, approachGate } from '../crossroads.js'
import { fringe } from './fringe.js'
import { structures } from './damage.js'
import { traversal } from './collision.js'
import { invasion } from './invasion.js'
import { arena } from './arena.js'
import { gusts } from './gusts.js'
import { approach } from './approach.js'
import { chase } from './chase.js'
import './sand.css'
import { landings } from './links.js'
import { detail, interact } from './streetDetail/index.js'
import { momentum, outposts } from './dunes.js'
import { plots, dome, relief } from './basin.js'
import { expedition } from './expedition.js'
import { suite, doorAt } from './interiors.js'
import { phases, defense } from './defense.js'
import { activity, jobs } from './activities.js'
import { advance } from './route.js'
import { dayLength, periods } from './routine.js'
import { atlas } from './atlas.js'
import { dispatch, duel } from './mission.js'
import { weather } from './weather.js'
import {
  flight,
  fly,
  views,
  inspections,
  streetViews as standardViews,
  surveyViews,
  frontageViews,
} from './drone.js'
import { residents, errand } from './life.js'
import * as T from 'three/webgpu'
import { eye } from '../route.js'
import { sites, houses, stops, destinations } from './route.js'
import { build } from './world.js'
export async function start() {
  const renderer = await device()
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(69, 1, 0.09, 3200)
  ownRenderer(renderer, scene)
  const particles = reactions(renderer, scene)
  const post = pipeline(renderer)
  const canvas = renderer.domElement
  document.querySelector('#launch').remove()
  document.querySelector('#hud').hidden = true
  const hud = document.createElement('div')
  hud.className = 'sand-hint'
  document.body.append(canvas, hud)
  function resize() {
    renderer.setPixelRatio(
      (Math.min(devicePixelRatio, 2, Math.sqrt(8294400 / (innerWidth * innerHeight))) *
        preferences.renderScale) /
        100,
    )
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  let renderScale
  onPreferences((q) => {
    camera.fov = explorationFov(q.fov, 'sand')
    camera.updateProjectionMatrix()
    if (renderScale === q.renderScale) return
    renderScale = q.renderScale
    resize()
  })
  listenRealm('resize', resize)
  scene.background = new T.Color(0x93c9e2)
  scene.fog = new T.FogExp2(0xf6d6ae, 0.006)
  const sun = new T.DirectionalLight(0xffebcd, 2.1)
  sun.position.set(48, 85, 35)
  scene.add(sun, new T.HemisphereLight(0xc1d4ff, 0xe8ae85, 1.7))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -100,
    right: 100,
    bottom: -100,
    top: 100,
    near: 0.1,
    far: 260,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.065
  sun.shadow.bias = -0.00022
  renderer.shadowMap.type = T.PCFShadowMap
  onPreferences((q) => post.configure(resolve(q)))
  const gate = realmGate(scene, sandGate)
  const grove = fringe(scene)
  const arrival = arriving('sand')
  let intro = arrival && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 2.45 : 0
  const damage = structures()
  const refine = build(scene, damage),
    defend = defense(scene)
  const street = detail(scene, new URLSearchParams(location.search).get('streets'), damage)
  const world = traversal(damage, street.layout)
  const { sample, blocked } = world
  const currentDoor = () => doorAt(x, z, y, damage.broken)
  const blow = gusts(scene)
  const stats = new URLSearchParams(location.search).has('stats')
  scene.add(sun.target)
  approach(scene)
  let shadowKey = ''
  function outside(t) {
    grove(camera, t * 0.001)
    street.update(camera, t / 1000, storm, sky.night, data.phase, time)
    sky.street(
      street.props.active,
      camera.position,
      yaw,
      !drone && (keys.has('KeyW') || keys.has('KeyS') || keys.has('KeyD') || keys.has('KeyA')),
    )
    refine(camera, storm, sky.night)
    const cx = Math.round(camera.position.x / 20) * 20,
      cz = Math.round(camera.position.z / 20) * 20
    const key = [cx, cz, Math.floor(camera.position.y / 24), data.phase, damage.revision].join()
    if (key !== shadowKey) {
      shadowKey = key
      sun.position.set(cx + 76, 85, cz + 50)
      sun.target.position.set(cx, 0, cz)
      renderer.shadowMap.needsUpdate = true
    }
    // Discard geometry only once exponential fog transmits less than 0.1%.
    const far = Math.min(3200, Math.max(92, Math.ceil(2.64 / scene.fog.density / 32) * 32))
    if (camera.far !== far) {
      camera.far = far
      camera.updateProjectionMatrix()
    }
    particles.step(0, drone || interior || journey ? null : hero.actor.position, 'sand', v !== 0)
    frames.screen.submit(
      scene,
      camera,
      () => {
        particles.draw()
        post.draw(scene, camera, undefined, 0, 0, { object: hero.actor })
        if (stats)
          canvas.dataset.street = JSON.stringify({
            npcs: tick.count,
            active: street.props.active.length,
            parts: street.props.count,
            draws: renderer.info.render.drawCalls,
            triangles: renderer.info.render.triangles,
          })
      },
      hero.actor,
      shade,
    )
  }
  const trail = outposts(scene)
  const rooftops = houses.concat(
    landings,
    plots.filter((a) => a.family === 18),
  )
  let surf = 0
  const traveler = arrival ? travelerSlot() : new URLSearchParams(location.search).get('traveler')
  const suffix = ['male', 'female'].includes(traveler) ? ':' + traveler : ''
  const tick = residents(scene, street.layout.objects, damage.broken),
    talk = errand(suffix)
  let near,
    roof,
    message = '',
    until = 0
  let storage
  try {
    storage = localStorage
  } catch {
    /* Session only. */
  }
  const mission = dispatch(storage, suffix),
    combat = duel(),
    sky = weather(scene, sun)
  onRealmExit(sky.dispose)
  const { data } = mission
  const work = jobs(mission)
  let districts = false,
    combatText = '',
    storm = 0
  const status = document.createElement('div')
  status.className = 'sand-status'
  document.body.append(status)
  const notify = (text) => {
    message = text
    until = performance.now() + 4200
  }
  const keys = new Set()
  let x = 0,
    z = 362,
    y = 0,
    v = 0,
    yaw = 0,
    pitch = 0.14,
    map = false
  let interior,
    journey,
    terrace = false
  function enter(a, level = 0) {
    interior?.dispose()
    interior = a ? suite(a, level, data.phase >= 2 && data.phase <= 5) : null
    yaw = pitch = until = 0
    keys.clear()
  }
  const streetViews = new URLSearchParams(location.search).has('radial')
    ? surveyViews
    : standardViews
  let streetIndex = -1
  let drone = null,
    saved,
    clean = false
  function toggleFlight(overlook = false) {
    if (drone) {
      drone = null
      ;({ yaw, pitch } = saved)
    } else {
      saved = { yaw, pitch }
      drone = overlook ? flight() : flight(x, y + eye + 8, z)
      if (overlook) {
        yaw = 0
        pitch = -0.74
      }
    }
    map = false
    keys.clear()
  }
  const query = new URLSearchParams(location.search)
  if (query.has('drone')) {
    toggleFlight(true)
    const stop = frontageViews[query.get('view')]
    if (Array.isArray(stop)) {
      const [dx, dy, dz, heading, tilt] = stop
      drone = flight(dx, dy, dz)
      yaw = heading
      pitch = tilt
      if (streetViews === surveyViews) streetIndex = surveyViews.indexOf(stop)
    }
  }
  function travel(index) {
    if (interior) enter()
    if (drone) toggleFlight()
    if (journey) {
      journey.dispose()
      journey = null
    }
    keys.clear()
    intro = 0
    raid.pause()
    const [, tz, tx = 0, angle = 0] = destinations[index] ?? sites[0]
    terrace = false
    z = tz
    x = tx
    y = sample(x, z)
    v = surf = 0
    yaw = angle
    pitch = index === 47 || index === 48 ? 0.36 : z === -21 ? 0.51 : index === 0 ? 0.14 : 0
    near = roof = null
    map = false
    until = 0
    combatText = ''
  }
  const showMap = atlas(
    travel,
    () => {
      map = false
    },
    () => {
      travel(0)
      faceGate()
    },
  )
  document.getElementById('village-view').onclick = () => {
    districts = !districts
  }
  const back = document.getElementById('forest-view')
  back.hidden = false
  back.textContent = 'Hidden Leaf ↗'
  back.onclick = () => {
    if (!arrival) return location.assign(suffix ? '?resume=' + traveler : '?view=market')
    map = false
    document.getElementById('atlas').close()
    depart('leaf')
  }
  const { hero, shade, follow } = chase(scene, camera, blocked, sample)
  const raid = invasion(
    scene,
    hero,
    world,
    damage,
    notify,
    camera,
    street.props.ceiling,
    preferences,
  )
  let first = false,
    sparring = false,
    ring
  function spar() {
    if (!ring) ring = arena(scene, camera, hero)
    sparring = !sparring
    ring.show(sparring)
    controls.hidden = sparring
    keys.clear()
    document.exitPointerLock()
    if (!sparring) {
      hero.actor.rotation.set(0, yaw + Math.PI, 0)
      hero.actor.position.set(x, y, z)
    }
  }
  const controls = document.createElement('nav')
  controls.className = 'sand-tools'
  controls.innerHTML =
    '<button><kbd>M</kbd> Atlas</button><button><kbd>I</kbd> First person</button>'
  document.body.append(controls)
  const toggleLens = () => {
    first = !first
    controls.lastChild.lastChild.textContent = first ? ' Third person' : ' First person'
  }
  const duelButton = document.createElement('button')
  duelButton.innerHTML = '<kbd>K</kbd> Duel'
  duelButton.onclick = spar
  controls.lastChild.before(duelButton)
  controls.firstChild.onclick = openMap
  function openMap() {
    intro = until = 0
    districts = false
    map = true
    keys.clear()
  }
  controls.lastChild.onclick = toggleLens
  function faceGate() {
    const start = approachGate(sandGate)
    x = start.x
    z = start.z
    y = sample(x, z)
    yaw = start.yaw
    pitch = 0.18
  }
  if (arrival) faceGate()
  else if (data.checkpoint) travel(data.checkpoint)
  else if (suffix && !data.stage)
    notify('Sai reports Akatsuki activity. Reach the sentry beyond the pass and ask about Gaara.')
  canvas.onclick = () => {
    intro = 0
    if (!sparring) canvas.requestPointerLock()
  }
  onRealmExit(() => {
    document.onmousemove = null
    window.onblur = window.onkeyup = window.onkeydown = null
  })
  document.onmousemove = (e) => {
    if (!sparring && document.pointerLockElement) {
      yaw -= (e.movementX * 0.002 * preferences.sensitivity) / 100
      pitch = T.MathUtils.clamp(
        pitch -
          ((e.movementY * 0.002 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
        -1.4,
        1.4,
      )
    }
  }
  onblur = () => keys.clear()
  onkeyup = (e) => keys.delete(e.code)
  onkeydown = (e) => {
    if (activatesControl(e)) return
    if (intro) {
      intro = 0
      if (['Space', 'Escape', 'Enter'].includes(e.code)) {
        e.preventDefault()
        return
      }
    }
    if (e.altKey || e.metaKey || e.ctrlKey || document.getElementById('preferences').open) return
    if (map) {
      if (e.target.id === 'find-site' || e.repeat) return
      if (e.code === 'KeyM') map = false
      if (e.code === 'KeyD') districts = !districts
      if ((districts ? stops : sites)[e.key - 1])
        travel(Number(e.key) - 1 + (districts ? sites.length : 0))
      return
    }
    if (!sparring && !e.repeat && e.code === 'KeyM') {
      openMap()
      return
    }
    if (!drone && !journey && !interior && !work.active && e.code === 'KeyK') {
      if (!e.repeat) spar()
      return
    }
    keys.add(e.code)
    if (sparring) {
      if (!e.repeat) ring.input(e.code)
      return
    }
    if (e.repeat) return
    if (!drone && !interior && !journey && /^Digit[1-4]$/.test(e.code)) {
      raid.cast(Number(e.key) - 1)
      return
    }
    if (!map && !journey && !interior && !drone && e.code === 'KeyI') toggleLens()
    if (e.code === 'KeyH') clean = !clean
    if (journey) {
      if (e.code === 'KeyQ') {
        journey.dispose()
        journey = null
        yaw = pitch = 0
        keys.clear()
      } else if (e.code === 'KeyE') journey.activate()
      else if (e.code === 'KeyK') {
        yaw = yaw ? 0 : 0.53
        pitch = yaw ? 0.46 : 0
      }
      return
    }
    if (!interior && !drone && !map && e.code === 'KeyY') {
      if (data.phase === 5 || data.stage === 6) {
        journey = expedition(mission)
        yaw = pitch = 0
        keys.clear()
      } else notify('Secure the raider map or select Rescue expedition with V')
      return
    }
    if (interior) {
      const { a, level, stairs, label } = interior
      if (e.code === 'KeyK') {
        yaw = yaw ? 0 : interior.view
        pitch = yaw ? -0.14 : 0
      }
      if (e.code === 'KeyQ') enter()
      else if (e.code === 'KeyR' && a.kind === 1 && level) {
        enter()
        terrace = true
        x = 0
        z = dome.z + 5
        y = 74
        v = 0
        yaw = Math.PI
        pitch = -0.35
      } else if (e.code === 'KeyE') {
        if (stairs) enter(a, 1 - level)
        else if (a.kind === 0) {
          combat.heal()
          notify(
            label === 'Critical care'
              ? 'Vital signs stable · Antidote tray ready'
              : mission.speak('Medic', talk),
          )
        } else if (a.kind === 1) notify(mission.speak('Captain', talk))
        else if (a.kind === 4) notify(mission.speak('Artisan', talk))
        else if (a.kind === 5) notify(mission.speak('Instructor', talk))
        else if (label === 'Home') {
          combat.heal()
          notify('Rested · Health restored')
        } else
          notify(
            label +
              ' · ' +
              ([
                '',
                '',
                'Courier birds return at dusk',
                'Desert aloe · Used to dress burns',
                '',
                '',
                'Reserve water for emergencies',
                'Court records',
                'The watch changes at sunrise',
                'Caravans depart from the south pass',
                'North is toward the observatory',
                'Performance at sunset',
              ][a.kind] || 'Local goods for the caravan'),
          )
      }
      return
    }
    if (!map && e.code === 'KeyV') {
      data.phase = (data.phase + 1) % phases.length
      mission.save()
      notify(phases[data.phase])
      return
    }
    if (!map && !drone && terrace && e.code === 'KeyQ') {
      travel(48)
      return
    }
    if (!map && !drone && !terrace && e.code === 'KeyE' && currentDoor()) {
      enter(currentDoor())
      return
    }
    if (e.code === 'KeyU' && !drone) {
      travel(47)
      return
    }
    if (e.code === 'KeyO' && !drone) {
      travel(48)
      return
    }
    if (e.code === 'KeyF') {
      toggleFlight()
      return
    }
    if (e.code === 'KeyL') {
      time = [180, 180, 270, 45][Math.floor(time / 90)]
    }
    if (e.code === 'KeyJ') time = (Math.floor(time / 90) * 90 + 135) % dayLength
    if (e.code === 'KeyT') notify(sky.change())
    if (e.code === 'KeyN')
      sky
        .sound()
        .then(notify)
        .catch(() => notify('Wind audio unavailable'))
    if (drone) {
      if (e.code === 'BracketRight' || e.code === 'BracketLeft') {
        streetIndex =
          (streetIndex + (e.code === 'BracketRight' ? 1 : -1) + streetViews.length) %
          streetViews.length
        const [dx, dy, dz, heading, tilt] = streetViews[streetIndex]
        drone = flight(dx, dy, dz)
        yaw = heading
        pitch = tilt
      }
      if (/^Digit/.test(e.code)) {
        const [dx, dy, dz, heading, tilt] = (e.shiftKey ? inspections : views)[
          Number(e.code.slice(-1))
        ]
        drone = flight(dx, dy, dz)
        yaw = heading
        pitch = tilt
      }
      if (e.code === 'Home') {
        drone = flight()
        yaw = 0
        pitch = -0.74
      }
      return
    }
    if (!map && e.code === 'KeyP') {
      const room = world.room(x, y, z)
      if (room?.role === 'Home') {
        combat.heal()
        notify('Rested · Health restored')
      } else {
        work.begin(room)
        until = 0
      }
    }
    if (!map && work.active && ['KeyX', 'KeyB', 'KeyZ'].includes(e.code)) {
      const result = work.update(world.room(x, y, z), 0, e.code.slice(-1))
      if (!work.active && result) notify(result)
      return
    }
    if (e.code === 'KeyE' && !near && !map) {
      const prop = street.closest(x, y, z)
      if (prop) {
        notify(interact(prop, mission, combat, talk))
        return
      }
    }
    if (e.code === 'KeyE' && near && !map) {
      if (near === 'Trader' && time >= 210) {
        notify('Market closed until morning.')
        return
      }
      if (near === 'Medic' || near === 'Innkeeper') combat.heal()
      message = mission.speak(near, talk)
      until = performance.now() + 5000
    }
    if (e.code === 'KeyR' && !map && !drone && Math.abs(x) < 5 && z > 366 && z < 397) {
      yaw = Math.cos(yaw) < 0 ? 0 : Math.PI
      pitch = 0.09
      hero.actor.rotation.y = yaw + Math.PI
      return
    }
    if (e.code === 'KeyR' && roof && !map) {
      x = roof.x
      z = roof.z
      y = roof.h
      v = 0
    }
    if (e.code === 'KeyG' && data.dates && combat.health < 5) {
      combat.heal()
      data.dates--
      mission.save()
      notify('Health restored')
    }
    if (e.code === 'KeyC') {
      data.checkpoint = destinations
        .map(([, tz, tx = 0], i) => ({ i, d: Math.hypot(tx - x, tz - z) }))
        .sort((a, b) => a.d - b.d)[0].i
      notify(
        mission.save()
          ? 'Checkpoint   ·   ' + destinations[data.checkpoint][0]
          : 'Session checkpoint only',
      )
    }
    if (e.code === 'Space' && !world.room(x, y, z) && y === sample(x, z, y)) v = 10
  }
  let time = 48
  let engaged = false
  const frames = timeline(
    renderer,
    simulate,
    () => !!document.querySelector('#preferences[open],#companion[open],#photo-studio[open]'),
  )
  function simulate(t, dt) {
    particles.advance(dt)
    time = (time + dt) % dayLength
    storm = sky.tick(dt, t, time)
    blow(dt, storm, camera)
    raid.collapse.update(dt, x, z)
    if (preferences.steady) intro = 0
    if (intro) {
      intro = Math.max(0, intro - dt)
      const blend = T.MathUtils.smoothstep(intro, 0, 2.45)
      gate.update({ x, y, z }, dt, false)
      follow(dt, x, y, z, yaw, pitch, 0, false)
      camera.position.x += 2.54 * blend
      camera.position.y += 2.76 * blend
      camera.position.z -= 1.03 * blend
      camera.lookAt(x, y + 1.09 + 0.42 * blend, z + 3 * blend)
      hud.hidden = false
      hud.textContent = 'Forest fringe   ·   Land of Wind     Space   Skip'
      controls.hidden = status.hidden = true
      raid.pause()
      outside(t)
      return
    }
    if (sparring || journey || interior || drone) gate.update({ x, y, z }, dt, false)
    if (sparring) {
      raid.pause()
      hud.hidden = status.hidden = true
      shade.visible = false
      tick(0, 362, t / 1000, 0, sky.night, time, storm, data.phase)
      ring.render(dt, keys)
      outside(t)
      return
    }
    const target = defend(data.phase, t / 1000, dt)
    // High-altitude depth precision must resolve the sandstone margins.
    const clipNear = drone?.y > 350 ? 38 : drone?.y > 100 ? 8 : 0.09
    if (camera.near !== clipNear) {
      camera.near = clipNear
      camera.updateProjectionMatrix()
    }
    if (drone || terrace) scene.fog.density = (drone?.y > 350 ? 0.00038 : 0.00079) + storm * 0.003
    status.hidden = clean || !!drone
    const room = world.room(x, y, z)
    const info =
      (room ? room.name + '   ·   ' : '') +
      periods[Math.floor(time / 90)] +
      '   ·   ' +
      phases[data.phase] +
      (data.phase === 5 || data.stage === 6 ? '   Y   Expedition' : '') +
      '   ·   ' +
      mission.goal() +
      '\n' +
      data.coins +
      ' coins    ' +
      data.dates +
      ' dates    ' +
      data.visited.length +
      '/8 service districts    C  Checkpoint    V  Defense'
    if (status.textContent !== info) status.textContent = info
    const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b))
    yaw += axis('ArrowLeft', 'ArrowRight') * dt * 2
    pitch = T.MathUtils.clamp(pitch + axis('ArrowUp', 'ArrowDown') * dt, -1.4, 1.4)
    const f = map ? 0 : axis('KeyW', 'KeyS'),
      s = map ? 0 : axis('KeyD', 'KeyA'),
      step =
        (dt *
          (keys.has('ShiftLeft')
            ? (Math.abs(x) > 65 || z < -80 || z > 64) &&
              !room &&
              !houses.some((a) => Math.hypot(a.x - x, a.z - z) < 15)
              ? 29
              : 10
            : 4.5)) /
        Math.max(1, Math.hypot(f, s))
    showMap(map, districts, x, z, yaw, data)
    controls.hidden = clean || map || !!drone || !!journey || !!interior
    duelButton.hidden = !!work.active
    hud.hidden = clean || map
    document.getElementById('preferences-toggle').hidden = clean
    if (map || journey || interior || drone) raid.pause()
    if (journey) {
      const speed = Math.min(0.64, step)
      hud.textContent = journey.move(
        camera,
        speed * (s * Math.cos(yaw) - f * Math.sin(yaw)),
        -speed * (f * Math.cos(yaw) + s * Math.sin(yaw)),
        t / 1000,
      )
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      const world = journey.scene
      frames.screen.submit(world, camera, () => post.draw(world, camera))
      return
    }
    if (interior) {
      const speed = Math.min(step, 0.43)
      interior.move(
        camera,
        speed * (s * Math.cos(yaw) - f * Math.sin(yaw)),
        -speed * (f * Math.cos(yaw) + s * Math.sin(yaw)),
      )
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      const world = interior.scene
      frames.screen.submit(world, camera, () => post.draw(world, camera))
      hud.textContent =
        t < until
          ? message
          : interior.a.name +
            ' · ' +
            interior.label +
            (interior.middle ? ' · Middle doors' : '') +
            '    E   ' +
            (interior.stairs ? 'Change floor' : 'Interact') +
            (interior.level && interior.a.kind === 1 ? '    R   Terrace' : '') +
            '    Q   Exit'
      return
    }
    if (drone) {
      follow(dt, x, y, z, yaw, pitch, v, true)
      fly(drone, yaw, f, s, axis('KeyE', 'KeyQ'), dt * (keys.has('ShiftLeft') ? 62 : 14))
      if (target && keys.has('KeyZ')) {
        const dx = drone.x - target.x,
          dz = drone.z - target.z
        yaw = Math.atan2(dx, dz)
        pitch = Math.atan2(target.y - drone.y, Math.hypot(dx, dz))
        if (keys.has('KeyX') && defend.intercept(t / 1000)) {
          data.phase = 3
          mission.save()
        }
      }
      camera.position.copy(drone)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      tick(
        drone.x,
        drone.z,
        t / 1000,
        data.stage,
        sky.night,
        time,
        data.phase === 2 || data.phase === 3 ? 1 : storm,
        data.phase,
      )
      outside(t)
      hud.textContent =
        'DRONE   ' +
        [drone.x, drone.y, drone.z].map((n) => n.toFixed(1)).join('  ') +
        (target
          ? ' m    Z   Track     Z + X   Intercept     V   Phase     F   Return'
          : ' m     WASD   Fly     Q / E   Down / Up     Home   Overview     H   HUD     F   Return')
      return
    }
    surf = momentum(surf, dt, x, z, yaw, f > 0 && keys.has('KeyZ') && !terrace)
    trail(x, y, z, surf)
    if (step && (s || f)) {
      const dx = (step + surf * dt) * (s * Math.cos(yaw) - f * Math.sin(yaw))
      const dz = -(step + surf * dt) * (f * Math.cos(yaw) + s * Math.sin(yaw))
      if (terrace) {
        if (Math.hypot(x + dx, z + dz - dome.z) < 6.5) {
          x += dx
          z += dz
        }
      } else ({ x, y, z } = advance(x, z, y, dx, dz, data.stage === 4, blocked, sample))
    }
    if (!terrace) v -= 20 * dt
    y += v * dt
    if (y <= sample(x, z, y)) {
      y = sample(x, z, y)
      v = 0
    }
    follow(dt, x, y, z, yaw, pitch, v, first || !!room)
    gate.update({ x, y, z }, dt, !map && !room && !terrace && !work.active && !v && !clean)
    if (
      !map &&
      raid.tick(dt, {
        x,
        y,
        z,
        yaw,
        guard: keys.has('KeyB'),
        open:
          !terrace &&
          !room &&
          !work.active &&
          y < relief(x, z) + 3 &&
          !(data.stage === 4 && Math.hypot(x - 35, z - 362) < 6),
        hide: clean,
      })
    ) {
      travel(data.checkpoint)
      notify('Fallen in battle · Checkpoint restored')
      return
    }
    near = tick(
      x,
      z,
      t / 1000,
      data.stage,
      sky.night,
      time,
      data.phase === 2 || data.phase === 3 ? 1 : storm,
      data.phase,
    )
    if (y > 1 || near === 'Raider') near = null
    if (Math.hypot(x + 55, z - 362) < 3) near = 'Supply cache'
    combatText = ''
    if (data.stage === 4 && Math.hypot(x - 35, z - 362) < 5 && !map) {
      if (!engaged) {
        yaw = Math.atan2(x - 35, z - 362)
        pitch = -0.09
        // Auto-facing changes the movement frame. Consume the old strafe
        // so it cannot carry the player out of combat before the next input.
        keys.clear()
        engaged = true
      }
      const facing =
        (x - 35) * Math.sin(yaw) + (z - 362) * Math.cos(yaw) > 0.6 * Math.hypot(x - 35, z - 362)
      combatText = combat.update(
        dt,
        keys.has('KeyB'),
        facing && keys.has('KeyX') && !keys.has('KeyB'),
      )
      if (!facing && combatText !== 'lost') combatText = 'Face the raider   ·   B   Guard'
      if (combatText === 'won') {
        notify(mission.speak('Raider', talk))
        combatText = ''
      }
      if (combatText === 'lost') {
        travel(data.checkpoint)
        notify('Defeated   ·   Returned to checkpoint')
      }
    } else engaged = false
    roof = rooftops.find(
      (a) =>
        !damage.broken.has(a.id) &&
        !a.dome &&
        y < a.h &&
        (!a.venue || Math.hypot(x - a.x, z - a.z) > a.r) &&
        Math.hypot(x - a.x, z - a.z) < a.r + 3,
    )
    const door = currentDoor()
    const prop = street.closest(x, y, z)
    const action =
      !near && !door && prop
        ? 'E   ' + prop.interaction
        : surf > 0
          ? 'Sand surfing · ' + Math.round(surf + 4.5) + ' m/s'
          : terrace
            ? 'Q   Descend    V   Defense phase'
            : door
              ? 'E   Enter ' + door.name
              : near === 'Supply cache'
                ? 'E   Inspect cache'
                : near === 'Trader' && time >= 210
                  ? 'Market closed · opens in the morning'
                  : near === 'Trader' || (near?.startsWith('Vendor ·') && near.endsWith('trading'))
                    ? 'E   Buy dates · 2 coins'
                    : near
                      ? 'E   Speak with ' + near
                      : ''
    const activityText = work.update(room, map ? 0 : dt)
    if (activityText && !work.active) notify(activityText)
    const activityHint =
      room?.role === 'Home' ? 'P   Rest' : activity(room) ? 'P   ' + activity(room)[0] : ''
    const trailHint =
      Math.abs(x) < 5 && z > 366 && z < 397
        ? Math.cos(yaw) < 0
          ? 'R   Face the canyon     W + Shift   Run to Hidden Sand'
          : 'W + Shift   Follow the canyon     R   Face the forest gate'
        : ''
    const prompt = work.active
      ? activityText
      : combatText
        ? combatText
        : t < until
          ? message
          : trailHint ||
            [action, activityHint, roof ? 'R   Climb roof' : ''].filter(Boolean).join('     ') ||
            'WASD   Move     Shift   Run     ↔   Look     M   Travel     F   Drone     U   Hospital     O   Residence'
    if (hud.textContent !== prompt) hud.textContent = prompt
    outside(t)
  }
  frames.prime()
  frames.start()
}
