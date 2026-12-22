import { Timer, Euler, Quaternion, Vector3, type Object3D, type WebGPURenderer } from 'three/webgpu'
import { frameStill, still } from './still.ts'
import { listenRealm, onRealmExit } from '../shared/realm-life.js'

export const tickSeconds = 1 / 60

// Cap catch-up on tab restore and on long first-use GPU compiles. A stale RAF
// timestamp (earlier than the end of initialization) must never reverse motion.
export class FixedClock {
  remainder = 0
  elapsed = 0
  advance(delta: number, step: (seconds: number, elapsed: number) => void) {
    if (!Number.isFinite(delta)) return this.remainder / tickSeconds
    this.remainder += Math.max(0, Math.min(6 * tickSeconds, delta))
    while (this.remainder + 1e-10 >= tickSeconds) {
      this.remainder = Math.max(0, this.remainder - tickSeconds)
      this.elapsed += tickSeconds
      step(tickSeconds, this.elapsed)
    }
    return this.remainder / tickSeconds
  }
}

class Pose {
  position = new Vector3()
  rotation = new Quaternion()
  from = new Vector3()
  turn = new Quaternion()
  savedPosition = new Vector3()
  savedRotation = new Euler()
  subject?: Object3D

  sample(object: Object3D, cut: boolean) {
    this.from.copy(this.position)
    this.turn.copy(this.rotation)
    this.position.copy(object.position)
    this.rotation.copy(object.quaternion)
    if (
      cut ||
      this.subject !== object ||
      this.from.distanceToSquared(this.position) > 1.44 ||
      Math.abs(this.turn.dot(this.rotation)) < 0.94
    ) {
      this.from.copy(this.position)
      this.turn.copy(this.rotation)
    }
    this.subject = object
  }

  apply(alpha: number) {
    if (!this.subject) return
    this.savedPosition.copy(this.subject.position)
    this.savedRotation.copy(this.subject.rotation)
    this.subject.position.lerpVectors(this.from, this.position, alpha)
    this.subject.quaternion.slerpQuaternions(this.turn, this.rotation, alpha)
    this.subject.updateMatrixWorld()
  }
  restore() {
    if (!this.subject) return
    this.subject.position.copy(this.savedPosition)
    // Preserve Euler winding for controllers which change only yaw.
    this.subject.rotation.copy(this.savedRotation)
    this.subject.updateMatrixWorld()
  }
}

// Draw the latest complete tick once, even when several have run. Interpolated
// poses belong to the presentation only and never feed the next collision test.
export class Presentation {
  private poses: Pose[] = []
  private world?: Object3D
  private paint?: () => void
  submit(
    world: Object3D,
    lens: Object3D,
    paint: () => void,
    ...subjects: (Object3D | null | undefined)[]
  ) {
    const cut = this.world !== world || this.poses[0]?.subject !== lens
    this.world = world
    this.paint = paint
    let count = 0
    for (const object of [lens, ...subjects]) {
      if (!object) continue
      const pose = (this.poses[count] ??= new Pose())
      pose.sample(object, cut)
      count++
    }
    this.poses.length = count
  }
  draw(alpha: number) {
    if (!this.paint) return
    try {
      for (const pose of this.poses) pose.apply(alpha)
      frameStill(this.poses[0]?.subject, this.paint)
    } finally {
      for (const pose of this.poses) pose.restore()
    }
  }
}

// Freeze the complete image when the world pauses. Reusing the presented
// canvas keeps the post effects still behind menus. Photo controls, export,
// a display change, or a restored tab request a new image immediately.
export class PausedFrame {
  private held = false
  private revision = -1
  private yaw = 0
  private pitch = 0
  invalidate = () => {
    this.held = false
  }
  needsPaint(stopped: boolean, photo = still) {
    if (!stopped) {
      this.held = false
      return true
    }
    if (
      this.held &&
      !photo.capture &&
      this.revision === photo.revision &&
      this.yaw === photo.yaw &&
      this.pitch === photo.pitch
    )
      return false
    this.revision = photo.revision
    this.yaw = photo.yaw
    this.pitch = photo.pitch
    this.held = true
    return true
  }
}

export function timeline(
  renderer: WebGPURenderer,
  simulate: (milliseconds: number, seconds: number) => void,
  paused = () => !!document.querySelector('dialog[open]'),
) {
  const clock = new FixedClock()
  const timer = new Timer()
  timer.connect(document)
  const screen = new Presentation()
  const held = new PausedFrame()
  listenRealm('resize', held.invalidate)
  listenRealm('realm-display-change', held.invalidate)
  listenRealm('pageshow', held.invalidate)
  let ticket = 0,
    running = false
  let epoch = performance.now()
  // Include compute, mirrors, silhouette, scene and the final lens in one frame.
  function present(alpha: number) {
    renderer.info.reset()
    screen.draw(alpha)
  }
  function prime() {
    simulate(epoch, 0)
    present(1)
  }
  function tick(delta: number, time: number) {
    simulate(epoch + time * 1000, delta)
  }
  function frame(stamp: number) {
    if (!running) return
    timer.update(stamp)
    const stopped = paused()
    if (document.hidden) held.invalidate()
    else if (held.needsPaint(stopped)) {
      const alpha = stopped ? 1 : clock.advance(timer.getDelta(), tick)
      present(alpha)
    }
    if (running) ticket = requestAnimationFrame(frame)
  }
  function start() {
    if (running) return
    epoch = performance.now()
    running = true
    timer.reset()
    ticket = requestAnimationFrame(frame)
  }
  onRealmExit(() => {
    running = false
    cancelAnimationFrame(ticket)
    timer.dispose()
  })
  return { screen, prime, start }
}
