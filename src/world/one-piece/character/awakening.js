import * as T from 'three/webgpu'
import { mounted } from '../../../shared/cast/anchors.js'
import { portrait } from '../../../shared/cast/portrait.js'
import { captain } from './captain.js'
import fit from './captain-fit.json' with { type: 'json' }

const active = new WeakMap()
const { sin, cos, PI } = Math

// The original hat, its lining and the radiating stitches are part of both
// skinned passes. Rebind them together to the back, keeping their normals.
function dress(costume) {
  const g = costume.geometry.clone()
  const { color, position, normal, lineWidth, skinIndex, skinWeight } = g.attributes
  const bones = costume.skeleton.bones
  const chest = bones.findIndex((b) => b.name === 'Chest')
  const n = new T.Vector3()
  const c = new T.Color()
  const white = new T.Color(0xfffaff)
  const shade = new T.Color(0xb7b8df)
  const silk = new T.Color(0x8f4cce)
  // captain.js lays down the two doubled Morphora patches in order, then
  // the hand-stitched rim. Use the source count instead of a mesh offset.
  const hairCount = fit.hair.vertices.length / 2
  let patchIndex = 0
  const tilt = -1.58
  for (let i = 0; i < position.count; i++) {
    const bone = bones[skinIndex.getX(i)].name
    c.fromBufferAttribute(color, i)
    const patch = Math.abs(lineWidth.getX(i) - 0.56) < 0.001
    if (bone === 'Head') {
      const brim = patch
        ? patchIndex++ >= hairCount
        : Math.hypot(position.getX(i), position.getZ(i)) > 0.18
      if (brim) {
        const y = position.getY(i) - 1.67
        const z = position.getZ(i)
        position.setY(i, 1.218 + y * cos(tilt) - z * sin(tilt))
        position.setZ(i, -0.19 + y * sin(tilt) + z * cos(tilt))
        n.fromBufferAttribute(normal, i)
        normal.setXYZ(i, n.x, n.y * cos(tilt) - n.z * sin(tilt), n.z * cos(tilt) + n.y * sin(tilt))
        skinIndex.setXYZW(i, chest, 0, 0, 0)
        skinWeight.setXYZW(i, 1, 0, 0, 0)
        continue
      }
      if (!patch && c.r > 0.15) continue
      c.copy(shade).lerp(white, T.MathUtils.smoothstep(position.getY(i), 1.47, 1.68))
    } else if (bone === 'Hips' && patch) {
      c.copy(silk).multiplyScalar(0.62 + color.getY(i))
    } else if ((bone === 'Hips' || bone.endsWith('UpperLeg')) && c.b > c.r) {
      c.copy(shade).lerp(white, Math.min(1, color.getZ(i) * 2.28))
    } else if ((bone === 'Chest' || bone.endsWith('UpperArm')) && c.r > c.g * 6 && c.b > c.g) {
      // The healed scar, gold buttons and skin all have more green than blue.
      c.copy(shade).lerp(white, Math.min(1, color.getX(i) * 1.43))
    } else continue
    color.setXYZ(i, c.r, c.g, c.b)
  }
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}

// Keep the existing texture object: both the gallery blink and the field
// speech shader reference it directly. Only its backing canvas changes.
function grin(map, battle) {
  if (!map?.image) return
  const source = map.image
  const atlas = portrait({
    ...captain,
    battle,
    face: { ...captain.face, iris: 0xd9365c, size: 9, teeth: 21, mouth: 48, smile: 17, brow: 0 },
    paint(tools, layer) {
      captain.paint(tools, layer)
      if (layer !== 'over') return
      const { ctx, line } = tools
      for (const s of [-1, 1]) {
        ctx.save()
        ctx.scale(s, 1)
        const curl = 'M19 -26 Q36 -35 56 -31 C80 -28 77 -48 65 -43 C59 -40 62 -35 66 -36'
        line(curl, '#5e4757', 6.6)
        line(curl, '#fffcff', 4.8)
        ctx.restore()
      }
    },
  })
  map.image = atlas.image
  map.needsUpdate = true
  atlas.dispose()
  return () => {
    map.image = source
    map.needsUpdate = true
  }
}

// One draw per independently swaying section. The moving spine is given
// in millimetres and each knot has its own radius, from a puff to a wisp.
function plume(parent, name, paths, material, layers) {
  const points = [],
    colors = [],
    indices = []
  const sides = 10
  const wave = name.endsWith('mantle') ? 0.102 : 0.036
  const cool = new T.Color(0xbabde8)
  const pearl = new T.Color(0xfffdff)
  const color = new T.Color()
  const across = new T.Vector3(),
    binormal = new T.Vector3(),
    tangent = new T.Vector3()
  const direction = new T.Vector3(),
    center = new T.Vector3()
  // Sample directly between the knots. Carry each ring's frame forward so
  // a returning curl keeps its orientation, with no duplicated seam normals.
  for (const path of paths) {
    const knots = path.map(([x, y, z]) => new T.Vector3(x, y, z).multiplyScalar(0.001))
    const curve = new T.CatmullRomCurve3(knots)
    const count = (knots.length - 1) * 5
    for (let i = 0; i <= count; i++) {
      const t = i / 5
      const j = Math.min(path.length - 2, Math.floor(t))
      const r = T.MathUtils.lerp(path[j][3], path[j + 1][3], t - j) / 1000
      curve.getPoint(i / count, center)
      curve.getTangent(i / count, tangent)
      if (!i) {
        if (Math.abs(tangent.z) < 0.85) across.set(0, 0, 1)
        else across.set(1, 0, 0)
      }
      binormal.crossVectors(tangent, across).normalize()
      across.crossVectors(binormal, tangent)
      const base = points.length / 3
      for (let k = 0; k < sides; k++) {
        const a = (k * 2 * PI) / sides
        direction.copy(across).multiplyScalar(cos(a)).addScaledVector(binormal, sin(a))
        color.copy(cool).lerp(pearl, Math.min(1, 0.7 + direction.y * 0.33 + (i / count) * 0.1))
        colors.push(color.r, color.g, color.b)
        const ripple = sin(t * 6.28 + direction.z * 1.7) + 0.48 * cos(t * 4.35 + direction.x * 2.9)
        direction.multiplyScalar(r * (1 + wave * ripple)).add(center)
        points.push(direction.x, direction.y, direction.z)
        if (i) {
          const u = base + k,
            v = base + ((k + 1) % sides)
          indices.push(u - sides, v - sides, u, u, v - sides, v)
        }
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(geometry, material)
  mesh.name = name
  mesh.layers.mask = layers
  parent.add(mesh)
  return mesh
}

function crown() {
  const locks = []
  for (let j = 0; j < 13; j++) {
    const a = (j * PI * 2) / 13
    const height = 225 + sin(j * 4.8) * 30 - 42 * cos(a)
    const lock = (r, y, shift, w) => [
      r * sin(a) + shift * cos(a),
      y,
      r * cos(a) - shift * sin(a),
      w,
    ]
    locks.push([
      lock(62, 121, 0, 24),
      lock(100, 147, -10, 47),
      lock(119, height - 12, 5, 39),
      lock(141, height + 22, 27, 24),
      lock(159, height + 37, 17, 14),
      lock(164, height + 64, -6, 0.6),
    ])
  }
  locks.push(
    [
      [-13, 147, -35, 45],
      [-39, 225, -43, 75],
      [12, 274, -38, 60],
      [53, 321, -36, 33],
      [27, 374, -39, 1],
    ],
    [
      [-49, 129, 81, 32],
      [-14, 193, 101, 51],
      [51, 231, 79, 46],
      [39, 279, 58, 30],
      [-10, 291, 61, 19],
      [-21, 266, 62, 8],
      [-5, 259, 75, 1],
    ],
    [
      [-85, 126, 73, 19],
      [-68, 184, 112, 35],
      [-92, 228, 88, 33],
      [-85, 261, 58, 19],
      [-45, 291, 37, 1],
    ],
    [
      [27, 139, -86, 30],
      [57, 184, -121, 48],
      [25, 225, -134, 39],
      [-4, 263, -131, 31],
      [14, 285, -105, 1],
    ],
  )
  return locks
}

function mantle() {
  return [
    [
      [0, 535, -255, 43],
      [167, 565, -232, 50],
      [232, 653, -176, 55],
      [317, 657, -127, 58],
      [369, 566, -66, 50],
      [345, 474, 86, 50],
      [290, 430, 151, 44],
      [217, 452, 174, 37],
      [215, 512, 174, 29],
      [253, 522, 180, 22],
      [265, 498, 183, 12],
      [253, 491, 185, 1],
    ],
    [
      [274, 449, 143, 18],
      [339, 439, 145, 38],
      [414, 475, 122, 45],
      [450, 542, 54, 31],
      [433, 592, 24, 22],
      [445, 631, 15, 1],
    ],
    [
      [302, 639, -139, 34],
      [356, 656, -144, 39],
      [385, 701, -134, 30],
      [367, 735, -129, 14],
      [330, 747, -124, 1],
    ],
    [
      [393, 464, 95, 21],
      [454, 461, 20, 34],
      [470, 408, -51, 35],
      [442, 328, -71, 27],
      [425, 254, -54, 18],
      [453, 209, -73, 10],
      [495, 207, -84, 1],
    ],
    [
      [93, 546, -251, 23],
      [155, 596, -254, 44],
      [194, 686, -226, 30],
      [181, 736, -193, 1],
    ],
  ]
}

export function gearFive(actor) {
  const root = mounted(actor)?.actor ?? actor?.actor ?? actor
  const model = root?.name === captain.id ? root : root?.getObjectByName?.(captain.id)
  const costume = model?.getObjectByName('Costume')
  const ink = model?.getObjectByName('Ink')
  if (!costume || !ink) return
  active.get(model)?.dispose()
  const head = model.getObjectByName('Head')
  const chest = model.getObjectByName('Chest')
  const original = costume.geometry
  const transformed = dress(costume)
  const restoreFace = grin(costume.material.map, !!model.getObjectByName('Jaw'))
  costume.geometry = ink.geometry = transformed
  const material = new T.MeshLambertNodeMaterial({
    vertexColors: true,
    emissive: 0x645e78,
    emissiveIntensity: 0.45,
  })
  const layers = costume.layers.mask
  const locks = plume(head, 'Gear 5 · crown', crown(), material, layers)
  const right = plume(chest, 'Gear 5 · mantle', mantle(), material, layers)
  const left = right.clone()
  left.scale.x = -1
  chest.add(left)
  const smoke = [left, right]
  const form = {
    update(elapsed, dt, slot = -1, phase = 0) {
      if (active.get(model) !== form) return
      const beat = sin(elapsed * 6.3)
      const lift = slot < 0 ? 0 : sin(PI * phase) ** 2
      locks.rotation.z = sin(elapsed * 3.5) * 0.036 + lift * 0.053
      locks.scale.y = 1 + 0.032 * beat + lift * 0.12
      material.emissiveIntensity = 0.48 + 0.11 * beat + lift * 0.63
      for (let i = 0; i < smoke.length; i++) {
        const twist = sin(elapsed * 3.8 + i * 1.6)
        const wisp = smoke[i]
        wisp.position.y = 0.012 * twist + lift * (0.01 + 0.009 * slot)
        wisp.rotation.y = 0.032 * twist
        wisp.scale.x = (i ? 1 : -1) * (1 + 0.026 * beat + lift * (0.08 + 0.034 * slot))
        wisp.scale.z = 1 + 0.04 * twist
      }
    },
    dispose() {
      if (active.get(model) !== form) return
      active.delete(model)
      for (const mesh of [locks, ...smoke]) mesh.removeFromParent()
      locks.geometry.dispose()
      right.geometry.dispose()
      material.dispose()
      costume.geometry = ink.geometry = original
      transformed.dispose()
      restoreFace?.()
    },
  }
  active.set(model, form)
  return form
}
