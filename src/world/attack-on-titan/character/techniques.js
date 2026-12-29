// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'eren-yeager', name: 'Eren Yeager', color: '#79ebc4',
    skill: 'Attack Titan', note: '104th Cadet Corps · Shiganshina',
    attacks: [
      ['Cadet Blades', 'twin', 'blades', 'blades', 'Alternate two close steel cuts and finish with a cross.'],
      ['Omni-directional Charge', 'grapple', 'hook', 'grapple', 'Fire both lines and reel in for a driving sweep.'],
      ['Titan Hardening', 'plant', 'harden', 'crystal', 'Drive a line of hardened crystal out of the ground.', { color: '#b9dbff', cue: 'transmute' }],
      ['Roar', 'howl', 'roar', 'echo', 'Pin the approach with a bellow and a pressure wave.', { hold: 2.4, color: '#ffca79', impact: 'pressure' }],
      ['Attack Titan', 'transform', 'shift', 'titan', 'Transform in a bolt of lightning and drive a fist down the lane.', { form: 'attack', rest: 1.41, color: '#fccc7f' }],
    ],
  },
  {
    id: 'mikasa-ackerman', name: 'Mikasa Ackerman', color: '#ee6373',
    skill: 'Ackerman instinct', note: 'Scout · Shiganshina',
    attacks: [
      ['Crossed Blades', 'twin', 'blades', 'blades', 'Alternate paired blades with a crossing finisher.', { impact: 'ringsteel' }],
      ['Wire Approach', 'grapple', 'hook', 'grapple', 'Fire a low hook and close quickly.'],
      ['Red Scarf', 'flash', 'scarf', 'ribbon', 'Mark a sudden change of speed with a crimson trail.', { color: '#ff375a' }],
      ['Thunder Spears', 'fire', 'spear', 'thunderspear', 'Send a pair of explosive spears into a close formation.', { count: 2, cue: 'wire', color: '#ffda79' }],
      ['Ackerman Rush', 'corkscrew', 'rush', 'waltz', 'Use both lines to corkscrew through the opening.', { color: '#ffbf91' }],
    ],
  },
  {
    id: 'armin-arlert', name: 'Armin Arlert', color: '#73dfff',
    skill: 'Scout tactician', note: 'Scout · Tactician',
    attacks: [
      ['Scout Drill', 'twin', 'blades', 'blades', 'Maintain spacing with two short cuts and a cross.'],
      ['Signal Round', 'toss', 'flare', 'flareGun', 'Mark the formation with green smoke.', { color: '#64edac', hold: 1.7 }],
      ['Tactical Withdrawal', 'grapple', 'rescue', 'grapple', 'Reach a fallen resident and help them up.', { color: '#b4f6ce', mend: 70 }],
      ['Steam Release', 'spread', 'steam', 'fog', 'Push scalding steam out in a short radius.', { color: '#ffe3c7', hold: 2.7, impact: 'pressure' }],
      ['Colossal Titan', 'transform', 'shift', 'titan', 'A searing transformation sends a blast across the ground.', { form: 'colossal', color: '#ffbe76', radius: 8.2, rest: 1.59 }],
    ],
  },
  {
    id: 'levi-ackerman', name: 'Levi Ackerman', color: '#b2daea',
    skill: 'Special Operations', note: 'Captain · Special Operations',
    attacks: [
      ['Reverse Grip', 'twin', 'blades', 'cleavers', 'Use both blades in a series of quick, close cuts.', { impact: 'ringsteel' }],
      ['Hook Turn', 'grapple', 'hook', 'grapple', 'Use a short line to round the flank.', { dash: 6.8, wind: 0.48 }],
      ['Nape Cut', 'draw', 'nape', 'narrowfang', 'Cross the target with a precise high cut.'],
      ['Spinning Slash', 'spin', 'reel', 'windwheel', 'Reel in tight and carve a circle with both blades.', { count: 6 }],
      ['Spiral Assault', 'corkscrew', 'spiral', 'waltz', 'Tuck into two fast rotations and open the blades on landing.', { color: '#b7efff' }],
    ],
  },
  {
    id: 'erwin-smith', name: 'Erwin Smith', color: '#efca7b',
    skill: 'Survey Corps commander', note: 'Commander · Survey Corps',
    attacks: [
      ['Command Blade', 'sword', 'blades', 'sword', 'Lead with one sword and cross on the return.'],
      ['Green Signal', 'toss', 'flare', 'flareGun', 'Mark the route with a green smoke signal.', { color: '#52db77', hold: 1.51 }],
      ['Rally the Line', 'spread', 'rally', 'blessing', 'Rally fallen residents in reach.', { color: '#ffeca6', mend: 100 }],
      ['Forward Order', 'grapple', 'hook', 'grapple', 'Fire both anchors and close from the front.'],
      ['Cavalry Charge', 'rush', 'charge', 'hawk', 'Charge ahead in the center of converging wake lines.', { dash: 8.6, range: 11, radius: 5.23, wind: 0.76 }],
    ],
  },
  {
    id: 'hange-zoe', name: 'Hange Zoe', color: '#f8ad63',
    skill: 'Titan research', note: 'Section commander · Survey Corps',
    attacks: [
      ['Field Blades', 'twin', 'blades', 'blades', 'Alternate the two survey blades at close range.'],
      ['Capture Line', 'pull', 'snare', 'wire', 'Cross the cables around a moving target.', { hold: 2.1, count: 4, size: 0.019, color: '#a6bed7' }],
      ['Observation Flare', 'toss', 'flare', 'flareGun', 'Mark an area with orange signal smoke.', { hold: 1.6, color: '#fd8747' }],
      ['Thunder Spear', 'fire', 'spear', 'thunderspear', 'Launch one spear and trigger its explosive tip.', { count: 1, cue: 'wire' }],
      ['Demolition Volley', 'rain', 'salvo', 'broadside', 'Stagger explosive impacts along a wide line.', { count: 5, cue: 'wire', color: '#ffd287' }],
    ],
  },
  {
    id: 'jean-kirstein', name: 'Jean Kirstein', color: '#c7d6f8',
    skill: 'Maneuver specialist', note: 'Cadet · Trost District',
    attacks: [
      ['Cadet Guard', 'twin', 'blades', 'blades', 'Move from two guarded cuts into a crossing sweep.'],
      ['Anchor Pivot', 'grapple', 'hook', 'grapple', 'Lock a wire early and swing through the approach.'],
      ['Gas Burst', 'flash', 'boost', 'gas', 'Spend a short burst of gas to cover open space.', { impact: 'pressure', color: '#bbfaff' }],
      ['Thunder Spear', 'fire', 'spear', 'thunderspear', 'Release an explosive spear after a short brace.', { cue: 'wire', color: '#ffb468' }],
      ['Squad Advance', 'corkscrew', 'rush', 'hawk', 'Cut a path and help fallen residents at the landing point.', { mend: 78, color: '#94eddd' }],
    ],
  },
  {
    id: 'reiner-braun', name: 'Reiner Braun', color: '#e7ac68',
    skill: 'Armored Titan', note: 'Warrior · 104th Cadet Corps',
    attacks: [
      ['Warrior’s Guard', 'fists', 'strike', 'fists', 'Attack from a close, compact boxing stance.', { high: 1.18 }],
      ['Body Check', 'rush', 'rush', 'shield', 'Drive forward behind a lowered shoulder.', { cue: 'cloth', impact: 'pressure' }],
      ['Hardened Guard', 'ward', 'guard', 'stoneskin', 'Hold a position behind the crossed arms.', { hold: 1.7 }],
      ['Armored Slam', 'heavy', 'quake', 'earth', 'Finish a two-handed strike with a ring of fractured stone.', { color: '#ec9e6b' }],
      ['Armored Titan', 'transform', 'shift', 'titan', 'Lower plated shoulders and rush through the marked space.', { form: 'armored', color: '#ffd486', rest: 1.53 }],
    ],
  },
  {
    id: 'annie-leonhart', name: 'Annie Leonhart', color: '#89ceee',
    skill: 'Female Titan', note: 'Cadet · Military Police',
    attacks: [
      ['Cadet Kicks', 'kicks', 'kick', 'moonheel', 'Chain a shin kick, a roundhouse and a high kick.'],
      ['Counterthrow', 'riposte', 'counter', 'shield', 'Redirect the approach and step into the opening.', { impact: 'punch', hold: 1.24 }],
      ['Heel Drop', 'highKick', 'heel', 'heel', 'Bring the heel across at head height.'],
      ['Crystal Hardening', 'ward', 'harden', 'crystal', 'Encase the space ahead in hard crystal.', { color: '#b9dfff', hold: 1.89 }],
      ['Female Titan', 'transform', 'shift', 'titan', 'Transform, turn the shoulder and deliver a straight punch.', { form: 'female', color: '#8ed7ff', rest: 1.38 }],
    ],
  },
]
