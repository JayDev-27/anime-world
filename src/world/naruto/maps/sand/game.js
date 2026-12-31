import { environmentClock } from '../../../../render/lighting-cycle.js'
import { flightGesture } from '../../../../shared/flight-gesture.js'
import { combat as attacks } from '../../../../shared/combat/controller.js'
import { bystanders } from '../../../../shared/combat/bystanders.js'
import { eyeView, firstPerson } from '../../../../shared/view.js'
import { stageParty } from '../../../../entry/party.js'
import { impact, reactions } from '../../../../render/reactions.ts'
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
import {
  dress,
  isTouch,
  keyButton,
  moreMenu,
  promptBar,
  sprinting,
  stick,
  touchControls,
} from '../../../../entry/touch.js'
import { captureMouse } from '../../../../entry/cursor.js'
import { realmGate, depart, arriving, travelerSlot } from '../../../../shared/realm-gate.js'
import { sandGate, approachGate } from '../crossroads.js'
import { fringe } from './fringe.js'
import { structures } from './damage.js'
import { airspace } from './airborne.js'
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
import { closedDoors, doorsteps } from '../../../../shared/doorway.js'
import { civicSpecs, doorSpec } from './doors.js'
import { phases, defense } from './defense.js'
import { activity, jobs } from './activities.js'
import { advance } from './route.js'
import { dayLength, periods } from './routine.js'
import { atlas } from './atlas.js'
import { drawSand } from './minimap.js'
import { explorer } from '../../../../entry/explorer.js'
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
  const query = new URLSearchParams(location.search)
  const page = query.get('canon') === '1'
    ? (await import('../../../../story/canon/enter.js')).openChapter('sand', query) : null
  let chapter
  const renderer = await device()
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(69, 1, 0.09, 3200)
  ownRenderer(renderer, scene)
  const particles = reactions(renderer, scene)
  const post = pipeline(renderer)
  const canvas = renderer.domElement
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
  const damage = structures(page ? dome.id : undefined)
  const refine = build(scene, damage),
    defend = defense(scene)
  const street = detail(scene, new URLSearchParams(location.search).get('streets'), damage)
  const world = traversal(damage, street.layout)
  const { sample, blocked } = world
  const skyRoute = airspace(world)
  const currentDoor = () => !flying && doorAt(x, z, y, damage.broken)
  const shutDoor = closedDoors(scene, civicSpecs())
  const threshold = doorsteps(scene, {
    shown: (id, moving) => shutDoor(id, !moving && !damage.broken.has(id)),
  })
  let ruins = 0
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
      !drone && (!!(stick.x || stick.y) || keys.has('KeyW') || keys.has('KeyS') || keys.has('KeyD') || keys.has('KeyA')),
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
    particles.step(0, drone || interior || journey ? null : hero.actor.position, 'sand', flying || v !== 0, {
      beat: hero.motion.beat,
    })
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
  const folk = bystanders({ puff: (at) => impact(scene, at, 'sand') })
  const tick = residents(scene, street.layout.objects, damage.broken, folk),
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
  const mission = dispatch(storage, suffix + (page ? ':canon' : '')),
    combat = duel(),
    sky = weather(scene, sun)
  onRealmExit(sky.dispose)
  const { data } = mission
  // A separate economy keeps the earlier abduction dispatch out of this route.
  if (page) { data.stage = 6; data.phase = 0 }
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
  const flightTap = flightGesture()
  let flying = false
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
    flying = false
    v = 0
    flightTap.reset()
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
  if (!page && query.has('drone')) {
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
    threshold.cancel()
    if (interior) enter()
    chapter?.suspend(false)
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
    flying = false
    flightTap.reset()
    z = tz
    x = tx
    y = sample(x, z)
    v = surf = 0
    yaw = angle
    pitch = index === 47 || index === 48 ? 0.36 : z === -21 ? 0.51 : index === 0 ? 0.14 : 0
    near = roof = null
    map = false
    chart()
    until = 0
    combatText = ''
  }
  const showMap = atlas(
    travel,
    () => {
      map = false
      chart()
    },
    () => {
      travel(0)
      faceGate()
    },
  )
  // The world stands still behind an open map, so the map answers by itself.
  function chart() {
    chapter?.suspend(map)
    showMap(map, districts, x, z, yaw, data, chapter?.atlas)
  }
  document.getElementById('village-view').onclick = () => {
    districts = !districts
    chart()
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
  const { hero, shade, follow } = chase(scene, camera, blocked, sample, skyRoute.clearance)
  const raid = invasion(
    scene,
    hero,
    world,
    damage,
    notify,
    camera,
    preferences,
  )
  if (page) raid.pause()
  const strikes = attacks(scene, {
    open: (u, w, h) => !blocked(u, w, h),
    floor: sample,
    // A raider comes before a neighbour when both are in reach.
    aim: (range, heading) => chapter?.battle ? chapter.aim(range, heading) : raid.target(range, heading) ?? folk.aim({ x, y, z }, heading, range),
    land(attack, point, slot) {
      if (chapter?.battle) {
        chapter.land(attack, point, slot)
        impact(scene, point, 'sand', attack.radius > 3)
        return
      }
      raid.land(attack, point, slot)
      struck = true
      folk.strike(point, attack.radius, slot, { x, y, z }, attack)
      impact(scene, point, 'sand', attack.radius > 3)
    },
  })
  // Any attack counts against the raider at the well.
  let struck = false
  let sparring = false,
    ring
  function spar() {
    if (page || flying) return
    if (!ring) ring = arena(scene, camera, hero, strikes)
    sparring = !sparring
    ring.show(sparring)
    controls.hidden = sparring
    keys.clear()
    flying = false
    flightTap.reset()
    if (!sparring) {
      hero.actor.rotation.set(0, yaw + Math.PI, 0)
      hero.actor.position.set(x, y, z)
    }
  }
  const controls = document.createElement('nav')
  controls.className = 'sand-tools'
  controls.innerHTML =
    '<button><kbd>M</kbd> Atlas</button>'
  document.body.append(controls)
  const sight = eyeView({
    blocked: () => chapter?.locked || map || sparring || !!intro || !!drone || !!interior || !!journey,
  })
  const duelButton = document.createElement('button')
  duelButton.innerHTML = '<kbd>K</kbd> Duel'
  duelButton.onclick = spar
  controls.append(duelButton, sight.button)
  controls.firstChild.onclick = openMap
  function openMap() {
    if (page && !chapter?.traveling) return
    chapter?.suspend(true)
    intro = until = 0
    districts = false
    map = true
    keys.clear()
    chart()
  }
  const explore = explorer({
    name: 'Hidden Sand',
    openMap,
    paint: drawSand,
    controls: [
      [controls.firstChild, 'map', 'Atlas (M)'],
      [duelButton, 'duel', 'Duel (K)'],
      [sight.button, 'eye', 'Change view (V)'],
    ],
    pins: [
      ...destinations.slice(0, 13).map(([, pz, px = 0]) => ({ x: px, z: pz })),
      { x: sandGate.x, z: sandGate.z, portal: true },
    ],
  })
  function faceGate() {
    const start = approachGate(sandGate)
    x = start.x
    z = start.z
    y = sample(x, z)
    yaw = start.yaw
    pitch = 0.18
  }
  if (page) intro = 0
  else if (arrival) faceGate()
  else if (data.checkpoint) travel(data.checkpoint)
  else if (suffix && !data.stage)
    notify('Sai reports Akatsuki activity. Reach the sentry beyond the pass and ask about Gaara.')
  canvas.onclick = () => {
    intro = 0
  }
  captureMouse(canvas, {
    turn(dx, dy) {
      yaw -= (dx * 0.002 * preferences.sensitivity) / 100
      pitch = T.MathUtils.clamp(
        pitch - ((dy * 0.002 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
        -1.4,
        1.4,
      )
    },
    blocked: () => chapter?.locked || sparring || map || !!intro,
  })
  touchControls({
    canvas,
    turn(dx, dy) {
      if (chapter?.locked || sparring || map || intro) return
      yaw -= (dx * 0.0045 * preferences.sensitivity) / 100
      pitch = T.MathUtils.clamp(
        pitch - ((dy * 0.0045 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
        -1.4,
        1.4,
      )
    },
    still: () => chapter?.locked || map || !!intro || threshold.busy,
  })
  const thumb = (icon, label, code, role) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-label', label)
    document.body.append(button)
    onRealmExit(() => button.remove())
    dress(button, icon, role).classList.add('only-touch')
    return keyButton(button, [code])
  }
  const jumpButton = thumb('jump', 'Jump', 'Space', 'jump')
  const surfButton = thumb('surf', 'Hold to surf down the sand', 'KeyL')
  const showPrompts = promptBar()
  moreMenu(controls, page ? [['KeyU', 'Fly the drone'], ['KeyG', 'Eat a date'], ['KeyT', 'Change weather']] : [
    ['KeyC', 'Set checkpoint'],
    ['KeyI', 'Next defense phase'],
    ['KeyU', 'Fly the drone'],
    ['KeyG', 'Eat a date'],
    ['KeyJ', 'Expedition'],
    ['KeyT', 'Change weather'],
  ])
  onRealmExit(() => {
    window.onblur = window.onkeyup = window.onkeydown = null
  })
  onblur = () => {
    keys.clear()
    flightTap.reset()
  }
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
      if (e.code === 'KeyM' || e.code === 'Escape') {
        e.preventDefault()
        map = false
      }
      if (e.code === 'KeyD') districts = !districts
      chart()
      if ((districts ? stops : sites)[e.key - 1])
        travel(Number(e.key) - 1 + (districts ? sites.length : 0))
      return
    }
    if (page && (!chapter || document.querySelector('dialog[open]'))) return
    if (!drone && !interior && !terrace && !threshold.busy && !work.active && chapter?.key(e)) return
    // The chapter reads J first for its own Travel. Only then are Sand's defense and expedition muted.
    if (page && ['KeyI', 'KeyJ'].includes(e.code)) return
    if (!sparring && !e.repeat && e.code === 'KeyM') {
      openMap()
      return
    }
    if (!page && !drone && !journey && !interior && !work.active && e.code === 'KeyK') {
      if (!e.repeat) spar()
      return
    }
    keys.add(e.code)
    if (sparring) {
      if (!e.repeat) ring.input(e.code)
      return
    }
    if (e.repeat) return
    if (e.code === 'KeyH') clean = !clean
    if (journey) {
      if (e.code === 'KeyO') {
        journey.dispose()
        journey = null
        yaw = pitch = 0
        keys.clear()
      } else if (e.code === 'KeyF') journey.activate()
      else if (e.code === 'KeyK') {
        yaw = yaw ? 0 : 0.53
        pitch = yaw ? 0.46 : 0
      }
      return
    }
    if (!interior && !drone && !map && e.code === 'KeyJ') {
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
      if (threshold.busy) return
      if (e.code === 'KeyO')
        threshold.leave(doorSpec(a), () => {
          const spec = doorSpec(a)
          enter()
          x = spec.x
          z = spec.z
          yaw = Math.atan2(spec.dx, spec.dz)
        })
      else if (e.code === 'KeyR' && a.kind === 1 && level) {
        enter()
        terrace = true
        x = 0
        z = dome.z + 5
        y = 74
        v = 0
        yaw = Math.PI
        pitch = -0.35
      } else if (e.code === 'KeyF') {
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
    if (!map && e.code === 'KeyI') {
      data.phase = (data.phase + 1) % phases.length
      mission.save()
      notify(phases[data.phase])
      return
    }
    if (!map && !drone && terrace && e.code === 'KeyO') {
      travel(48)
      return
    }
    if (!map && !drone && !terrace && e.code === 'KeyF' && currentDoor()) {
      const door = currentDoor()
      keys.clear()
      threshold.enter(doorSpec(door), { x, z }, () => enter(door))
      return
    }
    if (e.code === 'Semicolon' && !drone) {
      travel(47)
      return
    }
    if (e.code === 'Quote' && !drone) {
      travel(48)
      return
    }
    if (e.code === 'KeyU') {
      toggleFlight()
      return
    }
    if (e.code === 'Comma') {
      time = [180, 180, 270, 45][Math.floor(time / 90)]
    }
    if (e.code === 'Period') time = (Math.floor(time / 90) * 90 + 135) % dayLength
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
    if (e.code === 'KeyF' && !near && !map) {
      const prop = street.closest(x, y, z)
      if (prop) {
        notify(interact(prop, mission, combat, talk))
        return
      }
    }
    if (e.code === 'KeyF' && near && !map) {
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
    if (!flying && e.code === 'KeyR' && roof && !map) {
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
    if (e.code === 'KeyC' && !flying) {
      data.checkpoint = destinations
        .map(([, tz, tx = 0], i) => ({ i, d: Math.hypot(tx - x, tz - z) }))
        .sort((a, b) => a.d - b.d)[0].i
      notify(
        mission.save()
          ? 'Checkpoint   ·   ' + destinations[data.checkpoint][0]
          : 'Session checkpoint only',
      )
    }
    if (e.code === 'Space' && !world.room(x, y, z)) {
      if ((!chapter || chapter.traveling) && !drone && !journey && !interior && !terrace &&
          !sparring && !intro && !threshold.busy && !strikes.held && !engaged && flightTap.press(e.timeStamp)) {
        if (flying && skyRoute.landing(x, z, y) === null) {
          notify('Move clear of the obstacle to land')
          return
        }
        flying = !flying
        v = flying ? 12 : 0
      } else if (!flying && y === sample(x, z, y)) v = 10
    }
  }
  let time = 48
  const daylight=environmentClock(8.2,hour => { time=((hour+19)%24)*15 })
  let engaged = false
  const frames = timeline(
    renderer,
    simulate,
    () => !!document.querySelector('dialog[open]'),
  )
  function simulate(t, dt) {
    sight.unveil()
    chapter?.suspend(!!(drone || map || interior || threshold.busy || terrace || clean || work.active))
    if (isTouch()) {
      jumpButton.hidden = !!(sparring || map || intro || drone || journey || interior)
      surfButton.hidden = jumpButton.hidden || !relief(x, z)
      const line = sparring ? 'K   Return' + (ring.over() ? '     R   Rematch' : '') : hud.textContent
      showPrompts(map || (hud.hidden && !sparring) || line.startsWith('WASD') ? '' : line)
    }
    particles.advance(dt)
    time = (time + dt) % dayLength
    const state=daylight.step(dt,(time/15+5)%24)
    const hour=time
    const name=state.name
    if (renderer.domElement.dataset.light!==name)renderer.domElement.dataset.light=name
    storm = sky.tick(dt,t,hour,state.twilight)
    blow(dt, storm, camera)
    raid.collapse.update(dt, x, z)
    if (preferences.steady) intro = 0
    if (chapter?.locked) {
      gate.update({ x, y, z }, dt, false)
      hud.hidden = controls.hidden = status.hidden = explore.root.hidden = true
      raid.pause()
      strikes.rest(dt)
      hero.actor.visible = shade.visible = !chapter.cutscene
      chapter.frame(dt)
      outside(t)
      return
    }
    if (intro) {
      intro = Math.max(0, intro - dt)
      const blend = T.MathUtils.smoothstep(intro, 0, 2.45)
      gate.update({ x, y, z }, dt, false)
      follow(dt, x, y, z, yaw, pitch, 0, false)
      camera.position.x += 2.54 * blend
      camera.position.y += 2.76 * blend
      camera.position.z += 1.03 * blend
      camera.lookAt(x, y + 1.09 + 0.42 * blend, z - 3 * blend)
      hud.hidden = true
      hud.textContent = ''
      controls.hidden = status.hidden = explore.root.hidden = true
      raid.pause()
      strikes.rest(dt)
      outside(t)
      return
    }
    if (sparring || journey || interior || drone) gate.update({ x, y, z }, dt, false)
    if (sparring) {
      raid.pause()
      strikes.bench()
      hud.hidden = status.hidden = explore.root.hidden = true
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
    status.hidden = !!page || clean || !!drone
    const room = world.room(x, y, z)
    const info =
      (room ? room.name + '   ·   ' : '') +
      (daylight.mode==='cycle'?periods[Math.floor(time / 90)]:daylight.mode[0].toUpperCase()+daylight.mode.slice(1)) +
      '   ·   ' +
      phases[data.phase] +
      (!isTouch() && (data.phase === 5 || data.stage === 6) ? '   J   Expedition' : '') +
      '   ·   ' +
      mission.goal() +
      '\n' +
      data.coins +
      ' coins    ' +
      data.dates +
      ' dates    ' +
      data.visited.length +
      '/8 service districts' +
      (isTouch() ? '' : '    C  Checkpoint    I  Defense')
    if (status.textContent !== info) status.textContent = info
    const axis = (a, b, push = 0) =>
      T.MathUtils.clamp(Number(keys.has(a)) - Number(keys.has(b)) + push, -1, 1)
    yaw += axis('ArrowLeft', 'ArrowRight') * dt * 2
    pitch = T.MathUtils.clamp(pitch + axis('ArrowUp', 'ArrowDown') * dt, -1.4, 1.4)
    const running = keys.has('ShiftLeft') || sprinting()
    let f = map ? 0 : axis('KeyW', 'KeyS', stick.y),
      s = map ? 0 : axis('KeyD', 'KeyA', stick.x),
      step =
        (dt *
          (running
            ? (Math.abs(x) > 65 || z < -80 || z > 64) &&
              !room &&
              !houses.some((a) => Math.hypot(a.x - x, a.z - z) < 15)
              ? 29
              : 10
            : 4.5)) /
        Math.max(1, Math.hypot(f, s))
    showMap(map, districts, x, z, yaw, data, chapter?.atlas)
    controls.hidden = clean || map || !!drone || !!journey || !!interior
    duelButton.hidden = flying || !!page || !!work.active
    explore.update({
      controls: drone || work.active || sparring ? null : flying ? 'flight' : room ? 'indoors' : 'sand',
      x: drone ? drone.x : x,
      z: drone ? drone.z : z,
      yaw,
      facing: drone || firstPerson() ? yaw : hero.actor.rotation.y - Math.PI,
      visible: !controls.hidden || !!drone,
      party: !drone && !page,
      radius: drone ? 260 : 110,
    })
    hud.hidden = clean || map || !!chapter?.battle || !!chapter?.nearby
    document.getElementById('preferences-toggle').hidden = clean
    if (map || journey || interior || drone) {
      raid.pause()
      if (!map) strikes.rest(dt)
    }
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
    if (damage.broken.size !== ruins) {
      ruins = damage.broken.size
      for (const id of damage.broken) shutDoor(id, false)
    }
    const passing = threshold.step(dt)
    if (passing) {
      x = passing.x
      z = passing.z
      y = sample(x, z, y)
      v = surf = 0
      if (passing.open !== undefined) {
        const turn = passing.look - yaw
        yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 5))
        pitch += (0 - pitch) * (1 - Math.exp(-dt * 4))
      }
      raid.pause()
      strikes.rest(dt)
      hud.textContent = ''
      follow(dt, x, y, z, yaw, pitch, 0, false)
      outside(t)
      return
    }
    if (interior) {
      const speed = threshold.busy ? 0 : Math.min(step, 0.43)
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
            '    F   ' +
            (interior.stairs ? 'Change floor' : 'Interact') +
            (interior.level && interior.a.kind === 1 ? '    R   Terrace' : '') +
            '    O   Exit'
      return
    }
    if (drone) {
      follow(dt, x, y, z, yaw, pitch, v, true)
      fly(drone, yaw, f, s, axis('KeyE', 'KeyQ'), dt * (running ? 62 : 14))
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
          ? ' m    Z   Track     Z + X   Intercept     I   Phase     U   Return'
          : ' m     WASD   Fly     Q / E   Down / Up     Home   Overview     H   HUD     U   Return')
      return
    }
    const swing = strikes.move(dt, {
      on:
        !map &&
        !clean &&
        !terrace &&
        !room &&
        !work.active &&
        !flying &&
        y < relief(x, z) + 3 &&
        !(data.stage === 4 && Math.hypot(x - 35, z - 362) < 6),
      x,
      y,
      z,
      yaw,
      air: flying || v !== 0,
      moving: !!(s || f),
    })
    if (swing.held) {
      s = f = 0
      const turn = swing.yaw - hero.actor.rotation.y
      hero.actor.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-18 * dt))
      if (swing.x || swing.z)
        ({ x, y, z } = advance(x, z, y, swing.x, swing.z, data.stage === 4, blocked, sample))
    }
    surf = flying ? 0 : momentum(surf, dt, x, z, yaw, f > 0 && keys.has('KeyL') && !terrace)
    trail(x, y, z, surf)
    if (flying) {
      const pace = (running ? 42 : 24) * dt
      const len = Math.max(1, Math.hypot(s, f))
      const dx = ((s * Math.cos(yaw) - f * Math.sin(yaw)) * pace) / len
      const dz = (-(f * Math.cos(yaw) + s * Math.sin(yaw)) * pace) / len
      const climb = Number(keys.has('Space')) - Number(keys.has('KeyC'))
      ;({ x, y, z, v, flying } = skyRoute.move(x, y, z, v, dx, dz, climb, dt))
    } else {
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
      const floor = sample(x, z, y)
      y += v * dt
      if (y <= floor) {
        y = floor
        v = 0
      }
    }
    follow(dt, x, y, z, yaw, pitch, v, false, flying)
    strikes.pose(dt, hero.actor, hero.rig, camera)
    gate.update({ x, y, z }, dt, (!chapter || chapter.traveling) && !map && !room && !terrace && !work.active && !v && !flying && !clean)
    if (
      !page && !map &&
      raid.tick(dt, {
        x,
        y,
        z,
        yaw,
        guard: keys.has('KeyB'),
        open:
          !flying &&
          !terrace &&
          !room &&
          !work.active &&
          y < relief(x, z) + 3,
        hide: clean,
      })
    ) {
      travel(data.checkpoint)
      notify('Fallen in battle · Checkpoint restored')
      return
    }
    strikes.lens(camera)
    sight.apply(
      camera,
      { x, y: y + eye, z, yaw, pitch },
      hero.actor,
      dt,
      !!strikes.casting,
    )
    chapter?.frame(dt)
    canvas.dataset.folk = folk.report({ x, y, z }, yaw)
    folk.begin(dt, { x, y, z })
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
    if (!flying && y < relief(x, z) + 3 && data.stage === 4 && Math.hypot(x - 35, z - 362) < 5 && !map) {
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
        facing && struck && !keys.has('KeyB'),
      )
      struck = false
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
        ? 'F   ' + prop.interaction
        : surf > 0
          ? 'Sand surfing · ' + Math.round(surf + 4.5) + ' m/s'
          : terrace
            ? 'O   Descend    I   Defense phase'
            : door
              ? 'F   Enter ' + door.name
              : near === 'Supply cache'
                ? 'F   Inspect cache'
                : near === 'Trader' && time >= 210
                  ? 'Market closed · opens in the morning'
                  : near === 'Trader' || (near?.startsWith('Vendor ·') && near.endsWith('trading'))
                    ? 'F   Buy dates · 2 coins'
                    : near
                      ? 'F   Speak with ' + near
                      : ''
    const activityText = work.update(room, map ? 0 : dt)
    if (activityText && !work.active) notify(activityText)
    const activityHint =
      room?.role === 'Home' ? 'P   Rest' : activity(room) ? 'P   ' + activity(room)[0] : ''
    const trailHint = ''
    const prompt = work.active
      ? activityText
      : combatText
        ? combatText
        : t < until
          ? message
          : flying ? '' : trailHint ||
            [action, activityHint, roof ? 'R   Climb roof' : ''].filter(Boolean).join('     ')
    if (hud.textContent !== prompt) hud.textContent = prompt
    outside(t)
  }
  if (page) {
    const { runChapter } = await import('../../../../story/canon/run.js')
    const { residence } = await import('../canon/residence.js')
    chapter = await runChapter(page, {
      scene, camera, floor: sample, obstructed: blocked,
      read: () => ({ x, y, z, yaw, air: flying || v !== 0, flying, busy: threshold.busy }),
      set: residence(scene, damage, shutDoor),
      morning() { time = 23 },
      stop() { keys.clear(); strikes.stop() },
      place(p) {
        threshold.cancel()
        flightTap.reset()
        if (interior) enter()
        keys.clear()
        strikes.stop()
        ;({ x, y, z, yaw } = p)
        hero.actor.position.set(x, y, z)
        hero.actor.rotation.y = yaw + Math.PI
        shade.position.set(x, y + 0.04, z)
        near = roof = null
        v = surf = until = intro = 0
        pitch = -0.025
        flying = clean = map = terrace = false
      },
    })
  }
  const clearStage = await stageParty(scene)
  frames.prime()
  // Keep the loading screen up until the first frame is on the canvas.
  await renderer.backend.device?.queue.onSubmittedWorkDone()
  clearStage()
  document.getElementById('launch').remove()
  frames.start()
}
