import * as T from 'three/webgpu'
import { handBones } from '../../../shared/morphora.js'

// Measurements in the local millimetres of a Morphora wrist. A ring of
// vertices straddles each joint so bending a finger cannot open a seam.
const fingers = [
  ['Index', 23, 26, 20, 18, 8.3, 0.14],
  ['Middle', 7, 29, 23, 20, 8.6, 0.045],
  ['Ring', -9, 26, 21, 18, 8.1, -0.073],
  ['Little', -24, 20, 16, 15, 7.2, -0.155],
]

export function surface(skeleton) {
  const index = [], position = [], color = [], skinIndex = [], skinWeight = []
  const lookup = new Map(skeleton.bones.map((bone, i) => [bone.name, i]))
  const bind = skeleton.boneInverses.map(inverse => inverse.clone().invert())
  const v = new T.Vector3(), dye = new T.Color()
  function section(root, tint, rows, count = 16) {
    dye.set(tint)
    const first = position.length / 3
    const b = lookup.get(root)
    for (const [j, row] of rows.entries()) {
      const [y, w, d, x = 0, z = 0, bone = root, next = bone, mix = 0, light = 1] = row
      const a = lookup.get(bone), c = lookup.get(next)
      if (a == null || c == null) throw Error('Missing hand joint ' + bone)
      // Two half weights rounded separately in a byte attribute would
      // sum to 256 and pull the knuckles apart.
      const weight = Math.round(mix * 255) / 255
      for (let i = 0; i < count; i++) {
        const angle = i * Math.PI * 2 / count
        v.set(x + Math.sin(angle) * w, y, z + Math.cos(angle) * d).multiplyScalar(0.001).applyMatrix4(bind[b])
        position.push(v.x, v.y, v.z)
        const shade = light * (0.96 + 0.04 * Math.cos(angle))
        color.push(dye.r * shade, dye.g * shade, dye.b * shade)
        skinIndex.push(a, c, 0, 0)
        skinWeight.push(1 - weight, weight, 0, 0)
        if (!j) continue
        const r = first + j * count + i, l = first + j * count + (i + 1) % count
        index.push(r - count, r, l, r - count, l, l - count)
      }
    }
  }
  function geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinIndex, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(skinWeight, 4))
    g.setIndex(index)
    g.computeVertexNormals()
    return g
  }
  return { section, geometry }
}

export function shapeHand({ section }, s, skin, gloved) {
  const side = s > 0 ? 'Left' : 'Right', prefix = side[0]
  const base = side + 'Hand'
  const c = gloved ? 0x4a3945 : skin
  // Heel, thenar and metacarpal arch. The thumb originates on the palm
  // side and sits forward of the index finger when the hand is relaxed.
  section(base, c, [
    [16, 16, 24], [1, 21.4, 30, 0, -1], [-17, 20, 31, 0, -1],
    [-39, 21, 35, -s * 2, 0], [-56, 20, 37, -s, 0],
    [-71, 17, 37, 0, -0.5], [-81, 14.8, 35, 0, -0.5],
    [-86, 11, 32, 0, -0.5], [-90, 3, 27, 0, -0.5], [-90.2, 0.2, 1],
  ], 24)
  const thumb = prefix + 'Thumb'
  section(base, c, [
    [-18, 2, 5, -s * 7, 17], [-27, 14, 16, -s * 7, 21, base, thumb + 0, 0.2],
    [-37, 15, 18, -s * 9, 27, base, thumb + 0, 0.66],
    [-47, 12, 15, -s * 10, 37, thumb + 0, thumb + 1, 0.46],
    [-56, 10, 11, -s * 12, 46, thumb + 1],
    [-64, 9.9, 10.3, -s * 14, 52, thumb + 1, thumb + 2, 0.63],
    [-75, 9, 9, -s * 17, 57, thumb + 2], [-82, 7, 7.6, -s * 18, 60, thumb + 2],
    [-85.2, 4, 4, -s * 18, 61, thumb + 2], [-86.7, 0.3, 0.3, -s * 18, 61, thumb + 2],
  ], 14)
  for (const [name, offset, a, b, end, radius, fan] of fingers) {
    const first = prefix + name + 0, mid = prefix + name + 1, last = prefix + name + 2
    const total = a + b + end
    const row = (t, r, bone, next, w, shade) =>
      [-85 - t, r * radius * 1.12, r * radius, s * (2.4 - t * 0.076), offset + fan * t,
        bone, next, w, shade]
    section(base, c, [
      row(-15, 0.9, base), row(-7, 1.19, base, first, 0.18),
      row(0, 1.17, base, first, 0.5), row(7, 1.02, base, first, 0.94),
      row(a - 5, 0.94, first), row(a, 0.98, first, mid, 0.5, 0.9),
      row(a + 5, 0.92, mid), row(a + b - 5, 0.8, mid),
      row(a + b, 0.84, mid, last, 0.5, 0.92), row(a + b + 5, 0.81, last),
      row(total - 6, 0.8, last), row(total - 2.5, 0.67, last),
      row(total, 0.39, last), row(total + 0.8, 0.025, last),
    ], 12)
    if (!gloved) {
      const nail = (t, r) => [-85 - t, 0.91 * r, radius * 0.54 * r,
        s * (2.4 - t * 0.076 + radius * 0.85), offset + fan * t, last]
      section(base, 0xffe4d6, [nail(total - 13, 0.1), nail(total - 11, 0.94),
        nail(total - 5, 0.92), nail(total - 3.1, 0.16)], 8)
    }
  }
  if (gloved) {
    section(base, 0x342936, [[19, 28, 37], [15, 30, 38], [-2, 27, 36], [-6, 21, 31]], 24)
    section(base, 0x6c5661, [[6, 29, 37.8], [3.2, 28.6, 37.5]], 24)
    for (const z of [-12, 0, 12])
      section(base, 0x63505c, [[-28, 0.5, 0.4, s * 18, z * 0.62],
        [-51, 1.6, 1, s * 18.6, z], [-71, 0.72, 0.55, s * 16, z * 1.23]], 6)
  }
}

// At rest the little finger is slightly more bent than the index.
// In a fist, all knuckles form an arch and the thumb crosses the index
// rather than pointing out past it. Both hands flex towards the palm.
const rest = [0.75, 1, 0.7]
const closed = [1.31, 1.47, 0.89]
export function bendFingers(joints, amount, sign = 0) {
  const grip = T.MathUtils.smoothstep(amount, 0.42, 1.32)
  for (const { bone, s, curl, spread, segment } of joints) {
    if (bone.name.includes('Thumb')) {
      if (!segment) bone.rotation.set(0.26 + grip * 0.69, -s * (0.09 + grip * 0.22), -s * (0.1 + grip * 0.67))
      else bone.rotation.set(0.04 + grip * (segment === 1 ? 0.37 : 0.51), 0, -s * (0.08 + grip * 0.15))
      continue
    }
    const up = sign && (bone.name.includes('Index') || bone.name.includes('Middle')) ? sign : 0
    const fold = T.MathUtils.lerp(curl * rest[segment] * amount, closed[segment], grip)
    bone.rotation.set(segment ? 0 : spread * (1 - 0.8 * grip), 0, -s * fold * (1 - up))
  }
}

// The story costume uses rigid sleeves. Add the same finger chain as the gloves.
export function fittedHand(elbow, s, skin, cloth) {
  const side = s > 0 ? 'Left' : 'Right'
  const bones = []
  function add(parent, name, x, y, z) {
    const bone = new T.Bone()
    bone.name = name
    bone.position.set(s * x, y, z).multiplyScalar(0.001)
    parent?.add(bone)
    bones.push(bone)
    return bone
  }
  const root = add(null, side + 'Hand', 0, 0, 0)
  for (const [name, z, a, b, , , slope] of fingers) {
    const key = side[0] + name
    const first = add(root, key + 0, 0, -85, z)
    const mid = add(first, key + 1, -2, -a, slope * a)
    add(mid, key + 2, -1, -b, slope * b)
  }
  const thumb = add(root, side[0] + 'Thumb0', -2, -31, 31)
  add(add(thumb, side[0] + 'Thumb1', -6, -16, 18), side[0] + 'Thumb2', -5, -13, 14)
  root.updateMatrixWorld(true)
  const skeleton = new T.Skeleton(bones)
  const shape = surface(skeleton)
  shapeHand(shape, s, skin, false)
  const g = shape.geometry()
  // Share the costume material; zero comb bytes mark non-hair skin so
  // WebGPU receives every vertex stream declared by clothLight.
  g.setAttribute('comb', new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count * 2), 2, true))
  const hand = new T.SkinnedMesh(g, cloth)
  hand.name = 'Articulated palm'
  hand.add(root)
  hand.bind(skeleton, new T.Matrix4())
  hand.frustumCulled = false
  hand.castShadow = hand.receiveShadow = true
  hand.position.set(0, -0.28, 0)
  hand.scale.set(0.94, 0.94, 0.96)
  elbow.add(hand)
  const joints = handBones(root)
  return (amount, sign) => bendFingers(joints, amount, sign)
}
