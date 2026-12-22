import { windowLife } from './windows.js'
import { dome, sectorAt } from '../basin.js'
import { bridges } from '../links.js'

// Span only the clear interval between two curved walls. Keep a separate
// corridor along every radial sightline and leave the roof walks uncovered.
export function shadePairs(lots) {
  const used = new Set(bridges.flatMap(({ a, b }) => [a, b]))
  const pairs = []
  for (const a of lots) {
    if (used.has(a) || a.kind !== undefined) continue
    let best
    for (const b of lots) {
      if (
        b === a ||
        used.has(b) ||
        b.kind !== undefined ||
        Math.abs(a.x - b.x) > 45 ||
        Math.abs(a.z - b.z) > 45
      )
        continue
      const dx = b.x - a.x,
        dz = b.z - a.z,
        length = Math.hypot(dx, dz),
        gap = length - a.r - b.r
      if (
        gap < 5 ||
        gap > 17 ||
        gap >= (best?.gap ?? 18) ||
        sectorAt(a.x, a.z) !== sectorAt(b.x, b.z)
      )
        continue
      const ux = dx / length,
        uz = dz / length
      const x = a.x + ux * (a.r + gap / 2),
        z = a.z + uz * (a.r + gap / 2)
      const u = Math.abs(x - dome.x),
        v = Math.abs(z - dome.z)
      if (Math.min(u, v, Math.abs(u - v) / Math.SQRT2) < 11 + gap / 2) continue
      if (
        lots.some(
          (c) =>
            c !== a &&
            c !== b &&
            Math.hypot(c.x - x, c.z - z) < gap / 2 + c.r + 2,
        )
      )
        continue
      best = { a, b, x, z, gap, yaw: Math.atan2(-uz, ux) }
    }
    if (best) {
      used.add(a)
      used.add(best.b)
      pairs.push(best)
    }
  }
  return pairs
}
const timber = 0x64412b,
  linen = 0xf4d298,
  umber = 0xb06d44
export function laneDetail(add, a, lod, open) {
  const hue = [0x9a4835, 0x446966, 0xb47938, 0x755147, 0x475674][a.material]
  const box = (...p) => add('box', ...p)
  if (a.type === 'gallery') {
    // Timbers socket into the drum, leaving the entire street underneath open.
    for (const s of [-1, 1]) {
      box(timber, s * 3.28, -0.39, 1.04, 0.19, 0.24, 5.75, 0.16)
      box(timber, s * 3.28, -1.36, 1.12, 0.19, 0.18, 4.24, -0.42)
      box(timber, s * 3.28, -1.34, -0.85, 0.3, 2.72, 0.29)
    }
    box(timber, 0, -0.82, 3.79, 7.37, 0.15, 0.2)
    for (let i = -4; i <= 4; i++) {
      const c = Math.abs(i) === 4 || i === 0 ? hue : linen
      box(c, i * 0.84, -0.27, 1.04, 0.84, 0.09, 5.76, 0.16)
      add('fabric', i % 2 ? hue : c, i * 0.84, -1.04, 3.89, 0.83, 0.57, 1)
    }
    for (const s of [-1, 1]) {
      add('fabric', hue, s * 3.29, -1.98, 3.69, 0.69, 2.13, 1)
      box(linen, s * 3.29, -2.81, 3.74, 0.68, 0.12, 0.06)
    }
    add('contact', 0xffffff, 0, 0.049 - a.y, 1.78, 11, 7.8, 1, -Math.PI / 2)
    return true
  }
  if (a.type === 'standard') {
    const side = Math.sign(a.x || 1)
    add('post', timber, 0, 0, 0, 0.15, 7, 0.15)
    box(timber, 0, 3.16, 0, 1.95, 0.13, 0.14)
    add('fabric', 0x983926, 0, 1.78, 0, 1.52, 2.76, 1)
    for (const y of [0.67, 2.88]) box(linen, 0, y, 0.045, 1.52, 0.094, 0.05)
    box(linen, 0, 1.76, 0.069, 0.72, 0.72, 0.07, 0, side * 0.785)
    box(0x983926, 0, 1.76, 0.13, 0.46, 0.46, 0.075, 0, side * 0.785)
    add('light', 0xffae57, 0, 3.57, 0, 0.36, 0.52, 0.36)
    return true
  }
  if (a.type === 'bridgeLamp') {
    add('post', timber, 0, 0.68, 0, 0.15, 1.36, 0.15)
    add('light', 0xffb353, 0, 1.57, 0, 0.4, 0.53, 0.4)
    for (const y of [1.28, 1.88]) add('post', timber, 0, y, 0, 0.52, 0.11, 0.52)
    add('glow', 0xff993f, 0, 1.59, 0.24, 2, 2, 1)
    add('glow', 0xffaa45, -1, 0.026, 0, 4, 5, 1, -Math.PI / 2)
    return true
  }
  if (a.type === 'ladder') {
    for (const s of [-1, 1])
      box(timber, s * 0.47, 0.37, 0, 0.12, a.y * 2 + 0.74, 0.17)
    const steps = Math.ceil((2 * a.y) / 0.42)
    for (let i = 0; i < steps; i++)
      box(umber, 0, a.y - (i * 2 * a.y) / steps, 0, 0.98, 0.095, 0.14)
    return true
  }
  if (a.type === 'lane') {
    const width = a.span + 1.85
    const cloth = a.variant % 3 !== 0
    // Segment the sagging hems so the middle hangs lower than the sockets.
    const n = lod ? 6 : 10
    const sag = (i) => -0.78 * Math.sin((i * Math.PI) / n)
    for (let i = 0; i < n; i++) {
      const x = width * ((i + 0.5) / n - 0.5),
        y = (sag(i) + sag(i + 1)) / 2
      const slope = Math.atan2(sag(i + 1) - sag(i), width / n)
      const w = width / n / Math.cos(slope) + 0.012
      if (cloth) {
        box(
          i === 0 || i === n - 1 ? umber : linen,
          x,
          y,
          0,
          w,
          0.065,
          3.18,
          0,
          slope,
        )
        for (const s of [-1, 1]) {
          box(hue, x, y, s * 1.68, w, 0.08, 0.19, 0, slope)
          if (!lod)
            add(
              'fabric',
              i % 3 ? hue : linen,
              x,
              y - 0.22,
              s * 1.72,
              w * 0.97,
              0.43,
              1,
              0,
              slope,
            )
        }
      } else {
        box(timber, x, y, 0, w, 0.055, 0.055, 0, slope)
        if (i > 0 && i < n - 1)
          add(
            'fabric',
            i % 2 ? hue : linen,
            x,
            y - 0.54,
            0,
            w * 0.82,
            1.12,
            1,
            0,
            slope,
          )
      }
    }
    for (const side of [-1, 1]) {
      box(timber, side * (width / 2 - 0.92), -0.08, 0, 0.24, 0.22, 3.96)
      box(
        timber,
        side * (width / 2 - 0.92),
        -0.46,
        0,
        1.6,
        0.16,
        0.16,
        0,
        -side * 0.62,
      )
    }
    if (cloth)
      add(
        'contact',
        0xffffff,
        0,
        0.047 - a.y,
        0,
        width * 1.6,
        6,
        1,
        -Math.PI / 2,
      )
    return true
  }
  if (a.type === 'bay') {
    const shop = a.profile === 'trade' || a.profile === 'craft'
    const color = shop ? hue : umber
    // Recess and shelving share the tangent of the wall next to the door.
    box(0x593422, 0, 1.93, -0.13, 2.88, 2.57, 0.52)
    box(0x352324, 0, 1.92, 0.14, 2.54, 2.23, 0.09)
    for (const side of [-1, 1]) {
      box(timber, side * 1.37, 1.94, 0.26, 0.19, 2.56, 0.55)
      box(umber, side * 1.24, 3.16, 0.69, 0.14, 0.15, 1.47)
      box(timber, side * 1.24, 2.87, 0.54, 0.135, 1.19, 0.13, 0.88)
    }
    box(0xe5b881, 0, 0.77, 0.15, 3.04, 0.28, 0.97)
    for (let i = -2; i <= 2; i++) {
      const ink = i % 2 ? linen : color
      box(ink, i * 0.72, 3.24, 0.77, 0.72, 0.1, 2.19, 0.18)
      add('fabric', ink, i * 0.72, 2.88, 1.82, 0.704, 0.39, 1)
    }
    const fitted = windowLife(add, a, lod, open, hue)
    if (!fitted && (!shop || !open)) {
      for (let i = -3; i <= 3; i++)
        box(i % 2 ? timber : 0x865334, i * 0.35, 1.99, 0.23, 0.337, 2.03, 0.11)
      for (const y of [1.19, 2.68]) box(hue, 0, y, 0.31, 2.5, 0.14, 0.11)
      if (!lod) add('fabric', hue, -0.65, 1.37, 0.69, 0.8, 0.93, 1)
    } else if (!fitted) {
      for (let j = 0; j < 2; j++) {
        const y = 0.96 + j * 0.83
        box(timber, 0, y, 0.36, 2.73, 0.12, 0.66)
        for (let i = -2; i <= 2; i++) {
          const tint = [0xb45737, linen, hue, 0xc8904a][
            (i + 2 + j + a.variant) % 4
          ]
          if (a.profile === 'craft') {
            add('post', tint, i * 0.45, y + 0.33, 0.44, 0.17, 0.51, 0.17)
            add('orb', umber, i * 0.45, y + 0.57, 0.44, 0.3, 0.24, 0.25)
          } else {
            add('bowl', tint, i * 0.47, y + 0.25, 0.46, 0.39, 0.39, 0.38)
            if (!lod)
              add('post', linen, i * 0.47, y + 0.46, 0.46, 0.29, 0.06, 0.29)
          }
        }
      }
    }
    add('contact', 0xffffff, 0, 0.045, 0.3, 5.6, 3.6, 1, -Math.PI / 2)
    add('glow', 0xff9d46, 0, 1.94, 0.74, 3.6, 3.2, 1)
    return true
  }
  return false
}
