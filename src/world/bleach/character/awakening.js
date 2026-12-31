import { Bone, MathUtils } from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { alignAttributes, sculpt, sides, tau, tone } from '../../../shared/cast/sculpt.js'

const { sin, cos, abs, PI } = Math
const ink = 0x10101e, silk = 0x202137, ash = 0x777887

// Follow an elliptical section of the body with overlapping bias-cut strips.
// The hem rides above the underlying strip, including along the rear seam.
function wrap(part, rings, width, slope, color = ash) {
  const steps = width >= 32 ? 26 : 20
  part.loft(tone(color, 0.58), rings, steps)
  const low = rings[0][0], high = rings.at(-1)[0]
  const count = Math.ceil((high - low) / width)
  for (let j = 0; j < count; j++) {
    const path = [], hem = []
    for (let k = 0; k <= steps; k++) {
      const a = k * tau / steps
      const y = low + (high - low) * (j + 0.5) / count +
        (slope * sin(a + 0.71 * j) + 2 * sin(3 * a + j)) * sin(PI * (j + 0.5) / count)
      let r = 1
      while (r < rings.length - 1 && rings[r][0] < y) r++
      const from = rings[r - 1], to = rings[r]
      const t = MathUtils.clamp((y - from[0]) / (to[0] - from[0]), 0, 1)
      const sample = (i) => MathUtils.lerp(from[i] ?? 0, to[i] ?? 0, t)
      const x = sample(3) + (sample(1) + 2) * sin(a)
      const z = sample(4) + (sample(2) + 2) * cos(a)
      path.push([x, y, z, width * 0.57, 3.4])
      hem.push([x + 3 * sin(a), y + width * 0.41, z + 3 * cos(a)])
    }
    const c = tone(color, 0.9 + 0.13 * cos(j * 2.6))
    part.tube(c, path, 1, 8, { axis: [0, 1, 0], square: 0.35, cap: false, edge: 0.24 })
    part.tube(tone(c, 1.33), hem, 1.1, 4, { cap: false, edge: 0.12 })
  }
}

function shroud(chest, head) {
  wrap(chest, [[62, 153, 112], [147, 142, 101], [237, 155, 109],
    [335, 184, 123], [394, 197, 111], [433, 175, 90], [474, 74, 71]], 38, 27)
  wrap(chest, [[456, 85, 78], [507, 74, 69, 0, 5], [567, 71, 72, 0, 9]], 23, 9)
  // Nose bridge rises above the crossed cheek bands. Leave the eye line open.
  wrap(head, [[-121, 59, 56, 0, 22], [-92, 71, 68, 0, 23], [-66, 84, 86, 0, 13],
    [-38, 96, 105, 0, 7], [-21, 99, 107, 0, 0]], 19, 7, 0x727588)
  for (const s of sides) {
    chest.tube(0x9494a0, [[s * 157, 418, 57, 16, 5], [s * 108, 375, 108, 17, 4],
      [s * 32, 331, 129, 16, 3], [-s * 66, 274, 111, 15, 4],
      [-s * 152, 245, 45, 12, 4], [-s * 151, 225, -7, 9, 3]], 1, 8, { square: 0.44 })
    chest.tube(ink, [[s * 144, 128, 28, 24, 8], [s * 179, 92, 23, 24, 9],
      [s * 247, 63, -36, 16, 7], [s * 318, 119, -193, 9, 4], [s * 438, 141, -299, 1]])
  }
  wrap(chest, [[12, 181, 137], [61, 178, 134], [123, 160, 119]], 32, 16, silk)
}

function mane(head, waves) {
  const first = head.start()
  head.ball(ink, [0, 49, -29], [111, 110, 119], null, 28)
  head.undercoat(first)
  // Layer a scalloped fringe around the brows, with one long centre lock.
  for (let i = -6; i <= 6; i++) {
    const u = i / 6, side = abs(u)
    const z = 106 - side ** 3 * 68
    const bottom = [-36, 10, 19, 12, -11, -82, -163][abs(i)]
    head.tress(tone(silk, 0.73 + 0.24 * cos(i * 4)), [
      [34 * u, 149, -14, 18, 15], [77 * u, 125, z * 0.74, 24, 15],
      [108 * u, 68, z + 6, 17, 12], [115 * u - 4, 32 + bottom * 0.32, z + 10, 11, 7],
      [104 * u + 10 * sin(i * 3.51), bottom, z + 15],
    ], [1, 0, 0], 8)
  }
  for (const s of sides) {
    head.tress(0x151628, [[s * 32, 133, 31, 17, 12], [s * 90, 98, 59, 23, 18],
      [s * 109, -22, 42, 17, 14], [s * 88, -138, 78, 13, 9],
      [s * 98, -193, 112, 8, 5], [s * 81, -305, 116]], [1, 0, 0])
  }
  // The underlayer keeps the neck covered. The outside locks vary in fall
  // and trail, with thinner split ends moving out of phase on release.
  for (let layer = 0; layer < 2; layer++) {
    for (let i = -8; i <= 8; i++) {
      const u = i / 8, a = u * 1.64 + layer * 0.086, s = sin(a), c = cos(a)
      const phase = i * 2.41 + layer * 1.3
      const fall = 645 + 241 * c + 113 * sin(phase) + 104 * layer
      const x = s * (197 + 52 * layer) + 32 * cos(phase)
      const z = -253 - 100 * c - 134 * layer
      const start = head.start()
      const color = tone(layer ? silk : ink, 0.72 + 0.26 * cos(phase))
      const path = [
        [s * 37, 134 + layer * 4, -22, 19, 16], [s * (91 + layer * 8), 101, -40 - c * (75 + layer * 8), 31, 27],
        [s * (109 + layer * 9), 6, -48 - c * (102 + layer * 11), 34, 29],
        [s * (122 + layer * 8), -122, -96 - c * (77 + layer * 16), 36, 24],
        [x * 0.74, -304, z * 0.66, 40, 21], [x + 28 * sin(phase), -fall * 0.64, z * 0.85, 31, 15],
        [x - 18, -fall * 0.85, z + 35 * sin(phase), 17, 9], [x + 60 * sin(phase), -fall, z - 69],
      ]
      head.tress(color, path, [c, 0, -s], 8)
      if (layer) head.tress(tone(color, 1.48), [
        [...path[3].slice(0, 3), 11, 8], [x * 0.74, -304, z * 0.66 - 20, 9, 5],
        [x + 24 * sin(phase), -fall * 0.63, z * 0.85 - 14, 6, 4],
        [x + 94 * sin(phase), -fall * 0.89, z - 121],
      ], [1, 0, 0], 6)
      waves.push({ start, end: head.start(), phase, u })
    }
  }
}

// Preserve the painted face, hand shapes, skirt controls and moving legs.
// The original blade, sleeves and strap share the same indexed skin.
function retained(mesh, rig) {
  const g = mesh.geometry.clone()
  const { skinIndex, uv } = g.attributes
  const keep = new Set([rig.hip, ...rig.limbs.flatMap((l) => [l.hand, l.thigh, l.shin, l.foot])])
  const indices = []
  const kept = new Map()
  for (let i = 0; i < g.index.count; i += 3) {
    const a = g.index.getX(i)
    const bone = mesh.skeleton.bones[skinIndex.getX(a)]
    if (!keep.has(bone) && !(bone === rig.head && uv.getX(a) > 0)) continue
    for (let k = 0; k < 3; k++) {
      const id = g.index.getX(i + k)
      if (!kept.has(id)) kept.set(id, kept.size)
      indices.push(kept.get(id))
    }
  }
  for (const [key, attr] of Object.entries(g.attributes)) {
    const src = mesh.geometry.attributes[key]
    for (const [id, dest] of kept) attr.copyAt(dest, src, id)
    attr.array = attr.array.slice(0, kept.size * attr.itemSize)
    attr.count = kept.size
    if (key === 'color') {
      for (const [id, dest] of kept) {
        const bone = mesh.skeleton.bones[mesh.geometry.attributes.skinIndex.getX(id)]
        if (rig.limbs.some((l) => bone === l.hand || bone === l.foot))
          attr.setXYZ(dest, 0.015, 0.015, 0.029)
      }
    }
  }
  g.setIndex(indices)
  return g
}

export function finalGetsuga(model) {
  const { actor, rig, tip } = model
  const costume = actor.getObjectByName('Costume'), lines = actor.getObjectByName('Ink')
  const original = costume.geometry
  const { bones, boneInverses } = costume.skeleton
  // Build against the stored bind frame even when activated mid-strike.
  // The sculptor records bone indices, so the finished geometry follows
  // the live skeleton without touching its pose, world position or scale.
  const bindBones = boneInverses.map((inverse) => {
    const joint = new Bone()
    joint.position.setFromMatrixPosition(inverse.clone().invert())
    return joint
  })
  const { part, finish } = sculpt(bindBones)
  const joint = (bone) => bindBones[bones.indexOf(bone)]
  const bind = (bone) => part(joint(bone))
  const head = part(joint(rig.head), 0, undefined, [0, model.eyeOffset.y * 1000, 0], (...args) => {
    const weights = rig.locks.weight(...args)
    if (weights) for (let i = 0; i < weights.length; i += 2) weights[i] = joint(weights[i])
    return weights
  })
  const waves = []
  mane(head, waves)
  shroud(bind(rig.body), head)
  for (const { arm, elbow, hand, shin, s } of rig.limbs) {
    const upper = bind(arm), lower = bind(elbow)
    upper.ball(0x777887, [0, -12, 0], [78, 81, 83], null, 18)
    wrap(upper, [[-302, 52, 53], [-248, 57, 61], [-135, 72, 76], [-50, 77, 80], [39, 68, 66]], 34, 14)
    wrap(lower, [[-272, 39, 42], [-202, 46, 52], [-85, 64, 63], [8, 55, 54]], 28, 13, 0x4d4e62)
    wrap(bind(hand), [[-48, 43, 49], [-14, 43, 47], [15, 40, 45]], 21, 5, 0x373849)
    const leg = bind(shin)
    wrap(leg, [[-439, 49, 56], [-398, 59, 63], [-351, 65, 72]], 24, 6, 0x3f4153)
    for (let j = 0; j < 14; j++) {
      const a = tau * j / 14
      const x = s * 25 + sin(a) * 161, z = cos(a) * 179
      leg.tube(ink, [[x, -316, z, 39, 8], [x * 1.04, -369, z * 1.04, 30, 6],
        [x * 1.07 + s * 9, -401 - 33 * sin(j * 3.7 + s), z * 1.08 - 12, 1, 1]],
      1, 6, { axis: [cos(a), 0, -sin(a)] })
    }
    lower.tube(ink, [[s * 42, -66, 0, 17, 6], [s * 113, -76, -50, 16, 6],
      [s * 149, -34, -131, 10, 4], [s * 212, -48, -232, 1]])
  }

  const layer = finish()
  const old = retained(costume, rig)
  alignAttributes(layer, old)
  const geometry = mergeGeometries([layer, old])
  const rest = layer.attributes.position.array
  layer.dispose()
  old.dispose()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  const pos = geometry.attributes.position
  costume.geometry = lines.geometry = geometry
  model.tip = undefined
  let pressure = 0, disposed = false
  return {
    update(elapsed, dt, slot = -1, phase = 0) {
      if (disposed) return
      const force = slot < 0 ? 0 : sin(PI * phase) * (slot === 4 ? 1 : 0.54)
      pressure = MathUtils.damp(pressure, force, 15, dt)
      for (const { start, end, phase: delay, u } of waves) {
        const t = elapsed * 2.66 + delay
        const side = sin(t) * 0.044 + pressure * u * 0.21
        const lift = (0.5 + 0.5 * cos(t)) * 0.032 + pressure * 0.27
        for (let i = start; i < end; i++) {
          const j = i * 3
          const w = MathUtils.smoothstep(1.58 - rest[j + 1], 0.2, 1.12)
          pos.setXYZ(i, rest[j] + side * w, rest[j + 1] + lift * w, rest[j + 2] - lift * w * 1.26)
        }
      }
      pos.clearUpdateRanges()
      pos.addUpdateRange(waves[0].start * 3, (waves.at(-1).end - waves[0].start) * 3)
      pos.needsUpdate = true
    },
    dispose() {
      if (disposed) return
      disposed = true
      costume.geometry = lines.geometry = original
      model.tip = tip
      geometry.dispose()
    },
  }
}
