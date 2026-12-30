import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { surface, shapeHand } from './hand-fit.js'

const { smoothstep } = T.MathUtils

// On the supplied mesh the space between brows and fringe is 39 mm.
export function hundredSeal(head) {
  const mark = new T.BufferGeometry()
  mark.setAttribute('position', new T.Float32BufferAttribute([
    0, 0.112, 0.0878, -0.0064, 0.101, 0.0875, 0, 0.089, 0.0869, 0.0064, 0.101, 0.0875,
  ], 3))
  mark.setIndex([0, 1, 2, 0, 2, 3])
  const seal = new T.Mesh(mark, new T.MeshBasicMaterial({ color: 0x673680 }))
  seal.name = 'Strength of a Hundred'
  seal.visible = false
  head.add(seal)
  return seal
}

// A printed white circle follows the back of the vest. Use coordinates
// before skinning so the ink bends with the cloth through every pose.
export function vestPrint(color) {
  const p = N.positionGeometry
  const q = p.xy.sub(N.vec2(0, 1.157))
  const edge = N.abs(N.length(q).sub(0.039))
  const aa = N.clamp(N.fwidth(edge), 0.00035, 0.004)
  const ring = N.float(1).sub(N.smoothstep(N.float(0.005).sub(aa), aa.add(0.005), edge))
  const back = N.float(1).sub(N.step(-0.066, p.z))
  return N.mix(color, N.color(0xfff6eb), ring.mul(back))
}

function sleeve(shape, s) {
  const side = s > 0 ? 'Left' : 'Right'
  const upper = side + 'UpperArm', fore = side + 'LowerArm'
  const skin = 0xffdaca
  // The source wraps straddle the torso in bind space. Fit each turn
  // in the bone's local frame so none of it follows the spine.
  // Tuck the high point of the deltoid underneath the armhole.
  shape.section(upper, skin, [
    [44, 1, 1, -s * 36], [39, 22, 32, -s * 29], [31, 34, 41, -s * 22],
    [21, 42, 48, -s * 15], [9, 46, 50, -s * 10], [-5, 47, 50, -s * 6],
    [-23, 44, 48, -s * 3], [-46, 40, 44], [-81, 37, 41],
    [-127, 37, 40, 0, 2], [-167, 34, 37, 0, 2], [-201, 31, 34],
    [-231, 30, 31], [-253, 29, 31, 0, -2], [-267, 27, 27, 0, -2],
    [-279, 20, 20, 0, -2], [-284, 1, 1, 0, -2],
  ], 22)
  shape.section(fore, skin, [
    [26, 1, 1], [20, 17, 17], [11, 26, 26], [-4, 29.5, 31],
    [-24, 32, 34], [-48, 33, 35], [-77, 31, 34],
    [-124, 27, 30], [-163, 23, 26], [-199, 20, 25], [-236, 18, 24],
    [-245, 14, 19],
  ], 20)
  if (s > 0) {
    shape.section(upper, 0xdaafb3, [
      [-194, 30, 33], [-196, 35, 37], [-238, 33, 35], [-255, 31, 34], [-259, 28, 31],
    ])
    for (let j = 0; j < 4; j++) {
      const y = -198 - 14 * j, r = 35.3 - j * 0.8
      shape.section(upper, 0xbd929b, [[y, r, r + 2], [y - 1.7, r, r + 2]])
    }
    shape.section(fore, 0xe5babc, [
      [4, 28, 29], [-1, 33, 35], [-26, 35.5, 37], [-52, 36, 38], [-57, 31, 33],
    ])
    shape.section(fore, 0xc099a1, [[-21, 35.8, 37.4], [-24, 35.9, 37.6]])
  }
  shape.section(fore, 0x41323f, [[-199, 21, 26], [-201, 26, 30], [-224, 25, 30],
    [-240, 23, 30], [-244, 19, 23]])
  shape.section(fore, 0x65505c, [[-204, 26.5, 30.7], [-207, 26.4, 30.6]])
  shapeHand(shape, s, skin, true)
}

// Keep one Morphora draw and one ink pass. This pass runs on the source
// once before SkeletonUtils clones it for the gallery, party and story.
export function fitSakura(scene) {
  const mesh = scene.getObjectByName('cloth')
  if (!mesh?.isSkinnedMesh || mesh.geometry.userData.fittedGloves) return
  const { geometry: g, skeleton } = mesh
  const { position, color, skinIndex } = g.attributes
  const names = skeleton.bones.map(b => b.name)
  const head = names.indexOf('Head')
  const headY = skeleton.boneInverses[head].clone().invert().elements[13]
  const limbs = names.map(name => /^(Left|Right)(UpperArm|LowerArm|Hand)$|^[LR](Thumb|Index|Middle|Ring|Little)\d$/.test(name))
  const removed = new Uint8Array(position.count)
  const chin = []
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    const joint = skinIndex.getX(i)
    if (limbs[joint] || x > 0.16 && y > 0.944 && y < 1.07) removed[i] = 1
    // Drop the pouch, lid and clasp together on the existing thigh wraps.
    // The relaxed middle finger used to disappear through the lid.
    if (names[joint] === 'RightUpperLeg' && x < -0.14 && y > 0.55 && y < 0.7)
      position.setY(i, y - 0.027)
    // Round the cut edge of the vest between the shoulder and armpit.
    const edge = Math.abs(x)
    if (edge > 0.071 && edge < 0.115 && y > 1.126 && y < 1.221 &&
      color.getX(i) > 0.48 && color.getY(i) < 0.25 && color.getZ(i) < 0.31) {
      const spread = smoothstep(edge, 0.071, 0.094)
      position.setX(i, Math.sign(x) * (edge + (0.103 - edge) * spread * 0.74))
      position.setZ(i, z * (1 + 0.16 * spread))
    }
    if (joint !== head) continue
    // Suppress only the inflated outline of the metal plate and band.
    if (color.getW(i) && y > headY) color.setW(i, 0)
    if (color.getX(i) < 0.97 || color.getY(i) < color.getZ(i) || z < -0.06) continue
    const lift = 1 - smoothstep(y - headY, -0.036, -0.003)
    if (lift <= 0) continue
    const width = 1 + 0.37 * lift * lift
    position.setXYZ(i, x * width, y + 0.0056 * lift ** 2, z + 0.0015 * lift)
    chin.push(i)
  }
  const shape = surface(skeleton)
  for (const s of [-1, 1]) sleeve(shape, s)
  const arms = shape.geometry()
  const indices = []
  const faces = g.index.array
  const keep = new Int32Array(position.count).fill(-1)
  let count = 0
  for (let i = 0; i < faces.length; i += 3) {
    if (removed[faces[i]] || removed[faces[i + 1]] || removed[faces[i + 2]]) continue
    for (let j = i; j < i + 3; j++) {
      const k = faces[j]
      if (keep[k] < 0) keep[k] = count++
      indices.push(keep[k])
    }
  }
  for (const i of arms.index.array) indices.push(count + i)
  for (const [key, old] of Object.entries(g.attributes)) {
    const attr = arms.attributes[key]
    const merged = new T.BufferAttribute(new old.array.constructor(
      (count + attr.count) * old.itemSize), old.itemSize, old.normalized)
    // The GLB pads each normal to four bytes. Read the authored stride
    // before compacting to three channels.
    for (let i = 0; i < keep.length; i++) if (keep[i] >= 0) {
      if (old.isInterleavedBufferAttribute) merged.setXYZ(keep[i], old.getX(i), old.getY(i), old.getZ(i))
      else merged.copyAt(keep[i], old, i)
    }
    for (let i = 0; i < attr.count; i++) {
      if (key === 'color') {
        // The slim GLB stores square-root linear color in the RGB bytes.
        merged.setXYZW(count + i, Math.sqrt(attr.getX(i)), Math.sqrt(attr.getY(i)), Math.sqrt(attr.getZ(i)), 0)
      } else for (let j = 0; j < old.itemSize; j++) merged.setComponent(count + i, j, attr.getComponent(i, j))
    }
    g.setAttribute(key, merged)
  }
  g.setIndex(indices)
  const normal = g.attributes.normal
  g.deleteAttribute('normal')
  g.computeVertexNormals()
  for (const i of chin) if (keep[i] >= 0) {
    const k = keep[i], n = g.attributes.normal
    normal.setXYZ(k, n.getX(k), n.getY(k), n.getZ(k))
  }
  g.setAttribute('normal', normal)
  g.boundingSphere = g.boundingBox = null
  g.userData.fittedGloves = true
  arms.dispose()
}
