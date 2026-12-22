import { heldView } from './held-view.js'
import { finish as pipeline } from '../../../render/finish.ts'

export function displayScale(width, height, dpr, scale = 1) {
  return Math.max(1, Math.min(dpr, 3, Math.sqrt((3840 * 2160) / (width * height)))) * scale
}

export function finish(renderer, camera) {
  const held = heldView(renderer)
  const post = pipeline(renderer)
  const render = (scene, view = camera, actor) => {
    post.draw(
      scene,
      view,
      (target) => {
        if (!held.draw(scene, view, target)) renderer.render(scene, view)
      },
      0,
      0,
      actor ? { object: actor } : undefined,
    )
  }
  render.configure = (quality) => {
    held.reset()
    post.configure(quality)
  }
  return render
}
