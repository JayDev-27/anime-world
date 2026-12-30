// Stable checkpoints shared by the title, journal, the maps and combat.
// Presentation, dialogue and geometry stay in the lazy chapter modules.
export const books = ['The Fall of the Sand', 'The Fallen Gods', 'The False Faces of Humanity']
export const conclusions = ['border', 'end', 'vigil']
const sand = [
  ['storm', 'scene', 'Two sandstorms'],
  ['intruder', 'fight', 'The Desert Intruder'],
  ['retreat', 'scene', 'A promise in the sand'],
  ['wind', 'field', 'Meet Gaara at the Kazekage Residence'],
  ['strategy', 'scene', 'A seat at the table'],
  ['duo', 'scene', 'The new Akatsuki duo'],
  ['breach', 'scene', 'The residence falls'],
  ['rivals', 'fight', 'Separate the intruders'],
  ['lesson', 'scene', 'Dimensional Recall'],
  ['king', 'fight', 'The Desert King'],
  ['alabasta', 'scene', 'The way to Alabasta'],
  ['contact', 'scene', 'Two souls'],
  ['soul', 'fight', 'Self-Embodiment of Perfection'],
  ['return', 'scene', 'The other side of the rift'],
  ['grandson', 'scene', 'An old promise'],
  ['puppets', 'fight', 'A hundred puppets'],
  ['core', 'scene', 'The living core'],
  ['ghost', 'scene', 'The Ghost of the Uchiha'],
  ['silence', 'scene', 'After the storm'],
  ['future', 'scene', 'A Future Rewritten'],
  ['road', 'scene', 'The Road to Amegakure'],
  ['dawn', 'scene', 'Until We Meet Again'],
  ['border', 'field', 'Leave for the Hidden Rain with Kakashi'],
]
const rain = [
  ['rain', 'scene', 'The Village That Never Stops Crying'],
  ['search', 'field', 'Find Jiraiya at the West Sluice'],
  ['ambush', 'scene', 'The flooded bell'],
  ['extraction', 'fight', 'Hold the sluice open'],
  ['rescue', 'field', 'Reach the injured Jiraiya'],
  ['refuge', 'scene', 'Behind the floodgate'],
  ['factions', 'field', 'Investigate the divided Akatsuki'],
  ['works', 'field', 'Follow the experiments to East Spillway'],
  ['intercept', 'scene', 'The flooded works'],
  ['kisame', 'fight', 'The water dome'],
  ['truth', 'scene', 'An unexpected ally'],
  ['warning', 'field', 'Warn Pain in Six Paths Court'],
  ['pain', 'scene', 'The cost of peace'],
  ['paths', 'fight', 'The Six Paths of Pain'],
  ['peace', 'scene', 'A teacher’s plea'],
  ['betrayal', 'scene', 'The betrayal'],
  ['kamui', 'fight', 'Obito Uchiha'],
  ['mask', 'scene', 'The broken mask'],
  ['ring', 'fight', 'Ring-enhanced Kamui'],
  ['portal', 'scene', 'Within reach'],
  ['summons', 'scene', 'The False God'],
  ['collapse', 'field', 'Reach Nagato before the tower falls'],
  ['escape', 'scene', 'An impossible choice'],
  ['insulation', 'field', 'Collect the insulated gear and charge the seals'],
  ['relay', 'field', 'Return to the Storm Relay'],
  ['lightning', 'fight', 'Judgment from above'],
  ['recall', 'scene', 'The last lightning strike'],
  ['aftermath', 'scene', 'Another way'],
  ['end', 'field', 'Explore the Hidden Rain'],
]
const titan = [
  ['arrival', 'scene', 'An Unknown World'],
  ['signal', 'scene', 'The First Line of Defence'],
  ['evacuate', 'field', 'Free the trapped villagers'],
  ['defence', 'fight', 'The First Line of Defence'],
  ['regroup', 'scene', 'A Different Rumbling'],
  ['briefing', 'scene', 'Understanding the Situation'],
  ['camp', 'field', 'Stop the Rumbling'],
  ['stranger', 'scene', 'A Familiar Stranger'],
  ['sage', 'scene', 'The Sage'],
  ['visitor', 'scene', 'The Visitor'],
  ['invitation', 'scene', 'The Commander’s Invitation'],
  ['escort', 'field', 'Join the Scouts on the northern trail'],
  ['outsiders', 'scene', 'Creatures That Don’t Belong'],
  ['trail', 'fight', 'The dangerous trail'],
  ['witness', 'scene', 'Trouble at the treeline'],
  ['bells', 'scene', 'The Siege of the Wall'],
  ['siege', 'fight', 'The Siege of the Wall'],
  ['inspect', 'field', 'Investigate the Female Titan'],
  ['vigil', 'field', 'Keep watch at Wall Rose'],
]
export const route = [sand, rain, titan].flatMap((beats, book) =>
  beats.map(([id, mode, title]) => ({ id, mode, title, region: ['sand', 'rain', 'titan'][book], chapter: book + 2 })),
).map((beat, index) => ({ ...beat, index }))
const byId = new Map(route.map(r => [r.id, r]))
export const checkpoint = id => byId.get(id)
export const reached = (state, id) => (checkpoint(state?.id)?.index ?? -1) >= (checkpoint(id)?.index ?? Infinity)
export const visitors = { crocodile: 'One Piece', mahito: 'Jujutsu Kaisen', enel: 'One Piece' }
export const returned = state => Object.keys(visitors).filter((_, i) =>
  reached(state, ['alabasta', 'return', 'recall'][i]))
export function canRecall(state, id, resistance) {
  const current = { king: 'crocodile', soul: 'mahito', lightning: 'enel' }
  return Number.isFinite(resistance) && resistance <= 0 && reached(state, 'king') &&
    Object.hasOwn(visitors, id) && current[state.id] === id
}

export const sideTasks = {
  wind: ['gaara', 'temari', 'kankuro', 'chiyo', 'ebizo', 'baki', 'caravan', 'salvage', 'watch', 'ruins'],
  factions: ['ledger', 'memo', 'petal'],
  insulation: ['boots', 'north', 'south'],
  evacuate: ['cart', 'beams'],
  camp: ['supplies', 'shepherd', 'patrol', 'cable', 'armin', 'mikasa'],
  inspect: ['footprint', 'testimony'],
}

export function affinity(state) {
  const tags = state?.tasks ?? []
  const allies = sideTasks.wind.slice(0, 6)
  return Object.fromEntries(allies.map((id, index) => [id, Number(tags.includes(id)) +
    Number(tags.includes(['caravan', 'watch', 'salvage', 'caravan', 'ruins', 'watch'][index])) +
    Number(reached(state, 'road'))]))
}
export function objectiveReady(state) {
  if (state.id === 'wind') return true
  if (state.id === 'camp') return ['supplies', 'shepherd', 'patrol'].every(t => state.tasks.includes(t))
  return (sideTasks[state.id] ?? []).every(t => state.tasks.includes(t))
}

export function routeURL(state, slot, from) {
  const region = checkpoint(state?.id)?.region ?? 'sand'
  const query = new URLSearchParams({
    sand: 'realm=sand',
    rain: 'play=1&journey=outer&stop=packet',
    titan: 'realm=attack-on-titan&journey=outer&stop=paradis',
  }[region])
  query.set('traveler', slot === 'female' ? 'female' : 'male')
  query.set('canon', '1')
  for (const key of ['backend', 'measure', 'tone', 'stats'])
    if (from?.has(key)) query.set(key, from.get(key))
  return '?' + query
}
