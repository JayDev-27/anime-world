import { traffic } from './leaf/footpaths.js'
import { campaign } from './story/play.js'
import { terraces } from './leaf/terraces.js'
import { hall } from './leaf/residence.js'
import { buildings, free } from './leaf/city.js'
import { closeResidents } from './leaf/cast/resident.js'
import { banks } from './leaf/banks.js'
import { waterways } from './leaf/water.js'
import { encounters } from './leaf/visitors.js'
import { entrances } from './leaf/gates.js'
import { residents } from './leaf/residents.js'
import { woodland } from './leaf/woodland.js'
import { forms } from './leaf/forms.js'
import { room } from './leaf/interior.js'
import { districts } from './leaf/districts.js'
import { air } from './leaf/air.js'
import { finish, displayScale } from './leaf/finish.js'
import * as T from 'three'
import { controls } from './leaf/controls.js'
import { workshop } from './leaf/build.js'
import { landscape, atmosphere } from './leaf/landscape.js'
import { grove } from './leaf/trees.js'
import { architecture, gate } from './leaf/architecture.js'
import { market } from './leaf/market.js'

const scene = new T.Scene()
const camera = new T.PerspectiveCamera(48, 1, 0.075, 1100)
const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
document.body.append(renderer.domElement)
const b = workshop(scene)
const lighting = atmosphere(b)
lighting(false)
landscape(b)
const kit = architecture(b)
gate(b, kit)
market(b, kit)
districts(b, kit, grove(b))
terraces(b)
banks(b)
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
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(displayScale(innerWidth, innerHeight, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight, false)
}
resize()
addEventListener('resize', resize)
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
const render = finish(renderer, camera)
let prologue
const settings = document.getElementById('preferences')
let last = 0
function draw(t) {
  if (settings.open) {
    last = t
    requestAnimationFrame(draw)
    return
  }
  const dt = Math.min((t - last) / 1000, 0.1)
  const stage = prologue?.(dt, t * 0.001)
  population.visible = !stage
  if (stage) {
    last = t
    b.mat.breeze.value = t * 0.001
    if (stage === scene) {
      b.refine(camera.position)
      forestVisibility(camera.position, renderer.shadowMap.needsUpdate)
    }
    render(stage, camera)
    requestAnimationFrame(draw)
    return
  }
  prologue = null
  const state = update(dt)
  visitors.update(
    current || state.elevated || state.roof || state.guided ? null : camera.position,
    dt,
    follow,
  )
  state.talking = !!visitors.speaking
  last = t
  b.mat.breeze.value = t * 0.001
  wind(t * 0.001)
  if (!current) {
    pedestrians.step(
      dt,
      state.elevated || state.roof || state.guided ? null : camera.position,
      free,
    )
    crowd(t * 0.001, camera.position, visitors.speaking)
    forestVisibility(camera.position, renderer.shadowMap.needsUpdate)
    b.refine(camera.position)
  }
  const world = current?.scene ?? scene
  const view = visitors.frame(follow(world, camera, dt, state))
  if (!current) water(dt, camera.position, state.motion, view, state.cut)
  render(world, view)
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
