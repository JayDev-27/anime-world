import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { clothLight } from '../world/naruto/character/material-nodes.js'
import { bendFingers } from '../world/naruto/character/hand-fit.js'
import { fitSakura, vestPrint } from '../world/naruto/character/sakura-fit.js'
import { corps } from '../world/demon-slayer/character/corps-cast.js'
import { handBones, handPose } from './morphora.js'
import { weave } from './weave.js'
import { castRealm } from './cast/techniques.js'
import { combCostume } from './cast/morphora-hair.js'
import { prepareFighter } from './cast/playable.js'

// Morphora bodies for the cast. scripts/slim-model.mjs makes each file from the
// authored one: a merged cloth mesh with painted corners and a skin with a face.
const cast = (name) => new URL(`../world/naruto/character/${name}.glb`, import.meta.url)
const mage = (name) => new URL(`../world/black-clover/character/${name}.glb`, import.meta.url)
const valley = (name) => new URL(`../world/demon-slayer/character/${name}.glb`, import.meta.url)
export const figures = {
  'resident-sumi': new URL('../world/tokyo-ghoul/character/sumi.glb', import.meta.url),
  'resident-forge': new URL('../world/tokyo-ghoul/character/forge.glb', import.meta.url),
  'resident-lake': new URL('../world/fullmetal-alchemist/character/lake.glb', import.meta.url),
  'resident-plum': new URL('../world/fullmetal-alchemist/character/plum.glb', import.meta.url),
  'resident-reed': new URL('../world/tensura/character/reed.glb', import.meta.url),
  'resident-maple': new URL('../world/tensura/character/maple.glb', import.meta.url),
  'resident-juniper': new URL('../world/frieren/character/juniper.glb', import.meta.url),
  'resident-shale': new URL('../world/frieren/character/shale.glb', import.meta.url),
  'resident-cedar': new URL('../world/my-hero-academia/character/cedar.glb', import.meta.url),
  'resident-spruce': new URL('../world/my-hero-academia/character/spruce.glb', import.meta.url),
  naruto: cast('naruto'),
  sakura: cast('sakura'),
  kakashi: cast('kakashi'),
  itachi: cast('itachi'),
  ...Object.fromEntries(
    ['maren', 'odo', 'linnea', 'ren', 'suzu', 'isolde', 'pip', 'thessaly'].map((id) => [
      id,
      mage(id),
    ]),
  ),
  ...Object.fromEntries(
    ['lanternist', 'apprentice', 'gen', 'jin', 'uta', 'mio', 'ichi', 'chiyo', 'sora', 'natsu'].map(
      (id) => [id, valley(id)],
    ),
  ),
  ...Object.fromEntries(Object.keys(corps).map((id) => [id, valley('corps-' + id)])),
}
/** Remove hidden sleeve skin and free torso-pinned elbow weights on Naruto's jacket. */
function fitNaruto(scene) {
  scene.traverse((node) => {
    if (!node.isSkinnedMesh) return
    const { geometry: g, skeleton } = node
    const { position, skinIndex, skinWeight } = g.attributes
    if (!skinIndex || !skinWeight) return
    const names = skeleton.bones.map((b) => b.name)
    const armBones = new Set(
      names.map((n, i) => (/^(Left|Right)(Upper|Lower)Arm$/.test(n) ? i : -1)).filter((i) => i >= 0),
    )
    if (node.name.startsWith('cloth') || node.material?.name === 'cloth') {
      if (g.userData.freedSleeves) return
      const torsoBones = new Set(
        names
          .map((n, i) => (/^(Hips|Spine|Chest|UpperChest)$/.test(n) ? i : -1))
          .filter((i) => i >= 0),
      )
      const upperL = names.indexOf('LeftUpperArm'),
        upperR = names.indexOf('RightUpperArm')
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i),
          y = position.getY(i)
        if (Math.abs(x) <= 0.145 || y <= 0.9 || y >= 1.13) continue
        const js = [0, 1, 2, 3].map((k) => skinIndex.getComponent(i, k))
        const ws = [0, 1, 2, 3].map((k) => skinWeight.getComponent(i, k))
        let wArm = 0,
          wTorso = 0
        for (let k = 0; k < 4; k++) {
          if (armBones.has(js[k])) wArm += ws[k]
          else if (torsoBones.has(js[k])) wTorso += ws[k]
        }
        if (wArm <= 0.25 || wTorso <= 0) continue
        const upper = x > 0 ? upperL : upperR
        let target = js.indexOf(upper)
        if (target < 0) target = ws.findIndex((_, k) => torsoBones.has(js[k]))
        for (let k = 0; k < 4; k++) if (torsoBones.has(js[k])) ws[k] = 0
        js[target] = upper
        ws[target] += wTorso
        const sum = ws[0] + ws[1] + ws[2] + ws[3] || 1
        skinIndex.setXYZW(i, js[0], js[1], js[2], js[3])
        skinWeight.setXYZW(i, ws[0] / sum, ws[1] / sum, ws[2] / sum, ws[3] / sum)
      }
      skinIndex.needsUpdate = skinWeight.needsUpdate = true
      g.userData.freedSleeves = true
      return
    }
    if (!node.name.startsWith('skin') && node.material?.name !== 'mat_body_skin') return
    if (!g.index || g.userData.trimmedSleeve) return
    const inside = new Uint8Array(position.count)
    for (let i = 0; i < position.count; i++) {
      const x = Math.abs(position.getX(i)),
        y = position.getY(i)
      if (x <= 0.155 || y <= 0.85 || y >= 1.16) continue
      let w = 0
      for (let k = 0; k < 4; k++) {
        if (armBones.has(skinIndex.getComponent(i, k))) w += skinWeight.getComponent(i, k)
      }
      if (w > 0.75) inside[i] = 1
    }
    const old = g.index.array
    const keep = []
    for (let i = 0; i < old.length; i += 3) {
      if (inside[old[i]] && inside[old[i + 1]] && inside[old[i + 2]]) continue
      keep.push(old[i], old[i + 1], old[i + 2])
    }
    if (keep.length < old.length) g.setIndex(keep)
    g.userData.trimmedSleeve = true
  })
}

export const hasFigure = (id) => Object.hasOwn(figures, id)

const loaded = new Map()
const pending = new Map()
let loader
const fetchModel = (url) => (loader ??= new GLTFLoader()).loadAsync(url.href)
export function prepareFigure(id, read = fetchModel) {
  if (castRealm.has(id)) return prepareFighter(id)
  if (!hasFigure(id)) return Promise.resolve()
  if (!pending.has(id))
    pending.set(
      id,
      read(figures[id]).then(
        ({ scene }) => {
          for (const name of ['Hips', 'Chest', 'Head', 'LeftUpperArm', 'RightFoot'])
            if (!scene.getObjectByName(name)) throw new Error(`${id} has no ${name} bone`)
          if (id === 'sakura') fitSakura(scene)
          if (id === 'naruto') fitNaruto(scene)
          combCostume(scene, id, corps)
          loaded.set(id, scene)
        },
        (error) => {
          pending.delete(id)
          throw error
        },
      ),
    )
  return pending.get(id)
}

/** Cloth and skin share the light of the rest of the cast. */
function surface(source, moisture, chakra, pattern, hair, vest) {
  const m = new T.MeshLambertNodeMaterial({ side: source.side })
  m.name = source.name
  const paint = N.attribute('color', 'vec4').rgb
  if (source.map) {
    m.colorNode = N.texture(source.map).rgb.mul(paint).mul(N.color(source.color))
    clothLight(m, { moisture, chakra: { value: 0 } })
  } else {
    // Stored as square roots, so dark cloth keeps its shading in eight bits.
    const dye = paint.mul(paint)
    m.colorNode = vest ? vestPrint(dye) : pattern ? weave(pattern, dye) : dye
    clothLight(m, { moisture, chakra, hair })
  }
  return m
}
/** A thin dark shell. It keeps about one width on screen and fades far away. */
function inkMaterial() {
  const m = new T.MeshBasicNodeMaterial({ side: T.BackSide, color: 0x1c1420 })
  const far = N.positionView.z.negate()
  // Alpha is zero on faces and hair. A shell with no width would lie exactly on
  // the surface and darken it, so those parts are cut away.
  const width = N.attribute('color', 'vec4').a
  m.positionNode = N.positionLocal.add(
    N.normalLocal.mul(
      far
        .mul(0.0011)
        .clamp(0.0009, 0.0042)
        .mul(width)
        .mul(N.smoothstep(26, 14, far)),
    ),
  )
  m.maskNode = width.greaterThan(0.5)
  return m
}

/** Drop the stature the author gave the whole body. Returns what is left. */
function unify(model, pelvis) {
  const top = model.children.length ? [model, ...model.children] : [model]
  for (const node of top)
    if (node.name.startsWith('Character_')) {
      node.scale.setScalar(1)
      node.position.set(0, 0, 0)
    }
  let own = 1
  for (let node = pelvis.parent; node && node !== model; node = node.parent) own *= node.scale.x
  return own
}
/** Put the joints above the hips where the bones of this body are. */
function settle(joints, pelvis, { hip, body, head, limbs }, scale) {
  const bone = new Map(joints.map(([b, joint]) => [joint, b]))
  const kept = joints.map(([b]) => b.quaternion.clone())
  for (const [b] of joints) b.quaternion.identity()
  let root = pelvis
  while (root.parent) root = root.parent
  root.updateMatrixWorld(true)
  const from = new T.Vector3()
  const place = (joint, parent) => {
    bone.get(joint).getWorldPosition(joint.position)
    joint.position.sub(bone.get(parent).getWorldPosition(from)).multiplyScalar(scale)
  }
  place(body, hip)
  place(head, body)
  for (const { arm, elbow } of limbs) {
    place(arm, body)
    place(elbow, arm)
  }
  joints.forEach(([b], i) => b.quaternion.copy(kept[i]))
}

const swing = /^(Hair|Tie\d)$/
/**
 * Hang a body on the joints that every ally animates. The rig is usable at
 * once. If the file is still on its way, the body joins it on arrival, and
 * `worn` hears about it. With `fit` the file's own stature is ignored, every
 * body stands with its hips at one height, and the joints above the hips move to
 * where this body has them, so that masks and belts sit where they belong.
 */
export function dress(id, rig, worn, fit = false) {
  const { actor, hip, body, head, limbs } = rig
  const moisture = { value: new T.Vector3() }
  const chakra = { value: 0 }
  const owned = []
  let gone = false
  let distance = () => {}
  function attach() {
    if (gone) return
    const model = clone(loaded.get(id))
    model.name = 'Morphora · ' + id
    const sources = { Hips: hip, Chest: body, Head: head }
    for (const { s, arm, elbow, thigh, shin, foot } of limbs) {
      const side = s > 0 ? 'Left' : 'Right'
      Object.assign(sources, {
        [side + 'UpperArm']: arm,
        [side + 'LowerArm']: elbow,
        [side + 'UpperLeg']: thigh,
        [side + 'LowerLeg']: shin,
        [side + 'Foot']: foot,
      })
    }
    const joints = []
    const loose = []
    const meshes = []
    model.traverse((node) => {
      if (node.isBone && sources[node.name]) joints.push([node, sources[node.name]])
      if (node.isBone && swing.test(node.name)) loose.push([node, node.quaternion.clone()])
      if (node.isMesh) meshes.push(node)
    })
    const ink = inkMaterial()
    owned.push(ink)
    const near = [],
      far = []
    for (const node of meshes) {
      const coarse = node.name.endsWith('-far')
      ;(coarse ? far : near).push(node)
      node.visible = !coarse
      // Only a file made with --coat knows where its cloth lies.
      const pattern = node.geometry.hasAttribute('_coat') && id
      const hair = !coarse && node.geometry.hasAttribute('comb')
      node.material = surface(node.material, moisture, chakra, pattern, hair, !!node.geometry.userData.fittedGloves)
      node.frustumCulled = false
      node.castShadow = node.receiveShadow = true
      owned.push(node.material, node.skeleton)
      if (coarse) continue
      const line = new T.SkinnedMesh(node.geometry, ink)
      line.name = 'ink'
      line.frustumCulled = false
      line.bind(node.skeleton, node.bindMatrix)
      node.parent.add(line)
      near.push(line)
    }
    // Far away the ink has faded, so the coarse body goes without it.
    if (far.length)
      distance = (away, shadow = true) => {
        for (const node of near) node.visible = !away
        for (const node of far) node.visible = away
        for (const node of meshes) node.castShadow = shadow
      }
    const pelvis = model.getObjectByName('Hips')
    const rest = pelvis.position.clone()
    const standing = hip.userData.rest ?? 0.957
    let scale = standing / rest.y
    let own = 1
    if (fit) {
      own = unify(model, pelvis)
      scale /= own
      settle(joints, pelvis, { hip, body, head, limbs }, scale)
    }
    model.scale.setScalar(scale)
    // Slim soles would hover just above the ground.
    if (fit) model.position.y = -0.017
    const span = scale * own
    const fingers = handBones(model)
    const hands = limbs.map(({ s, elbow }) => ({ elbow, digits: fingers.filter(h => h.s === s) }))
    const poseHand = id === 'sakura' ? bendFingers : handPose
    const turn = new T.Quaternion()
    const angle = new T.Euler()
    const update = model.updateMatrixWorld
    model.updateMatrixWorld = function (force) {
      for (const [bone, joint] of joints) bone.quaternion.copy(joint.quaternion)
      pelvis.position.set(
        rest.x + hip.position.x / span,
        rest.y + (hip.position.y - standing) / span,
        rest.z + hip.position.z / span,
      )
      for (const { elbow, digits } of hands) {
        const bend = 2 * Math.acos(Math.min(1, Math.abs(elbow.quaternion.w)))
        const relaxed = 0.3 + 0.42 * Math.min(1, bend / 1.3)
        const grip = actor.userData.grip ?? 0
        poseHand(digits, relaxed + (1.35 - relaxed) * grip)
      }
      const { time = 0, pace = 0 } = rig.wind ?? {}
      loose.forEach(([bone, still], i) => {
        const wave = Math.sin(time * (2.6 + pace) - i * 0.8)
        if (bone.name === 'Hair') {
          // Backward lift with speed. The side swing lags the head turn.
          angle.set(0.081 * pace + 0.024 * wave, 0.02 * Math.sin(time * 2.3),
            (0.024 + 0.018 * pace) * Math.sin(time * (1.8 + pace) - 0.67))
        } else angle.set(-0.05 * pace + 0.03 * wave, 0, 0.025 * Math.sin(time * 1.9 - i))
        bone.quaternion.copy(still).multiply(turn.setFromEuler(angle))
      })
      update.call(this, force)
    }
    actor.add(model)
    worn?.(model, scale)
  }
  if (loaded.has(id)) attach()
  else
    prepareFigure(id)
      .then(attach)
      .catch((error) => console.error(`Could not dress ${id}.`, error))
  return {
    moisture,
    chakra,
    /** The coarse body for people far away. Not every file has one. */
    distance: (away, shadow) => distance(away, shadow),
    dispose() {
      gone = true
      for (const thing of owned) thing.dispose()
    },
  }
}
