import { visitors } from '../../../shared/cast/visitors.js'
import { streetHeight } from '../maps/route.js'

// Use actual street heights, including the upper terraces. Each post is
// offset from the centre of the pedestrian route and from the landing.
export const crew = [
  ['monkey-d-luffy', 'Monkey D. Luffy', 'Luffy', 'Captain', -38, 89.2, 1.8,
    'Hear that? I can pick out the Merry’s creak even with a hundred hammers going. She’s one of us!',
    'See those two big cranes? That’s Dock One. The Merry’s gangplank is west of here, across from the yard.',
    'round up my crew', 'ask Sanji about lunch', 'check on the Merry', 'sneak a snack from the galley'],
  ['roronoa-zoro', 'Roronoa Zoro', 'Zoro', 'Swordsman', -29, 61, -0.32,
    'I was following the sound of hammers. Somehow I got back to this same corner three times.',
    'Dock One is at the end of this street. I think.',
    'check my blades', 'train in the yard', 'meet the shipwright', 'take the first watch'],
  ['nami', 'Nami', 'Nami', 'Navigator', 11.6, 18, -0.53,
    'The water level moved while I was marking the bridge. I need a second reading before we sail.',
    'Take the eastern bank south. The railway is on the far side of the quay.',
    'chart the canal', 'compare tide marks', 'plot a new route', 'check the night wind'],
  ['usopp', 'Usopp', 'Usopp', 'Sniper', 51, 50, 0.39,
    'One good shot from here and I could knock a loose nail into the far pier. Better wait until the boats pass.',
    'Cross the bridge just north of here for the eastern workshops.',
    'test my sling', 'find a length of cord', 'count the bolts', 'check the moorings'],
  ['sanji', 'Sanji', 'Sanji', 'Cook', 15.75, 27, -0.63,
    'I traded the fishmonger a bowl of soup for a look at his catch. That was a very good bowl of soup.',
    'The café is on this bank. Follow the smell of fresh bread.',
    'sharpen my knives', 'get the stock simmering', 'choose fish for supper', 'close the galley'],
  ['tony-tony-chopper', 'Tony Tony Chopper', 'Chopper', 'Doctor', 11.5, 73, -2.91,
    'I packed bandages for the shipwrights. I’m keeping these dry ones for the crew.',
    'The wide street runs all the way across the front of the island.',
    'check the medicine bag', 'sort herbs', 'make my rounds', 'refill the first aid kit'],
  ['nico-robin', 'Nico Robin', 'Robin', 'Archaeologist', 5, -109, 1.72,
    'There are tool marks under the newer paving stones. It seems this terrace stood here before the stairs.',
    'Keep climbing toward the centre for Crown Walk and a view of the city rings.',
    'examine an inscription', 'compare my notes', 'copy the older lettering', 'put the papers away'],
  ['franky', 'Franky', 'Franky', 'Shipwright', -48, 83.2, 0.53,
    'A good hull gives a little when the sea hits it. Hear that sound? The joints are holding.',
    'Dock One is right here. The quay leads east to Blue Station.',
    'inspect a keel', 'cut a fresh rib', 'check the joints', 'lock up the tools'],
  ['brook', 'Brook', 'Brook', 'Musician', -6, -5, 1.82,
    'If you stand right here, every note comes back twice. Even the wrong ones.',
    'From the fountain, take the east bank toward the café.',
    'check the acoustics', 'tune the strings', 'play for the evening crowd', 'pack my instrument'],
  ['jinbe', 'Jinbe', 'Jinbe', 'Helmsman', -18, 86, 0.56,
    'The current pulls across the mouth of the canal. Give the rudder time to answer.',
    'The launch is by the edge of this quay. Watch the tide under the bridge.',
    'read the channel', 'check the launch', 'inspect the rudder', 'watch the tide'],
]

export function crewAt(scene, folk) {
  const profiles = new Map()
  const rows = crew.map(([id, name, call, job, x, z, facing, story, tip, ...tasks], index) => {
    profiles.set(id, { id, name, call, job, story, tip, tasks, index })
    return [name, x, z, story, undefined, id, facing]
  })
  const group = visitors(scene, folk, 'water', rows, streetHeight)
  return {
    update(time, dt, player, hidden) {
      const s = group.update(time, dt, player, hidden)
      if (!s) return
      // The conversation camera normally assumes an adult of human
      // height. Aim at the modeled eye line and allow room for hats.
      const { eye, cm, portraitDistance, size } = s.model
      return {
        id: s.id, profile: profiles.get(s.design), x: s.x, y: s.y, z: s.z,
        eye, height: size, spacing: Math.max(1.06, cm / 158, (portraitDistance || 0) * 0.46),
      }
    },
    dispose: group.dispose,
  }
}
