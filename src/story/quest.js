export const chapters = ['An Unexpected Arrival', 'The Sage', 'The Interrogation']
export const dialogue = [
  [
    [
      'MC',
      "Wait... the Hidden Leaf Village? Judging by the destruction, this must be Pain's invasion arc!",
    ],
    ['MC', 'ANNIE?! WRONG ANIME!'],
    ['MC', "Annie, wait! You don't have to do this—"],
  ],
  [
    [
      'Sage',
      'I owe you an explanation. Ten Dimensional Rings have fallen into ten different realms. Their power has shattered the boundaries between worlds.',
    ],
    ['MC', "So that's why Attack on Titan is having a crossover with Naruto?"],
    [
      'Sage',
      'Precisely. Should the villains of these realms unite and obtain all ten rings, existence itself could collapse.',
    ],
    ['MC', 'And you want me to collect them?'],
    ['Sage', 'Correct.'],
    ['MC', 'Alright. Where are my overpowered isekai abilities?'],
    [
      'Sage',
      'I shall grant you basic ninjutsu, chakra control and the fundamental skills of a shinobi.',
    ],
    ['MC', "Basic?! You're sending me against multiversal threats, not a Genin exam!"],
    ['Sage', 'Very well. I shall grant you one additional ability — Bookmark.'],
    ['MC', 'What does that do?'],
    [
      'Sage',
      'Form a sufficiently strong bond with someone, and you may assume their appearance and wield their abilities. The stronger your affinity, the greater the power you can access.',
    ],
    ['MC', "Now we're talking."],
    ['Sage', 'Find the ten rings. And do try not to die.'],
  ],
  [
    ['MC', "Oh, come on. What happened to the hero's welcome?"],
    ['Kakashi', 'According to Hinata, you knew the creature that attacked our village.'],
    ['Sakura', 'You even called it by its name.'],
    ['Naruto', 'Who the hell are you?!'],
    ['MC', 'Okay... how familiar are you guys with the concept of anime?'],
    ['MC', 'Yeah. This is going to be difficult.'],
  ],
]
// Checkpoints name the next actionable beat. Cinematic motion is never
// resumed halfway through a leap, a blackout or an interrogation turn.
export const beats = [
  { id: 'wake', line: 0 },
  { id: 'investigate', goal: 'Follow the roar', to: 23 },
  { id: 'recognize', line: 1 },
  { id: 'rescue', goal: 'Reach Hinata', to: 15 },
  { id: 'plead', line: 2 },
  { id: 'leap', goal: 'Jump in front of Hinata' },
  { id: 'approach', goal: 'Approach the Sage', to: 3 },
  ...dialogue[1].flatMap((_, i) => [
    { id: 'sage-' + i, line: i },
    ...(i === 8 ? [{ id: 'focus', goal: 'Channel chakra through three rings' }] : []),
  ]),
  ...dialogue[2].flatMap((_, i) => [
    ...(i > 0 && i < 4 ? [{ id: 'face-' + i, face: dialogue[2][i][0] }] : []),
    ...(i === 5 ? [{ id: 'silence' }] : []),
    { id: 'question-' + i, line: i },
  ]),
  { id: 'title' },
  { id: 'explore' },
]
export function chapter(index) {
  return index < beats.findIndex((b) => b.id === 'approach')
    ? 0
    : index < beats.findIndex((b) => b.id === 'question-0')
      ? 1
      : 2
}
export const skills = {
  naruto: 'Wind sprint',
  sakura: 'Chakra leap',
  kakashi: 'Lightning stride',
  sasuke: 'Sky step',
  itachi: 'Shadow stride',
}
const valid = (id) => Object.hasOwn(skills, id)
export function journal(storage, slot) {
  const key = 'aw:arrival:' + slot
  const data = { version: 1, step: 'wake', bonds: {}, active: null, until: 0, ready: 0 }
  let saved = true
  try {
    const raw = JSON.parse(storage.getItem(key))
    if (raw?.version === 0 && Number.isInteger(raw.index) && beats[raw.index]) {
      data.step = beats[raw.index].id
      save()
    } else if (raw?.version === 1 && beats.some((b) => b.id === raw.step)) {
      data.step = raw.step
      if (data.step === 'explore') {
        for (const id of Object.keys(skills))
          if ([1, 2, 3].includes(raw.bonds?.[id])) data.bonds[id] = raw.bonds[id]
        if (Number.isFinite(raw.ready)) data.ready = raw.ready
        if (valid(raw.active) && data.bonds[raw.active] >= 2 && Number.isFinite(raw.until)) {
          data.active = raw.active
          data.until = raw.until
        }
      }
    }
  } catch {
    saved = false
  }
  function save() {
    try {
      storage.setItem(key, JSON.stringify(data))
      saved = true
    } catch {
      saved = false
    }
  }
  function advance(expected) {
    if (expected !== data.step || expected === 'explore') return false
    data.step = beats[beats.findIndex((b) => b.id === expected) + 1].id
    if (data.step === 'explore') data.bonds = { naruto: 1, kakashi: 1, sakura: 1 }
    save()
    return true
  }
  function bond(id) {
    if (data.step !== 'explore' || !valid(id) || data.active) return
    data.bonds[id] = Math.min(3, (data.bonds[id] || 0) + 1)
    save()
  }
  function activate(id, now) {
    if (!valid(id) || !(data.bonds[id] >= 2) || data.active || now < data.ready) return false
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
    get saved() {
      return saved
    },
    get index() {
      return beats.findIndex((b) => b.id === data.step)
    },
  }
}
