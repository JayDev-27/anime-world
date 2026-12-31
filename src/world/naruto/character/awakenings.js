// The first two forms keep their old order for saved Leaf bookmarks.
// Each move has its own authored pose, energy path, glyph and targeting rule.
export const shinobiForms = [
  {
    id: 'sage', hero: 'naruto', name: 'Sage Mode', color: '#ff9846', edge: '#81ecff', legacy: 1,
    note: 'Nature energy extends the reach of open-hand strikes.',
    moves: [
      ['Frog Kata', 'palms', 'pulse', 'toad', { reach: 1.85, radius: 2.6 }],
      ['Sage Sweep', 'wheel', 'twister', 'whirlwindIcon'],
      ['Twin Rasengan', 'spiralThrust', 'twins', 'rasengan'],
      ['Frog Kumite', 'lionCombo', 'quake', 'kick'],
      ['Sage Art • Rasen Shuriken', 'fanPitch', 'disc', 'windwheel'],
    ],
  },
  {
    id: 'kurama', hero: 'naruto', name: 'Kurama Chakra Mode', color: '#ffae2b', edge: '#fff899', legacy: 2,
    note: 'Reach beyond your fists with chakra arms and a nine-tailed mantle.',
    moves: [
      ['Chakra Arms', 'fists', 'reach', 'foxSign', { reach: 2.25 }],
      ['Planetary Rasengan', 'spiralThrust', 'spiral', 'rasengan'],
      ['Chakra Arm Sweep', 'cyclone', 'fans', 'whip'],
      ['Rasen Rampage', 'airStep', 'twins', 'windwheel'],
      ['Tailed Beast Bomb', 'wideBeam', 'bomb', 'spirit', { hand: 'palms' }],
    ],
  },
  {
    id: 'six-paths', hero: 'naruto', name: 'Six Paths Sage Mode', color: '#ffd957', edge: '#151735', legacy: 2,
    note: 'Orbiting spheres spread out to strike several lanes at once.',
    moves: [
      ['Six Paths Palm', 'palms', 'pulse', 'palmWard'],
      ['Truth-Seeking Spheres', 'fingerShot', 'orbs', 'disc'],
      ['Lava Style Rasen Shuriken', 'fanPitch', 'lava', 'windwheel', { color: '#ff6947' }],
      ['Sage Art • Magnet Seal', 'encase', 'prison', 'seal', { hold: 2.9 }],
      ['Six Paths • Ultra-Big Ball', 'skyCast', 'sunfall', 'sunLens', { overhead: true }],
    ],
  },
  {
    id: 'baryon', hero: 'naruto', name: 'Baryon Mode', color: '#ff3b22', edge: '#ffdf60', legacy: 1, seconds: 18,
    note: 'A short, intense fusion. Contact blows hit harder and close the gap faster.',
    moves: [
      ['Fusion Barrage', 'fists', 'pummel', 'fists', { dash: 1.08, damage: 1.85 }],
      ['Ember Step', 'flash', 'blink', 'blinkIcon'],
      ['Scarlet Tail Lock', 'riposte', 'tether', 'shadowLink', { hold: 2.7 }],
      ['Baryon Breaker', 'highKick', 'phoenix', 'heel'],
      ['Last Heartbeat', 'hiddenLotus', 'nova', 'foxSign', { damage: 2.35 }],
    ],
  },
  {
    id: 'curse-mark', hero: 'sasuke-uchiha', name: 'Curse Mark', color: '#a487ef', edge: '#69e7ff',
    note: 'The seal unfurls into wings for aerial kicks and a piercing dark thrust.',
    moves: [
      ['Cursed Talons', 'claws', 'rake', 'fang'],
      ['Wing Beat', 'wheel', 'fans', 'wingIcon'],
      ['Fire Style • Dragon Flame', 'tigerSeal', 'inferno', 'fireball', { color: '#ff793f' }],
      ['Black Current', 'flash', 'surge', 'raikiri'],
      ['Onyx Chidori', 'chidoriDash', 'lance', 'chidori', { hand: 'off', dash: 7.4, reach: 1.55 }],
    ],
  },
  {
    id: 'perfect-susanoo', hero: 'sasuke-uchiha', name: 'Perfect Susanoo', color: '#ae75ff', edge: '#5018b5', giant: true,
    note: 'Violet armor echoes every swing with a much wider spectral cut.',
    moves: [
      ['Susanoo • Long Blade', 'sword', 'blade', 'sword', { reach: 2.5 }],
      ['Winged Descent', 'cleaverDrop', 'quake', 'wingIcon'],
      ['Amaterasu', 'stare', 'blackfire', 'blackfire'],
      ['Inferno Style • Arrow', 'longbow', 'arrow', 'bowShot'],
      ['Sky Cleaver', 'moonCut', 'greatCut', 'guardian'],
    ],
  },
  {
    id: 'indra', hero: 'sasuke-uchiha', name: 'Indra’s Susanoo', color: '#9060f4', edge: '#82f5ff', giant: true,
    note: 'An electric core turns the armored silhouette into a long-range archer.',
    moves: [
      ['Thunder Edge', 'sword', 'surge', 'raikiri'],
      ['Plasma Step', 'flash', 'blink', 'blinkIcon'],
      ['Kirin', 'command', 'storm', 'dragon'],
      ['Lightning Volley', 'archRain', 'rain', 'rainArrows'],
      ['Indra’s Arrow', 'longbow', 'indra', 'bowShot', { wind: 1.05, fly: 0.35, radius: 7.5, impact: 'thunder' }],
    ],
  },
  {
    id: 'obito-ten-tails', hero: 'obito-uchiha', name: 'Ten-Tails Mode', color: '#d9f8ee', edge: '#322452',
    note: 'Split an orbit of black spheres into restraints, then turn the orbit into a sword.',
    moves: [
      ['Six Paths Staff', 'staff', 'blade', 'spear'],
      ['Truth-Seeking Barrage', 'fingerShot', 'orbs', 'disc'],
      ['Six Red Yang Formation', 'ritual', 'cage', 'seal', { hold: 3.4, color: '#ff5350' }],
      ['Tailed Beast Sphere', 'temple', 'bomb', 'eclipse'],
      ['Sword of Nunoboko', 'moonCut', 'helix', 'sword'],
    ],
  },
  {
    id: 'dual-mangekyo', hero: 'kakashi', name: 'Dual Mangekyō Sharingan', color: '#68d8ff', edge: '#5538bc', legacy: 1,
    note: 'A pair of space-time apertures shortens the approach to a target.',
    moves: [
      ['Lightning Feint', 'fists', 'surge', 'fists'],
      ['Kamui Step', 'flash', 'warp', 'blinkIcon'],
      ['Kamui Shuriken', 'fanPitch', 'wheels', 'shuriken'],
      ['Space-Time Distortion', 'stare', 'vortex', 'kamui', { hold: 2.85 }],
      ['Kamui Lightning Blade', 'chidoriDash', 'warpBlade', 'raikiri', { reach: 1.6, dash: 8.1 }],
    ],
  },
  {
    id: 'azure-susanoo', hero: 'kakashi', name: 'Perfect Susanoo', color: '#54a9ff', edge: '#d5f8ff', legacy: 1, giant: true,
    note: 'Blue wings fan out to shield the approach of a giant warp shuriken.',
    moves: [
      ['Sky Guardian', 'palms', 'reach', 'palmWard'],
      ['Azure Lift', 'airStep', 'fans', 'wingIcon'],
      ['Raikiri Descent', 'fallingHeel', 'storm', 'raikiri'],
      ['Kamui Rift', 'moonCut', 'warpBlade', 'rift'],
      ['Great Kamui Shuriken', 'crossedSign', 'shuriken', 'kamui'],
    ],
  },
  {
    id: 'shukaku', hero: 'gaara', name: 'Shukaku Transformation', color: '#f3bd67', edge: '#63376e', giant: true,
    note: 'A broad sand tail sweeps the field while a desert shell holds the line.',
    moves: [
      ['Sand Claw', 'claws', 'rake', 'fang'],
      ['Wind Bullet', 'howl', 'spiral', 'gale'],
      ['Sand Burial', 'sandCrush', 'dunes', 'sandGourd'],
      ['Desert Prison', 'encase', 'prison', 'seal', { hold: 4.2 }],
      ['Shukaku • Air Drill', 'wideBeam', 'sandstorm', 'whirlwindIcon'],
    ],
  },
  {
    id: 'toad-sage', hero: 'jiraiya', name: 'Sage Mode', color: '#fb7742', edge: '#cbef89',
    note: 'Two shoulder companions combine oil, flame and a binding chorus.',
    moves: [
      ['Toad Sage Kata', 'palms', 'pulse', 'toad'],
      ['Needle Senbon', 'fanPitch', 'needles', 'spikes'],
      ['Giant Rasengan', 'spiralThrust', 'spiral', 'rasengan'],
      ['Frog Song', 'recital', 'chorus', 'musicRest', { hold: 3.5 }],
      ['Sage Art • Goemon', 'oilSeal', 'furnace', 'fireball'],
    ],
  },
  {
    id: 'white-snake', hero: 'kabuto-yakushi', name: 'Sage Mode', color: '#aeffc5', edge: '#91479b',
    note: 'A coiling serpent and resonant light keep opponents within reach.',
    moves: [
      ['Serpent Palm', 'palms', 'reach', 'fang'],
      ['Snake Bind', 'shadowSeal', 'tether', 'shadowLink', { hold: 2.85 }],
      ['Inorganic Reanimation', 'raise', 'spines', 'thorn'],
      ['Chakra Scalpel', 'blade', 'rake', 'knife'],
      ['Sage Art • White Rage', 'command', 'whiteRage', 'dragon'],
    ],
  },
  {
    id: 'bracken', hero: 'kimimaro', name: 'Curse Mark', color: '#ead5b4', edge: '#a94647',
    note: 'A bone carapace extends into a drill, then spikes erupt around the target.',
    moves: [
      ['Dance of the Willow', 'sword', 'rake', 'sword'],
      ['Finger Bullets', 'fanPitch', 'needles', 'volleyFire'],
      ['Dance of the Larch', 'unfold', 'spines', 'spikes'],
      ['Clematis • Flower', 'corkscrew', 'drill', 'spear'],
      ['Dance of the Bracken', 'summonSeal', 'forest', 'thorn'],
    ],
  },
]
