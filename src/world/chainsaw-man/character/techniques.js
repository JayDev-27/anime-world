// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'denji', name: 'Denji', color: '#ff932d',
    skill: 'Chainsaw hybrid', note: 'Devil hunter · Special Division 4',
    attacks: [
      ['Twin Starter', 'twin', 'ripper', 'saw', 'Rev both forearm saws through three alternating cuts.', { cue: 'chainsaw', impact: 'ringsteel', rev: 13 }],
      ['Engine Rush', 'rush', 'ripRun', 'thunderclap', 'Lean into a straight, grinding rush.', { cue: 'chainsaw', impact: 'ringsteel', rev: 16, dash: 4.61 }],
      ['Chain Hook', 'pull', 'lineHook', 'grapple', 'Cast a chain from the head saw to bind the target.', { cue: 'wire', impact: 'chainsaw', hand: 'tip', hold: 1.72, rev: 12 }],
      ['Cross Cut', 'cross', 'crossRev', 'blades', 'Cut inward with both arms, scattering sparks along the crossing.', { rev: 14, cue: 'chainsaw' }],
      ['Full Throttle', 'corkscrew', 'whirlwindSaw', 'whirlfang', 'Spin through the gap with all three saws at speed.', { rev: 20, cue: 'chainsaw' }],
    ],
  },
  {
    id: 'makima', name: 'Makima', color: '#ff7658',
    skill: 'Control and pressure', note: 'Public Safety · Special Division 4',
    attacks: [
      ['Quiet Command', 'palms', 'strike', 'echo', 'Turn three calm gestures into close pressure strikes.'],
      ['Bang', 'shoot', 'impulse', 'snap', 'Point one finger and drive a concentrated shock through the air.', { cue: 'pressure', impact: 'boom' }],
      ['Direct Order', 'stare', 'command', 'controlEye', 'Lock a target in a set of amber rings.', { hold: 2.6 }],
      ['Chain of Command', 'spread', 'reins', 'wire', 'Bind a group with several chains of control.', { fly: 0.43, range: 18, hold: 3.1 }],
      ['Distant Pressure', 'ritual', 'crush', 'seal', 'Fold the hands to compress the space beneath a distant mark.', { radius: 5.3, wind: 0.93, cue: 'pressure', impact: 'boom' }],
    ],
  },
  {
    id: 'power', name: 'Power', color: '#d13346',
    skill: 'Blood weapons', note: 'Blood Fiend · Special Division 4',
    attacks: [
      ['Blood Mallet', 'axe', 'mallet', 'anvil', 'Form a compact hammer around one fist and swing.', { impact: 'boom' }],
      ['Blood Spear', 'toss', 'lancet', 'spear', 'Cast a single hardened red spear.', { impact: 'ringsteel' }],
      ['Blood Scythe', 'wheel', 'reap', 'cleavers', 'Turn a long crescent blade across a circular sweep.', { cue: 'slash' }],
      ['Blood Hammer', 'smash', 'mallet', 'uppersmash', 'Leap and bring an enlarged hammer down on the ground.', { size: 1.6 }],
      ['Thousand Teras of Blood Rain', 'rain', 'lances', 'shardsIcon', 'Drop a staggered volley of crimson spears around the target.', { count: 12, impact: 'ringsteel' }],
    ],
  },
  {
    id: 'aki-hayakawa', name: 'Aki Hayakawa', color: '#a1cdf5',
    skill: 'Contracts and swordsmanship', note: 'Devil hunter · Special Division 4',
    attacks: [
      ['Public Safety Sword', 'sword', 'slice', 'sword', 'Draw a four-cut sequence with a long straight blade.'],
      ['Fox Devil · Kon', 'script', 'foxBite', 'foxSign', 'Close the fingers to summon a pair of enormous jaws.', { hand: 'off', cue: 'pressure', impact: 'boom' }],
      ['Future Sight', 'riposte', 'premonition', 'controlEye', 'Read the line of attack, then step in with a counter.', { color: '#fea763', hold: 1.36 }],
      ['Nail Sword', 'blade', 'nail', 'piercer', 'Drive the nail-shaped blade through a marked point.', { hand: 'tip', cue: 'ringsteel' }],
      ['Curse Devil', 'ritual', 'sentence', 'seal', 'Seal the target inside three closing marks.', { color: '#c2647e', hold: 2.1, cue: 'rumble', impact: 'ringsteel' }],
    ],
  },
  {
    id: 'pochita', name: 'Pochita', color: '#ff9c3e',
    skill: 'Small chainsaw devil', note: 'Chainsaw Devil · Denji’s partner',
    attacks: [
      ['Puppy Dash', 'paws', 'pupSaw', 'saw', 'Charge low, raising the front blade with each bound.', { rev: 9, impact: 'chainsaw' }],
      ['Little Engine', 'rush', 'pupSaw', 'thunderclap', 'Run a short distance with the chain spinning.', { rev: 12, dash: 3.48, cue: 'chainsaw' }],
      ['Pull Cord', 'howl', 'revCall', 'echo', 'Send a sharp engine pulse over the ground.', { count: 4, high: 0.32, rev: 16, cue: 'chainsaw' }],
      ['Guard Dog', 'pounce', 'rescue', 'shield', 'Bound to nearby friends and help them up.', { mend: 80, rev: 8 }],
      ['Our Contract', 'rest', 'contract', 'pact', 'Share a pulsing light with everyone in reach.', { mend: 100, cue: 'gather', rev: 11 }],
    ],
  },
  {
    id: 'kobeni-higashiyama', name: 'Kobeni Higashiyama', color: '#efb892',
    skill: 'Evasion and knife work', note: 'New recruit · Special Division 4',
    attacks: [
      ['Kitchen Knife', 'sword', 'slice', 'knife', 'Follow three compact cuts with a sharp finishing slash.'],
      ['Quick Step', 'blade', 'rush', 'blinkIcon', 'Close a short gap under cover of the knife.'],
      ['Vaulting Kick', 'wheel', 'kick', 'kick', 'Lift into a turning kick and land on the far foot.'],
      ['Sidearm', 'shoot', 'secondHand', 'sidearm', 'Draw a handgun with the free hand and fire once.', { hand: 'off' }],
      ['Close Escape', 'draw', 'evasion', 'cleavers', 'Sprint through reach and turn with a returning knife sweep.'],
    ],
  },
  {
    id: 'himeno', name: 'Himeno', color: '#8fddd4',
    skill: 'Ghost contract', note: 'Senior hunter · Special Division 4',
    attacks: [
      ['Phantom Palm', 'palms', 'palmPrint', 'ghostHand', 'Reach a short way past each open palm with a ghostly hand.'],
      ['Ghost Reach', 'palm', 'ghostGrab', 'haul', 'Send a long arm to catch and restrain a distant target.', { hold: 1.8 }],
      ['Covering Hand', 'ward', 'cover', 'shield', 'Raise a phantom hand between you and the closest threat.', { hold: 1.36 }],
      ['Ghost Grip', 'pull', 'clutch', 'wire', 'Close two spectral hands around the target.', { hold: 2.41 }],
      ['Ghost Devil', 'ritual', 'apparition', 'pact', 'Surround the marked area with grasping arms.', { count: 6, radius: 5.32, wind: 0.91, fly: 0.59, hold: 3.1 }],
    ],
  },
  {
    id: 'kishibe', name: 'Kishibe', color: '#d2deee',
    skill: 'Instructor\'s knife work', note: 'Captain · Special Division 4',
    attacks: [
      ['Training Blade', 'sword', 'slice', 'knife', 'Demonstrate a four-part knife combination.'],
      ['Wrist Lock', 'riposte', 'counter', 'fists', 'Trap the nearest attacker and counter at close range.', { hold: 1.52 }],
      ['Hidden Knife', 'toss', 'thrownKnife', 'kunai', 'Send a second knife spinning from the free hand.', { hand: 'off', impact: 'ringsteel' }],
      ['Low Sweep', 'spin', 'kick', 'kick', 'Knock nearby opponents off balance with a low pivot.', { hold: 1.03 }],
      ['Special Division Drill', 'split', 'drill', 'cleavers', 'Close in with a jumping cut and two fast follow-up slashes.', { cue: 'wire', impact: 'ringsteel' }],
    ],
  },
  {
    id: 'reze', name: 'Reze', color: '#ff685c',
    skill: 'Bomb hybrid', note: 'Café worker · Explosive combat',
    attacks: [
      ['Fuse Kick', 'kicks', 'fuseKick', 'kick', 'Sweep low, turn through a roundhouse and finish with a burst at the heel.', { impact: 'boom' }],
      ['Spark Shot', 'fingerShot', 'sparkShot', 'snap', 'Flick an explosive spark straight from a fingertip.', { reveal: 1, color: '#ffb54f' }],
      ['Jet Step', 'airStep', 'jetStep', 'blinkIcon', 'Launch from both heels and strike twice in the air.', { reveal: 1, cue: 'blaze', impact: 'boom' }],
      ['Blast Wheel', 'blueKick', 'blastWheel', 'volleyFire', 'Turn through two burning kicks and blow the target off balance.', { reveal: 1, hold: 1.2, color: '#ff5531' }],
      ['Chain Detonation', 'unfold', 'chainDetonation', 'flashBlack', 'Pull in close, then ignite an expanding ring of overlapping blasts.', { reveal: 1, radius: 6.3, cue: 'rumble', impact: 'boom' }],
    ],
  },
  {
    id: 'denji-human', name: 'Denji', color: '#edac59',
    skill: 'Bare-knuckle brawling', note: 'Public Safety · Human form',
    attacks: [
      ['Scrapper', 'fists', 'scrapper', 'fists', 'Throw a jab, a hook and a lifting uppercut.'],
      ['Low Blow', 'highKick', 'lowBlow', 'kick', 'Step inside the guard and land a fast kick.', { hold: 0.74 }],
      ['Shoulder Check', 'chargeShield', 'bodyCheck', 'shield', 'Brace a shoulder and drive forward through the crowd.', { impact: 'punch' }],
      ['Backstreet Counter', 'stagger', 'alleyCounter', 'pressureMark', 'Duck in and follow a short punch with the other fist.', { hold: 1.27, cue: 'cloth' }],
      ['Last Train', 'lionCombo', 'lastTrain', 'whirlwindIcon', 'Spring into a pair of flying kicks and land a heavy final hit.', { color: '#f38241', impact: 'boom' }],
    ],
  },
]
