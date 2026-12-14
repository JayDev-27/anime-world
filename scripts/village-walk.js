import { createScene } from '../src/scene.js'
import { district, floorAt, move, spawn, starts, walkSpeed } from '../src/walk.js'
import { gpuTimer, nextFrame, summary } from './measure.js'

// All waypoints are reached with the same collision controller as keyboard input.
// There is no place picker, position correction or camera teleport between legs.
const route = [
  [10, 5.7], [10, 8], [16, 8], [10, 8], [10, 0], [16, 0],
  [13, 0], [0, 0], [-16, 0], [-16, -3], [-16, 0], [10, 0],
  [10, -29.5], [21, -29.5], [21, -15], [16, -15],
  [16, -7], [16, -25], [16, -15], [21, -15], [21, -29.5],
  [10, -29.5], [10, 5.7], [9.2, 5.7]
]

export function* walkCircuit() {
  const pose = spawn('market')
  let metres = 0
  let frame = 0
  for (const [x, z] of route) {
    const dx = x - pose.x
    const dz = z - pose.z
    const distance = Math.hypot(dx, dz)
    const count = Math.ceil(distance / walkSpeed * 30)
    const angle = Math.atan2(dx, -dz) - pose.yaw
    const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
    const turnFrames = Math.ceil(Math.abs(turn) / 0.08)
    const pitch = x === 21 && pose.x > 20 ? 0.4 * Math.sign(dz) : -0.12
    const tilt = pitch - pose.pitch
    for (let i = 0; i < turnFrames; i++) {
      pose.yaw += turn / turnFrames
      pose.pitch += tilt / turnFrames
      yield { pose, metres, frame: ++frame }
    }
    for (let i = 0; i < count; i++) {
      move(pose, dx / count, dz / count)
      metres += distance / count
      yield { pose, metres, frame: ++frame }
    }
    if (Math.hypot(pose.x - x, pose.z - z) > 1e-5) throw new Error(`Blocked on approach to ${x}, ${z}`)
  }
}

export function villageReview() {
  const { renderer, resize, renderWalk, stream } = createScene()
  resize(innerWidth, innerHeight)
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const views = [
    ...starts,
    { id: 'door', x: 14.85, z: 0, yaw: -Math.PI / 2, pitch: -0.025 },
    { id: 'overlook', x: 16, z: -16, yaw: -2.035, pitch: -0.242 },
    { id: 'homes', x: 0, z: 0, yaw: 0.66, pitch: 0.12 }
  ]
  const metadata = {
    resolution: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null,
    walkSpeed, route, places: views.map(s => s.id)
  }
  const snapshot = () => ({
    ...renderer.info.memory, programs: renderer.info.programs.length, activeTiles: stream.snapshot().active
  })

  async function lap(dusk) {
    const frames = []
    const cpu = []
    const timer = gpuTimer(gl)
    const places = new Set()
    let metres = 0
    renderWalk(spawn('market'), dusk, 0)
    let previous = await nextFrame()
    for (const sample of walkCircuit()) {
      const { pose, frame } = sample
      metres = sample.metres
      places.add(district(pose))
      const timed = timer.begin()
      const start = performance.now()
      renderWalk(pose, dusk, frame / 30)
      cpu.push(performance.now() - start)
      if (timed) timer.end()
      const now = await nextFrame()
      frames.push(now - previous)
      previous = now
    }
    const gpuMs = await timer.finish()
    if (gl.isContextLost()) throw new Error('WebGL context lost')
    return {
      light: dusk ? 'dusk' : 'noon', metres: +metres.toFixed(2), visited: [...places],
      frameMs: summary(frames), cpuMs: summary(cpu), gpuMs,
      overBudget: frames.filter(ms => ms > 16.67).length,
      stalls: frames.filter(ms => ms > 33.34).length
    }
  }
  return {
    metadata, lap, snapshot,
    capture(id, dusk) {
      const view = views.find(v => v.id === id)
      renderWalk({ ...view, y: floorAt(view.x, view.z) }, dusk, 1)
    }
  }
}
