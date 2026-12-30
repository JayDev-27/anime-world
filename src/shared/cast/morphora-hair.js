import { Color, MathUtils, Uint8BufferAttribute, Vector3 } from 'three/webgpu'

// slim-model keeps the cloth, hair and a few painted face parts in one draw.
// Find islands of head-bound vertices in the original mesh. Every separate
// lock can then have its own direction, regardless of the haircut or LOD.
function locksOf(geometry, head, accepts) {
  const { color, skinIndex, skinWeight } = geometry.attributes
  const roots = new Int32Array(color.count).fill(-1)
  for (let i = 0; i < color.count; i++) {
    if (color.getW(i) === 0 && skinIndex.getX(i) === head && skinWeight.getX(i) === 1 &&
      accepts(color.getX(i), color.getY(i), color.getZ(i))) roots[i] = i
  }
  const root = (i) => {
    while (roots[i] !== i) {
      roots[i] = roots[roots[i]]
      i = roots[i]
    }
    return i
  }
  const faces = geometry.index.array
  for (let i = 0; i < faces.length; i += 3) {
    const a = faces[i], b = faces[i + 1], c = faces[i + 2]
    if (roots[a] < 0 || roots[b] < 0 || roots[c] < 0) continue
    const r = root(a)
    roots[root(b)] = r
    roots[root(c)] = r
  }
  const locks = new Map()
  for (let i = 0; i < roots.length; i++) {
    if (roots[i] < 0) continue
    const r = root(i)
    if (!locks.has(r)) locks.set(r, [])
    locks.get(r).push(i)
  }
  return locks.values()
}

const { smoothstep, clamp } = MathUtils
const all = () => true
// Some shinobi also have scars, eyes or a cord with the same ink mask.
// Compare the square-root colors as stored in their source models.
const hues = {
  itachi: (r, g, b) => b > r && b > 0.13,
  kakashi: (r, g, b) => b > r && b > 0.46,
  sakura: (r, g, b) => r > 0.5 && r > 1.13 * g && b > g + 0.035,
  naruto: (r, g, b) => r > 0.6 && g > 0.35 && b < 0.21,
}

// Build this attribute once, before the first clone shares the geometry. No
// extra draw or generated texture. The distant mesh uses its original shader.
function combFigure(id, mesh, style) {
  const { geometry, skeleton } = mesh
  const { position, color, skinIndex, skinWeight } = geometry.attributes
  if (geometry.hasAttribute('comb') || !color || !geometry.index || !skeleton) return
  const end = id === 'flame' && style ? new Color(style[3]).toArray().map(Math.sqrt) : null
  const joint = (key) => skeleton.bones.findIndex((bone) => bone.name === key)
  const hair = joint('Hair'), head = joint('Head')
  if (hair < 0 || head < 0 || !skinWeight || !skinIndex) return
  const crown = new Vector3().setFromMatrixPosition(skeleton.boneInverses[hair].clone().invert())
  const flow = new Uint8BufferAttribute(new Uint8Array(2 * color.count), 2, true)
  const a = new Vector3(), b = new Vector3(), p = new Vector3(), axis = new Vector3()
  const across = new Vector3(), inward = new Vector3(), min = new Vector3(), max = new Vector3()
  const get = (i) => p.fromBufferAttribute(position, i)
  // Project each taper onto its longest chord. The side axis follows the
  // cranium so narrow strokes run along a lock, including swept-back spikes.
  const farthest = (origin, vertices, out) => {
    let far = -1
    for (const i of vertices) {
      const d = get(i).distanceToSquared(origin)
      if (d > far) {
        far = d
        out.copy(p)
      }
    }
  }
  let count = 0
  for (const lock of locksOf(geometry, head, hues[id] ?? all)) {
    if (lock.length < 12) continue
    min.setScalar(Infinity)
    max.setScalar(-Infinity)
    for (const i of lock) {
      min.min(get(i))
      max.max(p)
    }
    if (min.distanceToSquared(max) < 0.035 ** 2) continue
    const cap = min.x < -0.066 && max.x > 0.066 && lock.length > 140
    if (cap && style) {
      // The simplified skin can stand proud of the hair at the crown.
      // Add clearance above the temples without lowering the hairline.
      for (const i of lock) {
        get(i)
        const f = smoothstep(p.y - crown.y, -0.066, 0.024)
        position.setXYZ(i, p.x * (1 + 0.102 * f), p.y + 0.006 * f, p.z * (1 + 0.075 * f))
      }
    }
    farthest(crown, lock, b)
    farthest(b, lock, a)
    if (b.distanceToSquared(crown) < a.distanceToSquared(crown)) {
      p.copy(b)
      b.copy(a)
      a.copy(p)
    }
    const span = axis.subVectors(b, a).length()
    if (span < 0.02) continue
    axis.divideScalar(span)
    inward.subVectors(a, crown)
    across.crossVectors(axis, inward)
    if (across.lengthSq() < 0.00001) across.set(1, 0, 0)
    across.normalize()
    let lo = Infinity, hi = -Infinity
    for (const i of lock) {
      const u = get(i).dot(across)
      lo = Math.min(lo, u)
      hi = Math.max(hi, u)
    }
    const spread = 1 / Math.max(hi - lo, 0.01)
    const long = smoothstep(span, 0.07, 0.34)
    const run = 0.18 + long * 0.68
    for (const i of lock) {
      const u = clamp((get(i).dot(across) - lo) * spread, 0, 1)
      const t = clamp(p.sub(a).dot(axis) / span, 0, 1)
      flow.setXY(i, 0.025 + u * 0.96, t)
      if (cap) continue
      // The original Hair joint is parented to Head. Blend only the moving
      // end into it. Fringe stays clear of the eyes and all roots stay fixed.
      const bend = run * smoothstep(t, 0.3, 1) * (b.z > 0.06 ? 0.32 : 1)
      const weight = Math.round(255 * bend)
      if (weight) {
        skinIndex.setY(i, hair)
        skinWeight.setXY(i, (255 - weight) / 255, weight / 255)
      }
      if (end) {
        const dye = smoothstep(t + Math.abs(u - 0.5) * 0.35, 0.64, 0.99)
        color.setXYZ(i, MathUtils.lerp(color.getX(i), end[0], dye),
          MathUtils.lerp(color.getY(i), end[1], dye), MathUtils.lerp(color.getZ(i), end[2], dye))
      }
    }
    count++
  }
  if (!count) return
  geometry.setAttribute('comb', flow)
  geometry.boundingBox = geometry.boundingSphere = null
}

export function combCostume(scene, id, corps) {
  if (!Object.hasOwn(hues, id) && !Object.hasOwn(corps, id)) return
  const cloth = scene.getObjectByName('cloth')
  if (cloth?.isSkinnedMesh) combFigure(id, cloth, corps[id])
}
