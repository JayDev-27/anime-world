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
const forestVisibility = woodland(b, kit)
b.finish()
const crowd = residents(scene)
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
)
const follow = forms(update.onActivate, renderer)
const render = finish(renderer, camera)
let last = 0
function draw(t) {
  const dt = Math.min((t - last) / 1000, 0.1)
  const state = update(dt)
  last = t
  b.mat.breeze.value = t * 0.001
  wind(t * 0.001)
  if (!current) {
    crowd(t * 0.001, camera.position)
    forestVisibility(camera.position, renderer.shadowMap.needsUpdate)
    b.refine(camera.position)
  }
  const world = current?.scene ?? scene
  render(world, follow(world, camera, dt, state))
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
