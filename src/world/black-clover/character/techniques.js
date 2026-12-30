// Click, Q, E, Z, X. Each row pairs a motion with an effect, icon and hint.
export const techniques = [
  {
    id: 'asta', name: 'Asta', color: '#ee493d',
    skill: 'Anti Magic', note: 'Anti Magic · Black Bulls',
    attacks: [
      ['Iron Blade', 'sword', 'ironBlade', 'sword', 'Swing the broad Demon-Slayer Sword and finish with a heavy cleave.', { size: 1.81 }],
      ['Black Slash', 'moonCut', 'blackSlash', 'fangMoon', 'Hurl a red-edged crescent of Anti Magic.', { hand: 'tip', dark: 1 }],
      ['Black Hurricane', 'cyclone', 'blackHurricane', 'typhoon', 'Spin the broad sword inside a rising vortex.'],
      ['Black Meteorite', 'grapple', 'blackMeteor', 'meteor', 'Unfold one dark wing and rush into an overhead strike.', { cue: 'rumble', impact: 'boom' }],
      ['Black Divider', 'cleaverDrop', 'divider', 'blades', 'Enlarge the blade with Anti Magic and bring it down.', { hand: 'tip', radius: 6.53 }],
    ],
  },
  {
    id: 'yuno-grinberryall', name: 'Yuno Grinberryall', color: '#93f7b1',
    skill: 'Wind Magic', note: 'Wind Magic · Golden Dawn',
    attacks: [
      ['Wind Blades', 'bolts', 'breeze', 'wind', 'Send quick blades of wind along the hands.'],
      ['Towering Tornado', 'raise', 'tornado', 'gale', 'Lift loose leaves in a tall spiral over the target.'],
      ['Spirit Dive', 'unfold', 'sylph', 'wingIcon', 'Take in the wind spirit and open a green wing.'],
      ['Spirit Storm', 'beam', 'spiritStorm', 'ki', 'Drive a rotating stream of compressed wind forward.'],
      ['Spirit of Zephyr', 'swordDance', 'zephyr', 'sword', 'Shape wind into a blade and sweep the space ahead.'],
    ],
  },
  {
    id: 'noelle-silva', name: 'Noelle Silva', color: '#76d7ff',
    skill: 'Water Magic', note: 'Water Magic · Black Bulls',
    attacks: [
      ['Water Bullets', 'bolts', 'drops', 'tide', 'Cast a rising sequence of water globes.'],
      ['Sea Dragon’s Lair', 'ward', 'lair', 'shield', 'Surround nearby allies with spiraling water that checks an enemy.', { hold: 1.81 }],
      ['Sea Dragon’s Cradle', 'script', 'cradle', 'whirlpool', 'Enclose the target in a swirling sphere of water.', { hold: 3.14 }],
      ['Sea Dragon’s Roar', 'beam', 'roar', 'dragon', 'Launch a dragon of water from the extended hands.', { wind: 0.81, fly: 0.61, cue: 'stroke', impact: 'splash' }],
      ['Valkyrie Dress', 'grapple', 'valkyrie', 'spear', 'Charge in water armor with a rotating lance and trailing fins.', { wind: 0.86, radius: 5.34, cue: 'stroke', impact: 'splash' }],
    ],
  },
  {
    id: 'yami-sukehiro', name: 'Yami Sukehiro', color: '#a998eb',
    skill: 'Dark Magic', note: 'Captain · Black Bulls',
    attacks: [
      ['Dark Katana', 'sword', 'yamiBlade', 'katana', 'Draw a shadow along the edge during four close cuts.'],
      ['Lightless Slash', 'cut', 'shadowCut', 'fangMoon', 'Send a narrow wave of darkness across the ground.', { hand: 'tip', dark: 1 }],
      ['Black Hole', 'pull', 'hole', 'voidMouth', 'Draw loose debris and opponents toward one dark point.', { hold: 2.33, radius: 3.82 }],
      ['Death Thrust', 'draw', 'thrust', 'piercer', 'Compress a short burst of force into the sword thrust.', { hand: 'tip' }],
      ['Dimension Slash', 'moonCut', 'rupture', 'rift', 'Cut a bright seam through a long sheet of darkness.', { hand: 'tip', wind: 1.04, fly: 0.49, radius: 6.28, dark: 1 }],
    ],
  },
  {
    id: 'luck-voltia', name: 'Luck Voltia', color: '#6fe8ff',
    skill: 'Lightning Magic', note: 'Lightning Magic · Black Bulls',
    attacks: [
      ['Electric Jab', 'fists', 'electric', 'fists', 'Spark across the knuckles at contact.'],
      ['Thunder God\'s Boots', 'wheel', 'boots', 'kick', 'Cross a gap with an electrified turning kick.', { impact: 'zap' }],
      ['Thunder God\'s Gloves', 'rush', 'claw', 'wildclaw', 'Lunge with sharp lightning around both hands.', { impact: 'thunder' }],
      ['Thunderclap Crumbling Orb', 'bolt', 'ballLightning', 'thunderclap', 'Fire a concentrated ball of crackling lightning.'],
      ['Thunder Fiend', 'chargeShield', 'lightningBody', 'thundergod', 'Envelop the body in lightning and crash through the target.', { dash: 6.51, radius: 5.23, wind: 0.9, cue: 'zap', impact: 'thunder' }],
    ],
  },
  {
    id: 'magna-swing', name: 'Magna Swing', color: '#ff8841',
    skill: 'Fire Magic', note: 'Fire Magic · Black Bulls',
    attacks: [
      ['Fireball Pitch', 'shots', 'pitch', 'fireball', 'Pitch quick fireballs in succession.', { cue: 'blaze' }],
      ['Exploding Fireball', 'toss', 'explosive', 'meteor', 'Pitch a larger ball on a high arc and burst it on landing.', { cue: 'blaze', impact: 'boom' }],
      ['Vanishing Fireball', 'curveBall', 'vanishPitch', 'blinkIcon', 'Hide the pitch halfway through its flight and flare at contact.'],
      ['Prison Death Scattershot', 'fanPitch', 'scattershot', 'volleyFire', 'Fan fireballs out and bring them down from above.'],
      ['Soul Chain Deathmatch', 'chainCast', 'chain', 'anchor', 'Lock a target into a heated chain duel and halt its movement.', { hold: 4.42 }],
    ],
  },
  {
    id: 'mimosa-vermillion', name: 'Mimosa Vermillion', color: '#9fe676',
    skill: 'Plant Magic', note: 'Plant Magic · Golden Dawn',
    attacks: [
      ['Vine Tips', 'bolts', 'vine', 'bramble', 'Extend a bud from the palm with each gesture.'],
      ['Magic Flower Guidepost', 'script', 'chart', 'leafGuide', 'Unfurl a leaf chart and mark the surrounding space.', { hold: 1.69 }],
      ['Dream-Healing Flower Cradle', 'rest', 'cradleBloom', 'bloom', 'Grow a bed of petals that heals and revives nearby allies.', { mend: 100 }],
      ['Magic Cannon Flower', 'beam', 'blossomCannon', 'seeds', 'Open a large bloom and fire a concentrated beam from its center.'],
      ['Princess-Healing Flower Robe', 'spread', 'robe', 'blessing', 'Cast a wide mantle of flowers over the wounded.', { mend: 100, radius: 6.21 }],
    ],
  },
  {
    id: 'julius-novachrono', name: 'Julius Novachrono', color: '#ffdf80',
    skill: 'Time Magic', note: 'Wizard King · Clover Kingdom',
    attacks: [
      ['Clock Hand', 'bolts', 'seconds', 'clockFace', 'Send golden ticks forward like the hands of a clock.'],
      ['Chrono Stasis', 'ward', 'stasis', 'still', 'Hold a nearby threat inside a suspended clock face.', { hold: 2.92 }],
      ['Chrono Anastasis · Rewind', 'rest', 'rewind', 'echo', 'Run a dial backwards to restore nearby allies.', { mend: 100 }],
      ['Chrono Stasis · Grigora', 'script', 'hourglass', 'crystal', 'Trap a distant target in a tightening sphere of time.', { hold: 3.73 }],
      ['Chrono Anastasis', 'skyCast', 'timeSky', 'sunLens', 'Open a giant dial overhead and suspend movement across the field.', { hold: 5.94, overhead: 1, radius: 7.81, cue: 'chime', impact: 'pressure' }],
    ],
  },
  {
    id: 'nacht-faust', name: 'Nacht Faust', color: '#9783db',
    skill: 'Shadow Magic', note: 'Vice-captain · Black Bulls',
    attacks: [
      ['Shadow Talons', 'claws', 'shadeClaws', 'wildclaw', 'Draw pointed trails from three sweeping claw strikes.'],
      ['Shadow Corridor', 'vanish', 'corridor', 'shade', 'Enter one shadow and emerge from another.'],
      ['Dark Prison Hunting Ground', 'handSign', 'hunting', 'voidMouth', 'Cover the ground in shadow and bind movement inside.', { hold: 3.83 }],
      ['Devil Union · Canis', 'pounce', 'canis', 'hound', 'Rush with two flanking shadows and a rising bite.', { cue: 'rumble', impact: 'slash' }],
      ['Devil Union · Equus', 'smash', 'equus', 'hoof', 'Strike the ground with a pair of armored shadow hooves.'],
    ],
  },
  {
    id: 'vanessa-enoteca', name: 'Vanessa Enoteca', color: '#ff86b9',
    skill: 'Thread Magic', note: 'Thread Magic · Black Bulls',
    attacks: [
      ['Spindle', 'bolts', 'threads', 'strings', 'Cast a fan of fine threads from the fingertips.'],
      ['Thread Binding', 'clasp', 'tie', 'net', 'Loop several strands around the target and bind it.', { hold: 2.41 }],
      ['Thread Swing', 'grapple', 'threadSwing', 'wire', 'Catch a distant point and follow the thread into a kick.', { impact: 'slash' }],
      ['Thread Web', 'script', 'web', 'hexagon', 'Weave a broad hexagonal snare in front of the target.', { hold: 3.54 }],
      ['Red Thread of Fate', 'ritual', 'rouge', 'catStep', 'Call the red cat to unwind harm and bring nearby allies back.', { mend: 100, range: 6, fly: 0, radius: 6.17 }],
    ],
  },
]
