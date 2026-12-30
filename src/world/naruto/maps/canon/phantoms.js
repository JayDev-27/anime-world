const { sin, cos, PI } = Math
const tau = PI * 2

// Ten files of ten puppets, lit from their masks and chest joints. A front
// rank advances on the player while the rear ranks swing on the control fan.
export function marionettes(k, p, t, focus) {
  const { x, y, z } = p
  for (let i = 0; i < 100; i++) {
    const j = i % 10, rank = Math.floor(i * 0.1)
    const a = (j - 4.5) * 0.265 + 0.3 * sin(t * 0.42 + rank * 1.73)
    const beat = sin(i * 3.15 + t * 3.7 + j * 1.37)
    const d = 6 + 0.88 * rank + 1.33 * sin(i * 9.1 + t * 0.81)
    const u = x + sin(a) * d
    const v = y + 2.63 + rank * 1.14 + 0.41 * beat
    const w = z - cos(a) * d
    const red = i % 4 === 0 ? 0x6c2528 : i % 3 ? 0xb3302b : 0x983024
    const eyes = i % 3 ? 0xffdb8b : 0xff7251
    k.box(red, u, v, w, 0.48, 0.54, 0.36, beat * 0.17 + 0.24, -a, 0.11 * beat)
    k.fleck(red, u, v - 0.48, w - 0.12, 0.34, 0.69, 0.31, 0.19 + 0.26 * beat, -a)
    k.ball(0xecd0ad, u, v + 0.43, w + 0.064, 0.149, 0.18, 0.14, 0.2, -a)
    k.box(0x331a1f, u, v + 0.49, w + 0.015, 0.32, 0.19, 0.3, 0.27, -a)
    k.lit(eyes, u - sin(a) * 0.134, v + 0.41, w + cos(a) * 0.139 + 0.065,
      0.17, 0.036, 0.029, 0, -a)
    for (const s of [-1, 1]) {
      const x1 = u + s * 0.48 * cos(a), z1 = w + s * 0.48 * sin(a), y1 = v + s * beat * 0.33
      const x2 = x1 - 0.4 * sin(a) + 0.16 * s, z2 = z1 + 0.36 * cos(a), y2 = y1 - 0.21
      k.shaft(red, 0.122, u, v + 0.15, w, x1, y1, z1)
      k.shaft(0x532e2a, 0.077, x1, y1, z1, x2, y2, z2)
      k.shaft(0x272432, 0.068, u + 0.09 * s, v - 0.3, w, u + 0.14 * s, v - 0.85, w - 0.48 - beat * s * 0.2)
      k.fleck(0xabb1c0, x2, y2 - 0.26, z2 + 0.071, 0.043, 0.37, 0.036, -0.24, -a)
    }
    if (j === rank || i % 7 === 0) k.beam(0x64d2e2, 0.009, focus.x, y + 1.21, focus.z, u, v + 0.32, w)
  }
}

function hand(k, x, y, z, a, f, scale, shade) {
  const h = f * scale
  k.ball(shade, x, y + 0.47 * h, z, scale * 0.44, h * 0.62, scale * 0.25, 0, -a)
  const dir = sin(a), span = cos(a)
  for (let j = -2; j <= 2; j++) {
    const offset = j * 0.188 * scale, v = j === -2 ? 0.59 : 0.86
    const u = x + span * offset, w = z + dir * offset
    const dx = span * offset * 0.32, dz = dir * offset * 0.32
    const top = y + h * (j === -2 ? 0.88 : 1.46 - 0.079 * j * j)
    const curl = 0.35 * h * (0.94 + 0.78 * sin(f * 6 + j * 0.53))
    k.shaft(shade, scale * 0.096, u, y + h * v, w, u + dx, top, w + dz)
    k.shaft(shade, scale * 0.082, u + dx, top, w + dz, u + dx - dir * curl, top + h * 0.17, w + dz + span * curl)
  }
}

// Inward closing fingers, not an opaque filter over the HUD or the world.
export function domain(k, p, t, wind) {
  k.dome(p.x, p.y, p.z, 21.6, 0x3e265a, 0.72)
  for (let i = 0; i < 29; i++) {
    const a = tau * i / 29
    const r = 14.61 - 2.4 * wind + 0.92 * sin(i * 33.4)
    hand(k, p.x + r * sin(a), p.y - 0.23, p.z - r * cos(a), a,
      0.89 + 0.34 * sin(t * 1.52 + i * 1.28) + wind * 0.48, 1.81 + (i % 5) * 0.24, i % 2 ? 0x72557b : 0xaf7597)
  }
  k.sigil(p.x, p.y + 0.038, p.z, 9.6 - wind * 4.15, 0xe090ff, t)
}

export function mutations(k, w, t) {
  for (let i = 0; i < 3; i++) {
    const a = tau * i / 3 + 0.21 * t, v = Math.min(1, w.age * 3.1)
    const x = w.x + sin(a) * w.r * 0.61, z = w.z - cos(a) * w.r * 0.61
    const c = i === 1 ? 0x785785 : 0xb8a1bd
    const y = w.y - (1 - v) * 1.54
    k.ball(c, x, y + 0.68, z, 0.48, 0.76, 0.43, 0.21, -a)
    k.ball(c, x, y + 1.33, z, 0.31, 0.35, 0.36, -0.21, -a)
    k.ball(0x251d32, x - sin(a) * 0.316, y + 1.22, z + cos(a) * 0.316, 0.19, 0.22, 0.09, 0, -a)
    for (const s of [-1, 1]) {
      const u = x + s * 0.54 * cos(a), d = z + s * 0.54 * sin(a)
      k.shaft(c, 0.16, x, y + 0.89, z, u, y + 0.49, d)
      hand(k, u, y + 0.46, d, a, 0.81 + 0.16 * sin(t * 7 + s), 0.43, c)
      k.spark(0xff9879, x + s * 0.109 * cos(a) - 0.32 * sin(a), y + 1.43,
        z + s * 0.109 * sin(a) + 0.32 * cos(a), 0.08, 0.031, 0.066)
    }
  }
}

export function sandWaves(k, center, t, size, shield = false) {
  const { x, y, z } = center
  const r = size * 0.73
  for (let i = 0; i < 2; i++) {
    const d = i === 0 ? 1 : -1
    const angle = Math.PI - d * (0.62 + sin(t * 0.63) * 0.25)
    k.sandFront(i, x + d * r * 0.56, y, z - 0.37 * size, angle, r, size * (1.12 + sin(t * 1.31 + d) * 0.12))
    for (let j = 0; j < 164; j++) {
      const h = (j * 0.6197 + t * 0.31) % 1
      const a = angle + d * ((j % 9) / 3.7 - 1.1 + 0.43 * sin(h * PI))
      const u = r * (0.86 + 0.3 * h + 0.062 * sin(11.71 * j))
      const s = 0.068 + (j % 7) * size * 0.0019
      k.fleck(j % 2 ? 0xd98543 : 0xffd58c, x + u * sin(a) + d * r * 0.56, y + h * size * 0.71,
        z + u * cos(a) - 0.37 * size, s, s * 2.38, s * 0.56, j + t, a)
    }
  }
  if (shield) k.dome(x - 7, y, z + 1, 4.5, 0xffba58, 0.43, 3.41)
}

export function scorpion(k, x, y, z, angle, t, wind) {
  const ink = 0x392638, copper = 0x983b29, edge = 0xd47231
  const position = (a, v, b) => [x + a * cos(angle) + b * sin(angle), y + v, z + b * cos(angle) - a * sin(angle)]
  k.ball(ink, ...position(0, 0.34, -0.1), 0.47, 0.26, 0.74, 0, angle)
  for (let i = 0; i < 5; i++) {
    const h = 0.44 + 0.034 * sin(i * PI / 5)
    k.ball(copper, ...position(0, h, i * 0.22 - 0.66), 0.39 + 0.031 * i, 0.19, 0.18, 0, angle)
  }
  for (const d of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const beat = sin(t * 6.2 + j * 1.93) * d, f = (j - 1.5) * 0.31
      const knee = position(d * 0.69, 0.37 + 0.05 * beat, f - 0.09)
      k.shaft(ink, 0.08, ...position(d * 0.38, 0.32, f - 0.16), ...knee)
      k.shaft(copper, 0.063, ...knee, ...position(d * 0.94, 0.045 + beat * 0.045, f * 1.27 - 0.12))
    }
    k.ball(0x241a24, ...position(0.18 * d, 0.44, 0.47), 0.099, 0.112, 0.121)
    k.lit(0xffbd32, ...position(0.18 * d, 0.47, 0.581), 0.051, 0.044, 0.026, 0, angle)
    k.shaft(copper, 0.124, ...position(0.39 * d, 0.27, 0.34), ...position(0.71 * d, 0.48, 0.69))
    k.ball(edge, ...position(0.69 * d, 0.48, 0.79), 0.209, 0.187, 0.24, 0, angle)
    for (const s of [-1, 1]) k.fleck(ink, ...position(0.69 * d + s * 0.104, 0.47, 1.03),
      0.093, 0.09, 0.27, 0, angle + 0.33 * s)
  }
  for (let j = 0; j < 10; j++) {
    const a = j * 0.318 + wind * 0.31
    k.ball(j % 2 ? ink : copper, ...position(0.09 * sin(t * 3.61) * j / 9,
      0.98 - 0.54 * cos(a), -0.64 - 0.56 * sin(a) + 0.019 * j),
    0.177 - 0.007 * j, 0.169, 0.173, a, angle)
  }
  k.fleck(0x361935, ...position(0, 1.42, -0.31 + 0.22 * wind), 0.102, 0.32, 0.12, -1.13, angle)
}
