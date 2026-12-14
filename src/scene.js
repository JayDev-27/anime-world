import * as T from 'three'
import { buildVillage } from './village.js'
import { landscape } from './landscape.js'
import { sampleRoute } from './route.js'
import { createStream } from './stream.js'
import { updateTrail } from './trail.js'

export function createScene({ material = 'standard', shadowSize = 2048 } = {}) {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(48, 1, 0.08, 450)
  const target = new T.Vector3()
  const sun = new T.DirectionalLight(0xffe3b8, 2.55)
  sun.castShadow = true
  sun.shadow.mapSize.set(shadowSize, shadowSize)
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 105 })
  sun.shadow.normalBias = 0.035
  sun.shadow.bias = -0.0002
  scene.add(sun, new T.HemisphereLight(0xfff9ef, 0xa6c0ff, 1.65))

  const updateSky = landscape(scene)
  const stream = createStream(scene)
  scene.add(sun.target)
  buildVillage(scene, material === 'lambert'
    ? new T.MeshLambertMaterial({ flatShading: true })
    : new T.MeshStandardMaterial({ flatShading: true, roughness: 0.91 }))
  const renderer = new T.WebGLRenderer({ antialias: true })
  renderer.shadowMap.enabled = true
  document.body.append(renderer.domElement)

  function resize(width, height) {
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
  }
  function draw(phase) {
    camera.lookAt(target)
    updateSky(camera.position, phase)
    sun.position.set(-32, 38 + 5 * Math.cos(phase), 16 + 25 * Math.sin(phase)).add(sun.target.position)
    renderer.render(scene, camera)
  }

  function render(seconds) {
    const t = sampleRoute(seconds, camera.position, target)
    // The village tour is contained within a single small district.
    sun.target.position.set(0, 0, 0)
    stream.update(sun.target.position)
    draw(t * Math.PI * 2)
  }

  function renderTrail(seconds) {
    const pose = updateTrail(stream, seconds)
    const { x, y, z, yaw, pitch } = pose
    camera.position.set(x, y, z)
    target.set(x + Math.sin(yaw), y + pitch, z - Math.cos(yaw))
    sun.target.position.set(x, y - 2, z)
    draw(0.7)
    return pose
  }

  return { resize, render, renderTrail, renderer, stream }
}
