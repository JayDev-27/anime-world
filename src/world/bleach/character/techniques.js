// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'ichigo-kurosaki', name: 'Ichigo Kurosaki', color: '#75cdff',
    skill: 'Zangetsu', note: 'Substitute Soul Reaper · Karakura Town',
    attacks: [
      ['Broad Edge', 'sword', 'slice', 'katana', 'Drive the long edge through a four-beat sword combination.', { size: 1.61 }],
      ['Getsuga Tenshō', 'moonCut', 'fang', 'fangMoon', 'Sweep a crescent of spiritual pressure into the space ahead.', { hand: 'tip' }],
      ['Flash Step', 'vanish', 'flashCut', 'blinkIcon', 'Cross the gap and slash from a new angle.'],
      ['Black Getsuga', 'cut', 'blackMoon', 'eclipse', 'Release a dark, red-edged crescent through the target.', { color: '#df2748', hand: 'tip', dark: 1 }],
      ['Bankai · Tensa Zangetsu', 'swordDance', 'tensa', 'blades', 'Gather a dark mantle, then dash through a flurry of compressed slashes.', { color: '#ef434f', dash: 7.4, radius: 5.73, wind: 1.16 }],
    ],
  },
  {
    id: 'rukia-kuchiki', name: 'Rukia Kuchiki', color: '#b8f2ff',
    skill: 'Sode no Shirayuki', note: 'Lieutenant · Thirteenth Division',
    attacks: [
      ['White Ribbon', 'sword', 'whiteCut', 'sword', 'Trace a ribbon of frost along the sword.'],
      ['First Dance · Tsukishiro', 'script', 'moonIce', 'moonheel', 'Draw a white circle and freeze the space above it.', { hold: 2.51 }],
      ['Next Dance · Hakuren', 'beam', 'snowGust', 'cloudsea', 'Send a blast of snow along the blade.', { hand: 'tip', cue: 'crystal' }],
      ['Third Dance · Shirafune', 'blade', 'whiteBlade', 'crystal', 'Extend the blade in a long thrust of ice.', { hand: 'tip', reach: 2.61 }],
      ['Bankai · Hakka no Togame', 'iceCrown', 'frozenBloom', 'snowSix', 'Spread frozen flowers in a wide, binding field.', { hold: 4.6 }],
    ],
  },
  {
    id: 'renji-abarai', name: 'Renji Abarai', color: '#ef684b',
    skill: 'Zabimaru', note: 'Lieutenant · Sixth Division',
    attacks: [
      ['Serrated Edge', 'sword', 'slice', 'segmented', 'Reverse the toothed edge through a series of quick cuts.', { size: 1.43 }],
      ['Howl · Zabimaru', 'flick', 'extend', 'whip', 'Unfold the segmented blade and snap it back.', { hand: 'tip', cue: 'wire', impact: 'ringsteel', fly: 0.44 }],
      ['Higa Zekkō', 'rain', 'teeth', 'shardsIcon', 'Split the weapon into teeth that descend from different angles.', { cue: 'ringsteel' }],
      ['Hihiō Zabimaru', 'command', 'baboonFang', 'dragon', 'Whip a jointed skeletal jaw out in a long curve.', { cue: 'rumble', impact: 'boom' }],
      ['Sōō Zabimaru', 'cleaverDrop', 'kingBite', 'devour', 'Close the jaws of the weapon on the landing point.'],
    ],
  },
  {
    id: 'uryu-ishida', name: 'Uryu Ishida', color: '#63edff',
    skill: 'Spirit bow', note: 'Quincy · Karakura Town',
    attacks: [
      ['Heilig Pfeil', 'arrows', 'arrows', 'bowShot', 'Draw quick spirit arrows and end with a double shot.', { hand: 'off', bow: 1 }],
      ['Hirenkyaku', 'vanish', 'quincyStep', 'blinkIcon', 'Ride a trail of reishi and leave an arrow at the landing point.', { bow: 1 }],
      ['Seele Schneider', 'longbow', 'schneider', 'piercer', 'Draw a spinning spirit blade and fire it as an arrow.', { hand: 'off', bow: 1 }],
      ['Licht Regen', 'archRain', 'lightRain', 'rainArrows', 'Lift the bow and rain arrows over a broad area.', { hand: 'off', bow: 1 }],
      ['Sprenger', 'ritual', 'sprenger', 'spiritBow', 'Place five spirit blades at the points of a trap and detonate the seal.', { bow: 1, hand: 'off', impact: 'thunder' }],
    ],
  },
  {
    id: 'orihime-inoue', name: 'Orihime Inoue', color: '#ffc774',
    skill: 'Shun Shun Rikka', note: 'Shun Shun Rikka · Karakura Town',
    attacks: [
      ['Winged Sparks', 'bolts', 'blossoms', 'whitePetal', 'Send out small glints from the two flower clips.'],
      ['Santen Kesshun', 'ward', 'triangle', 'triGuard', 'Set three spirits at the corners of a protective barrier.', { hold: 2.47 }],
      ['Sōten Kisshun', 'rest', 'restore', 'blessing', 'Weave a healing space between two spirits and lift fallen friends.', { mend: 100 }],
      ['Koten Zanshun', 'focus', 'tsubaki', 'wingIcon', 'Direct a single spirit across the target in a slicing line.', { color: '#ff846b', impact: 'slash' }],
      ['Shiten Kōshun', 'spread', 'repel', 'shield', 'Unfold a four-spirit shield and send out a shock wave.'],
    ],
  },
  {
    id: 'yasutora-sado', name: 'Yasutora Sado (Chad)', color: '#f24794',
    skill: 'Brazo de Gigante', note: 'Fullbringer · Karakura Town',
    attacks: [
      ['Heavy Hands', 'fists', 'giants', 'fists', 'Lead with the reinforced arm and finish with a rising blow.'],
      ['El Directo', 'palm', 'direct', 'ki', 'Drive a concentrated pulse of energy straight ahead.'],
      ['Brazo Derecho del Gigante', 'chargeShield', 'giantGuard', 'shield', 'Brace the black right arm and charge the threat.', { hold: 2.1 }],
      ['Brazo Izquierdo del Diablo', 'heavy', 'devilArm', 'clawkick', 'Coat the left fist in pale armor and break through at close range.', { hand: 'off', color: '#fff1e7' }],
      ['La Muerte', 'rush', 'muerte', 'shadowGame', 'Punch a spectral imprint into the air behind the target.', { hand: 'off', color: '#efddd7', radius: 5.8, wind: 0.83, impact: 'thunder' }],
    ],
  },
  {
    id: 'kisuke-urahara', name: 'Kisuke Urahara', color: '#fa5167',
    skill: 'Benihime', note: 'Shopkeeper · Karakura Town',
    attacks: [
      ['Cane Sword', 'sword', 'slice', 'katana', 'Draw short, precise strokes with the concealed sword.'],
      ['Nake · Benihime', 'cut', 'crimsonArc', 'fangMoon', 'Project a narrow crimson wave from the sword.', { hand: 'tip' }],
      ['Chikasumi no Tate', 'ward', 'bloodScreen', 'shield', 'Raise a red screen and interrupt nearby threats.', { hold: 1.73 }],
      ['Shibari · Benihime', 'clasp', 'redNet', 'net', 'Pin the target in a knotted field of red energy.', { hand: 'tip', hold: 2.91 }],
      ['Hiasobi · Juzutsunagi', 'ritual', 'fireNet', 'fireball', 'Scatter fire along a crimson net and burst its anchors in sequence.', { hand: 'tip', impact: 'boom' }],
    ],
  },
  {
    id: 'yoruichi-shihoin', name: 'Yoruichi Shihoin', color: '#d59aff',
    skill: 'Shunpo and Hakuda', note: 'Flash Goddess · Former Second Division',
    attacks: [
      ['Hakuda', 'kicks', 'kick', 'kick', 'Chain three close kicks with increasing height.'],
      ['Shunpo', 'vanish', 'cat', 'catStep', 'Disappear in feline form and return with a swift heel.'],
      ['Raiōken', 'rush', 'thunderFist', 'fists', 'Advance with a stream of lightning-fast punches.', { cue: 'zap', impact: 'thunder' }],
      ['Shunkō', 'unfold', 'shunko', 'thunderclap', 'Gather lightning over the shoulders and arms, then burst outward.', { color: '#e3fcff' }],
      ['Raijin Senkei', 'pounce', 'raijin', 'thundergod', 'Leap forward under a crown of lightning and discharge it on landing.', { color: '#9987ff', radius: 5.93, cue: 'zap', impact: 'thunder' }],
    ],
  },
  {
    id: 'byakuya-kuchiki', name: 'Byakuya Kuchiki', color: '#ffa0c9',
    skill: 'Senbonzakura', note: 'Captain · Sixth Division',
    attacks: [
      ['Petal Edge', 'sword', 'petalEdge', 'katana', 'Guide the sword through four petal-streaked cuts.'],
      ['Scatter · Senbonzakura', 'script', 'scatterPetals', 'blossom', 'Break the blade into a pink stream of cutting petals.', { hand: 'tip' }],
      ['Senbonzakura Kageyoshi', 'rain', 'parade', 'blades', 'Raise two ranks of blades and scatter their edges.'],
      ['Gōkei', 'clasp', 'petalPrison', 'whirlpool', 'Enclose the target in an inward spiral of petals.', { hold: 3.34 }],
      ['Senkei', 'veil', 'senkei', 'cathedral', 'Build a circular gallery of blades around the target and close in.'],
    ],
  },
  {
    id: 'toshiro-hitsugaya', name: 'Toshiro Hitsugaya', color: '#74d8fc',
    skill: 'Hyōrinmaru', note: 'Captain · Tenth Division',
    attacks: [
      ['Frost Edge', 'sword', 'whiteCut', 'katana', 'Send small chips of ice from the point of the sword.'],
      ['Hyōrinmaru', 'cut', 'iceDragon', 'dragon', 'Shape a long dragon out of ice along the path of the cut.', { hand: 'tip', fly: 0.55 }],
      ['Ryūsenka', 'draw', 'iceCross', 'crystal', 'Strike through the center of a cross of ice.'],
      ['Hyōten Hyakkasō', 'rain', 'iceFlowers', 'snowSix', 'Bring down a snowfall that blossoms into freezing flowers.', { hold: 3.23 }],
      ['Daiguren Hyōrinmaru', 'iceCrown', 'iceWings', 'wingIcon', 'Unfold paired wings and release a sweeping frost storm.'],
    ],
  },
  {
    id: 'kenpachi-zaraki', name: 'Kenpachi Zaraki', color: '#ffd055',
    skill: 'Nozarashi', note: 'Captain · Eleventh Division',
    attacks: [
      ['Jagged Edge', 'sword', 'slice', 'katana', 'Combine wide sword swings with a heavy returning stroke.', { size: 1.68 }],
      ['Reiatsu', 'unfold', 'intimidate', 'pressureMark', 'Overwhelm close targets with a wave of spiritual pressure.', { hold: 1.83 }],
      ['Kendō · Ryōdan', 'heavy', 'ryodan', 'sword', 'Set both hands near the hilt and commit to a downward cut.', { wind: 0.78, radius: 4.47 }],
      ['Drink · Nozarashi', 'cleaverDrop', 'splitStone', 'boulder', 'Leap with a colossal cutting edge and split the ground.'],
      ['Bankai', 'swordDance', 'rampage', 'wildclaw', 'Tear forward in a storm of red pressure and jagged cuts.', { color: '#ed3c3b', radius: 6.27, impact: 'thunder' }],
    ],
  },
  {
    id: 'shunsui-kyoraku', name: 'Shunsui Kyoraku', color: '#dc7d9d',
    skill: 'Katen Kyōkotsu', note: 'Head Captain · First Division',
    attacks: [
      ['Twin Blades', 'twin', 'twinPetals', 'blades', 'Stagger the reach of the short and long swords.'],
      ['Bushōgoma', 'spin', 'windGame', 'typhoon', 'Spin the paired blades into two whirling winds.'],
      ['Kageoni', 'vanish', 'shadowGame', 'shade', 'Vanish into a pool of shadow and strike from the dark.', { color: '#8652ac' }],
      ['Takaoni', 'split', 'highGame', 'risingdust', 'Take the high ground with a jumping double cut.'],
      ['Karamatsu Shinjū', 'veil', 'curtain', 'shadowGame', 'Dim the stage, raise a shadow tide and close a thread of light.', { color: '#955eb8', wind: 1.14, radius: 7.13 }],
    ],
  },
]
