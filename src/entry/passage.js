import { bell, gameSound } from '../shared/sound.ts'
import { passageArt } from './seals.ts'
import { realms } from '../shared/realm-path.js'
let preferences, preload, travel
export function configurePassage(values, load, go) {
  preferences = values
  preload = load
  travel = go
}
export function crossRealm(href) {
  return travel(href)
}
export function steadyPassage() {
  return preferences?.steady ?? false
}

let wanted, pending
export function cancelWarmup() {
  clearTimeout(pending)
  wanted = null
}

// Only evaluate modules and decode the next outfit. No background game loop.
export function warmup(key, slot) {
  if (navigator.connection?.saveData || document.hidden || key === wanted) return
  cancelWarmup()
  wanted = key
  pending = setTimeout(() => preload(key, slot).catch(cancelWarmup), 280)
}

function chime() {
  const audio = gameSound()
  if (audio) bell(audio, [329.63, 493.88, 659.26, 987.77], 0.045, 0.37, 0.058)
}

export function seal(key, arrival = false) {
  const veil = document.createElement('div')
  veil.id = 'crossing-veil'
  veil.style.setProperty('--jewel', realms[key][2])
  veil.innerHTML = passageArt(key, realms[key][0])
  veil.dataset.destination = key
  if (arrival) veil.className = 'arrive'
  else chime()
  if (preferences.steady || !preferences.flashes) veil.classList.add('steady')
  document.body.append(veil)
  return veil
}
