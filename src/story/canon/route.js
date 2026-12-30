// Stable checkpoints shared by the title, journal, the maps and combat.
// Presentation, dialogue and geometry stay in the lazy chapter modules.
export const books = ['The Fall of the Sand', 'The Fallen Gods', 'The False Faces of Humanity', 'The Price of Freedom']
export const conclusions = ['border', 'end', 'reports', 'onward']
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
  ['relief', 'scene', 'The Enemy Within'],
  ['inspect', 'field', 'Investigate the Female Titan'],
  ['vigil', 'field', 'An invitation to headquarters'],
  ['audience', 'scene', 'A Conversation Between Two Liars'],
  ['doubts', 'scene', 'The Secret Investigation'],
  ['casework', 'field', 'Hange’s case files'],
  ['pursuit', 'field', 'A Familiar Face'],
  ['impostor', 'scene', 'Beneath the Walls'],
  ['envy', 'fight', 'The Changing Face'],
  ['archive', 'field', 'Seven names'],
  ['disclosure', 'scene', 'The Seven Captive Titans'],
  ['warriors', 'fight', 'The Lost Warriors'],
  ['recognition', 'scene', 'The Right Annie'],
  ['laboratory', 'fight', 'The Marleyan Facility'],
  ['bloodline', 'fight', 'The Royal Connection'],
  ['mutiny', 'scene', 'The Fall of the False Commander'],
  ['wrath', 'fight', 'The Ultimate Eye'],
  ['dispatch', 'field', 'The commander’s private files'],
  ['alliance', 'scene', 'Saving Eren'],
]
const freedom = [
  ['reports', 'scene', 'The Truth Behind the Rumbling'],
  ['reunion', 'scene', 'The Warriors’ Reunion'],
  ['lastWarning', 'scene', 'Eren’s Last Warning'],
  ['waking', 'scene', 'Outside the Paths'],
  ['onslaught', 'fight', 'The Battle of the Nine Titans'],
  ['symbols', 'scene', 'The Source of the Corruption'],
  ['sever', 'fight', 'Sever the connection'],
  ['thresholdPaths', 'scene', 'The Artificial Gateway'],
  ['beyond', 'scene', 'Entering Eren’s World'],
  ['pride', 'fight', 'Guardian of the Paths'],
  ['futureChoice', 'scene', 'The Future That Never Existed'],
  ['ascension', 'scene', 'Father’s Ascension'],
  ['father', 'fight', 'The False God'],
  ['lastStand', 'scene', 'The Final Strike'],
  ['sendBack', 'field', 'Dimensional Recall'],
  ['claim', 'field', 'Recover the Dimensional Ring'],
  ['firstRing', 'scene', 'The First Dimensional Ring'],
  ['decision', 'scene', 'Eren’s Decision'],
  ['shore', 'scene', 'A World That Must Heal'],
  ['departure', 'field', 'Leave the island'],
  ['onward', 'field', 'One down. Nine to go.'],
]
export const route = [sand, rain, titan, freedom].flatMap((beats, book) =>
  beats.map(([id, mode, title]) => ({ id, mode, title, region: ['sand', 'rain', 'titan', 'titan'][book], chapter: book + 2 })),
).map((beat, index) => ({ ...beat, index }))
const byId = new Map(route.map(r => [r.id, r]))
export const checkpoint = id => byId.get(id)
export const reached = (state, id) => (checkpoint(state?.id)?.index ?? -1) >= (checkpoint(id)?.index ?? Infinity)
const alchemist = 'Fullmetal Alchemist'
export const visitors = {
  crocodile: 'One Piece', mahito: 'Jujutsu Kaisen', enel: 'One Piece',
  father: alchemist, envy: alchemist, wrath: alchemist, pride: alchemist,
}
const home = { crocodile: 'alabasta', mahito: 'return', enel: 'recall',
  father: 'claim', envy: 'claim', wrath: 'claim', pride: 'claim' }
export const returned = state => Object.keys(visitors).filter(id => reached(state, home[id]))
export const rescueTeams = {
  warriors: ['annie','reiner','bertholdt'],
  laboratory: ['pieck','porco','lara'],
  bloodline: ['zeke'],
}
export const rescued = state => Object.entries(rescueTeams)
  .flatMap(([id, people]) => (checkpoint(state?.id)?.index ?? -1) > checkpoint(id).index ? people : [])
export function canRecall(state, id, resistance) {
  if (state?.id === 'sendBack')
    return Number.isFinite(resistance) && resistance <= 0 && home[id] === 'claim'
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
  casework: ['cadets', 'research', 'markings', 'orders'],
  pursuit: ['lantern', 'stairwell', 'sealDoor'],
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
