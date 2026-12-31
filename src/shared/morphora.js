import * as T from 'three'
import { onRealmExit } from './realm-life.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { drawFace, faceSize, paintedFace, sculpt, sculptKeys } from './face.js'
import { hairstyle, scalps } from './hair.js'
import { bodySliders, original } from './look.js'
import { accessoryFit } from './accessory-fit.js'
import { trinket } from './trinkets.js'
import { garmentTrim } from './material-nodes.js'

// Full slider travel on each body morph. Past these the garments start to part.
const bodyRange = {
  bodyMass: 0.7,
  muscularity: 0.8,
  shoulderWidth: 0.8,
  chestWidth: 0.7,
  waistWidth: 0.8,
  hipWidth: 0.8,
  neckThickness: 0.7,
}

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
  // The sleeves reach the wrist. Measure along each forearm in its own bind
  // space, so a raised rest pose hides the same length of skin.
  const sleeves =
    id === 'sailor'
      ? []
      : ['Left', 'Right'].map((side) => {
          const i = mesh.skeleton.bones.findIndex((b) => b.name === side + 'LowerArm')
          const wrist = mesh.skeleton.bones.find((b) => b.name === side + 'Hand')
          const inverse = mesh.skeleton.boneInverses[i].clone().multiply(mesh.bindMatrix)
          return { i, inverse, cuff: 0.78 * wrist.position.y }
        })
  const local = new T.Vector3()
  const hidden = new Uint8Array(skinIndex.count)
  for (let i = 0; i < hidden.length; i++) {
    let weight = 0
    const y = g.attributes.position.getY(i)
    for (let j = 0; j < 4; j++) {
      const bone = skinIndex.getComponent(i, j)
      if (covered[bone] || (leg[bone] && y > hem && y < 0.89))
        weight += skinWeight.getComponent(i, j)
      const sleeve = sleeves.find((a) => a.i === bone)
      if (
        sleeve &&
        local.fromBufferAttribute(g.attributes.position, i).applyMatrix4(sleeve.inverse).y >
          sleeve.cuff
      )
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

// Fingers rest in a loose curl, tighten as the elbow bends and close on a grip.
// Each palm faces the thigh, so left and right curl in opposite directions.
const fingers = {
  Thumb: [0.35, 0],
  Index: [0.8, 0.1],
  Middle: [0.95, 0.03],
  Ring: [1.05, -0.06],
  Little: [1.12, -0.12],
}
const segments = [0.75, 1, 0.7]
const curlTurn = new T.Euler()
export function handPose(bones, amount) {
  for (const { bone, s, curl, spread, segment } of bones)
    bone.quaternion.setFromEuler(
      curlTurn.set(segment ? 0 : spread, 0, -s * curl * segments[segment] * amount),
    )
}
export function handBones(layer) {
  const found = []
  layer.traverse((bone) => {
    const m = /^([LR])(Thumb|Index|Middle|Ring|Little)([012])$/.exec(bone.name)
    if (!m) return
    const [curl, spread] = fingers[m[2]]
    found.push({ bone, s: m[1] === 'L' ? 1 : -1, curl, spread, segment: Number(m[3]) })
  })
  return found
}

// Share every buffer of an authored mesh except the ones a look replaces.
function variant(source, replaced) {
  const copy = new T.BufferGeometry()
  for (const [name, attribute] of Object.entries(source.attributes))
    copy.setAttribute(name, replaced[name] ?? attribute)
  copy.setIndex(source.index)
  copy.morphAttributes = source.morphAttributes
  copy.morphTargetsRelative = source.morphTargetsRelative
  for (const { start, count, materialIndex } of source.groups)
    copy.addGroup(start, count, materialIndex)
  return copy
}

// Authored fabric and hair are painted in dark vertex colours. For a custom
// colour, keep only their relative light and shade.
const lightness = new WeakMap()
function relativeLight(source, shoe) {
  let light = lightness.get(source)
  if (light) return light
  const paint = source.attributes.color
  light = Float32Array.from(
    { length: paint.count },
    (_, i) => 0.21 * paint.getX(i) + 0.72 * paint.getY(i) + 0.07 * paint.getZ(i),
  )
  const mean = light.reduce((a, b) => a + b, 0) / Math.max(1, light.length) || 1
  // Soles, laces and trim are already pale. Leave those near white.
  light = light.map((v) => (shoe ? (v > 0.1 ? -1 : 1) : Math.max(0.3, Math.min(1.6, v / mean))))
  lightness.set(source, light)
  return light
}
function averageColor(source) {
  const paint = source.attributes.color,
    c = new T.Color(0, 0, 0)
  for (let i = 0; i < paint.count; i++) {
    c.r += paint.getX(i)
    c.g += paint.getY(i)
    c.b += paint.getZ(i)
  }
  return c.multiplyScalar(1 / paint.count)
}

// Garment coordinates for per-pixel trim: side, height, arm weight and seam.
// Built from the bind pose, so a design never swims as the cloth moves.
function garmentGuide({ node, geometry: g }) {
  const { position: p, normal: n, skinIndex, skinWeight } = g.attributes
  g.computeBoundingBox()
  const { min, max } = g.boundingBox
  const arms = node.skeleton.bones.map((b) => /Arm|Hand/.test(b.name))
  const guide = new Float32Array(p.count * 4)
  for (let i = 0; i < p.count; i++) {
    let arm = 0
    for (let j = 0; j < 4; j++)
      if (arms[skinIndex.getComponent(i, j)]) arm += skinWeight.getComponent(i, j)
    const x = p.getX(i)
    guide.set([x, (p.getY(i) - min.y) / (max.y - min.y), arm, n.getX(i) * Math.sign(x)], i * 4)
  }
  return new T.BufferAttribute(guide, 4)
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
    digits = [],
    parts = {},
    morphs = [],
    skins = new Set()
  for (const [index, group] of groups.entries()) {
    const layer = clone(group.scene)
    const pivot = layer.getObjectByName('Hips')
    pelves.push([pivot, pivot.position.y])
    digits.push(...handBones(layer))
    layer.traverse((node) => {
      if (node.isBone && sources[node.name]) joints.push([node, sources[node.name]])
      if (!node.isMesh) return
      if (node.skeleton) skins.add(node.skeleton)
      node.frustumCulled = false
      node.receiveShadow = true
      const m = (node.material = node.material.clone())
      if (index === 1) m.color.set(0x88889c)
      if (index === 2) m.color.set(0x66667a)
      const entry = [m, m.color.clone(), m.roughness]
      materials.push(entry)
      if (id === 'sailor') return
      const role = /hair/i.test(m.name)
        ? 'hair'
        : index === 1
          ? 'top'
          : index === 2
            ? 'bottom'
            : node.isSkinnedMesh
              ? 'skin'
              : 'shoes'
      ;(parts[role] ??= []).push({
        node,
        entry,
        plain: m,
        geometry: node.geometry,
        color: m.color.clone(),
        map: m.map,
      })
      if (node.morphTargetDictionary) morphs.push(node)
    })
    model.add(layer)
  }
  const scale = standingHeight / (pelves[0][1] * pelves[0][0].parent.scale.y)
  model.scale.setScalar(scale)
  const left = digits.filter((d) => d.s > 0),
    right = digits.filter((d) => d.s < 0)
  const bend = (s) => limbs.find((l) => l.s === s).fore.quaternion
  const update = model.updateMatrixWorld
  model.updateMatrixWorld = function (force) {
    for (const [dst, src] of joints) dst.quaternion.copy(src.quaternion)
    const grip = root.userData.grip ?? 0
    for (const [side, s] of [
      [left, 1],
      [right, -1],
    ]) {
      const elbow = 2 * Math.acos(Math.min(1, Math.abs(bend(s).w)))
      const loose = 0.3 + 0.42 * Math.min(1, elbow / 1.3)
      // Anya's longer fingertips need less turn for the same relaxed shape.
      handPose(side, (loose + (1.35 - loose) * grip) * (id === 'female' ? 0.62 : 1))
    }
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
  if (id === 'sailor' && typeof document !== 'undefined')
    document.body.dataset.castawayModel = 'sailor-v2'
  let damp = 0
  // Resources made for this wearer. Shared GLTF buffers are never touched.
  const owned = new Map()
  function own(name, resource) {
    if (owned.get(name) !== resource) owned.get(name)?.dispose()
    if (resource) owned.set(name, resource)
    else owned.delete(name)
    return resource
  }
  let applied = { ...original, style: id === 'male' ? null : original.style },
    cut,
    worn,
    canvas
  const changed = (look, names) => names.some((name) => applied[name] !== look[name])
  function paint(role, i, dye, second, weight, trim) {
    const { node, entry, geometry, color } = parts[role][i]
    const plain = parts[role][i].plain
    if (node.material !== plain) {
      node.material.dispose()
      node.material = entry[0] = plain
    }
    if (!dye && !weight && !trim) {
      node.geometry = geometry
      entry[1].copy(color)
      own(role + i, null)
      return
    }
    const light = relativeLight(geometry, role === 'shoes')
    const a = new T.Color(dye ?? 0xffffff),
      b = new T.Color(second ?? 0xffffff)
    // An undyed garment with a design keeps its own average colour.
    if (!dye) a.copy(averageColor(geometry)).multiply(color)
    const pale = new T.Color(0xd8c8af)
    const shades = new Float32Array(light.length * 3),
      c = new T.Color()
    for (let k = 0; k < light.length; k++) {
      if (light[k] < 0) c.copy(pale)
      else c.lerpColors(a, b, weight?.[k] ?? 0).multiplyScalar(light[k])
      c.toArray(shades, k * 3)
    }
    entry[1].set(0xffffff)
    const cloth = variant(geometry, { color: new T.BufferAttribute(shades, 3) })
    if (trim) {
      // Light and shade stay in the vertices. The trim edge is cut per pixel.
      for (let k = 0; k < light.length; k++) shades.fill(light[k], k * 3, k * 3 + 3)
      cloth.setAttribute('guide', garmentGuide(parts[role][i]))
      node.material = entry[0] = garmentTrim(plain, role, trim, a, b)
    }
    node.geometry = own(role + i, cloth)
  }
  function design(look) {
    if (!parts.skin) return
    const skin = parts.skin[0]
    if (changed(look, sculptKeys)) {
      const source = skin.geometry
      if (sculptKeys.every((name) => !look[name])) {
        skin.node.geometry = source
        own('head', null)
      } else {
        const p = source.attributes.position.clone(),
          v = []
        const neck = skin.node.skeleton.bones.findIndex((bone) => bone.name === 'Head')
        const { skinIndex, skinWeight } = source.attributes
        for (let i = 0; i < p.count; i++) {
          let w = 0
          for (let j = 0; j < 4; j++)
            if (skinIndex.getComponent(i, j) === neck) w += skinWeight.getComponent(i, j)
          if (!w) continue
          const from = [p.getX(i), p.getY(i), p.getZ(i)]
          sculpt(id, look, from, v)
          p.setXYZ(i, ...from.map((a, j) => a + (v[j] - a) * w))
        }
        skin.node.geometry = own('head', variant(source, { position: p }))
      }
    }
    if (!paintedFace(look)) {
      skin.node.material.map = skin.map
    } else if (changed(look, Object.keys(look)) || !canvas) {
      if (!canvas) {
        const sheet = document.createElement('canvas')
        sheet.width = sheet.height = faceSize
        canvas = new T.CanvasTexture(sheet)
        canvas.colorSpace = T.SRGBColorSpace
        canvas.flipY = false
        canvas.anisotropy = 8
        canvas.wrapS = skin.map.wrapS
        canvas.wrapT = skin.map.wrapT
        owned.set('face', canvas)
      }
      drawFace(canvas.image.getContext('2d'), look, id)
      canvas.needsUpdate = true
      skin.node.material.map = canvas
    }
    for (const node of morphs)
      for (const name of bodySliders) {
        const i = node.morphTargetDictionary[name]
        if (i !== undefined) {
          // Skin grows less than the cloth over it, so it never comes through.
          const under = node === skin.node && look[name] > 0 ? 0.4 : 1
          node.morphTargetInfluences[i] = look[name] * bodyRange[name] * under
        }
      }
    for (const [role, style, second] of [
      ['top', look.topStyle, look.accent ?? '#e8dfcd'],
      ['bottom', look.bottomStyle, look.accent ?? '#e8dfcd'],
      ['shoes', null, null],
    ])
      if (changed(look, [role, role + 'Style', 'accent']))
        parts[role].forEach((_, i) =>
          paint(role, i, look[role], second, null, style && style !== 'plain' ? style : null),
        )
    const hair = parts.hair[0]
    const restyle = changed(look, ['style', 'fringe', 'hair', 'tips', 'hairLength', 'hairVolume'])
    if (restyle || changed(look, ['extra'])) {
      const authored = look.style === 'original'
      hair.node.visible = authored
      if (authored) {
        const y = hair.geometry.attributes.position
        const tip = look.tips
          ? Float32Array.from({ length: y.count }, (_, i) =>
              Math.max(0, Math.min(1, (0.085 - y.getY(i)) / 0.1)),
            )
          : null
        paint('hair', 0, look.hair, look.tips, tip)
      }
      if (authored && id !== 'male') {
        cut?.removeFromParent()
        own('cut', null)
      } else {
        // Close the gap between Alex's authored fringe roots and forehead.
        // Keep the underlayer in head space and reuse the cut's dye and lifecycle.
        const { geometry, shade, tip } = authored ? fringeRoots() : hairstyle(id, look)
        const a = look.hair
          ? new T.Color(look.hair)
          : averageColor(hair.geometry).multiplyScalar(1.15)
        const b = look.tips ? new T.Color(look.tips) : a
        const colors = new Float32Array(shade.length * 3),
          c = new T.Color()
        for (let i = 0; i < shade.length; i++)
          c.lerpColors(a, b, tip[i])
            .multiplyScalar(shade[i])
            .toArray(colors, i * 3)
        geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
        if (!cut) {
          const m = new T.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.7,
            side: T.DoubleSide,
          })
          cut = new T.Mesh(geometry, m)
          cut.name = 'Custom hair'
          cut.frustumCulled = false
          cut.receiveShadow = true
          materials.push([m, m.color.clone(), m.roughness])
        }
        cut.geometry = own('cut', geometry)
        cut.castShadow = hair.node.castShadow
        cut.layers.mask = hair.node.layers.mask
        hair.node.parent.add(cut)
      }
      const locks = authored ? hair.node : cut
      const fit = accessoryFit(scalps[id], look.extra, locks.geometry)
      const fitted = fit.position ? variant(locks.geometry, { position: fit.position }) : null
      own('fitted', fitted)
      if (fitted) locks.geometry = fitted
      // The fitted positions belong to this mesh. Keep only the anchor data.
      delete fit.position
      hair.fit = fit
    }
    if (restyle || changed(look, ['extra', 'extraColor'])) {
      worn?.removeFromParent()
      worn?.material.dispose()
      worn = trinket(id, look.extra, look.extraColor, hair.fit)
      own('trinket', worn?.geometry ?? null)
      if (worn) {
        worn.castShadow = hair.node.castShadow
        worn.layers.mask = hair.node.layers.mask
        hair.node.parent.add(worn)
      }
    }
    applied = { ...look }
  }
  return {
    model,
    apply(look) {
      design(look)
      this.wet(damp)
    },
    wet(amount) {
      damp = amount
      for (const [m, color, roughness] of materials) {
        m.color.copy(color).multiplyScalar(1 - 0.29 * amount)
        if (roughness !== undefined) m.roughness = roughness * (1 - 0.58 * amount)
      }
    },
    dispose() {
      model.removeFromParent()
      for (const skin of skins) skin.dispose()
      for (const [m] of materials) m.dispose()
      worn?.material.dispose()
      for (const resource of owned.values()) resource.dispose()
      owned.clear()
    },
  }
}

function fringeRoots() {
  const geometry = new T.SphereGeometry(1, 36, 16, 0, Math.PI * 2, 0, 1.31)
    .scale(0.078, 0.104, 0.099)
    .translate(0, 0.11, 0.0075)
  const count = geometry.attributes.position.count
  return { geometry, shade: new Float32Array(count).fill(0.66), tip: new Float32Array(count) }
}
