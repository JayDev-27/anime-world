import { dialogue } from './lines.js'
export { dialogue }
export const chapters = [
  'Arrival in Konoha',
  'The Sage’s Revelation',
  'The Interrogation',
  'First Battle',
  'The Collapsing Dimensions',
  'The Lost Titan',
  'The Bookmark System',
  'The First Dimensional Ring',
]
const line = (prefix, i) => ({ id: prefix + '-' + i, line: i })
const lines = (scene, prefix) => dialogue[scene].map((_, i) => line(prefix, i))
const sequence = [
  [
    { id: 'wake', line: 0 },
    { id: 'investigate', goal: 'Follow the roar', to: 23 },
    { id: 'recognize', line: 1 },
    { id: 'rescue', goal: 'Reach Hinata', to: 15 },
    { id: 'plead', line: 2 },
    { id: 'leap', goal: 'Jump in front of Hinata' },
  ],
  [
    { id: 'approach', goal: 'Approach the Sage', to: 3 },
    ...lines(1, 'sage').flatMap((b) =>
      b.line === 6 ? [b, { id: 'focus', goal: 'Channel chakra through three rings' }] : [b],
    ),
  ],
  lines(2, 'question').flatMap((b) =>
    [0, 2, 4].includes(b.line)
      ? [{ id: 'face-' + b.line, face: dialogue[2][b.line][0] }, b]
      : b.line === 8
        ? [{ id: 'blast', goal: 'An explosion shakes the building.' }, b]
        : [b],
  ),
  [
    ...lines(3, 'release').slice(0, 4),
    { id: 'witness', goal: 'Hinata confirms that you saved her.' },
    ...lines(3, 'release').slice(4),
    { id: 'training', fight: 'tutorial' },
  ],
  [
    ...lines(4, 'meeting'),
    { id: 'hunt', goal: 'Find Annie beyond the main gate. Stop her rampage and earn her trust.' },
  ],
  [
    { id: 'pursuit', goal: 'Follow the trail of steam', to: 84 },
    ...lines(5, 'titan').slice(0, 3),
    { id: 'duel', fight: 'titan' },
    ...lines(5, 'titan').slice(3),
  ],
  [{ id: 'unlocks', goal: 'Affinity threshold reached' }, ...lines(6, 'bookmark'), { id: 'title' }],
  [...lines(7, 'request'), { id: 'explore' }],
]
export const beats = sequence.flatMap((list, scene) => list.map((b) => ({ ...b, scene })))
export const chapter = (index) => beats[index].scene
export const skills = {
  naruto: 'Wind sprint',
  sakura: 'Chakra leap',
  kakashi: 'Lightning stride',
  sasuke: 'Sky step',
  itachi: 'Shadow stride',
  annie: 'Titan stride',
}
const valid = (id) => Object.hasOwn(skills, id)
export const errands = {
  field: ['sakura', 'Training Ground 3', 'Collect the field kit'],
  clan: ['sasuke', 'Uchiha district', 'Retrieve the patrol scroll'],
  swing: ['kakashi', 'Academy swing', 'Check the evacuation route'],
  cemetery: ['itachi', 'Konoha Cemetery', 'Trace the crow seal'],
}
export const ringIds = ['leaf', ...Array.from({ length: 9 }, (_, i) => 'realm-' + (i + 2))]
export const uniqueRings = (ids) => ringIds.filter((id) => Array.isArray(ids) && ids.includes(id))
const oldKeys = [
  'wake',
  'investigate',
  'recognize',
  'rescue',
  'plead',
  'leap',
  'approach',
  ...Array.from({ length: 9 }, (_, i) => 'sage-' + i),
  'focus',
  'sage-9',
  'sage-10',
  'sage-11',
  'sage-12',
  'question-0',
  'face-1',
  'question-1',
  'face-2',
  'question-2',
  'face-3',
  'question-3',
  'question-4',
  'silence',
  'question-5',
  'title',
  'explore',
]

function migrate(id) {
  if (typeof id !== 'string') return 'wake'
  if (id === 'title' || id === 'silence' || id?.startsWith('question-') || id?.startsWith('face-'))
    return 'face-0'
  if (id?.startsWith('sage-')) return 'sage-' + Math.min(Number(id.slice(5)), 6)
  return id
}
export function journal(storage, slot) {
  const key = 'aw:arrival:' + slot
  const data = {
    version: 2,
    step: 'wake',
    bonds: {},
    active: null,
    until: 0,
    ready: 0,
    rings: [],
    clue: null,
    legacy: false,
    errands: [],
  }
  let saved = !!storage
  function save() {
    try {
      storage.setItem(key, JSON.stringify(data))
      saved = true
    } catch {
      saved = false
    }
  }
  try {
    const raw = JSON.parse(storage.getItem(key))
    if (raw && [0, 1, 2].includes(raw.version)) {
      const old = raw.version < 2
      const id = old ? migrate(raw.version === 0 ? oldKeys[raw.index] : raw.step) : raw.step
      if (beats.some((b) => b.id === id)) {
        data.step = id
        data.legacy = id === 'explore' && (old || raw.legacy === true)
        for (const id of Object.keys(skills))
          if ([1, 2, 3].includes(raw.bonds?.[id])) data.bonds[id] = raw.bonds[id]
        if (!old) {
          data.rings = uniqueRings(raw.rings)
          data.errands = Object.keys(errands).filter(
            (id) => Array.isArray(raw.errands) && raw.errands.includes(id),
          )
          if (['memorial', 'river'].includes(raw.clue)) data.clue = raw.clue
        }
        if (id === 'explore') {
          if (Number.isFinite(raw.ready)) data.ready = raw.ready
          if (valid(raw.active) && data.bonds[raw.active] >= 2 && Number.isFinite(raw.until)) {
            data.active = raw.active
            data.until = raw.until
          }
        }
        if (old) save()
      }
    }
  } catch {
    saved = false
  }
  const grant = (id, n) => (data.bonds[id] = Math.max(data.bonds[id] || 0, n))
  function advance(expected) {
    if (expected !== data.step || expected === 'explore') return false
    data.step = beats[beats.findIndex((b) => b.id === expected) + 1].id
    if (data.step === 'unlocks') {
      grant('naruto', 2)
      grant('annie', 2)
      grant('sakura', 1)
      grant('kakashi', 1)
    }
    save()
    return true
  }
  function resume() {
    if (!data.legacy || data.active) return false
    data.legacy = false
    data.step = 'face-0'
    save()
    if (!saved) {
      data.legacy = true
      data.step = 'explore'
    }
    return saved
  }
  function investigate(site) {
    if (data.step !== 'explore' || data.legacy) return false
    if (Object.hasOwn(errands, site) && !data.errands.includes(site)) {
      if (site === 'cemetery' && !data.errands.includes('clan')) return false
      data.errands.push(site)
      grant(errands[site][0], 2)
    } else if (!data.clue && ['memorial', 'river'].includes(site)) data.clue = site
    else if (site === 'forest-road' && data.clue && !data.rings.includes('leaf'))
      data.rings.push('leaf')
    else return false
    save()
    return true
  }
  function bond(id) {
    if (data.step !== 'explore' || !valid(id) || data.active) return
    // Conversation introduces a locked ally. Only a completed mission can cross the unlock threshold.
    const n = data.bonds[id] ?? 0
    data.bonds[id] = n >= 2 ? 3 : 1
    save()
  }
  function activate(id, now) {
    if (
      data.step !== 'explore' ||
      !valid(id) ||
      !(data.bonds[id] >= 2) ||
      data.active ||
      now < data.ready
    )
      return false
    data.active = id
    data.until = now + (data.bonds[id] === 3 ? 45000 : 30000)
    data.ready = data.until + 10000
    save()
    return true
  }
  function expire(now) {
    if (!data.active || now < data.until) return false
    data.active = null
    save()
    return true
  }
  return {
    data,
    advance,
    activate,
    bond,
    expire,
    investigate,
    resume,
    get saved() {
      return saved
    },
    get index() {
      return beats.findIndex((b) => b.id === data.step)
    },
  }
}
