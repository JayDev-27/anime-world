import { objectiveReady, sideTasks } from './route.js'

// Coordinates are metres in the two existing maps. Sunagakure is sampled on
// its terrain. Rain needs an explicit level where the street crosses a canal.
const site = (x, z, y, radius, yaw = 0) => ({ x, z, y, radius, yaw })
const sand = {
  desert: site(0, 357, 0, 8.42),
  residence: site(0, -451, 0, 9.6),
  gate: site(0, 38, 0, 5.87),
  barracks: site(172, -593, 0, 4),
}
const rain = {
  port: site(220, 285, 4.03, 4.5),
  sluice: site(98, 194, 4.03, 9.2),
  works: site(342, 194, -2.21, 13.7),
  court: site(220, 110, 4.03, 13.8),
  chamber: site(220, 68, 4.03, 7),
  relay: site(278, 79, 4.03, 13.65),
  refuge: site(249, 67, 4.03, 3.36, Math.PI / 2),
}
export const sets = {
  ...sand, ...rain,
}
const stages = {
  desert: 'storm intruder retreat wind',
  residence: 'strategy duo breach rivals lesson king alabasta contact soul return grandson puppets core ghost silence future',
  barracks: 'road',
  gate: 'dawn border',
  port: 'rain search',
  sluice: 'ambush extraction rescue refuge factions',
  works: 'works intercept kisame truth warning',
  court: 'pain paths',
  chamber: 'peace betrayal',
  relay: 'kamui mask ring portal summons collapse relay lightning recall',
  refuge: 'escape insulation aftermath end',
}
export const stageOf = Object.fromEntries(Object.entries(stages).flatMap(([name, beats]) =>
  beats.split(' ').map(id => [id, name])))
export function position(id, floor) {
  const p = sets[stageOf[id]]
  return { ...p, y: floor(p.x, p.z, p.y) }
}

const mark = (title, area, x, z, yaw, details, actor, y = 0, atlas) =>
  ({ title, area, x, z, yaw, details, actor, y, atlas })
const deck = 4.03
export const points = {
  wind: mark('Accept the meeting', 'Kazekage Residence', 0, -468.7, 0, '', null, 0, 48),
  gaara: mark('Gaara', 'Kazekage Residence', -5.2, -457.8, 0,
    'The shield will hold. The caravan east of the pass still needs help. Bring them back before we meet.', 'gaara', 0, 48),
  temari: mark('Temari', 'West Aviary', -227.4, -573.1, 0,
    'The western watch hasn’t answered. If something’s burrowing under the tower, aim for its shell.', 'temari', 0, 49),
  kankuro: mark('Kankurō', 'Puppet Works', 93.3, -320.3, -1.57,
    'Look for the string spool at the Marionette Vault. I can tell who made a puppet by the way the knots cross.', 'kankuro', 0, 7),
  chiyo: mark('Chiyo', 'Sand Hospital', -132.6, -405.5, 0,
    'Keep the injured cool. Take this salve to the lost caravan, and tell them the hospital is ready.', 'chiyo', 0, 47),
  ebizo: mark('Ebizō', 'Solitude Court', -95.6, -631.4, 0,
    'Before our village had walls, the salt road marked the border. Check the old stones below the arch.', 'ebizo', 0, 54),
  baki: mark('Baki', 'Wind Barracks', 169.8, -596.4, 0,
    'The watch fires went out in the west. If you clear the ridge, I can bring the patrol back through safely.', 'baki', 0, 55),
  caravan: mark('Help the stranded travelers', 'Lost Caravan', 805, 211, 0,
    'You splinted the driver’s arm and freed the axle. The last wagon has a safe road to the hospital.', 'resident-sumi', 0, 109),
  salvage: mark('Recover the broken spool', 'Marionette Vault', 204, -344, 0,
    'A strand of black iron runs through the broken spool. Kankurō will recognise the knot.', null, 0, 51),
  watch: mark('Clear the burrow', 'Western Watch', -995, -409, 0,
    'The watch fires are lit again. Temari’s scouts are escorting the last patrol home.', null, 0, 111),
  ruins: mark('Unearth the stone tablet', 'Salt Arch', 428, 475, 0,
    'A spiral cut into the marker is still glowing. A grain of sand passes through its centre and disappears.', null, 0, 108),
  border: mark('Travel with Kakashi', 'Sand Gate', 0, 49.7, Math.PI, '', 'kakashi', 0, 1),
  search: mark('Inspect the bell rope', 'West Sluice', 112.2, 194, Math.PI / 2, '', null, deck),
  rescue: mark('Help Jiraiya', 'West Sluice', 85.6, 194, Math.PI / 2, '', 'jiraiya', deck),
  ledger: mark('Read the gate register', 'West Sluice', 109, 190.6, -Math.PI / 2,
    'Obito’s faction · Obito, Zetsu and Kisame. The spillway crew are to prepare a one-way passage and leave the village behind.', null, deck),
  memo: mark('Decode the second order', 'Pipe Street', 219.6, 231.6, 0,
    'Independent · Itachi and Sasori. Itachi is tracing the order to its source. Sasori still serves the Akatsuki, but no longer trusts its orders.', null, deck),
  petal: mark('Unfold the sealed message', 'West stair landing', 194, 92, 0,
    'Nagato’s faction · Pain and Konan. Keep the Rinnegan in the tower. No one is to move the ring to the spillway.', null, deck),
  works: mark('Trace the distortion', 'East Spillway', 342, 201.4, 0, '', null, -2.21),
  warning: mark('Warn Pain', 'Six Paths Court', 220, 115.6, 0, '', 'deva', deck),
  collapse: mark('Save Nagato', 'Tower Shelter', 249, 67, Math.PI / 2, '', 'nagato-hurt', deck),
  boots: mark('Put on the insulated boots', 'Tower Shelter', 252, 69.6, -Math.PI / 2,
    'Stand on the ground when the charge lands. These soles protect you from part of the blast.', null, deck),
  north: mark('Ground the north seal', 'Storm Relay', 278, 62.8, 0,
    'The north line is carrying the current away from the tower.', null, deck),
  south: mark('Ground the south seal', 'Storm Relay', 278, 95, Math.PI,
    'The south line is live. The seals can now trap a charge between the two conductors.', null, deck),
  relay: mark('Face Enel', 'Storm Relay', 278, 83.1, 0, '', 'enel', deck),
  end: mark('Cross the rift to Paradis', 'Tower Shelter', 257.1, 67, Math.PI / 2, '', 'kakashi', deck),
}

export function goals(data) {
  const { id, tasks } = data
  if (id === 'wind') return [id, ...sideTasks.wind]
  if (id === 'insulation' && !tasks.includes('boots')) return ['boots']
  if (sideTasks[id]) return objectiveReady(data) ? [] : sideTasks[id].filter(t => !tasks.includes(t))
  return points[id] ? [id] : []
}
export const rangeTo = (who, point) => Math.hypot(who.x - point.x, who.z - point.z, who.y - point.y)
export function resolveGoal(id, floor) {
  const p = points[id]
  return { ...p, id, y: floor(p.x, p.z, p.y) }
}

export function stepBack(point, distance, floor) {
  const { yaw } = point
  const x = point.x + Math.sin(yaw) * distance, z = point.z + Math.cos(yaw) * distance
  return { x, z, yaw, y: floor(x, z, point.y) }
}
