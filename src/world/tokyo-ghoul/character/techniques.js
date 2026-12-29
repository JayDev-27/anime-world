// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'ken-kaneki', name: 'Ken Kaneki', color: '#fa3452',
    skill: 'Four-tail rinkaku', note: 'One-eyed ghoul · 20th Ward',
    attacks: [
      ['Kagune Rake', 'claws', 'rake', 'wildclaw', 'Alternate hooked cuts from the lower and upper tendrils.'],
      ['Rinkaku Thrust', 'pull', 'thrust', 'spikes', 'Send a pair of tendrils down the opening ahead.', { hand: 'hand' }],
      ['Fourfold Bind', 'clasp', 'bindFour', 'net', 'Wrap the target with four coils while the roots stay attached.', { color: '#e32e65', hold: 2.15 }],
      ['Ravenous Rush', 'rush', 'fangs', 'fang', 'Rush in behind a pair of crossing scythes.'],
      ['Centipede', 'cyclone', 'centipede', 'centipede', 'Sweep all four tendrils around the body in a wide spiral.', { color: '#f51c35', radius: 5.67 }],
    ],
  },
  {
    id: 'touka-kirishima', name: 'Touka Kirishima', color: '#fc4f73',
    skill: 'Ukaku', note: 'Barista · Anteiku',
    attacks: [
      ['Rabbit Kick', 'kicks', 'kick', 'moonheel', 'Open with a low kick and finish at head height.'],
      ['Crystal Volley', 'flick', 'feathers', 'shardsIcon', 'Fan a short volley from a single red wing.'],
      ['Wingbeat', 'wheel', 'wingbeat', 'moth', 'Clear the gap on a rising, wing-assisted kick.'],
      ['Scarlet Rain', 'rain', 'rain', 'broadside', 'Spread the wing and drive a shower of shards down.', { color: '#ff7f9d' }],
      ['Ukaku Barrage', 'drive', 'blossom', 'phoenix', 'Unfurl the wing fully and fire in rapid succession.', { color: '#fa2852', count: 14, radius: 4.6, fly: 0.57 }],
    ],
  },
  {
    id: 'hideyoshi-nagachika', name: 'Hideyoshi Nagachika', color: '#ffd166',
    skill: 'Reconnaissance', note: 'Student · Kamii University',
    attacks: [
      ['Scramble', 'fists', 'strike', 'fists', 'Sidestep into a short sequence of punches.'],
      ['Quick Escape', 'rush', 'getaway', 'sail', 'Burst forward and leave a dust trail behind.'],
      ['Pocket Flash', 'toss', 'flare', 'lantern', 'Throw a bright distraction to interrupt movement.', { hold: 1.4, color: '#fff3ca' }],
      ['Radio Decoy', 'script', 'radio', 'echo', 'Use a radio signal to draw attention to one spot.', { hold: 2.2 }],
      ['Evacuation Signal', 'spread', 'rescue', 'blessing', 'Signal for help and get nearby residents back on their feet.', { mend: 100, color: '#83ebc6' }],
    ],
  },
  {
    id: 'shuu-tsukiyama', name: 'Shuu Tsukiyama', color: '#b67dfa',
    skill: 'Koukaku', note: 'Gourmet · 20th Ward',
    attacks: [
      ['Gourmet’s Edge', 'sword', 'slice', 'narrowfang', 'Cut with the curved armor of the right arm.'],
      ['Spiral Thrust', 'blade', 'drill', 'spear', 'Spiral into the opening behind the armored point.'],
      ['Koukaku Parry', 'riposte', 'counter', 'shield', 'Catch a strike on the shell and counter.', { hold: 1.16 }],
      ['Crescent Waltz', 'spin', 'twirl', 'waltz', 'Carry the blade through a broad circular sweep.', { color: '#ee6699' }],
      ['Rose Finale', 'draw', 'rose', 'blossom', 'Drive through the line in a whirl of rose petals.', { color: '#e54f85' }],
    ],
  },
  {
    id: 'koutarou-amon', name: 'Koutarou Amon', color: '#9eccfc',
    skill: 'Quinque wielder', note: 'Investigator · CCG',
    attacks: [
      ['Dōjima', 'axe', 'slice', 'boulder', 'Stagger the opponent with the weighted quinque.', { high: 1.14, size: 1.34, impact: 'ringsteel' }],
      ['Investigator’s Advance', 'rush', 'rush', 'shield', 'Move in behind the baton.'],
      ['Dōjima Swing', 'bat', 'bat', 'cleavers', 'Deliver a heavy side-on blow.', { impact: 'ringsteel' }],
      ['Quinque Guard', 'ward', 'counter', 'wall', 'Plant your stance and intercept movement at arm’s length.', { hold: 1.7 }],
      ['Dōjima Break', 'split', 'cleave', 'earth', 'Leap into a powerful overhead impact.', { color: '#f4bf75', impact: 'ringsteel' }],
    ],
  },
  {
    id: 'juuzou-suzuya', name: 'Juuzou Suzuya', color: '#ff7b87',
    skill: 'Scorpion knives and Jason', note: 'Investigator · CCG',
    attacks: [
      ['Scorpion 1/56', 'twin', 'knife', 'blades', 'Reverse the two short blades between cuts.'],
      ['Knife Fan', 'toss', 'knives', 'broadside', 'Spread five turning knives over an arc.'],
      ['Acrobatic Turn', 'wheel', 'turn', 'waltz', 'Spin over the lead leg and sweep a knife across.'],
      ['13’s Jason', 'spin', 'reaper', 'cleavers', 'Unfold a red scythe and carry it around the body.', { color: '#ca2652' }],
      ['Reaper’s Dance', 'cyclone', 'dance', 'windwheel', 'Spin the long scythe through a second, wider arc.', { color: '#fa445b' }],
    ],
  },
  {
    id: 'hinami-fueguchi', name: 'Hinami Fueguchi', color: '#e58183',
    skill: 'Chimera kagune', note: 'Reader · Anteiku',
    attacks: [
      ['Twin Tendrils', 'palms', 'rake', 'ribbon', 'Turn two low tendrils into short swipes.'],
      ['Rinkaku Reach', 'pull', 'thrust', 'whip', 'Send a paired strike forward.'],
      ['Koukaku Shield', 'ward', 'shell', 'shield', 'Unfurl two hard wing panels to hold the space ahead.', { hold: 1.8, color: '#6784c5' }],
      ['Keen Senses', 'stare', 'radio', 'lens', 'Focus on a distant presence and arrest its movement.', { color: '#ffce98', hold: 2.1 }],
      ['Chimera', 'spread', 'chimera', 'moth', 'Shield the flanks and send a second pair of tendrils ahead.', { color: '#ed7992' }],
    ],
  },
  {
    id: 'rize-kamishiro', name: 'Rize Kamishiro', color: '#e32953',
    skill: 'Rinkaku', note: 'Binge Eater · 20th Ward',
    attacks: [
      ['Crimson Rake', 'claws', 'rake', 'wildclaw', 'Alternate three low cuts from the waist.'],
      ['Twin Lance', 'pull', 'thrust', 'spear', 'Project a pair of pointed crimson lashes.'],
      ['Predator’s Step', 'vanish', 'hunt', 'blinkIcon', 'Cross the distance in shadow and attack at close range.'],
      ['Rinkaku Coil', 'clasp', 'bindFour', 'net', 'Twist four tails around a target from a distance.', { hold: 2.25 }],
      ['Binge Eater', 'cyclone', 'feast', 'fang', 'Attack high and low across a circle of dark red trails.', { color: '#ce1649' }],
    ],
  },
]
