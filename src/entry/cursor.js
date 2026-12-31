import './cursor.css'
import { preferences } from './settings.js'
import { listenRealm, onRealmExit } from '../shared/realm-life.js'

// The mouse belongs to the camera while you play. The first key or click in
// the world hides it. Tab frees it until the next click on the world, holding
// Alt frees it for as long as Alt is down, and any menu frees it by itself.
export function captureMouse(canvas, { turn, blocked = () => false }) {
  // A mouse click on the HUD must not take the keyboard, or the next jump or
  // Enter would press that button again, even after the menu it opened has
  // closed. Keyboard users keep their focus, and so do the title and the story,
  // where nothing jumps and a closed menu hands focus back to its button.
  const press = (e) => {
    const button = e.target.closest?.('button')
    if (button && !button.closest('dialog, [role=dialog], #launch, #mission')) e.preventDefault()
  }
  document.addEventListener('mousedown', press)
  onRealmExit(() => document.removeEventListener('mousedown', press))
  // Without a mouse to hide, a drag looks around and a short click attacks.
  canvas.dataset.look = 'drag'
  if (!canvas.requestPointerLock || !matchMedia('(any-pointer: fine)').matches) return
  let wanted = false,
    fresh = true,
    held = false,
    asking = false,
    releasing = false,
    refused = 0,
    again = 0,
    menued = -1e9,
    tick
  const locked = () => document.pointerLockElement === canvas
  const menu = () => !!document.querySelector('dialog[open], #crossing-veil, #launch, .wind-duel:not([hidden])') || blocked()
  const tip = document.createElement('div')
  tip.id = 'cursor-tip'
  tip.setAttribute('aria-hidden', 'true')
  document.body.append(tip)

  async function grab() {
    if (asking || locked() || !document.hasFocus() || performance.now() < again) return
    asking = true
    try {
      await canvas.requestPointerLock()
      refused = 0
    } catch {
      // Browsers refuse for about a second after Escape, which is also how a
      // menu closes. Ask a few more times before waiting for a click.
      again = performance.now() + 300
      if (++refused > 7) {
        wanted = false
        refused = again = 0
      }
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
    if (busy) menued = performance.now()
    const look = preferences.mouseLook ? 'hidden' : 'drag'
    if (canvas.dataset.look !== look) canvas.dataset.look = look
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
  // A menu can open and shut between two frames and still have freed the mouse.
  const menus = new MutationObserver(() => (menued = performance.now()))
  menus.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
  // The Escape that closes a menu would also release a mouse taken back
  // during the same key press, so wait until it is over.
  const escape = (e) => {
    if (e.code !== 'Escape') return
    if (menu()) menued = performance.now()
    again = performance.now() + (e.type === 'keydown' ? 400 : 120)
  }
  addEventListener('keydown', escape, true)
  addEventListener('keyup', escape, true)
  const start = () => {
    if (menu() || !preferences.mouseLook) return
    fresh = false
    wanted = true
  }
  const click = (e) => {
    if (e.pointerType === 'mouse' && e.button === 0) start()
  }
  canvas.addEventListener('pointerdown', click)
  listenRealm(
    'keydown',
    (e) => {
      if (e.code === 'AltLeft' || e.code === 'AltRight') {
        if (locked()) e.preventDefault()
        held = true
      } else if (e.code === 'Tab' && locked() && !document.querySelector('#siege:not([hidden]), .wind-duel:not([hidden])')) {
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
    // An opening menu frees it too, sometimes reported after it has closed.
    if (!releasing && !menu() && performance.now() - menued > 300 && document.hasFocus()) wanted = false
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
    menus.disconnect()
    free()
    tip.remove()
    canvas.removeEventListener('pointerdown', click)
    removeEventListener('keydown', escape, true)
    removeEventListener('keyup', escape, true)
    document.removeEventListener('pointerlockchange', changed)
    document.removeEventListener('mousemove', move)
  })
}
