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
import { waterways } from './maps/water.js'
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
document.body.append(renderer.domElement)
const b = workshop(scene)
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
addEventListener('resize', resize)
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
)
const follow = forms(update.onActivate, renderer)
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
function draw(t) {
  hud.tick(t, shown?.view ?? camera)
  if (settings.open) {
    // Hold the simulation but keep presenting, so graphics changes preview live.
    last = t
    if (shown) render(shown.world, shown.view)
    requestAnimationFrame(draw)
    return
  }
  const dt = Math.min((t - last) / 1000, 0.1)
  const stage = prologue?.(dt, t * 0.001)
  population.visible = !stage
  if (stage) {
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
    requestAnimationFrame(draw)
    return
  }
  prologue = null
  const duelView = fight(dt, camera)
  if (duelView) {
    last = t
    population.visible = false
    b.mat.breeze.value = t * 0.001
    forecast(dt)
    b.refine(duelView.position)
    forestVisibility(duelView.position, renderer.shadowMap.needsUpdate)
    render(scene, duelView)
    shown = { world: scene, view: duelView }
    requestAnimationFrame(draw)
    return
  }
  const state = update(dt)
  visitors.update(
    current || state.elevated || state.roof || state.guided ? null : camera.position,
    dt,
    follow,
  )
  state.talking = !!visitors.speaking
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
    crowd(t * 0.001, camera.position, visitors.speaking)
    forestVisibility(camera.position, renderer.shadowMap.needsUpdate)
    b.refine(camera.position)
  }
  const world = current?.scene ?? scene
  const view = visitors.frame(follow(world, camera, dt, state))
  if (!current) water(dt, camera.position, state.motion, view, state.cut)
  render(world, view)
  shown = { world, view }
  if (running) requestAnimationFrame(draw)
}

// Render the real first frame before the title clears, then sleep behind selection.
let running = false
draw(performance.now())
export function play(slot) {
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
  requestAnimationFrame(draw)
}
