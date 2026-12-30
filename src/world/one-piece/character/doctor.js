import { sides, tau, tone } from '../../../shared/cast/sculpt.js'

const fur = 0xd49957, tan = 0xe6b678, hoof = 0x4a3631, antler = 0x855332
const ink = 0x241b23, pink = 0xe7747d, blue = 0x37b6cf, white = 0xfffbeb, pants = 0xc5492b

export function doctorHead(h, old) {
  h.ball(fur, [0, 16, 0], [361, 312, 317], null, 32)
  h.ball(tan, [0, -89, 92], [346, 209, 254], null, 32)
  for (let i = 0; i < 40; i++) {
    const a = tau * i / 40
    const sn = Math.sin(a), cs = Math.cos(a)
    if (cs > 0.71) continue
    const r = 36 * Math.sin(i * 1.27)
    h.tress(tone(fur, 0.94 + 0.071 * Math.cos(i * 2.88)),
      [[331 * sn, 68, 301 * cs, 34, 21], [361 * sn, -27, 314 * cs, 36, 12],
        [339 * sn, -103 + 0.42 * r, 299 * cs, 26, 14], [321 * sn, -194 + r, 264 * cs, 3, 2]],
    [cs, 0, -sn], 7)
  }
  for (const s of sides) for (let i = 0; i < 4; i++)
    h.tress(tone(tan, 0.98 + 0.024 * i), [[s * (221 + i * 29), -82, 256 - i * 32, 22, 8],
      [s * (249 + i * 24), -127, 262 - i * 32, 19, 11], [s * (246 + i * 29), -196 + i * 13, 233 - i * 38]],
    [s, 0, -0.64], 7)
  h.ball(0x324780, [0, -47, 343], [41, 27, 24], null, 16)
  h.ball(0x9fb2d2, [-8, -37, 364], [16, 5, 3])
  for (const s of sides) {
    h.ball(white, [s * 148, 2, 302], [70, 74, 33], [0, s * 0.42, 0], 26)
    h.ball(ink, [s * 149, 2, 319], [50, 56, 28], [0, s * 0.37, 0], 21)
    h.ball(white, [s * 149 - 18, 24, 344], [7, 9, 4], null, 9)
    h.tube(ink, [[0, -65, 347], [0, -122, 338], [s * 37, -141, 334],
      [s * 64, -139, 329], [s * 84, -119, 327]], 5, 7)
    h.ball(fur, [s * 378, 74, 19], [112, 42, 58], [0, -s * 0.13, s * 0.36])
    h.ball(0x995941, [s * 398, 86, 66], [67, 22, 19], [0, 0, s * 0.36])
    // Three blunt branches from a single antler root.
    const path = [[s * 292, 192, -32], [s * 473, 206, -51], [s * 582, 251, -64],
      [s * 671, 323, -61], [s * 712, 459, -53]]
    h.tube(antler, path, 52, 14)
    for (let j = 0; j < 3; j++) {
      const x = s * (495 + j * 109), y = 457 + (j === 1 ? 52 : 0)
      h.tube(antler, [[s * (469 + 76 * j), 201 + j * 61, -46],
        [x - s * 17, 337 + 14 * j, -22], [x, y, -28]], 44, 12)
      h.ball(antler, [x, y, -28], [45, 46, 45], null, 12)
    }
    if (s === 1) h.tube(0x887260, [[s * 427, 199, -46], [s * 465, 207, -51]], 61)
  }
  if (old) {
    h.loft(pink, [[74, 483, 442], [107, 485, 445], [126, 347, 326], [469, 381, 332],
      [511, 373, 317], [527, 333, 306]], 42)
  } else {
    h.loft(blue, [[56, 361, 331], [124, 424, 376], [311, 441, 389],
      [439, 396, 349], [531, 289, 247], [573, 181, 148], [592, 32, 34]], 40)
    for (const s of sides) {
      h.lock(blue, [[s * 351, 201, 56, 56, 101], [s * 371, 4, 74, 77, 118],
        [s * 331, -274, 119, 29, 61]])
      h.ball(blue, [s * 333, -269, 117], [28, 36, 59])
    }
    h.ball(white, [0, 301, 338], [254, 201, 46], null, 34)
    h.ball(pink, [0, 301, 356], [232, 178, 46], null, 34)
    for (let j = 0; j < 14; j++) {
      const a = (j / 13 - 0.5) * 4.2
      const x = 351 * Math.sin(a), z = 282 * Math.cos(a)
      h.ball(white, [x, 427 - 131 * (1 - Math.cos(a)), z], [21, 27, 22], null, 11)
    }
    h.ball(pink, [0, 124, 345], [309, 57, 173], [-0.15, 0, 0], 32)
  }
  for (const s of sides) h.box(white, [0, old ? 319 : 299, old ? 334 : 404],
    [242, 69, 21], 10, [0, 0, s * 0.78])
}

function doctor({ h, pelvis, t, limbs }, d) {
  doctorHead(h, d.old)
  t.loft(fur, [[1381, 81, 78], [1491, 93, 87], [1558, 97, 88]], 16)
  const rings = [[935, 194, 147], [1036, 204, 159], [1195, 172, 142], [1321, 154, 128], [1437, 111, 102]]
  if (d.old) t.loft(fur, rings, 24)
  else {
    for (let j = 0; j < 16; j++) {
      const first = t.start()
      for (const [y, rx, rz] of rings) for (let k = 0; k <= 4; k++) {
        const a = (j + k / 4) * tau / 16
        t.vertex(rx * Math.sin(a), y, rz * Math.cos(a), j % 2 ? 0xf2bc43 : white)
      }
      t.link(first, 5, rings.length, false, false)
    }
    t.box(0x37568c, [0, 1168, -196], [319, 321, 156], 51)
    t.box(0x5074a8, [0, 1125, -269], [241, 166, 61], 33)
    for (const s of sides)
      t.tube(0x71512d, [[s * 122, 1158, -241], [s * 157, 1396, -134],
        [s * 138, 1408, 64], [s * 161, 1257, 86], [s * 179, 1102, 68]], 11)
  }
  pelvis.loft(pants, [[785, 163, 142], [891, 213, 181], [953, 213, 171], [1008, 211, 166]], 28)
  pelvis.loop(tone(pants, 0.7), [0, 994, 0], 214, 171, 9, 'xz')
  for (const { s, arm, fore, hand, thigh, shin, foot } of limbs) {
    arm.ball(fur, [-s * 24, 1353, 0], [56, 84, 52], null, 16)
    arm.loft(fur, [[1057, 34, 42], [1302, 36, 42], [1403, 39, 46]], 14)
    fore.loft(fur, [[786, 45, 46], [872, 37, 43], [1109, 36, 41]], 14)
    hand.ball(tan, [0, -17, 0], [54, 58, 66])
    for (const j of sides)
      hand.ball(hoof, [0, -56, j * 31], [53, 56, 32], [j * -0.18, 0, s * -0.29])
    thigh.loft(pants, [[501, 105, 134, 0, 4], [562, 119, 144], [812, 124, 147], [974, 96, 133]], 19)
    shin.loft(fur, [[91, 61, 82], [243, 52, 66], [538, 58, 74]], 15)
    foot.ball(fur, [0, 69, 25], [88, 64, 111], null, 18)
    for (const j of sides)
      foot.loft(hoof, [[0, 47, 118, j * 42, 66], [43, 47, 121, j * 44, 68], [73, 39, 99, j * 36, 57]], 15)
  }
}

const modern = {
  id: 'tony-tony-chopper', name: 'Tony Tony Chopper', cm: 90, role: 'Doctor · Straw Hat Pirates',
  proportions: { hip: 476, knee: 274, ankle: 84, stance: 108, shoulder: 826, breadth: 189,
    arm: 193, fore: 179, head: 1030, eye: 1207 },
  helmet: true, rigidHead: true, customBody: true, noHands: true, headSize: 1,
  armOut: 0.233, spread: 0.12, portraitDistance: 4.15, focusZ: 163, contact: [1.22, 1.03],
  form: 'Blue cap', detail: doctor,
}
export const chopper = {
  ...modern, alternate: { ...modern, id: 'chopper-pink', form: 'Pink top hat', old: true },
}
