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
  if (!preferences.volume || !window.AudioContext || !navigator.userActivation?.hasBeenActive)
    return
  try {
    const context = new AudioContext()
    const now = context.currentTime
    for (const [i, hz] of [329.63, 493.88, 659.26, 987.77].entries()) {
      const voice = context.createOscillator(),
        envelope = context.createGain(),
        at = now + i * 0.058
      voice.frequency.value = hz
      voice.connect(envelope).connect(context.destination)
      envelope.gain.setValueAtTime(0, at)
      envelope.gain.linearRampToValueAtTime((0.045 * preferences.volume) / 100, at + 0.032)
      envelope.gain.exponentialRampToValueAtTime(0.00001, at + 0.37)
      voice.start(at)
      voice.stop(at + 0.38)
    }
    setTimeout(() => context.close(), 650)
  } catch {
    /* Browsers may disable sound during navigation. */
  }
}

export function seal(key, arrival = false) {
  const veil = document.createElement('div')
  veil.id = 'crossing-veil'
  veil.style.setProperty('--jewel', realms[key][2])
  veil.innerHTML = '<i></i><strong role="status"></strong>'
  veil.querySelector('strong').textContent = realms[key][0]
  if (arrival) veil.className = 'arrive'
  else chime()
  if (preferences.steady) veil.classList.add('steady')
  document.body.append(veil)
  return veil
}
