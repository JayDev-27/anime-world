import { sides, tone } from '../../../shared/cast/sculpt.js'

const cream = 0xf3f0e5, fur = 0x262633, nose = 0x141320
function plush({ t, h, limbs, pelvis }) {
  pelvis.ball(cream, [0, 885, -18], [225, 346, 237], null, 32)
  t.loft(cream, [[621, 129, 147], [776, 234, 244], [981, 226, 226], [1167, 207, 182], [1274, 199, 158]], 32)
  t.loft(fur, [[1141, 188, 181], [1187, 226, 184], [1286, 222, 182], [1367, 185, 137],
    [1435, 116, 113]], 30, { folds: 12, seam: 0.018 })
  h.ball(cream, [0, 11, -9], [119, 121, 108], null, 32)
  h.ball(cream, [0, -44, 61], [91, 69, 73], null, 26)
  t.ball(0xd6d3c8, [0, 1328, 47], [129, 69, 123], null, 24)
  // Short groups of guard hairs break the smooth cheek and ear rims.
  for (const s of sides) {
    for (let j = 0; j < 11; j++) {
      const a = j * 0.17 - 1
      const x = 109 * Math.cos(a), y = 11 + 109 * Math.sin(a)
      h.tress(tone(cream, 0.89 + Math.sin(j * 2.3) * 0.09),
        [[s * x, y + 12, 0, 11], [s * (x + 5), y + 6, 17, 8, 6], [s * (x + 16), y - 11, 23]])
    }
    h.ball(fur, [s * 91, 91, -24], [39, 42, 34], [0, 0, -s * 0.29], 20)
    h.ball(nose, [s * 94, 92, 3], [24, 26, 9], [0, 0, -s * 0.29], 18)
    h.ball(fur, [s * 50, 4, 87], [29, 41, 22], [-0.1, s * 0.39, s * 0.56], 20)
    h.ball(cream, [s * 43, 12, 108], [11, 13, 5], null, 14)
    h.ball(nose, [s * 42, 11, 112], [8, 10, 3])
    h.ball(cream, [s * 40, 15, 115], [2.5, 3, 1], null, 8)
    h.tube(nose, [[0, -32, 134], [0, -48, 137], [s * 13, -57, 135], [s * 28, -52, 130],
      [s * 36, -43, 124]], 2, 6)
    for (let j = 0; j < 4; j++) {
      const x = 64 + j * 12
      t.lock(cream, [[s * x, 1375 - j * 11, 99, 31, 23], [s * x, 1332 - j * 8, 131, 26, 19],
        [s * (x - 18), 1271 + j * 9, 134]])
    }
    t.ball(fur, [s * 102, 1210, 86], [117, 80, 102], [0, s * 0.01, s * 0.02])
  }
  h.ball(nose, [0, -23, 133], [24, 15, 12], null, 16)
  h.ball(0x55505a, [7, -18, 144], [8, 3, 2], null, 8)
  pelvis.ball(cream, [0, 764, -218], [51, 68, 57])
  for (const { s, arm, fore, hand, thigh, shin, foot } of limbs) {
    arm.loft(fur, [[1028, 52, 69], [1111, 73, 89], [1241, 89, 96],
      [1353, 96, 105, -s * 7], [1426, 57, 81, -s * 21], [1456, 19, 41, -s * 29]], 23)
    fore.loft(fur, [[785, 61, 72], [918, 89, 96], [1026, 84, 96], [1106, 59, 68]], 24)
    for (let i = 0; i < 6; i++) {
      const y = 886 + 34 * i
      fore.lock(tone(fur, 1 + 0.064 * Math.cos(i * 4)),
        [[s * 71, y, -22, 23, 25], [s * 104, y + 64, -55]])
    }
    hand.ball(fur, [0, -34, 1], [62, 72, 73], null, 18)
    for (let j = -1.5; j <= 1.5; j++) {
      hand.ball(fur, [-s * 5, -93, j * 32], [42, 56 - Math.abs(j) * 5, 19])
      hand.lock(nose, [[-s * 13, -116, j * 32, 11, 11], [-s * 33, -142, j * 32, 8, 7], [-s * 58, -146, j * 31]])
    }
    hand.ball(fur, [-s * 40, -45, 52], [27, 55, 32], [0, 0, s * 0.49])
    thigh.loft(fur, [[474, 68, 73], [603, 96, 116], [759, 114, 138], [860, 94, 115]], 24)
    shin.loft(fur, [[77, 58, 79], [201, 68, 81], [330, 82, 91], [495, 79, 90], [538, 61, 66]], 20)
    foot.loft(fur, [[0, 81, 143, 0, 46], [33, 88, 151, 0, 51], [94, 77, 127, 0, 39],
      [163, 69, 81]], 22)
    for (let j = -1; j <= 1; j++)
      foot.lock(nose, [[j * 36, 37, 157, 15, 22], [j * 38, 21, 192, 12, 14], [j * 42, 5, 205]])
  }
}

export const panda = {
  id: 'panda', name: 'Panda', role: 'Cursed corpse · Tokyo High', cm: 200, customBody: true,
  helmet: true, headSize: 1.91, headWidth: 1.082, portraitDistance: 2.65, focusZ: 103,
  bulk: 1.369, build: 1.426, depth: 1.41, stance: 1.15, leg: 1.306, noHands: true, armOut: 0.199,
  spread: 0.134, reach: 1.127, detail: plush, contact: [1.61, 1.11],
}
