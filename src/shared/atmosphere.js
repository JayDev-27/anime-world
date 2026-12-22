import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { surface } from './surface.js'

import { lightLevels } from '../render/daylight.ts'

export function backdrop(scene, light, clock, cover = { value: 0 }, climate = 'mild') {
  const uniforms = {
    clock,
    night: { value: 0 },
    cover,
    clouds: { value: surface('sky') },
    dusk: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 40, 24),
    nodes.daylightSky({ side: T.BackSide, depthWrite: false, uniforms }, light, climate),
  )
  sky.name = 'High cloud and sky'
  sky.frustumCulled = false
  sky.renderOrder = 100
  scene.add(sky)
  return uniforms
}

export function atmosphere({ scene, mat }) {
  const light = new T.DirectionalLight()
  const sky = backdrop(scene, light, mat.breeze, mat.cover)
  const hemi = new T.HemisphereLight(0xfffaff, 0xeac0a1)
  light.castShadow = true
  Object.assign(light.shadow.camera, {
    left: -278,
    right: 278,
    bottom: -258,
    top: 258,
    near: 2,
    far: 800,
  })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.set(4096, 4096)
  light.shadow.normalBias = 0.068
  light.shadow.bias = -0.00013
  light.shadow.radius = 1.6
  light.target.position.z = -34
  scene.add(hemi, light, light.target)
  return (dusk) => {
    scene.fog = new T.Fog(dusk ? 0xcc8a70 : 0x93b7cd, dusk ? 19 : 38, dusk ? 510 : 615)
    light.color.set(dusk ? 0xff9858 : 0xffe5c1)
    light.position.set(-259, dusk ? 109 : 309, dusk ? 118 : 217)
    const exposure = dusk ? lightLevels.sunset : lightLevels.grove
    light.intensity = exposure.key
    hemi.color.set(dusk ? 0xb3baff : 0xcde3ff)
    hemi.groundColor.set(dusk ? 0x9c6864 : 0xf2c69a)
    hemi.intensity = exposure.fill
    sky.dusk.value = Number(dusk)
  }
}
