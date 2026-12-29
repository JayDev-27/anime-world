import { sides, tone, tau } from './sculpt.js'

export const ink = 0x20212e, pearl = 0xf3f2e9, steel = 0xb7bdc5, gold = 0xedb746
export function belt(p, c, buckle, y = 991, h = 54, r = 153, z = 104) {
  const half = h / 2
  p.loft(c, [
    [y - half, r - 3, z - 2, 0, 0, tone(c, 0.62)], [y - half + 4, r, z],
    [y + half - 4, r, z], [y + half, r - 3, z - 2, 0, 0, tone(c, 1.2)],
  ], 28, { square: 0.84 })
  if (buckle) {
    p.box(buckle, [0, y, z + 3], [77, h + 5, 18], 5)
    p.box(tone(c, 0.77), [0, y, z + 13], [58, h - 13, 4], 2)
    p.box(buckle, [13, y, z + 16], [34, 6, 4])
  }
}

export function pouch(p, c, [x, y, z], [w, h, depth], rotation = 0, stud = steel) {
  const next = (offset) => [x + Math.sin(rotation) * offset, y, z + Math.cos(rotation) * offset]
  const flap = next(depth / 2)
  const button = next(depth / 2 + 7)
  const rot = [0, rotation, 0]
  p.box(c, [x, y, z], [w, h, depth], 9, rot)
  p.box(tone(c, 0.8), [flap[0], y + h * 0.23, flap[2]], [w + 1, h * 0.48, 12], 5, rot)
  if (stud) p.ball(stud, [button[0], y + h * 0.09, button[2]], [6, 6, 4], rot, 8)
}

// Thin line follows the elliptical section at each height, letting piping
// and stitching follow the same changing contour as the material beneath it.
export function seam(p, c, rings, angle, radius = 2) {
  p.tube(c, rings.map(([y, x, z = x, cx = 0, cz = 0]) =>
    [cx + Math.sin(angle) * x, y, cz + Math.cos(angle) * z]), radius, 6)
}
export function collar(p, c, h = 66, trim, rx = 87, rz = 84, y = 1407) {
  p.loft(c, [[y - 13, rx + 13, rz + 17], [y + 16, rx, rz], [y + h - 6, rx + 4, rz + 1],
    [y + h, rx, rz - 1], [y + h - 1, rx - 10, rz - 12, 0, 0, tone(c, 0.52)],
    [y + 1, rx - 6, rz - 5]], 26, { cap: false })
  if (trim) p.loop(trim, [0, y + h - 4, 0], rx + 3, rz + 1, 4, 'xz')
}

export function boots(p, s, c, sole, { laces = false, cuff, toe, stripes, thickness = 1 } = {}) {
  const soleRings = [[0, 54, 123, s * 4, 49], [4, 58, 130, s * 4, 49],
    [18, 59, 132, s * 4, 49], [24, 57, 130, s * 4, 49]]
  p.loft(sole, soleRings, 24, { square: 0.66 })
  p.loft(c, [
    [21, 57, 129, s * 4, 49], [37, 58, 129, s * 4, 49],
    [54, 55, 122, s * 3, 45], [65, 52, 103, 0, 31], [90, 51, 76, 0, 7],
    [114, 50 * thickness, 61 * thickness, 0, -3], [138, 49 * thickness, 59 * thickness, 0, -2],
  ], 24, { square: 0.76 })
  if (toe) {
    p.loft(toe, [[22, 54, 44, s * 6, 139], [46, 53, 43, s * 6, 136],
      [61, 44, 35, s * 5, 129], [65, 29, 21, s * 4, 124]], 18, { square: 0.66 })
  }
  if (cuff) p.loft(cuff, [[103, 50, 62], [122, 56, 68], [143, 55, 66], [150, 51, 62]], 18)
  if (laces) {
    for (let j = 0; j < 4; j++) {
      const y = 62 + 13 * j, z = 139 - 19 * j
      for (const a of sides) {
        p.tube(laces, [[a * 32, y - 6, z - 8], [0, y + 4, z + 4], [-a * 30, y + 12, z - 24]], 3, 6)
        p.ball(steel, [a * 31, y - 5, z - 8], [5, 4, 5], null, 6)
      }
    }
  }
  if (stripes) for (let j = 0; j < 2; j++)
    p.tube(stripes, [[s * 49, 87, 7 + j * 21], [s * 54, 58, 27 + j * 21], [s * 59, 28, 49 + j * 21]], 4)
}

export function pleats(p, c, hem, radius, trim, n = 16, y = 1018, top = 145) {
  const first = p.start()
  const rows = [[hem, radius], [hem + 7, radius - 1], [hem + (y - hem) * 0.57, top + (radius - top) * 0.55], [y, top]]
  for (const [h, r] of rows) for (let j = 0; j < 3 * n; j++) {
    const a = tau * (Math.floor(j / 3) + [0, 0.83, 0.89][j % 3]) / n
    const depth = (j % 3 === 2 ? 0.9 : 1)
    const cloth = trim && h <= hem + 7 ? trim : c
    p.vertex(Math.sin(a) * r * depth, h, Math.cos(a) * (r * 0.78) * depth,
      tone(cloth, depth === 1 ? 1 : 0.52))
  }
  p.link(first, n * 3, rows.length, false)
}

export function tailor({ t, pelvis, limbs }, d) {
  if (d.customBody) return
  const { skin, top, pants = top, sleeves = top, glove = skin, shirt = top,
    shoe = ink, sole = tone(shoe, 0.44), boot = shoe, bootY = 153, shoes,
    fit = 1, baggy = 0, drape = 0, sleeve = 'full', athletic = 0, waist = 1,
  } = d
  const ribs = [
    [959, 144 * fit, 96 * fit], [988, 143 * fit, 97 * fit], [1035, 135 * fit, 96 * fit],
    [1080, 128 * fit * waist, 90 * fit], [1150, 138 * fit * waist, 94 * fit],
    [1226, 156 * fit, 103 * fit], [1285, 175 * fit, 112 * fit],
    [1344, 182 * fit, 107 * fit], [1382, 175 * fit, 97 * fit],
    [1402, 153, 89], [1431, 75, 70],
  ]
  t.loft(d.bare ? skin : shirt, ribs, 32, { folds: drape ? 8 : 0, seam: 0.019 })
  t.loft(skin, [[1388, 77, 71], [1429, 62, 61], [1468, 52, 56, 0, 6],
    [1534, 54, 55, 0, 11]], 20)
  if (athletic) {
    for (const s of sides) {
      t.ball(top, [s * 75, 1292, 69], [91, 68, 38 * athletic], [0, s * 0.18, -0.18 * s], 18)
      for (let j = 0; j < 3; j++)
        t.ball(top, [s * 43, 1202 - 65 * j, 79 - 3 * j], [46, 41, 19 * athletic], [0, 0.22 * s, s * 0.13], 18)
    }
  }
  pelvis.loft(d.hips || pants, [[839, 91, 72, 0, -12], [872, 138, 97, 0, -10],
    [919, 158, 104, 0, -7], [962, 152, 98], [1008, 139, 93]], 24)
  for (const { s, thigh, shin, foot, arm, fore } of limbs) {
    const b = 1 + baggy * 0.25, a = 1 + drape * 0.27
    const upperLeg = [
      [482, 52 * b, 60 * b, 0, 6], [510, 58 * b, 65 * b, 0, 6],
      [558, 61 * b, 72 * b, 0, 3], [620, 65 * b, 74 * b, 0, 0],
      [710, 76 * b, 89 * b, 0, 3], [808, 81 * b, 101 * b, -s * 3, -1],
      [883, 83 * b, 97 * b, -s * 6, -7], [934, 76, 88, -s * 7, -6],
      [964, 51, 70, -s * 10, -5],
    ]
    const lowerLeg = [
      [94, 41, 48], [137, 40 * b, 47 * b], [179, 42 * b, 51 * b, 0, -5],
      [265, 49 * b, 61 * b, 0, -13], [345, 62 * b, 76 * b, s * 5, -17],
      [398, 63 * b, 74 * b, s * 4, -12], [454, 54 * b, 62 * b, 0, -4],
      [513, 56 * b, 64 * b, 0, 5], [538, 52 * b, 53 * b, 0, 5],
    ]
    if (baggy) upperLeg.splice(2, 0, [527, 72 * b, 76 * b, s * 4], [544, 64 * b, 68 * b])
    // A rolled cuff ends a loose trouser leg. Its folds and extra width
    // must not reappear on the bare calf or sock below it.
    if (d.leggings) {
      for (const r of lowerLeg) if (r[0] !== 94) {
        r[1] /= b
        r[2] /= b
      }
    } else if (baggy) {
      lowerLeg.splice(3, 0, [199, 59 * b, 62 * b, -s * 9], [221, 54 * b, 56 * b], [244, 63 * b, 67 * b])
    }
    if (d.tucked) for (const r of lowerLeg) {
      if (r[0] < d.tucked) {
        r[1] *= 0.76 / b
        r[2] *= 0.76 / b
      }
    }
    const folds = { folds: baggy ? 7 : 0, seam: 0.041 * baggy }
    thigh.loft(d.thighColor || pants, upperLeg, 24, folds)
    shin.loft(d.leggings || pants, lowerLeg, 24, d.leggings ? {} : folds)
    if (d.stitch) seam(thigh, d.stitch, upperLeg, s * 1.28, 2)
    if (bootY > 138) {
      const rings = lowerLeg.filter(([h]) => h < bootY - 17)
      const r = rings.at(-1)
      rings.push([bootY - 17, r[1] + 3, r[2] + 3, r[3], r[4]],
        [bootY - 5, r[1] + 7, r[2] + 7, r[3], r[4]],
        [bootY, r[1] + 5, r[2] + 5, r[3], r[4]])
      shin.loft(boot, rings.map(([y, x, z, ox, oz]) => [y, x + 6, z + 6, ox, oz]), 20)
    }
    if (!d.noShoes) boots(foot, s, shoe, sole, shoes)
    const bare = sleeve === 'none'
    const upper = [
      [1041, 37 * a, 38 * a], [1080, 46 * a, 51 * a], [1136, 49 * a, 57 * a, 0, 3],
      [1211, 57 * a, 68 * a, 0, 5], [1279, 55 * a, 65 * a], [1332, 67 * a, 74 * a, -s * 4, 0],
      [1360, 66 * a, 72 * a, -s * 8], [1391, 53 * a, 59 * a, -s * 13],
      [1411, 31 * a, 37 * a, -s * 21], [1416, 11, 11, -s * 22],
    ]
    if (sleeve === 'short' || sleeve === 'rolled') {
      const start = sleeve === 'short' ? 1213 : 1097
      arm.loft(skin, upper, 20)
      arm.loft(sleeves, [[start, 67 * a, 74 * a], [start + 12, 69 * a, 77 * a],
        ...upper.filter(([h]) => h > start + 12).map(([h, r, z, x]) => [h + 5, r + 6, z + 7, x])], 22)
    } else arm.loft(bare ? skin : sleeves, upper, 22, { folds: drape ? 6 : 0, seam: 0.031 })
    const lower = [
      [787, 31, 36], [824, 32 * a, 39 * a], [904, 38 * a, 43 * a], [978, 48 * a, 52 * a],
      [1020, 54 * a, 59 * a], [1082, 43 * a, 50 * a], [1105, 36 * a, 42 * a],
    ]
    if (drape && sleeve === 'full') lower.splice(2, 0, [847, 47 * a, 49 * a], [874, 46 * a, 55 * a])
    fore.loft(sleeve === 'full' ? (d.forearm || sleeves) : skin, lower, 20, { folds: drape ? 7 : 0, seam: 0.025 })
    if (d.glove) fore.loft(glove, [[777, 36, 43], [812, 38, 45], [852, 40, 46]], 16)
  }
}

