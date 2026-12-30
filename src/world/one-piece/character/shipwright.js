import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { pearl, steel } from '../../../shared/cast/tailor.js'

const red = 0xa61c2c, brass = 0xeabb39, dark = 0x232035, cyan = 0x5dbac9, navy = 0x154880

function star(p, x, y, z, radius, color) {
  const center = [x, y, z]
  for (let i = 0; i < 5; i++) {
    const a = i * tau / 5
    p.tube(color, [[...center, radius * 0.37, 5],
      [x + Math.sin(a) * radius, y + Math.cos(a) * radius, z, 1, 2]], 1, 7,
    { axis: [Math.cos(a), -Math.sin(a), 0] })
  }
}

function number(arm, s) {
  // Lettering follows an equatorial yellow band. The two halves slope
  // toward the chest and stay attached to the rotating shoulder.
  const marks = [
    [[0, 0], [0, 1], [0.7, 1], [0.76, 0.71], [0.58, 0.51], [0, 0.51]],
    [[0, 0], [0.65, 0], [0.78, 0.23], [0.58, 0.51]],
    [[1.16, 0], [1.16, 1], [1.87, 1]], [[1.16, 0.51], [1.64, 0.51]],
    [[2.13, 0.5], [2.39, 0.5]], [[3.61, 1], [4.41, 1], [3.88, 0]],
    [[2.61, 1], [3.36, 1], [2.94, 0.48], [3.36, 0.48], [3.36, 0.04], [2.58, 0.04]],
  ]
  for (const shape of marks) arm.tube(dark, shape.map(([x, y]) => {
    const a = (x - 2.2) * 0.223
    return [s * 42 + Math.sin(a) * 248, 1344 + (y - 0.5) * 47, Math.cos(a) * 253]
  }), 6, 6)
}
function mechanical({ h, limbs, t, pelvis }, d) {
  const c = d.skin
  h.tube(steel, [[0, 26, 104, 7, 9], [0, -25, 119, 19, 19],
    [0, -43, 140, 13, 14], [0, -51, 104, 21, 9]], 1, 5)
  h.loft(d.hair, [[79, 114, 124], [137, 101, 124], [159, 72, 97]], 24)
  for (let i = 0; i < 47; i++) {
    const a = i * tau / 47, cs = Math.cos(a), sn = Math.sin(a)
    const rise = 9 * Math.sin(i * 2.489), lean = Math.sin(2.92 * i) * 9
    h.tress(tone(d.hair, 0.86 + 0.17 * Math.sin(i * 1.72)),
      [[sn * 108, 76 + rise, cs * 119, 0.7, 0.7], [sn * 109, 121, cs * 126, 11, 9],
        [sn * 82, 153, cs * 109, 12, 7], [sn * 54 + lean, 172 + rise, cs * 61 - 7]],
    [cs, 0, -sn], 6)
  }
  h.loop(dark, [0, 104, 0], 116, 129, 7, 'xz')
  for (const s of sides) {
    h.ball(dark, [s * 44, 108, 119], [44, 22, 13], [0, s * 0.22, s * 0.13])
    h.tube(pearl, [[s * 38, 106, 133], [s * 48, 116, 131]], 2.4)
    h.tress(d.hair, [[s * 89, 76, 19, 24, 19], [s * 99, -37, 18, 19, 16], [s * 86, -44, 61]])
  }
  t.loft(c, [[933, 137, 136], [1073, 162, 135], [1257, 201, 163], [1360, 204, 143],
    [1400, 137, 97], [1423, 73, 61]], 32)
  t.loft(c, [[1395, 61, 52], [1440, 49, 46], [1460, 39, 41]], 19)
  const back = t.start()
  const profile = [[950, 157, 148], [1091, 182, 153], [1278, 219, 179], [1359, 213, 158],
    [1395, 161, 133], [1422, 81, 106]]
  for (const [y, rx, rz] of profile) for (let j = 0; j <= 32; j++) {
    const a = 1.025 + 4.233 * j / 32
    t.vertex(rx * Math.sin(a), y, rz * Math.cos(a), j === 1 || j === 31 ? 0x74453a : red)
  }
  t.link(back, 33, profile.length, false, false)
  for (let j = 0; j < 9; j++) {
    const a = (j % 3 - 1) * 0.55, y = 1001 + 129 * Math.floor(j / 3)
    const x = Math.sin(a) * (151 + (y - 960) * 0.14), z = -(149 + (y - 987) * 0.114) * Math.cos(a)
    t.tube(0x4e2821, [[x, y, z], [x - 4, y + 42, z - 8]], 5)
    for (const k of sides) t.lock(0x297746, [[x - 4, y + 41, z - 8, 11, 7], [x + k * 29, y + 60, z + a * k * 27 - 6]])
  }
  pelvis.loft(0x6b151f, [[824, 102, 111], [923, 158, 139], [994, 154, 144]], 22)
  for (const { s, hand, arm, fore, shin, thigh, foot } of limbs) {
    t.ball(c, [s * 89, 1292, 99], [102, 83, 68], [0, s * 0.23, 0], 20)
    for (let j = 0; j < 3; j++)
      t.ball(c, [s * 58, 1168 - 64 * j, 121], [75, 43, 32], null, 16)
    t.tube(0x95513d, [[s * 115, 1228, 140], [s * 48, 1229, 165], [0, 1238, 151]], 2, 5)
    const line = [[s * 143, 981, 81, 39, 69], [s * 164, 1231, 99, 39, 73],
      [s * 128, 1387, 85, 43, 62], [s * 81, 1444, 65, 23, 52]]
    t.tube(red, line, 1, 10, { axis: [1, 0, 0] })
    for (let j = 0; j < 4; j++) {
      const y = 1015 + 87 * j, x = s * (149 + 16 * Math.sin(j * 0.86))
      t.tube(0x532d2a, [[x, y, 161], [x + 9, y + 36, 168]], 4)
      for (const k of sides)
        t.tube(0x326e45, [[x + 9, y + 36, 168, 6, 4], [x + k * 13, y + 45, 164, 7, 5],
          [x + k * 26, y + 36, 157, 1, 1]], 1, 7)
    }
    arm.ball(red, [42 * s, 1344, 0], [239, 219, 244], null, 30)
    arm.loft(brass, [[1301, 242, 242, 42 * s], [1311, 246, 248, 42 * s],
      [1377, 246, 248, 42 * s], [1387, 242, 242, 42 * s]], 34)
    number(arm, s)
    arm.loft(steel, [[1029, 83, 98], [1177, 103, 141]], 18)
    arm.ball(navy, [s * 43, 1087, -9], [109, 103, 133], null, 18)
    arm.tube(steel, [[s * 112, 1087, -9], [s * 159, 1087, -9]], 72, 16)
    fore.box(cyan, [0, 926, 19], [297, 319, 319], 56)
    fore.box(0x448996, [0, 1073, 17], [271, 38, 296], 17)
    fore.box(0x316079, [0, 782, 19], [288, 42, 301], 13)
    star(fore, 0, 926, 181, 118, navy)
    const wrist = hand.start()
    hand.box(red, [0, -59, 17], [219, 157, 229], 37)
    for (let j = -1.5; j <= 1.5; j++) {
      hand.box(0xb12d32, [s * 8, -126, j * 54 + 13], [222, 99, 49], 19)
      hand.box(0xd65253, [s * 113, -121, j * 54 + 13], [17, 69, 38], 8)
    }
    hand.box(red, [-s * 85, -59, 137], [100, 119, 65], 26)
    if (d.battle && s < 0) hand.fold(wrist, (x, y, z) => [0.23 * x, 44 + y * 0.084, 0.23 * z])
    thigh.loft(c, [[511, 43, 59], [746, 62, 81], [951, 75, 89]], 16)
    thigh.loft(red, [[745, 76, 91], [894, 91, 101], [971, 79, 88]], 18)
    thigh.loft(0x77a0ba, [[491, 44, 61], [698, 57, 79]], 16)
    shin.loft(steel, [[74, 25, 33], [536, 37, 49]], 12)
    shin.tube(navy, [[0, 511, -53], [0, 511, 69]], 52, 16)
    shin.tube(cyan, [[0, 511, 68], [0, 511, 77]], 34, 16)
    shin.tube(0x553a31, [[0, 397, 43], [0, 117, 38]], 8)
    foot.loft(0x396384, [[0, 52, 127, 0, 66], [33, 54, 136, 0, 63],
      [72, 42, 76, 0, 24], [101, 38, 58]], 16)
  }
}

export const franky = {
  id: 'franky', name: 'Franky', cm: 240, role: 'Shipwright · Straw Hat Pirates',
  skin: 0xe4a179, hair: 0x399eb3, bald: true, chin: 1.196, headWidth: 1.124, jaw: 1.299,
  headSize: 0.956, customBody: true, noHands: true, build: 1.698, depth: 1.53, armOut: 0.208, bend: 0.19,
  proportions: { hip: 704, knee: 393, shoulder: 1322, breadth: 267, arm: 332, fore: 354 },
  leg: 1.173, bulk: 1.031, stance: 1.125, spread: 0.092, contact: [1.44, 1.11],
  face: { iris: 0x272231, size: 5, width: 21, height: 9, angular: true, brow: 6, browY: 18,
    brows: 0x19323e, fierce: 0.18, mouth: 37, smile: 7.2, teeth: 14 }, detail: mechanical,
}
