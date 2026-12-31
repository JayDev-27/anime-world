import * as T from 'three/webgpu'
import { device } from '../render/device.ts'
import { castRealm } from '../shared/cast/techniques.js'
import { prepareFighter, fighterModel } from '../shared/cast/playable.js'
import { isTraveler, playableId } from '../shared/allies.js'
import { prepareModel } from '../shared/morphora.js'
import { prepareFigure } from '../shared/figure.js'
import { createAlly, prepareSlayers } from '../shared/guest.js'
import { corps } from '../world/demon-slayer/character/corps-cast.js'
import { travelerAvatar } from '../shared/traveler.js'

// Heads differ in height, and big hair needs more room above the face.
const framing = {
  female: [0.075, 0.6],
  naruto: [0.1, 0.62],
  annie: [0.075, 0.58],
  kakashi: [0.13, 0.68],
  // The valley's bodies hold the head joint a little higher.
  ...Object.fromEntries(Object.keys(corps).map((id) => [id, [0.045, 0.52]])),
  inosuke: [0.075, 0.58],
  flame: [0.055, 0.56],
  sound: [0.065, 0.62],
  stone: [0.075, 0.68],
}

// A small photo booth with its own canvas. Side light, a bright rim and a
// clear background, so the portrait sits straight on the game.
export async function bustStudio(large = 512, small = 224) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = large
  const renderer = await device(canvas, { alpha: true })
  renderer.setPixelRatio(1)
  renderer.setSize(large, large, false)
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = T.NeutralToneMapping
  const scene = new T.Scene()
  const key = new T.DirectionalLight('#fff3e2', 2.7)
  key.position.set(-2.4, 2.8, 2.6)
  const rim = new T.DirectionalLight('#bcd4ff', 3.2)
  rim.position.set(2.6, 2.4, -2.2)
  scene.add(key, rim, new T.HemisphereLight('#ffffff', '#a08a94', 2.5))
  const lens = new T.PerspectiveCamera(20, 1, 0.1, 8)
  const face = new T.Vector3()
  function thumbnail() {
    const sheet = Object.assign(document.createElement('canvas'), { width: small, height: small })
    const ink = sheet.getContext('2d')
    ink.imageSmoothingQuality = 'high'
    ink.drawImage(canvas, 0, 0, small, small)
    return sheet.toDataURL('image/webp', 0.92)
  }

  async function shootCast(model) {
    try {
      model.actor.rotation.y = -0.65
      scene.add(model.actor)
      const offset = Math.sin(-0.65) * model.focusZ
      const depth = Math.cos(-0.65) * model.focusZ
      const away = model.portraitDistance ?? model.size * 1.82
      const y = model.eye - 0.018 * model.size
      lens.far = Math.max(8, away * 3)
      lens.position.set(offset, y + 0.045, depth + away)
      lens.lookAt(offset, y, depth)
      lens.updateProjectionMatrix()
      await renderer.compileAsync(scene, lens)
      renderer.render(scene, lens)
      return thumbnail()
    } finally {
      lens.far = 8
      lens.updateProjectionMatrix()
      model.dispose()
    }
  }

  return {
    prepare(id) {
      if (castRealm.has(id)) return prepareFighter(id)
      if (playableId(id) in corps) return prepareSlayers(id)
      if (isTraveler(id)) return prepareModel(id)
      return Promise.all([prepareModel('male'), prepareFigure(id)])
    },
    async shoot(id, yaw = -0.92) {
      if (castRealm.has(id)) {
        await prepareFighter(id)
        return shootCast(fighterModel(id))
      }
      if (playableId(id) in corps) {
        await prepareSlayers(id)
        return shootCast(createAlly(id))
      }
      const base = isTraveler(id) ? id : 'male'
      await prepareModel(base)
      const avatar = travelerAvatar(base, isTraveler(id) ? undefined : id)
      try {
        await avatar.ready
        // Three quarters to the side, looking in toward the game.
        const pose = { x: 0, y: 0, z: 0, yaw, stride: 0, gait: 0, run: 0, air: 0 }
        avatar(scene, { ...pose, altitude: 0 }, 0.4)
        avatar.subjects[1].visible = false
        scene.updateMatrixWorld(true)
        const [up, span] = framing[id] ?? [0.09, 0.6]
        let head
        avatar.subjects[0].traverseVisible((node) => {
          if (/^head$/i.test(node.name)) head ??= node
        })
        if (head) head.getWorldPosition(face)
        else face.set(0, 1.5, 0)
        const away = span / 2 / Math.tan((lens.fov * Math.PI) / 360)
        lens.position.set(face.x, face.y + up + 0.05, face.z + away)
        lens.lookAt(face.x, face.y + up, face.z)
        // Textures upload during the first pass and are complete in the second.
        await renderer.compileAsync(scene, lens)
        renderer.render(scene, lens)
        await new Promise(requestAnimationFrame)
        renderer.render(scene, lens)
        return thumbnail()
      } finally {
        avatar(scene, null)
        avatar.dispose()
      }
    },
    dispose() {
      renderer.dispose()
    },
  }
}
