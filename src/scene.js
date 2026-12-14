import * as T from 'three'
import { buildVillage } from './village.js'
import { landscape } from './landscape.js'
import { sampleRoute } from './route.js'
import { createStream } from './stream.js'
import { eyeHeight } from './walk.js'
import { rooms } from './districts.js'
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
  const ambient = new T.HemisphereLight(0xfff9ef, 0xa6c0ff, 1.65)
  scene.add(sun, ambient)
  const lamps = rooms.map(({ z }) => {
    const lamp = new T.PointLight(0xffc07c, 0, 5.5)
    lamp.position.set(15.6, 3.6, z)
    scene.add(lamp)
    return lamp
  })
  const door = new T.PointLight(0xff8c43, 0, 5)
  door.position.set(11.2, 3.28, 1.7)
  scene.add(door)

  const updateSky = landscape(scene)
  const stream = createStream(scene)
  scene.add(sun.target)
  const lightVillage = buildVillage(scene, material === 'lambert'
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
  function draw(phase, walking = false, dusk = false) {
    const fov = walking ? 64 : 48
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    lightVillage(dusk)
    for (const lamp of lamps) lamp.intensity = dusk ? 10 : 6
    door.intensity = dusk ? 8 : 0
    ambient.color.setHex(dusk ? 0x999be0 : 0xfff9ef)
    ambient.groundColor.setHex(dusk ? 0xc78b9e : 0xa6c0ff)
    ambient.intensity = dusk ? 1.05 : 1.65
    sun.color.setHex(dusk ? 0xff9353 : 0xffe3b8)
    sun.intensity = dusk ? 1.85 : 2.55
    camera.lookAt(target)
    if (dusk) sun.position.set(-46, 11, -16).add(sun.target.position)
    else if (walking) sun.position.set(-20, 48, 12).add(sun.target.position)
    else sun.position.set(-32, 38 + 5 * Math.cos(phase), 16 + 25 * Math.sin(phase)).add(sun.target.position)
    updateSky(camera.position, phase, dusk, walking ? sun.position : null)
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

  function renderWalk({ x, y, z, yaw, pitch }, dusk, seconds) {
    camera.position.set(x, y + eyeHeight, z)
    target.set(x + Math.sin(yaw), camera.position.y + Math.tan(pitch), z - Math.cos(yaw))
    sun.target.position.set(0, 0, 0)
    stream.update(sun.target.position)
    draw(seconds, true, dusk)
  }

  return { resize, render, renderTrail, renderWalk, renderer, stream }
}
