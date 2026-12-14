import { createScene } from '../src/scene.js'
import { length, sprintSpeed, trailDuration } from '../src/trail.js'
import { tileSize } from '../src/terrain.js'
import { gpuTimer, nextFrame } from './measure.js'

function edge(geometry, axis, boundary) {
  const { position, normal, color } = geometry.attributes
  const points = new Map()
  for (let i = 0; i < position.count; i++) {
    if (position.getComponent(i, axis) !== boundary) continue
    const along = position.getComponent(i, 2 - axis)
    points.set(along, [position.getY(i), normal.getX(i), normal.getY(i), normal.getZ(i),
      color.getX(i), color.getY(i), color.getZ(i)])
  }
  return points
}

// Inspect the two meshes actually attached to the scene on the crossing frame.
export function checkSeam(stream, from, to) {
  if (Math.abs(from.x - to.x) + Math.abs(from.z - to.z) !== 1) return false
  const axis = from.x === to.x ? 2 : 0
  const boundary = tileSize * (axis === 0 ? Math.max(from.x, to.x) : Math.max(from.z, to.z))
  const a = stream.surfaceAt(from.x, from.z)
  const b = stream.surfaceAt(to.x, to.z)
  if (!a || !b) return false
  const left = edge(a, axis, boundary)
  const right = edge(b, axis, boundary)
  if (left.size !== tileSize + 1 || right.size !== left.size) return false
  for (const [key, values] of left) {
    const other = right.get(key)
    if (!other || !values.every((v, i) => Number.isFinite(v) && v === other[i])) return false
  }
  return true
}

export function createTrial() {
  const { renderer, stream, resize, renderTrail } = createScene()
  resize(innerWidth, innerHeight)
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const metadata = {
    resolution: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null,
    sprintSpeed, oneWayMetres: length, secondsPerTrip: trailDuration
  }
  const cell = ({ x, z }) => ({ x: Math.floor(x / tileSize), z: Math.floor(z / tileSize) })
  const snapshot = () => ({ ...stream.snapshot(), ...renderer.info.memory, programs: renderer.info.programs.length })

  async function lap() {
    const cpu = []
    const frames = []
    const gpu = []
    const timer = gpuTimer(gl, gpu)
    const seams = []
    const baseline = stream.snapshot()
    let peakResident = 0
    let previous = cell(renderTrail(0))
    let now = await nextFrame()
    for (let i = 1; i <= Math.ceil(trailDuration * 30); i++) {
      const t = Math.min(i / 30, trailDuration)
      const timed = timer.begin()
      const start = performance.now()
      const pose = renderTrail(t)
      cpu.push(performance.now() - start)
      if (timed) timer.end()
      const current = cell(pose)
      if (current.x !== previous.x || current.z !== previous.z) {
        seams.push({ frame: i - 1, time: t, from: previous, to: current, match: checkSeam(stream, previous, current) })
        previous = current
      }
      const counts = stream.snapshot()
      peakResident = Math.max(peakResident, counts.active + counts.ready)
      const last = now
      now = await nextFrame()
      frames.push(now - last)
    }
    await timer.finish()
    if (gl.isContextLost()) throw new Error('WebGL context lost')
    const after = stream.snapshot()
    return {
      frames, cpu, gpu, seams, peakResident,
      hits: after.hits - baseline.hits, misses: after.misses - baseline.misses
    }
  }
  return { lap, metadata, snapshot, renderTrail }
}
