// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'edward-elric', name: 'Edward Elric', color: '#69dfff',
    skill: 'Fullmetal Alchemist', note: 'State Alchemist · Fullmetal',
    attacks: [
      ['Automail Blade', 'sword', 'automail', 'sword', 'Transmute a blade along the metal forearm and cut in four beats.', { impact: 'ringsteel' }],
      ['Earth Spears', 'plant', 'earthSpears', 'spikes', 'Touch the ground to raise a line of jagged stone.', { cue: 'transmute' }],
      ['Alchemical Wall', 'ward', 'stonewall', 'wall', 'Lift a row of stone slabs that checks nearby movement.', { cue: 'transmute', hold: 1.65 }],
      ['Blade Charge', 'draw', 'charge', 'katana', 'Rush forward behind an extended automail edge.', { cue: 'ringsteel' }],
      ['Equivalent Exchange', 'split', 'transmutation', 'alchemy', 'Strike a blue circle and thrust stone up around the landing point.', { cue: 'transmute', color: '#6aedff' }],
    ],
  },
  {
    id: 'alphonse-elric', name: 'Alphonse Elric', color: '#a7d7ff',
    skill: 'Bound armor', note: 'Alchemist · Bound armor',
    attacks: [
      ['Armored Fists', 'fists', 'gauntlet', 'fists', 'Use the reach and weight of the empty suit.', { impact: 'ringsteel', high: 1.35 }],
      ['Iron Guard', 'ward', 'guard', 'shield', 'Hold the line with a cross-arm guard.', { hold: 1.5, size: 2.45 }],
      ['Stone Cage', 'script', 'cage', 'wall', 'Enclose a distant spot with stone columns.', { cue: 'transmute', hold: 2.25 }],
      ['Steel Shoulder', 'rush', 'rush', 'titan', 'Close in behind the broad pauldron.', { impact: 'ringsteel' }],
      ['Ground Transmutation', 'clap', 'transmutation', 'alchemy', 'Clap and raise a wide ring of temporary stone.', { cue: 'transmute', radius: 5.5, wind: 0.73 }],
    ],
  },
  {
    id: 'winry-rockbell', name: 'Winry Rockbell', color: '#ffc35e',
    skill: 'Automail mechanic', note: 'Automail mechanic · Resembool',
    attacks: [
      ['Wrench Swing', 'staff', 'slice', 'spanner', 'Swing the spanner twice and finish with the handle.', { impact: 'ringsteel', size: 0.78 }],
      ['Flying Wrench', 'toss', 'wrench', 'haul', 'Send a spare spanner spinning through the air.', { cue: 'wire', impact: 'ringsteel' }],
      ['Field Repairs', 'rest', 'maintenance', 'anvil', 'Use your repair kit to help residents in reach.', { color: '#99edca', mend: 90 }],
      ['Spare Parts', 'bat', 'filings', 'crates', 'Scatter a fan of glinting metal from the work case.', { impact: 'ringsteel' }],
      ['Emergency Overhaul', 'spread', 'maintenance', 'blessing', 'Get everyone in your work area back on their feet.', { color: '#fff6b0', mend: 100 }],
    ],
  },
  {
    id: 'roy-mustang', name: 'Roy Mustang', color: '#ff862e',
    skill: 'Flame Alchemist', note: 'Colonel · Flame Alchemist',
    attacks: [
      ['Ignition Gloves', 'shots', 'spark', 'snap', 'Snap off a sequence of precise sparks.', { cue: 'snap', impact: 'blaze' }],
      ['Flame Alchemy', 'flick', 'spark', 'flame', 'Send a narrow ignition trail into a flash of flame.', { cue: 'snap', impact: 'blaze' }],
      ['Flame Curtain', 'ward', 'curtain', 'shield', 'Lay a curved wall of fire just ahead.', { color: '#ffb242', cue: 'snap', impact: 'blaze', hold: 1.75 }],
      ['Chain Ignition', 'shoot', 'crossfire', 'broadside', 'Stagger several small bursts across a line.', { cue: 'snap', impact: 'blaze', fly: 0.41, radius: 3.4 }],
      ['Concentrated Flame', 'firestorm', 'firestorm', 'fireball', 'Ignite the center of a compressed ring of air.', { color: '#ff6247', cue: 'snap' }],
    ],
  },
  {
    id: 'riza-hawkeye', name: 'Riza Hawkeye', color: '#ffe2a0',
    skill: 'Sharpshooter', note: 'First lieutenant · Eastern Command',
    attacks: [
      ['Sidearm Drill', 'marksman', 'sidearm', 'sidearm', 'Fire a controlled sequence ending from a low brace.', { hand: 'tip' }],
      ['Double Tap', 'shoot', 'sidearm', 'twinheads', 'Send two shots down the same line.', { hand: 'tip', count: 2 }],
      ['Covering Fire', 'shoot', 'sidearm', 'broadside', 'Cover a short arc to hold the approach.', { hand: 'tip', count: 5, spread: 0.66, radius: 2.9, hold: 1.55 }],
      ['Marksmanship', 'snipe', 'sidearm', 'marksman', 'Brace the pistol and pick out a distant target.', { hand: 'tip', size: 0.031, color: '#bfefff' }],
      ['Overwatch', 'snipe', 'sidearm', 'hawk', 'Deliver a measured fan of shots from a crouch.', { hand: 'tip', count: 7, radius: 4.15, wind: 0.77 }],
    ],
  },
  {
    id: 'scar', name: 'Scar', color: '#ff5946',
    skill: 'Destruction and reconstruction', note: 'Survivor · Ishval',
    attacks: [
      ['Close Quarters', 'palms', 'strike', 'fists', 'Link two close strikes with a forward palm.'],
      ['Right Arm', 'rush', 'breakTouch', 'rift', 'Drive the tattooed right hand straight into contact.', { cue: 'transmute', reach: 0.83 }],
      ['Deconstruction', 'plant', 'shatter', 'earth', 'Break the ground into red-lit fragments.', { color: '#ff7354', cue: 'transmute' }],
      ['Left Arm', 'plant', 'earthSpears', 'spikes', 'Reconstruct the path into jagged stone.', { color: '#73ccee', hand: 'off', cue: 'transmute' }],
      ['Two Arms', 'clap', 'assembly', 'alchemy', 'Follow red disassembly with a blue reconstruction wave.', { color: '#ef6550', cue: 'transmute', radius: 5.3 }],
    ],
  },
  {
    id: 'ling-yao', name: 'Ling Yao', color: '#f7c765',
    skill: 'Xingese swordsmanship', note: 'Twelfth prince · Xing',
    attacks: [
      ['Curved Sabre', 'sword', 'slice', 'sword', 'Cut across the chest line with a single curved blade.'],
      ['Xingese Step', 'draw', 'dash', 'blinkIcon', 'Change distance with a fast draw.'],
      ['Dragon Sweep', 'spin', 'twirl', 'dragon', 'Sweep the sword out through a complete turn.'],
      ['Chi Sense', 'stare', 'sense', 'lens', 'Mark the strongest presence ahead and check movement.', { hold: 1.65, color: '#ffe59a' }],
      ['Royal Counter', 'riposte', 'royal', 'blades', 'Parry and follow through with two crossing cuts.', { radius: 3.95 }],
    ],
  },
  {
    id: 'alex-louis-armstrong', name: 'Alex Louis Armstrong', color: '#ebcf96',
    skill: 'Strong Arm Alchemist', note: 'Major · Strong Arm Alchemist',
    attacks: [
      ['Gauntlet Boxing', 'fists', 'gauntlet', 'fists', 'Box with both engraved gauntlets.', { high: 1.42, impact: 'ringsteel' }],
      ['Stone Knuckle', 'drive', 'rockShot', 'boulder', 'Punch a shaped chunk of stone ahead.', { cue: 'transmute' }],
      ['Sculpted Bulwark', 'ward', 'stonewall', 'wall', 'Transmute a high buttress at arm’s reach.', { cue: 'transmute', hold: 2.2 }],
      ['Stone Barrage', 'palm', 'stones', 'broadside', 'Drive a fan of heavy stone fragments forward.', { cue: 'transmute' }],
      ['Armstrong Family Art', 'smash', 'strongArm', 'alchemy', 'Slam the gauntlets down to raise a sparkling mass of rock.', { cue: 'transmute', color: '#9ae3ff' }],
    ],
  },
]
