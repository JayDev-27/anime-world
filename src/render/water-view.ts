import { Matrix4, type PerspectiveCamera, type RenderTarget } from 'three/webgpu'
import { still } from './still.ts'

type Detail = { cinematic?: boolean; samples?: number }

/** Retain the project's base mirror sizes and add higher resolution tiers.
 * The long axis follows the display so a portrait lens gets the same detail. */
export function reflectionSize(aspect: number, base: number, quality: Detail, photo: boolean) {
  const long = photo
    ? 2560
    : quality.cinematic
      ? 1920
      : quality.samples === 8
        ? 1280
        : quality.samples === 4
          ? 960
          : base
  const short = Math.round(long * Math.min(aspect, 1 / aspect))
  return aspect >= 1 ? [long, Math.max(1, short)] : [Math.max(1, short), long]
}

/** A mirror is locked to the presentation lens, including camera interpolation,
 * Photo mode, portrait rotation and changes to field of view. Only a completely
 * stationary lens can reuse a reflection of the moving world for a short time. */
export function waterView(target: RenderTarget, interval: number) {
  const base = target.width
  const prior = new Matrix4()
  const projection = new Matrix4()
  let last = -Infinity
  let detail: Detail = {}
  let changed = true
  let photo = false
  return {
    configure(q: Detail) {
      if (detail.cinematic !== q.cinematic || detail.samples !== q.samples) changed = true
      detail = q
    },
    invalidate() {
      last = -Infinity
    },
    due(view: PerspectiveCamera, now: number, force = false) {
      const resized = changed || photo !== still.active || !view.projectionMatrix.equals(projection)
      if (resized) {
        changed = false
        photo = still.active
        const [w, h] = reflectionSize(view.aspect, base, detail, photo)
        target.setSize(w, h)
        projection.copy(view.projectionMatrix)
      }
      const moved = !view.matrixWorld.equals(prior)
      if (
        !force &&
        !resized &&
        !moved &&
        now >= last &&
        (now === last ||
          now - last <
            (detail.cinematic || photo ? 0 : detail.samples === 8 ? 1 / 30 - 0.00001 : interval))
      )
        return false
      prior.copy(view.matrixWorld)
      last = now
      return true
    },
  }
}
