import type { WebGPURenderer, PerspectiveCamera } from 'three/webgpu'

// Profiling is local and opt-in. A completed presentation pass emits only
// scalar values. Never retain a scene, a renderer or a GPU resource in a log.
export function profile(renderer: WebGPURenderer) {
  if (!new URLSearchParams(location.search).has('measure')) return undefined
  return (camera: PerspectiveCamera) => {
    const { render, compute, memory } = renderer.info
    const { drawCalls, triangles } = render as { drawCalls: number; triangles: number }
    const { geometries, textures, total } = memory as {
      geometries: number
      textures: number
      total: number
    }
    const { width, height } = renderer.domElement
    const { x, y, z } = camera.position
    window.dispatchEvent(
      new CustomEvent('realm-frame', {
        detail: {
          time: performance.now(),
          fov: camera.fov,
          shadows: renderer.shadowMap.enabled,
          dispatches: compute.frameCalls,
          drawCalls,
          triangles,
          geometries,
          textures,
          total,
          width,
          height,
          x,
          y,
          z,
        },
      }),
    )
  }
}
