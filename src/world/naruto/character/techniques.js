// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'sasuke-uchiha', name: 'Sasuke Uchiha', color: '#8ecafb',
    skill: 'Uchiha Ninjutsu', note: 'Team 7 · Uchiha clan',
    attacks: [
      ['Kunai Feint', 'twin', 'kunaiEdge', 'kunai', 'Reverse the blade, cut low and cross the arms on the finishing hit.'],
      ['Fire Style · Fireball', 'tigerSeal', 'emberGlobe', 'fireball', 'Set a seal at the lips and breathe a rising ball of fire.', { color: '#fc602b', hand: 'mouth', reveal: 1, gesture: 'tiger' }],
      ['Phoenix Flower', 'tigerSeal', 'phoenixVolley', 'phoenix', 'Scatter five smaller flames with spinning blades hidden inside.', { color: '#ff9849', hand: 'mouth', wind: 0.71, fly: 0.74, range: 23, radius: 4.45, reveal: 1, gesture: 'tiger' }],
      ['Lion’s Barrage', 'lionCombo', 'dancingLion', 'kick', 'Launch with a high kick, turn in the air and hammer down a heel.', { hand: 'heel', reveal: 1 }],
      ['Chidori', 'chidoriDash', 'blueCurrent', 'chidori', 'Charge lightning below the left knee and drive a piercing palm through the line.', { hand: 'off', reveal: 1 }],
    ],
  },
  {
    id: 'hinata-hyuga', name: 'Hinata Hyuga', color: '#c1abff',
    skill: 'Gentle Fist', note: 'Team 8 · Gentle Fist',
    attacks: [
      ['Chakra Taps', 'palms', 'softPalm', 'fists', 'Slip an open palm inside the guard and press forward with both arms.'],
      ['Eight Trigrams Air Palm', 'palm', 'airPalm', 'gale', 'Thrust a pressure wave straight from the open left palm.', { hand: 'off' }],
      ['Protective Eight Trigrams', 'silkWard', 'silkDome', 'palmWard', 'Weave thin sweeping chakra lines into a circle around your feet.'],
      ['Eight Trigrams Sixty-Four Palms', 'sixtyFour', 'pointChain', 'tenketsu', 'Accelerate through six sets of strikes and briefly seal the target in place.', { hold: 1.25 }],
      ['Gentle Step Twin Lion Fists', 'lionPalms', 'lionFists', 'twinheads', 'Wrap both hands in roaring chakra and rush into a double palm.', { color: '#618cfd' }],
    ],
  },
  {
    id: 'neji-hyuga', name: 'Neji Hyuga', color: '#8be2ff',
    skill: 'Eight Trigrams', note: 'Team Guy · Hyuga clan',
    attacks: [
      ['Gentle Fist', 'palms', 'softPalm', 'fists', 'Lead with two precision taps, then push with both open hands.'],
      ['Eight Trigrams Vacuum Palm', 'palm', 'airPalm', 'wind', 'Drive a narrow wave down the center line from your right palm.'],
      ['Rotation', 'spin', 'heavenSpin', 'whirlwindIcon', 'Spin on one heel to force a ring of chakra outward in every direction.', { wind: 0.68, dash: 0, reach: 0.05, radius: 4.17, cue: 'whoosh' }],
      ['Eight Trigrams Sixty-Four Palms', 'sixtyFour', 'pointChain', 'tenketsu', 'Step inside the seal, strike sixty-four points and root anyone caught within.', { wind: 1.22, hold: 1.65 }],
      ['Eight Trigrams Air Wall Palm', 'wallPalm', 'wallWave', 'palmWard', 'Set both feet and push two palms through a broad front of compressed air.'],
    ],
  },
  {
    id: 'tsunade', name: 'Tsunade', color: '#a2edbf',
    skill: 'Medical Ninjutsu', note: 'Fifth Hokage · Medical ninja',
    attacks: [
      ['Chakra Punch', 'fists', 'knuckleImpact', 'fists', 'Gather chakra at the knuckles and release it at contact.'],
      ['Cherry Blossom Impact', 'smash', 'blossomCrater', 'blossom', 'Leap into a ground punch that fractures the earth under the target.', { color: '#ff87ae', dash: 3.7 }],
      ['Heavenly Foot of Pain', 'fallingHeel', 'axeHeel', 'heel', 'Lift one leg overhead and drive the heel down through stone.', { color: '#ffdb8e', hand: 'heel' }],
      ['Mystical Palm', 'rest', 'medicalPalm', 'tonic', 'Gather green light between the palms and revive fallen residents within reach.', { mend: 120 }],
      ['Strength of a Hundred · Katsuyu', 'summonSeal', 'healingSlug', 'seal', 'Open the forehead seal and summon a healing slug to restore a wide circle.', { color: '#80ebef', mend: 180, awaken: 1 }],
    ],
  },
  {
    id: 'shikamaru-nara', name: 'Shikamaru Nara', color: '#ac90d9',
    skill: 'Shadow Techniques', note: 'Team 10 · Strategist',
    attacks: [
      ['Chakra Blades', 'twin', 'knifeFlurry', 'knife', 'Weave the knuckle blade through a pair of cuts and finish with a cross.', { hand: 'tip' }],
      ['Shadow Possession', 'shadowSeal', 'shadowLine', 'shadowLink', 'Stretch a ribbon along the ground and hold anyone it reaches.', { hold: 2.3, reveal: 1, gesture: 'tiger' }],
      ['Shadow Stitching', 'clasp', 'shadowSpikes', 'spikes', 'Raise a thicket of pointed threads under the target.', { color: '#9f99e2', reveal: 1, gesture: 'tiger' }],
      ['Shadow Imitation Shuriken', 'toss', 'trapBlade', 'shuriken', 'Pin a shadow to the earth with a spinning chakra blade.', { hand: 'off', hold: 2.6, cue: 'wire', impact: 'ringsteel' }],
      ['Shadow Sewing · Black Spider Lily', 'ritual', 'shadowPetals', 'bloom', 'Fan out dark tendrils and bind a wide group in a closing flower.', { color: '#aa83d7', hold: 3.5, reveal: 1, gesture: 'tiger' }],
    ],
  },
  {
    id: 'jiraiya', name: 'Jiraiya', color: '#efb66e',
    skill: 'Toad Sage', note: 'Legendary Sannin · Toad sage',
    attacks: [
      ['Sannin Strikes', 'fists', 'sageBrawl', 'fists', 'Step inside with two heavy punches and a lifting blow.'],
      ['Rasengan', 'spiralThrust', 'spiralPalm', 'rasengan', 'Spin a dense blue sphere in the right hand before thrusting forward.', { color: '#659efa' }],
      ['Needle Jizō', 'bristle', 'needleMantle', 'spikes', 'Brace beneath a spreading white mane and snap the needles outward.', { color: '#c8cee1', reveal: 1, gesture: 'needles' }],
      ['Fire Style · Toad Flame Bomb', 'oilSeal', 'oilBomb', 'fireball', 'Breathe a jet of oil and ignite it in a rolling column of flame.', { color: '#ff7631', hand: 'mouth', reveal: 1, gesture: 'tiger' }],
      ['Sage Art · Food Cart Destroyer', 'skyCast', 'roofToad', 'toad', 'Enter Sage Mode and summon a great toad high above the target.', { color: '#fb8756', awaken: 1, overhead: 1 }],
    ],
  },
  {
    id: 'gaara', name: 'Gaara', color: '#e8b879',
    skill: 'Sand Manipulation', note: 'Fifth Kazekage · Hidden Sand',
    attacks: [
      ['Sand Shuriken', 'bolts', 'sandKnives', 'shuriken', 'Release a cutting spray from the gourd on each sweep of the hand.', { reveal: 1, hand: 'gourd', cue: 'whoosh' }],
      ['Shield of Sand', 'ward', 'sandGuard', 'shield', 'Raise a moving wall of packed sand around your feet.', { hand: 'gourd', reveal: 1 }],
      ['Sand Coffin', 'encase', 'sandWrap', 'sandGourd', 'Curl two streams of sand around the target and bind them together.', { hand: 'gourd', reveal: 1, hold: 2.8, gesture: 'fist' }],
      ['Sand Tsunami', 'rain', 'sandWave', 'tide', 'Drive a cresting wall of loose sand across the ground.', { hand: 'gourd', reveal: 1, cue: 'rumble', impact: 'boom' }],
      ['Giant Sand Burial', 'sandCrush', 'sandBurial', 'earth', 'Lift sand around the target, close the fist and crush the mound inward.', { hand: 'gourd', reveal: 1, gesture: 'fist' }],
    ],
  },
  {
    id: 'rock-lee', name: 'Rock Lee', color: '#82ed9b',
    skill: 'Strong Fist', note: 'Team Guy · Taijutsu',
    attacks: [
      ['Leaf Kicks', 'kicks', 'leafKicks', 'kick', 'Sweep low, turn through a roundhouse and finish with a high kick.'],
      ['Leaf Whirlwind', 'wheel', 'leafSpin', 'whirlwindIcon', 'Spin into a leaping heel strike with a wide sweep.', { hand: 'heel' }],
      ['Leaf Rising Wind', 'risingHeel', 'risingWind', 'risingdust', 'Drive a straight leg upward with a column of air.', { hand: 'heel' }],
      ['Primary Lotus', 'primaryLotus', 'lotusDrop', 'ribbon', 'Unwind the wrist wraps, vault into a forward roll and slam the ground.', { color: '#fff1c8' }],
      ['Fifth Gate · Hidden Lotus', 'hiddenLotus', 'lotusGate', 'gateBloom', 'Open the fifth gate, race through a flurry and end in a diving strike.', { awaken: 1 }],
    ],
  },
  {
    id: 'obito-uchiha', name: 'Obito Uchiha', color: '#b49aef',
    skill: 'Kamui', note: 'Uchiha clan · Space–time ninjutsu',
    attacks: [
      ['Rift Fist', 'fists', 'riftFist', 'fists', 'Strike twice, then drive a pulse of violet energy through the guard.'],
      ['Kamui Step', 'flash', 'blink', 'blinkIcon', 'Slip through a fold in space and reappear with a short strike.', { dash: 5.2 }],
      ['Fire Style · Bomb Blast Dance', 'tigerSeal', 'emberGlobe', 'fireball', 'Seal both hands and breathe a rolling sphere of fire.', { hand: 'mouth', gesture: 'tiger', color: '#ff7132', radius: 4.1 }],
      ['Wood Style · Cutting Sprigs', 'plant', 'woodSprigs', 'spikes', 'Plant a palm and send a line of jagged roots through the ground.', { color: '#d9ad7b', impact: 'boom' }],
      ['Kamui · Folding Space', 'pull', 'kamuiFold', 'voidMouth', 'Twist space around a distant point and trap anyone caught in the fold.', { hold: 2.5, radius: 5.1, cue: 'gather', impact: 'pressure' }],
    ],
  },
  {
    id: 'kimimaro', name: 'Kimimaro', color: '#efe7d6',
    skill: 'Shikotsumyaku', note: 'Sound Five · Kaguya clan',
    attacks: [
      ['Bone Sword', 'sword', 'slice', 'sword', 'Alternate two cuts with a thrust and finish with a downward chop.'],
      ['Digital Shrapnel', 'focus', 'boneShots', 'shardsIcon', 'Fire a succession of tiny bone fragments from the open hand.', { hand: 'off', cue: 'wire', impact: 'punch' }],
      ['Dance of the Camellia', 'corkscrew', 'camellia', 'knife', 'Turn through the guard and cut several times in quick succession.', { hand: 'tip' }],
      ['Dance of the Clematis', 'blade', 'clematis', 'spear', 'Drive the spiral point of the bone sword straight ahead.', { dash: 5.4, hand: 'tip', impact: 'slash' }],
      ['Dance of the Seedling Fern', 'plant', 'boneFern', 'spikes', 'Trap the target in a ring of rising bone spikes.', { radius: 5.6, hold: 1.5, cue: 'rumble', impact: 'boom', hand: 'off' }],
    ],
  },
  {
    id: 'kabuto-yakushi', name: 'Kabuto Yakushi', color: '#79e2c0',
    skill: 'Chakra Scalpel', note: 'Hidden Sound · Medical ninja',
    attacks: [
      ['Scalpel Strikes', 'palms', 'softPalm', 'fists', 'Alternate shallow palm strikes with a precise two-handed push.'],
      ['Chakra Scalpel', 'cut', 'scalpel', 'blades', 'Draw a thin edge of chakra across the space in front of you.', { range: 6, impact: 'slash' }],
      ['Hidden Shadow Snake Hands', 'pull', 'snakeHands', 'whip', 'Reach out with a coiling strike that binds a distant target.', { hold: 1.8, color: '#aa85d2' }],
      ['Mystical Palm · First Aid', 'rest', 'medicalPalm', 'tonic', 'Gather healing chakra to revive fallen residents around you.', { mend: 110, radius: 4.4 }],
      ['Nerve Strike', 'rush', 'nerveStrike', 'fang', 'Close the gap and briefly disable the target with a precise strike.', { hold: 2.65, dash: 5.2, color: '#bc8feb', impact: 'zap' }],
    ],
  },
]
