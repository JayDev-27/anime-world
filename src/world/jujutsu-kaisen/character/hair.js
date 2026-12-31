import { splitLock } from '../../../shared/cast/locks.js'
import { tone } from '../../../shared/cast/sculpt.js'

// The wrap gathers the roots close to the head. Broad locks cross one
// another just above the band and curve back before the tips fan out.
export function swept(h, d) {
  const groups = [
    [-93, -148, 111, 23], [-78, -127, 162, 15], [-64, -129, 187, -21],
    [-48, -81, 211, -51], [-32, -101, 161, 24], [-16, -23, 237, -32],
    [1, 63, 207, -27], [18, 20, 178, 46], [36, 103, 220, -18],
    [53, 122, 156, 46], [71, 136, 184, -16], [88, 151, 131, 15],
  ]
  for (const [i, [x, end, height, depth]] of groups.entries()) {
    const k = x / 96, z = 111 - 49 * k * k, y = 38 + 12 * k * k
    const c = tone(d.hair, 0.91 + 0.084 * Math.cos(i * 4.1))
    const axis = [1, 0, -k]
    const bias = Math.sin(i * 2.4) * 13
    const path = [
      [x, y - 12, z - 16, 13, 8], [x, y + 9, z, 17, 12],
      [x + bias, y + 32, z + 8, 21, 12],
      [x * 0.72 + end * 0.28 + bias, height * 0.58 + 21, z - 1, 19, 12],
      [x * 0.37 + end * 0.63, height - 23, z * 0.39 + depth * 0.61, 10, 7],
      [end, height, depth],
    ]
    h.tress(c, path, axis, 12)
    splitLock(h, c, path, axis, i * 1.37, 0.76)
  }
}

// Shorter, irregular points fall over the clipped hairline. Above them
// the tips turn outward from the crown, with a darker strand at the root.
export function crop(h, d) {
  const tips = [
    [-99, 12, 14], [-80, 36, 8], [-65, 25, 16], [-57, 52, -7],
    [-32, 45, -12], [-18, 66, 4], [4, 37, -14], [19, 58, 6],
    [36, 55, -11], [58, 34, -13], [63, 48, 6], [80, 26, -7], [100, 18, -13],
  ]
  for (const [i, [x, y, bend]] of tips.entries()) {
    const k = x / 102, z = 110 - 52 * k * k
    const c = tone(d.hair, 0.89 + 0.1 * Math.sin(i * 2.4))
    const axis = [1, 0, -k]
    const path = [
      [x * 0.7, 119 - 34 * k * k, z - 24, 15, 11],
      [x * 0.93 + bend, y + 45, z + 1, 17, 10],
      [x + bend * 0.66, y + 24, z + 7, 12, 7],
      [x + bend * 0.37, y + 10, z + 6, 5, 4], [x, y, z + 1],
    ]
    h.tress(c, path, axis)
    if (i % 3 !== 1) splitLock(h, c, path, axis, i + 0.4, 0.61)
    const rise = 134 - 61 * k * k + 22 * Math.sin(i * 4.45)
    const plume = [
      [x * 0.8, 82 - 30 * k * k, z - 24, 13, 10],
      [x + bend, 91 - 36 * k * k, z + 1, 19, 13],
      [x + bend * 0.5, rise - 15, z + 3, 12, 8],
      [x * 1.12 - bend, rise, z + 11 * Math.cos(i * 2.71)],
    ]
    h.tress(c, plume, axis)
    splitLock(h, c, plume, axis, i * 0.71, 0.7)
  }
}
