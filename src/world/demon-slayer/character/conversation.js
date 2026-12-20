// Smiths keep their identities at their own workshops. Route indices belong
// to walkers only, so changing the order of the buildings won't rename anyone.
export const walkers = ['mio', 'ichi', 'chiyo', 'sora', 'natsu', 'ren']
export function smithId({ x, z }) {
  if (x < 0) return z < 0 ? 'gen' : 'suzu'
  return z < 0 ? 'jin' : 'uta'
}

const residents = {
  gen: {
    name: 'Gen · Bladesmith',
    line: 'Hear that? I put my hammer down and something finished the rhythm for me.',
    topics: [
      [
        'An echo?',
        'I thought so. Then I struck twice and heard three answers. The last one came from across the street.',
      ],
      [
        'Who works opposite you?',
        'Jin. He knows my rhythm better than I do. Ask him what he heard last night.',
      ],
    ],
  },
  suzu: {
    name: 'Suzu · Apprentice',
    line: 'My first guard! See the little crescent in the middle? It was meant to be a circle.',
    topics: [
      [
        'Keep the crescent.',
        'You think so? I could cut a few stars around it. My sister loves the night sky.',
      ],
      [
        'Can you fix it?',
        'I can file it round. But then it would look just like the other fifty on the shelf.',
      ],
    ],
  },
  jin: {
    name: 'Jin · Toolsmith',
    line: 'You came about the knocking, didn’t you? Gen’s blaming my tools again.',
    topics: [
      [
        'Gen heard three blows.',
        'So did I. I had both hands in a bucket of water at the time. You can tell him that.',
      ],
      [
        'Where was it loudest?',
        'Under the floorboards. I felt the third blow in my heels before I heard it.',
      ],
    ],
  },
  uta: {
    name: 'Uta · Sword polisher',
    line: 'Hold still a moment. I can see your reflection in the blade.',
    topics: [
      [
        'What are you looking for?',
        'A crooked line in the reflection. That tells me where the surface still needs work.',
      ],
      [
        'Is it finished?',
        'Almost. One more pass before supper. My daughter says I said that before breakfast too.',
      ],
    ],
  },
  mio: {
    name: 'Mio · Innkeeper',
    line: 'If you need a bed, follow this street to the tall inn. I saved one room with a view.',
    topics: [
      [
        'What can I see from there?',
        'Both rows of rooftops and the gate beyond. At sunset the tiles go from silver to gold.',
      ],
      [
        'What’s for supper?',
        'Rice, pickled plums and mushroom soup. Tell the cook I sent you before he eats your share.',
      ],
    ],
  },
  ichi: {
    name: 'Ichi · Charcoal porter',
    line: 'I used to count the lanterns on the climb. Now I count how many breaks I take.',
    topics: [
      [
        'Where does the trail go?',
        'Out through the red gate, up past the cedars and on to the cabin. Watch for the turn in the snow.',
      ],
      [
        'What’s in your pack?',
        'Kindling for the forges. The cabin keeps a stack under the eaves so it stays dry.',
      ],
    ],
  },
  chiyo: {
    name: 'Chiyo · Bath attendant',
    line: 'Sore feet? I know a little pool where even the smiths put their hammers down.',
    topics: [
      [
        'Which way?',
        'Cross the river east of the workshops. Follow the bank north until you see two rows of lanterns.',
      ],
      [
        'When is it quiet?',
        'Just before the inn serves supper. The whole village can smell that soup.',
      ],
    ],
  },
  sora: {
    name: 'Sora · Courier',
    line: 'Two letters for the same house, both in my handwriting. I only wrote one.',
    topics: [
      [
        'What do they say?',
        'The first says the shipment arrived at noon. The other asks me to meet it tomorrow.',
      ],
      [
        'How can you tell them apart?',
        'A burnt circle on the second seal. Even the string smells like hot iron.',
      ],
    ],
  },
  natsu: {
    name: 'Natsu · Dyer',
    line: 'I’m trying to match the purple of the flowers west of town. It changes every hour.',
    topics: [
      [
        'Where are the flowers?',
        'Head west from the crossroads. Pass the last houses and look for the hanging blossoms.',
      ],
      [
        'Which shade do you like?',
        'The ink blue just after dusk. I’d wear it on a scarf with a pale border.',
      ],
    ],
  },
  ren: {
    name: 'Ren · Lantern maker',
    line: 'The wind took a lantern off the bridge. I found it upstream this morning.',
    topics: [
      [
        'How far upstream?',
        'All the way to the second crossing by the spring. Still had a dry wick, too.',
      ],
      [
        'How did you know it was yours?',
        'My son painted a tiny fish under the lid. A very determined fish, apparently.',
      ],
    ],
  },
}

export function dialogue(id, node = 'start') {
  if (!Object.hasOwn(residents, id)) throw new RangeError('Unknown village resident')
  const { name, line, topics } = residents[id]
  if (!['start', 'first', 'second'].includes(node))
    throw new RangeError('Unknown conversation topic')
  const choices = []
  if (node !== 'first') choices.push({ label: topics[0][0], next: 'first' })
  if (node !== 'second') choices.push({ label: topics[1][0], next: 'second' })
  choices.push({ label: node === 'start' ? 'Goodbye.' : 'Thank you.', next: null })
  return { name, line: node === 'start' ? line : topics[node === 'first' ? 0 : 1][1], choices }
}
