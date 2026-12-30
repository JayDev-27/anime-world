import { MathUtils, Vector3 } from 'three'
import { activatesControl, listenRealm, onRealmExit } from './realm-life.js'

// One rule for the camera in every realm: V changes between looking over the
// shoulder and looking through the traveler's eyes. A realm keeps its own
// third person camera and hands the result to `apply`.
const key = 'anime-world:view'
let first = false
try {
  first = sessionStorage.getItem(key) === 'first'
} catch {
  /* Storage is optional */
}
export const firstPerson = () => first

// `ride` lets a train or a ship take the key and change its own camera.
export function eyeView({ ride, blocked = () => false } = {}) {
  let k = first ? 1 : 0,
    veiled = null,
    shown = true,
    calm = 0
  const button = document.createElement('button')
  button.type = 'button'
  button.id = 'view-switch'
  button.dataset.icon = 'eye'
  function label() {
    button.setAttribute('aria-label', first ? 'Third person view' : 'First person view')
    button.setAttribute('aria-pressed', String(first))
    button.title = (first ? 'Third person' : 'First person') + ' (V)'
  }
  function swap() {
    if (ride?.()) return
    first = !first
    calm = 0
    try {
      sessionStorage.setItem(key, first ? 'first' : 'third')
    } catch {
      /* Session only */
    }
    label()
  }
  label()
  button.onclick = () => {
    button.blur()
    swap()
  }
  listenRealm('keydown', (e) => {
    if (e.code !== 'KeyV' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
    if (activatesControl(e) || e.target?.matches?.('input, textarea, select')) return
    if (document.querySelector('dialog[open]') || blocked()) return
    swap()
  })
  onRealmExit(() => button.remove())
  const eye = new Vector3()
  function unveil() {
    if (veiled) veiled.visible = shown
    veiled = null
  }
  return {
    button,
    swap,
    // Give the body back before the realm poses it again.
    unveil,
    get amount() {
      return k
    },
    // `busy` is true while an attack plays. Its show needs the wider view.
    apply(camera, { x, y, z, yaw, pitch }, root, dt, busy = false, cut = false) {
      calm = busy ? 0.9 : Math.max(0, calm - dt)
      const goal = first && !calm ? 1 : 0
      k = cut ? goal : MathUtils.damp(k, goal, 9, dt)
      if (Math.abs(k - goal) < 0.004) k = goal
      eye.set(x, y, z)
      if (k) {
        const e = k * k * (3 - 2 * k)
        camera.position.lerp(eye, e)
        const { rotation } = camera
        // lookAt may have supplied XYZ angles with a half-turn of roll behind us.
        if (rotation.order !== 'YXZ') rotation.reorder('YXZ')
        const turn = Math.atan2(Math.sin(yaw - rotation.y), Math.cos(yaw - rotation.y))
        rotation.set(
          MathUtils.lerp(rotation.x, pitch, e),
          rotation.y + turn * e,
          rotation.z * (1 - e),
          'YXZ',
        )
      }
      camera.updateMatrixWorld()
      // The head would fill the lens for the last step.
      if (root && camera.position.distanceTo(eye) < 0.85) {
        if (!veiled) {
          veiled = root
          shown = root.visible
        }
        root.visible = false
      }
    },
  }
}
