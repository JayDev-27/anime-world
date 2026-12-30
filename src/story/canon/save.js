import { journal, uniqueRings } from '../quest.js'
import { checkpoint, route, objectiveReady, reached, routeURL, sideTasks } from './route.js'

const versions = 1
const slots = ['male', 'female']
const validSlot = slot => slots.includes(slot)
const fresh = () => ({ version: versions, id: 'storm', revision: 0, tasks: [] })
export const keyFor = slot => 'aw:canon:' + slot
export const opens = first => first?.step === 'explore' && !first.legacy && first.rings?.includes('leaf')
// The ring from the forest road was pulled through the rift in Chapter II.
// Taking it back restores that same slot. The opening save remains untouched.
export const heldRings = (first, record) => uniqueRings(first.rings).filter(id =>
  id !== 'leaf' || !reached(record, 'intruder') || reached(record, 'firstRing'))

// A checkpoint has exactly one progression path. Derive the rescued people,
// unlocked actions and returns from it instead of trusting reward flags.
function decode(value) {
  if (!value) return
  try {
    const raw = JSON.parse(value)
    if (!raw || raw.version !== versions || !checkpoint(raw.id) ||
        !Number.isSafeInteger(raw.revision) || raw.revision < 1 || !Array.isArray(raw.tasks)) return
    const allowed = Object.keys(sideTasks).filter(stage => reached(raw, stage)).flatMap(stage => sideTasks[stage])
    // Retain the order the player discovered clues in across a reload.
    const tasks = [...new Set(raw.tasks.filter(t => allowed.includes(t)))]
    for (const stage of Object.keys(sideTasks)) {
      if (raw.id !== stage && reached(raw, stage) && !objectiveReady({ id: stage, tasks })) return
    }
    return { version: versions, id: raw.id, revision: raw.revision, tasks }
  } catch { return undefined }
}

function read(storage, key) {
  return decode(storage.getItem(key)) ?? decode(storage.getItem(key + ':previous'))
}
const browser = {
  getItem(key) { return localStorage.getItem(key) },
  setItem(key, value) { localStorage.setItem(key, value) },
}

// Reads from title and free play never start a chapter or migrate a save.
export function current(slot, first, storage = browser) {
  if (!validSlot(slot) || !opens(first)) return
  try { return read(storage, keyFor(slot)) } catch { return undefined }
}

export function resumeRoute(slot, query, storage = browser) {
  if (!validSlot(slot)) return
  const first = journal({ getItem: key => storage.getItem(key), setItem() {} }, slot).data
  if (!opens(first)) return
  return routeURL(current(slot, first, storage), slot, query)
}

// Invalidate stale tabs. Keep the complete previous record before replacing
// the primary value. If either write is interrupted, a reload is playable.
export function continuation(slot, first, storage = browser) {
  if (!validSlot(slot) || !opens(first)) return
  const key = keyFor(slot)
  const data = current(slot, first, storage) ?? fresh()
  let saved = data.revision > 0, stale = false
  function save() {
    try {
      const old = read(storage, key)
      if ((old?.revision ?? 0) !== data.revision) {
        stale = true
        return (saved = false)
      }
      if (old) storage.setItem(key + ':previous', JSON.stringify(old))
      const next = { ...data, revision: data.revision + 1 }
      storage.setItem(key, JSON.stringify(next))
      data.revision = next.revision
      return (saved = true)
    } catch { return (saved = false) }
  }
  function mark(id) {
    if (stale || !sideTasks[data.id]?.includes(id) || data.tasks.includes(id)) return false
    if (data.id === 'pursuit' && sideTasks.pursuit.find(t => !data.tasks.includes(t)) !== id) return false
    if (data.id === 'insulation' && id !== 'boots' && !data.tasks.includes('boots')) return false
    data.tasks.push(id)
    save()
    return true
  }
  function next(id) {
    if (stale || id !== data.id || !objectiveReady(data)) return false
    const step = route[checkpoint(id).index + 1]
    if (!step) return false
    data.id = step.id
    save()
    // An exit, Recall or ring handover must remain available on a full disk.
    if (!saved && (step.region !== checkpoint(id).region || ['sendBack','claim','departure'].includes(id))) {
      data.id = id
      return false
    }
    return true
  }
  return {
    data, save, mark, next,
    get beat() { return checkpoint(data.id) },
    get saved() { return saved },
    get stale() { return stale },
  }
}

export function loadChapter(region, query, storage = browser) {
  const slot = query.get('traveler')
  if (query.get('canon') !== '1' || !validSlot(slot) || query.has('gate')) return
  const first = journal({ getItem: key => storage.getItem(key), setItem() {} }, slot)
  const book = continuation(slot, first.data, storage)
  if (!book || book.beat.region !== region) return
  if (!book.saved) book.save()
  return { book, first, slot }
}
