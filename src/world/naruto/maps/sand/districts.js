// Public ground floors sit under the same residential shell as their neighbours.
// Stable service order is also the checkpoint and district hotkey order.
const precincts = [
  [-79, -461],
  [45, -619],
  [101, -318],
  [173, -435],
  [66, -195],
  [-44, -93],
  [46, -91],
  [-106, -265],
]
export const venues = [
  ['Wind Clinic', 'Medic', 0x287966, 'Triage'],
  ['Shinobi HQ', 'Captain', 0x394566, 'Briefing'],
  ['Puppet Works', 'Artisan', 0xaa552c, 'Repair'],
  ['Academy', 'Teacher', 0x366b86, 'Lesson'],
  ['Training Hall', 'Instructor', 0x8e3029, 'Spar'],
  ['Dune Inn', 'Innkeeper', 0x893f54, 'Rest'],
  ['Caravan Depot', 'Quartermaster', 0x936224, 'Supplies'],
  ['Weavers’ Court', 'Weaver', 0x406f62, 'Weaving'],
].map(([name, role, color, activity], index) => ({
  name,
  role,
  side: Math.sign(precincts[index][0]),
  z: precincts[index][1],
  color,
  activity,
  x: precincts[index][0],
  id: 'sand.' + role.toLowerCase(),
}))

export function hall(k, a) {
  const { origin, box, post, ball, sign } = k
  const { x, z, r, venue } = a
  const { name, color, role } = venue
  const yaw = (-a.entry * Math.PI) / 2,
    wood = 0x59332a,
    linen = 0xf7d9a4
  for (let i = 1; i < 16; i++) {
    origin(x, 0, z, yaw + (i * Math.PI) / 8)
    // Shorten only the two panels bordering the entrance.
    const edge = i === 1 ? 1 : i === 15 ? -1 : 0
    const half = r * Math.tan(Math.PI / 16)
    const cut = edge ? (1.5 - half) / Math.cos(Math.PI / 8) : 0
    const span = 2 * half - cut
    const shift = (edge * cut) / 2
    box(linen, shift, 1.85, r - 0.22, span, 3.7, 0.45)
    box(wood, shift, 0.19, r + 0.045, span, 0.34, 0.16)
    if (i % 2 === 0) {
      box(wood, 0, 2.08, r + 0.02, 1.45, 1.22, 0.17)
      box(0x283442, 0, 2.08, r + 0.13, 1.24, 1, 0.08)
      for (let j = -2; j <= 2; j++)
        box(color, j * 0.25, 2.08, r + 0.22, 0.063, 1.14, 0.11)
      box(wood, 0, 1.46, r + 0.19, 1.64, 0.14, 0.44)
      box(color, 0, 2.78, r + 0.19, 1.71, 0.14, 0.66, 0, 0.12)
    } else {
      for (let j = 0; j < 4; j++)
        box(
          0xd49a61,
          Math.sin(i * j) * 0.46,
          0.62 + j * 0.15,
          r + 0.023,
          0.48,
          0.125,
          0.065,
        )
    }
    box(color, shift, 0.55, r - 0.44, span, 0.36, 0.1)
  }
  origin(x, 0, z, yaw)
  box(wood, 0, 3.5, r, 3.85, 0.32, 0.65)
  // Hang each fascia from its awning instead of leaving the board unsupported.
  box(wood, 0, 3.65, r + 2.24, 4.08, 0.97, 0.14)
  for (const s of [-1, 1]) box(wood, s * 1.48, 3.59, r + 1.04, 0.15, 0.17, 2.46)
  sign(name, 0, 3.68, r + 2.32, 4, 0.88, 0, '#' + color.toString(16))
  for (const s of [-1, 1]) {
    box(wood, s * 1.5, 1.8, r - 0.13, 0.2, 3.6, 0.75)
    post(color, s * 1.86, 1.72, r + 0.47, 0.35, 3.44, 0.35)
  }
  for (let j = 0; j < 3; j++)
    box(
      0xc8915e,
      0,
      0.045 * (j + 1),
      r + 1.35 - j * 0.54,
      3.4,
      0.09 * (j + 1),
      0.54,
    )
  post(0xc99058, 0, 0.12, 0, 2 * r, 0.24, 2 * r)
  box(color, 0, 0.255, 1.6, 2.5, 0.035, 5.8)
  if (a.venue.lot) return
  box(wood, 0, 0.75, -1.6, 3, 1, 1)
  box(linen, 0, 1.28, -1.6, 3.1, 0.08, 1.1)
  sign(venue.activity, 0, 2.25, -r + 0.54, 3, 0.86, 0, '#' + color.toString(16))
  for (const s of [-1, 1]) {
    const dx = 3 * s
    if (role === 'Medic' || role === 'Innkeeper') {
      box(wood, dx, 0.54, 0, 1.7, 0.62, 3.6)
      box(linen, dx, 0.93, 0, 1.76, 0.2, 3.6)
      box(color, dx, 1.07, 0.6, 1.8, 0.09, 2.4)
      ball(linen, dx, 1.14, -1.2, 1.26, 0.24, 0.8)
      if (role === 'Medic') {
        box(0xc43226, dx, 2, -2, 0.76, 0.21, 0.12)
        box(0xc43226, dx, 2, -2, 0.21, 0.76, 0.12)
      }
    } else if (role === 'Artisan' || role === 'Instructor') {
      post(wood, dx, 1.4, 0, 0.2, 2.4, 0.2)
      if (role === 'Instructor') {
        for (let i = 0; i < 4; i++)
          k.part(
            'post',
            i % 2 ? color : linen,
            dx,
            1.75,
            i * 0.06,
            1.7 - i * 0.42,
            0.1,
            1.7 - i * 0.42,
            0,
            Math.PI / 2,
          )
      } else {
        ball(0xba7242, dx, 1.6, 0, 0.78, 1.05, 0.6)
        ball(linen, dx, 2.4, 0, 0.56, 0.61, 0.6)
        for (const d of [-1, 1]) {
          k.beam(wood, [dx, 1.9, 0], [dx + d * 0.74, 1.6, 0], 0.2)
          k.beam(wood, [dx + d * 0.74, 1.6, 0], [dx + d * 0.9, 2.2, 0], 0.16)
          ball(wood, dx + 0.12 * d, 2.45, 0.29, 0.08, 0.1, 0.08)
        }
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const h = 0.8 + j * 0.58
        box(wood, dx, h, 0, 1.4, 0.12, 3.5)
        for (let i = -3; i <= 3; i++) {
          if (role === 'Quartermaster')
            box(i % 2 ? linen : color, dx, h + 0.26, i * 0.47, 0.85, 0.39, 0.42)
          else
            k.part(
              'post',
              i % 2 ? color : linen,
              dx,
              h + 0.26,
              i * 0.46,
              0.37,
              1,
              0.37,
              0,
              0,
              Math.PI / 2,
            )
        }
      }
    }
  }
}
