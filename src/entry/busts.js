import { everyone, isTraveler } from '../shared/allies.js'
import { onLook, readLook } from '../shared/look.js'
import { onRealmExit } from '../shared/realm-life.js'

// Party portraits are photographs of the live models with nothing behind them.
// Each one remembers the look it was taken in, so any change to a traveler's
// hair, face or clothes takes a new one.
const prefix = 'anime-world:bust:5:'
const legacy = 'anime-world:bust:'
const key = (id) => prefix + id
let pruned = false
function pruneOldBusts() {
  if (pruned) return
  pruned = true
  try {
    const stale = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(legacy) && !k.startsWith(prefix)) stale.push(k)
    }
    for (const k of stale) localStorage.removeItem(k)
  } catch {
    /* Storage is optional */
  }
}
const kept = new Map()
const listeners = new Set()
const sculpted = new Set(everyone.filter((one) => one.realm).map((one) => one.id))
const lookOf = (id) => {
  if (isTraveler(id)) return JSON.stringify(readLook(id))
  return sculpted.has(id) ? 'cast:3' : 'company:2'
}

function load(id) {
  if (!kept.has(id)) {
    let saved = null
    try {
      saved = JSON.parse(localStorage.getItem(key(id)))
    } catch {
      /* No storage or a damaged entry */
    }
    const portrait = typeof saved?.url === 'string' &&
      /^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+=*$/.test(saved.url)
    kept.set(id, portrait && saved.look === lookOf(id) ? saved : null)
  }
  return kept.get(id)
}
const fresh = (id) => load(id)?.look === lookOf(id)

export function bust(id) {
  const { name } = everyone.find((one) => one.id === id)
  const url = load(id)?.url
  return url
    ? `<img src="${url}" alt="" draggable="false">`
    : `<b aria-hidden="true">${name[0]}</b>`
}
export function onBust(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

let queue = new Set(),
  busy
// Photograph whoever has no current portrait. The studio closes afterwards.
export function drawBusts(ids, urgent = false) {
  const freshIds = ids.filter((id) => !fresh(id))
  if (urgent && freshIds.length) {
    const next = new Set(freshIds)
    for (const id of queue) next.add(id)
    queue = next
  } else {
    for (const id of freshIds) queue.add(id)
  }
  if (queue.size) busy ??= shoot()
  return Promise.resolve(busy)
}
async function shoot() {
  pruneOldBusts()
  let studio
  try {
    const { bustStudio } = await import('./bust-studio.js')
    studio = await bustStudio()
    while (queue.size) {
      const batch = [...queue].slice(0, 5)
      const [id] = batch
      queue.delete(id)
      // Overlap network fetches for the next few portraits with GPU rendering.
      for (const next of batch.slice(1)) {
        Promise.resolve(studio.prepare?.(next)).catch(() => {})
      }
      const look = lookOf(id)
      let url
      try {
        url = await studio.shoot(id)
      } catch (error) {
        // One missing model must not cancel everyone behind it in the queue.
        console.warn('Portrait unavailable', id, error)
        continue
      }
      const entry = { look, url }
      kept.set(id, entry)
      try {
        localStorage.setItem(key(id), JSON.stringify(entry))
      } catch {
        /* The portrait lasts for this visit */
      }
      for (const fn of listeners) fn(id)
    }
  } catch (error) {
    console.warn('Party portraits unavailable', error)
    queue = new Set()
  } finally {
    studio?.dispose()
    busy = undefined
  }
}

// Follow the creator. Wait for a pause in the changes before the next photo.
let timer
const waiting = new Set()
onLook((slot) => {
  waiting.add(slot)
  clearTimeout(timer)
  timer = setTimeout(function shoot() {
    if (document.querySelector('#creator[open]')) return (timer = setTimeout(shoot, 250))
    drawBusts([...waiting])
    waiting.clear()
  }, 250)
})
onRealmExit(() => clearTimeout(timer))
