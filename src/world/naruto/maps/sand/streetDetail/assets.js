import { household } from './household.js'
import { laneDetail } from './lanes.js'
import { layer } from './layers.js'
const wood = 0x61392a,
  oak = 0xaf7043,
  bone = 0xffe3ac,
  iron = 0x3e4850,
  clay = 0xc26740,
  red = 0xae372a,
  teal = 0x216d6b,
  leaf = 0x57834c,
  gold = 0xe8a33d
const colors = [0x85312a, 0x226966, 0x395170, 0xb6642c, 0x754357]
export function compose(add, a, lod, phase, day) {
  household(add, a, lod, day)
  if (laneDetail(add, a, lod, day)) return
  if (layer(add, a, lod)) return
  const { type: t, variant: v } = a,
    c = colors[a.material],
    n = 2 + (v % 4),
    h = 0.78 + 0.09 * (v % 3)
  const box = (...p) => add('box', ...p),
    post = (...p) => add('post', ...p),
    orb = (...p) => add('orb', ...p),
    cloth = (...p) => add('fabric', ...p)
  const sides = [-1, 1]
  function shade() {
    for (const s of sides) post(wood, s * 0.82, 1.31, -0.43, 0.08, 2.62, 0.08)
    box(wood, 0, 2.49, -0.43, 2, 0.09, 0.11)
    const stripes = 5 + 2 * (v % 3)
    for (let i = 0; i < stripes; i++) {
      const x = 2 * ((i + 0.5) / stripes - 0.5),
        ink = i % 2 ? bone : c
      box(ink, x, 2.37, 0.02, 2 / stripes, 0.06, 1.37, 0.26)
      if (!lod) cloth(ink, x, 2.05, 0.68, 2 / stripes, 0.29, 1)
    }
    for (const s of sides)
      box(wood, s * 0.82, 2, 0.08, 0.06, 0.065, 1.42, -0.37)
  }
  function table(y) {
    box(oak, 0, y - 0.08, 0, 1.58, 0.16, 0.83)
    for (const s of sides)
      box(wood, s * 0.65, (y - 0.16) / 2, 0, 0.15, y - 0.16, 0.72)
    if (!lod) box(c, 0, y - 0.27, 0.39, 1.24, 0.36, 0.06)
  }
  function jar(x, y, z, size, paint) {
    orb(paint, x, y + 0.43 * size, z, 0.69 * size, 0.88 * size, 0.69 * size)
    post(paint, x, y + 0.84 * size, z, 0.42 * size, 0.14 * size, 0.42 * size)
    if (!lod) {
      post(wood, x, y + 0.92 * size, z, 0.48 * size, 0.07, 0.48 * size)
      post(iron, x, y + 0.963 * size, z, 0.34 * size, 0.02, 0.34 * size)
      post(bone, x, y + 0.49 * size, z, 0.7 * size, 0.066, 0.7 * size)
    }
  }
  function crate(x, y, z, w) {
    box(oak, x, y + w / 2, z, w, w, w)
    if (lod) return
    for (const s of sides)
      box(wood, x + s * w * 0.42, y + w / 2, z, 0.08, w + 0.02, w + 0.04)
    for (let j = 0; j < 3; j++)
      box(wood, x, y + (w * (j + 0.5)) / 3, z + w * 0.505, w, 0.022, 0.03)
  }
  function cross(x, y, z) {
    box(red, x, y, z, 0.33, 0.11, 0.04)
    box(red, x, y, z + 0.01, 0.11, 0.33, 0.04)
  }
  function plants(x, y, z) {
    for (let j = 0; j < n + 1; j++)
      add(
        'sprout',
        j % 2 ? leaf : 0x859c56,
        x + 0.14 * Math.cos(j * 4),
        y + 0.19,
        z + 0.14 * Math.sin(j * 4),
        0.19,
        0.43 + j * 0.044,
        0.19,
        0,
        Math.sin(j) * 0.7,
      )
  }
  if (t === 'crest') {
    const ink = a.profile === 'medical' ? teal : c
    post(wood, 0, -0.99, 0, 0.105, 4.2, 0.105)
    box(wood, 0, 1, 0, 1.42, 0.1, 0.11)
    cloth(ink, 0, -0.19, 0.09, 1.16, 2.35, 0.24)
    for (const s of sides) box(bone, s * 0.49, -0.19, 0.136, 0.04, 2.26, 0.03)
    post(bone, 0, 0.16, 0.149, 0.78, 0.052, 0.78, Math.PI / 2)
    if (a.profile === 'medical') cross(0, 0.16, 0.19)
    else
      for (let i = -1; i <= 1; i++)
        box(
          ink,
          0,
          0.16 + i * 0.14,
          0.19,
          0.53 - Math.abs(i) * 0.15,
          0.071,
          0.035,
          0,
          0.22,
        )
    for (let i = 0; i < 4; i++)
      box(
        bone,
        0,
        -0.57 - i * 0.13,
        0.16,
        0.4 + 0.14 * Math.cos(i * 2 + v),
        0.055,
        0.03,
      )
    post(gold, 0, 1.14, 0, 0.19, 0.18, 0.19)
    return
  }
  if (t === 'paving') {
    if (v >= 4)
      for (const s of sides) box(oak, s * 0.44, 0.038, 0, 0.044, 0.013, 11.9)
    if (v >= 8)
      for (const s of sides) box(iron, s * 0.54, 0.038, 0, 0.064, 0.012, 11.9)
    for (let i = 0; i < 14; i++) {
      box(
        i % 3 ? 0xd3b086 : 0xe2c296,
        0,
        0.015,
        i * 0.85 - 5.55,
        0.82,
        0.04,
        0.82,
      )
      if (!lod)
        for (let j = 0; j < 3; j++)
          box(
            0xc4a27b,
            (j - 1) * 0.17,
            0.038,
            i * 0.85 - 5.55,
            0.09,
            0.006,
            0.19,
            0,
            0,
            0.33,
          )
    }
    return
  }
  if (t === 'display') {
    if (v >= 5)
      for (let j = 0; j < n; j++)
        post(
          wood,
          0,
          1.46 - j * 0.089,
          -0.36,
          0.072,
          3.82,
          0.072,
          0,
          Math.PI / 2,
        )
    for (let i = -2; i <= 2; i++) {
      box(wood, i * 0.76, 0.13, 0.33, 0.33, 0.32, 0.04)
      box(bone, i * 0.76, 0.13, 0.36, 0.3, 0.26, 0.025)
      for (let j = 0; j < 3; j++)
        box(
          iron,
          i * 0.76,
          0.19 - 0.053 * j,
          0.38,
          0.19 - 0.03 * j,
          0.021,
          0.01,
        )
    }
    for (const s of sides) {
      box(wood, s * 1.73, 1.23, 0, 0.053, 0.65, 0.061)
      for (let j = 0; j < 4; j++)
        orb(j % 2 ? red : clay, s * 1.73, 1.06 - j * 0.13, 0, 0.17, 0.22, 0.16)
    }
    return
  }
  if (t === 'drift') {
    for (let i = 0; i < n; i++) {
      const x = (i - n / 2) * 0.52
      orb(0xeac593, x, -0.045, 0.27, 1.68, 0.25 + 0.06 * Math.sin(i + v), 1.2)
      if (!lod)
        orb(0xc59b72, x, 0.036, 0.77 + Math.sin(i) * 0.27, 0.26, 0.13, 0.18)
    }
    return
  }
  if (t === 'flight') {
    for (let i = 0; i < 3; i++)
      for (const side of sides)
        add(
          'wing',
          iron,
          i * 1.5,
          i * 0.56,
          i * 1.3,
          0.43,
          0.05,
          0.18,
          0,
          0,
          (side * Math.PI) / 2,
        )
    return
  }
  if (t === 'wear') {
    for (let i = 0; i < 8 + n; i++) {
      const x = Math.sin(i * 7 + v) * 2,
        z = Math.cos(i * 4 + v) * 1.42
      post(
        i % 3 ? 0xdbc099 : 0xf4d9aa,
        x,
        0.003 + i * 0.0007,
        z,
        0.16 + (i % 4) * 0.13,
        0.009,
        0.11 + i * 0.017,
      )
    }
    for (let i = 0; i < 4; i++)
      box(
        0xc5a77d,
        (i % 2) * 0.22 - 0.1,
        0.014,
        0.42 * i - 0.6,
        0.106,
        0.006,
        0.23,
        0,
        0,
        0.17 * (i % 2 ? 1 : -1),
      )
    return
  }
  if (t === 'pipe') {
    if (v >= 4) {
      const side = v % 2 ? 1 : -1
      post(iron, side * 0.38, 0.6, 0, 0.12, 4, 0.12)
      for (const y of [-1.35, 2.55])
        box(oak, side * 0.19, y, 0, 0.5, 0.14, 0.16)
      if (v >= 8)
        post(red, side * 0.38, 0.17, 0.16, 0.38, 0.08, 0.38, Math.PI / 2)
    }
    post(iron, 0, 0, 0, 0.19, 6.9, 0.19)
    for (let j = 0; j < n; j++)
      post(oak, 0, 6 * (j / (n - 1) - 0.5), 0, 0.27, 0.13, 0.27)
    post(iron, 0, 3.38, 0.21, 0.19, 0.52, 0.19, Math.PI / 2)
    return
  }
  if (t === 'vent') {
    if (v >= 4)
      for (const side of sides) {
        box(iron, side * 0.57, 0, 0.23, 0.064, 1.21, 0.09)
        if (v >= 8)
          box(wood, side * 0.89, 0, 0.11, 0.42, 0.99, 0.09, 0, 0, side * 0.24)
      }
    box(wood, 0, 0, 0, 1.3, 1, 0.26)
    for (let j = 0; j < n + 2; j++)
      box(oak, 0, (j * 0.84) / (n + 1) - 0.42, 0.18, 1.2, 0.09, 0.21, 0.35)
    return
  }
  if (t === 'lantern') {
    add('glow', 0xff8735, 0, -0.04, 0.5, 1.75, 1.92, 1)
    add('glow', 0xffa349, 0, 0.048 - a.y, 1.52, 6.8, 6.1, 1, -Math.PI / 2)
    const ribs = 3 + (v % 5)
    for (let j = 0; j < ribs; j++) {
      const angle = (j * Math.PI * 2) / ribs
      post(
        wood,
        0.178 * Math.cos(angle),
        -0.08,
        0.28 + 0.178 * Math.sin(angle),
        0.022,
        0.48,
        0.022,
      )
    }
    if (v > 4) {
      add('bowl', iron, 0, 0.265, 0.28, 0.27, 0.19, 0.27)
      post(c, 0, -0.47, 0.28, 0.061, 0.28, 0.061)
    }
    box(wood, 0, 0.39, -0.25, 0.12, 0.12, 1.22)
    post(iron, 0, 0.25, 0.28, 0.05, 0.36, 0.05)
    add('light', 0xffae4f, 0, -0.08, 0.28, 0.33, 0.54, 0.33)
    for (const s of sides)
      post(wood, 0, -0.08 + s * 0.26, 0.28, 0.37, 0.1, 0.37)
    return
  }
  if (t === 'aerial') {
    post(clay, 0, 0.46, 0, 0.69, 0.96, 0.69)
    post(bone, 0, 0.88, 0, 0.76, 0.13, 0.76)
    post(wood, 0, 1.43, 0, 0.095, 1.1, 0.095)
    box(wood, 0, 1.86, 0, 0.98, 0.07, 0.1)
    cloth(v % 2 ? clay : bone, 0.26, 1.57, 0, 0.42, 0.57, 1)
    return
  }
  if (t === 'awning' || t === 'laundry') {
    for (const s of sides) box(wood, s * 1.38, 0, 0, 0.09, 0.09, 1.94)
    box(wood, 0, 0, 0.93, 2.92, 0.07, 0.07)
    for (let j = 0; j < n; j++)
      cloth(
        j % 2 ? bone : c,
        2.62 * ((j + 0.5) / n - 0.5),
        -0.47,
        0.94,
        2.42 / n,
        0.94,
        1,
      )
    if (v >= 4)
      for (let i = 0; i < n; i++) {
        const x = 2.62 * ((i + 0.5) / n - 0.5)
        if (t === 'laundry') box(wood, x, 0.02, 0.95, 0.089, 0.17, 0.1)
        else post(wood, x, -0.97, 0.95, 0.087, 0.14, 0.087)
      }
    if (v >= 8)
      for (const s of sides)
        box(wood, s * 1.38, -0.39, 0.22, 0.07, 0.073, 1.49, -0.54)
    if (t === 'awning') box(c, 0, 0.035, 0.1, 2.91, 0.06, 1.8)
    return
  }
  post(0xc09c71, 0, 0.015, 0, 1.89, 0.027, 1.27)
  if (lod === 2) {
    if (
      ['produce', 'spices', 'counter', 'tea', 'medicine', 'puppet'].includes(t)
    )
      shade()
    else box(oak, 0, 0.41, 0, 1.42, 0.82, 0.71)
    return
  }
  const closed = !day && a.profile === 'trade'
  // Ten supply arrangements have different hardware and silhouettes.
  if (!lod && !closed) {
    const x = v % 2 ? 0.68 : -0.68
    switch (v) {
      case 0:
        jar(x, 0, 0.54, 0.49, clay)
        break
      case 1:
        for (let j = 0; j < 2; j++) jar(x - j * 0.31, 0, 0.55, 0.41, teal)
        break
      case 2:
        crate(x, 0, 0.61, 0.29)
        break
      case 3:
        post(wood, x, 0.96, -0.49, 0.07, 1.92, 0.07)
        add('light', gold, x, 1.83, -0.49, 0.23, 0.33, 0.23)
        break
      case 4:
        for (let j = 0; j < 3; j++)
          box(j % 2 ? bone : c, x, 0.055 + j * 0.091, 0.56, 0.4, 0.09, 0.32)
        break
      case 5:
        post(wood, x, 0.43, 0.54, 0.073, 0.86, 0.073)
        box(bone, x, 0.78, 0.54, 0.37, 0.28, 0.07)
        box(red, x, 0.8, 0.59, 0.21, 0.06, 0.04)
        break
      case 6:
        add('bowl', oak, x, 0.13, 0.56, 0.44, 0.26, 0.44)
        plants(x, 0.25, 0.56)
        break
      case 7:
        for (let j = 0; j < 3; j++)
          post(oak, x, 0.08 + j * 0.13, 0.59, 0.13, 0.5, 0.13, 0, Math.PI / 2)
        break
      case 8:
        post(wood, x, 0.17, 0.55, 0.33, 0.34, 0.33)
        post(teal, x, 0.35, 0.55, 0.28, 0.035, 0.28)
        break
      case 9:
        for (const s of sides)
          box(wood, x + s * 0.13, 0.13, 0.57, 0.055, 0.26, 0.23)
        box(oak, x, 0.28, 0.57, 0.45, 0.09, 0.34)
    }
  }
  if (closed) {
    crate(-0.38, 0, 0, 0.64)
    crate(0.39, 0, 0, 0.69)
    box(c, 0, 0.72, 0, 1.69, 0.12, 0.88)
    return
  }
  if (['produce', 'basket', 'spices', 'tea', 'counter', 'grain'].includes(t)) {
    shade()
    table(h)
    if (!lod && t === 'counter') {
      for (const s of sides) {
        box(wood, s * 0.61, h + 0.52, -0.23, 0.065, 1.04, 0.065)
        for (let i = 0; i < 3; i++)
          orb(
            i === 1 ? gold : clay,
            s * 0.61,
            h + 0.56 + 0.16 * i,
            -0.23,
            0.17,
            0.15,
            0.18,
          )
      }
    }
    if (!lod && t === 'tea') {
      box(wood, 0, h + 0.05, 0.36, 1.38, 0.08, 0.23)
      for (let j = -2; j <= 2; j++)
        add('bowl', bone, j * 0.26, h + 0.15, 0.36, 0.15, 0.11, 0.15)
    }
    for (let i = 0; i < n; i++) {
      const x = 1.45 * ((i + 0.5) / n - 0.5),
        w = 1.34 / n
      add('bowl', oak, x, h + 0.12, 0, w, 0.25, 0.59)
      if (lod) continue
      if (t === 'tea') jar(x, h + 0.22, 0, w, c)
      else if (t === 'spices')
        orb(
          [clay, gold, red, leaf][i % 4],
          x,
          h + 0.24,
          0,
          w * 0.92,
          0.26,
          0.48,
        )
      else
        for (let j = 0; j < 7; j++)
          orb(
            [red, leaf, gold, clay][(v + i) % 4],
            x + w * 0.2 * Math.sin(j * 3),
            h + 0.27 + 0.08 * (j % 2),
            -0.19 + j * 0.062,
            w * 0.41,
            0.15,
            0.16,
          )
    }
  } else if (
    ['jars', 'water', 'wash', 'garden', 'herbs', 'nursery'].includes(t)
  ) {
    for (let j = 0; j < n; j++) {
      const x = 1.42 * ((j + 0.5) / n - 0.5),
        size = (1.76 + 0.46 * (j % 2)) / n
      jar(x, 0, 0, size, j % 2 ? clay : c)
      if (['garden', 'herbs', 'nursery'].includes(t)) plants(x, size * 0.93, 0)
    }
    if (t === 'wash') {
      for (const s of sides) post(wood, s * 0.39, 0.34, 0.4, 0.05, 0.68, 0.05)
      box(wood, 0, 0.68, 0.4, 0.83, 0.063, 0.06)
      cloth(bone, 0, 0.41, 0.4, 0.72, 0.51, 1)
    }
  } else if (t === 'bench' || t === 'stool' || t === 'stretcher') {
    table(0.56)
    if (t === 'stretcher') {
      box(bone, 0, 0.66, 0, 1.54, 0.2, 0.78)
      cross(0, 0.57, 0.45)
    } else if (t === 'bench')
      for (let j = 0; j < n; j++)
        box(oak, 0, 0.6 + j * 0.13, -0.36, 1.52, 0.11, 0.13)
  } else if (t === 'board' || t === 'standards' || t === 'perches') {
    for (const s of sides) post(wood, s * 0.7, 1, 0, 0.1, 2, 0.1)
    box(wood, 0, 1.93, 0, 1.86, 0.12, 0.21)
    if (t === 'board') {
      box(wood, 0, 1.38, 0, 1.55, 1, 0.13)
      for (let j = 0; j < n; j++) {
        const x = 1.34 * ((j + 0.5) / n - 0.5)
        box(bone, x, 1.39, 0.084, 1.14 / n, 0.65, 0.03, 0, 0.05 * Math.sin(j))
        for (let i = 0; i < 4; i++)
          box(iron, x, 1.58 - i * 0.084, 0.11, 0.8 / n, 0.02, 0.018)
        box(red, x, 1.17, 0.11, 0.08, 0.08, 0.024)
      }
      box(wood, 0, 1.95, 0, 2.37, 0.09, 0.15)
      for (const s of sides)
        add('tag', red, s * 1.04, 1.65, 0, 0.21, 0.56, 0.08)
    } else if (t === 'standards')
      for (let j = 0; j < n; j++)
        cloth(
          j % 2 ? bone : c,
          1.36 * ((j + 0.5) / n - 0.5),
          1.33,
          0.09,
          1.2 / n,
          1.16,
          1,
        )
    else
      for (let j = 0; j < n; j++) {
        const x = (j * 1.4) / n - 0.55
        orb(bone, x, 2.12, 0, 0.27, 0.33, 0.31)
        orb(iron, x + 0.07, 2.28, 0, 0.17, 0.2, 0.2)
      }
  } else if (
    ['puppet', 'tools', 'gears', 'scrolls', 'timber', 'rack'].includes(t)
  ) {
    table(h)
    if (t === 'puppet') shade()
    for (let j = 0; j < n; j++) {
      const x = (j * 1.19) / n - 0.6
      post(
        t === 'scrolls' ? bone : oak,
        x,
        h + 0.11,
        0.07,
        0.16,
        0.62,
        0.16,
        Math.PI / 2,
      )
      post(
        t === 'scrolls' ? red : iron,
        x,
        h + 0.11,
        0.4,
        0.11,
        0.05,
        0.11,
        Math.PI / 2,
      )
    }
    if (t === 'puppet' || t === 'tools') {
      post(wood, 0.49, h + 0.44, -0.08, 0.36, 0.81, 0.36)
      orb(bone, 0.49, h + 0.98, -0.08, 0.44, 0.48, 0.43)
      for (const s of sides) {
        orb(iron, 0.49 + s * 0.094, h + 1, 0.11, 0.07, 0.07, 0.07)
        add(
          'joint',
          oak,
          0.49 + s * 0.31,
          h + 0.56,
          -0.08,
          0.13,
          0.48,
          0.15,
          0,
          s * 0.45,
        )
      }
    } else if (t === 'gears')
      for (let j = 0; j < n; j++)
        post(iron, 0.41, h + j * 0.1, 0, 0.48, 0.09, 0.48)
  } else if (t === 'target' || t === 'dummies') {
    post(wood, 0, 0.84, 0, 0.17, 1.68, 0.17)
    for (let j = 0; j < n; j++)
      post(
        j % 2 ? red : bone,
        0,
        1.39,
        0.08 + j * 0.06,
        1.14 - j * 0.21,
        0.09,
        1.14 - j * 0.21,
        Math.PI / 2,
      )
    if (t === 'dummies') box(oak, 0, 1, 0, 1.65, 0.14, 0.13)
  } else {
    if (t === 'medicine') {
      table(h)
      shade()
      box(bone, 0, h - 0.23, 0.46, 0.56, 0.45, 0.05)
      cross(0, h - 0.23, 0.5)
      for (let j = 0; j < n; j++)
        jar((j * 1.35) / n - 0.55, h, 0, 0.39, j % 2 ? teal : bone)
      if (phase >= 2 && phase <= 5) crate(0.22, 0.04, 0.04, 0.5)
    } else if (t === 'cart') {
      table(0.72)
      for (const s of sides) {
        post(wood, s * 0.79, 0.39, 0, 0.78, 0.12, 0.78, 0, Math.PI / 2)
        post(oak, s * 0.85, 0.39, 0, 0.37, 0.17, 0.37, 0, Math.PI / 2)
      }
      crate(-0.31, 0.72, 0, 0.6)
      crate(0.32, 0.72, 0, 0.6)
    } else {
      crate(-0.4, 0, 0, 0.72)
      crate(0.39, 0, 0, 0.69)
      if (v % 2) crate(-0.4, 0.72, 0, 0.53)
    }
  }
}
