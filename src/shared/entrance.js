import * as T from 'three/webgpu'
import {
  attribute,
  cameraWorldMatrix,
  cos,
  float,
  fract,
  mix,
  mx_noise_float,
  positionGeometry,
  positionWorld,
  sin,
  smoothstep,
  time,
  uniform,
  uv,
  vec3,
  vec4,
} from 'three/tsl'
import { preferences } from '../entry/settings.js'
import { foley } from './sound.ts'

// Changing who you play. A shell of light covers the old body, the new one
// takes its place inside it, and the light burns away from the feet up.
const tone = uniform(new T.Color('#ffffff'))
const base = uniform(0)
const cover = uniform(0)
const edge = uniform(-1)
const pulse = uniform(0)

function lit() {
  const m = new T.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
  })
  m.fog = false
  return m
}
const shell = lit()
{
  const height = positionWorld.y.sub(base)
  const grain = mx_noise_float(positionWorld.mul(9).add(vec3(0, time.mul(-1.6), 0))).mul(0.17)
  const line = height.add(grain).sub(edge)
  const left = smoothstep(0, 0.09, line)
  const seam = smoothstep(-0.16, 0, line).mul(float(1).sub(smoothstep(0, 0.13, line)))
  shell.colorNode = mix(tone, vec3(1), left.mul(0.5)).mul(left.mul(2.1).add(seam.mul(1.8)))
  shell.opacityNode = cover
  shell.polygonOffset = true
  shell.polygonOffsetFactor = -1
  shell.polygonOffsetUnits = -1
}
const ringPaint = lit()
{
  const r = uv().sub(0.5).length().mul(2)
  const wave = r.sub(pulse.mul(0.92))
  const band = smoothstep(-0.16, 0, wave).mul(float(1).sub(smoothstep(0, 0.035, wave)))
  const glow = float(1)
    .sub(smoothstep(0, 0.62, r))
    .mul(0.42)
  ringPaint.colorNode = mix(tone, vec3(1), band.mul(0.45))
  ringPaint.opacityNode = band.add(glow).mul(float(1).sub(pulse).pow(1.4))
}
const columnPaint = lit()
{
  const up = uv().y
  const streak = smoothstep(0.35, 1, sin(uv().x.mul(56.5)).mul(0.5).add(0.5))
  columnPaint.side = T.DoubleSide
  columnPaint.colorNode = tone
  columnPaint.opacityNode = float(1)
    .sub(up)
    .pow(2.2)
    .mul(streak.mul(0.34).add(0.1))
    .mul(float(1).sub(pulse).pow(1.7))
}
// Every mote keeps its own path. One draw call moves all of them on the GPU.
const motePaint = lit()
{
  const seed = attribute('seed', 'vec3')
  const spot = uv().sub(0.5).length().mul(2)
  const core = float(1)
    .sub(smoothstep(0, 1, spot))
    .pow(2.4)
  const life = fract(seed.x.mul(0.4)).add(0.6)
  const age = pulse.div(life).min(1)
  motePaint.colorNode = mix(tone, vec3(1), core.mul(0.7)).mul(1.5)
  // Drift up and out on a slow spiral, always facing the camera.
  const turn = seed.x.mul(6.283).add(pulse.mul(seed.y.sub(0.5)).mul(2.6))
  const out = pulse.mul(seed.z.mul(1.05).add(0.35)).add(0.3)
  const rise = seed.y
    .mul(1.35)
    .add(pulse.mul(seed.x.mul(0.9).add(0.35)))
    .add(0.15)
  const size = seed.z.mul(seed.z).mul(0.12).add(0.035)
  const flat = (axis) => cameraWorldMatrix.mul(vec4(axis, 0)).xyz
  motePaint.positionNode = vec3(cos(turn).mul(out), rise, sin(turn).mul(out))
    .add(flat(vec3(1, 0, 0)).mul(positionGeometry.x.mul(size)))
    .add(flat(vec3(0, 1, 0)).mul(positionGeometry.y.mul(size)))
  motePaint.opacityNode = core.mul(float(1).sub(age).pow(1.2)).mul(smoothstep(0, 0.06, age))
}
const count = 46
let set
function props() {
  if (set) return set
  const group = new T.Group()
  group.name = 'Entrance light'
  const ring = new T.Mesh(new T.PlaneGeometry(3.6, 3.6).rotateX(-Math.PI / 2), ringPaint)
  ring.position.y = 0.05
  const column = new T.Mesh(new T.CylinderGeometry(0.62, 0.46, 2.7, 40, 1, true), columnPaint)
  column.position.y = 1.36
  const card = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  card.instanceCount = count
  const motes = new T.Mesh(card, motePaint)
  const seeds = Float32Array.from({ length: count * 3 }, Math.random)
  card.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 3))
  group.add(ring, column, motes)
  group.traverse((node) => {
    node.frustumCulled = false
    node.renderOrder = 12
  })
  return (set = group)
}

const shells = new Set()
const made = new WeakMap()
function clear() {
  for (const node of shells) node.removeFromParent()
  shells.clear()
}
function wrap(model) {
  const found = []
  model.traverseVisible((node) => {
    if (node.isMesh && !node.isInstancedMesh && !shells.has(node)) found.push(node)
  })
  for (const node of found) {
    let skin = made.get(node)
    if (skin?.geometry !== node.geometry) skin = undefined
    if (skin) {
      /* Fitted on an earlier switch */
    } else if (node.isSkinnedMesh) {
      skin = new T.SkinnedMesh(node.geometry, shell)
      skin.bind(node.skeleton, node.bindMatrix)
    } else skin = new T.Mesh(node.geometry, shell)
    if (node.morphTargetInfluences) {
      skin.morphTargetInfluences = node.morphTargetInfluences
      skin.morphTargetDictionary = node.morphTargetDictionary
    }
    made.set(node, skin)
    skin.frustumCulled = false
    skin.renderOrder = 11
    skin.layers.mask = node.layers.mask
    node.add(skin)
    shells.add(skin)
  }
}

let run = 0
function play(ms, draw) {
  const id = ++run
  return new Promise((done) => {
    const start = performance.now()
    const frame = (now) => {
      if (id !== run) return done(false)
      const t = Math.min(1, Math.max(0, (now - start) / ms))
      draw(t)
      if (t < 1) requestAnimationFrame(frame)
      else done(true)
    }
    requestAnimationFrame(frame)
  })
}
const spot = new T.Vector3()
function aim(bodies, color) {
  const body = bodies.find((b) => b?.parent)
  if (!body) return null
  body.getWorldPosition(spot)
  base.value = spot.y
  tone.value.set(color)
  return body
}

// Draw everything once with no visible light. See `wings`.
export function rehearse(bodies, stage) {
  if (!preferences.flashes) return () => {}
  cover.value = 0
  pulse.value = 1
  for (const body of bodies) wrap(body)
  const group = props()
  stage.add(group)
  return () => {
    group.removeFromParent()
    clear()
  }
}

// Resolves when the old body is fully covered.
export async function depart(bodies, color) {
  if (!preferences.flashes || !aim(bodies, color)) return
  clear()
  edge.value = -1
  cover.value = 0
  for (const body of bodies) wrap(body)
  await play(130, (t) => (cover.value = t * t))
}

export async function emerge(bodies, color) {
  clear()
  const body = aim(bodies, color)
  if (!body) return
  foley('switch')
  if (!preferences.flashes) return
  for (const one of bodies) wrap(one)
  cover.value = 1
  let scene = body
  while (scene.parent) scene = scene.parent
  const group = props()
  scene.add(group)
  const done = await play(780, (t) => {
    body.getWorldPosition(spot)
    base.value = spot.y
    group.position.copy(spot)
    const rise = Math.min(1, t / 0.66)
    edge.value = -0.25 + 2.55 * (1 - (1 - rise) ** 1.8)
    cover.value = 1 - Math.max(0, (t - 0.55) / 0.45)
    pulse.value = 1 - (1 - t) ** 1.7
  })
  // A newer change owns the light now.
  if (!done) return
  group.removeFromParent()
  clear()
}
