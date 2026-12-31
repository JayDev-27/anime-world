import { aura } from './aura.js'
import { hundredSeal } from './sakura-fit.js'
import { dressForm, mount } from '../../../shared/cast/anchors.js'
import { dress as morphora, hasFigure } from '../../../shared/figure.js'
import * as T from 'three'
import { studio, joint, sides } from './sculpt.js'
import { portrait } from './portrait.js'
import { outfit } from './outfit.js'
import { clips, strideDriver } from './stride.js'

export const cast = [
  {
    id: 'naruto',
    name: 'Naruto',
    skin: 0xffbf91,
    hair: 0xffca20,
    iris: 0x268ad8,
    size: 0.963,
    color: 0xffad27,
    forms: ['Sage Mode', 'Kurama Chakra Mode'],
  },
  {
    id: 'kakashi',
    name: 'Kakashi',
    skin: 0xf6c39e,
    hair: 0xd8e1ec,
    iris: 0x383441,
    size: 1.034,
    color: 0x64dcff,
    forms: ['Dual Mangekyō Sharingan'],
  },
  {
    id: 'sakura',
    name: 'Sakura',
    skin: 0xffd1b1,
    hair: 0xff94ad,
    iris: 0x418266,
    size: 0.931,
    color: 0x62ffd4,
    forms: ['Strength of a Hundred'],
  },
  {
    id: 'itachi',
    name: 'Itachi',
    skin: 0xf7c8aa,
    hair: 0x232130,
    iris: 0xc11a29,
    size: 1.01,
    color: 0xff5136,
    forms: ['Mangekyō Sharingan', 'Susanoo'],
  },
]

export function skeleton(hero) {
  const actor = new T.Group()
  actor.name = hero.id
  actor.scale.setScalar(hero.size)
  const hip = joint(actor, 0, 0.957, 0, 'hip')
  const body = joint(hip, 0, 0, 0, 'body')
  const head = joint(body, 0, 0.557, 0, 'head')
  const limbs = sides.map((s) => {
    const thigh = joint(hip, s * 0.101)
    const shin = joint(thigh, 0, -0.443)
    const foot = joint(shin, 0, -0.444, 0, s === 1 ? 'foot-l' : 'foot-r')
    const arm = joint(body, s * (hero.id === 'sakura' ? 0.178 : 0.21), 0.434)
    const elbow = joint(arm, 0, -0.288)
    return { s, thigh, shin, foot, arm, elbow, tail: [] }
  })
  return { actor, hip, body, head, limbs }
}

export function shinobi(hero) {
  const rig = skeleton(hero)
  const { actor, hip, body, head, limbs } = rig
  const sakura = hero.id === 'sakura'
  let seal
  let mode = 0
  function sockets(model) {
    if (sakura) {
      seal = hundredSeal(model.getObjectByName('Head'))
      seal.visible = mode > 0
    }
    for (const limb of limbs) {
      const wrist = model.getObjectByName(limb.s > 0 ? 'LeftHand' : 'RightHand')
      limb.hand = joint(wrist, -limb.s * 0.022, -0.069, 0.003, 'Palm center')
    }
  }
  const figure = hasFigure(hero.id) ? morphora(hero.id, rig, sakura ? sockets : null) : null
  let face = () => {}
  let dress = () => {}
  const damp = []
  if (figure) damp.push(figure.moisture)
  else {
    const s = studio()
    face = portrait(s, head, hero)
    dress = outfit(s, rig, hero)
    s.bake()
    if (sakura) sockets(actor)
  }
  actor.traverse((o) => {
    const wet = o.material?.userData.moisture
    if (wet && !damp.includes(wet)) damp.push(wet)
  })
  const effects = aura(hero, { ...rig, palette: figure?.chakra })
  const poseRig = strideDriver({
    ...rig,
    update(pose) {
      face(pose.time, mode > 0, pose.sprint * pose.stride)
      const idle = (1 - pose.moving) * (1 - pose.air) * (1 - pose.gesture)
      hip.rotation.y += idle * (hero.id === 'kakashi' ? 0.16 : -0.089)
      body.rotation.y += 0.062 * idle
      for (const { arm, elbow, s } of limbs) {
        arm.rotation.x += idle * (0.053 * s + 0.031 * pose.breath)
        elbow.rotation.x -= idle * (0.064 + 0.076 * s)
      }
      dress(pose, mode)
      rig.wind = { time: pose.time, pace: pose.stride * (0.5 + pose.sprint) }
      effects(pose, mode)
    },
  })
  let clock = 0
  function animate(dt, speed, jump, clip = -1, motion) {
    const water = motion?.water
    clock += dt
    for (const uniform of damp)
      uniform.value.set(actor.position.y + (water?.line ?? 0), water?.damp ?? 0, clock * 2.4)
    poseRig(dt, speed, jump, clip, motion)
  }
  const transform = (i) => {
    mode = i
    if (seal) seal.visible = mode > 0
  }
  function poseHands(run, elapsed) {
    const fist = run?.id === 'chakra-fists' || run?.id === 'blossom-impact'
    const weight = run ? T.MathUtils.smoothstep(elapsed, 0, Math.min(0.23, run.wind * 0.79)) *
      (1 - T.MathUtils.smoothstep(elapsed - run.wind, 0.08, 0.32)) : 0
    actor.userData.grip = fist ? weight : 0
    if (seal) seal.visible = mode > 0 || run?.id === 'hundred-seal' && elapsed < run.end
  }
  function dispose() {
    actor.removeFromParent()
    const resources = new Set()
    actor.traverse((o) => {
      if (o.geometry) {
        resources.add(o.material)
        resources.add(o.geometry)
        if (!figure && o.isSkinnedMesh) resources.add(o.skeleton)
      }
    })
    for (const resource of resources) resource.dispose()
    figure?.dispose()
  }
  animate(0, 0, false)
  const model = { ...hero, rig, face, actor, damp, animate, clips, transform, dispose }
  if (sakura) {
    model.poseHands = poseHands
    model.eye = 1.56 * hero.size
    model.eyeOffset = new T.Vector3(0, 0.07, 0.112)
    model.focusZ = 0
    mount(actor, model)
  }
  dressForm(actor, model)
  return model
}
