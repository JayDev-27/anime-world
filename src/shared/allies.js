import { chapters, errands, skills } from '../story/quest.js'
import { readCampaign } from '../story/record.ts'
import { onRealmExit } from './realm-life.js'

// Everyone the story can add to the party. Alex and Anya are always present.
export const travelers = [
  { id: 'male', name: 'Alex', color: '#82e6e9' },
  { id: 'female', name: 'Anya', color: '#ffb98a' },
]
const story = `Finish “${chapters[6]}”`
const errand = (id) => {
  const [, place, task] = Object.values(errands).find(([who]) => who === id)
  return `${task} at ${place}`
}
const ally = (id, name, home, color, note, hint) => ({
  id,
  name,
  home,
  color,
  note,
  hint,
  skill: skills[id],
})
export const allies = [
  ally(
    'naruto',
    'Naruto',
    'Hidden Leaf',
    '#ffad27',
    'Loud, loyal and first into any fight.',
    story,
  ),
  ally(
    'annie',
    'Annie',
    'Beyond the main gate',
    '#9fd0ff',
    'A quiet fighter from another world.',
    story,
  ),
  ally(
    'sakura',
    'Sakura',
    'Hidden Leaf',
    '#62ffd4',
    'A healer with a very heavy punch.',
    errand('sakura'),
  ),
  ally(
    'sasuke',
    'Sasuke',
    'Hidden Leaf',
    '#ad7fff',
    'Keeps his distance and his guard.',
    errand('sasuke'),
  ),
  ally(
    'kakashi',
    'Kakashi',
    'Hidden Leaf',
    '#64dcff',
    'Late, relaxed and rarely surprised.',
    errand('kakashi'),
  ),
  ally(
    'itachi',
    'Itachi',
    'Hidden Leaf',
    '#ff6b6b',
    'Speaks little and misses nothing.',
    errand('itachi'),
  ),
]

// Progress on either traveler's story counts for the whole party.
export function unlocked(read = readCampaign) {
  const open = new Set()
  for (const { id } of travelers) {
    try {
      const { bonds } = read(id).data
      for (const a of allies) if (bonds[a.id] >= 2) open.add(a.id)
    } catch {
      /* Storage is optional */
    }
  }
  return open
}

// Up to four people travel together, or two on a phone, where the screen has
// room for two portraits. Anyone unlocked can fill any slot, so a party may
// leave both travelers out. Until the player chooses, it fills itself.
const phone = !!globalThis.matchMedia?.('(pointer: coarse)').matches
export const partySize = phone ? 2 : 4
export const everyone = [...travelers, ...allies]
export const isTraveler = (id) => travelers.some((t) => t.id === id)
// Each keeps its own list, so playing on a phone never cuts a party of four.
const partyKey = 'anime-world:party'
const pairKey = partyKey + ':phone'
const saved = () =>
  JSON.parse((phone && localStorage.getItem(pairKey)) || localStorage.getItem(partyKey))
export function cleanParty(value, open, size = partySize) {
  const free = new Set([...travelers.map((t) => t.id), ...open])
  const list = Array.isArray(value) ? [...new Set(value)].filter((id) => free.has(id)) : []
  return (list.length ? list : [...free]).slice(0, size)
}
let chosen
export function party(open = unlocked()) {
  if (chosen === undefined) {
    try {
      chosen = saved()
    } catch {
      chosen = null
    }
  }
  return cleanParty(chosen, open)
}
export function setParty(ids) {
  chosen = cleanParty(ids, unlocked())
  try {
    localStorage.setItem(phone ? pairKey : partyKey, JSON.stringify(chosen))
  } catch {
    /* The party lasts for this visit */
  }
  announceParty()
  return chosen
}
// Put someone in a slot. A member already in the party trades places.
export function placed(list, id, slot, size = partySize) {
  const next = [...list]
  const at = next.indexOf(id)
  const to = Math.min(slot, at < 0 ? next.length : next.length - 1, size - 1)
  if (at >= 0) next[at] = next[to]
  next[to] = id
  return next
}

// The ally in play, or null for the traveler. It lasts for the session.
const key = 'anime-world:ally'
let current
export function activeAlly() {
  if (current === undefined) {
    try {
      current = sessionStorage.getItem(key)
    } catch {
      current = null
    }
    if (!unlocked().has(current)) current = null
  }
  return current
}
const listeners = new Set()
export function onParty(fn) {
  listeners.add(fn)
  onRealmExit(() => listeners.delete(fn))
}
export function setAlly(id) {
  current = id && unlocked().has(id) ? id : null
  try {
    if (current) sessionStorage.setItem(key, current)
    else sessionStorage.removeItem(key)
  } catch {
    /* Storage is optional */
  }
  for (const fn of listeners) fn(current)
  return current
}
export const announceParty = () => {
  for (const fn of listeners) fn(activeAlly())
}
