import { CylinderGeometry, Mesh, MeshLambertNodeMaterial } from 'three/webgpu'
import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { chain } from '../../../shared/combat/chain.js'
import { familiar } from '../../../shared/combat/familiar.js'
import { reachingHand } from '../../../shared/combat/hand.js'
import { craft } from '../../../shared/combat/workshop.js'
import { musicianSkull } from './musician.js'
import { heavy, fluff, horns } from './doctor-forms.js'

const bronze = 0x965526, steel = 0x617690, dark = 0x161f43, gold = 0xffc944, white = 0xfff7d7
const cloud = familiar((joint, part) => {
  const center = joint(), nodes = []
  for (let i = 0; i < 15; i++) {
    const a = i * tau / 15, x = 821 * Math.sin(a), z = 532 * Math.cos(a)
    const blob = joint(center, x, 141 * Math.cos(a * 6), z)
    const p = part(blob), scale = 1 + Math.sin(3 * a) * 0.15
    p.ball(tone(0x48516c, scale), [0, 0, 0], [454, 472 * scale, 471], null, 16)
    p.ball(tone(0x8688a5, scale), [57, 174, -35], [337, 391, 419], null, 14)
    nodes.push({ blob, a })
  }
  part(center).ball(0x525576, [0, 7, 0], [929, 649, 793], null, 20)
  return (age) => {
    for (const { blob, a } of nodes) {
      blob.position.y = 0.116 * Math.cos(a * 6 + 5.7 * age)
      blob.scale.setScalar(1 + Math.sin(age * 6.28 + a) * 0.12)
    }
  }
}, 0x100d1a)

const medkit = familiar((joint, part) => {
  const base = joint(), lid = joint(base, 0, 178, 121)
  const shell = part(base), cover = part(lid)
  shell.box(0x605445, [0, 86, 0], [427, 197, 271], 37)
  shell.box(0x853037, [0, 155, 0], [429, 24, 275], 7)
  for (const s of sides) {
    shell.box(bronze, [s * 153, 91, 0], [36, 187, 277], 7)
    shell.box(gold, [s * 153, 144, -141], [43, 52, 7], 4)
  }
  for (let i = 0; i < 5; i++) {
    const x = i * 67 - 134
    shell.loft(i === 2 ? 0x53ac87 : white, [[177, 29, 28, x], [265, 29, 28, x],
      [284, 17, 17, x], [301, 17, 17, x]], 14)
    shell.loft(0xaf4846, [[294, 21, 21, x], [315, 21, 21, x]], 14)
  }
  cover.box(0x784832, [0, 52, -123], [427, 133, 275], 31)
  cover.box(white, [0, 21, -128], [335, 79, 221], 19)
  for (const side of sides) cover.box(0xdb4849, [0, -21, -128],
    side > 0 ? [54, 13, 176] : [176, 13, 54])
  return (open) => { lid.rotation.x = 1.83 * open }
}, 0x1a110a)

const wolf = familiar((joint, part) => {
  const neck = joint(), jaw = joint(neck, 0, -97, 102)
  const p = part(neck), low = part(jaw)
  p.ball(0x327c62, [0, 41, 0], [548, 486, 499], null, 18)
  p.tube(0xbacf51, [[0, 149, 37, 361, 179], [0, 56, 608, 228, 104], [0, 58, 802, 131, 74]],
    1, 12, { axis: [1, 0, 0] })
  p.ball(dark, [0, 107, 814], [139, 78, 87])
  low.tube(0x67a548, [[0, 0, -56, 299, 117], [0, -59, 633, 181, 58]], 1, 11, { axis: [1, 0, 0] })
  for (const s of sides) {
    p.tress(0x90be57, [[s * 298, 212, -13, 196, 127], [s * 411, 437, -19, 142, 91],
      [s * 582, 844, -107, 3, 3]])
    p.ball(gold, [s * 241, 206, 387], [94, 49, 55], [0, s * 0.39, s * 0.45])
    for (let i = 0; i < 6; i++) {
      const z = 278 + 81 * i, height = i === 4 ? 209 : 99
      p.tube(white, [[s * (278 - i * 19), -18, z, 47], [s * (263 - i * 18), -height, z, 2]])
      low.tube(white, [[s * (249 - i * 14), -12, z - 69, 39], [s * (238 - i * 14), height * 0.81, z - 63, 3]])
      const y = 467 - i * 177
      p.tress(tone(0x5bb954, 1.17 - 0.076 * i), [[s * 342, y * 0.71, 63, 187, 93],
        [s * 531, y, -297, 207, 123], [s * 414, y * 0.44 + 61, -1012, 4, 4]])
    }
  }
  return (bite) => {
    jaw.rotation.x = 0.83 * (1 - bite)
    neck.rotation.x = -0.37 * (1 - bite)
  }
}, 0x1c2814)

const skull = craft(({ ball, block }) => {
  for (let i = 0; i < 13; i++) {
    const a = tau * i / 13
    ball(i % 2 ? 0xf48031 : 0xe66a25, [0.34, 0.35, 0.32], [Math.sin(a) * 0.65, 0.18 + Math.cos(a) * 0.51, 0])
  }
  ball(0xff9141, [0.78, 0.63, 0.46], [0, 0.21, 0], 18)
  for (const s of sides) {
    for (const sign of sides)
      ball(0x742531, [0.201, 0.23, 0.17], [0.36 * s, 0.21, 0.349 * sign])
    ball(0xa83926, [0.096, 0.13, 0.084], [0, -0.12, 0.39 * s])
  }
  for (const x of [-0.34, -0.12, 0.12, 0.34]) block(0xffc865, [0.17, 0.36, 0.34], [x, -0.55, 0])
})

const missile = craft(({ block, rod, hoop }) => {
  rod(steel, 0.082, [0, 0, -0.21], [0, 0, 0.17], 16)
  for (const z of [-0.21, -0.14, -0.07]) hoop(dark, 0.089, 0.019, [0, 0, z])
  block(0xd73429, [0.297, 0.312, 0.207], [0, 0, 0.045])
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 0.074
    block(0xbf3536, [0.281, 0.066, 0.124], [0, y, 0.14])
    block(0xe55254, [0.025, 0.051, 0.087], [0.14, y, 0.13])
  }
  block(0xe34237, [0.179, 0.119, 0.134], [0.037, -0.187, 0.064])
})

const note = craft(({ ball, rod }) => {
  ball(0xa88ee9, [0.134, 0.086, 0.058], [0, 0, 0])
  rod(0xf7cbff, 0.019, [0.105, 0, 0], [0.105, 0.503, 0])
  rod(0xd294eb, 0.039, [0.105, 0.503, 0], [0.266, 0.422, 0])
  rod(0xd294eb, 0.041, [0.266, 0.422, 0], [0.312, 0.29, 0], 9, 0.007)
})

function apparition() {
  const specter = familiar((joint, part) => {
    const face = joint()
    musicianSkull(part(face), { crown: true })
    const tail = []
    let last = face
    for (let i = 0; i < 9; i++) {
      const bone = joint(last, 0, -81, i ? 0 : 27)
      const radius = 49 - i * 5.3
      part(bone).tube(0x54dbb6, [[0, 11, 0, radius], [0, -92, 0, radius * 0.9]], 1, 11)
      tail.push(bone)
      last = bone
    }
    return (age) => {
      face.rotation.z = 0.21 * Math.sin(age * 7.3)
      for (let i = 0; i < tail.length; i++)
        tail[i].rotation.set(0.13 * Math.cos(age * 5.4 - i * 0.61), 0, 0.27 * Math.sin(age * 9 - i * 0.81))
    }
  }, 0x176b54)()
  specter.traverse((m) => {
    if (m.material) Object.assign(m.material, { transparent: true, opacity: 0.74, depthWrite: false })
  })
  return specter
}

function rubberHand(color) {
  const hand = reachingHand(color)
  const fore = new Mesh(
    new CylinderGeometry(0.072, 0.048, 1, 18).rotateX(Math.PI / 2),
    new MeshLambertNodeMaterial({ color }),
  )
  hand.add(fore)
  // A thicker wrist on the giant strike still starts at a human elbow.
  const base=fore.geometry.attributes.position
  const tapered=base.clone()
  for(let i=0;i<base.count;i++)if(base.getZ(i)<0){
    tapered.setXY(i,base.getX(i)*.09,base.getY(i)*.09)
  }
  fore.geometry.morphAttributes.position=[tapered]
  fore.updateMorphTargets()
  hand.fore = fore
  return hand
}

export const gear = {
  items: {
    'rubber-hand': () => rubberHand(0xf4b178),
    'rubber-haki': () => rubberHand(0x311c32),
    'storm-crest': cloud, 'seed-wolf': wolf, 'seed-skull': skull,
    'fur-guard': fluff, 'island-case': medkit, 'new-horns': horns, 'heavy-hoof': heavy,
    'bloom-palm': () => reachingHand(0xefac93),
    'ink-palm': () => reachingHand(0x45275e),
    'wrist-rocket': missile, 'wrist-chain': chain(steel, 0xb5ebff, 0x0a141f),
    'silent-note': note, 'sea-soul': apparition,
  },
  bags: {
    'monkey-d-luffy': [...Array(4).fill('rubber-hand'), 'rubber-haki'],
    nami: ['storm-crest'],
    usopp: ['seed-wolf', 'seed-skull'],
    'tony-tony-chopper': ['fur-guard', 'island-case', 'new-horns', 'heavy-hoof'],
    'nico-robin': [...Array(8).fill('bloom-palm'), ...Array(6).fill('ink-palm')],
    franky: ['wrist-rocket', 'wrist-chain'],
    brook: [...Array(5).fill('silent-note'), 'sea-soul'],
  },
}
