// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'sung-jinwoo', name: 'Sung Jinwoo', color: '#8b72ff',
    skill: 'Shadow Monarch', note: 'Shadow Monarch · Ahjin Guild',
    attacks: [
      ['Twin Daggers', 'twin', 'knives', 'blades', 'Pull each dagger through the opening, then cross both blades.'],
      ['Stealth', 'vanish', 'stealth', 'shade', 'Disappear briefly, slipping into range for a single cut.'],
      ['Ruler\'s Authority', 'pull', 'authority', 'monarch', 'Grip the target at a distance with an unseen force.', { color: '#916dff', hold: 2.57 }],
      ['Dagger Rush', 'corkscrew', 'multicut', 'knife', 'Spin through a series of quick crossing strikes.', { color: '#b68aff' }],
      ['Arise', 'command', 'arise', 'shadowHost', 'Summon Igris and Beru to attack from opposite flanks.'],
    ],
  },
  {
    id: 'cha-hae-in', name: 'Cha Hae-In', color: '#ffeab0',
    skill: 'Sword of Light', note: 'Vice guild master · Hunters Guild',
    attacks: [
      ['Radiant Edge', 'sword', 'slice', 'sword', 'Slash and thrust with a narrow luminous sword.'],
      ['Blade of Light', 'cut', 'shine', 'ki', 'Cast a fine golden wave from the sword point.', { hand: 'tip' }],
      ['Sword Dance', 'swordDance', 'dance', 'waltz', 'Step lightly into a turning flurry of sword arcs.'],
      ['Light Thrust', 'draw', 'pierce', 'piercer', 'Accelerate along the sword line in a narrow thrust.', { hand: 'tip' }],
      ['Dancer\'s Finale', 'split', 'finale', 'blossom', 'Leap and end the dance in a burst of petals and light.', { color: '#ffe4bd' }],
    ],
  },
  {
    id: 'yoo-jinho', name: 'Yoo Jinho', color: '#f8ce78',
    skill: 'Armored raid support', note: 'Vice chairman · Ahjin Guild',
    attacks: [
      ['Raid Sword', 'sword', 'slice', 'sword', 'Control the space ahead with a shield-side guard.'],
      ['Shield Bash', 'chargeShield', 'bash', 'shield', 'Lead with the armored forearm to stun a group.', { hold: 1.24 }],
      ['Defense Line', 'ward', 'guard', 'wall', 'Plant the shield and block the next advance.', { size: 2.03, hold: 1.86 }],
      ['Raid Supplies', 'rest', 'mend', 'blessing', 'Share supplies with nearby allies and help them stand up.', { color: '#81efc4', mend: 100 }],
      ['Vanguard', 'heavy', 'quake', 'justice', 'Drive the sword downward behind a golden shock front.', { color: '#ffc557' }],
    ],
  },
  {
    id: 'igris', name: 'Igris', color: '#72ddff',
    skill: 'Blood-Red Commander', note: 'Blood-Red Commander · Shadow Knight',
    attacks: [
      ['Knight\'s Oath', 'sword', 'slice', 'sword', 'Deliver four heavy cuts with the greatsword.', { size: 1.61 }],
      ['Crimson Crest', 'blade', 'crest', 'thorn', 'Follow the red plume into a rising sword arc.', { color: '#f65679', hand: 'tip' }],
      ['Shadow Cleave', 'cut', 'gloom', 'eclipse', 'Release an indigo crescent from the blade.', { hand: 'tip', color: '#946cff' }],
      ['Knight\'s Challenge', 'ward', 'guard', 'shield', 'Intercept the attack behind the raised greatsword.', { hold: 2.31, size: 2.48 }],
      ['Commander\'s Descent', 'split', 'descent', 'meteor', 'Bring the blade down in a cascade of blue energy.', { color: '#72eaff' }],
    ],
  },
  {
    id: 'beru', name: 'Beru', color: '#cb85ff',
    skill: 'Ant King', note: 'Ant King · Jeju Island',
    attacks: [
      ['Royal Claws', 'claws', 'rake', 'fangslice', 'Score three quick lines with each hooked claw.', { cue: 'whoosh' }],
      ['Poison Stinger', 'rush', 'poison', 'fang', 'Dash in with a paralyzing sting.', { color: '#87e754', hold: 2.21 }],
      ['Healing Magic', 'rest', 'mend', 'blessing', 'Channel a restorative glow around nearby allies.', { color: '#8ff9de', mend: 100 }],
      ['Wing Assault', 'pounce', 'wingRush', 'wingIcon', 'Leap on four wings and drive the claws down.', { cue: 'wings', impact: 'slash' }],
      ['King\'s Roar', 'howl', 'roar', 'roar', 'Project a wide violet pressure wave and stun its targets.', { wind: 0.79, radius: 5.6, hold: 2.7 }],
    ],
  },
  {
    id: 'go-gunhee', name: 'Go Gunhee', color: '#fff0bc',
    skill: 'Ruler\'s vessel', note: 'Chairman · Korean Hunters Association',
    attacks: [
      ['Chairman\'s Fist', 'fists', 'strike', 'fists', 'Break a close guard with a direct three-punch sequence.'],
      ['Heavy Palm', 'rush', 'rush', 'uppersmash', 'Close in with a weighted palm thrust.'],
      ['Ruler\'s Pressure', 'clasp', 'authority', 'monarch', 'Arrest movement within a golden point of pressure.', { hold: 2.4 }],
      ['Brilliant Light', 'unfold', 'lightBody', 'noon', 'Unleash a wave of gold outward from the body.'],
      ['Last Stand', 'smash', 'finalFist', 'justice', 'Swing down with a concentrated fist and split the ground.', { dash: 3.63 }],
    ],
  },
  {
    id: 'choi-jong-in', name: 'Choi Jong-In', color: '#ff743c',
    skill: 'Hunters Guild fire magic', note: 'Guild master · Hunters Guild',
    attacks: [
      ['Ember Shot', 'bolts', 'cinders', 'fireball', 'Launch a growing cluster of bright embers.', { cue: 'blaze', impact: 'boom' }],
      ['Flame Spear', 'fire', 'fireLance', 'spear', 'Send a long narrow spear of compressed fire through the air.'],
      ['Fire Wall', 'ward', 'fireWall', 'wall', 'Set a broad line of flame across the approach.', { cue: 'blaze', impact: 'boom', hold: 2.16 }],
      ['Fire Tornado', 'raise', 'tornado', 'typhoon', 'Raise a rotating fire column beneath the target.', { impact: 'blaze' }],
      ['Guildmaster\'s Inferno', 'firestorm', 'furnace', 'volcanic', 'Encircle the area in a firestorm, then collapse it inward.', { count: 8 }],
    ],
  },
  {
    id: 'thomas-andre', name: 'Thomas Andre', color: '#ffbc49',
    skill: 'Reinforced armor', note: 'National level hunter · Scavenger Guild',
    attacks: [
      ['Scavenger Brawl', 'fists', 'strike', 'glassfist', 'Start a powerful combination and finish with an uppercut.', { size: 1.29 }],
      ['Capture', 'pull', 'authority', 'haul', 'Pull a band of golden force tight around the target.', { hold: 2.64 }],
      ['Reinforcement', 'unfold', 'reinforce', 'stoneskin', 'Form heavy armor and expand a shockwave around you.'],
      ['Demolition', 'heavy', 'piledriver', 'boulder', 'Hammer the earth with two reinforced arms.'],
      ['National Rank Smash', 'split', 'finalFist', 'volcanic', 'Jump and punch a wide ring of broken stone into the air.', { wind: 0.98, radius: 6.12 }],
    ],
  },
]
