import * as T from 'three/webgpu'
import { rig } from '../shared/traveler.js'
import { bindModel } from '../shared/morphora.js'
import { trinket } from '../shared/trinkets.js'

// Render the real attachment on its own, free of hair occlusion. The studs are
// far apart in head space, so turn the pair together for the catalogue view.
const angles = {
  halo: [0.52, -0.19, -0.12],
  earrings: [0.12, -1.39, 0],
  flower: [0.1, -1.29, 0.12],
  headband: [0.28, -0.52, -0.12],
  patch: [0.16, -0.38, 0],
  ears: [0.05, -0.24, -0.05],
}

export function attachmentSample(slot, look) {
  const piece = trinket(slot, look.extra, look.extraColor)
  if (!piece) return
  piece.rotation.set(...(angles[look.extra] ?? [0.2, -0.26, -0.06]))
  const bounds = new T.Box3().setFromObject(piece, true)
  const size = bounds.getSize(new T.Vector3())
  piece.position.sub(bounds.getCenter(new T.Vector3()))
  return {
    root: piece,
    height: 0,
    span: Math.max(size.x * 0.95, size.y) * 1.25,
    release() {
      piece.geometry.dispose()
      piece.material.dispose()
    },
  }
}

function displayModel(slot) {
  // This display is never registered as a player. Changing its trim, haircut
  // or pose must not change the current outfit, history or saved game.
  const actor = rig(376, 'passenger', true)
  const { root, hips } = actor.bones
  root.scale.setScalar(1)
  const layer = bindModel(slot, actor.bones, hips.position.y)
  const female = slot === 'female'
  return {
    sample(part, look) {
      const top = part === 'topStyle'
      const garment = top || part === 'bottomStyle'
      const angle = garment ? -0.32 : part === 'fringe' ? -0.06 : -0.41
      actor.pose(0, { task: 'travel', x: 0, y: 0, z: 0, gait: 0, run: 0, air: 0, stride: 0, yaw: angle })
      layer.apply({ ...look, extra: 'none' })
      layer.model.children.forEach((child, i) => {
        child.visible = !garment || i === (top ? 1 : 2)
      })
      if (top) return { root, height: female ? 1.046 : 1.09, span: 0.88 }
      if (garment) return { root, height: female ? 0.699 : 0.51, span: female ? 0.56 : 1.02 }
      const long = ['long', 'braids', 'twintails', 'ponytail'].includes(look.style)
      return { root, height: (female ? 1.473 : 1.55) - (long ? 0.052 : 0), span: long ? 0.57 : 0.443 }
    },
    dispose: () => layer.dispose(),
  }
}

export function sampleRenderer(renderer, booth) {
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 8)
  const models = new Map()
  const canvas = renderer.domElement
  function draw({ slot, look, sheet, part }) {
    if (!sheet.isConnected || !canvas.width || !canvas.height) return
    if (part !== 'extra' && !models.has(slot)) models.set(slot, displayModel(slot))
    const sample = part === 'extra'
      ? attachmentSample(slot, look)
      : models.get(slot).sample(part, look)
    if (!sample) return
    const { root, span, height } = sample
    const w = canvas.width, h = canvas.height
    const cropHeight = Math.min(h, w * sheet.height / sheet.width)
    const cropWidth = cropHeight * sheet.width / sheet.height
    const perPixel = span / cropHeight
    camera.left = -(camera.right = w * perPixel / 2)
    camera.bottom = -(camera.top = h * perPixel / 2)
    camera.position.set(0, height, 3)
    camera.updateProjectionMatrix()
    booth.add(root)
    try {
      renderer.render(booth, camera)
      sheet.getContext('2d').drawImage(canvas,
        (w - cropWidth) / 2, (h - cropHeight) / 2, cropWidth, cropHeight,
        0, 0, sheet.width, sheet.height)
      sheet.dataset.ready = 'true'
    } finally {
      root.removeFromParent()
      sample.release?.()
    }
  }
  return {
    draw,
    dispose() {
      for (const display of models.values()) display.dispose()
      models.clear()
    },
  }
}
