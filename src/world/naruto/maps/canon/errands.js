const { sin, cos, hypot, PI, atan2 } = Math
const copper = 0xcc823d, ink = 0x242439, paper = 0xffe5b5
function objects(k, id, x, y, z, t) {
  const gold = 0xfadb77
  if (id === 'north' || id === 'south') {
    k.sigil(x, y + 0.039, z, 1.46, 0xb794ff, t)
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3 + 0.51 * t
      k.box(0xefe1ff, x + 0.47 * sin(a), y + 0.73 + 0.09 * sin(t * 2.84 + i), z + 0.47 * cos(a), 0.16, 0.43, 0.013, 0.07, a)
    }
  } else if (id === 'boots') {
    for (const s of [-1, 1]) {
      const u = x + 0.17 * s
      k.box(ink, u, y + 0.13, z + 0.08, 0.26, 0.21, 0.52)
      k.box(copper, u, y + 0.053, z + 0.08, 0.27, 0.062, 0.53)
      k.box(ink, u, y + 0.31, z, 0.24, 0.32, 0.28)
      k.box(0xd8b562, u, y + 0.41, z, 0.26, 0.06, 0.31)
      for (let i = 0; i < 4; i++) k.box(0x927948, u, y + 0.25 + i * 0.039, z + 0.15, 0.167, 0.017, 0.048)
    }
  } else if (id === 'ruins') {
    k.box(0xb99369, x, y + 0.34, z, 1.44, 0.96, 0.22, -0.07, 0.31, 0.18)
    for (let n = 0; n < 3; n++) k.band(gold, x + 0.06, y + 0.46, z + 0.17, 0.094 + n * 0.052, 0, 0.31)
    for (let i = 0; i < 19; i++) {
      const a = i * 2.4, r = 0.71 + i * 0.051
      k.fleck(0xad7148, x + sin(a) * r, y + 0.04, z + cos(a) * r, 0.21, 0.09, 0.28, i, a)
    }
  } else if (id === 'watch') {
    k.pool(0x432335, x, y + 0.06, z, 1.21)
    for (let i = 0; i < 15; i++) {
      const a = i * 2 * PI / 15
      k.fleck(0x985636, x + sin(a), y + 0.08, z + cos(a), 0.46, 0.24 + 0.07 * sin(i + 3 * t), 0.31, 0, a)
    }
  } else if (id === 'caravan') {
    const u = x - 1.75, v = z - 0.93
    k.box(0x80503c, u, y + 0.43, v, 1.64, 0.2, 2.11, 0.1, 0, 0.14)
    for (const s of [-1, 1]) {
      k.hoop(0x583b31, u + s * 0.81, y + 0.47, v, 0.55, 0, PI * 0.5)
      for (let i = 0; i < 6; i++) {
        const a = i * PI / 6
        k.shaft(0x8c684d, 0.043, u + s * 0.81, y + 0.47 + 0.52 * cos(a), v + 0.52 * sin(a),
          u + s * 0.81, y + 0.47 - 0.52 * cos(a), v - 0.52 * sin(a))
      }
      for (const j of [-1, 1]) k.box(0xbe8349, u + s * 0.74, y + 0.91, v + j * 0.94, 0.101, 1.24, 0.12)
    }
    for (let i = 0; i < 3; i++) k.ball(i % 2 ? 0xa37743 : 0xecc29b,
      u - 0.15 + i * 0.13, y + 0.83, v + i * 0.62 - 0.63, 0.49, 0.41, 0.41)
  } else if (id === 'salvage') {
    for (const s of [-1, 1]) k.shaft(0xbb8b52, 0.19, x, y + 0.23, z + 0.24 * s, x, y + 0.23, z + 0.19 * s)
    k.shaft(ink, 0.12, x, y + 0.23, z - 0.21, x, y + 0.23, z + 0.21)
    for (let j = 0; j < 6; j++) k.hoop(0x948b8b, x, y + 0.23, z - 0.15 + j * 0.057, 0.12, 0)
  } else if (['ledger','memo','petal'].includes(id)) {
    k.box(0x4e3742, x, y + 0.084, z, 0.69, 0.129, 0.52, 0, 0.61)
    k.box(paper, x, y + 0.164, z, 0.66, 0.047, 0.47, 0, 0.61)
    k.box(0xb43942, x, y + 0.19, z, 0.11, 0.019, 0.49, 0, 0.61)
    for (let j = 0; j < 6; j++) {
      const a = t * 1.34 + j * 1.04
      k.box(j % 3 ? paper : 0xe5a783, x + sin(a) * 0.21, y + 0.68 + 0.029 * sin(t * 3.4 + j),
        z + cos(a) * 0.21, 0.11, 0.27, 0.013, 0.28, a, 0.59)
    }
  } else if (id === 'search') {
    k.shaft(0x754b39, 0.042, x, y + 1.14, z, x + 0.24, y + 6.84, z + 0.18)
    for (let i = 0; i <= 4; i++) k.hoop(copper, x, y + 0.03 + i * 0.039, z, 0.42 - i * 0.062)
  }
}

export function fieldProps(k, actors, list, chosen, data, player, dt, age) {
  for (const p of list) {
    const { x, y, z, id } = p
    const d = hypot(x - player.x, y - player.y, z - player.z)
    if (d > 96) continue
    const done = data.tasks.includes(id), active = chosen === id
    if (done && !['gaara','temari','kankuro','chiyo','ebizo','baki'].includes(id)) continue
    if (p.actor) {
      actors.pose(p.actor, dt, x, y, z, d > 11 ? p.yaw : atan2(player.x - x, player.z - z),
        { far: d > 21, injured: ['rescue','caravan'].includes(id), age, speaking: d < 2.6 && done })
    }
    objects(k, id, x, y, z, age)
    const h = y + (p.actor ? (actors.get(p.actor).eye + 0.74) : 1.93) + 0.09 * sin(age * 2.94)
    const c = done ? 0x82dcc1 : active ? 0xffdb76 : 0x86deff
    if (active) k.band(c, x, y < -2.1 ? -1.97 : y + 0.07, z, 1.15 + 0.13 * sin(age * 2.53))
    k.lit(c, x, h, z, active ? 0.2 : 0.13, active ? 0.2 : 0.13, 0.13, 0, age * 1.52, PI / 4)
    if (active) k.band(0xffebbe, x, h, z, 0.23, 0, -age * 0.81)
  }
  if (data.id === 'collapse') {
    actors.pose('obito', dt, 277.7, 4.03, 77.6, -2.02, { age, injured: true })
    actors.pose('konan', dt, 258.66, 4.03, 70.94, -1.97, { age, wind: 0.78 })
    actors.pose('enel', dt, 279.73, 4.03, 75.62, -1.07, { age, wind: 0.96, lift: 1.3 })
    k.glowAt(0x92ddff, 278, 16, 79, 3.8, 3.8, 3.8)
    for (let i = 0; i < 41; i++) {
      const f = (i * 0.71 + age * 0.41) % 1, a = i * 3.83, r = 6.4 + 2.2 * f
      k.fleck(i % 3 ? 0x333943 : 0x81513e, 249 + r * sin(a), 49 - 45 * f * f, 67 + r * cos(a),
        0.29 + f * 0.31, 0.84, 0.37, 2 * age + a, a + f)
    }
    if (age % 2.71 < 0.29) k.lightning(278, 19, 79, 249, 39, 67, age, 2.01)
  }
  if (data.id === 'insulation') {
    actors.pose('jiraiya', dt, 247.54, 4.03, 65.93, 0.76, { age, injured: true })
    actors.pose('nagato-hurt', dt, 249.12, 4.03, 65.63, 0, { age })
    for (const s of ['north','south']) {
      if (data.tasks.includes(s)) k.sigil(278, 4.086, s === 'north' ? 62.8 : 95, 1.46, 0x74edff, age)
    }
  }
}
