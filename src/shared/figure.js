import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { clothLight } from '../world/naruto/character/material-nodes.js'
import { handBones, handPose } from './morphora.js'

// Morphora bodies for the cast. scripts/slim-model.mjs makes each file from the
// authored one: a merged cloth mesh with painted corners and a skin with a face.
const cast = (name) => new URL(`../world/naruto/character/${name}.glb`, import.meta.url)
const mage = (name) => new URL(`../world/black-clover/character/${name}.glb`, import.meta.url)
const valley = (name) => new URL(`../world/demon-slayer/character/${name}.glb`, import.meta.url)
export const figures = {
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
    ['lanternist', 'apprentice', 'gen', 'jin', 'uta', 'mio', 'ichi', 'chiyo', 'sora', 'natsu'].map((id) => [
      id,
      valley(id),
    ]),
  ),
}
export const hasFigure = (id) => Object.hasOwn(figures, id)

const loaded = new Map()
const pending = new Map()
let loader
const fetchModel = (url) => (loader ??= new GLTFLoader()).loadAsync(url.href)
export function prepareFigure(id, read = fetchModel) {
  if (!hasFigure(id)) return Promise.resolve()
  if (!pending.has(id))
    pending.set(
      id,
      read(figures[id]).then(
        ({ scene }) => {
          for (const name of ['Hips', 'Chest', 'Head', 'LeftUpperArm', 'RightFoot'])
            if (!scene.getObjectByName(name)) throw new Error(`${id} has no ${name} bone`)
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
function surface(source, moisture, chakra) {
  const m = new T.MeshLambertNodeMaterial({ side: source.side })
  m.name = source.name
  const paint = N.attribute('color', 'vec4').rgb
  if (source.map) {
    m.colorNode = N.texture(source.map).rgb.mul(paint).mul(N.color(source.color))
    clothLight(m, { moisture, chakra: { value: 0 } })
  } else {
    // Stored as square roots, so dark cloth keeps its shading in eight bits.
    m.colorNode = paint.mul(paint)
    clothLight(m, { moisture, chakra })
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

const swing = /^(Hair|Tie\d)$/
/**
 * Hang a body on the joints that every ally animates. The rig is usable at
 * once. If the file is still on its way, the body joins it on arrival, and
 * `worn` hears about it.
 */
export function dress(id, rig, worn) {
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
      node.material = surface(node.material, moisture, chakra)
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
    const scale = standing / rest.y
    model.scale.setScalar(scale)
    const hands = handBones(model)
    const turn = new T.Quaternion()
    const angle = new T.Euler()
    const update = model.updateMatrixWorld
    model.updateMatrixWorld = function (force) {
      for (const [bone, joint] of joints) bone.quaternion.copy(joint.quaternion)
      pelvis.position.set(
        rest.x + hip.position.x / scale,
        rest.y + (hip.position.y - standing) / scale,
        rest.z + hip.position.z / scale,
      )
      for (const s of [1, -1]) {
        const { elbow } = limbs.find((l) => l.s === s)
        const bend = 2 * Math.acos(Math.min(1, Math.abs(elbow.quaternion.w)))
        const relaxed = 0.3 + 0.42 * Math.min(1, bend / 1.3)
        const grip = actor.userData.grip ?? 0
        handPose(
          hands.filter((h) => h.s === s),
          relaxed + (1.35 - relaxed) * grip,
        )
      }
      const { time = 0, pace = 0 } = rig.wind ?? {}
      loose.forEach(([bone, still], i) => {
        const wave = Math.sin(time * (2.6 + pace) - i * 0.8)
        angle.set(-0.05 * pace + 0.03 * wave, 0, 0.025 * Math.sin(time * 1.9 - i))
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
