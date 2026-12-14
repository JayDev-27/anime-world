import * as T from 'three'
import { buildVillage } from './village.js'
import { landscape } from './landscape.js'
import { sampleRoute } from './route.js'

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

  const phase = landscape(scene)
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
  function render(seconds) {
    const t = sampleRoute(seconds, camera.position, target)
    camera.lookAt(target)
    phase.value = t * Math.PI * 2
    sun.position.set(-32, 38 + 5 * Math.cos(phase.value), 16 + 25 * Math.sin(phase.value))
    renderer.render(scene, camera)
  }
  return { resize, render, renderer }
}
