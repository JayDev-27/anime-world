import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { random } from '../route.js'

// Tileable grain in world space. A second, broader pass breaks up large walls.
export function plaster(scene) {
  const rand = random(954)
  const bytes = Uint8Array.from({ length: 128 * 128 }, () => rand() * 256)
  const noise = new T.DataTexture(bytes, 128, 128, T.RedFormat)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipMapLinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  const lamps = { value: 0 }
  const material = scene.children.find(
    (m) => m.isInstancedMesh && m.userData.form === 'post',
  ).material
  // The shared building kit caches a tiled waterfront shader as "outside".
  // Give desert plaster its own program so draw order cannot put tiles on vaults.
  material.customProgramCacheKey = () => 'wind-plaster-v3'
  nodes.mineralPlaster(material, {lamps: lamps, sandNoise: { value: noise }})
  scene.traverse((mesh) => {
    if (
      mesh.isInstancedMesh &&
      [
        'vault',
        'reveal',
        'earthen',
        'lancet',
        'box',
        'shell',
        'post',
        'batter',
        'collar',
        'rotunda',
        'arch',
      ].includes(mesh.userData.form)
    )
      mesh.material = material
  })
  return lamps
}

export function flags(scene, k) {
  const cloth = new T.PlaneGeometry(0.78, 1.24, 3, 10).translate(0, -0.62, 0)
  const mat = new T.MeshLambertNodeMaterial({ side: T.DoubleSide })
  const mesh = new T.InstancedMesh(cloth, mat, 24)
  mesh.frustumCulled = false
  scene.add(mesh)
  for (let j = 0; j < 3; j++) {
    const z = 35 - j * 21
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 2.25,
        y = 5.3 + 0.019 * x * x
      mesh.setMatrixAt(j * 8 + i, new T.Matrix4().makeTranslation(x, y, z))
      mesh.setColorAt(
        j * 8 + i,
        new T.Color([0xa53527, 0xf6ce83, 0x176967][(j + i) % 3]),
      )
      k.beam(
        0x503227,
        [x - 1.125, 5.3 + 0.019 * (x - 1.125) ** 2, z],
        [x + 1.125, 5.3 + 0.019 * (x + 1.125) ** 2, z],
        0.025,
      )
    }
    for (const s of [-1, 1]) k.post(0x633a2a, s * 9, 3.5, z, 0.14, 7, 0.14)
  }
  const p = cloth.attributes.position
  return (t, strength) => {
    for (let i = 0; i < p.count; i++) {
      const f = -p.getY(i)
      p.setZ(
        i,
        f *
          (0.17 +
            strength * 0.33 +
            0.13 * Math.sin(5 * f - t * 0.004 + p.getX(i))),
      )
    }
    p.needsUpdate = true
  }
}
