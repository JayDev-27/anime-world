/* global window,document,location */
// Used only by verify-cast-actions.mjs, against the Vite dev server.
import * as T from 'three/webgpu'
import { stage, bones } from '../src/shared/combat/stage.js'
import { prepareFighter, fighterModel } from '../src/shared/cast/playable.js'
import { lengthOf, strike } from '../src/shared/combat/poses.js'
import { kitFor } from '../src/shared/combat/kits.js'
import { untilAborted } from '../src/shared/realm-life.js'

const canvas = new T.WebGPURenderer({ antialias: true, forceWebGL: location.search.includes('gl') })
canvas.setSize(window.innerWidth, window.innerHeight)
document.body.append(canvas.domElement)
await canvas.init()
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.025, 90)
scene.background = new T.Color('#1a253d')
scene.fog = new T.FogExp2(0x1a253d, 0.042)
scene.add(new T.HemisphereLight(0xfffffe, 0xd3e0ff, 1.47))
const sun = new T.DirectionalLight(0xfff4e3, 1.86)
sun.position.set(-3, 7, 4)
scene.add(sun)
const glint = new T.DirectionalLight(0x859ffc, 1.5)
glint.position.set(1, 2, -3)
scene.add(glint)
const grid = new T.GridHelper(42, 42, 0x687bb0, 0x445470)
const ground = new T.Mesh(new T.PlaneGeometry(125, 125), new T.MeshBasicMaterial({ color: 0x263658 }))
ground.rotation.x = -Math.PI / 2
ground.position.y = -0.013
scene.add(ground, grid)
const scope = new globalThis.AbortController()
const fx = untilAborted(scope.signal, () => stage(scene, false))
const root = scene.getObjectByName('Combat effects')
let model, body

async function change(id) {
  fx.clear()
  model?.dispose()
  await prepareFighter(id)
  stick(fighterModel(id))
}
function stick(one) {
  model = one
  scene.add(one.actor)
  body = { root: one.actor, rig: bones(one.rig) }
  one.contact.visible = true
}
async function run(slot, view, step, capture) {
  const attack = kitFor(model.id)[slot]
  const name = slot ? attack.move : attack.move[step]
  const distance = attack.fly ? Math.min(attack.range * 0.56, 7.25) : attack.dash + attack.reach
  const from = new T.Vector3(0, 0, 0), to = new T.Vector3(0, 0, distance)
  const s = fx.play(attack, { from, to, yaw: 0, step, floor: () => 0 })
  const { actor, cm } = model
  const key = { charge: s.wind * 0.8, release: s.wind + (s.hit - s.wind) * 0.37,
    action: attack.fly ? s.wind + (s.hit - s.wind) * 0.83 : s.hit + 0.017, hit: s.hit + 0.14 }
  const time = key[capture] ?? Number(capture) * s.wind
  if (!Number.isFinite(time)) throw new Error('Unknown studio beat ' + capture)
  const h = Math.max(cm * 0.01, 0.61)
  const detail = view === 'detail' || view === 'profile'
  const close = view === 'front' || view === 'hands' || detail
  const focus = close || view === 'back' ? 0 : attack.fly ? 0.62 : 0.46
  const bearing = { front: -0.35, side: -1.34, back: 3.02, hands: -1.04, detail: -0.14, profile: -1.21 }[view]
  const look = new T.Vector3()
  let visible = 0
  for (let i = 0; i <= 10; i++) {
    const t = i * time / 10
    const dt = t - s.age
    const stride = T.MathUtils.smoothstep(t, s.wind * 0.22, s.hit) * attack.dash
    model.animate(dt, 0)
    const pose = strike(body.rig, name, t, lengthOf(name))
    actor.position.set(0, pose.lift, stride)
    actor.rotation.y = pose.spin * Math.PI * 2
    actor.updateMatrixWorld(true)
    const span = distance - stride
    const shift = attack.form && capture !== 'charge'
    const whole = attack.form === 'colossal' ? 10 : 7
    const overhead = attack.overhead && capture === 'charge' && !close
    const zoom = detail ? 0.32 * h : overhead ? 6.79 : shift ? whole * (close ? 0.97 : 1.39) : close ? h * 1.25 : view === 'back' ? h * 1.87 : Math.max(h * 1.65, span * 0.76 + (attack.fly ? s.radius * 0.61 : 0), s.radius * 1.27)
    look.set(0, h * (close ? 0.61 : 0.65), stride + span * focus)
    if (detail) {
      model.rig.head.getWorldPosition(look)
      look.y += 0.01 * h
      look.x -= 0.043 * h
    }
    if (overhead) look.set(0, 2.94, 0.41)
    if (shift) look.set(0, whole * (close ? 0.68 : 0.48), span * 0.61)
    camera.position.set(Math.sin(bearing) * zoom * 1.61, (view === 'back' ? 0.39 : 0.28) * zoom,
      Math.cos(bearing) * zoom * 1.61).add(look)
    camera.lookAt(look)
    fx.draw(dt, camera, body)
    actor.visible = !fx.hiding
    visible = Math.max(visible, root.children.filter((m) => m.visible).length)
    if (i === 10) canvas.render(scene, camera)
  }
  const stats = { visible, meshes: root.children.length, tip: s.tip.toArray(), hand: s.hand.toArray(),
    calls: canvas.info.render.drawCalls, triangles: canvas.info.render.triangles }
  fx.clear()
  if (fx.runs.size || root.children.length) throw new Error('Effect leak at ' + attack.id)
  actor.visible = true
  return stats
}
function close() {
  model?.dispose()
  scope.abort()
  canvas.dispose()
}
window.studio = { change, run, close, backend: canvas.backend.isWebGPUBackend ? 'webgpu' : 'webgl2' }
