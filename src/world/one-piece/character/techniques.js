// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'monkey-d-luffy', name: 'Monkey D. Luffy', color: '#ff7049',
    skill: 'Gum-Gum Fruit', note: 'Captain · Straw Hat Pirates',
    attacks: [
      ['Gum-Gum Pistol', 'fists', 'gumPistol', 'fists', 'Stretch a fist straight ahead. Alternate hands and finish with a rising punch.', { range: 9, dash: 0, fly: 0.125 }],
      ['Gum-Gum Gatling', 'drive', 'gumGatling', 'volleyFire', 'Send eight alternating punches into a tight cluster.', { wind: 0.32, fly: 0.74, radius: 2.22, impact: 'punch' }],
      ['Gum-Gum Jet Bazooka', 'palm', 'jetBazooka', 'palmWard', 'Brace low, then thrust both palms forward in Gear Second.', { wind: 0.53, fly: 0.19, radius: 3.67, color: '#ebbfd6', cue: 'whoosh', impact: 'pressure' }],
      ['Gum-Gum Red Hawk', 'fire', 'redHawk', 'flame', 'Ignite a hardened fist and drive it through the target.', { wind: 0.68, fly: 0.29, range: 17, radius: 4.11 }],
      ['Gum-Gum Elephant Gun', 'transform', 'elephantGun', 'glassfist', 'Inflate one arm in Gear Third and slam down a giant Haki-coated fist.', { wind: 0.84, fly: 0.41, range: 16, radius: 5.71, color: '#df4652', impact: 'thunder' }],
    ],
  },
  {
    id: 'roronoa-zoro', name: 'Roronoa Zoro', color: '#7ce9bd',
    skill: 'Three Sword Style', note: 'Swordsman · Straw Hat Pirates',
    attacks: [
      ['Crossing Cuts', 'twin', 'steelFans', 'blades', 'Cut with the two drawn swords and cross both edges on the last hit.'],
      ['Purgatory Onigiri', 'cross', 'onigiri', 'tripleSword', 'Drive through the target as three edges meet.', { dash: 5.06, cue: 'ringsteel' }],
      ['1080 Pound Phoenix', 'moonCut', 'poundPhoenix', 'phoenix', 'Wind three cutting arcs together into one long-range strike.'],
      ['Black Rope Dragon Twister', 'cyclone', 'ropeDragon', 'typhoon', 'Pull three dark coils upward around the blades.', { color: '#7a77d1' }],
      ['Three Thousand Worlds', 'swordDance', 'worlds', 'ringblades', 'Wind both swords, rush in and close the third edge across the center.', { radius: 6.12 }],
    ],
  },
  {
    id: 'nami', name: 'Nami', color: '#ffbf51',
    skill: 'Clima-Tact', note: 'Navigator · Straw Hat Pirates',
    attacks: [
      ['Weather Ball', 'staffShots', 'weather', 'weatherCloud', 'Tap out hot, cold and electric weather balls in sequence.', { hand: 'tip' }],
      ['Gust Sword', 'focus', 'gust', 'wind', 'Drive a twisting gust from the staff.', { hand: 'tip', cue: 'whoosh', impact: 'pressure', color: '#9ce9fb' }],
      ['Mirage Tempo', 'veil', 'mirage', 'mistlayers', 'Confuse nearby enemies in refracted bands of cool air.', { hand: 'tip', hold: 2.72, color: '#bcecff' }],
      ['Thunderbolt Tempo', 'raise', 'thunderTempo', 'storm', 'Gather clouds and discharge a bolt from above.', { hand: 'tip' }],
      ['Zeus Breeze Tempo', 'skyCast', 'thunderHead', 'thunderclap', 'Build a charged stormhead and bring down a fork of lightning.', { hand: 'tip', overhead: 1 }],
    ],
  },
  {
    id: 'usopp', name: 'Usopp', color: '#a7c854',
    skill: 'Black Kabuto', note: 'Sniper · Straw Hat Pirates',
    attacks: [
      ['Lead Star', 'slingShots', 'leadStar', 'sling', 'Draw the band and shoot lead pellets from the fork.', { hand: 'tip', reveal: 1 }],
      ['Firebird Star', 'slingDraw', 'firebird', 'phoenix', 'Launch a blazing shot with two spreading wings.', { hand: 'tip', reveal: 1, color: '#ff723d', impact: 'blaze' }],
      ['Green Star · Humandrake', 'slingDraw', 'rootTrap', 'roots', 'Plant a trap whose roots stop nearby enemies.', { hand: 'tip', reveal: 1, hold: 3.54 }],
      ['Green Star · Skull Bombgrass', 'slingArc', 'bombgrass', 'skullSeed', 'Fire a seed that bursts in a tall skull-shaped cloud.', { hand: 'tip', reveal: 1, color: '#ffab42', impact: 'boom' }],
      ['Green Star · Impact Wolf', 'slingDraw', 'impactWolf', 'hound', 'Launch a seed that opens into a snapping shock wave.', { hand: 'tip', reveal: 1, radius: 5.56, impact: 'pressure' }],
    ],
  },
  {
    id: 'sanji', name: 'Sanji', color: '#ffa054',
    skill: 'Black Leg Style', note: 'Cook · Straw Hat Pirates',
    attacks: [
      ['Black Leg', 'kicks', 'blackLeg', 'kick', 'Chain low kicks into a rising heel strike.'],
      ['Sky Walk', 'airStep', 'skyStep', 'wingIcon', 'Step twice on compressed air before a lunging kick.'],
      ['Diable Jambe', 'wheel', 'diable', 'firewheel', 'Heat the leg with a spin and land a fiery heel.', { cue: 'blaze', impact: 'boom' }],
      ['Concassé', 'hammerHeel', 'concasse', 'moonheel', 'Flip forwards and drive one heel down.', { roll: 1 }],
      ['Ifrit Jambe · Boeuf Burst', 'blueKick', 'ifrit', 'flame', 'Sweep blue flame up the leg and finish with an explosive kick.', { color: '#6adfff' }],
    ],
  },
  {
    id: 'tony-tony-chopper', name: 'Tony Tony Chopper', color: '#ff997a',
    skill: 'Rumble Ball', note: 'Doctor · Straw Hat Pirates',
    attacks: [
      ['Hoof Strikes', 'paws', 'doctor', 'hoof', 'Kick, swipe and charge with small, quick steps.', { reach: 0.88 }],
      ['Guard Point', 'ward', 'guardPoint', 'shield', 'Puff up a ball of fur and stagger anyone in reach.', { hold: 1.94, impact: 'poof' }],
      ['Horn Point', 'chargeShield', 'hornPoint', 'antlers', 'Rush forward behind a pair of enlarged antlers.', { dash: 5.65 }],
      ['Emergency Treatment', 'rest', 'treat', 'tonic', 'Open a first-aid case and treat nearby allies.', { color: '#71eca4', mend: 100 }],
      ['Monster Point', 'transform', 'monster', 'beast', 'Take a Rumble Ball, grow for a two-hoof smash and return to normal.', { form: 'monster', range: 12, radius: 5.84 }],
    ],
  },
  {
    id: 'nico-robin', name: 'Nico Robin', color: '#eda5ef',
    skill: 'Flower-Flower Fruit', note: 'Archaeologist · Straw Hat Pirates',
    attacks: [
      ['Dos Fleur', 'palms', 'dosFleur', 'ghostHand', 'Sprout a pair of hands around a nearby target.'],
      ['Seis Fleur · Clutch', 'crossedBloom', 'clutch', 'coilchoke', 'Fold six hands in from opposite sides and hold fast.', { hold: 2.56 }],
      ['Mil Fleur · Gigantesco Mano', 'spread', 'giantHand', 'uppersmash', 'Grow a towering palm and drive it into the ground.', { range: 14, fly: 0.63, hand: 'palms' }],
      ['Cien Fleur · Wing', 'grapple', 'handWing', 'wingIcon', 'Fan hands out like wings while crossing a gap.'],
      ['Demonio Fleur', 'handSign', 'demonHands', 'wildclaw', 'Bloom a ring of giant dark arms that close in sequence.', { color: '#ac72c8', radius: 6.08 }],
    ],
  },
  {
    id: 'franky', name: 'Franky', color: '#58ddfa',
    skill: 'Cyborg', note: 'Shipwright · Straw Hat Pirates',
    attacks: [
      ['Iron Boxing', 'fists', 'ironBox', 'fists', 'Chain heavy steel punches and a lifting blow.', { reach: 1.85, cue: 'ringsteel' }],
      ['Strong Right', 'rocketArm', 'strongRight', 'grapple', 'Fire the right fist on a chain and winch it home.', { reveal: 1 }],
      ['Weapons Left', 'shoot', 'weaponsLeft', 'broadside', 'Fire a spread of rounds from the left forearm.', { hand: 'off', cue: 'report', impact: 'boom' }],
      ['Coup de Vent', 'beam', 'vent', 'gale', 'Blast a widening column of compressed air from both arms.', { hand: 'palms', cue: 'whoosh', impact: 'pressure' }],
      ['Franky Radical Beam', 'wideBeam', 'radical', 'sunLens', 'Focus a fine golden ray between the hands and detonate at range.', { hand: 'palms', color: '#ffd969' }],
    ],
  },
  {
    id: 'brook', name: 'Brook', color: '#82e1ef',
    skill: 'Soul Solid', note: 'Musician · Straw Hat Pirates',
    attacks: [
      ['Cane Sword', 'sword', 'cane', 'katana', 'Draw thin, precise arcs with the sword inside the cane.'],
      ['Hanauta Sancho · Yahazu Giri', 'draw', 'humCut', 'blinkIcon', 'Dash past in a single draw and leave a delayed cut.', { hand: 'tip' }],
      ['Nemuriuta Flanc', 'recital', 'lullaby', 'musicRest', 'Send a drowsy ripple through nearby enemies.', { hand: 'tip', hold: 3.72, color: '#daa1ff' }],
      ['Soul Solid · Shallow Song', 'riposte', 'soulSolid', 'frost', 'Bring the chill of the underworld down the edge to freeze a foe.', { hand: 'tip', hold: 2.13 }],
      ['Soul King', 'ritual', 'soulKing', 'ghostLantern', 'Lift a spectral silhouette and release a freezing surge.', { color: '#7ce8bc' }],
    ],
  },
  {
    id: 'jinbe', name: 'Jinbe', color: '#51bcea',
    skill: 'Fish-Man Karate', note: 'Helmsman · Straw Hat Pirates',
    attacks: [
      ['Karate Blows', 'palms', 'tidePalm', 'fists', 'Strike with alternating palms and send pressure through the air.', { reach: 1.94 }],
      ['Shark Brick Fist', 'rush', 'brickFist', 'glassfist', 'Punch through a short wall of water.', { reach: 2.1, cue: 'splash', impact: 'boom' }],
      ['Water Shot', 'fingerShot', 'droplets', 'dropthrust', 'Flick compressed drops from one hand.', { cue: 'splash', impact: 'pressure' }],
      ['Ocean Current Shoulder Throw', 'pour', 'shoulderTide', 'tide', 'Draw up a column of water and throw it over the shoulder.'],
      ['Vagabond Drill', 'surgePalm', 'vagabond', 'whirlpool', 'Wrap both palms in water and release a spiraling pressure wave.', { hand: 'palms' }],
    ],
  },
]
