import { neighbor, frontage } from './quarters.js'
import { venues } from './districts.js'
import { random } from '../leaf/route.js'
export const archive = {
  id: 'sand.records',
  name: 'Records Office',
  x: -33,
  z: -49,
  h: 7,
  r: 13,
  open: true,
}
export function layout(scale = true) {
  const rand = random(407)
  const blocks = []
  for (const side of [-1, 1])
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 8; i++) {
        if (!row && i > 4) continue
        const at = 42 - 15 * i
        const center =
          venues[
            [
              [5, 0, 2, 7],
              [4, 6, 3, 1],
            ][side < 0 ? 0 : 1][Math.floor(i / 2)]
          ]
        const z = row ? center.z - 15 * (i % 2) : at
        const facing = row ? center.side : side
        const lot = row === 0 ? -1 : (row - 1) * 2 + (i % 2)
        const venue =
          lot < 0
            ? frontage(side, i)
            : lot === 0
              ? center
              : neighbor(center, lot)
        const r = 5 + rand(),
          h = 7 + Math.floor(rand() * 4) * 3,
          dome = rand() > 0.55
        blocks.push({
          id: 'sand.' + [side, row, i].join('.'),
          x: row
            ? center.x +
              (row === 2 ? facing * (17 + Math.sin(i * 2 + side)) : 0)
            : side * 15,
          z,
          venue,
          entry: row === 0 && Math.abs(z) < 18 ? -side : facing,
          r: lot < 0 ? Math.min(5.14, r) : lot > 0 ? Math.min(5.32, r) : r,
          h: lot === 2 ? Math.min(10, h) : lot === 1 ? Math.min(13, h) : h,
          side: facing,
          dome: lot === 1 ? false : dome,
        })
      }
  return scale ? blocks.map(enlarge) : blocks
}
export function enlarge(a) {
  return {
    ...a,
    r: Math.min(
      a.venue?.lot === 3 ? 5.84 : 6.48,
      a.r * (a.venue?.lot === 2 ? 1.08 : 1.18),
    ),
    h: a.venue?.lot === 2 && !a.dome ? a.h : a.h * 1.14,
  }
}
export const houses = layout()
