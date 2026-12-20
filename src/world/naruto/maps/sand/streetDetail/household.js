const oak = 0x825137,
  flax = 0xefce96,
  red = 0x9c4130
// All fittings are supported by the existing stall, balcony or door casing.
export function household(add, a, lod, day) {
  if (lod > 1) return
  const box = (...args) => add('box', ...args)
  const tint = [0x446864, red, 0xcb863d, 0x52566e, 0x906351][a.material]
  if (a.type === 'porch' && a.profile === 'home') {
    if (!day) {
      add('glow', 0xff993c, 0, 0.067, 0.68, 3.6, 4.8, 1, -Math.PI / 2)
      add('glow', 0xff9b44, 0, 1.45, -1.32, 3.5, 3.4, 1)
    }
    // Leave the centre of the entrance clear even when the curtains are drawn.
    for (const s of [-1, 1]) {
      const x = s * 1.61
      box(oak, x, 2.95, -1.48, 0.12, 0.12, 1.19)
      add('fabric', tint, x, 1.85, -1.1, 0.49, 2.13, 1)
      if (!lod) {
        for (const y of [0.98, 2.68]) box(flax, x, y, -1.04, 0.51, 0.058, 0.046)
        box(oak, x, 1.5, -1.06, 0.54, 0.11, 0.1)
      }
    }
    if (!lod) {
      const s = a.variant % 2 ? 1 : -1
      box(oak, s * 2.14, 1.04, -1.68, 0.058, 1.65, 0.058, 0, s * 0.14)
      add('bowl', 0xbc8642, s * 2.25, 0.24, -1.68, 0.14, 0.39, 0.33)
      for (let i = 0; i < 3; i++)
        box(
          i === 1 ? tint : flax,
          s * 1.8,
          0.14 + i * 0.13,
          -0.74,
          0.55,
          0.12,
          0.66,
        )
    }
  }
  if (a.type === 'loggia' && a.profile === 'home' && day) {
    const d = a.radius + 1.36
    for (const s of [-1, 1]) box(oak, s * 1.99, 0.98, d - 0.43, 0.1, 2.12, 0.1)
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.56,
        y = 1.8 + 0.05 * x * x
      box(oak, x, y, d - 0.43, 0.574, 0.038, 0.038, 0, 0.1 * x)
      if (Math.abs(j) === 3 || j === 1) continue
      const length = 0.68 + ((a.variant + j + 4) % 3) * 0.26
      add(
        'fabric',
        j % 2 ? tint : flax,
        x,
        y - length / 2,
        d - 0.39,
        0.52,
        length,
        1,
      )
      if (!lod)
        for (const s of [-1, 1])
          box(oak, x + s * 0.18, y, d - 0.35, 0.05, 0.14, 0.06)
    }
  }
  if (
    a.type === 'shadeTree' &&
    a.profile === 'home' &&
    Math.abs(a.x) > 16 &&
    day
  ) {
    // Narrow woven mat along the sitting ledge. Clear the central walking route.
    box(tint, 0, 0.021, 2.04, 3.28, 0.022, 1.34)
    for (const side of [-1, 1]) {
      box(flax, 0, 0.034, 2.04 + side * 0.54, 3.24, 0.005, 0.058)
      box(red, side * 1.44, 0.034, 2.04, 0.16, 0.005, 1.29)
      if (!lod)
        for (let i = -5; i <= 5; i++)
          box(flax, side * 1.69, 0.022, 2.04 + i * 0.116, 0.12, 0.014, 0.027)
    }
    for (let j = -2; j <= 2; j++) {
      box(flax, j * 0.51, 0.036, 2.04, 0.32, 0.006, 0.32, 0, 0, 0.785)
      box(
        j % 2 ? oak : red,
        j * 0.51,
        0.042,
        2.04,
        0.19,
        0.006,
        0.19,
        0,
        0,
        0.785,
      )
    }
  }
  if (a.type === 'shadeTree' && a.profile === 'home' && !lod) {
    if (day) {
      // Color ties and a hanging wooden wind chime, suspended from the bough.
      box(oak, 0, 2.61, 0.52, 0.075, 0.085, 1.31)
      for (let i = -1; i <= 1; i++) {
        box(flax, i * 0.12, 2.43, 1.05, 0.02, 0.39, 0.023)
        add(
          'tag',
          i ? tint : oak,
          i * 0.12,
          2.07,
          1.05,
          0.086,
          0.35 + 0.06 * i,
          0.068,
        )
      }
    }
    // The sitting rim already supports the occupants. Keep the tea tray on its rear arc.
    box(oak, 0, 0.63, -1, 0.79, 0.08, 0.39)
    for (const s of [-1, 1])
      add('bowl', flax, s * 0.24, 0.75, -1, 0.16, 0.18, 0.16)
    add('orb', tint, 0, 0.84, -1, 0.29, 0.32, 0.29)
    add('post', flax, 0, 1, -1, 0.19, 0.05, 0.19)
  }
  if (!day || !['produce', 'spices', 'tea'].includes(a.type)) return
  box(oak, 0, 1.98, -0.42, 1.67, 0.065, 0.07)
  if (lod) return
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.32
    const drop = 0.24 + 0.12 * ((a.variant + i + 2) % 3)
    box(flax, x, 1.99 - drop * 0.5, -0.42, 0.018, drop, 0.02)
    if (a.type === 'spices') {
      for (let j = 0; j < 4; j++)
        add(
          'joint',
          j % 3 ? red : 0xd88635,
          x + 0.038 * (j % 2),
          1.99 - drop - j * 0.071,
          -0.4,
          0.091,
          0.151,
          0.086,
          0,
          0.31 * (j % 2 ? 1 : -1),
        )
    } else if (a.type === 'tea') {
      add('bowl', tint, x, 1.93 - drop, -0.42, 0.22, 0.21, 0.19)
    } else {
      for (let j = 0; j < 4; j++)
        add(
          'orb',
          j % 2 ? 0x724131 : 0xa55127,
          x + 0.06 * Math.sin(j * 2),
          2 - drop - j * 0.069,
          -0.41 + 0.037 * Math.cos(j),
          0.14,
          0.15,
          0.11,
        )
    }
  }
  for (const s of [-1, 1]) {
    add('fabric', s === 1 ? tint : flax, s * 0.59, 0.5, 0.465, 0.37, 0.7, 1)
    box(flax, s * 0.59, 0.26, 0.51, 0.36, 0.052, 0.03)
  }
}
