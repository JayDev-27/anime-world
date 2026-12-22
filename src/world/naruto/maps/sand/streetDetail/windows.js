// Use the existing recessed bay. Nothing extends beyond the awning.
export function windowLife(add, a, lod, open, hue) {
  const home = a.profile === 'home'
  if (!home && a.profile !== 'trade') return false
  const box = (...args) => add('box', ...args)
  const wood = 0x60382b,
    linen = 0xffdfa4,
    red = 0xb03f28,
    jade = 0x33665c
  const side = a.variant % 2 ? 1 : -1
  if (!home) {
    // Ribbed paper lamp hangs from one awning strut even after closing.
    const x = side * 1.24
    box(wood, x, 2.91, 1.26, 0.047, 0.53, 0.047)
    add('light', open ? red : 0xf49137, x, 2.4, 1.26, 0.45, 0.59, 0.45)
    for (const y of [2.09, 2.71])
      add('post', wood, x, y, 1.26, 0.39, 0.08, 0.39)
    if (!lod)
      for (const y of [2.21, 2.59])
        add('post', linen, x, y, 1.26, 0.46, 0.035, 0.46)
  }
  if (!open) return false
  if (home) {
    // A partially rolled reed blind with two ties, and a breezy inner curtain.
    const drop = 0.42 + 0.18 * (a.variant % 4)
    box(0xbd8047, 0, 3 - drop / 2, 0.32, 2.54, drop, 0.08)
    box(wood, 0, 3 - drop, 0.33, 2.58, 0.095, 0.14)
    for (const s of [-1, 1]) {
      box(wood, s * 0.87, 3 - drop / 2, 0.38, 0.045, drop, 0.04)
      add('fabric', s === side ? hue : linen, s * 0.94, 1.99, 0.28, 0.61, 2, 1)
    }
    if (!lod)
      for (let i = 0.12; i < drop; i += 0.12)
        box(0x91512d, 0, 3 - i, 0.37, 2.51, 0.023, 0.02)
    box(wood, 0, 1.39, 0.55, 2.65, 0.09, 0.09)
    for (let i = -2; i <= 2; i++)
      box(wood, i * 0.48, 1.14, 0.55, 0.06, 0.46, 0.06)
    const x = side * 0.65
    add('bowl', 0xc1653f, x, 1.14, 0.34, 0.5, 0.46, 0.45)
    for (let j = -2; j <= 2; j++)
      add(
        'orb',
        j % 2 ? 0x748e43 : 0x486a39,
        x + j * 0.12,
        1.48,
        0.37,
        0.15,
        0.65 - 0.08 * Math.abs(j),
        0.16,
        0,
        -j * 0.51,
      )
    // A rug folded over the front rail.
    box(hue, -x, 1.45, 0.61, 0.86, 0.07, 0.51)
    add('fabric', hue, -x, 0.91, 0.86, 0.86, 1.1, 1)
    return true
  }
  if (a.variant % 3 === 2) return false // retain some pottery stalls
  const cloth = a.district === 'Loom Court' || a.variant % 3 === 0
  for (let row = 0; row < 2; row++) {
    const y = 0.96 + row * 0.86
    box(wood, 0, y, 0.36, 2.73, 0.12, 0.66)
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.79
      if (cloth) {
        for (let j = 0; j < 3; j++) {
          const tint = [jade, linen, red, hue, 0xd59639][
            (i + 1 + j + row + a.variant) % 5
          ]
          box(tint, x, y + 0.16 + j * 0.19, 0.44, 0.73, 0.18, 0.53)
          if (!lod)
            box(linen, x + 0.19, y + 0.16 + j * 0.19, 0.71, 0.059, 0.17, 0.024)
        }
      } else {
        add('bowl', 0xb67539, x, y + 0.19, 0.42, 0.7, 0.3, 0.54)
        const tint = [0x839636, 0xe99420, red][(i + 1 + row) % 3]
        for (let j = -1; j <= 1; j++)
          add(
            'orb',
            tint,
            x + j * 0.18,
            y + (j ? 0.38 : 0.49),
            0.46,
            0.23,
            0.24,
            0.23,
          )
      }
    }
  }
  for (let i = -1; i <= 1; i++)
    add('fabric', i ? hue : linen, i * 0.78, 2.76, 0.81, 0.75, 0.59, 1)
  return true
}
