import { identity, sameHero } from './cast/forms.js'
import { fighters } from './cast/techniques.js'
import { chapters, errands, skills } from '../story/quest.js'
import { inStory, readCampaign } from '../story/record.ts'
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
const ally = (id, name, home, color, note, hint, skill = skills[id]) => ({
  id,
  name,
  home,
  color,
  note,
  hint,
  skill,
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
  // The valley's fighters. The campaign has no chapter for them yet.
  ...[
    [
      'tanjiro',
      'Tanjiro',
      '#3fc8a0',
      'Kind to everyone, and very hard to stop.',
      'Water and Sun Breathing',
    ],
    ['nezuko', 'Nezuko', '#ff9ac4', 'Says nothing. Her feet speak for her.', 'Exploding Blood'],
    [
      'zenitsu',
      'Zenitsu',
      '#ffd84a',
      'Afraid of everything until he falls asleep.',
      'Thunder Breathing',
    ],
    [
      'inosuke',
      'Inosuke',
      '#7fb8d8',
      'Raised by boars. Will headbutt anything.',
      'Beast Breathing',
    ],
    [
      'flame',
      'Rengoku',
      '#ff7a35',
      'The Flame Hashira. Sets every heart ablaze.',
      'Flame Breathing',
    ],
    [
      'mist',
      'Muichiro',
      '#8fe5dc',
      'The Mist Hashira. Forgets names, never angles.',
      'Mist Breathing',
    ],
    [
      'sound',
      'Tengen',
      '#ffb35c',
      'The Sound Hashira, and he will tell you so.',
      'Sound Breathing',
    ],
    [
      'butterfly',
      'Shinobu',
      '#b98aff',
      'The Insect Hashira. Smiles while she aims.',
      'Insect Breathing',
    ],
    [
      'love',
      'Mitsuri',
      '#ff8fbf',
      'The Love Hashira. Eight times as strong as she looks.',
      'Love Breathing',
    ],
    [
      'serpent',
      'Obanai',
      '#cda6ff',
      'The Serpent Hashira, and his friend Kaburamaru.',
      'Serpent Breathing',
    ],
    [
      'stone',
      'Gyomei',
      '#c6b48c',
      'The Stone Hashira. The strongest, and he weeps.',
      'Stone Breathing',
    ],
    [
      'water',
      'Giyu',
      '#4f9cf0',
      'The Water Hashira. Would rather stand over there.',
      'Water Breathing',
    ],
    ['wind', 'Sanemi', '#8fe89a', 'The Wind Hashira. All edge, no warning.', 'Wind Breathing'],
  ].map(([id, name, color, note, skill]) =>
    ally(id, name, 'Swordsmith Village', color, note, 'Plays in free roam', skill),
  ),
  ...fighters,
]

// Preserve pre-upgrade party slots, quest references and saved session IDs.
export const playableId = (id) => id === 'sasuke' ? 'sasuke-uchiha' : id

// Everyone is free to play. Only the campaign holds people back until the
// player meets them, and there both travelers' progress counts.
export function unlocked(read = readCampaign, story = inStory()) {
  if (!story) return new Set(allies.map((a) => a.id))
  const open = new Set()
  for (const { id } of travelers) {
    try {
      const { bonds } = read(id).data
      for (const a of allies) if (!a.realm && bonds[a.id] >= 2) open.add(a.id)
      if (bonds.sasuke >= 2) open.add(playableId('sasuke'))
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
const freeAllyIds = new Set(allies.map((a) => a.id))
export const isTraveler = (id) => travelers.some((t) => t.id === id)
// Each keeps its own list, so playing on a phone never cuts a party of four.
const partyKey = 'anime-world:party'
const pairKey = partyKey + ':phone'
// The campaign has its own list too, so its locks never undo a free-roam party.
const slotKey = () => (phone ? pairKey : partyKey) + (inStory() ? ':story' : '')
const saved = () =>
  JSON.parse(
    localStorage.getItem(slotKey()) || (!inStory() && localStorage.getItem(partyKey)) || null,
  )
export function cleanParty(value, open, size = partySize) {
  const free = new Set([...travelers.map((t) => t.id), ...open])
  const list = [], seen = new Set()
  for (const id of Array.isArray(value) ? value.map(playableId) : []) {
    if (!free.has(id) || seen.has(identity(id))) continue
    seen.add(identity(id))
    list.push(id)
  }
  return (list.length ? list : [...free]).slice(0, size)
}
const lists = new Map()
export function party(open = unlocked()) {
  const list = slotKey()
  if (!lists.has(list)) {
    let value = null
    try {
      value = saved()
    } catch {
      /* The party fills itself */
    }
    lists.set(list, value)
  }
  return cleanParty(lists.get(list), open)
}
export function setParty(ids) {
  const chosen = cleanParty(ids, unlocked())
  lists.set(slotKey(), chosen)
  try {
    localStorage.setItem(slotKey(), JSON.stringify(chosen))
  } catch {
    /* The party lasts for this visit */
  }
  announceParty()
  return chosen
}
// Put someone in a slot. A member already in the party trades places.
export function placed(list, id, slot, size = partySize) {
  const next = [...list]
  const at = next.findIndex(entry => sameHero(entry, id))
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
      current = playableId(sessionStorage.getItem(key))
    } catch {
      current = null
    }
  }
  if (!current) return null
  return (inStory() ? unlocked() : freeAllyIds).has(current) ? current : null
}
const listeners = new Set()
export function onParty(fn) {
  listeners.add(fn)
  onRealmExit(() => listeners.delete(fn))
}
export function setAlly(id) {
  id = playableId(id)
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
