import { cream, gold, iron, pi } from './kit.js'
import { workshop } from './workshop.js'

// Resolve after both sides of the canal have registered their addresses. Calling
// workshop earlier would also change the seeded sequence for later buildings.
export function streetWindows(k, directory, frames) {
  const { box, ball, part, post, origin, sign } = k
  const wood = 0x613321
  for (const { x, y, z, dx, dz, paint, blade } of frames) {
    const door = directory.nearest({ x: x + dx * 4.05, z: z + dz * 4.05 })
    if (!door) continue
    door.face = { size: { style: 'glazed', w: 1.5, h: 2.72, paint: 0x764432, trim: iron } }
    const home = door.home,
      stock = home.trade.stock
    origin(x, y, z, Math.atan2(dx, dz))
    const { item, wheel } = workshop(k, { address: home, trim: paint, wood })
    const accent = [0x863d2d, 0x26625a, 0x244667, 0xbe7932][home.id % 4]
    if (blade) {
      for (const side of [-1, 1])
        sign(
          [
            '茶',
            '船',
            '硝',
            '帆',
            '図',
            '麦',
            '宿',
            '面',
            '金',
            '縄',
            '魚',
            '郵',
            '灯',
            '櫂',
            '本',
            '関',
          ][home.kind],
          blade + side * 0.11,
          4,
          4.93,
          1.61,
          1.17,
          (side * pi) / 2,
          '#233d50',
        )
    }
    // Shelved goods stay behind the walking line. The apron and lintel
    // are above head height even on the narrow rear alleys.
    for (const s of [-1, 1]) {
      const c = s * 2.34
      box(wood, c, 1.83, 3.74, 2.68, 1.69, 0.055)
      for (const d of [-1, 1]) {
        box(cream, c + d * 1.32, 1.884, 3.887, 0.128, 1.941, 0.233)
        box(gold, c + d * 1.237, 1.82, 3.985, 0.028, 1.473, 0.026)
      }
      box(0xd79658, c, 1.79, 3.867, 2.47, 0.077, 0.249)
      for (let row = 0; row < 2; row++) {
        const base = row ? 1.838 : 1.14
        box(row ? 0x342b2c : 0x30232a, c, base + 0.29, 3.774, 2.45, 0.641, 0.024)
        if (s < 0 && ['keel', 'oar', 'rope'].includes(stock)) {
          if (!row) wheel(c, 1.781, 3.877, 0.497)
          continue
        }
        for (let j = -2; j <= 2; j++) {
          const u = c + j * 0.476
          if ((j + row + home.id + 2) % 7 === 0) continue
          item(
            u,
            base,
            3.878,
            row && j % 2 === 0 ? ['glass', 'mail', 'book', 'cloth'][home.kind % 4] : stock,
          )
        }
      }
      for (const a of [-1, 1]) {
        box(0x956742, c + a * 0.707, 1.867, 3.997, 0.042, 1.525, 0.043)
        box(gold, c + a * 1.31, 0.72, 3.892, 0.127, 0.127, 0.047, 0, 0, pi / 4)
      }
      box(cream, c, 2.599, 3.908, 2.774, 0.123, 0.356)
      box(accent, c, 2.814, 3.966, 2.541, 0.34, 0.171)
      for (let j = -4; j <= 4; j++) {
        const hue = j % 2 ? accent : cream
        box(hue, c + 0.281 * j, 2.911, 4.424, 0.28, 0.062, 1.014, 0, 0.24)
        box(hue, c + 0.281 * j, 2.714, 4.901, 0.28, 0.169, 0.051)
        ball(hue, c + 0.281 * j, 2.626, 4.901, 0.28, 0.116, 0.056)
      }
      for (let i = 0; i < 3; i++) box(wood, c + (i - 1) * 0.823, 0.662, 3.87, 0.781, 0.54, 0.052)
      const u = s * 0.843
      post(iron, u, 2.335, 4.015, 0.219, 0.377, 0.213)
      part('glass', 0xffda88, u, 2.361, 4.02, 0.247, 0.257, 0.247)
      part('cone', iron, u, 2.614, 4.02, 0.37, 0.262, 0.37)
      box(gold, s * 0.383, 0.635, 3.872, 0.444, 0.041, 0.053)
    }
    const plaque = home.trade.name.toUpperCase()
    sign(plaque, 0, 2.989, 3.947, 2.17, 0.377, 0, '#243840')
  }
  origin()
}
