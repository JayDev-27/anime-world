import * as T from 'three'
import { kit, iron, gold, pi } from './kit.js'
import { coach } from './express.js'

export function saloon(group, k) {
  const x = -coach,
    walnut = 0x643122,
    bottle = 0x15544c,
    velvet = 0x9c3430
  const { box, post, ball, sign, part } = k
  const doors = []
  for (let j = -8; j <= 8; j++)
    box(j % 2 ? 0x865034 : 0x77422d, x, 2.48, j * 0.21, 10.36, 0.11, 0.203)
  box(0x193e49, x, 2.537, 0, 10.15, 0.01, 1.52)
  for (const s of [-1, 1]) {
    for (const off of [0.61, 0.7]) box(gold, x, 2.545, s * off, 10.17, 0.006, 0.031)
    const z = 1.79 * s
    box(bottle, x, 5.33, z, 10.42, 0.4, 0.19)
    box(gold, x, 5.11, z, 10.4, 0.075, 0.23)
    for (const q of [-1, 1]) {
      const panel = new T.Group(),
        d = kit(panel)
      group.add(panel)
      panel.position.set(x, 0, z)
      doors.push({ panel, s, q })
      d.box(walnut, 0, 3.83, 0, 0.94, 2.6, 0.12)
      d.box(bottle, 0, 3.14, 0, 0.83, 0.99, 0.143)
      d.box(gold, 0, 4.34, 0, 0.71, 1.2, 0.141)
      d.box(0x385b6b, 0, 4.34, 0, 0.63, 1.1, 0.154)
      d.box(gold, 0, 4.37, 0, 0.61, 0.036, 0.175)
      for (const face of [-1, 1]) d.post(gold, -q * 0.31, 3.55, face * 0.103, 0.052, 0.36, 0.052)
      d.finish()
      const u = x + q * 3.02
      box(bottle, u, 3.04, z, 4.18, 1.14, 0.19)
      box(gold, u, 3.54, z, 4.21, 0.08, 0.23)
      box(walnut, u, 3.52, z - s * 0.09, 4.22, 0.15, 0.31)
      for (let i = 0; i < 4; i++) {
        const at = x + q * (1.03 + i * 1.34)
        box(walnut, at, 4.26, z, 0.15, 1.87, 0.195)
        box(gold, at, 4.26, z, 0.052, 1.89, 0.222)
        if (i < 3) {
          const windowX = at + q * 0.67
          part('arch', gold, windowX, 4.56, z, 1.22, 1.15, 2.06)
          box(gold, windowX, 4.36, z, 1.26, 0.048, 0.082)
          for (const r of [-1, 1])
            box(
              velvet,
              at + q * 0.116,
              4.32,
              z - s * (0.131 + r * 0.035),
              0.105,
              1.55,
              0.063,
              0,
              0,
              r * 0.061,
            )
        }
      }
      box(walnut, u, 2.765, s * 1.32, 3.92, 0.42, 0.75)
      box(velvet, u, 3.02, s * 1.32, 3.97, 0.164, 0.79)
      // Buttoned backrest, piping and brass luggage clasps.
      for (const y of [3.105, 3.545]) box(gold, u, y, s * 1.563, 3.91, 0.028, 0.024)
      for (let j = -4; j <= 4; j++)
        box(0x761e24, u + j * 0.413, 3.325, s * 1.571, 0.026, 0.421, 0.034)
      for (const dx of [-1.95, 1.95]) {
        box(walnut, u + dx, 3.112, s * 1.3, 0.073, 0.42, 0.74)
        box(gold, u + dx, 3.342, s * 1.3, 0.085, 0.042, 0.75)
      }
      box(velvet, u, 3.31, s * 1.647, 3.95, 0.55, 0.134)
      for (let j = 0; j < 11; j++)
        ball(gold, u + (j - 5) * 0.343, 3.31, s * 1.564, 0.049, 0.049, 0.051)
      post(gold, u, 4.92, s * 1.22, 0.05, 4, 0.05, 0, 0, pi / 2)
      for (let j = -3; j <= 3; j++) box(walnut, u + j * 0.57, 4.91, 1.48 * s, 0.075, 0.073, 0.56)
      box(0x925737, u, 5.123, s * 1.5, 1.11, 0.34, 0.44)
      for (const v of [-1, 1]) {
        box(gold, u + v * 0.35, 5.117, s * 1.266, 0.12, 0.124, 0.025)
        box(walnut, u + v * 0.35, 5.117, s * 1.248, 0.071, 0.083, 0.021)
      }
      box(iron, u, 5.144, s * 1.237, 0.311, 0.05, 0.055)
      for (const v of [-1, 1]) box(0x392421, u + v * 0.35, 5.123, s * 1.5, 0.08, 0.36, 0.453)
    }
    box(walnut, x + s * 5.14, 3.97, 0, 0.16, 3.09, 3.62)
    box(bottle, x + s * 5.04, 3.79, 0, 0.08, 2.46, 1.46)
    box(gold, x + s * 4.99, 4.19, 0, 0.04, 0.93, 1.01)
    box(0x243440, x + s * 4.96, 4.19, 0, 0.05, 0.82, 0.94)
    sign('BLUE   •   02', x + s * 4.96, 5.19, 0, 1.71, 0.28, (-s * pi) / 2, '#233a43', '#ffdc85')
    // Brass boarding steps stay tucked below the sliding leaves.
    box(iron, x, 2.377, s * 2.37, 1.93, 0.305, 1.25)
    box(gold, x, 2.536, s * 2.83, 1.92, 0.018, 0.1)
  }
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 2.02
    box(walnut, u, 5.374, 0, 0.145, 0.192, 3.54)
    // Paired lamps leave the aisle and the carriage sign in clear view.
    for (const z of [-0.98, 0.98]) {
      post(gold, u, 5.22, z, 0.36, 0.15, 0.36)
      part('glass', 0xffedba, u, 5.08, z, 0.26, 0.2, 0.26)
      post(gold, u, 4.965, z, 0.19, 0.045, 0.19)
    }
  }
  return (dir, open) => {
    for (const { panel, s, q } of doors)
      panel.position.x = x + q * (0.475 + (s === -dir ? open : 0) * 0.97)
  }
}
