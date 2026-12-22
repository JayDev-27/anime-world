// Dimensions are local to a facade, roof edge or the two market walls.
const wood = 0x73432d,
  oak = 0xb5784c,
  linen = 0xf4deb3,
  clay = 0xb65838,
  teal = 0x377679
const sides = [-1, 1]
export function layer(add, a, lod) {
  const box = (...p) => add('box', ...p),
    post = (...p) => add('post', ...p)
  const hue = [teal, 0x9f4736, 0x506e83, 0xc7864a][a.variant % 4]
  function pot(x, y, z) {
    add('bowl', clay, x, y + 0.29, z, 0.63, 0.58, 0.63)
    post(linen, x, y + 0.49, z, 0.66, 0.075, 0.66)
    for (let j = 0; j < (lod ? 3 : 8); j++) {
      const t = j * 2.4
      add(
        'sprout',
        j % 2 ? 0x496d43 : 0x8b9949,
        x + 0.19 * Math.sin(t),
        y + 0.8,
        z + 0.19 * Math.cos(t),
        0.19,
        0.79,
        0.24,
        0.52 * Math.cos(t),
        -0.52 * Math.sin(t),
      )
    }
  }
  function rug(x, z, w, d) {
    box(hue, x, 0.042, z, w, 0.04, d)
    for (const s of sides) {
      box(linen, x, 0.068, z + s * (d / 2 - 0.16), w, 0.018, 0.07)
      box(linen, x + s * (w / 2 - 0.16), 0.068, z, 0.072, 0.018, d - 0.27)
    }
    if (!lod)
      for (let i = -2; i <= 2; i++)
        box(linen, x + (i * w) / 6, 0.072, z, 0.24, 0.018, 0.24, 0, 0, 0.785)
  }
  if (a.type === 'border') {
    for (const side of sides) {
      for (let i = 0; i < 4; i++) {
        const z = (i - 1.5) * 0.88
        box(
          [0xd6af83, 0xcfa77c, 0xe0bc90][(i + a.variant) % 3],
          side * 2.81,
          0.017,
          z,
          0.54,
          0.026,
          0.853,
        )
        if (!lod && i % 2)
          box(0xf1cea4, side * 2.81, 0.033, z, 0.19, 0.009, 0.19, 0, 0, 0.785)
      }
    }
    return true
  }
  if (a.type === 'shadeTree') {
    post(0xbc9469, 0, 0.06, 0, 2.55, 0.13, 2.55)
    post(0xd99d6b, 0, 0.24, 0, 2.27, 0.43, 2.27)
    post(0x936541, 0, 0.46, 0, 1.87, 0.04, 1.87)
    // Timber sitting rim on a masonry planter.
    for (let i = 0; i < 14; i++) {
      const t = (i * Math.PI) / 7
      box(
        i % 2 ? oak : wood,
        1.07 * Math.sin(t),
        0.49,
        1.07 * Math.cos(t),
        0.49,
        0.13,
        0.47,
        0,
        0,
        t,
      )
    }
    post(wood, 0, 1.78, 0, 0.37, 3.12, 0.37)
    for (let i = 0; i < 7; i++) {
      const t = i * 2.4,
        x = Math.sin(t),
        z = Math.cos(t),
        h = 3.9 + 0.43 * (i % 3)
      post(
        wood,
        x * 0.62,
        2.92,
        z * 0.62,
        0.18,
        2.4,
        0.18,
        0,
        -0.57,
        t - Math.PI / 2,
      )
      add(
        lod ? 'sprout' : 'canopy',
        [0x687c39, 0x809048, 0x506b3d][i % 3],
        x * 1.24,
        h - 0.28,
        z * 1.24,
        2.7,
        1.65,
        2.58,
      )
      if (!lod) {
        const bend = t + (i % 2 ? 0.61 : -0.61)
        post(
          wood,
          x * 0.89 + Math.sin(bend) * 0.39,
          3.32,
          z * 0.89 + Math.cos(bend) * 0.39,
          0.09,
          1.06,
          0.09,
          0,
          -0.94,
          bend - Math.PI / 2,
        )
        add(
          'sprout',
          i % 2 ? 0x9ca74d : 0x536d32,
          x * 0.92 + Math.sin(bend) * 0.94,
          3.58 + 0.22 * Math.cos(t),
          z * 0.92 + Math.cos(bend) * 0.94,
          1.55,
          0.77,
          1.37,
        )
        post(
          0x624331,
          x * 0.27,
          0.75,
          z * 0.27,
          0.105,
          0.77,
          0.105,
          0,
          -0.76,
          t - Math.PI / 2,
        )
        if (i === 0)
          for (let j = 0; j < 3; j++)
            post(0x815638, 0, 1.02 + j * 0.36, 0, 0.396, 0.05, 0.396)
      }
      if (!lod)
        add(
          lod ? 'sprout' : 'canopy',
          0x919d55,
          x * 1.77,
          h - 0.18,
          z * 1.77,
          1.63,
          1.18,
          1.52,
        )
    }
    return true
  }
  if (a.type === 'arcade') {
    // The sail edges follow a shallow catenary between two wall beams.
    for (const s of sides) {
      box(wood, s * 9.97, 0.04, 0, 1.05, 0.32, 4.96)
      for (const q of sides)
        box(oak, s * 9.9, -0.49, q * 1.78, 0.19, 1.54, 0.22, 0, -s * 0.61)
    }
    for (let j = -10; j < 10; j++) {
      const x = j + 0.5,
        y = 0.009 * x * x - 0.86
      box(
        j === -10 || j === 9 ? hue : linen,
        x,
        y,
        0,
        1.04,
        0.06,
        4.38,
        0,
        Math.atan(0.018 * x),
      )
      for (const s of sides) {
        box(
          wood,
          x,
          y - 0.06,
          s * 2.13,
          1.05,
          0.065,
          0.065,
          0,
          Math.atan(0.018 * x),
        )
        add('fabric', j % 3 ? hue : linen, x, y - 0.27, s * 2.17, 0.96, 0.45, 1)
      }
    }
    return true
  }
  if (a.type === 'loggia') {
    const r = a.radius
    for (let i = -3; i <= 3; i++) {
      const t = i * 0.15,
        x = Math.sin(t),
        z = Math.cos(t)
      const beam = (color, y, d, w, h, depth) =>
        box(color, x * (r + d), y, z * (r + d), w, h, depth, 0, 0, t)
      beam(oak, 0, 0.58, (r + 1.5) * 0.155, 0.2, 1.69)
      beam(wood, 0.98, 1.31, (r + 1.4) * 0.154, 0.12, 0.14)
      beam(wood, 0.51, 1.31, 0.085, 1, 0.09)
      if (i % 2) beam(wood, -0.25, 0.46, 0.17, 0.34, 1.48)
      if (Math.abs(i) === 3) beam(hue, 1.24, 0.07, 1, 1.74, 0.17)
      if (!lod && Math.abs(i) === 3)
        for (let j = 0; j < 6; j++)
          beam(oak, 0.55 + j * 0.24, 0.18, 0.95, 0.065, 0.1)
    }
    for (const s of sides) pot(s * 1.1, 0.11, 0.68)
    return true
  }
  if (a.type === 'roofGarden') {
    for (const s of sides) box(wood, 0, 0.13, s * 0.94, 4.46, 0.26, 0.17)
    for (let i = -4; i <= 4; i++)
      box(i % 2 ? oak : 0xc09064, i * 0.5, 0.31, 0, 0.487, 0.12, 2.38)
    post(teal, -1.32, 1.1, 0, 1.47, 1.53, 1.47)
    for (const h of [0.54, 1.61, 1.91]) post(wood, -1.32, h, 0, 1.52, 0.1, 1.52)
    post(linen, -1.32, 2.01, 0, 0.56, 0.15, 0.56)
    for (const s of sides) post(wood, s * 2, 1.52, -0.96, 0.09, 2.68, 0.09)
    box(wood, 0, 2.82, -0.96, 4.18, 0.08, 0.08)
    for (let j = 0; j < 3; j++)
      add('fabric', j % 2 ? hue : linen, j * 0.75, 2.32, -0.96, 0.67, 1, 1)
    for (let i = 0; i < 3; i++) pot(0.13 + 0.75 * i, 0.37, 0.32)
    return true
  }
  if (a.type === 'terrace') {
    rug(0, 0, 3.85, 2.65)
    for (const s of sides) {
      for (const q of sides)
        post(wood, s * 1.9, 1.44, q * 1.17, 0.12, 2.88, 0.12)
      box(wood, 0, 2.77, s * 1.17, 4.24, 0.16, 0.15)
      box(wood, s * 1.9, 2.78, 0, 0.15, 0.14, 2.72)
      box(hue, s * 1.05, 0.23, 0, 0.73, 0.32, 1.46)
      box(linen, s * 1.32, 0.47, 0, 0.32, 0.48, 1.35, 0, s * 0.16)
      pot(s * 2.25, 0, 0)
    }
    for (let j = -3; j <= 3; j++) {
      box(j % 2 ? linen : hue, j * 0.61, 2.9, 0, 0.62, 0.09, 2.99)
      add('fabric', j % 2 ? linen : hue, j * 0.61, 2.69, 1.47, 0.6, 0.39, 1)
    }
    post(wood, 0, 0.28, 0, 0.54, 0.48, 0.54)
    post(oak, 0, 0.55, 0, 1.12, 0.12, 1.12)
    for (const s of sides) post(linen, s * 0.24, 0.7, 0, 0.21, 0.21, 0.21)
    return true
  }
  if (a.type === 'porch') {
    for (let j = 0; j < 6; j++)
      box(j % 2 ? oak : 0xa76943, 0, 0.028, j * 0.32 - 1, 3.94, 0.045, 0.305)
    rug(0, 0.92, 3.4, 1.58)
    for (const s of sides) pot(s * 2.19, 0, -1.88)
    return true
  }
  return false
}
