import { sides, tau, tone } from './sculpt.js'
import { steel, ink } from './tailor.js'

// Separate lames keep the silhouette articulated at each hinge.
export function lames(p, metal, y, n, height, radius, step, { depth = 1, end = 0, trim = ink, square = 0.78 } = {}) {
  for (let i = 0; i < n; i++) {
    const h = y + i * height
    const r = radius + i * step, z = r * depth
    p.loft(metal, [[h, r + 4, z + 5, 0, end, trim], [h + 5, r + 5, z + 6, 0, end, tone(metal, 1.18)],
      [h + height * 0.8, r, z, 0, end], [h + height + 4, r + step, z + step * depth, 0, end, tone(metal, 0.7)]], 16, { square })
  }
}

export function pauldron(arm, c, s, { trim = steel, spikes = 0, width = 1 } = {}) {
  arm.loft(c, [[1262, 89 * width, 108], [1273, 96 * width, 112], [1343, 86 * width, 102],
    [1380, 77 * width, 89], [1419, 48 * width, 69], [1433, 19 * width, 31]], 18)
  arm.loop(trim, [0, 1274, 0], 95 * width, 113, 7, 'xz')
  for (let j = 0; j < 5; j++) {
    const a = j * Math.PI * 0.25
    arm.ball(trim, [s * Math.sin(a) * 91 * width, 1291, Math.cos(a) * 109], [6, 7, 6], null, 8)
  }
  for (let i = 0; i < spikes; i++) {
    const a = (i - (spikes - 1) / 2) * tau / 7
    const x = s * Math.cos(a), z = Math.sin(a)
    arm.lock(trim, [[x * 53, 1352, 71 * z, 29, 27], [x * 74, 1407, 92 * z, 18, 17],
      [x * 115, 1481 + Math.cos(a) * 22, 124 * z]])
  }
}

export function knuckles(hand, s, metal = steel, studs = ink) {
  hand.box(metal, [s * 21, -47, 0], [15, 72, 78], 5)
  for (let k = -1.5; k <= 1.5; k++) {
    hand.box(metal, [s * 18, -84, k * 21], [23, 26, 19], 3)
    hand.ball(studs, [s * 28, -83, k * 21], [6, 7, 7], null, 8)
  }
}

export function greave(shin, c, trim = steel) {
  shin.loft(c, [[108, 55, 67], [138, 54, 68], [263, 65, 79, 0, -11],
    [378, 75, 89, 0, -9], [424, 68, 81], [457, 72, 85]], 12, { square: 0.84 })
  shin.tube(trim, [[0, 124, 67, 11, 7], [0, 259, 71, 8, 8], [0, 425, 85, 19, 12]], 1, 7)
  shin.loft(trim, [[411, 13, 18, 0, 83], [491, 73, 47, 0, 64],
    [538, 54, 43, 0, 65], [569, 8, 17, 0, 72]], 8)
  for (const s of sides) shin.ball(c, [s * 55, 505, 74], [10, 10, 12], null, 8)
}
