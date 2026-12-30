import { hairMotion } from './hair-motion.js'
import { hairLight } from './hair-light.js'
import * as T from 'three/webgpu'
import { contactShade } from '../../render/contact.ts'
import * as N from 'three/tsl'
import { clips, strideDriver } from '../../world/naruto/character/stride.js'
import templates from './morphora.json' with { type: 'json' }
import { sculpt, sides } from './sculpt.js'
import { expression, faceColor, portrait, headShape } from './portrait.js'
import { hair } from './hair.js'
import { mount } from './anchors.js'
import { tailor } from './tailor.js'

// All dimensions use a 172 cm working scale. Height in the roster is the
// anatomical crown. Silhouette bounds additionally include hair and weapons.
function rigFor(actor, d) {
  const bones = []
  function joint(parent, name, x, y, z = 0) {
    const bone = new T.Bone()
    bone.name = name
    bone.position.set(x / 1000, y / 1000, z / 1000)
    bones.push(bone)
    parent.add(bone)
    return bone
  }
  const fem = d.body === 'f'
  const template = templates[fem ? 'f' : 'm']
  // A reindeer or a cyborg can keep the shared gait and hand rig while
  // using a different knee line, reach and shoulder height.
  const bind = d.proportions ? { ...template, ...d.proportions } : template
  const {
    build = fem ? 0.86 : 1, depth = Math.sqrt(build), bulk = build,
    headSize = 1, headWidth = 1, leg = fem ? 0.94 : Math.sqrt(build),
    stance = 1, reach = 1,
  } = d
  const pivot = 1720 - (1720 - bind.head) * headSize
  const hip = joint(actor, 'Hips', 0, bind.hip)
  const body = joint(hip, 'Chest', 0, 0)
  const head = joint(body, 'Head', 0, pivot - bind.hip, 18)
  const locks = hairMotion(joint, head, body, bind, headSize, d)
  const jaw = d.battle && d.face?.shout && !d.helmet
    ? joint(head, 'Jaw', 0, (bind.eye - bind.head - 24) * headSize, -24 * headSize)
    : null
  const faceWeights = jaw ? (x, y, z, t, u) => {
    if (u <= 0) return locks.weight(x, y, z, t)
    if (y > -47 || z < -8) return null
    return [jaw, T.MathUtils.smoothstep(-y, 47, 93) * T.MathUtils.smoothstep(z, -8, 42)]
  } : locks.weight
  const armSpan = (bind.arm + (fem ? 24 : 0)) * reach
  const foreSpan = (bind.fore + (fem ? 25 : 0)) * reach
  const breadth = (bind.breadth + (fem ? 14 : 0)) * build / (fem ? 0.86 : 1)
  const limbs = sides.map((s) => {
    const name = s === 1 ? 'Left' : 'Right'
    const thigh = joint(hip, name + 'UpperLeg', s * (bind.stance + 3) * leg * stance, 0)
    const shin = joint(thigh, name + 'LowerLeg', 0, bind.knee - bind.hip)
    const foot = joint(shin, name + 'Foot', 0, bind.ankle - bind.knee)
    const arm = joint(body, name + 'UpperArm', s * breadth, bind.shoulder - bind.hip)
    const elbow = joint(arm, name + 'LowerArm', 0, -armSpan)
    const hand = joint(elbow, name + 'Hand', 0, -foreSpan)
    const held = joint(elbow, name + 'Grip', -s * 24, -foreSpan - 53, 17)
    return { s, thigh, shin, foot, arm, elbow, hand, held, tail: [] }
  })
  // The shell of a long garment encloses *both* moving legs. Its front
  // follows the forward knee, never the same anatomical leg through a
  // crossover. Back and hem have their own controls to avoid an inside-out
  // lower half when the heel kicks up.
  const skirt = ['KneeFront', 'KneeBack', 'HemFront', 'HemBack'].map((name) =>
    joint(hip, name, 0, 0))
  const train = joint(body, 'Mantle', 0, bind.shoulder - bind.hip, -76)
  // A few designs have independently animated costume extensions. Give
  // each a pivot on the chest and keep the vertices in the same skin.
  const attachments = (d.anchors || []).map(([x, y, z], i) =>
    joint(body, 'Extension' + i, x * build, (y - 950) * (bind.shoulder - bind.hip) / 410, z * depth))
  actor.updateMatrixWorld(true)
  const { part, finish } = sculpt(bones, d.emissive)
  const torso = [build, (bind.shoulder - bind.hip) / 410, depth]
  const parts = {
    extensions: attachments.map((bone) => part(bone)),
    t: part(body, 950, torso),
    pelvis: part(hip, 950, [Math.max(build, leg), 1, depth]),
    skirt: part(hip, 950, [Math.max(build, leg), 1, depth], undefined, (x, y, z) => {
      if (y > 950) return [body, T.MathUtils.smoothstep(y, 950, 1090)]
      const front = T.MathUtils.smoothstep(z, -148, 127)
      const thigh = T.MathUtils.clamp((950 - y) / 440, 0, 1)
      const shin = T.MathUtils.clamp((510 - y) / 420, 0, 1)
      if (!shin) return [hip, 1 - thigh, skirt[0], thigh * front, skirt[1], thigh * (1 - front), hip, 0]
      return [skirt[0], (1 - shin) * front, skirt[1], (1 - shin) * (1 - front),
        skirt[2], shin * front, skirt[3], shin * (1 - front)]
    }),
    cloak: part(body, 950, torso, undefined, (x, y) => [train, T.MathUtils.smoothstep(1380 - y, 0, 280)]),
    h: part(head, 0, [headSize * headWidth, headSize, headSize], [0, (bind.eye - bind.head) * headSize, 0],
      faceWeights),
    limbs: limbs.map(({ s, arm, elbow, hand, held, thigh, shin, foot }) => {
      const handScale = (d.handSize || 1) * Math.sqrt(bulk)
      const palm = part(hand, 0, [handScale, handScale, handScale], [0, fem ? 36 : 0, 0])
      const curl = d.curlHand ?? 0.17
      const fold = Array.isArray(curl) ? curl[s > 0 ? 1 : 0] : curl
      if (!d.noHands) {
        const glove = (s === -1 ? d.rightGlove : d.leftGlove) || d.glove || d.skin
        palm.hand(bind.hand, glove, s, fold, s < 0 ? d.sign : d.leftSign)
        // Close the gap left by the wrist ring when a glove curls into a fist.
        if (fold > 0.62) palm.ball(glove,
          [-s * 14, fem ? -91 : -51, 2], [33, 42, 44], null, 14)
      }
      return {
        s,
        thigh: part(thigh, 950, [leg, (bind.hip - bind.knee) / 440, leg]),
        shin: part(shin, 510, [leg, (bind.knee - bind.ankle) / 420, leg]),
        foot: part(foot, 90, [leg, bind.ankle / 90, Math.sqrt(leg)]),
        arm: part(arm, 1360, [bulk, armSpan / 280, bulk]),
        fore: part(elbow, 1080, [bulk, foreSpan / 270, bulk]),
        held: part(held),
        hand: part(hand, 0, [handScale, handScale, handScale]),
      }
    }),
  }
  return { bind, bones, parts, finish, rig: { actor, locks, jaw, body, hip, head, limbs, train, skirt, attachments } }
}

function attach(actor, bones, g, paint, tint, face) {
  const skeleton = new T.Skeleton(bones)
  const surge = tint ? N.uniform(0) : null
  const moisture = { value: new T.Vector3() }
  const material = new T.MeshLambertNodeMaterial({ vertexColors: true, map: paint })
  if (paint) material.colorNode = faceColor(paint, face)
  const wet = N.reference('value', 'vec3', moisture)
  material.outputNode = N.Fn(() => {
    const base = N.diffuseColor.rgb
    const key = N.dot(N.normalView, N.normalize(N.vec3(-0.39, 0.57, 0.72)))
    const rim = N.pow(N.oneMinus(N.saturate(N.dot(N.normalView, N.positionViewDirection))), 3)
    const fabric = N.oneMinus(N.step(0.001, N.abs(N.uv().x)))
    const texel = N.positionGeometry.xy.add(N.positionGeometry.zz.mul(N.vec2(0.46, -0.57))).mul(415)
    const threads = N.oneMinus(N.smoothstep(0.05, 0.72, N.length(N.fwidth(texel))))
      .mul(N.cos(texel.x.mul(6.283))).mul(N.sin(texel.y.mul(6.283))).mul(0.041)
    const diffuse = N.output.rgb
    const lit = N.clamp(N.dot(diffuse, N.vec3(0.28, 0.61, 0.11))
      .div(N.dot(base, N.vec3(0.28, 0.61, 0.11)).add(0.001)), 0.14, 1)
    const ramp = N.mix(N.vec3(0.64, 0.53, 0.63), N.vec3(1), N.smoothstep(-0.05, 0.04, key))
      .add(N.smoothstep(0.55, 0.63, key).mul(fabric).mul(0.096))
    const shaded = base.mul(ramp).mul(lit.mul(0.42).add(0.39)).add(diffuse.mul(0.2))
    const weave = N.oneMinus(fabric.mul(threads))
    const shine = N.vec3(0.095, 0.105, 0.147).mul(rim).mul(N.max(0.1, N.normalView.y))
    const damp = wet.y.mul(N.oneMinus(N.smoothstep(wet.x.sub(0.12), wet.x.add(0.04), N.positionWorld.y)))
    const cloth = shaded.mul(weave).mul(N.oneMinus(damp.mul(0.41))).add(shine)
    let out = g.userData.hair ? hairLight(cloth, base, key) : cloth
    if (surge) {
      // Use the same contours, strands and outline as the resting pose.
      const power = N.color(tint).mul(ramp).mul(N.float(0.83).add(rim.mul(0.58)))
      out = N.mix(out, power.add(out.mul(0.44)), N.step(0.5, N.uv().x.negate()).mul(surge))
    }
    if (g.hasAttribute('radiance')) {
      const rune = N.attribute('radiance', 'float')
      const pulse = N.sin(N.time.mul(2.4).add(N.positionGeometry.y.mul(5))).mul(0.08).add(1)
      return N.vec4(out.add(base.mul(rune.mul(pulse))), N.diffuseColor.a)
    }
    return N.vec4(out, N.diffuseColor.a)
  })()
  const outline = new T.MeshBasicNodeMaterial({ color: 0x1b1626, side: T.BackSide })
  const line = N.attribute('lineWidth', 'float')
  outline.positionNode = N.positionLocal.add(N.normalLocal.mul(line.mul(0.00145)))
  for (const m of [material, outline]) {
    const mesh = new T.SkinnedMesh(g, m)
    mesh.name = m === material ? 'Costume' : 'Ink'
    mesh.frustumCulled = false
    mesh.castShadow = m === material
    mesh.receiveShadow = m === material
    mesh.bind(skeleton)
    actor.add(mesh)
  }
  const contact = new T.Mesh(new T.CircleGeometry(0.44, 30), contactShade(0x160e22, 0.56))
  contact.rotation.x = -Math.PI / 2
  contact.position.y = 0.005
  contact.scale.y = 0.77
  actor.add(contact)
  const costume = actor.getObjectByName('Costume')
  const lines = actor.getObjectByName('Ink')
  function distance(far, shadows = true) {
    lines.visible = !far
    costume.castShadow = shadows
  }
  function dispose() {
    actor.removeFromParent()
    contact.geometry.dispose()
    contact.material.dispose()
    paint?.dispose()
    material.dispose()
    outline.dispose()
    skeleton.dispose()
    g.dispose()
  }
  // One pitch on both passes keeps every moving edge in its ink outline.
  const layers = g.userData.layers && Object.entries(g.userData.layers)
  const uncover = !layers ? null : (amount, gesture) => {
    for (const [key, layer] of layers) {
      const weight = key === 'fold' || key === gesture ? amount : 0
      costume.morphTargetInfluences[layer] = lines.morphTargetInfluences[layer] = weight
    }
  }
  const crank = g.userData.crank ? (turns) => {
    const t = (costume.morphTargetInfluences[0] + turns) % 1
    costume.morphTargetInfluences[0] = lines.morphTargetInfluences[0] = t
  } : null
  return { dispose, moisture, distance, contact, surge, crank, uncover }
}

function moveHem({ limbs, skirt }, bind) {
  for (const b of skirt) b.position.set(0, 0, 0)
  const top = (bind.hip - bind.knee) / 1000
  const low = (bind.knee - bind.ankle) / 1000
  for (const { thigh, shin } of limbs) {
    const a = thigh.rotation.x
    const b = a + shin.rotation.x
    const lift = top * (1 - Math.cos(a))
    const heel = lift + low * (1 - Math.cos(b))
    const knee = -top * Math.sin(a)
    const end = knee - low * Math.sin(b)
    const upper = skirt[knee > 0 ? 0 : 1].position
    if (Math.abs(knee) > Math.abs(upper.z))
      upper.set(0, lift * 0.38, knee * 0.98)
    const lower = skirt[end > 0 ? 2 : 3].position
    if (Math.abs(end) > Math.abs(lower.z))
      lower.set(0, heel * 0.52, end * 0.96)
  }
}

export function castModel(design) {
  const d = { skin: 0xffd0ab, hair: 0x261f32, top: 0x36405c, ...design }
  const actor = new T.Group()
  actor.name = d.id
  const { bind, bones, parts, finish, rig, move } = d.creature ? d.creature(actor, d) : rigFor(actor, d)
  if (!d.creature) {
    tailor(parts, d)
    if (!d.helmet) headShape(parts.h, d)
    if (!d.bald && !d.helmet) hair(parts.h, d)
    d.detail?.(parts, d)
  }
  const geometry = finish()
  const face = d.creature || d.helmet ? null : expression(d.id, rig.jaw, d.face)
  const resources = attach(actor, bones, geometry, face ? portrait(d) : null, d.battle && d.surge, face)
  const size = d.cm / 172
  actor.scale.setScalar(size)
  const eye = (d.eye ?? (1720 - (1720 - bind.eye) * (d.headSize || 1))) * 0.001 * size
  const portraitDistance = d.portraitDistance ? d.portraitDistance * size : undefined
  const focusZ = (d.focusZ ?? 0) * 0.001 * size
  if (d.contact) resources.contact.scale.set(d.contact[0], d.contact[1], 1)
  actor.updateMatrixWorld(true)
  const eyeOffset = rig.head.worldToLocal(new T.Vector3(0, eye, focusZ + 0.105 * size))
  const bounds = geometry.boundingBox.clone()
  bounds.min.multiplyScalar(size)
  bounds.max.multiplyScalar(size)
  const animate = move || strideDriver({
    ...rig, pump: true, legLength: (bind.hip - bind.ankle) / 1000, hipHeight: bind.hip / 1000,
    update(state) {
      face?.update(state.time)
      rig.locks?.pose?.(state, actor.rotation.y + (actor.parent?.rotation.y ?? 0))
      rig.hip.position.y -= 0.103 - bind.ankle / 1000
      for (const side of rig.limbs) {
        side.foot.rotation.y = side.s * 0.13 * (1 - state.stride)
        side.thigh.rotation.z += side.s * (d.spread ?? 0.042) * (1 - state.stride)
        side.foot.rotation.z = -side.thigh.rotation.z
        side.arm.rotation.z += side.s * (d.armOut || 0)
        side.elbow.rotation.x -= d.bend || 0
      }
      rig.train.rotation.x = 0.34 * state.stride + 0.013 * state.breath + 0.21 * state.air
      rig.train.rotation.z = 0.053 * Math.sin(state.phase * 6.28) * state.stride
      d.pose?.(rig, state)
      moveHem(rig, bind)
    },
  })
  animate(0, 0, false)
  const model = {
    id: d.id, name: d.name, cm: d.cm, size, eye, eyeOffset, bounds, actor, rig, clips, portraitDistance, focusZ,
    summons: d.summons, uncover: resources.uncover, expression: d.battle ? face : null,
    selective: d.active?.selective,
    tipsOfArms: d.tipsOfArms, grip: d.grip, dualGrip: d.dualGrip, tip: d.tip, otherTip: d.otherTip, bowGrip: d.bowGrip, creature: !!d.creature, contact: resources.contact,
    animate, distance: resources.distance, surge: resources.surge, crank: resources.crank, damp: [resources.moisture], dispose: resources.dispose,
    triangles: geometry.index.count / 3,
  }
  mount(actor, model)
  return model
}
