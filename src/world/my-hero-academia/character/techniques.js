// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'izuku-midoriya', name: 'Izuku Midoriya', color: '#53ffd0',
    skill: 'One For All', note: 'Deku · Class 1-A',
    attacks: [
      ['Shoot Style', 'kicks', 'sparks', 'kick', 'Chain a low sweep into two rising kicks.'],
      ['Delaware Smash', 'flick', 'pressure', 'wind', 'Flick a narrow burst of compressed air toward a target.'],
      ['Blackwhip', 'pull', 'tendril', 'whip', 'Catch a distant opponent in green-edged dark tendrils.', { color: '#38dbbd', hold: 1.75 }],
      ['St. Louis Smash', 'wheel', 'electricity', 'heel', 'Spin forward and drive an electrified heel through the target.', { color: '#85f4ff' }],
      ['Detroit Smash', 'smash', 'smash', 'fists', 'Commit to a full straight punch and a cone of pressure.'],
    ],
  },
  {
    id: 'katsuki-bakugo', name: 'Katsuki Bakugo', color: '#ff9e3b',
    skill: 'Explosion', note: 'Dynamight · Class 1-A',
    attacks: [
      ['Blast Rush', 'fists', 'blast', 'fists', 'Alternate gauntlets and finish with an uppercut.'],
      ['AP Shot', 'fire', 'pierce', 'target', 'Focus the blast through one palm into a straight shot.', { color: '#ffd675' }],
      ['Stun Grenade', 'clap', 'flash', 'noon', 'Clap both hands into a short, bright concussive burst.', { color: '#fff0ad' }],
      ['Explosive Speed', 'rush', 'jet', 'wind', 'Propel yourself forward on a trail of palm detonations.'],
      ['Howitzer Impact', 'cyclone', 'inferno', 'typhoon', 'Build a rotating blast before striking the ground.', { color: '#ff632a' }],
    ],
  },
  {
    id: 'shoto-todoroki', name: 'Shoto Todoroki', color: '#9deaff',
    skill: 'Half-Cold Half-Hot', note: 'Shoto · Class 1-A',
    attacks: [
      ['Thermal Counter', 'palms', 'thermal', 'fists', 'Alternate right-hand frost and left-hand flame.'],
      ['Heaven-Piercing Ice Wall', 'plant', 'glacier', 'frost', 'Raise a ridge of ice from your right side.'],
      ['Flashfire Fist', 'palm', 'fire', 'fireball', 'Drive a stream of flame from the left palm.', { color: '#ff693c', hand: 'off' }],
      ['Ice Slide', 'rush', 'frostStep', 'spikes', 'Ride a crest of frost into a shoulder check.'],
      ['Flashfreeze Heatwave', 'spread', 'heatwave', 'eclipse', 'Flash heat the frozen air and burst it outward.', { color: '#ffb498' }],
    ],
  },
  {
    id: 'ochaco-uraraka', name: 'Ochaco Uraraka', color: '#ff96cc',
    skill: 'Zero Gravity', note: 'Uravity · Class 1-A',
    attacks: [
      ['Gunhead Martial Arts', 'palms', 'bubble', 'fists', 'Catch an opening with a sequence of palm strikes.'],
      ['Zero Gravity', 'palm', 'orbit', 'prism', 'Lift stones around your target before dropping them.'],
      ['Comet Home Run', 'bat', 'comet', 'meteor', 'Swing a weightless steel beam through the line ahead.', { color: '#ffb2e8' }],
      ['Release', 'clasp', 'rain', 'earth', 'Press your fingertips together and drop suspended rubble.', { color: '#f8bd85' }],
      ['Meteor Storm', 'invoke', 'meteors', 'broadside', 'Bring a field of floating debris down in waves.', { color: '#ffd6fa' }],
    ],
  },
  {
    id: 'tenya-ida', name: 'Tenya Ida', color: '#77c8ff',
    skill: 'Engine', note: 'Ingenium · Class 1-A',
    attacks: [
      ['Engine Kick', 'kicks', 'jet', 'kick', 'Drive short, piston-fast kicks from alternating stances.'],
      ['Recipro Wheel', 'wheel', 'turbine', 'windwheel', 'Boost into an overhead wheel kick.'],
      ['Recipro Burst', 'rush', 'exhaust', 'gale', 'Fire the calf engines to close the gap at speed.', { color: '#a3e8ff' }],
      ['Recipro Extend', 'highKick', 'flare', 'heel', 'Launch a rising kick behind a hard jet of exhaust.', { color: '#eeeaff' }],
      ['Recipro Turbo', 'cyclone', 'turbo', 'thunderclap', 'Chain a spinning series of kicks under maximum boost.', { color: '#667dff' }],
    ],
  },
  {
    id: 'all-might', name: 'All Might', color: '#ffce54',
    skill: 'One For All', note: 'Pro hero · U.A. faculty',
    attacks: [
      ['Hero Rush', 'fists', 'impact', 'fists', 'Chain a jab, hook and heavy right uppercut.'],
      ['Texas Smash', 'drive', 'pressure', 'gale', 'Blast a straight corridor of air from the fist.'],
      ['Carolina Smash', 'cross', 'crosscut', 'blades', 'Sweep both arms across the target in an X.', { color: '#9dcaff' }],
      ['Oklahoma Smash', 'cyclone', 'funnel', 'maelstrom', 'Spin fast enough to raise a vortex around you.', { color: '#f4fbff' }],
      ['United States of Smash', 'smash', 'crater', 'volcanic', 'Put everything into a two-stage downward blow.', { color: '#ffe574' }],
    ],
  },
  {
    id: 'shota-aizawa', name: 'Shota Aizawa', color: '#b7b0ca',
    skill: 'Erasure and Binding Cloth', note: 'Eraser Head · Homeroom teacher',
    attacks: [
      ['Close Quarters', 'fists', 'impact', 'fists', 'Drive three economical punches through a guard.'],
      ['Binding Cloth', 'pull', 'cloth', 'ribbon', 'Loop a length of capture cloth around a distant target.', { hold: 1.75 }],
      ['Vault', 'wheel', 'scarf', 'heel', 'Flip past the opponent behind a sweep of cloth.'],
      ['Capture Net', 'spread', 'snare', 'net', 'Fan the binding cloth out to cover several opponents.', { color: '#e2dae5', hold: 1.75 }],
      ['Erasure', 'stare', 'erase', 'lens', 'Fix your gaze on a target, then cinch the restraint.', { color: '#ff4150', hold: 3.25 }],
    ],
  },
  {
    id: 'tsuyu-asui', name: 'Tsuyu Asui', color: '#90e577',
    skill: 'Frog', note: 'Froppy · Class 1-A',
    attacks: [
      ['Webbed Kick', 'kicks', 'splash', 'kick', 'Sweep low with webbed feet before a rising kick.'],
      ['Froggy Catch', 'pull', 'tongue', 'whip', 'Snap a long tongue out and curl it around the target.', { color: '#ff92ad', hand: 'eye', hold: 1.75 }],
      ['Froggy Sweep', 'spin', 'sweep', 'ribbon', 'Sweep a broad arc with the tongue.', { color: '#ffa6bf', hand: 'eye' }],
      ['Camouflage', 'vanish', 'mist', 'fog', 'Blend into the surroundings for a quick flanking strike.', { color: '#8ad4ae' }],
      ['Frog Leap', 'pounce', 'surge', 'waterwheel', 'Spring into the air and splash down in a wide circle.', { color: '#5cdabc' }],
    ],
  },
]
