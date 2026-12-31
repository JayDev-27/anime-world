import { environmentClock } from '../../render/lighting-cycle.js'
import { hours } from '../../shared/clock.js'
import { activeAlly, playableId } from '../../shared/allies.js'
import { prepareFighter } from '../../shared/cast/playable.js'
import { stageParty } from '../../entry/party.js'
import { bystanders } from '../../shared/combat/bystanders.js'
import { eyeView } from '../../shared/view.js'
import { combat } from '../../shared/combat/controller.js'
import { impact, reactions } from '../../render/reactions.ts'
import { timeline } from '../../render/timeline.ts'
import { device } from '../../render/device.ts'
import { listenRealm, onRealmExit, ownRenderer } from '../../shared/realm-life.js'
import { sightline } from './maps/sightline.js'
import { villageViews } from './maps/sun-screen.js'
import { realmGate, arriving } from '../../shared/realm-gate.js'
import { leafGate, approachGate } from './maps/crossroads.js'
import { eye as travelerEye } from './maps/route.js'
import './maps/siege.css'
import { siege } from './maps/siege.js'
import './maps/drill.css'
import { weather } from './maps/weather.js'
import { blocksView } from '../../shared/passers.js'
import { traffic } from './maps/footpaths.js'
import { campaign } from '../../story/play.js'
import { terraces } from './maps/terraces.js'
import { hall } from './maps/residence.js'
import { buildings, free } from './maps/city.js'
import { closeResidents } from './character/resident.js'
import { wharfFront } from './maps/wharf.js'
import { banks } from './maps/banks.js'
import { waterways, mirrorLevel } from './maps/water.js'
import { encounters } from './character/visitors.js'
import { entrances } from './maps/gates.js'
import { residents } from './character/residents.js'
import { woodland } from './maps/woodland.js'
import { forms } from './character/forms.js'
import { room } from './maps/interior.js'
import { districts } from './maps/districts.js'
import { air } from './maps/air.js'
import { finish, displayScale } from './maps/finish.js'
import * as T from 'three/webgpu'
import { controls } from './maps/controls.js'
import { workshop } from './maps/build.js'
import { landscape, atmosphere } from './maps/landscape.js'
import { grove } from './maps/trees.js'
import { cherryGrove } from './maps/sakura.js'
import { architecture, gate } from './maps/architecture.js'
import { market } from './maps/market.js'
import { onPreferences } from '../../entry/settings.js'
import { resolve } from '../../entry/options.js'
import { heads } from '../../entry/hud.js'

export async function village() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(48, 1, 0.075, 1100)
  const renderer = await device()
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  ownRenderer(renderer, scene)
  const particles = reactions(renderer, scene)
  document.body.append(renderer.domElement)
  const sight = sightline({ stableCoverage: !!renderer.backend.isWebGPUBackend })
  const b = workshop(scene, undefined, sight)
  const daylight = atmosphere(b)
  const villageClock = environmentClock(11)
  const sun = scene.getObjectByProperty('isDirectionalLight', true)
  let lastGlow, lastNight
  function lighting(glow, night = 0) {
    if (glow === lastGlow && night === lastNight) return
    lastGlow = glow
    lastNight = night
    if (daylight(glow, night)) renderer.shadowMap.needsUpdate = true
    b.mat.sunDir.value.copy(sun.position).sub(sun.target.position).normalize()
    const lit = Math.max(glow, night)
    b.mat.window.emissiveIntensity = lit * 0.83
    b.mat.paper.emissiveIntensity = 0.62 + lit * 1.08
  }
  let storyDusk = false
  let followStoryTime = true
  function tickSky(dt, inStory = false) {
    // A chapter supplies its own hour until the traveler chooses to wait.
    // Keep the original lighting cues and advance only the sky on a time skip.
    if (villageClock.waiting) followStoryTime = false
    const directed = inStory && followStoryTime
    const cue = storyDusk ? hours.sunset : hours.day
    const phase = villageClock.step(dt, directed ? cue : undefined)
    if (directed && villageClock.mode === 'cycle') lighting(Number(storyDusk))
    else lighting(phase.glow, phase.night)
    if (renderer.domElement.dataset.light !== phase.name)
      renderer.domElement.dataset.light = phase.name
  }
  tickSky(0)
  const forecast = weather(scene, b.mat)
  landscape(b)
  const kit = architecture(b)
  gate(b, kit)
  market(b, kit)
  const plant = grove(b)
  districts(b, kit, plant)
  terraces(b)
  banks(b)
  wharfFront(b, kit)
  const forestVisibility = woodland(b, kit)
  const views = villageViews(scene, sun, sight, forestVisibility)
  b.finish()
  const cherries = cherryGrove(scene, plant.cherries)
  const water = waterways(b, renderer)
  const office = room(
    b,
    buildings.find((a) => a.id === 'tower'),
    true,
  )
  office.scene.position.set(0, hall.floor, hall.z)
  scene.add(office.scene)
  const gates = entrances(b, kit)
  const folk = bystanders({ puff: (at) => impact(scene, at, 'earth') })
  const visitors = encounters(scene, folk)
  onRealmExit(visitors.dispose)
  const population = new T.Group()
  scene.add(population)
  const pedestrians = traffic()
  const crowd = residents(population, closeResidents(population), pedestrians.bodies, folk)
  const wind = air(scene)
  let quality = null
  let lastStage = null
  const lastStageView = new T.Vector3()
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      displayScale(innerWidth, innerHeight, devicePixelRatio, quality?.scale ?? 1),
    )
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  listenRealm('resize', resize)
  let current = null
  const update = controls(
    camera,
    renderer.domElement,
    (dusk) => villageClock.set(dusk ? 'sunset':'day', true),
    (a) => {
      current?.dispose()
      current = a ? room(b, a) : null
      return current
    },
    gates,
    visitors,
    office,
    pedestrians,
    returnToGate,
    scene,
  )
  // The Bookmark journal can restore Sasuke before his riverside visitor loads.
  await Promise.all([
    prepareFighter('sasuke-uchiha'),
    prepareFighter(activeAlly()),
    prepareFighter(playableId(new URLSearchParams(location.search).get('hero'))),
  ])
  const follow = forms(update.onActivate)
  const standing = () => {
    const { x, y, z } = camera.position
    return { x, y: y - travelerEye, z }
  }
  const strikes = combat(scene, {
    ...update.ground,
    aim: (range, yaw) => follow.training.aim(range, yaw) ?? folk.aim(standing(), yaw, range),
    land(attack, point, slot) {
      follow.training.hit(point, attack.radius)
      if (!current) folk.strike(point, attack.radius, slot, standing(), attack)
      impact(scene, point, 'earth', attack.radius > 3)
    },
  })
  update.combat = follow.combat = strikes
  strikes.equip(follow.fighter())
  if (follow.initialForm) strikes.activate(follow.initialForm)
  update.ready = follow.ready
  update.fighter = follow.fighter
  const portal = realmGate(scene, leafGate)
  let framingArrival = arriving('leaf')
  if (framingArrival) {
    follow.assume(null)
    returnToGate()
  }
  function returnToGate() {
    framingArrival = true
    update.startStreet()
    const spawn = approachGate(leafGate)
    camera.position.set(spawn.x, spawn.y + travelerEye, spawn.z)
    camera.rotation.set(0.27, spawn.yaw, 0, 'YXZ')
  }
  function updatePortal(dt, enabled = false) {
    const { x, y, z } = camera.position
    portal.update(
      { x, y: y - travelerEye, z },
      dt,
      enabled && !document.querySelector('dialog[open]'),
    )
  }
  const eyes = eyeView({ blocked: () => !!prologue || fight.active || !!visitors.speaking })
  document.getElementById('forms').after(eyes.button)
  const fight = siege(scene, b, follow, strikes)
  const render = finish(renderer, camera)
  const hud = heads()
  // Graphics preferences apply live; shadow maps and buffers are reallocated
  // only when their own option changes.
  onPreferences((values) => {
    const q = resolve(values)
    const previous = quality
    lastStage = null
    quality = q
    render.configure(q)
    water.configure(q)
    if (previous?.scale !== q.scale) resize()
    if (camera.fov !== q.fov) {
      camera.fov = q.fov
      camera.updateProjectionMatrix()
    }
    crowd.detail = q.crowd
    b.ranges.view = q.view
    b.ranges.foliage = q.foliage
  })
  let prologue,
    lastCut
  const frames = timeline(renderer, draw)
  function present(world, view) {
    particles.draw()
    hud.tick(performance.now(), view)
    try {
      if (world === scene) {
        const mirror = mirrorLevel(view.position) !== null
        if (views.stale(view, mirror)) renderer.shadowMap.needsUpdate = true
        water.reflect(view)
        views.begin(view, portal.visible, villageClock.waiting && !mirror)
      }
      const [traveler, contact] = follow.subjects()
      render(
        world,
        view,
        world === scene && contact?.visible && traveler?.parent === scene ? traveler : undefined,
      )
    } finally {
      views.end()
    }
  }
  function draw(t, dt) {
    eyes.unveil()
    const stage = prologue?.(dt, t * 0.001)
    tickSky(dt, !!stage)
    population.visible = !stage
    if (stage) {
      strikes.rest(dt)
      particles.step(dt, null)
      updatePortal(dt)
      b.mat.breeze.value = t * 0.001
      if (
        stage === scene &&
        (lastStage !== stage ||
          lastStageView.distanceToSquared(camera.position) > 0.25 ||
          renderer.shadowMap.needsUpdate)
      ) {
        lastStageView.copy(camera.position)
        b.refine(camera.position)
        cherries(t * 0.001, camera.position)
        forestVisibility(camera.position, renderer.shadowMap.needsUpdate)
      }
      lastStage = stage
      frames.screen.submit(stage, camera, () => render(stage, camera))
      return
    }
    prologue = null
    const duelView = fight(dt, camera)
    if (duelView) {
      particles.step(dt, null)
      updatePortal(dt)
      population.visible = false
      b.mat.breeze.value = t * 0.001
      forecast(dt)
      b.refine(duelView.position)
      cherries(t * 0.001, duelView.position)
      forestVisibility(duelView.position, renderer.shadowMap.needsUpdate)
      frames.screen.submit(scene, duelView, () => present(scene, duelView))
      return
    }
    const state = update(dt)
    folk.begin(dt, camera.position)
    visitors.update(
      current || state.elevated || state.roof || state.guided ? null : camera.position,
      dt,
      follow,
    )
    state.talking = !!visitors.speaking
    updatePortal(dt, running && state.roaming && !state.talking)
    b.mat.breeze.value = t * 0.001
    if (!current) forecast(dt)
    wind(t * 0.001)
    if (!current) {
      pedestrians.step(
        dt,
        state.elevated || state.roof || state.guided ? null : camera.position,
        free,
        state.motion,
        (i) => ['stagger', 'down'].includes(folk.state('leaf-' + i)),
      )
      forestVisibility(camera.position, renderer.shadowMap.needsUpdate)
      b.refine(camera.position)
      cherries(t * 0.001, camera.position)
    }
    const world = current?.scene ?? scene
    const view = visitors.frame(follow(world, camera, dt, state))
    // Fit both the traveler's feet and the high lintel in the landing shot.
    // The follow camera copies the user's lens each frame. Ease out on departure.
    if (framingArrival && view !== camera) {
      const distance = Math.hypot(camera.position.x - leafGate.x, camera.position.z - leafGate.z)
      if (current || distance > 9) framingArrival = false
      else {
        const weight = 1 - T.MathUtils.smoothstep(distance, 5, 9)
        view.fov += Math.max(0, 64 - view.fov) * weight
        view.updateProjectionMatrix()
      }
    }
    if (view !== camera && !state.talking)
      eyes.apply(
        view,
        {
          x: camera.position.x,
          y: camera.position.y,
          z: camera.position.z,
          yaw: camera.rotation.y,
          pitch: camera.rotation.x,
        },
        follow.closeup() ? null : follow.subjects()[0],
        dt,
        !!strikes.casting || state.guided,
        state.cut !== lastCut,
      )
    lastCut = state.cut
    renderer.domElement.dataset.folk = folk.report(standing(), camera.rotation.y)
    if (!current) {
      // Keep traffic, interactions and LOD blends running for the whole village.
      // Skip posing hidden residents only if no second camera needs them.
      const singleView = !renderer.shadowMap.needsUpdate && mirrorLevel(view.position) === null
      if (singleView) sight.aim(view, portal.visible)
      const lens = view.position
      // Nobody walks between the lens and the traveler's back.
      const seen = (body) =>
        !(view !== camera && blocksView(lens, camera.position, body.x, body.z)) &&
        (!singleView || sight.person(body))
      crowd(t * 0.001, camera.position, visitors.speaking, seen)
      water.step(dt, camera.position, state.motion, state.cut)
    }
    const feet = camera.position
    const w = state.motion.water
    const wet = w?.depth > 0.025
    const ground = wet
      ? 'water'
      : state.roof
        ? 'wood'
        : Math.abs(feet.x) > 93 || feet.z > 74
          ? 'grass'
          : 'earth'
    particles.step(
      dt,
      state.elevated || state.guided || state.talking
        ? null
        : { x: feet.x, y: wet ? w.level : feet.y - travelerEye, z: feet.z },
      current ? 'wood' : ground,
      (state.jump && !wet) || state.motion.mantle !== undefined,
      {
        beat: state.motion.beat,
        paddle: wet && w.swim > 0.5 ? state.motion.paddle : undefined,
        indoors: !!current,
      },
    )
    frames.screen.submit(world, view, () => present(world, view), ...follow.subjects())
  }

  // Render the real first frame before the title clears, then sleep behind selection.
  let running = false
  const clearStage = await stageParty(scene)
  frames.prime()
  clearStage()
  function play(slot) {
    if (running) return
    if (slot)
      prologue = campaign(slot, {
        world: scene,
        camera,
        follow,
        visitors,
        update,
        lighting: (dusk) => {
          storyDusk = dusk
        },
        renderer,
      })
    running = true
    frames.start()
  }

  return { play }
}
