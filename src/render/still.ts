import type { Object3D, PerspectiveCamera } from 'three/webgpu'
import type { Quality } from './finish.ts'

export const still = {
  active: false,
  revision: 0,
  yaw: 0,
  pitch: 0,
  roll: 0,
  zoom: 1,
  exposure: 1,
  focus: 5,
  grade: 1,
  depth: true,
  capture: undefined as ((blob: Blob | null) => void) | undefined,
}

export function stillQuality(request: Quality): Quality {
  return still.active
    ? {
        ...request,
        cinematic: true,
        samples: 8,
        depthOfField: still.depth,
        focus: still.focus,
        grain: false,
        motionBlur: false,
        steady: true,
        occlusion: true,
        exposure: still.exposure,
        grading: still.grade,
      }
    : request
}

// Only rotate inside the current safe camera position. Zoom narrows the
// frustum. The live controller and collision system own all translations.
export function frameStill(subject: Object3D | undefined, paint: () => void) {
  const view = subject as PerspectiveCamera
  if (!still.active || !view?.isPerspectiveCamera) {
    paint()
    return
  }
  const zoom = view.zoom
  const rotation = view.rotation.clone()
  try {
    view.zoom = zoom * still.zoom
    view.rotateY(still.yaw)
    view.rotateX(still.pitch)
    view.rotateZ(still.roll)
    view.updateProjectionMatrix()
    view.updateMatrixWorld()
    paint()
  } finally {
    view.zoom = zoom
    view.rotation.copy(rotation)
    view.updateProjectionMatrix()
    view.updateMatrixWorld()
  }
}

export function expose(canvas: HTMLCanvasElement) {
  if (!still.capture) return
  const done = still.capture
  still.capture = undefined
  try {
    canvas.toBlob(done, 'image/png')
  } catch {
    done(null)
  }
}
