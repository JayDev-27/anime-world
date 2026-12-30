import { activatesControl, onRealmExit, listenRealm } from './realm-life.js'
import { seal, warmup, cancelWarmup, steadyPassage, crossRealm } from '../entry/passage.js'

import { realms, destinations, passageURL, crosses } from './realm-path.js'
import { arch } from './realm-arch.js'

export const arriving = (id) => new URLSearchParams(location.search).get('gate') === id

export function travelerSlot() {
  const slot =
    document.body.dataset.traveler || new URLSearchParams(location.search).get('traveler')
  if (slot === 'male' || slot === 'female') return slot
  try {
    if (sessionStorage.getItem('anime-world:traveler') === 'female') return 'female'
  } catch {
    /* Private tab */
  }
  return 'male'
}

let current,
  menu,
  leaving = false
function hud() {
  onRealmExit(() => {
    leaving = false
    current = menu = null
    cancelWarmup()
  })
  const bar = document.createElement('div')
  bar.id = 'waygate'
  bar.setAttribute('role', 'region')
  bar.setAttribute('aria-label', 'Realm passage')
  bar.innerHTML = `<button aria-label="Previous destination">‹</button>
    <button aria-label="Travel through portal"><small></small><strong aria-live="polite"></strong><span>Walk through · Enter</span></button>
    <button aria-label="Next destination">›</button>`
  document.body.append(bar)
  const [left, enter, right] = bar.querySelectorAll('button')
  left.onclick = () => current?.select(-1)
  right.onclick = () => current?.select(1)
  enter.onclick = () => current?.go()
  listenRealm(
    'keydown',
    (e) => {
      if (!current || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]'))
        return
      if (e.code !== 'Enter' && e.code !== 'BracketLeft' && e.code !== 'BracketRight') return
      if (activatesControl(e)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      if (e.repeat) return
      if (e.code === 'Enter') current.go()
      else current.select(e.code === 'BracketLeft' ? -1 : 1)
    },
    true,
  )
  listenRealm('pageshow', (e) => {
    if (e.persisted) {
      leaving = false
      cancelWarmup()
      document.getElementById('crossing-veil')?.remove()
      current?.reset()
    }
  })
  return bar
}

// The atlas shortcut and the physical arch must produce the same landing.
// `stop` names the place to arrive at when it is not the realm's own gate.
export function depart(dest, stop) {
  if (leaving || document.getElementById('crossing-veil')) return
  leaving = true
  if (menu) menu.hidden = true
  const href = passageURL(dest, travelerSlot()) + (stop ? '&stop=' + stop : '')
  seal(dest)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const timer = setTimeout(() => crossRealm(href), reduced || steadyPassage() ? 0 : 510)
  onRealmExit(() => {
    clearTimeout(timer)
    leaving = false
  })
}

export function realmGate(scene, { id, x, y, z, yaw = 0 }) {
  const art = arch(id)
  art.root.position.set(x, y, z)
  art.root.rotation.y = yaw
  scene.add(art.root)
  const choices = destinations(id)
  let index = 0,
    last = null,
    time = 0
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = {
    get visible() {
      return art.root.visible
    },
    select(offset) {
      index = (index + offset + choices.length) % choices.length
      const dest = choices[index]
      menu.dataset.gate = id
      menu.dataset.target = dest
      menu.style.setProperty('--jewel', realms[id][2])
      menu.querySelector('small').textContent = realms[id][1]
      menu.querySelector('strong').textContent = realms[dest][0]
      menu.hidden = false
      art.select(dest)
      warmup(dest, travelerSlot())
    },
    reset() {
      last = null
    },
    dispose() {
      if (current === controller) {
        menu.hidden = true
        current = null
      }
      art.root.removeFromParent()
      art.root.traverse((obj) => {
        obj.geometry?.dispose()
        obj.material?.dispose()
      })
    },
    go() {
      const dest = choices[index]
      const back = id === 'castle' && dest === 'swordsmith' ? 'castlegate' : undefined
      if (current === controller) depart(dest, back)
    },
    update(player, dt, enabled = true, visible = true) {
      time += Math.min(0.1, dt)
      const dx = player.x - x,
        dz = player.z - z
      const range = dx * dx + dz * dz
      art.root.visible = visible && range < 135 ** 2
      if (art.root.visible) art.tick(time, range, reduced.matches || steadyPassage())
      const usable = enabled && visible && range < 6.6 ** 2 && Math.abs(player.y - y) < 3.4 && !leaving
      if (!usable || document.querySelector('dialog[open]')) {
        if (current === controller) {
          if (!leaving) cancelWarmup()
          menu.hidden = true
          current = null
        }
        last = null
        return
      }
      const point = { x: dx * c - dz * s, z: dx * s + dz * c, y: player.y - y }
      if (current !== controller) {
        menu ??= hud()
        current = controller
        controller.select(0)
      }
      if (crosses(last, point)) controller.go()
      last = point
    },
  }
  art.select(choices[0])
  return controller
}
