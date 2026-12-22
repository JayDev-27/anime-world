import './cursor.css'
import { preferences } from './settings.js'
import { listenRealm, onRealmExit } from '../shared/realm-life.js'

// The mouse belongs to the camera while you play. The first key or click in
// the world hides it. Tab frees it until the next click on the world, holding
// Alt frees it for as long as Alt is down, and any menu frees it by itself.
export function captureMouse(canvas, { turn, blocked = () => false }) {
  // A button clicked with the mouse must not keep the keyboard, or the next
  // jump would press it again. Keyboard users keep their focus.
  const release = (e) => {
    const button = e.detail && e.target.closest?.('button')
    if (button && button === document.activeElement && !button.closest('dialog')) button.blur()
  }
  document.addEventListener('click', release)
  onRealmExit(() => document.removeEventListener('click', release))
  if (!canvas.requestPointerLock || !matchMedia('(any-pointer: fine)').matches) return
  let wanted = false,
    fresh = true,
    held = false,
    asking = false,
    releasing = false,
    tick
  const locked = () => document.pointerLockElement === canvas
  const menu = () => !!document.querySelector('dialog[open], #crossing-veil, #launch') || blocked()
  const tip = document.createElement('div')
  tip.id = 'cursor-tip'
  tip.setAttribute('aria-hidden', 'true')
  document.body.append(tip)

  async function grab() {
    if (asking || locked() || !document.hasFocus()) return
    asking = true
    try {
      await canvas.requestPointerLock()
    } catch {
      // Browsers refuse for a moment after Escape. The next click asks again.
      wanted = false
    }
    asking = false
  }
  function free() {
    if (!locked()) return
    releasing = true
    document.exitPointerLock()
  }
  function frame() {
    tick = requestAnimationFrame(frame)
    const busy = menu()
    if (locked() && (busy || held || !wanted || !preferences.mouseLook)) free()
    else if (wanted && !busy && !held && !locked() && preferences.mouseLook) grab()
    const text =
      busy || !preferences.mouseLook || !preferences.hints ? '' : locked() ? 'lock' : 'free'
    if (tip.dataset.state !== text) {
      tip.dataset.state = text
      tip.innerHTML =
        text === 'lock' ? '<kbd>Tab</kbd> Show mouse' : text ? 'Click the world to look around' : ''
    }
  }
  tick = requestAnimationFrame(frame)
  const start = () => {
    if (menu() || !preferences.mouseLook) return
    fresh = false
    wanted = true
  }
  const press = (e) => {
    if (e.pointerType === 'mouse' && e.button === 0) start()
  }
  canvas.addEventListener('pointerdown', press)
  listenRealm(
    'keydown',
    (e) => {
      if (e.code === 'AltLeft' || e.code === 'AltRight') {
        if (locked()) e.preventDefault()
        held = true
      } else if (e.code === 'Tab' && locked()) {
        e.preventDefault()
        e.stopImmediatePropagation()
        wanted = false
      } else if (fresh && /^(Key[WASD]|Space)$/.test(e.code) && !e.metaKey && !e.ctrlKey) start()
    },
    true,
  )
  listenRealm('keyup', (e) => e.code.startsWith('Alt') && (held = false), true)
  listenRealm('blur', () => (held = false))
  const changed = () => {
    if (locked()) return
    // Escape always frees the mouse, and it stays free until the next click.
    if (!releasing && !menu() && document.hasFocus()) wanted = false
    releasing = false
  }
  document.addEventListener('pointerlockchange', changed)
  const move = (e) => {
    // Some systems report one huge jump when the lock starts.
    if (locked() && Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400)
      turn(e.movementX, e.movementY)
  }
  document.addEventListener('mousemove', move)
  onRealmExit(() => {
    cancelAnimationFrame(tick)
    free()
    tip.remove()
    canvas.removeEventListener('pointerdown', press)
    document.removeEventListener('pointerlockchange', changed)
    document.removeEventListener('mousemove', move)
  })
}
