import { sides, tone } from '../../../shared/cast/sculpt.js'
import { blade, bladeGrip, carry } from '../../../shared/cast/arms.js'
import { black, white } from './haori.js'

const steel = 0x82919d, ivory = 0xdfd7c9, red = 0x882234, brass = 0xb18c4f
const tip = (x, y, z) => [x / 1000, y / 1000, z / 1000]
const angle = 0.51, axis = [Math.cos(angle), 0, Math.sin(angle)]
const long = carry(-1, 0.73), short = carry(1, 0.81)
const both = (rig, state) => { long(rig, state); short(rig, state) }

export const grips = {
  ichigo: { ...bladeGrip, tip: tip(51 * axis[0], 1450, 51 * axis[2]) },
  rukia: { ...bladeGrip, tip: tip(26, 938, 18) },
  renji: { ...bladeGrip, tip: tip(0, 1192, 0) },
  kisuke: { ...bladeGrip, tip: tip(21, 781, 16) },
  6: { ...bladeGrip, tip: tip(39, 902, 25) },
  10: { ...bladeGrip, tip: tip(51, 1071, 36) },
  11: { ...bladeGrip, tip: tip(67, 1452, 85), curlHand: [0.92, 0.63] },
  1: { ...bladeGrip, dualGrip: true, tip: tip(94, 978, 66), otherTip: tip(-61, 717, -43),
    pose: both, curlHand: [0.93, 0.93] },
}

function bands(p, half, c, trim) {
  p.loft(c, [[-half, 18, 18], [half, 18, 18]], 13)
  for (let j = 0; j < 17; j++) {
    const y = (j / 16 * 2 - 1) * (half - 8)
    p.loft(j % 2 ? tone(c, 0.81) : trim, [[y - 6, 20], [y + 4, 20.5]], 13)
  }
  p.ball(trim, [0, -half, 0], [22, 19, 23])
}

export function cleaver(p) {
  bands(p, 174, 0xe2ded0, 0xaca698)
  const rows = [[163, -1, 17], [213, -23, 64], [331, -39, 101], [748, -45, 104],
    [993, -47, 98], [1198, -24, 76], [1361, 12, 37], [1450, 51, 1]]
  function shape(c, edge, width, depth) {
    const path = rows.map(([y, x, half]) => {
      const a = x + edge * half
      return [a * axis[0], y, a * axis[2], half * width, Math.min(depth, half * width)]
    })
    p.tube(c, path, 1, 12, { axis, square: 0.47 })
  }
  shape(0x1b202d, 0.11, 0.89, 17)
  shape(steel, -0.69, 0.31, 13)
  shape(0xe3e7ef, -0.937, 0.064, 5)
  p.tube(ivory, [[0, -162, 0, 13, 7], [25, -191, 9, 21, 5], [28, -249, 51, 17, 4],
    [51, -294, 37, 15, 4], [76, -371, 54, 13, 2]], 1, 7)
}

export function segmented(p) {
  bands(p, 131, 0x803528, 0xccaf73)
  p.box(brass, [0, 145, 0], [126, 26, 119], 8)
  for (let j = 0; j < 7; j++) {
    const y = 166 + j * 139
    const w = 56 - j * 2
    p.loft(0x28242f, [[y - 6, 28, 13], [y + 12, 28, 13]], 9)
    const point = (x, h, w, d) => [x * axis[0], y + h, x * axis[2], w, d]
    p.tube(steel, [point(0, 6, w, 14), point(-2, 31, w + 1, 15),
      point(7, 107, w - 4, 12), point(10, 131, w - 9, 11)], 1, 8, { axis, square: 0.52 })
    p.tube(black, [point(-6, 13, 22, 16), point(6, 121, 17, 14)], 1, 7, { axis })
    p.tube(ivory, [point(-w * 0.69, 51, 21, 13), point(-w - 38, 30, 25, 11),
      point(-w - 78, -26, 2, 1)], 1, 7, { axis })
  }
  p.tube(steel, [[9, 1130, 3, 32, 11], [0, 1192, 0, 1, 1]], 1, 7)
}

export function snowfall(p) {
  blade(p, { edge: 0xc9e5f1, trim: white, grip: ivory, width: 21, length: 804, dir: 1, swept: 32, guard: 69 })
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2
    p.loop(white, [Math.cos(a) * 33, 133, Math.sin(a) * 33], 31, 31, 6, 'xz', 14)
  }
  p.tube(white, [[0, -139, 0, 16, 6], [24, -214, 32, 15, 5], [81, -288, 12, 14, 5],
    [54, -373, 43, 16, 5], [23, -423, 109, 15, 5], [43, -532, 142, 16, 4],
    [133, -573, 115, 10, 1]], 1, 7)
}

export function captainBlade(limbs, division) {
  const p = limbs[0].held
  if (division === 1) {
    for (const { s, held } of limbs) {
      const large = s < 0
      blade(held, { edge: 0x333142, inlay: 0xc9d7e3, grip: 0x652632, trim: brass,
        length: large ? 844 : 583, width: large ? 64 : 51, swept: large ? 115 : -75,
        angle: 0.61, dir: 1, guard: 88 })
      held.loop(brass, [0, 134, 0], 94, 88, 9, 'xz')
      for (let i = 0; i < 3; i++) held.tube(tone(red, 0.84 + 0.12 * i), [[0, -137, 0, 12, 7],
        [11 * (i - 1), -167, 0, 8, 6], [18 * (i - 1), -243, 11 * i, 7, 5]])
    }
  }
  if (division === 6) {
    blade(p, { edge: 0xabbaca, trim: brass, grip: 0x8395a7, length: 768,
      width: 23, swept: 47, guard: 72, dir: 1 })
    for (const s of sides) p.box(brass, [0, 133, 51 * s], [117, 16, 12], 3)
    for (const s of sides) p.box(brass, [s * 52, 133, 0], [12, 16, 117], 3)
  }
  if (division === 10) {
    blade(p, { edge: 0xaac4cd, trim: 0xd7c270, grip: 0x22483d, length: 937,
      width: 24, swept: 62, guard: 73, dir: 1 })
    for (const s of sides) {
      p.tube(brass, [[0, 133, 0], [0, 133, 55 * s], [31 * s, 133, 92 * s]], 11)
      p.tube(brass, [[0, 133, 0], [55 * s, 133, 0], [92 * s, 133, -31 * s]], 11)
    }
    for (let j = 0; j < 9; j++) p.loop(steel, [0, -142 - 14 * j, 0], 8, 14, 3.5, j % 2 ? 'yz' : 'xy', 9)
  }
}

export function hiddenBlade(p) {
  blade(p, { edge: 0x40313b, trim: 0xc4a463, grip: 0x55342b, length: 647,
    width: 28, guard: 55, swept: 26, dir: 1 })
  p.tube(0xc8a55a, [[0, -119, 0], [0, -146, 0], [0, -172, -18], [0, -172, -54],
    [0, -154, -76], [0, -123, -79]], 17)
  p.loop(red, [0, 131, 0], 67, 49, 8, 'xz')
  p.tube(red, [[-29, 132, 2], [-52, 79, 12], [-37, 0, 54], [-57, -94, 49], [14, -178, 62]], 7)
}
