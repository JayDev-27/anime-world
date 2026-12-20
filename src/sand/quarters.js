// Main counter, smaller workshop, home, local supplier. Addresses stay stable
// when a shop is renamed or its contents change.
const trades = {
  Medic: ['Apothecary', 'Healers’ House', 'Herb Exchange', 'Herbs'],
  Captain: ['Signal Office', 'Guard Quarters', 'Armour Store', 'Armour'],
  Artisan: ['Joint Foundry', 'Carvers’ House', 'Timber Yard', 'Carving'],
  Teacher: ['Reading Room', 'Student Lodge', 'Scroll Press', 'Study'],
  Instructor: ['Practice Ring', 'Team House', 'Target Maker', 'Practice'],
  Innkeeper: ['Tea Kitchen', 'Guest House', 'Bread Oven', 'Kitchen'],
  Quartermaster: ['Pack Station', 'Caravan House', 'Water Merchant', 'Supply'],
  Weaver: ['Dye Room', 'Loom House', 'Cloth Market', 'Weaving'],
}
export function neighbor(center, lot) {
  const names = trades[center.role]
  const home = lot === 2
  return {
    ...center,
    id: center.id + '.' + lot,
    name: names[lot - 1],
    role: home ? 'Home' : names[3],
    activity: home ? 'Home' : names[3],
    lot,
  }
}

const wood = 0x6c3827,
  linen = 0xffdda0,
  iron = 0x35414c
export function furnish(k, a) {
  const { box, post, ball, part } = k
  const { color, role } = a.venue
  for (const s of [-1, 1]) {
    const x = s * 2.85
    if (role === 'Home') {
      if (s < 0) {
        box(wood, x, 0.42, 0, 1.64, 0.32, 3.65)
        box(linen, x, 0.68, 0, 1.6, 0.2, 3.5)
        box(color, x, 0.81, 0.54, 1.61, 0.1, 2.36)
        ball(linen, x, 0.84, -1.13, 1.32, 0.28, 0.7)
      } else {
        post(wood, x, 0.58, 0, 1.54, 0.63, 1.54)
        for (const d of [-1, 1]) {
          ball(color, x, 0.38, 1.42 * d, 1, 0.32, 0.9)
          post(linen, x, 0.98, 0.45 * d, 0.26, 0.18, 0.26)
        }
        ball(0x915532, x, 1.14, 0, 0.48, 0.54, 0.48)
      }
      continue
    }
    box(wood, x, 0.7, 0, 1.55, 0.92, 3.54)
    box(linen, x, 1.19, 0, 1.62, 0.09, 3.6)
    if (role === 'Weaving' || role === 'Study') {
      for (const z of [-1.5, 1.5]) post(wood, x, 1.72, z, 0.13, 2.72, 0.13)
      for (let i = -4; i <= 4; i++) {
        const ink = i % 2 ? color : 0xe49e42
        part(
          'post',
          ink,
          x,
          1.41,
          i * 0.32,
          0.27,
          1.25,
          0.27,
          0,
          0,
          Math.PI / 2,
        )
        if (role === 'Weaving') box(ink, x, 2.22, i * 0.32, 0.09, 1.26, 0.31)
        else box(ink, x, 2.01, i * 0.32, 1, 0.78, 0.24)
      }
    } else if (role === 'Carving' || role === 'Practice' || role === 'Armour') {
      for (let i = -1; i <= 1; i++) {
        const z = i * 1.1
        post(wood, x, 1.91, z, 0.15, 1.36, 0.15)
        if (role === 'Carving') {
          ball(0xd79759, x, 2.25, z, 0.78, 0.86, 0.77)
          for (const eye of [-1, 1])
            ball(iron, x - 0.36 * s, 2.34, z + 0.15 * eye, 0.1, 0.12, 0.12)
        } else if (role === 'Armour') {
          for (let j = 0; j < 5; j++)
            box(j % 2 ? iron : color, x, 1.74 + j * 0.12, z, 0.69, 0.115, 0.83)
          ball(iron, x, 2.56, z, 0.71, 0.5, 0.75)
        } else {
          for (let j = 0; j < 4; j++)
            part(
              'post',
              j % 2 ? color : linen,
              x - s * j * 0.04,
              2.05,
              z,
              0.99 - j * 0.22,
              0.08,
              0.99 - j * 0.22,
              0,
              0,
              Math.PI / 2,
            )
        }
      }
    } else {
      for (let i = -2; i <= 2; i++) {
        const z = i * 0.66
        if (role === 'Kitchen') {
          for (let j = 0; j < 3; j++)
            ball(
              j === 2 ? 0xffbe63 : 0xc07237,
              x,
              1.32 + j * 0.14,
              z,
              0.81,
              0.21,
              0.55,
            )
        } else {
          const h = role === 'Supply' ? 0.96 : 0.53
          ball(i % 2 ? color : 0xbb6343, x, 1.24 + h * 0.5, z, 0.61, h, 0.61)
          post(wood, x, 1.23 + h, z, 0.35, 0.12, 0.35)
          if (role === 'Herbs')
            for (let j = -2; j <= 2; j++)
              ball(
                0x538655,
                x + j * 0.05,
                1.99,
                z,
                0.12,
                0.58,
                0.14,
                0,
                0,
                -j * 0.4,
              )
        }
      }
    }
  }
  if (role === 'Home') {
    box(wood, 0, 0.61, -3, 2.4, 0.74, 0.73)
    box(color, 0, 2, -a.r + 0.57, 2.2, 1.9, 0.08)
    for (const i of [-1, 0, 1])
      box(linen, i * 0.51, 2, -a.r + 0.64, 0.38, 0.38, 0.06, 0, 0, 0.78)
  } else {
    box(wood, 0, 0.75, -1.6, 2.05, 1, 1)
    box(color, 0, 1.3, -1.6, 2.13, 0.12, 1.07)
    box(wood, 0, 2.35, -a.r + 0.56, 3.8, 2.5, 0.18)
    for (const row of [-1, 0, 1]) {
      for (let j = -4; j <= 4; j++) {
        const tone = (row + j) % 3 ? color : linen
        post(tone, j * 0.38, 2.28 + row * 0.72, -a.r + 0.89, 0.3, 0.48, 0.3)
        post(wood, j * 0.38, 2.55 + row * 0.72, -a.r + 0.89, 0.28, 0.091, 0.28)
      }
      box(0xa56743, 0, 1.99 + row * 0.72, -a.r + 0.85, 3.76, 0.1, 0.57)
    }
  }
}

export function skyline(k, a, stone, trim) {
  const { post, box, part } = k
  const { h, r, venue: v } = a
  if (!v || a.dome) return
  if (v.role === 'Captain' || v.role === 'Armour') {
    part('shell', stone, -1.5, h + 2.2, 0, 4.3, 4.4, 4.3)
    part('shell', trim, -1.5, h + 4.46, 0, 5, 0.23, 5)
    for (let i = 0; i < 8; i++)
      post(
        wood,
        -1.5 + 1.7 * Math.sin((i * Math.PI) / 4),
        h + 5.46,
        1.7 * Math.cos((i * Math.PI) / 4),
        0.14,
        2,
        0.14,
      )
    part('vault', trim, -1.5, h + 6.46, 0, 5.2, 2, 5.2)
  } else if (v.lot === 1) {
    for (const i of [-1, 1]) {
      const up = h + 2 + i * 0.47
      box(stone, -2, up - 1.4, 1.45 * i, 1.72, 3.8, 1.72)
      for (let n = -1; n <= 1; n++)
        box(iron, -2 + n * 0.4, up, 1.45 * i, 0.19, 0.94, 1.78)
      box(trim, -2, up + 0.61, 1.45 * i, 2.1, 0.21, 2.1)
    }
  } else if (v.lot === 3) {
    for (let i = 0; i < 3; i++) {
      const d = r * (1.38 - i * 0.31)
      part(
        'shell',
        i === 1 ? trim : stone,
        -1,
        h + 0.45 + i * 0.92,
        0,
        d,
        0.94,
        d,
      )
    }
  } else return false
  return true
}

const frontages = [
  [
    ['Watch House', 'Armour'],
    ['Guest Kitchen', 'Kitchen'],
    ['Date Pantry', 'Kitchen'],
    ['Spice Shop', 'Herbs'],
    ['Tea House', 'Home'],
  ],
  [
    ['Gate Office', 'Study'],
    ['Potters’ Hall', 'Carving'],
    ['Fruit Store', 'Supply'],
    ['Textile Shop', 'Weaving'],
    ['Briefing Hall', 'Study'],
  ],
]
export function frontage(side, i) {
  const [name, role] = frontages[side > 0 ? 1 : 0][i]
  return {
    name,
    role,
    id: 'sand.avenue.' + side + '.' + i,
    color: [0x984733, 0x30736c, 0x925135, 0xb3452d, 0x925336][i],
    lot: 4,
    activity: role,
  }
}
