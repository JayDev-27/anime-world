// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'rimuru-tempest', name: 'Rimuru Tempest', color: '#74dcff',
    skill: 'Predator and elemental skills', note: 'Ruler · Jura Tempest Federation',
    attacks: [
      ['Water Blade', 'palms', 'slice', 'strikingtide', 'Shape pressurized water along three short palm cuts.'],
      ['Black Flame', 'fire', 'flame', 'blackfire', 'Hurl dark fire into the space ahead.', { color: '#864eec', dark: 1 }],
      ['Black Lightning', 'bolt', 'storm', 'chidori', 'Strike the target with a fork of purple lightning.', { color: '#9d80fc' }],
      ['Beelzebuth', 'clasp', 'consume', 'voidMouth', 'Pull the surrounding magic inward and bind those in the vortex.', { color: '#6538bb', hold: 2.6 }],
      ['Megiddo', 'rain', 'sunlight', 'sunLens', 'Suspend water lenses and focus sunlight down in a staggered array.', { color: '#9feeff' }],
    ],
  },
  {
    id: 'veldora-tempest', name: 'Veldora Tempest', color: '#f8ce5f',
    skill: 'Storm Dragon', note: 'Storm Dragon · Human form',
    attacks: [
      ['Veldora Killing Arts', 'kicks', 'kick', 'fists', 'Chain two spinning kicks into a high finisher.'],
      ['Storm Blast', 'drive', 'shock', 'gale', 'Drive a compressed wave of wind out of the fist.', { count: 6 }],
      ['Black Lightning', 'bolt', 'storm', 'chidori', 'Pull branching thunder down on a marked spot.', { color: '#ad6fff', count: 6 }],
      ['Storm Dragon’s Roar', 'howl', 'roar', 'dragon', 'Release a charged beam from a wide stance.', { color: '#ffd57a' }],
      ['Storm of Destruction', 'invoke', 'tempest', 'typhoon', 'Wrap a pillar of storm magic in a black lightning spiral.', { color: '#b385ff' }],
    ],
  },
  {
    id: 'shion', name: 'Shion', color: '#d7a5ff',
    skill: 'Hercules’ Edge', note: 'First secretary · Tempest',
    attacks: [
      ['Ogre Sword', 'sword', 'slice', 'sword', 'Swing the heavy blade in a sweeping combination.', { size: 1.37 }],
      ['Ogre Rush', 'blade', 'dash', 'beast', 'Take the blade across the field in a fast pass.'],
      ['Battlewill', 'heavy', 'cleave', 'cleavers', 'Bring down a two-handed cut with a heavy shock.', { color: '#ebb6ff' }],
      ['Chaotic Fate', 'cut', 'chaos', 'wave', 'Split the air with a violet slash that follows a second path.', { color: '#c97efa' }],
      ['Certain Outcome', 'split', 'verdict', 'justice', 'Plant the blade in a charged crater of purple lightning.', { color: '#ff7de7' }],
    ],
  },
  {
    id: 'benimaru', name: 'Benimaru', color: '#ff6440',
    skill: 'Flame general', note: 'Commander · Tempest',
    attacks: [
      ['Kijin Swordplay', 'sword', 'emberBlade', 'katana', 'Trail a burning edge across each cut.'],
      ['Haze', 'vanish', 'smoulder', 'blinkIcon', 'Slip between two plumes of smoke and reappear with a slash.'],
      ['Black Flame', 'cut', 'blackArc', 'blackfire', 'Send a crescent of dark fire ahead.', { color: '#ca4366' }],
      ['Flame Wall', 'ward', 'firewall', 'shield', 'Raise a curving fence of black flame around your approach.', { color: '#ff942f', hold: 1.7 }],
      ['Hell Flare', 'firestorm', 'hellFlare', 'fireball', 'Confine the flame to a dark sphere before it bursts.', { color: '#ff583b' }],
    ],
  },
  {
    id: 'shuna', name: 'Shuna', color: '#ffb5d5',
    skill: 'Spiritual magic', note: 'Shrine princess · Tempest',
    attacks: [
      ['Spirit Motions', 'bolts', 'bolt', 'blossom', 'Cast three small waves of light from open palms.'],
      ['Holy Bell', 'script', 'chime', 'bell', 'Ring a circle of pale light to stop movement.', { color: '#ffe4ac', hold: 1.75 }],
      ['Disintegration Barrier', 'ward', 'ward', 'guardian', 'Set an eight-point ward around your feet.', { color: '#fff3af', points: 8, hold: 1.95 }],
      ['Holy Field', 'rest', 'flower', 'blessing', 'Heal residents within a pale pink field.', { color: '#ffcae6', points: 6, mend: 100 }],
      ['Overdrive', 'ritual', 'overdrive', 'cathedral', 'Stack two magic circles and turn their energy into a pillar.', { color: '#ffebe9' }],
    ],
  },
  {
    id: 'milim-nava', name: 'Milim Nava', color: '#ff80ba',
    skill: 'Dragonoid', note: 'Demon lord · Dragon armor',
    attacks: [
      ['Dragon Knuckles', 'fists', 'fists', 'fists', 'Channel pink light into alternating strikes.'],
      ['Dragon Knuckle', 'rush', 'clawDrive', 'beast', 'Carry a gauntlet punch into a cloud of pink sparks.'],
      ['Drago Buster', 'palm', 'starShot', 'meteor', 'Launch a ball of compressed stellar energy.', { color: '#ff6ece' }],
      ['Battle Mode', 'unfold', 'awaken', 'dragon', 'Release energy from both armored wings in a shock pulse.', { color: '#f059b7' }],
      ['Drago Nova', 'beam', 'nova', 'eclipse', 'Gather brilliant magenta light and project it as a sweeping beam.', { color: '#f663dd', size: 0.56, radius: 6.3 }],
    ],
  },
  {
    id: 'ranga', name: 'Ranga', color: '#ac96ff',
    skill: 'Tempest star wolf', note: 'Tempest star wolf',
    attacks: [
      ['Fang and Claw', 'paws', 'paw', 'fang', 'Lunge low and reach ahead with the leading paw.', { reach: 1.72 }],
      ['Shadow Motion', 'vanish', 'shadowPaw', 'shade', 'Dive into shadow and spring out of a dark circle.', { color: '#7760c8', reach: 1.62 }],
      ['Black Lightning', 'bolt', 'hornStrike', 'chidori', 'Draw violet electricity around the horn and arc it ahead.', { hand: 'tip', color: '#aa6eff' }],
      ['Death Storm', 'cyclone', 'windFang', 'typhoon', 'Rush into a low cyclone with bared fangs.', { color: '#a3caff', reach: 1.56 }],
      ['Black Lightning Storm', 'howl', 'tempest', 'storm', 'Howl to call down spiraling dark lightning.', { color: '#af71ff' }],
    ],
  },
  {
    id: 'diablo', name: 'Diablo', color: '#be537f',
    skill: 'Primordial Black', note: 'Second secretary · Primordial Black',
    attacks: [
      ['Demon Claws', 'claws', 'claws', 'wildclaw', 'Rake the air in three red-edged sweeps.'],
      ['Black Flame', 'flick', 'cinder', 'blackfire', 'Cast a tight ball of black and crimson fire.', { color: '#8847b5' }],
      ['Temptation', 'stare', 'temptation', 'lens', 'Fix a gaze on a distant target and hold it inside a seal.', { color: '#fc507c', hold: 2.3 }],
      ['World of Temptation', 'ritual', 'dream', 'eclipse', 'Unfold an enveloping illusion over a wide circle.', { color: '#8638c6', hold: 2.9 }],
      ['End of the World', 'invoke', 'collapse', 'voidMouth', 'Collapse a dark hollow sphere into a red shock wave.', { color: '#e53368' }],
    ],
  },
]

// Keep the learned skill set in both bodies. The slime projects its blades
// directly from the water at the front of the dome.
const ruler = techniques.find(t => t.id === 'rimuru-tempest')
techniques.push({
  ...ruler, id: 'rimuru-slime', name: 'Rimuru Tempest',
  note: 'Slime form · Jura Tempest Federation',
  attacks: ruler.attacks.map((attack, i) => i ? attack : [
    'Water Blade', attack[1], attack[2], attack[3],
    'Compress water and let it fly in three quick cuts from the surface.',
  ]),
})
