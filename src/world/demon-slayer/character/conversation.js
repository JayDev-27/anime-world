import { corps } from './corps.js'
import { lessons } from './practice.js'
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

// Each account can be followed up without leaving the exchange. Only
// topics actually heard affect later conversations in this preview.
const followUp = {
  mio: [
    'How do I reach the view?',
    'Take the cedar stairs twice. The room at the top is the Moon Pavilion. My father used to watch the first snow from there.',
  ],
  ichi: [
    'What made you stop counting?',
    'A light up by the pass. It kept pace with me, even when I stopped to catch my breath.',
  ],
  chiyo: [
    'Does the spring ever go cold?',
    'It did last night. Three knocks under the stone, then the steam just fell away.',
  ],
  sora: [
    'May I take a closer look?',
    'Hold it to the light. See that little crescent inside the burn? Somebody stamped this with a sword guard.',
  ],
  natsu: [
    'What would you dye with it?',
    'A curtain for the hall by the grove. The council upstairs keeps asking me for a purple that won’t fade.',
  ],
  ren: [
    'Could the current have turned?',
    'The leaves were still drifting downstream. Only the lantern went the other way.',
  ],
  gen: [
    'When did it start?',
    'When we hung the last blade in the east archive. Go across to Jin’s forge and take the stairs.',
  ],
  jin: [
    'May I see the archive?',
    'Upstairs. The old ledger is beside the blades. Look for the entry with no signature.',
  ],
  uta: [
    'What do you see now?',
    'A flame in the workshop opposite. Odd. They put that fire out an hour ago.',
  ],
  suzu: [
    'Who taught you to cut guards?',
    'Gen. He made me draw a hundred circles before he let me touch a file.',
  ],
}

for (const [id, line, where, tip] of [
  [
    'tanjiro',
    'The wind changes just as the cedar path bends. Can you smell the charcoal?',
    'Follow the avenue north to the meeting terrace.',
    'Breathe out through the cut. Let your shoulders drop.',
  ],
  [
    'nezuko',
    'Nezuko waves and points to the trees above the roofs.',
    'She traces a winding path east toward the cherry pass.',
    'She taps twice on her palm, then waits for you to copy her.',
  ],
  [
    'zenitsu',
    'I can hear them practising from here. How many swords do they have up there?',
    'Listen for the drum just past the south gate.',
    'One step. I can manage one step. Maybe we should start there.',
  ],
  [
    'inosuke',
    'Race me to the top! Last one there has to carry the firewood.',
    'Straight up the hill. Look for the big meeting hall.',
    'Watch my feet. If I plant them too close together, shove me!',
  ],
  [
    'flame',
    'You made it up the steps. Now try the climb with a steady breath.',
    'Take the east path to the ridge bell.',
    'Keep your eyes on the far end of the path. Your feet will follow.',
  ],
]) {
  residents[id] = {
    name: corps[id][0],
    line,
    topics: [
      ['Which way?', where],
      ['Any advice?', tip],
    ],
  }
  followUp[id] = ['Show me again.', tip]
}
for (const [id, [name, title, line, tip, steps]] of Object.entries(lessons)) {
  residents[id] = {
    name: name + ' · ' + title,
    line,
    topics: [
      [
        'How do I begin?',
        'Choose ' +
          title +
          ' in the court or press T. ' +
          (Array.isArray(steps[0])
            ? 'Follow the gold circles.'
            : 'Tap again when the marker reaches gold.'),
      ],
      ['Any advice?', tip],
    ],
  }
  followUp[id] = [
    'Can I practise again?',
    'As often as you like. A clean finish counts once for this visit.',
  ]
}
export function dialogue(id, node = 'start', heard = new Set()) {
  if (id === 'ledger' && node === 'start') {
    return {
      name: 'Blade Archive · Delivery ledger',
      line: 'A fresh entry, dated tomorrow. One blade delivered before dawn. A ring of burned paper where the smith should have signed. Jin might know why.',
      choices: [{ label: 'Close the ledger.', next: null }],
    }
  }
  if (!Object.hasOwn(residents, id)) throw new RangeError('Unknown village resident')
  const { name, line, topics } = residents[id]
  const options = { first: topics[0], second: topics[1], more: followUp[id] }
  let greeting = line
  if (id === 'jin' && heard.has('gen.first')) {
    greeting =
      'Three answers to two strokes? You heard Gen’s side, then. I felt the last one through the floor.'
  }
  if (id === 'gen' && heard.has('jin.first')) {
    greeting = 'His hands were in the water? Then neither of us struck that third blow.'
  }
  if (id === 'suzu' && heard.has('sora.more')) {
    greeting =
      'A crescent on the seal? But my guard hasn’t left this bench. Look, the filings are still here.'
  }
  if (id === 'jin' && heard.has('ledger.start')) {
    greeting = 'That unsigned blade was delivered tomorrow. I checked the date three times.'
  }
  if (id === 'gen' && heard.has('jin.confirmed')) {
    greeting =
      'A blade from tomorrow. Perhaps the hammer we heard was mine after all. I’ll leave the forge cold tonight.'
  }
  if (node !== 'start' && !Object.hasOwn(options, node))
    throw new RangeError('Unknown conversation topic')
  const choices = []
  for (const [next, [label]] of Object.entries(options)) {
    if (next !== node && !(node === 'start' && next === 'more')) choices.push({ label, next })
  }
  choices.push({ label: node === 'start' ? 'Goodbye.' : 'Thank you.', next: null })
  return { name, line: node === 'start' ? greeting : options[node][1], choices }
}
