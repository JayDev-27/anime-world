import { PCFShadowMap, WebGPURenderer } from 'three/webgpu'

/** Use the same materials on both backends. The explicit override also works in CI. */
export async function device(canvas?: HTMLCanvasElement, { alpha = false } = {}) {
  const options = new URLSearchParams(location.search)
  const renderer = new WebGPURenderer({
    canvas,
    alpha,
    antialias: !!canvas,
    forceWebGL: options.get('backend') === 'webgl2',
    powerPreference: 'high-performance',
  })
  await renderer.init()
  renderer.shadowMap.type = PCFShadowMap
  renderer.domElement.dataset.backend = 'isWebGPUBackend' in renderer.backend ? 'webgpu' : 'webgl2'
  // Read adapter labels only in a requested performance run. The GPU can
  // withhold driver details and the WebGL debug extension is optional.
  if (options.has('measure')) {
    const { device } = renderer.backend as {
      device?: { adapterInfo?: { vendor: string; architecture: string; description: string } }
    }
    const info = device?.adapterInfo
    let adapter = info
      ? [info.vendor, info.architecture, info.description].filter(Boolean).join(' ')
      : ''
    if (renderer.domElement.dataset.backend === 'webgl2') {
      const gl = renderer.getContext() as WebGL2RenderingContext
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      if (ext) adapter = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    }
    renderer.domElement.dataset.adapter = adapter || 'not exposed'
  }
  return renderer
}
