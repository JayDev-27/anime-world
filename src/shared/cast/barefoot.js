import { tone } from './sculpt.js'

// Dimensions in the existing ankle bind frame. The outside of the foot is
// shorter. Turn the nails with their respective toes and preserve heel roll.
export function barefoot({ foot: p, s }, skin) {
  p.loft(skin, [[0, 47, 95, 0, 34], [7, 57, 108, 0, 37], [29, 57, 106, 0, 36],
    [52, 48, 87, 0, 19], [84, 39, 58], [128, 38, 46]], 22, { square: 0.66 })
  for (let j = 0; j < 5; j++) {
    const r = 14 - 1.57 * j, z = 143 - 2.29 * j ** 1.63
    const x = s * (-42 + 26.1 * j - j * j * 0.82)
    p.ball(skin, [x, r + 1, z], [r, r, 33 - 2 * j], [0, -s * 0.034, 0], 10)
    p.ball(tone(skin, 1.16), [x, r * 1.9, z + 14 - j], [r * 0.61, 2, r * 0.83], null, 7)
  }
}
