import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { ink, steel } from '../../../shared/cast/tailor.js'
import { braid } from '../../../shared/cast/layers.js'
import { barefoot } from '../../../shared/cast/barefoot.js'

const { sin, cos } = Math
const blue = 0xa5baca, shirt = 0x292738, stitch = 0x493748

function seams({ ctx, line }, layer) {
  if (layer !== 'over') return
  line('M-107 22 Q-51 27 -24 15 L12 25 Q54 38 108 9 M-97 -53 Q7 -23 102 -66', 0x815c57, 1.7)
  for (let i = -8; i <= 8; i++) {
    const x = i * 12
    const y = i < -2 ? 16 - i * 1.01 : i < 1 ? 22 + i * 3 : 26 + 2.02 * i - i ** 2 * 0.52
    line('M' + x + ' ' + (y - 4.6) + ' l' + (1.81 + 2.64 * sin(i * 2.34)) + ' 9', stitch, 1.82)
    line('M' + x + ' ' + (-41 - i * 0.67 - i ** 2 * 0.233) + ' l-1 9', stitch, 1.54)
  }
  ctx.save()
  ctx.translate(16, 19)
  ctx.rotate(-0.35)
  line('M0 0 Q-8 36 5 84', stitch, 1.6)
  for (let i = 0; i < 7; i++) line('M' + (-5 - sin(i * 0.65) * 3) + ' ' + (8 + i * 10) + ' l10 -2', stitch, 1.7)
  ctx.restore()
}

function plaid({ t, h, limbs }, d) {
  const rows = [[861, 203, 134], [916, 198, 122], [1052, 167, 120], [1148, 174, 119],
    [1287, 191, 125], [1332, 198, 124], [1381, 163, 113], [1419, 79, 83]]
  t.loft(shirt, rows, 36, { folds: 7, seam: 0.011 })
  const thread = 0x524c60
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16
    const lines = rows.map(([y, x, z]) => {
      const b = a + 0.00061 * (y - 944)
      return [sin(b) * (x + 2), y, cos(b) * (z + 2)]
    })
    t.tube(thread, lines, 1.52, 5, { edge: 0.09 })
  }
  for (const [y, x, z] of rows.slice(1, 7))
    t.loop(thread, [0, y, 0], x + 1, z + 1, 1.86, 'xz', 30, 5)
  for (const a of limbs) {
    barefoot(a, d.skin)
    const { arm, fore, s } = a
    if (s < 0) {
      arm.loft(shirt, [[1094, 81, 88], [1251, 78, 96], [1351, 91, 94], [1419, 59, 76, 26]], 23)
      arm.loft(thread, [[1103, 84, 91], [1111, 84, 91]], 20)
    } else {
      for (let i = 0; i < 3; i++) {
        const y = 1132 + 83 * i, r = 61 + 6 * i
        arm.loft(shirt, [[y, r + 1, r + 9], [y + 36, r, r + 12], [y + 44, r + 4, r + 11]],
          19, { folds: 4, seam: 0.076 })
      }
    }
    fore.loop(stitch, [0, 992, 0], 51, 56, 2.4, 'xz')
    for (let j = 0; j < 11; j++) {
      const a = j * tau / 11
      fore.tube(stitch, [[49 * sin(a), 983, 55 * cos(a)], [53 * sin(a), 1003, 58 * cos(a)]], 1.5, 5)
    }
  }
  stitchedBraid(h)
}
export function stitchedBraid(h) {
  h.tress(blue, [[-54, 62, -64, 49, 43], [-107, -41, -23, 41, 54], [-123, -149, 99, 54, 47],
    [-158, -269, 171, 49, 39], [-114, -382, 157]])
  braid(h, blue, [[-114, -102, 49], [-131, -144, 113], [-147, -198, 159],
    [-145, -248, 176], [-130, -307, 187], [-118, -360, 186], [-104, -417, 184]], 61, ink)
  for (let i = 0; i < 5; i++) h.tress(tone(blue, 0.84 + i * 0.057), [
    [-31, 111, 81, 21, 18], [-3 + i * 8, 66, 118, 14, 18], [31 + i * 5, 21, 114, 7, 8],
    [43 + i * 6, -34 + sin(i * 4) * 31, 112]])
}

export const mahito = {
  id: 'mahito', name: 'Mahito', hair: blue, skin: 0xf6ddc8, cm: 180, build: 0.96, length: 193,
  hairline: 47, part: -34, sideStart: 0.92, wave: 1.02, fringe: 'parted',
  face: { iris: 0x8a795c, right: 0x83a0ca, tilt: 0.12, brow: 2.27, tired: true,
    height: 10, smile: 9, mouth: 34, size: 9, teeth: true, shout: 9 },
  top: shirt, pants: 0x242332, sleeve: 'none', baggy: 1.03, armOut: 0.09, noShoes: true,
  paint: seams, detail: plaid,
}

const mask = 0x222237, cover = 0x899ab2
function apex({ h, t, limbs, extensions: [tail] }) {
  h.loft(mask, [[-111, 17, 12, 0, 63], [-79, 68, 68, 0, 27], [-4, 101, 112],
    [73, 108, 102], [132, 64, 69]], 18)
  for (let i = 0; i < 36; i++) {
    const a = i * tau / 36, c = cos(a), s = sin(a), v = 71 * sin(i * 2.84)
    const hair = tone(cover, 0.81 + 0.19 * cos(3.2 * i))
    h.lock(hair, [[s * 61, 24 - 27 * c, 84 * c, 26, 22], [s * 99, 81 - c * 46, c * 114, 32, 29],
      [s * 109, 151 + v * 0.77, c * 125 - 31, 22, 19], [s * 133, 221 + v, 133 * c - 77]], [c, 0, -s], 9)
    if (i % 2) h.lock(hair, [[s * 88, 123, 81 * c, 25, 21], [s * 73, 209, c * 80 - 31, 25, 22],
      [s * 67, 314 + v, c * 99 - 97]], [c, 0, -s], 8)
  }
  h.lock(cover, [[0, 154, 76, 38, 21], [0, 24, 121, 36, 24], [0, -104, 141]])
  for (const s of sides) {
    h.lock(cover, [[s * 91, 30, 54, 38, 23], [s * 74, -27, 99, 24, 22], [s * 45, -128, 117]])
    h.tube(0xc0e7e4, [[s * 22, -18, 110], [s * 65, 8, 99]], 3.8, 6)
    t.ball(cover, [s * 96, 1285, 78], [103, 62, 53], [0, 0.14 * s, 0.19 * s], 20)
    for (let i = 0; i < 4; i++) {
      const y = 1220 - 61 * i
      t.tube(tone(cover, 1 - i * 0.052), [[s * 9, y - 21, 91, 24, 25],
        [s * 76, y, 93, 37, 33], [s * (159 - i * 9), y + 51, 13, 26, 27],
        [s * (141 - i * 9), y + 34, -61, 11, 17]], 1, 11)
    }
    for (let j = 0; j < 3; j++) {
      const y = 1396 + j * 34
      t.tube(mask, [[s * 81, y, -46, 38, 28], [s * 156, y + j * 37, -105, 29, 25],
        [s * 248, y + j * 33, -181, 1, 1]], 1, 9)
    }
  }
  for (const l of limbs) {
    const { s, arm, fore, hand } = l
    barefoot(l, cover)
    arm.ball(cover, [s * 23, 1318, -2], [93, 106, 92])
    arm.ball(cover, [s * 11, 1185, 13], [61, 93, 79])
    fore.loft(cover, [[793, 43, 47], [875, 63, 66], [1019, 79, 79], [1104, 49, 54]], 17)
    fore.tube(mask, [[s * 16, 898, 0, 31, 34], [s * 114, 946, 21, 52, 13],
      [s * 237, 967, 112, 46, 14], [s * 371, 896, 209, 21, 11], [s * 463, 771, 306, 1, 1]], 1, 8)
    fore.tube(steel, [[s * 53, 873, 0], [s * 157, 904, 69], [s * 329, 898, 170], [s * 459, 779, 301]], 3, 5)
    for (let j = 0; j < 4; j++)
      hand.lock(mask, [[s * 2, -119, j * 17 - 31, 9, 11], [s * 8, -173, j * 17 - 25, 6, 8],
        [-s * 22, -206 + j * 5, j * 17 - 14]])
  }
  const path = []
  for (let j = 0; j <= 28; j++) {
    const a = j * 4.14 / 28
    path.push([226 * sin(a * 1.36) + 332 * sin(a * 0.74), 334 * (0.81 - sin(a + 0.91)),
      -261 * a, 96 - j * 3.32, 89 - j * 3.02])
  }
  tail.tube(cover, path, 1, 14)
}
export const spirit = {
  id: 'mahito-spirit', name: 'Mahito', cm: 213, helmet: true, noShoes: true, skin: cover, top: mask,
  pants: mask, glove: cover, build: 1.19, bulk: 1.22, armOut: 0.21,
  anchors: [[0, 937, -81]], detail: apex,
  pose({ attachments: [tail], body }, { time }) {
    tail.rotation.y = 0.42 + 0.61 * sin(3 * time)
    tail.rotation.x = -0.23 + 0.12 * sin(1.33 * time)
    body.rotation.x += 0.126
  },
}
