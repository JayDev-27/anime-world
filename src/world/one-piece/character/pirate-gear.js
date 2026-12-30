import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { pearl, gold, ink } from '../../../shared/cast/tailor.js'

export function brassPlate(p, [x, y, z], r, color = gold) {
  for (let j = 0; j < 6; j++) {
    const a = j * tau / 6
    p.ball(color, [x + r * 23 * Math.sin(a), y + r * 23 * Math.cos(a), z],
      [r * 12, r * 17, 5], [0, 0, -a], 8)
  }
  p.ball(0xd5a450, [x, y, z + 3], [12 * r, 12 * r, 6])
}

export function goggles(h, c, band, { y = 79, wide = 33, z = 95 } = {}) {
  h.loop(band, [0, y, 0], 114, 119, 7, 'xz')
  h.tube(band, [[-21, y + 6, z], [21, y + 6, z]], 8)
  for (const s of sides) {
    const x = (wide + 11) * s
    h.ball(band, [x, y, z], [wide + 8, wide * 0.92, 19], [0, s * 0.19, 0], 20)
    h.ball(c, [x, y, z + 12], [wide, wide * 0.75, 14], [0, s * 0.19, 0], 20)
    h.ball(pearl, [x - 9, y + 8, z + 24], [4, 8, 2], [0, 0, -0.66])
  }
}
export function medallion(t, x, y, z, a, u = 1) {
  const at = (dx, dy, dz) => [x + dx * Math.cos(a) * u + Math.sin(a) * dz,
    y + u * dy, z - dx * Math.sin(a) * u + Math.cos(a) * dz]
  t.ball(ink, at(0, 0, 0), [u * 41, u * 58, 9], [0, a, 0], 18)
  t.ball(0xffecd2, at(0, 9, 7), [u * 26, u * 31, 6], [0, a, 0], 16)
  for (const s of sides) {
    t.ball(ink, at(10 * s, 11, 13), [8 * u, 10 * u, 4], [0, a, 0], 9)
    t.tube(pearl, [at(-21 * s, -37, 8), at(21 * s, -11, 12)], 4, 8)
  }
}

export function trousers({ s, thigh, shin }, c, band, trim) {
  thigh.loft(c, [[475, 94, 107], [573, 121, 139], [771, 104, 121],
    [914, 101, 114], [982, 84, 85]], 24, { folds: 9, seam: 0.04 })
  shin.loft(c, [[246, 71, 84], [302, 101, 112], [389, 122, 137],
    [512, 111, 129], [579, 101, 103]], 24, { folds: 7, seam: 0.037 })
  shin.loft(band, [[229, 79, 91], [256, 83, 96], [293, 92, 99]], 19)
  if (!trim) return
  thigh.tube(tone(c, 0.76), [[s * 98, 484, 9], [s * 117, 561, 21], [s * 106, 774, 24],
    [s * 91, 928, 19]], 4, 6)
}

// A tuft curves around the surface of a puff. The two outer tangents
// change with the normal, including on top of the head and at the nape.
export function coils(h, c, center, radius, normal, seed, count = 3) {
  const [x, y, z] = center
  const [a, b, e] = normal
  const yaw = Math.atan2(a, e), pitch = Math.atan2(b, Math.hypot(a, e))
  const ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch)
  const axis = [sa * cb, sb, ca * cb]
  for (let i = 0; i < count; i++) {
    const curve = []
    const spin = seed * 2.39 + i * tau / count
    const spread = 0.56 + 0.063 * Math.cos(i * 1.8 + seed)
    for (let j = 0; j <= 9; j++) {
      const t = j / 9
      const angle = spin + t * 6.18
      const r = (0.41 - t * 0.24) * radius
      const u = Math.cos(spin) * radius * spread + r * Math.cos(angle)
      const v = Math.sin(spin) * radius * spread + r * Math.sin(angle)
      const lift = Math.sqrt(Math.max(0, radius * radius - u * u - v * v)) + radius * 0.076 * Math.sin(Math.PI * t)
      const width = radius * (0.012 + 0.163 * Math.sin(Math.PI * t) ** 0.68)
      curve.push([x + lift * axis[0] + u * ca - v * sa * sb,
        y + lift * axis[1] + v * cb, z + lift * axis[2] - u * sa - v * ca * sb, width, width * 1.14])
    }
    h.tress(tone(c, 1.13 + Math.sin(spin) * 0.1), curve, axis, 6)
  }
}
