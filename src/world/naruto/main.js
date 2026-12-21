import { listenRealm, ownRenderer, drawNext } from '../../shared/realm-life.js'
import { sightline } from './maps/sightline.js'
import { realmGate, arriving } from '../../shared/realm-gate.js'
import { leafGate, approachGate } from './maps/crossroads.js'
import { eye as travelerEye } from './maps/route.js'
import './maps/siege.css'
import { siege } from './maps/siege.js'
import './maps/drill.css'
import { weather } from './maps/weather.js'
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
import * as T from 'three'
import { controls } from './maps/controls.js'
import { workshop } from './maps/build.js'
import { landscape, atmosphere } from './maps/landscape.js'
import { grove } from './maps/trees.js'
import { architecture, gate } from './maps/architecture.js'
import { market } from './maps/market.js'
import { onPreferences } from '../../entry/settings.js'
import { resolve } from '../../entry/options.js'
import { heads } from '../../entry/hud.js'

export function village() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(48, 1, 0.075, 1100)
  const renderer = new T.WebGLRenderer({
    antialias: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  ownRenderer(renderer, scene)
  document.body.append(renderer.domElement)
  const sight = sightline()
  const b = workshop(scene, undefined, sight)
  const daylight = atmosphere(b)
  const lighting = (dusk) => {
    daylight(dusk)
    const sun = scene.getObjectByProperty('isDirectionalLight', true)
    b.mat.sunDir.value.copy(sun.position).sub(sun.target.position).normalize()
  }
  lighting(false)
  const forecast = weather(scene, b.mat)
  landscape(b)
  const kit = architecture(b)
  gate(b, kit)
  market(b, kit)
  districts(b, kit, grove(b))
  terraces(b)
  banks(b)
  wharfFront(b, kit)
  const forestVisibility = woodland(b, kit)
  b.finish()
  const water = waterways(b, renderer)
  const office = room(
    b,
    buildings.find((a) => a.id === 'tower'),
    true,
  )
  office.scene.position.set(0, hall.floor, hall.z)
  scene.add(office.scene)
  const gates = entrances(b, kit)
  const visitors = encounters(scene)
  const population = new T.Group()
  scene.add(population)
  const pedestrians = traffic()
  const crowd = residents(population, closeResidents(population), pedestrians.bodies)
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
  const sun = scene.getObjectByProperty('isDirectionalLight', true)
  let current = null
  const update = controls(
    camera,
    renderer.domElement,
    (dusk) => {
      lighting(dusk)
      b.mat.window.emissiveIntensity = dusk ? 0.83 : 0
      b.mat.paper.emissiveIntensity = dusk ? 1.7 : 0.62
      renderer.shadowMap.needsUpdate = true
    },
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
  )
  const follow = forms(update.onActivate, renderer)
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
  const fight = siege(scene, b, follow)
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
    if (previous?.scale !== q.scale) resize()
    if (camera.fov !== q.fov) {
      camera.fov = q.fov
      camera.updateProjectionMatrix()
    }
    crowd.detail = q.crowd
    b.ranges.view = q.view
    b.ranges.foliage = q.foliage
    if (previous?.shadowSize !== q.shadowSize || previous?.softShadows !== q.softShadows) {
      renderer.shadowMap.enabled = q.shadowSize > 0
      if (q.shadowSize) {
        sun.shadow.mapSize.set(q.shadowSize, q.shadowSize)
        sun.shadow.radius = q.softShadows ? 2.6 : 1.6
        sun.shadow.map?.dispose()
        sun.shadow.map = null
      }
      renderer.shadowMap.needsUpdate = true
    }
  })
  let prologue
  const settings = document.getElementById('preferences')
  let last = 0
  let shown = null
  function present(world, view) {
    if (world === scene && !renderer.shadowMap.needsUpdate) {
      forestVisibility.screen(view.position)
      sight.screen(view, portal.visible)
    }
    try {
      render(world, view)
    } finally {
      sight.restore()
      forestVisibility.restore()
    }
  }
  function draw(t) {
    hud.tick(t, shown?.view ?? camera)
    if (settings.open) {
      updatePortal(0)
      // Hold the simulation but keep presenting, so graphics changes preview live.
      last = t
      if (shown) present(shown.world, shown.view)
      drawNext(draw)
      return
    }
    const dt = Math.min((t - last) / 1000, 0.1)
    const stage = prologue?.(dt, t * 0.001)
    population.visible = !stage
    if (stage) {
      updatePortal(dt)
      last = t
      b.mat.breeze.value = t * 0.001
      if (
        stage === scene &&
        (lastStage !== stage ||
          lastStageView.distanceToSquared(camera.position) > 0.25 ||
          renderer.shadowMap.needsUpdate)
      ) {
        lastStageView.copy(camera.position)
        b.refine(camera.position)
        forestVisibility(camera.position, renderer.shadowMap.needsUpdate)
      }
      lastStage = stage
      render(stage, camera)
      shown = { world: stage, view: camera }
      drawNext(draw)
      return
    }
    prologue = null
    const duelView = fight(dt, camera)
    if (duelView) {
      updatePortal(dt)
      last = t
      population.visible = false
      b.mat.breeze.value = t * 0.001
      forecast(dt)
      b.refine(duelView.position)
      forestVisibility(duelView.position, renderer.shadowMap.needsUpdate)
      present(scene, duelView)
      shown = { world: scene, view: duelView }
      drawNext(draw)
      return
    }
    const state = update(dt)
    visitors.update(
      current || state.elevated || state.roof || state.guided ? null : camera.position,
      dt,
      follow,
    )
    state.talking = !!visitors.speaking
    updatePortal(dt, running && state.roaming && !state.talking)
    last = t
    b.mat.breeze.value = t * 0.001
    if (!current) forecast(dt)
    wind(t * 0.001)
    if (!current) {
      pedestrians.step(
        dt,
        state.elevated || state.roof || state.guided ? null : camera.position,
        free,
        state.motion,
      )
      forestVisibility(camera.position, renderer.shadowMap.needsUpdate)
      b.refine(camera.position)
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
    if (!current) {
      // Keep traffic, interactions and LOD blends running for the whole village.
      // Skip posing hidden residents only if no second camera needs them.
      const singleView = !renderer.shadowMap.needsUpdate && mirrorLevel(view.position) === null
      if (singleView) sight.aim(view, portal.visible)
      crowd(t * 0.001, camera.position, visitors.speaking, singleView ? sight.person : null)
      water(dt, camera.position, state.motion, view, state.cut)
    }
    present(world, view)
    shown = { world, view }
    if (running) drawNext(draw)
  }

  // Render the real first frame before the title clears, then sleep behind selection.
  let running = false
  draw(performance.now())
  function play(slot) {
    if (running) return
    if (slot)
      prologue = campaign(slot, {
        world: scene,
        camera,
        follow,
        visitors,
        update,
        lighting,
        renderer,
      })
    running = true
    last = performance.now()
    drawNext(draw)
  }

  return { play }
}
