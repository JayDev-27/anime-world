import { objectiveReady, sideTasks } from '../../../../story/canon/route.js'

// The island road climbs from the mill to the south gate. The chamber shares
// its footprint with a street on the next level, so never infer its deck.
const mark = (x, z, yaw = 0, level = 41) => ({ x, z, yaw, level })
const mill = mark(-220, 88)
const tents = mark(-220, 47)
const forest = mark(-220, -12)
const gate = mark(-220, -69, Math.PI)
export const sites = {
  arrival: mark(-220, 101), signal: mill, evacuate: mill, defence: mill,
  regroup: mark(-220, 78), briefing: tents, camp: tents,
  stranger: mark(-220, 60), sage: mark(-230, 76),
  visitor: mark(-220, -138, 0, 4.03), invitation: tents, escort: tents,
  outsiders: forest, trail: forest, witness: forest, bells: gate, siege: gate,
  inspect: gate, vigil: mark(-220, -75, Math.PI),
}
const task = (title, area, x, z, details = '', yaw = 0) => ({
  ...mark(x, z, yaw), title, area, details,
})
export const tasks = {
  cart: task('Free the miller', 'Break the overturned cart with ninjutsu', -223.7, 88.4,
    'The path to the mill is open. The family runs for the north road.'),
  beams: task('Lift the rafters', 'Clear the eastern evacuation lane', -216.5, 84,
    'A Scout leads the last two villagers out from under the broken beams.'),
  supplies: task('Recover field supplies', 'Cornflower Mill · eastern store road', -207, 88,
    'Dressings, two gas canisters and a dry set of blades. The Scouts can keep the road open.'),
  shepherd: task('Rescue the shepherd', 'Western meadow · beside the mill', -231, 97,
    'The shepherd takes the empty cart back to camp. One more name crossed off the missing list.'),
  patrol: task('Intercept the roaming Titan', 'Southern pasture · defend the road', -220, 113,
    'The pasture is clear. The evacuation carts can get through.'),
  cable: task('Train with ODM gear', 'Practice · grapple between the masts', -220, 38,
    'Use the cable when a nape is exposed. A timed strike interrupts the Titan before it reaches the line.'),
  armin: task('Talk to Armin', 'Optional · the resistance', -223.5, 48,
    '“Yesterday we were fighting Marley. Today we share rations with them. Nobody on either shore can stop Eren alone.”'),
  mikasa: task('Talk to Mikasa', 'Optional · Eren’s decision', -216.5, 48,
    '“He decided the world outside the island was the enemy. I still want to hear him tell me why.”'),
  camp: task('Return to the Scouts', 'Meet the supply party on the mill road', -220, 60),
  escort: task('Reach the forest trail', 'Commander Voss · north of camp', -220, -8),
  footprint: task('Examine the footprint', 'Eastern barricade', -214, -66,
    'Steam rises from a fresh print. The Female Titan crossed this line while Annie stood beside you.', Math.PI),
  testimony: task('Compare Annie’s account', 'West of the gate', -225, -70,
    '“I was right here. Ask the soldiers.” The witnesses agree. The identity of the second Annie remains unknown.', Math.PI),
  vigil: task('Explore Paradis', 'Story saved · leave the defence line', -220, -79,
    '', 0),
}
export const crew = {
  arrival: ['mc'], signal: ['mc','mikasa','armin','levi'], evacuate: ['miller','shepherd'],
  defence: ['mikasa','levi','miller','shepherd'], regroup: ['mc','armin','mikasa','levi'],
  briefing: ['mc','hange','levi','armin','mikasa'], camp: ['armin','mikasa','shepherd','hange'],
  stranger: ['mc','annie'], sage: ['mc'], visitor: ['annie','visitor'],
  invitation: ['mc','messenger','levi','mikasa','armin','annie'], escort: ['levi'],
  outsiders: ['mc','armin','levi','mikasa','annie'], trail: ['levi','mikasa'],
  witness: ['mc','armin','mikasa','levi','annie'], bells: ['mc','soldier','levi','armin','mikasa','annie'],
  siege: ['annie','mikasa','levi','miller','shepherd'], inspect: ['annie','armin'], vigil: ['levi'],
}
export const speaker = who => who.startsWith('MC') || who === 'Sage' ? 'mc' :
  who === 'Mysterious Man' ? 'visitor' : who.toLowerCase()
export const locate = (p, floor, back = 0) => {
  const x = p.x + Math.sin(p.yaw) * back, z = p.z + Math.cos(p.yaw) * back
  return { ...p, x, z, y: floor(x, z, p.level) }
}
export function goals(data, floor) {
  const { id, tasks: done } = data
  const group = sideTasks[id] ?? [id]
  const list = group.filter(k => !done.includes(k) || ['armin', 'mikasa', 'cable'].includes(k))
  if (id === 'camp' && objectiveReady(data)) list.unshift('camp')
  return list.map(key => {
    const p = locate(tasks[key], floor)
    const optional = key === 'armin' || key === 'mikasa' || key === 'cable'
    const count = id === 'camp' ? 3 : group.length
    const progress = group.slice(0, count).filter(k => done.includes(k)).length
    const summary = optional ? 'Optional' : id === 'camp' ? 'Scout camp  ·  ' + progress + '/3' :
      id === 'vigil' ? 'Chapter IV complete' : undefined
    return { ...p, id: key, summary, walk: id === 'evacuate' || id === 'inspect' }
  })
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y)

// Continuous traversal with a reel-in, aerial swing and braking approach.
// Both anchor posts are on the clear central strip of the island road.
export const trainingPosts = [[-225, 30], [-215, 18], [-224, 8]]
export function swingPath(start, floor, time) {
  const s = Math.max(0, Math.min(1, time / 4.8))
  const u = s * s * (3 - 2 * s)
  const x = start.x + (-220 - start.x) * u - Math.sin(u * Math.PI * 2) * 2.6
  const z = start.z + (7 - start.z) * u
  const lift = 6.8 * Math.sin(Math.PI * u) + 1.25 * Math.sin(Math.PI * u * 3)
  return { x, z, y: floor(x, z, 41) + lift, lift, yaw: Math.cos(2 * Math.PI * u) * 0.4, done: s === 1 }
}
