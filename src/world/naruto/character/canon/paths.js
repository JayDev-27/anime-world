import { sides, tau, tone } from '../../../../shared/cast/sculpt.js'
import { brush } from '../../../../shared/cast/tufts.js'
import { coat, uniform, shortSpikes, protector, ripple } from './coat.js'

const orange = 0xe97b25, stud = 0x322936
function receivers(h, id) {
  const rod = (x, y, z, r = 4.2, depth = 7) => {
    h.tube(stud, [[x, y, z - 7], [x * 1.054, y, z + depth]], r, 9, { square: 0.6 })
    h.ball(0x655564, [x * 1.054 - 1, y + 1, z + depth], [r * 0.57, r * 0.26, 1.21], null, 6)
  }
  for (const s of sides) {
    for (let j = 0; j < 4; j++) rod(s * (98 - j * 2), -6 - j * 11, 27, 4.83, 7.2)
    if (id === 'deva') {
      for (let i = 0; i < 3; i++) rod(10 * s, -13 - i * 10, 91 + i * 2, 3.8, 5)
      rod(11 * s, -87, 77, 3.2)
      for (let i = 0; i < 3; i++) {
        const x = s * (109 - i * 5)
        h.lock(stud, [[x, -16 - 8 * i, 2, 6, 6], [s * 128, -17 - 11 * i, -17, 5, 5],
          [s * 137, -21 - 11 * i, -24]])
      }
    } else if (id === 'human') {
      for (const y of [-18, -40]) rod(s * 64, y, y === -18 ? 78 : 73, 7.5)
      rod(s * 14, -25, 88, 5.2, 10)
    } else if (id === 'animal') {
      for (let i = 0; i < 3; i++) rod(s * (68 - i * 5), -18 - i * 16, 73, 4.5)
      rod(s * 18, 14, 94, 4)
    } else if (id === 'preta') {
      rod(0, s * 9, 100, 5.9)
      h.lock(stud, [[s * 65, -19, 62, 9, 9], [s * 91, -23, 86, 6, 6], [s * 99, -24, 97]])
      for (let i = 0; i < 4; i++) rod(s * (4 + 7 * i), -81, 76, 2.4)
    } else if (id === 'naraka') {
      rod(14 * s, -18, 91, 5.6)
      for (let i = 0; i < 4; i++) rod(s * (28 + i * 13), -14 - i * 10, 88 - i * 4.18, 4.41, 6.2)
    } else {
      for (let i = 0; i < 2; i++) rod(s * 61, -19 - i * 16, 80, 5.85)
      rod(s * 43, 93, 77, 6)
      if (s > 0) rod(0, -91, 80, 8.7, 21)
    }
  }
  if (id === 'asura') h.tube(stud, [[-4, 19, 97], [-6, 4, 98], [-7, -14, 101], [-2, -19, 107]], 4.1)
  if (id === 'animal') {
    h.ball(orange, [0, 145, -92], [56, 46, 59], null, 18)
    for (let j = 0; j < 16; j++) {
      const a = j * tau / 16, u = Math.sin(a), v = Math.cos(a)
      h.tress(tone(orange, 0.94 + 0.14 * Math.sin(11 * j)), [
        [u * 26, 153, -79, 14, 11], [u * 51, 178 + v * 22, -139 + v * 15, 21, 21],
        [u * 91, 160 + 32 * v, -189 + v * 26, 15, 10],
        [u * (104 + j * 3), 124 + 69 * v, -210 + v * 39]])
    }
  }
}

function machinery({ t, extensions }) {
  for (const s of sides) {
    t.box(0x463f44, [s * 119, 1202, -152], [143, 332, 131], 14)
    for (let i = 0; i < 3; i++) {
      const x = s * (86 + 28 * i)
      t.tube(0x675b56, [[x, 1125, -205], [x, 1360 + 28 * i, -205]], 14, 8)
    }
  }
  for (let j = 0; j < extensions.length; j++) {
    const p = extensions[j], s = j % 2 ? 1 : -1
    const joint = (x, y, z, r) => {
      p.ball(0x51444a, [x * s, y, z], [r, r, r], null, 12)
      p.tube(stud, [[x * s, y, z - r], [x * s, y, z + r]], r * 0.57, 10)
    }
    joint(0, 0, 0, 56)
    p.tube(0xc3a084, [[0, 0, 0, 46, 41], [109 * s, 0, 0, 55, 52],
      [272 * s, -10, 3, 42, 38]], 1, 12)
    joint(281, -10, 3, 46)
    p.tube(0x817477, [[279 * s, -10, 3, 46, 44], [395 * s, 45, 88, 58, 51],
      [494 * s, 89, 159, 48, 48]], 1, 12)
    p.ball(0xb79780, [514 * s, 99, 198], [46, 43, 49])
    for (let k = 0; k < 4; k++) {
      const a = 490 + k * 17
      p.tube(0x322e39, [[s * a, 108, 193], [s * (a + 13), 122, 261]], 9, 7)
      p.ball(0xa68771, [s * (a + 13), 122, 263], [10, 11, 12], null, 7)
    }
  }
}
const missile = {
  bald: true, headWidth: 1.13, build: 1.28, jaw: 1.21, chin: 1.12, armOut: 0.18, neckline: 1454,
  anchors: [[-153, 1294, -149], [153, 1294, -149], [-156, 1134, -146], [156, 1134, -146]],
  pose({ attachments }, { time }) {
    attachments.forEach((bone, j) => {
      const s = j % 2 ? 1 : -1
      bone.rotation.z = s * ((j < 2 ? 0.69 : -0.51) + 0.08 * Math.sin(time * 2.6 + j))
      bone.rotation.y = -s * (0.19 + 0.11 * Math.sin(3 * time + j))
    })
  },
}

const bodies = [
  ['deva', 'Deva', 176, { ...shortSpikes(53, 1.21), chin: 1.03 }],
  ['asura', 'Asura', 204, missile],
  ['human', 'Human', 188, { fringe: 'none', length: 622, sideStart: 0.75,
    volume: 1.05, clearance: 181, hairline: 71, jaw: 0.96, headWidth: 0.96 }],
  ['animal', 'Animal', 161, { body: 'f', fringe: 'parted', part: -8, length: 156,
    jaw: 0.96, headSize: 1.03, hairline: 72, lashes: true }],
  ['preta', 'Preta', 187, { bangs: brush({ height: 68, rough: 0.25, rise: 22, back: 44 }),
    length: 0, volume: 0.97, headWidth: 1.13, jaw: 1.22, build: 1.37, depth: 1.48, headSize: 1.07 }],
  ['naraka', 'Naraka', 196, { ...shortSpikes(72, 0.64, -14, 0.87), jaw: 1.24,
    chin: 1.21, nose: 1.21, build: 1.14, headWidth: 1.04 }],
]

export const paths = bodies.map(([id, title, cm, shape]) => ({
  id, name: title + ' Path', cm, ...uniform, hair: orange, ...shape,
  face: { iris: 0xa08eba, size: 10, matte: true, brow: 3, height: id === 'animal' ? 13 : 10.5,
    angular: id === 'human', fierce: id === 'asura' ? 0.16 : 0.54, tilt: id === 'asura' ? 0.045 : 0.15, smile: id === 'asura' ? 5 : -2, lashes: shape.lashes },
  paintEye: ripple,
  paint({ ctx, line }, layer) {
    if (layer !== 'over' || id !== 'naraka') return
    for (const s of sides) {
      ctx.save()
      ctx.scale(s, 1)
      line('M14 18 Q41 27 77 54 M16 27 Q21 46 15 47 M26 51 L46 69 L54 72', 0x9a644c, 1.21)
      ctx.restore()
    }
  },
  detail(parts, d) {
    coat(parts, d)
    protector(parts.h)
    receivers(parts.h, id)
    if (id === 'asura') machinery(parts)
    if (id === 'human') for (const s of sides) {
      for (let j = 0; j < 6; j++) parts.h.tress(tone(orange, 0.88 + 0.061 * j),
        [[s * 73, 94, 66, 21, 15], [s * 92, 42, 89 - j * 6, 18, 15],
          [s * 116, -41, 114 - 9 * j, 17, 14], [s * 131, -147, 159 - j * 6, 13, 10],
          [s * (128 + j * 3), -259 - j * 15, 162 - j * 5]])
    }
  },
}))
