import { Color, MathUtils, Vector3 } from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { alignAttributes, sculpt, sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { portrait } from '../../../shared/cast/portrait.js'
import { cast } from './cast.js'

const goku = cast.find((d) => d.id === 'son-goku')
const { sin, cos, abs } = Math

function torso(mesh, rig) {
  const { bones, boneInverses } = mesh.skeleton
  const { part, finish } = sculpt(bones)
  // Fit the replacement to the stored rest frame even during a moving attack.
  const rest = boneInverses[bones.indexOf(rig.body)].clone().invert()
  const offset = new Vector3().setFromMatrixPosition(rest)
    .sub(rig.body.getWorldPosition(new Vector3())).multiplyScalar(1000)
  const t = part(rig.body, 0, undefined, offset.toArray())
  const skin = goku.skin, shadow = tone(skin, 0.55)
  t.loft(skin, [[22, 164, 106], [120, 148, 98], [218, 165, 110],
    [326, 204, 119], [387, 213, 112], [431, 195, 99], [451, 154, 82], [485, 68, 66]], 32)
  for (const s of sides) {
    t.ball(skin, [s * 91, 337, 84], [104, 76, 55], [0, s * 0.29, -s * 0.12], 22)
    t.lock(shadow, [[s * 9, 302, 118], [s * 58, 273, 117, 2.5], [s * 136, 278, 92]])
    t.lock(shadow, [[s * 8, 407, 108], [s * 77, 429, 97, 2], [s * 152, 436, 66]])
    t.ball(skin, [s * 94, 330, -77], [98, 104, 49], [0, -s * 0.25, -s * 0.35], 18)
    t.lock(shadow, [[s * 16, 409, -106], [s * 39, 332, -131, 2], [s * 16, 270, -112]])
    for (let i = 0; i < 3; i++) {
      const y = 238 - i * 62
      t.ball(skin, [s * 49, y, 92 - i * 5], [51, 38, 29], [0, s * 0.23, s * 0.12], 16)
      t.ball(skin, [s * 122, y + 6, 52], [41, 54, 31], [0, s * 0.47, -s * 0.61], 14)
    }
  }
  // Vary the hem height around the waist, with deep cuts between cloth points.
  for (let i = 0; i < 3; i++) {
    const y = 44 + 20 * i
    t.loft(tone(goku.top, 1 - 0.13 * i), [[y, 191 - i * 3, 139], [y + 23, 186 - i * 3, 134]], 32)
  }
  const edge = []
  for (let j = 0; j <= 48; j++) {
    const a = tau * j / 48
    const high = 141 + 13 * sin(3 * a) + (j % 2 ? 38 + 23 * cos(7 * a) : 0)
    const row = (y, x, z) => [x * sin(a), y, z * cos(a)]
    t.vertex(...row(86, 172, 123), 0x122352)
    t.vertex(...row(high, 175, 128), 0x253d83)
    edge.push(row(high, 175, 128))
    if (j) {
      const i = t.start() - 4
      t.triangle(i, i + 2, i + 1)
      t.triangle(i + 1, i + 2, i + 3)
    }
  }
  t.tube(0x4864aa, edge, 2, 5, { cap: false })
  return finish()
}

function fit(mesh, rig) {
  const base = mesh.geometry.clone()
  const { position, color, skinIndex, uv } = base.attributes
  const { bones } = mesh.skeleton
  const skin = new Color(goku.skin)
  const arms = new Set(rig.limbs.map((l) => l.arm))
  const indices = []
  for (let j = 0; j < base.index.count; j += 3) {
    const i = base.index.getX(j)
    const bone = bones[skinIndex.getX(i)]
    // Preserve the original neck and bare arms. The blue and orange sleeve
    // panels share the upper arm joints with the deltoids.
    if (bone === rig.body && abs(color.getX(i) - skin.r) > 0.001) continue
    if (arms.has(bone) && color.getY(i) < 0.27) continue
    indices.push(i, base.index.getX(j + 1), base.index.getX(j + 2))
  }
  base.setIndex(indices)
  const locks = []
  for (let i = 0; i < position.count; i++) {
    if (uv.getX(i) >= 0) continue
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    const lift = MathUtils.smoothstep(Math.hypot(x, y - 1.62, Math.min(z, 0)), 0.13, 0.32)
    const h = y + lift * (0.055 + 0.35 * abs(x))
    const depth = z - lift * 0.043
    const width = x * (1 - 0.13 * lift)
    const value = color.getX(i) / 0.0056 * (0.43 + 0.48 * uv.getY(i) + 0.22 * lift)
    color.setXYZ(i, 0.83 * value, 0.92 * value, value + 0.09)
    position.setXYZ(i, width, h, depth)
    if (lift > 0) locks.push({ i, width, h, depth, lift })
  }
  const chest = torso(mesh, rig)
  alignAttributes(base, chest)
  const geometry = mergeGeometries([base, chest])
  base.dispose()
  chest.dispose()
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  return { geometry, locks }
}

export function ultraInstinct(model) {
  const mesh = model.actor.getObjectByName('Costume')
  const ink = model.actor.getObjectByName('Ink')
  const original = mesh.geometry
  const { geometry, locks } = fit(mesh, model.rig)
  const position = geometry.attributes.position
  const map = mesh.material.map
  const image = map?.image
  if (map) {
    const atlas = portrait({ ...goku, battle: !!model.expression, face: {
      ...goku.face, angular: true, iris: 0xd2e5fd, brows: 0xc4cedf, pupil: 0.45,
      matte: false, height: 14, size: 8, tilt: 0.16, browY: 13, teeth: 0, smile: -1, mouth: 21,
    } })
    map.image = atlas.image
    map.needsUpdate = true
    atlas.dispose()
  }
  mesh.geometry = ink.geometry = geometry
  let pressure = 0, disposed = false
  return {
    update(elapsed, dt, slot = -1, phase = 0) {
      if (disposed) return
      const force = slot < 0 ? 0 : sin(Math.PI * phase) * (slot === 4 ? 1 : 0.58)
      pressure = MathUtils.damp(pressure, force, 16, dt)
      for (const { i, width, h, depth, lift } of locks) {
        const wave = sin(elapsed * 4.1 + width * 11 + depth * 9)
        const rise = lift * (wave * 0.007 + 0.034 * pressure)
        position.setXYZ(i, width + wave * lift * 0.005, h + rise, depth - rise * 0.72)
      }
      position.clearUpdateRanges()
      position.addUpdateRange(locks[0].i * 3, (locks.at(-1).i - locks[0].i + 1) * 3)
      position.needsUpdate = true
    },
    dispose() {
      if (disposed) return
      disposed = true
      mesh.geometry = ink.geometry = original
      if (map) {
        map.image = image
        map.needsUpdate = true
      }
      geometry.dispose()
    },
  }
}
