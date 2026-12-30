import { sides, tau, tone } from '../../../../shared/cast/sculpt.js'
import { ink, pearl, steel, gold } from '../../../../shared/cast/tailor.js'
import { binding } from '../../../../shared/cast/layers.js'
import { coat, ripple, shortSpikes, protector, uniform } from './coat.js'

const { sin, cos } = Math
const steelBlue = 0x394c73, coal = 0x181928

// The lower wrap stays attached. Above it, overlapping plates of the
// sword's skin show through torn edges below the exposed crown.
function samehada(held) {
  const point = (y, x = 0, z = 0) => [-0.256 * y + x, y, 0.301 * y + z]
  held.tube(0xc89950, [point(-356), point(381)], 28, 16)
  held.ball(ink, point(-362), [39, 33, 39])
  for (const s of sides) {
    for (let j = 0; j < 13; j++) {
      const y = j * 40 - 328
      held.tube(0x674d35, [point(y - 19, s * 23, -16), point(y, s * 4, 30), point(y + 21, -s * 22, 17)], 3, 5)
    }
    held.lock(steelBlue, [[...point(-359, s * 21), 21, 16], [...point(-381, s * 43), 15, 12],
      point(-399, s * 71)])
  }
  held.tube(steelBlue, [[...point(164), 37, 37], [...point(398), 80, 67], [...point(847), 132, 124],
    [...point(1169), 147, 132], [...point(1210), 96, 85]], 1, 18)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) {
    const a = (j + (i % 2) * 0.5) * tau / 12, r = 112 + i * 3
    const p = (y, v) => point(816 + 61 * i + y, sin(a) * v, cos(a) * v)
    held.lock(tone(steelBlue, 0.72 + 0.47 * sin(j * 2.11 + i)),
      [[...p(0, r - 27), 27, 23], [...p(48, r + 9), 43, 35], [...p(93, r + 31), 29, 25],
        p(144 + 16 * cos(2.14 * j), r + 46)], [cos(a), 0, -sin(a)], 8)
  }
  const angle = Math.atan2(0.301, 1)
  for (let i = 0; i < 15; i++) {
    const y = 234 + i * 48, r = 64 + 99 * Math.min(1, i / 13)
    const from = point(y - 25), to = point(y + 25)
    held.tube(tone(pearl, 0.86 + sin(i * 12.14) * 0.137),
      [[...from, r - 3, r - 3], [...to, r + 4, r + 4]], 1, 16)
    held.tube(0xb8b4aa, [point(y + 19, -r * 0.88, r * 0.52),
      point(y, -r * 0.42, r), point(y - 14, r * 0.18, r + 6), point(y - 43, r * 0.91, r * 0.46)], 3.61, 6)
  }
  held.box(0xdedbcd, point(907, 101, 123), [197, 48, 11], 1, [angle, 0.13, -0.63])
}

export const kisame = {
  id: 'kisame', name: 'Kisame Hoshigaki', cm: 195, ...uniform,
  hair: 0x283552, skin: 0xa4bed3, jaw: 1.21, nose: 1.23, headWidth: 1.08, chin: 1.06,
  build: 1.18, armOut: 0.18, curlHand: [0.89, 0.18], ...shortSpikes(106, 0.76, 2, 0.72),
  face: { iris: 0xc3c4b8, width: 22, size: 6.5, height: 9.2, brow: 2, tilt: 0.14, fierce: 0.6,
    smile: 8, mouth: 41, teeth: true, matte: true, shout: 13 },
  detail(parts, d) {
    coat(parts, d)
    protector(parts.h, 'mist')
    samehada(parts.limbs[0].held)
  },
  paint({ ctx, line, shape }, layer) {
    if (layer !== 'over') return
    for (const s of sides) {
      ctx.save()
      ctx.scale(s, 1)
      for (let i = 0; i < 3; i++) {
        const y = 13 + i * 9
        shape('M24 ' + y + ' q38 15 61 -6 q-14 26 -61 6Z', 0x293345)
      }
      line('M12 37 L24 48 M26 51 Q63 61 75 36', 0x63768d, 1.67)
      ctx.restore()
    }
    shape('M-38 61 Q0 83 38 61 Q0 94 -38 61', 0x393342)
    for (let j = -5; j <= 5; j++) {
      const x = 6 * j, y = 71 - j * j * 0.25
      shape('M' + (x - 3.2) + ' ' + y + ' l6 0 -3 6Z', pearl)
    }
  },
}

const blue = 0x67659e
function wing(p, s) {
  // Three loose rows of paper follow the arch between shoulder and tip.
  for (let row = 0; row < 3; row++) {
    const count = 21 + 4 * row
    for (let j = 0; j < count; j++) {
      const u = j / (count - 1), wave = Math.sin(j * 1.7 + 0.7 * row)
      const x = (56 + u * (928 + 114 * row)) * s
      const y = 117 + 416 * sin(u * 2.6) - row * 134 - 731 * u ** 5
      const z = -72 * row - u * 251 + 28 * wave
      const turn = s * (0.28 + 0.91 * u + wave * 0.14)
      const length = (0.4 + u * 0.6) * (196 + row * 77 + wave * 41)
      const c = tone(0xf0f0ec, 0.9 + wave * 0.09)
      p.box(c, [x, y, z], [103 + 28 * wave, length, 5], 0, [0.13 * wave, s * 0.21, turn])
      if ((j + row) % 3 === 2)
        p.box(pearl, [x * 1.09, y - 104 - 77 * u, z + 38], [64, length * 0.51, 4], 0, [0.42, 0.31, turn * 0.73])
    }
  }
}

function flower(h) {
  for (let ring = 0; ring < 3; ring++) {
    const n = 5 + 2 * ring, r = 4 + 11 * ring
    for (let j = 0; j < n; j++) {
      const a = j * tau / n + 1.36 * ring
      const x = -89 + r * cos(a), y = 103 + r * sin(a), z = 91 - 8 * ring
      h.box(j % 2 ? 0xe2e6f4 : pearl, [x, y, z], [13 + 9 * ring, 10 + 7 * ring, 7], 1,
        [0.53 * cos(a), 0.74 * sin(a), a - 1.09])
    }
  }
}
export const konan = {
  id: 'konan', name: 'Konan', ...uniform, body: 'f', cm: 169, build: 0.88, hair: blue,
  length: 185, volume: 1.04, fringe: 'parted', part: -8, hairline: 64, chin: 0.97,
  face: { iris: 0xe89442, lashes: true, size: 11, height: 11, smile: -1.3, brow: 2.9, tilt: 0.14 },
  anchors: [[-104, 1286, -149], [104, 1286, -149]],
  paint({ oval }, layer) {
    if (layer === 'over') oval(0, 84, 4.2, 3.2, coal)
  },
  detail(parts, d) {
    coat(parts, d)
    flower(parts.h)
    parts.h.ball(blue, [-11, 111, -104], [64, 52, 62])
    parts.h.ball(steel, [0, -84, 82], [3.5, 3.3, 3.6])
    for (const [i, s] of sides.entries()) wing(parts.extensions[i], s)
  },
  pose({ attachments }, { time, stride }) {
    for (const [i, s] of sides.entries()) {
      const lift = 0.051 * sin(time * 1.83) + stride * 0.19
      attachments[i].rotation.set(-0.14, s * (0.48 + 0.15 * sin(time * 1.8)), s * lift)
    }
  },
}

const pale = 0xd6b398
export function nagato(injured = false) {
  return {
    id: injured ? 'nagato-hurt' : 'nagato', name: 'Nagato', cm: 176, customBody: true,
    hair: 0x8c2d31, length: 236, sideStart: 0.84, hairline: 62, fringe: 'none', skin: pale,
    build: 0.89, bulk: 0.79, chin: 1.08, nose: 1.24, jaw: 0.9, focusZ: 50, seated: true,
    face: { iris: 0x998ab6, tired: true, brow: 2.1, height: 10, heavy: true, size: 11, smile: -3 },
    paintEye: ripple,
    paint({ line }, layer) {
      if (layer !== 'over') return
      for (const s of sides) {
        line('M' + s * 26 + ' 25 l' + s * 15 + ' 6 ' + s * 28 + ' -5', 0x8e614c, 1.52)
        line('M' + s * 37 + ' 41 l' + s * 18 + ' 17 ' + s * 3 + ' 15', 0x9c7161, 1.4)
      }
    },
    detail({ h, t, pelvis, limbs }) {
      for (let j = -4; j < 3; j++) {
        const x = j * 17
        h.tress(tone(0x8d3032, 0.88 + 0.24 * sin(j * 1.98)), [
          [x * 0.44 + 28, 147, 43, 18, 15], [x + 9, 115, 75, 24, 19], [x - 2, 64, 105, 23, 17],
          [x - 26, 16, 115 - j * j * 1.71, 19, 11],
          [x - 48, -23 - (2 - j) * 6, 113 - j * j * 1.87, 11, 9],
          [x - 61, -51 - (2 - j) * 15, 95 - j * j * 1.27]])
      }
      if (injured) {
        for (const q of [-1, 1]) h.tube(0xe6dac8, [[-28, q * 66, 93],
          [19, q * 28, 108], [57, q * -3, 106], [94, q * -27, 55], [108, q * -35, 5]],
        15, 8, { axis: [0, 1, 0], square: 0.53 })
        h.box(0xf4e8d5, [44, -1, 112], [64, 53, 13], 6, [0, 0.27, -0.14])
      }
      t.loft(pale, [[919, 113, 77], [1011, 106, 69], [1114, 112, 77], [1221, 151, 89],
        [1359, 186, 91], [1398, 156, 79], [1434, 56, 49], [1540, 51, 56]], 24)
      for (const limb of limbs) {
        const { s, arm, fore } = limb
        for (let i = 0; i < 5; i++) {
          const y = 1331 - 37 * i, w = 158 - i * 9
          t.tube(0xc8a187, [[s * 12, y - 16, 92], [s * w * 0.58, y, 78], [s * w, y, 13]], 9)
        }
        arm.loft(pale, [[1057, 32, 39], [1204, 45, 48], [1347, 52, 56], [1387, 26, 30, -28 * s]], 16)
        fore.loft(pale, [[780, 29, 33], [926, 33, 39], [1108, 33, 39]], 16)
        binding(fore, pearl, 807, 990, 42, 7)
        for (let j = 0; j < 4; j++) {
          const w = 106 + 44 * j
          t.tube(0x302934, [[s * 73, 1160 - j * 22, -37], [s * (w + 139 * j), 1960 - 35 * j, -283]], 14, 8)
          t.ball(0x403840, [s * (w - 38), 1343 + 8 * j, 56], [12, 12, 15], null, 8)
        }
        // Chair is hip-bound. The inactive legs rest on the footboard.
        pelvis.tube(0x443744, [[s * 109, 967, 0], [s * 117, 876, 309], [s * 113, 506, 421]], 87, 13)
        pelvis.ball(ink, [s * 111, 457, 464], [76, 56, 117])
        pelvis.tube(steel, [[s * 181, 425, 395], [s * 181, 766, 376],
          [s * 181, 1001, -128], [s * 181, 1288, -144]], 31, 9)
        for (const z of [-173, 171]) {
          pelvis.loop(ink, [s * 228, 594, z], 172, 172, 28, 'yz')
          for (let j = 0; j < 10; j++) {
            const a = j * tau / 10
            pelvis.tube(steel, [[s * 228, 594, z], [s * 228, 594 + 166 * sin(a), z + 166 * cos(a)]], 7, 6)
          }
          pelvis.tube(gold, [[s * 254, 594, z], [0, 594, z]], 37, 9)
        }
      }
      pelvis.loft(0x4e414b, [[818, 187, 187, 0, 76], [911, 172, 192, 0, 77],
        [965, 148, 114, 0, 23], [993, 127, 83]], 27, { folds: 8, seam: 0.06 })
      pelvis.box(ink, [0, 818, 46], [448, 129, 557], 26)
      pelvis.box(0x514753, [0, 1066, -169], [413, 466, 142], 19)
      pelvis.box(0x40353c, [0, 416, 442], [428, 49, 221], 8)
    },
    pose({ hip, body, limbs }) {
      hip.position.y = 0.556
      hip.rotation.set(0, 0, 0)
      body.rotation.x += injured ? 0.21 : 0.079
      for (const a of limbs) {
        a.arm.rotation.z = a.s * 0.27
        a.elbow.rotation.x = -1.07
      }
    },
  }
}
