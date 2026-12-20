// The same craft is visible on the street and at its workbench inside.
// All coordinates refer to the centre of the local display.
export function exhibit(id, tint, box, pole, x, y, z, scale = 1) {
  const ivory = 0xffebc7,
    gold = 0xe7ad5b,
    iron = 0x252635,
    cedar = 0x653127
  const piece =
    (fn) =>
    (color, u, v, w, a, b, c, r = 0) =>
      fn(color, x + scale * u, y + scale * v, z + scale * w, scale * a, scale * b, scale * c, r)
  const bar = piece(box),
    rod = piece(pole)
  const radial = (fn, n, r, h, angle = 0) => {
    for (let i = 0; i < n; i++) {
      const t = (i * Math.PI * 2) / n + angle
      fn(-r * Math.sin(t), h + r * Math.cos(t), t, i)
    }
  }
  if (id === 'sound') {
    for (const s of [-1, 1]) bar(cedar, s * 0.32, 0.52, 0, 0.11, 1.12, 0.44, -s * 0.4)
    for (let i = 0; i < 28; i++) {
      const t = (i * Math.PI) / 14
      bar(
        i % 2 ? tint : 0x852d27,
        0.54 * Math.sin(t),
        1.04 + 0.54 * Math.cos(t),
        0,
        0.137,
        0.095,
        0.72,
        -t,
      )
      bar(gold, 0.515 * Math.sin(t), 1.04 + 0.515 * Math.cos(t), 0.4, 0.052, 0.052, 0.04)
      bar(ivory, 0, 1.04, 0.36, 1.045, 0.068, 0.044, t)
    }
    for (const s of [-1, 1]) rod(cedar, s * 0.52, 0.47, 0.51, 0.044, 1.1, 0.044, -s * 0.7)
  } else if (id === 'water') {
    for (let k = 0; k < 4; k++) {
      const u = 0.58 - k * 0.4,
        h = 1.35 - 0.32 * k
      rod(0x4f7948, u, h, 0, 0.155, 0.63, 0.16, 1.37)
      rod(0x86d8ed, u - 0.28, h - 0.21, 0.04, 0.04, 0.34, 0.04)
      rod(cedar, u, h / 2 - 0.04, -0.09, 0.085, h, 0.08)
    }
    rod(0x494f60, 0, 0.115, 0, 1.64, 0.23, 0.81)
    rod(0x4399ad, 0, 0.24, 0, 1.5, 0.015, 0.69)
    for (let i = 0; i < 5; i++)
      rod(0xb8f6f5, 0.28 - i * 0.19, 0.257, 0.18 * Math.sin(i), 0.151, 0.012, 0.051)
  } else if (id === 'mist') {
    for (let i = -2; i <= 2; i++) {
      const h = 0.55 + Math.abs(i) * 0.26
      rod(gold, i * 0.41, (h + 1.8) / 2, 0, 0.014, 1.8 - h, 0.014)
      for (const s of [-1, 1]) {
        bar(ivory, i * 0.41 + s * 0.106, h, 0.09, 0.103, 0.33, 0.14, -s * 0.88)
        bar(0xa8e4e0, i * 0.41 + s * 0.06, h - 0.091, 0.12, 0.117, 0.187, 0.09, s * 0.67)
      }
      bar(gold, i * 0.41 + 0.15, h + 0.183, 0.1, 0.12, 0.039, 0.035)
    }
    bar(cedar, 0, 1.8, 0, 2.14, 0.061, 0.09)
  } else if (id === 'love') {
    for (const s of [-1, 1]) {
      rod(0x477646, s * 0.36, 0.58, 0, 0.04, 1.26, 0.05, -s * 0.4)
      radial(
        (u, v, t, i) =>
          rod(i % 2 ? 0xffb2be : 0xe86583, u + s * 0.59, v, 0.09, 0.21, 0.36, 0.093, t),
        7,
        0.193,
        1.18,
      )
      rod(gold, s * 0.59, 1.18, 0.16, 0.158, 0.158, 0.085)
    }
    for (let i = 0; i < 10; i++)
      rod(
        i % 3 ? tint : gold,
        0,
        0.034 + i * 0.053,
        0,
        0.43 + 0.26 * Math.sin(i * 0.52),
        0.057,
        0.46,
      )
  } else if (id === 'serpent') {
    for (const s of [-1, 1]) {
      rod(cedar, 0.66 * s, 0.94, 0, 0.163, 1.88, 0.18)
      for (const h of [0.38, 1.46]) {
        bar(cedar, 0, h, 0.087, 1.86, 0.167, 0.16)
        for (let k = -3; k <= 3; k++)
          rod(0xc19765, 0.66 * s, h + 0.034 * k, 0.05, 0.305, 0.032, 0.32)
      }
    }
    for (let i = -11; i <= 11; i++)
      bar(
        i % 2 ? ivory : tint,
        i * 0.064,
        0.92 + 0.224 * Math.sin(i * 0.42),
        0.21,
        0.096,
        0.14,
        0.092,
        Math.PI / 4,
      )
  } else if (id === 'wind') {
    for (let k = 0; k < 3; k++) {
      const h = k === 1 ? 1.29 : 0.76,
        u = (k - 1) * 0.67
      rod(cedar, u, h / 2, 0, 0.061, h, 0.063)
      radial(
        (a, b, t, i) => bar(i % 2 ? 0x91bd73 : ivory, u + a, b, 0.098, 0.15, 0.34, 0.05, t + 0.54),
        5,
        0.203,
        h,
        k,
      )
      rod(gold, u, h, 0.17, 0.121, 0.12, 0.125)
    }
  } else if (id === 'stone') {
    for (const s of [-1, 1]) {
      bar(cedar, 0.74 * s, 0.43, 0, 0.155, 0.86, 0.42)
      for (let i = 0; i < 3; i++) rod(0x555467, 0.69 * s, 0.94, 0.09, 0.58, 0.18, 0.58, Math.PI / 2)
    }
    rod(iron, 0, 0.94, 0.09, 0.119, 2.12, 0.12, Math.PI / 2)
    for (let i = -6; i <= 6; i++) rod(gold, 0.051 * i, 0.94, 0.09, 0.144, 0.041, 0.144, Math.PI / 2)
  } else if (id === 'butterfly') {
    for (let j = 0; j < 3; j++) {
      const h = 0.14 + 0.54 * j
      bar(cedar, 0, h, 0, 1.99, 0.076, 0.55)
      for (let i = -3; i <= 3; i++) {
        rod([0x469a95, ivory, tint][(i + 3 + j) % 3], i * 0.265, h + 0.19, 0, 0.187, 0.28, 0.18)
        rod(gold, i * 0.265, h + 0.37, 0, 0.129, 0.099, 0.14)
        bar(ivory, i * 0.265, h + 0.21, 0.094, 0.092, 0.108, 0.018)
        bar(iron, i * 0.265, h + 0.21, 0.11, 0.014, 0.064, 0.015)
      }
    }
    for (const s of [-1, 1]) bar(iron, s * 0.954, 0.84, 0, 0.061, 1.68, 0.58)
  }
}
