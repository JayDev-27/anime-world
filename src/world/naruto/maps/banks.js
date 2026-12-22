import { wildflowers, windowGardens } from './ground-flora.js'
import { buildings } from './city.js'
import { geometry, tau } from './build.js'
import { bridges, bed } from './waterline.js'
import { random } from './route.js'
import { fbm } from './surfaces.js'
import { onQuay } from './wharf.js'

// Tree crowns shade the bank. Open sandy breaks between beds of rushes
// leave sight lines to the bridges and a way to climb out on both sides.
export function banks(b) {
  const rng = random(9582)
  b.shapes.bloom = wildflowers()
  windowGardens(b, buildings)
  // Preserve the stream position used by the original twelve seed heads.
  for (let k = 0; k < 12; k++) rng()
  for (const sign of [-1, 1]) {
    const p = [],
      idx = [],
      uv = [],
      tint = []
    for (let j = 0; j <= 308; j++) {
      const z = -101 + j * 0.5
      for (let i = 0; i <= 14; i++) {
        const x = 100 + sign * (5 + i * 0.26)
        const v = fbm(0.62 * x, 0.67 * z)
        const k = p.length / 3
        const cover = Math.max(0, 1 - Math.abs(i - 7) / 7)
        const grass = Math.max(0, Math.min(1, v * 3 - 0.98)) * Math.min(1, Math.abs(i - 4) / 4)
        p.push(x, bed(x, z) - 0.079 + cover * (0.027 + 0.11 * v), z)
        uv.push(x * 0.18, z * 0.18)
        tint.push(0.59 - 0.41 * grass, 0.405 - 0.088 * grass, 0.204 - 0.154 * grass)
        if (i && j) {
          if (sign > 0) idx.push(k - 16, k, k - 15, k - 16, k - 1, k)
          else idx.push(k - 16, k - 15, k, k - 16, k, k - 1)
        }
      }
    }
    const mat = b.mat.earth.clone()
    mat.vertexColors = true
    b.mesh(geometry(p, idx, uv, tint), mat, false)
    for (let j = 0; j < 4200; j++) {
      const z = -100 + 152 * rng()
      const x = 100 + sign * (5.3 + 3 * rng())
      if (bridges.some((k) => Math.abs(z - k) < 3.35) || onQuay(x, z)) continue
      const v = fbm(x * 0.78, z * 0.72)
      const opening = Math.min(1, Math.abs(z - (sign < 0 ? 14 : 6)) * 0.66)
      if (v < 0.39 || opening < 0.32) continue
      const size = (0.32 + v * v * 1.71) * opening
      const y = bed(x, z) - 0.065
      b.part('grass', 'leaf', j % 3 ? 0xa3bd52 : 0xd5cf63, x, y, z, size, size, size, rng() * tau)
      if (j % 9 === 0)
        b.part(
          'fern',
          'leaf',
          0x699235,
          x,
          y,
          z,
          size * 0.61,
          size * 0.67,
          size * 0.61,
          rng() * tau,
        )
      if (j % 14 === 1)
        b.part('bloom', 'leaf', j % 2 ? 0xffe5aa : 0xbdcfff, x, y, z, size, size, size, rng() * tau)
    }
  }
}
