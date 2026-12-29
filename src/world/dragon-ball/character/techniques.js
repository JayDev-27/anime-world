// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'son-goku', name: 'Son Goku', color: '#59d5ff',
    skill: 'Turtle School and Kaio training', note: 'Martial artist · Mount Paozu',
    attacks: [
      ['Mountain Training', 'fists', 'strike', 'fists', 'Link two fast punches to a rising uppercut.'],
      ['Kamehameha', 'beam', 'kiWave', 'ki', 'Cup both hands at the hip and launch a blue wave.', { hand: 'palms' }],
      ['Instant Transmission', 'flash', 'blink', 'blinkIcon', 'Blink forward into a short strike along a clear path.', { color: '#fffbd3' }],
      ['Kaio-ken', 'drive', 'overdrive', 'thunderclap', 'Wrap yourself in a crimson aura and accelerate into a driving punch.', { color: '#ff5144', dash: 5.6, reach: 1.45, fly: 0, cue: 'pressure' }],
      ['Spirit Bomb', 'skyCast', 'skyBomb', 'spirit', 'Gather light high overhead and throw the sphere with both arms.', { hand: 'palms', overhead: 1 }],
    ],
  },
  {
    id: 'vegeta', name: 'Vegeta', color: '#ab85ff',
    skill: 'Saiyan prince', note: 'Prince of the Saiyans',
    attacks: [
      ['Royal Combination', 'kicks', 'kick', 'kick', 'Start low and finish with a sweeping high kick.'],
      ['Galick Gun', 'beam', 'kiWave', 'ki', 'Turn the shoulders and release a twisting violet wave.', { hand: 'palms', size: 0.39 }],
      ['Consecutive Energy Blasts', 'spread', 'salvo', 'thunderswarm', 'Fire alternating palm blasts along converging paths.', { color: '#ffd866', count: 10, fly: 0.49, range: 21 }],
      ['Big Bang Attack', 'palm', 'bigBang', 'spirit', 'Open one hand and send a compact sphere downrange.', { hand: 'hand', color: '#91dcff', cue: 'gather', radius: 4.57 }],
      ['Final Flash', 'wideBeam', 'kiWave', 'distantthunder', 'Stretch both arms wide and focus a golden beam between the palms.', { color: '#ffe04d', hand: 'palms', surge: 1, size: 0.68 }],
    ],
  },
  {
    id: 'gohan', name: 'Gohan', color: '#ffd568',
    skill: 'Hybrid Saiyan', note: 'Scholar · Earth',
    attacks: [
      ['High School Sparring', 'fists', 'strike', 'fists', 'Step in for three quick blows from a tight guard.'],
      ['Masenko', 'skyCast', 'kiWave', 'noon', 'Bring both hands from above the forehead into a yellow wave.', { hand: 'palms', wind: 0.57, fly: 0.26, radius: 3.67, size: 0.33 }],
      ['Explosive Wave', 'unfold', 'explode', 'storm', 'Release a ring of ki around your feet.', { color: '#ffc458' }],
      ['Special Beam Cannon', 'temple', 'screw', 'prism', 'Launch a thin, spiralling beam from the fingers.', { color: '#d893ff' }],
      ['Father-Son Kamehameha', 'focus', 'kiWave', 'ki', 'Fire one-handed through a surge of golden energy.', { color: '#62cfff', hand: 'off', wind: 0.88, fly: 0.43, radius: 6.1, size: 0.59, surge: 1 }],
    ],
  },
  {
    id: 'piccolo', name: 'Piccolo', color: '#da8dff',
    skill: 'Namekian arts', note: 'Namekian · The Lookout',
    attacks: [
      ['Demon School', 'palms', 'strike', 'fists', 'Drive a sequence of palm strikes through the guard.'],
      ['Eye Flash', 'stare', 'eyeRay', 'lens', 'Fire twin red beams at eye level.', { color: '#ff5c89', fly: 0.14, range: 22 }],
      ['Scatter Shot', 'spread', 'scatterKi', 'seeds', 'Send ki out in a fan before the shots curve inward.', { color: '#ffe55a', count: 9, fly: 0.68, range: 21 }],
      ['Hellzone Grenade', 'rain', 'cage', 'meteor', 'Encircle the target with lights and close the ring.', { color: '#ffd354', count: 12, hold: 1.25 }],
      ['Special Beam Cannon', 'temple', 'screw', 'ki', 'Gather energy at the forehead, then drill a spiral through the air.', { wind: 1.01, radius: 5.4 }],
    ],
  },
  {
    id: 'future-trunks', name: 'Future Trunks', color: '#65dfff',
    skill: 'Sword of the future', note: 'Time traveler · West City',
    attacks: [
      ['Future Sword', 'sword', 'slice', 'sword', 'Follow the blade through four linked cuts.'],
      ['Shining Sword Attack', 'draw', 'bladeRush', 'cleavers', 'Close quickly behind a fan of sword strokes.'],
      ['Burning Attack', 'ritual', 'bigBang', 'fireball', 'Weave a hand sign and throw a burning sphere.', { color: '#ffae39', hand: 'off' }],
      ['Finish Buster', 'skyCast', 'bigBang', 'meteor', 'Swing an overhead charge into a heavy blast.', { color: '#ffd960', hand: 'off', wind: 0.84, radius: 4.7 }],
      ['Sword of Hope', 'split', 'hopeBlade', 'justice', 'Extend a radiant edge and bring it down with both feet planted.', { surge: 1, hand: 'tip' }],
    ],
  },
  {
    id: 'krillin', name: 'Krillin', color: '#ffdb57',
    skill: 'Turtle School tactics', note: 'Turtle School · Kame Island',
    attacks: [
      ['Island Sparring', 'kicks', 'kick', 'kick', 'Rise from an ankle sweep to a high kick.'],
      ['Destructo Disc', 'toss', 'disc', 'disc', 'Spin a cutting disc over one hand and send it forward.', { wind: 0.54, fly: 0.59, impact: 'slash' }],
      ['Solar Flare', 'dazzle', 'flare', 'noon', 'Raise the hands beside the eyes to stun nearby targets.', { hold: 2.82 }],
      ['Kamehameha', 'beam', 'kiWave', 'ki', 'Release a tightly focused wave from both hands.', { color: '#73d4ff', hand: 'palms', size: 0.32 }],
      ['Scatter Kamehameha', 'skyCast', 'scatterKi', 'thunderswarm', 'Split a rising blue wave into a shower of smaller blasts.', { color: '#84dfff', count: 7 }],
    ],
  },
  {
    id: 'bulma', name: 'Bulma', color: '#56eedd',
    skill: 'Capsule engineering', note: 'Engineer · Capsule Corporation',
    attacks: [
      ['Stun Pistol', 'shots', 'blaster', 'sidearm', 'Tap the trigger for three short electrical pulses.', { cue: 'report', impact: 'zap', hold: 0.41 }],
      ['Dragon Radar', 'ward', 'radarSweep', 'radar', 'Sweep the area and briefly scramble movement in range.', { hold: 2.18 }],
      ['Smoke Capsule', 'toss', 'smokeCase', 'capsule', 'Throw a burst of cover that stalls anyone caught in the smoke.', { color: '#b2bdcf', hold: 2.9, cue: 'poof', impact: 'poof' }],
      ['Emergency Repairs', 'rest', 'repair', 'blessing', 'Open a capsule kit to help everyone nearby back to their feet.', { color: '#89efa4', mend: 100 }],
      ['Support Drone', 'rain', 'drone', 'broadside', 'Deploy a hovering drone to fire a staggered burst.', { count: 7, cue: 'wire' }],
    ],
  },
  {
    id: 'frieza', name: 'Frieza', color: '#ed59ed',
    skill: 'Final form', note: 'Emperor · Final form',
    attacks: [
      ['Emperor\'s Guard', 'palms', 'strike', 'fists', 'Bat aside an opening and finish with a palm thrust.'],
      ['Death Beam', 'focus', 'lance', 'ki', 'Shoot a pinpoint beam from a single finger.', { color: '#ff488c', size: 0.077, fly: 0.13 }],
      ['Telekinesis', 'script', 'gravitate', 'voidMouth', 'Raise stones around a target and suspend movement inside the field.', { hold: 2.5 }],
      ['Death Saucer', 'toss', 'disc', 'ringblades', 'Send two violet cutting discs down opposite curves.', { count: 2, fly: 0.67, impact: 'slash' }],
      ['Death Ball', 'raise', 'skyBomb', 'spirit', 'Form a hot red sphere above one hand and fling it forward.', { color: '#fa5549', single: 1, overhead: 1, wind: 1.07, fly: 0.68, radius: 6.73, cue: 'rumble' }],
    ],
  },
]
