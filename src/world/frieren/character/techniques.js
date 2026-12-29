// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'frieren', name: 'Frieren', color: '#b7ebff',
    skill: 'Mage of the Hero Party', note: 'Elven mage · Hero party',
    attacks: [
      ['Ordinary Offensive Magic', 'staffShots', 'bolt', 'prism', 'Send bright pulses from the red jewel in the staff.', { hand: 'tip' }],
      ['Zoltraak', 'focus', 'zoltraak', 'lens', 'Focus a white lance through an inscribed ring.', { hand: 'tip' }],
      ['Defensive Magic', 'ward', 'guard', 'hexagon', 'Open a honeycomb barrier and check the approach in front.', { color: '#78cfff', hold: 1.3 }],
      ['Flowerbed Magic', 'rest', 'flower', 'blossom', 'Restore residents among flowers around the caster.', { color: '#f3ade3', mend: 100, points: 5 }],
      ['Judradjim', 'raise', 'thundercloud', 'storm', 'Call down a braided storm of lightning over one spot.', { color: '#98a5ff' }],
    ],
  },
  {
    id: 'fern', name: 'Fern', color: '#d3bdff',
    skill: 'First-class mage', note: 'First-class mage · Frieren’s party',
    attacks: [
      ['Rapid Casting', 'staffShots', 'needles', 'prism', 'Fire narrow purple bolts in increasing numbers.', { hand: 'tip', size: 0.045 }],
      ['Zoltraak Barrage', 'focus', 'barrage', 'broadside', 'Layer rapid white shots over a single line of fire.', { hand: 'tip', fly: 0.42 }],
      ['Selective Defense', 'ward', 'wardSlice', 'hexagon', 'Catch nearby movement on a small panel of defensive magic.', { color: '#93d8f9', hold: 1.2 }],
      ['Concealed Mana', 'vanish', 'quiet', 'blinkIcon', 'Suppress your presence and reappear in a burst of light.', { color: '#b7a4e6' }],
      ['Long-range Zoltraak', 'snipe', 'zoltraak', 'lens', 'Take a low stance and pierce the farthest target in sight.', { hand: 'tip', size: 0.23, range: 38, fly: 0.37, wind: 0.71 }],
    ],
  },
  {
    id: 'stark', name: 'Stark', color: '#ff8557',
    skill: 'Axe warrior', note: 'Vanguard · Frieren’s party',
    attacks: [
      ['Iron Haft', 'axe', 'slice', 'cleavers', 'Hook, sweep and lower the wide blade.', { size: 1.31 }],
      ['Vanguard Charge', 'rush', 'rush', 'beast', 'Cover the gap with the shoulder behind the axe.'],
      ['Ridge Splitter', 'heavy', 'cleave', 'earth', 'Set both feet and bite into the ground.'],
      ['Dragon Breaker', 'cyclone', 'twirl', 'dragon', 'Carry the blade around in a full circle.', { color: '#ffaf54', count: 7 }],
      ['Lightning Strike', 'split', 'thunderAxe', 'chidori', 'Drop from a high leap into a lightning-fast axe blow.', { color: '#ffde88' }],
    ],
  },
  {
    id: 'himmel', name: 'Himmel', color: '#8ed7ff',
    skill: 'Hero’s sword', note: 'Swordsman · Hero party',
    attacks: [
      ['Hero’s Footwork', 'sword', 'slice', 'sword', 'Alternate flowing cuts, a thrust and an overhead stroke.'],
      ['Blue Arc', 'blade', 'dash', 'gale', 'Draw a low blue curve through the path ahead.'],
      ['Crossing Blades', 'riposte', 'counter', 'shield', 'Catch a blow on the sword before returning a thrust.', { color: '#fff0ad' }],
      ['Vanishing Step', 'vanish', 'blink', 'blinkIcon', 'Disappear from the line of attack and cut from the flank.'],
      ['Hero’s Last Pass', 'draw', 'heroPass', 'waltz', 'Sweep through the gap in a flurry of bright cuts and blue petals.', { color: '#76d9f7', dash: 7.5 }],
    ],
  },
  {
    id: 'heiter', name: 'Heiter', color: '#f8df8a',
    skill: 'Priest of the Goddess', note: 'Priest · Hero party',
    attacks: [
      ['Scripture', 'bolts', 'bolt', 'page', 'Open with a sequence of small motes of light.'],
      ['Blessing of the Goddess', 'rest', 'mend', 'blessing', 'Raise a ring that heals nearby residents.', { color: '#fff3b2', mend: 65 }],
      ['Sacred Ward', 'ward', 'ward', 'shield', 'Hold the space around your party with four seals.', { hold: 1.6, points: 4 }],
      ['Purifying Light', 'script', 'pillar', 'noon', 'Read a short verse to mark the ground with light.'],
      ['Sustenance', 'spread', 'grace', 'cathedral', 'Lift fallen residents in a wide field of gold.', { color: '#ffe698', mend: 100, radius: 6.6 }],
    ],
  },
  {
    id: 'eisen', name: 'Eisen', color: '#d7b28b',
    skill: 'Dwarven warrior', note: 'Dwarf warrior · Hero party',
    attacks: [
      ['Double Bit', 'axe', 'slice', 'cleavers', 'Alternate the two cutting edges of the axe.', { size: 1.21, high: 0.86 }],
      ['Rock Guard', 'riposte', 'counter', 'stoneskin', 'Brace behind the haft and answer with a short blow.', { color: '#cec7bf' }],
      ['Shoulder Ram', 'rush', 'rush', 'boulder', 'Drive beneath the guard with a low shoulder.', { high: 0.81 }],
      ['Mountain Swing', 'spin', 'twirl', 'coldmountain', 'Sweep the low ground around your boots.', { count: 6, high: 0.72 }],
      ['Immovable Front', 'heavy', 'quake', 'earth', 'Drive the iron head into the ground and raise a ring of stone.', { color: '#e7b688', radius: 5.24, wind: 0.79 }],
    ],
  },
  {
    id: 'sein', name: 'Sein', color: '#9ff7c3',
    skill: 'Healing priest', note: 'Priest · Northern Lands',
    attacks: [
      ['Scripture Sparks', 'bolts', 'bolt', 'script', 'Cast successive small motes from the pages of the scriptures.', { color: '#f8e6a7' }],
      ['Antidote', 'rest', 'mend', 'flask', 'Gather a soft green light around injured residents.', { mend: 60 }],
      ['Goddess’s Protection', 'ward', 'guard', 'shield', 'Raise a protective panel in front of your group.', { color: '#fff1b7', hold: 1.6 }],
      ['Curse Dispel', 'script', 'unseal', 'seal', 'Disperse the seal on an injured resident at range.', { color: '#d7ffae', mend: 100 }],
      ['Awakening', 'spread', 'grace', 'blessing', 'Call nearby residents back to their feet.', { color: '#d1ffdf', mend: 100, radius: 6.8 }],
    ],
  },
  {
    id: 'flamme', name: 'Flamme', color: '#ffbe72',
    skill: 'Founder of human magic', note: 'Mage · Frieren’s mentor',
    attacks: [
      ['Mana Threads', 'bolts', 'bolt', 'prism', 'Send warm sparks from alternate hands.'],
      ['Flame Circle', 'fire', 'flame', 'firewheel', 'Ignite the ground beneath converging bolts.'],
      ['Concealed Mana', 'vanish', 'quiet', 'blinkIcon', 'Move under a thin veil of mana before sweeping forward.', { color: '#efe1b2' }],
      ['Field of Flowers', 'rest', 'flower', 'bloom', 'Cover the field with a healing wave of petals.', { color: '#ffbdf1', mend: 100, points: 5 }],
      ['Great Barrier', 'unfold', 'sanctuary', 'cathedral', 'Enclose the ground in a six-sided barrier of golden light.', { color: '#ffdf8f', hold: 2.7 }],
    ],
  },
]
