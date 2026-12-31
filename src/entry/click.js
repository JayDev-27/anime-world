import { onRealmExit } from '../shared/realm-life.js'

// The left button attacks. While the mouse is hidden every press counts. With a
// visible mouse only a short click on the world does, because a drag looks
// around. `always` skips the check that a first click only hides the mouse.
export function clickAttack(canvas, fn, { always = false, engaged = () => false } = {}) {
  let from = null
  const state = { held: false }
  if (!globalThis.addEventListener) return state
  const down = (e) => {
    if (e.pointerType !== 'mouse' || e.button || document.querySelector('dialog[open]')) return
    from = null
    canvas ??= document.querySelector('body > canvas')
    if (e.target !== canvas && document.pointerLockElement !== canvas) return
    if (document.pointerLockElement === canvas || engaged()) {
      state.held = true
      fn()
      return
    }
    if (always || canvas?.dataset.look === 'drag')
      from = { x: e.clientX, y: e.clientY, t: e.timeStamp }
  }
  const up = (e) => {
    state.held = false
    const start = from
    from = null
    if (!start || e.type !== 'pointerup' || e.button) return
    if (document.querySelector('dialog[open]')) return
    const still = Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6
    if (still && e.timeStamp - start.t < 350) fn()
  }
  const signal = new AbortController()
  addEventListener('pointerdown', down, { capture: true, signal: signal.signal })
  for (const name of ['pointerup', 'pointercancel', 'blur'])
    addEventListener(name, up, { capture: true, signal: signal.signal })
  onRealmExit(() => signal.abort())
  state.dispose = () => signal.abort()
  return state
}
