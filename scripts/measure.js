import { createScene } from '../src/scene.js'
import { duration } from '../src/route.js'

export const nextFrame = () => new Promise(resolve => requestAnimationFrame(() => resolve(performance.now())))

export function summary(values) {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const percentile = p => +sorted[Math.ceil(p * sorted.length) - 1].toFixed(3)
  return { count: sorted.length, median: percentile(0.5), p95: percentile(0.95), max: percentile(1) }
}

// Results may arrive several frames later. Never block the render loop on a query.
export function gpuTimer(gl, times = []) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const pending = []
  function poll() {
    if (!ext) return
    const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT)
    while (pending.length && (disjoint || gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE))) {
      const query = pending.shift()
      if (!disjoint) {
        const ns = gl.getQueryParameter(query, gl.QUERY_RESULT)
        if (Number.isFinite(ns) && ns > 0) times.push(ns / 1e6)
      }
      gl.deleteQuery(query)
    }
  }
  return {
    begin() {
      poll()
      if (!ext || pending.length >= 32) return false
      const query = gl.createQuery()
      if (!query) return false
      gl.beginQuery(ext.TIME_ELAPSED_EXT, query)
      pending.push(query)
      return true
    },
    end() { gl.endQuery(ext.TIME_ELAPSED_EXT) },
    async finish() {
      for (let i = 0; i < 60 && pending.length; i++) {
        await nextFrame()
        poll()
      }
      for (const query of pending) gl.deleteQuery(query)
      return summary(times)
    }
  }
}

export async function measure(settings) {
  const { render, resize, renderer } = createScene(settings)
  resize(innerWidth, innerHeight)
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const timer = gpuTimer(gl)
  const memory = () => ({ ...renderer.info.memory, heapBytes: performance.memory?.usedJSHeapSize ?? null })
  const frame = []
  const cpu = []
  const warmup = 90
  const samples = 30 * duration
  const laps = 2
  for (let i = 0; i < warmup; i++) {
    await nextFrame()
    render(duration * i / warmup)
  }
  const snapshots = [memory()]
  let now = await nextFrame()
  for (let lap = 0; lap < laps; lap++) {
    for (let i = 0; i < samples; i++) {
      const timed = timer.begin()
      const start = performance.now()
      render(duration * i / samples)
      cpu.push(performance.now() - start)
      if (timed) timer.end()
      const last = now
      now = await nextFrame()
      frame.push(now - last)
    }
    snapshots.push(memory())
  }
  const gpu = await timer.finish()
  if (gl.isContextLost()) throw new Error('WebGL context lost while profiling')
  const report = {
    ...settings, resolution: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null,
    warmup, samples, laps,
    frameMs: summary(frame), cpuMs: summary(cpu), gpuMs: gpu,
    overBudget: frame.filter(ms => ms > 16.67).length,
    stalls: frame.filter(ms => ms > 33.34).length, snapshots
  }
  return { report, render }
}
