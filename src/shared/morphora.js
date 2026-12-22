import * as T from 'three'
import { onRealmExit } from './realm-life.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

// Vite resolves each URL against its module, including subdirectory builds.
// Load just the active traveler. An outfit is only exposed as a complete set.
export const files = {
  male: [
    new URL('./male_base_v2.glb', import.meta.url),
    new URL('./alex-hoodie.glb', import.meta.url),
    new URL('./alex-pants.glb', import.meta.url),
  ],
  female: [
    new URL('./female_base_v2.glb', import.meta.url),
    new URL('./anya-hoodie.glb', import.meta.url),
    new URL('./anya-shorts.glb', import.meta.url),
  ],
  sailor: [new URL('../world/one-piece/character/Luffy.glb', import.meta.url)],
}
const loader = new GLTFLoader()
const catalog = new Map()
const pending = new Map()
export function prepareModel(id, { read = (url) => loader.loadAsync(url.href) } = {}) {
  if (!Object.hasOwn(files, id)) throw new Error('Unknown traveler')
  if (!pending.has(id)) {
    pending.set(
      id,
      Promise.all(files[id].map(read))
        .then((groups) => {
          for (const { scene } of groups) {
            if (!scene.getObjectByName('Hips') || !scene.getObjectByProperty('isSkinnedMesh', true))
              throw new Error('Incomplete Morphora rig ' + id)
          }
          const body = groups[0].scene
          underClothing(body.getObjectByProperty('isSkinnedMesh', true), id)
          if (id !== 'sailor') shoes(body)
          catalog.set(id, groups)
        })
        .catch((e) => {
          pending.delete(id)
          throw e
        }),
    )
  }
  return pending.get(id)
}

// Suppress the skin beneath the hoodie by bone weights in bind space.
// The source GLB and its skinning attributes stay unchanged.
function underClothing(mesh, id) {
  const g = mesh.geometry
  const { skinIndex, skinWeight } = g.attributes
  const covered = mesh.skeleton.bones.map(
    (b) =>
      id !== 'sailor' &&
      /^(Chest|Spine|Hips|(Left|Right)(Shoulder|UpperArm|Foot|Toes))$/.test(b.name),
  )
  const leg = mesh.skeleton.bones.map((b) =>
    /^(Hips|(Left|Right)(UpperLeg|LowerLeg))$/.test(b.name),
  )
  const hem = id === 'male' ? 0.14 : id === 'female' ? 0.65 : 0.565
  const hidden = new Uint8Array(skinIndex.count)
  for (let i = 0; i < hidden.length; i++) {
    let weight = 0
    const y = g.attributes.position.getY(i)
    for (let j = 0; j < 4; j++) {
      const bone = skinIndex.getComponent(i, j)
      if (covered[bone] || (leg[bone] && y > hem && y < 0.89))
        weight += skinWeight.getComponent(i, j)
    }
    hidden[i] = Number(weight > 0.53)
  }
  const keep = [],
    indices = g.index.array
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    if (!(hidden[a] && hidden[b] && hidden[c])) keep.push(a, b, c)
  }
  g.setIndex(keep)
}

function shoes(layer) {
  const parts = []
  function part(geo, tint, x, y, z) {
    const g = geo.toNonIndexed().translate(x, y, z)
    const color = new T.Color(tint)
    const a = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < a.length; i += 3) color.toArray(a, i)
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    parts.push(g)
  }
  part(
    new T.CylinderGeometry(0.064, 0.069, 0.036, 20).scale(1, 1, 2.06),
    0xd8c8af,
    0,
    -0.076,
    0.056,
  )
  part(new T.SphereGeometry(1, 22, 12).scale(0.07, 0.072, 0.143), 0x222333, 0, -0.043, 0.056)
  part(new T.CylinderGeometry(0.065, 0.071, 0.133, 18), 0x272635, 0, 0.031, 0.004)
  part(new T.CylinderGeometry(0.067, 0.068, 0.013, 18), 0x9c7950, 0, 0.079, 0.004)
  for (let j = 0; j < 3; j++)
    part(new T.BoxGeometry(0.068, 0.006, 0.009), 0xcebd9d, 0, 0.026 - j * 0.007, 0.07 + j * 0.024)
  const pair = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true }),
  )
  layer.getObjectByName('LeftFoot').add(pair)
  layer.getObjectByName('RightFoot').add(pair.clone())
}

// Three rigs drive the same meshes. Their input joints all use +Z forward,
// positive X for anatomical left. Preserve each garment's own inverse bind
// matrices. In particular Anya's arms were bound in a raised rest pose.
export function bindModel(id, { root, hips, chest, head, limbs }, standingHeight) {
  const groups = catalog.get(id)
  if (!groups) throw new Error('Model was not prepared: ' + id)
  const model = new T.Group()
  model.name = 'Morphora V2 · ' + id
  const sources = { Hips: hips, Chest: chest, Head: head }
  for (const { s, arm, fore, thigh, knee, foot } of limbs) {
    const side = s > 0 ? 'Left' : 'Right'
    Object.assign(sources, {
      [side + 'UpperArm']: arm,
      [side + 'LowerArm']: fore,
      [side + 'UpperLeg']: thigh,
      [side + 'LowerLeg']: knee,
      [side + 'Foot']: foot,
    })
  }
  const joints = [],
    pelves = [],
    materials = [],
    skins = new Set()
  for (const [index, group] of groups.entries()) {
    const layer = clone(group.scene)
    const pivot = layer.getObjectByName('Hips')
    pelves.push([pivot, pivot.position.y])
    layer.traverse((node) => {
      if (node.isBone && sources[node.name]) joints.push([node, sources[node.name]])
      if (!node.isMesh) return
      if (node.skeleton) skins.add(node.skeleton)
      node.frustumCulled = false
      node.receiveShadow = true
      const m = (node.material = node.material.clone())
      if (index === 1) m.color.set(0x88889c)
      if (index === 2) m.color.set(0x66667a)
      materials.push([m, m.color.clone(), m.roughness])
    })
    model.add(layer)
  }
  const scale = standingHeight / (pelves[0][1] * pelves[0][0].parent.scale.y)
  model.scale.setScalar(scale)
  const update = model.updateMatrixWorld
  model.updateMatrixWorld = function (force) {
    for (const [dst, src] of joints) dst.quaternion.copy(src.quaternion)
    for (const [pivot, rest] of pelves) {
      const k = 1 / (scale * pivot.parent.scale.y)
      pivot.position.set(
        hips.position.x * k,
        rest + (hips.position.y - standingHeight) * k,
        hips.position.z * k,
      )
    }
    update.call(this, force)
  }
  root.add(model)
  // Clones share geometry and textures with the cached GLTF. Detach old
  // renderer listeners at the end of a visit, keeping CPU data for reentry.
  onRealmExit(() => {
    for (const skin of skins) skin.dispose()
    model.traverse((node) => {
      if (!node.isMesh) return
      node.geometry.dispose()
      for (const map of Object.values(node.material)) if (map?.isTexture) map.dispose()
      node.material.dispose()
    })
  })
  if (typeof document !== 'undefined')
    document.body.dataset[id === 'sailor' ? 'castawayModel' : 'travelerModel'] = id + '-v2'
  return {
    model,
    wet(amount) {
      for (const [m, color, roughness] of materials) {
        m.color.copy(color).multiplyScalar(1 - 0.29 * amount)
        if (roughness !== undefined) m.roughness = roughness * (1 - 0.58 * amount)
      }
    },
    dispose() {
      model.removeFromParent()
      for (const skin of skins) skin.dispose()
      for (const [m] of materials) m.dispose()
    },
  }
}
