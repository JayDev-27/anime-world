import { fringe } from '../../../shared/cast/fringe.js'
import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { belt, collar, pleats, steel } from '../../../shared/cast/tailor.js'

const violet = 0x332e51, midnight = 0x191b32, blouse = 0xf2f0e7, piping = 0xbab9c3
const enamel = 0x25293f, seam = 0x101322, highlight = 0x454c66, brass = 0xba8856
const fringeSweep = fringe(-31, [
  [-88, -70, 9, 17], [-74, -22, 5, 12], [-57, 13, -9, 18], [-23, 31, -23, 20],
  [17, 24, -29, 22], [53, 13, -38, 21], [73, -6, -28, 22], [88, -36, -11, 17],
])

function sweptHair(h, d) {
  const start = h.start()
  fringeSweep(h, d, 161)
  // Combed courses converge on a tied knot below the occiput.
  for (const s of sides) for (let j = 0; j < 8; j++) {
    const a = 1.13 + j * 0.263, x = Math.sin(a) * s, z = Math.cos(a)
    h.tress(tone(violet, 0.79 + 0.21 * Math.cos(j * 2.4)), [
      [-23, 147, 21, 15, 12], [x * 92, 121, z * 102, 22, 12],
      [x * 114, 60, z * 130 - 8, 24, 13], [x * 114, 5, z * 132 - 9, 20, 12],
      [x * 94, -42, z * 72 - 69, 15, 11], [x * 34, -85, -134, 9, 7], [0, -95, -162],
    ], [Math.cos(a), 0, -x])
  }
  h.ball(violet, [0, -92, -157], [55, 40, 45], null, 18)
  for (let i = -2; i <= 2; i++) {
    const x = i * 17
    h.tress(tone(violet, 1 + i * 0.15), [[0, -60, -134, 10], [x, -73, -184, 16, 11],
      [x, -110, -191, 15, 9], [x * 0.76, -126, -159, 9, 7], [0, -110, -138]])
  }
  h.loop(midnight, [0, -78, -126], 41, 29, 6)
  for (const s of sides) {
    h.tress(violet, [[s * 38, 124, 73, 21, 12], [s * 80, 49, 92, 21, 13],
      [s * 85, -31, 74, 14, 9], [s * 69, -95, 81, 9, 6], [s * 64, -160, 121]])
  }
  h.tress(0x40385f, [[-28, 122, 84, 16, 10], [21, 65, 121, 16, 9],
    [63, 20, 113, 12, 7], [80, -33, 103, 7, 4], [103, -94, 85]])
  if (d.battle) h.fold(start, (x, y, z) => [x * 0.41, y * 0.39, z * 0.4])
}

// A folded piece lives inside its host joint. Uniform scaling preserves
// transported tube frames and allows one reversible morph for the whole suit.
function shell(part, hidden, y0, draw) {
  const first = part.start(), k = hidden ? 0.1 : 1
  const tube = (c, rows, n = 12, square = 1) => {
    const points = rows.map(([x, y, z, w, r = w, paint]) =>
      [x * k, y0 + (y - y0) * k, z * k, w * k, r * k, paint])
    part.tube(c, points, 1, n, { axis: [1, 0, 0], square })
  }
  draw(tube)
  if (hidden) part.fold(first, (x, y, z) => [x / k, y0 + (y - y0) / k, z / k])
}

function bombHead(tube) {
  // Tilt the casing down towards the rounded nose, with an inset jaw beneath.
  tube(seam, [[0, -131, 8, 52, 63], [0, -106, 12, 87, 104], [0, -60, 3, 116, 128],
    [0, -8, 0, 124, 145], [0, 55, -4, 116, 142]], 26, 0.76)
  tube(enamel, [[0, 91, -174, 48, 50], [0, 79, -151, 88, 89], [0, 67, -102, 118, 107],
    [0, 53, -32, 135, 127], [0, 38, 48, 134, 127], [0, 17, 133, 118, 105],
    [0, 0, 184, 94, 87], [0, -10, 218, 62, 58], [0, -15, 234, 34, 31],
    [0, -16, 239, 4, 4]], 32)
  tube(highlight, [[0, 90, -174, 53], [0, 84, -162, 76], [0, 81, -152, 79]], 24)
  tube(seam, [[0, 1, 180, 99, 93], [0, -1, 185, 96, 90]], 30)
  for (const s of sides) {
    for (const k of sides) {
      tube(enamel, [[s * 51, 78 + k * 32, -135, 11, 37],
        [s * 68, 90 + k * 58, -193, 8, 42], [s * 89, 96 + k * 96, -245, 2, 7]], 7, 0.33)
    }
    tube(highlight, [[s * 116, 73, -102, 3], [s * 133, 58, -48, 5],
      [s * 135, 44, 23, 4], [s * 124, 25, 99, 2]], 7)
    tube(0x773744, [[s * 121, -29, 3, 8, 15], [s * 116, -54, 55, 9, 28],
      [s * 97, -65, 93, 9, 20], [s * 78, -67, 113, 5, 9]], 10)
    for (let i = 0; i < 8; i++) {
      const x = s * (125 - i * i * 0.77), z = 9 + i * 14, y = -37 - i * 4
      for (const k of sides) tube(0xf5e3be, [
        [x, y + 21 * k, z, 7, 8], [x + s * 5, y + k * 8, z + 2, 6, 6],
        [x + s * 6, y - k * 6, z + 3, 1],
      ], 6)
    }
    tube(brass, [[s * 120, 20, -101, 8], [s * 127, 20, -94, 7]], 8)
  }
}

function armor({ h, limbs, pelvis }, hidden) {
  shell(h, hidden, 20, bombHead)
  for (const { arm, fore } of limbs) {
    shell(arm, hidden, 1150, (tube) => {
      tube(midnight, [[0, 1039, 0, 48, 54], [0, 1140, 5, 62, 71], [0, 1223, 6, 70, 78]], 18)
      tube(highlight, [[0, 1181, 6, 69, 78], [0, 1195, 6, 70, 78]], 18)
    })
    shell(fore, hidden, 941, (tube) => {
      tube(midnight, [[0, 777, 0, 40, 47], [0, 873, 0, 46, 54],
        [0, 1002, 0, 63, 69], [0, 1099, 0, 54, 58]], 20)
      for (let j = 0; j < 9; j++) {
        const a = tau * j / 9, x = Math.sin(a), z = Math.cos(a)
        tube(j % 2 ? enamel : highlight, [[x * 39, 812, z * 47, 9],
          [x * 62, 995, z * 68, 12], [x * 56, 1047, z * 64, 10]], 7)
      }
    })
  }
  shell(pelvis, hidden, 947, (tube) => {
    for (let i = 0; i < 24; i++) {
      const a = tau * i / 24, x = Math.sin(a), z = Math.cos(a)
      tube(enamel, [[x * 174, 934, z * 139, 17], [x * 160, 1020, z * 118, 15]], 8, 0.52)
      tube(brass, [[x * 161, 1016, z * 119, 16], [x * 160, 1024, z * 118, 15]], 8)
    }
  })
}

function uniform(parts, d) {
  const { t, pelvis, skirt, limbs } = parts
  collar(t, blouse, 28, null, 73, 72)
  collar(t, midnight, 19, null, 58, 63, 1461)
  t.loop(steel, [0, 1444, 84], 14, 18, 3)
  t.box(steel, [0, 1460, 70], [10, 9, 21], 2)
  t.tube(piping, [[0, 1389, 100], [0, 1336, 110], [0, 1259, 111]], 5)
  for (let j = 0; j < 3; j++) t.ball(0xd0cdc2, [0, 1344 - 35 * j, 114], [5, 5, 3], null, 8)
  belt(pelvis, midnight, null, 1012, 42, 157, 111)
  pleats(skirt, 0x30334a, 696, 229, midnight, 18, 1008, 162)
  for (const { s, arm, foot, thigh } of limbs) {
    t.tube(blouse, [[s * 44, 1421, 62, 27, 8], [s * 60, 1389, 94, 41, 9],
      [s * 46, 1328, 113, 1, 2]], 1, 8, { square: 0.31 })
    t.tube(piping, [[s * 112, 1396, 65], [s * 136, 1357, 77], [s * 157, 1317, 58]], 2)
    arm.loft(blouse, [[1209, 72, 80], [1228, 73, 82], [1241, 67, 76]], 18)
    arm.loop(piping, [0, 1215, 0], 73, 81, 2, 'xz', 20, 5)
    thigh.loft(midnight, [[700, 79, 94], [811, 89, 109], [928, 84, 96]], 20)
    foot.tube(0x5d4445, [[-51, 57, 78], [0, 76, 87], [51, 57, 78]], 9, 8)
    foot.box(brass, [s * 11, 82, 88], [30, 6, 10], 2)
  }
  if (d.helmet || d.battle) armor(parts, !d.helmet)
}

const cafe = {
  id: 'reze', name: 'Reze', role: 'Café worker · Bomb hybrid', form: 'Human', cm: 164, body: 'f',
  skin: 0xffd7c4, hair: violet, crop: sweptHair, length: 79, hairMotion: 0.85,
  face: { iris: 0x4a9c7c, width: 25, height: 11.7, size: 11, lashes: true, lash: 3.6,
    pupil: 0.38, tilt: 0.125, smile: 4, mouth: 19, brow: 2.7, blush: 0.12, lipTint: 0.18 },
  paint({ oval }, layer) {
    if (layer === 'over') oval(20, 77, 1.6, 1.6, 0x593741)
  },
  top: blouse, sleeve: 'short', pants: 0x343043, shoe: 0x412f34, boot: midnight,
  leg: 0.9, waist: 0.95, build: 0.84, jaw: 0.94, headWidth: 0.96, armOut: 0.064,
  spread: 0.024, curlHand: 0.21, detail: uniform,
  pose({ head, limbs }, { stride, breath }) {
    head.rotation.z += (0.074 + 0.016 * breath) * (1 - stride)
    limbs[1].elbow.rotation.x -= (0.28 + 0.035 * breath) * (1 - stride)
  },
}
export const reze = {
  ...cafe,
  alternate: { ...cafe, id: 'reze-hybrid', form: 'Bomb', helmet: true, glove: midnight,
    armOut: 0.17, bend: 0.21, spread: 0.12, curlHand: 0.79, portraitDistance: 1.57,
    pose({ body, head }, { stride }) {
      body.rotation.x += 0.09 + stride * 0.11
      head.rotation.x -= 0.16
    },
  },
}
