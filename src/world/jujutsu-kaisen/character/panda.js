import { sides, tone, tau } from '../../../shared/cast/sculpt.js'

const cream = 0xefeee8, fur = 0x303442, nose = 0x141520, shade = 0xc3c2c0

function face(h) {
  h.loft(cream, [[-115, 38, 48], [-100, 85, 81], [-74, 108, 97], [-39, 117, 106],
    [7, 108, 102], [54, 92, 94], [90, 79, 77], [110, 64, 62], [126, 40, 42], [132, 10, 18]], 36)
  h.ball(cream, [0, -51, 70], [87, 63, 67], null, 26)
  for (const s of sides) {
    for (let j = 0; j < 10; j++) {
      const x = 103 - Math.abs(j - 4) ** 1.5 * 2
      const y = 11 - j * 11
      h.tress(tone(cream, 0.88 + Math.sin(j * 2.3) * 0.09),
        [[s * x, y + 12, 0, 11], [s * (x + 5), y + 6, 17, 8, 6], [s * (x + 13), y - 11, 23]])
    }
    h.ball(fur, [s * 81, 107, -22], [32, 33, 27], [0, 0, -s * 0.29], 20)
    h.ball(nose, [s * 83, 105, 0], [21, 16, 8], [0, 0, s * 0.36], 16)
    h.ball(fur, [s * 46, 5, 86], [24, 36, 19], [-0.1, s * 0.39, s * 0.54], 22)
    h.ball(nose, [s * 43, 7, 105], [7.6, 8.5, 4], null, 14)
    h.ball(cream, [s * 43 - 2, 10, 109], [1.8, 2, 1], null, 8)
    h.tube(nose, [[s * 18, 31, 98, 0.4], [s * 27, 43, 94, 1.7], [s * 43, 50, 86, 1],
      [s * 53, 53, 77, 0.2]], 1, 6)
    h.tube(nose, [[0, -54, 138], [s * 8, -61, 137], [s * 15, -65, 135],
      [s * 21, -66, 134], [s * 29, -64, 132], [s * 36, -58, 131],
      [s * 40, -52, 130], [s * 41, -46, 129], [s * 39, -41, 129, 0.4]], 1.7, 7)
    h.tube(shade, [[s * 11, -10, 122], [s * 22, -19, 126], [s * 28, -29, 126]], 1.2, 6)
  }
  h.tube(nose, [[0, -33, 135], [0, -55, 138]], 1.7)
  h.loft(nose, [[-41, 4, 6, 0, 134], [-36, 16, 10, 0, 134], [-29, 21, 11, 0, 134],
    [-25, 16, 9, 0, 134]], 18)
  h.ball(0x676977, [-5, -28, 144], [7, 1.8, 1], null, 8)
}

// Keep the belly on the hips. The oblique edge of the dark shoulder band
// shares a ring with the upper belly, even when the chest twists.
function trunk(t, pelvis, skirt) {
  const first = t.start(), count = 40
  const rings = [
    [605, 74, 92, 0, shade], [633, 163, 164, 0, shade], [680, 211, 211, 0, cream],
    [772, 234, 234, 0, cream], [888, 241, 238, 0, cream], [956, 239, 235, 0, cream],
    [1029, 232, 226, 0, cream],
    [1080, 223, 216, 0, cream], [1140, 212, 206, 22, cream],
    [1142, 212, 206, 22, fur], [1213, 213, 194, 0, fur], [1293, 208, 163, 0, fur],
    [1356, 179, 127, 0, fur], [1395, 126, 115, 0, fur], [1409, 94, 86, 0, fur],
  ]
  for (const [height, rx, rz, wave, colour] of rings) {
    const part = height < 1000 ? pelvis : height < 1080 ? skirt : t
    for (let j = 0; j < count; j++) {
      const a = j * tau / count
      part.vertex(rx * Math.sin(a), height + wave * Math.cos(4 * a), rz * Math.cos(a), colour)
    }
  }
  t.link(first, count, rings.length)
  pelvis.ball(cream, [0, 805, -222], [49, 56, 47])
  // A pale ruff curves around the neck and narrows below the chin.
  const bib = t.start(), steps = 36
  const collar = [
    [1291, 14, 166, 8, shade], [1296, 36, 165, 19, shade],
    [1310, 68, 158, 30, cream], [1332, 99, 146, 39, cream],
    [1355, 119, 130, 53, cream], [1377, 124, 113, 63, cream],
    [1396, 114, 98, 73, cream], [1414, 91, 84, 79, cream],
  ]
  for (const [y, radius, z, depth, colour] of collar) {
    for (let i = 0; i < steps; i++) {
      const a = i * tau / steps
      t.vertex(radius * Math.sin(a), y, z + depth * Math.cos(a), colour)
    }
  }
  t.link(bib, steps, collar.length)
  for (const s of sides) {
    for (let i = 0; i < 11; i++) {
      const x = 4 + i * 9, y = 1297 + i * 3.3
      const z = 185 - 0.35 * i * i, lift = 4 * Math.cos(i * 2.13 + s)
      t.lock(tone(cream, 0.79 + 0.11 * Math.sin(i * 4)), [
        [s * (x + 6), y + 25, z - 12, 9, 6], [s * x, y + 9, z, 7, 4],
        [s * (x - 8), y - 6 + lift, z - 3],
      ])
    }
  }
}

function plush({ t, h, limbs, pelvis, skirt }) {
  face(h)
  trunk(t, pelvis, skirt)
  for (const { s, arm, fore, hand, thigh, shin, foot } of limbs) {
    // Keep the shoulder socket on the chest when the arm turns overhead.
    t.ball(fur, [s * 161, 1340, 0], [79, 73, 96], null, 24)
    arm.ball(fur, [0, 1080, 0], [68, 76, 77], null, 20)
    arm.loft(fur, [[1015, 40, 53], [1066, 66, 76], [1157, 74, 89], [1261, 85, 99],
      [1338, 91, 109, -s * 11], [1377, 88, 101, -s * 15], [1404, 76, 89, -s * 23],
      [1425, 55, 68, -s * 34], [1438, 31, 41, -s * 42], [1442, 12, 17, -s * 44]], 24)
    fore.loft(fur, [[774, 48, 56], [821, 62, 68], [937, 78, 87], [994, 81, 88],
      [1064, 69, 74], [1118, 46, 52]], 24)
    for (let i = 0; i < 8; i++) {
      const y = 892 + 23 * i
      fore.lock(tone(fur, 1 + 0.11 * Math.cos(i * 4)), [[s * 65, y, -15, 16, 18],
        [s * 76, y + 14, -19, 11, 14], [s * (85 + 5 * Math.sin(i * 4)), y + 40, -27]])
    }
    hand.ball(fur, [0, -34, 1], [65, 75, 76], null, 18)
    for (let j = -1.5; j <= 1.5; j++) {
      hand.ball(fur, [-s * 5, -93, j * 32], [42, 56 - Math.abs(j) * 5, 19])
      hand.lock(nose, [[-s * 13, -116, j * 32, 11, 11], [-s * 33, -142, j * 32, 8, 7], [-s * 58, -146, j * 31]])
    }
    hand.ball(fur, [-s * 40, -45, 52], [27, 55, 32], [0, 0, s * 0.49])
    thigh.loft(fur, [[431, 54, 66], [517, 84, 97], [650, 101, 116], [826, 119, 138],
      [938, 111, 124], [1018, 79, 85]], 26)
    shin.loft(fur, [[67, 62, 79], [195, 67, 86], [302, 80, 98, s * 5, -7],
      [427, 88, 106, s * 4], [513, 85, 98], [584, 71, 81]], 24)
    foot.loft(fur, [[0, 77, 136, 0, 43, nose], [10, 85, 153, 0, 50],
      [38, 88, 156, 0, 53], [66, 85, 143, 0, 39], [104, 76, 101, 0, 7], [165, 65, 82]], 26)
    for (let j = -1.5; j <= 1.5; j++) {
      const z = 203 - j * j * 10
      foot.ball(fur, [j * 35, 32, z - 27], [24, 31, 44], null, 12)
      foot.lock(nose, [[j * 35, 38, z, 11, 12], [j * 36, 26, z + 17, 9, 9], [j * 38, 7, z + 29]])
    }
  }
}

function prowl({ limbs, hip, body, head }, { stride, sprint, breath, air }) {
  const balance = 0.24 * sprint * stride
  body.rotation.x -= balance
  head.rotation.x += balance * 0.89
  const rest = (1 - stride) * (1 - air)
  hip.position.y -= 0.0065 * rest
  for (const { s, foot, hand, elbow, shin, thigh } of limbs) {
    // Short hind legs need a shallower heel recovery than the human gait.
    const excess = Math.max(0, shin.rotation.x - 1.63) * stride
    shin.rotation.x -= excess
    thigh.rotation.x += 0.35 * excess
    foot.rotation.x += 0.65 * excess
    foot.rotation.y = 0
    foot.rotateY(s * 0.5 * rest)
    hand.rotation.z = -s * (0.11 + 0.06 * breath) * rest
    elbow.rotation.x -= (0.18 + s * 0.11 + 0.04 * breath) * rest
  }
}

export const panda = {
  id: 'panda', name: 'Panda', role: 'Cursed corpse · Tokyo High', cm: 200, customBody: true,
  helmet: true, headSize: 1.61, headWidth: 1.01, portraitDistance: 2.36, focusZ: 103,
  proportions: { hip: 737, knee: 415, shoulder: 1315 },
  bulk: 1.34, build: 1.426, depth: 1.4, stance: 1.24, leg: 1.306, noHands: true, armOut: 0.194,
  spread: 0.146, reach: 1.185, detail: plush, pose: prowl, contact: [1.61, 1.11],
}
