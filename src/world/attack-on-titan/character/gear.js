import { sides, tone } from '../../../shared/cast/sculpt.js'
import { belt, steel, pearl, pouch } from '../../../shared/cast/tailor.js'
import { studs, jacket } from '../../../shared/cast/accessories.js'
import { shirt } from '../../../shared/cast/street.js'
import { cape } from '../../../shared/cast/layers.js'

const leather = 0x3d281f, edge = 0x291b1a, mahogany = 0x562d24, bolt = 0xc8985e
const barrel = 0x68727b, plate = 0x8f9aa2, rubber = 0x212329
export const coat = 0x98603b, boot = 0x3c2423, flight = 0x37462d
export const kit = {
  equip: { pose: drawn, curlHand: 0.958, training: false },
  top: 0xd9c9a7, sleeves: coat, pants: 0xe3dace, shoe: boot, bootY: 475, sole: 0x211a1d,
  tucked: 458, curlHand: 0.37, spread: 0.064, armOut: 0.085, fit: 0.974,
}

// The patch is constructed as a backing panel with two rows of feathers.
// For the jacket it lies on the chest. For the mantle it curves around
// the back and shares the moving train's skin weights.
function patch(p, x, y, z, size, reverse = false) {
  const f = reverse ? -1 : 1
  function pt(u, v, depth, w, r) {
    const curve = reverse ? (size > 2 ? v * 0.32 : 0) + Math.abs(u) * 0.081 : u * 0.42
    return [x + f * u * size, y + v * size, z + (depth - curve) * size * f,
      w * size, r * size]
  }
  p.tube(0xd4cbbc, [pt(0, 42, 0, 36, 6), pt(0, -16, 0, 36, 6),
    pt(0, -40, 0, 2, 5)], 1, 12, { axis: [1, 0, 0], square: 0.18 })
  p.tube(0x464754, [pt(0, 39, 4, 33, 5), pt(0, -14, 4, 33, 5),
    pt(0, -36, 4, 1, 5)], 1, 12, { axis: [1, 0, 0], square: 0.18 })
  for (const s of sides) {
    const c = s > 0 ? 0xedece0 : 0x6f91ac
    for (let j = 0; j < 5; j++) {
      p.lock(tone(c, 0.9 + j * 0.06), [pt(-s * 7, -25 + j * 8, 13 + s, 2, 2),
        pt(s * 15, -7 + j * 7, 13 + s, 3.3, 3), pt(s * (20 + 2 * j), 7 + j * 7, 13 + s, 0.4, 0.4)])
    }
    p.tube(c, [pt(-s * 13, -20, 17, 1, 2), pt(s * 9, 6, 17, 2.1, 2.5),
      pt(s * 21, 29, 17, 1, 1)], 1, 6)
  }
}

function harness({ t, pelvis, limbs }) {
  // The abdominal strap passes below the cropped jacket. Each half
  // terminates above the hip swivel to allow twisting at the waist.
  t.loft(leather, [[1251, 177, 118], [1286, 183, 119]], 32)
  t.box(steel, [0, 1269, 121], [47, 43, 9], 2)
  t.box(edge, [0, 1269, 126], [33, 27, 4])
  t.box(steel, [10, 1269, 129], [26, 5, 3])
  pelvis.loft(0x462825, [[837, 169, 124], [887, 178, 138], [938, 169, 124],
    [1005, 152, 107]], 28, { folds: 7, seam: 0.031 })
  for (const { s, thigh, shin } of limbs) {
    t.tube(leather, [[s * 140, 1413, 42, 19, 7], [s * 111, 1310, 93, 19, 7],
      [s * 94, 1189, 93, 18, 7], [s * 118, 1023, 60, 17, 7]], 1, 8, { square: 0.32 })
    pelvis.tube(s === 1 ? mahogany : 0x361e1d,
      [[s * 134, 967, 78, 24, 10], [0, 921, 131, 27, 11], [-s * 138, 859, 83, 20, 7]],
      1, 10, { axis: [0, 1, 0], square: 0.45 })
    for (const y of [686, 762]) {
      const r = y === 686 ? 82 : 87
      thigh.loft(leather, [[y - 18, r, r + 13], [y + 19, r + 3, r + 16]], 22)
      thigh.box(plate, [s * 18, y, r + 14], [46, 41, 8], 3)
      thigh.box(mahogany, [s * 18, y, r + 18], [31, 29, 4])
    }
    for (const z of sides) thigh.tube(leather, [[s * 65, 832, z * 78, 15, 7],
      [s * 43, 684, z * 88, 15, 6], [-s * 23, 553, z * 74, 14, 5], [-s * 48, 476, z * 43, 11, 4]],
      1, 8, { square: 0.29 })
    shin.loft(boot, [[393, 64, 77, 0, -9], [454, 76, 84], [476, 76, 86]], 20)
    shin.tube(boot, [[0, 415, 53, 58, 36], [-s * 13, 501, 56, 53, 23],
      [-s * 33, 536, 53, 14, 7]], 1, 11, { square: 0.47 })
    shin.loop(edge, [0, 188, -7], 51, 59, 10, 'xz')
    shin.box(bolt, [s * 52, 188, -4], [11, 24, 35], 2)
  }
  belt(pelvis, edge, steel, 993, 55, 163, 119)
}

// The scabbards have independent rails, etched dividers and a gas cylinder
// on the outside. Attach to the hip, keeping the knee free of the housing.
function maneuver(p) {
  p.box(rubber, [0, 937, -175], [292, 169, 112], 12)
  for (const s of sides) {
    const a = s * 225
    p.tube(plate, [[s * 77, 924, -193], [s * 77, 924, -251]], 75, 22)
    p.loop(rubber, [s * 77, 924, -251], 58, 58, 9)
    p.ball(steel, [s * 77, 924, -259], [29, 29, 13])
    p.tube(leather, [[s * 83, 949, -155, 21], [s * 171, 884, -154, 18], [a, 801, -128, 23]])
    const at = (offset, y, z) => [a + s * offset, 773 + y + z * 0.235, z - 129]
    const rot = [-0.231, 0, 0]
    p.box(barrel, at(0, 0, 0), [95, 127, 531], 5, rot)
    for (const offset of [-46, 45]) p.box(steel, at(0, offset, 0), [103, 8, 542], 2, rot)
    for (let j = -1; j <= 1; j++)
      p.box(0x414d58, at(49, 28 * j, 0), [6, 12, 519], 2, rot)
    for (const z of [-248, -142, 114, 231]) {
      p.box(plate, at(0, 0, z), [109, 142, 21], 2, rot)
      for (const y of [-41, 41]) p.ball(steel, at(56, y, z), [6, 7, 7], null, 8)
    }
    p.box(rubber, at(0, 0, 264), [89, 113, 28], 6, rot)
    for (const y of [-36, 0, 35]) p.box(steel, at(0, y, 277), [68, 13, 9], 2, rot)
    p.tube(plate, [at(11, 98, -232), at(11, 98, 149)], 33, 14)
    for (const z of [-223, -98, 64, 139]) p.tube(rubber, [at(11, 98, z - 6), at(11, 98, z + 6)], 36, 14)
    p.tube(bolt, [at(11, 99, 150), at(11, 99, 187)], 17)
    p.tube(rubber, [at(11, 99, 187), [a, 991, 101], [s * 182, 1021, 57], [s * 136, 988, 31]], 7)
    p.tube(rubber, [[s * 97, 971, -221], [s * 142, 959, -257],
      [s * 194, 855, -344], at(8, 96, -214)], 8)
  }
}

export function uniform(parts, d) {
  const { t, cloak, pelvis, limbs } = parts
  shirt(t, d.top)
  harness(parts)
  if (!d.training) maneuver(pelvis)
  if (d.battle && d.id !== 'levi-ackerman' && d.id !== 'mikasa-ackerman') blades(parts)
  if (!d.noCoat) {
    jacket(t, coat, { lapel: 0xb4774e, lining: 0x6c402f, hem: 1118, open: 1.31, button: null })
    for (const { s, arm, fore } of limbs) {
      arm.box(0x77442b, [0, 1404, 0], [109, 17, 58], 4, [0, 0, -s * 0.21])
      arm.ball(bolt, [-s * 34, 1418, 6], [9, 5, 9])
      arm.box(0x563c36, [s * 66, 1331, 9], [14, 96, 79], 3, [0, 0, -s * 0.05])
      for (let j = -2; j <= 2; j++)
        arm.box(j < 0 ? 0x93a7b4 : 0xe9daca, [s * 76, 1337, j * 11], [6, 44, 9], 1, [-j * 0.17, 0, 0])
      fore.loft(0x784429, [[796, 46, 51], [854, 48, 54]], 18)
      fore.box(coat, [s * 43, 825, 6], [18, 26, 37], 3)
      fore.ball(bolt, [s * 51, 825, 6], [6, 7, 7])
      pouch(t, 0x8c5538, [s * 117, 1217, 107], [91, 121, 21], s * 0.462, bolt)
      studs(t, 0xe8bf8b, [s * 85, 1147, 106], [s * 152, 1147, 69], 6, 2.1)
    }
    patch(t, 116, 1212, 124, 0.81)
  }
  if (d.mantle) {
    cape(cloak, flight, { hem: 879, width: 346, opening: 1.78, lining: 0x233125, wind: 46, depth: 0.051 })
    t.loft(flight, [[1295, 74, 31, 0, -154], [1374, 146, 75, 0, -101], [1451, 121, 61, 0, -61]], 18)
    t.tube(flight, [[-89, 1394, 91, 28], [0, 1370, 118, 32], [89, 1394, 91, 28]])
    t.ball(bolt, [0, 1369, 147], [16, 16, 7])
    patch(cloak, 0, 1174, -235, 2.21, true)
  } else if (!d.noCoat && !d.hooded) patch(t, 0, 1254, -130, 1.97, true)
}

export function blades(parts) {
  for (const { held } of parts.limbs) {
    held.box(rubber, [0, 0, 0], [37, 172, 42], 7)
    held.box(steel, [0, 94, 0], [61, 57, 112], 7)
    held.tube(plate, [[0, -84, 0], [0, -104, 61], [0, 45, 123], [0, 88, 26]], 9)
    held.tube(0xd1dce1, [[0, 115, 0, 7, 27], [0, 730, 0, 6, 27],
      [0, 803, -17, 4, 9]], 1, 8, { axis: [1, 0, 0], square: 0.25 })
    held.box(pearl, [0, 423, 26], [4, 616, 5])
    for (let k = 0; k < 6; k++) held.box(0x64717b, [0, 182 + k * 97, 0], [15, 3, 53], 0, [0.49, 0, 0])
  }
}
export function drawn({ limbs }, { stride, breath, air }) {
  for (const limb of limbs) {
    const s = limb.s
    limb.arm.rotation.set(0.15 + 0.27 * stride, 0, s * (0.31 + 0.086 * stride))
    limb.elbow.rotation.set(-0.61 - 0.54 * stride - 0.31 * air, 0, 0)
    limb.held.rotation.set(2.53 + 0.38 * stride + 0.033 * breath, s * 0.07, -s * 0.23)
    limb.hand.rotation.x = 0.17
  }
}
