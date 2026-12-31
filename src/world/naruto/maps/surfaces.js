import { foliage, release } from '../../black-clover/maps/surface-nodes.js'
import { onRealmExit } from '../../../shared/realm-life.js'
import * as N from 'three/tsl'
import { matrixOf } from '../../../render/materials.js'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { surface } from '../../../shared/surface.js'
export { noise, fbm, surface } from '../../../shared/surface.js'

export function materials() {
  const result = {}
  for (const key of ['earth', 'wood', 'tile', 'plaster', 'rock']) {
    const map = surface(key)
    const mat = new T.MeshStandardNodeMaterial({
      map,
      roughness: 0.88,
      vertexColors: false,
    })
    const repeat = { wood: 3, tile: 4, plaster: 5, rock: 10, earth: 10 }[key]
    surfaceFinish(mat, key, repeat)
    result[key] = mat
  }
  result.plain = new T.MeshLambertNodeMaterial()
  result.metal = new T.MeshStandardNodeMaterial({
    roughness: 0.48,
    metalness: 0.18,
  })
  result.window = new T.MeshStandardNodeMaterial({
    emissive: 0xffaa4f,
    emissiveIntensity: 0,
  })
  result.paper = new T.MeshStandardNodeMaterial({
    emissive: 0xb62505,
    emissiveIntensity: 0.62,
  })

  // Tree bark: plates split by vertical fissures that wander with height,
  // moss on the shaded north and upward faces and a darker, damp root.
  result.trunk = new T.MeshStandardNodeMaterial({ map: surface('bark'), roughness: 0.97 })
  nodes.bark(result.trunk)
  // The bark texture is already tiled around each stem. Use its height field
  // for fine relief without increasing the geometry of distant trees.
  result.trunk.bumpMap = result.trunk.map
  result.trunk.bumpScale = 0.026
  result.trunk.customProgramCacheKey = () => 'trunk'
  result.leaf = new T.MeshLambertNodeMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    alphaToCoverage: true,
  })
  // Shadows use the same blade outline as the visible leaf.
  result.leafDepth = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
  })

  result.cover = { value: 0 }
  result.breeze = { value: 0 }
  result.sprays = foliage(result.breeze)
  onRealmExit(release)
  result.sunDir = { value: new T.Vector3(-0.6, 0.6, 0.5).normalize() }
  // Layered sway and leaf flutter, a colour shift per plant, darker inner
  // foliage and sunlight scattered through leaves seen against the sun.
  const wind = { cover: result.cover, breeze: result.breeze, sunDir: result.sunDir }
  nodes.leafWind(result.leaf, wind)
  // Only the folded blades use alpha-to-coverage. Grass, petals and the
  // solid triangles in distant crowns still get wind, tip light and shadows
  // while allowing early depth rejection on tile-based GPUs.
  const opaque = () => new T.MeshLambertNodeMaterial({ side: T.DoubleSide, vertexColors: true })
  result.leafSolid = nodes.leafWind(opaque(), wind, false, false)
  result.leafCrown = nodes.leafWind(opaque(), wind, false, true)

  return result
}

// Preserve grain on grazing surfaces. Mix macro wear with smaller aggregate
// in world units so adjacent street sections agree at their boundaries.

export function groundFinish(material, base = N.materialColor) {
  const point = N.positionWorld.xz
  const fine = N.mat2(0.774, 0.633, -0.633, 0.774).mul(point)
  const map = N.materialReference('map', 'texture')
  const grains = map.sample(fine.mul(0.61)).r
  const wear = map.sample(point.mul(0.058)).r
  const brightness = grains.mul(0.81).add(wear.mul(0.41)).add(0.26).clamp(0.56, 1.36)
  const tint = N.mix(
    N.vec3(0.97, 0.95, 0.86),
    N.vec3(1.09, 1.04, 1),
    N.smoothstep(0.45, 0.83, wear),
  )
  material.colorNode = N.vec4(base.rgb.mul(tint).mul(brightness), base.a)
}

function surfaceFinish(material, key, repeat) {
  // Preserve physical grain size across differently scaled walls and beams.
  const coords = N.Fn((builder) => {
    if (!builder.object.isInstancedMesh) return N.uv()
    const matrix = matrixOf()
    const face = N.normalGeometry.abs()
    const depth = matrix[2].xyz.length()
    const width = face.x.greaterThan(0.9).select(depth, matrix[0].xyz.length())
    const height = face.y.greaterThan(0.9).select(depth, matrix[1].xyz.length())
    return N.uv().mul(N.vec2(width, height)).div(repeat)
  })().toVarying()
  const map = N.materialReference('map', 'texture')
  const pigment = map.sample(coords).mul(N.vec4(N.materialReference('color', 'color'), 1))
  if (key === 'earth') groundFinish(material, pigment)
  else if (key === 'wood' || key === 'plaster') {
    const soot = map.sample(coords.mul(N.vec2(4, 0.7))).r
    material.colorNode = N.vec4(pigment.rgb.mul(soot.mul(0.52).add(0.64)), pigment.a)
  } else material.colorNode = pigment
}
