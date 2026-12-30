// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'yuji-itadori', name: 'Yuji Itadori', color: '#5bdddd',
    skill: 'Cursed energy and martial arts', note: 'First year · Tokyo High',
    attacks: [
      ['Close Quarters', 'fists', 'fists', 'fists', 'Lead with the left, turn into a hook and finish rising.'],
      ['Divergent Fist', 'stagger', 'delayed', 'echo', 'Strike first, then let a trailing pulse of cursed energy catch up.', { impact: 'pressure' }],
      ['Manji Kick', 'wheel', 'kick', 'kick', 'Pivot low into a rising circular kick.'],
      ['Black Flash', 'rush', 'blackFlash', 'flashBlack', 'Deliver a dark impact with red lightning at the point of contact.', { color: '#f54651', dash: 4.38, cue: 'gather', impact: 'thunder' }],
      ['Soul Strike', 'split', 'soulPunch', 'crystal', 'Drive one concentrated blow into the center of the target.', { color: '#55c1ec' }],
    ],
  },
  {
    id: 'megumi-fushiguro', name: 'Megumi Fushiguro', color: '#9a88ea',
    skill: 'Ten Shadows', note: 'Ten Shadows · Tokyo High',
    attacks: [
      ['Shadow Boxing', 'kicks', 'kick', 'kick', 'Turn through a three-kick combination.'],
      ['Divine Dogs', 'script', 'pack', 'hound', 'Summon two hounds from the ground to rush an enemy.', { cue: 'poof', impact: 'slash' }],
      ['Nue', 'raise', 'nue', 'wingIcon', 'Call a winged shikigami to strike from above.', { cue: 'wings', impact: 'thunder' }],
      ['Max Elephant', 'pour', 'flood', 'tide', 'Release a towering surge of water from a shadow sign.', { wind: 0.73, radius: 4.4 }],
      ['Chimera Shadow Garden', 'handSign', 'garden', 'shade', 'Spread a dark pool that restrains targets as the hounds close in.', { hold: 3.6 }],
    ],
  },
  {
    id: 'nobara-kugisaki', name: 'Nobara Kugisaki', color: '#ffaa75',
    skill: 'Straw Doll Technique', note: 'Straw Doll Technique · Tokyo High',
    attacks: [
      ['Hammer Work', 'axe', 'slice', 'anvil', 'Drive a three-beat hammer combination.', { size: 0.74, cue: 'whoosh', impact: 'ringsteel' }],
      ['Nail Shot', 'flick', 'nailShot', 'piercer', 'Send a single metal nail spinning ahead.', { hand: 'tip', fly: 0.23, range: 18, cue: 'ringsteel', impact: 'zap' }],
      ['Resonance', 'ritual', 'resonance', 'straw', 'Raise a straw doll, then strike the link to the target.', { hand: 'off', hold: 2.89, cue: 'gather', impact: 'ringsteel' }],
      ['Hairpin', 'shoot', 'hairpin', 'shardsIcon', 'Drive scattered nails down and detonate them in sequence.', { hand: 'tip', cue: 'ringsteel', impact: 'boom', fly: 0.51, radius: 4.1 }],
      ['Black Flash', 'heavy', 'blackFlash', 'flashBlack', 'Compress dark energy around the hammer head at contact.', { hand: 'tip', color: '#ff385a', impact: 'thunder' }],
    ],
  },
  {
    id: 'satoru-gojo', name: 'Satoru Gojo', color: '#79cafe',
    skill: 'Limitless', note: 'Teacher · Tokyo High',
    attacks: [
      ['Infinity', 'palms', 'infinity', 'infinite', 'Pulse a curved screen of energy with each palm.', { hold: 0.29 }],
      ['Lapse · Blue', 'pull', 'blue', 'voidMouth', 'Gather debris and hold targets at a point of attraction.', { color: '#497cff', hold: 2.2 }],
      ['Reversal · Red', 'fingerShot', 'red', 'redOrbit', 'Release a concentrated repulsive blast from one hand.', { color: '#ff354e', reveal: 1, gesture: 'pointing' }],
      ['Hollow Purple', 'beam', 'purple', 'eclipse', 'Collapse opposing red and blue charges into one travelling mass.', { color: '#a559ff', wind: 1.13, fly: 0.57, radius: 5.3, reveal: 1 }],
      ['Unlimited Void', 'crossedSign', 'void', 'infiniteField', 'Raise the blindfold and immobilize targets in a star-filled domain.', { color: '#75d6ff', reveal: 1, gesture: 'crossed', hold: 4.8 }],
    ],
  },
  {
    id: 'ryomen-sukuna', name: 'Ryomen Sukuna', color: '#ff5564',
    skill: 'Shrine', note: 'King of Curses · Shrine',
    attacks: [
      ['Cursed Barrage', 'fists', 'fists', 'fists', 'Link close physical blows under a red corona.'],
      ['Dismantle', 'cut', 'dismantle', 'blades', 'Send crossing cuts across the space ahead.'],
      ['Cleave', 'blade', 'cleaveMark', 'cleavers', 'Rush within reach and carve intersecting lines of energy.'],
      ['Furnace', 'arrow', 'furnace', 'fireball', 'Shape fire into an arrow and loose it between the hands.', { color: '#ff9239', wind: 0.93, radius: 4.83, cue: 'blaze', impact: 'boom' }],
      ['Malevolent Shrine', 'handSign', 'shrine', 'shrine', 'Raise a shrine and fill its grounds with a lattice of cuts.', { wind: 1.06, radius: 7.21, impact: 'slash' }],
    ],
  },
  {
    id: 'yuta-okkotsu', name: 'Yuta Okkotsu', color: '#89cffc',
    skill: 'Cursed energy and Copy', note: 'Special grade · Tokyo High',
    attacks: [
      ['Cursed Katana', 'sword', 'slice', 'katana', 'Guide a katana through three slashes and a finishing cut.', { size: 1.37 }],
      ['Cursed Speech · Stop', 'recital', 'speech', 'speech', 'Copy a binding command that briefly interrupts movement.', { hand: 'eye', hold: 2.13 }],
      ['Reverse Cursed Technique', 'rest', 'mend', 'blessing', 'Restore those standing or downed around the caster.', { color: '#85f5e8', mend: 100 }],
      ['Rika', 'command', 'spiritArm', 'pact', 'Use the ring to call a great hand from the shadows.', { color: '#dc92ee', hand: 'off' }],
      ['Pure Love', 'wideBeam', 'love', 'ki', 'Combine the contract and the caster\'s energy into a single beam.', { color: '#fa94dd', hand: 'off' }],
    ],
  },
  {
    id: 'maki-zenin', name: 'Maki Zenin', color: '#cfef82',
    skill: 'Cursed tools and physical prowess', note: 'Cursed tool specialist · Tokyo High',
    attacks: [
      ['Polearm', 'staff', 'slice', 'spear', 'Sweep the polearm, reverse the shaft and finish with a thrust.', { size: 1.54 }],
      ['Vault Cut', 'blade', 'vault', 'windwheel', 'Close the distance with a rising diagonal cut.', { hand: 'tip' }],
      ['Staff Reversal', 'riposte', 'parry', 'shield', 'Catch a strike on the shaft and drive the butt forward.', { hold: 1.13 }],
      ['Whirlwind', 'swordDance', 'dance', 'gale', 'Sweep the full reach of the polearm in a spinning advance.'],
      ['Heavenly Restriction', 'split', 'vaultFinish', 'justice', 'Leap and land behind a heavy descending blade.', { wind: 0.93 }],
    ],
  },
  {
    id: 'kento-nanami', name: 'Kento Nanami', color: '#f3c96e',
    skill: 'Ratio Technique', note: 'Grade 1 sorcerer · Tokyo',
    attacks: [
      ['Wrapped Blade', 'sword', 'slice', 'knife', 'Deliver four short, measured cuts with the wrapped weapon.'],
      ['Seven to Three', 'blade', 'ratio', 'ratio', 'Mark ten intervals and strike the seventh division.'],
      ['Overtime', 'unfold', 'overtime', 'noon', 'Gather a second wind in a sharp wave of gold.'],
      ['Black Flash', 'heavy', 'blackFlash', 'flashBlack', 'Deliver a perfectly timed strike through the marked point.', { hand: 'tip', color: '#ff465a', impact: 'thunder' }],
      ['Collapse', 'smash', 'collapse', 'boulder', 'Strike the fault line to rupture the ground around it.'],
    ],
  },
  {
    id: 'toge-inumaki', name: 'Toge Inumaki', color: '#a892fd',
    skill: 'Cursed Speech', note: 'Cursed speech · Tokyo High',
    attacks: [
      ['Quick Guard', 'palms', 'strike', 'fists', 'Defend at close range without lowering the collar.'],
      ['Don\'t Move', 'recital', 'speech', 'speech', 'Lower the collar and command a target to stay still.', { hold: 2.75, hand: 'eye', reveal: 1 }],
      ['Sleep', 'recital', 'slumber', 'moonheel', 'Dampen movement with waves of low, quiet energy.', { hold: 3.54, hand: 'eye', reveal: 1, color: '#7591ed', cue: 'chime', impact: 'chime' }],
      ['Blast Away', 'recital', 'expel', 'typhoon', 'Project a shock front that clears the area ahead.', { hand: 'eye', reveal: 1, color: '#df8ee5', radius: 4.72 }],
      ['Crush', 'recital', 'crush', 'pressureMark', 'Compress a field of sound around the target.', { hand: 'eye', reveal: 1, color: '#dd82e9', wind: 0.73, fly: 0.43, radius: 5.27 }],
    ],
  },
  {
    id: 'panda', name: 'Panda', color: '#ffc590',
    skill: 'Three cores', note: 'Cursed corpse · Tokyo High',
    attacks: [
      ['Panda Knuckles', 'fists', 'fists', 'fists', 'Jab, hook and lift with two heavy paws.'],
      ['Rolling Charge', 'pounce', 'roll', 'beast', 'Roll through a short gap and land on both feet.', { roll: 1, cue: 'cloth', impact: 'punch' }],
      ['Core Guard', 'ward', 'pandaGuard', 'shield', 'Brace both arms and interrupt a nearby threat.', { hold: 1.78 }],
      ['Gorilla Mode', 'unfold', 'gorilla', 'stoneskin', 'Draw out the larger core and strike with reinforced arms.'],
      ['Unblockable Drumming Beat', 'smash', 'drumming', 'echo', 'Transmit repeated pulses through heavy forearm blows.', { wind: 0.94 }],
    ],
  },
]
