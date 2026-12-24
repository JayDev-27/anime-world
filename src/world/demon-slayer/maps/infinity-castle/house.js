import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { Kit } from '../../../black-clover/maps/kit.js'
import { mirrorLens } from '../../../../render/mirror.js'
import { waterView } from '../../../../render/water-view.ts'
import { onRealmExit } from '../../../../shared/realm-life.js'
import * as nodes from './nodes.js'
import { andon, brass, eaves, hanging, lacquer, lattice, paper, postLantern, red } from './parts.js'
import { roof, screens, sheets, warm, wood } from './parts.js'
import * as plan from './plan.js'

// Draws everything in plan.js, and the endless city around it. Wood is merged
// per place so a room behind the camera costs nothing; all lit paper is a few
// instanced draws.
const { sin, cos, PI, hypot, abs, max, min, round } = Math
const blue = 0x3ec8ff,
  orange = 0xff8a2a,
  crimson = 0xff3b1f,
  gold = 0xffc766,
  plank = [0x6b3f22, 0x5a331b, 0x7a4a28, 0x62391f]

/** Lamps, by place. The nearest few become real lights. */
export const lamps = plan.lanterns.map(({ kind, x, y, z }) => [
  x,
  y + (kind === 'post' ? 2 : kind === 'floor' ? 0.5 : 0.25),
  z,
])
/** The corridor's floor lamps, as far as the traveler can get near them. */
export const stand = plan.corridorLamps

/** Planks along the long side, each its own shade. */
function boards(k, d, tone = plank) {
  const long = d.r || d.w >= d.d
  const across = d.r ? 2 * d.r : long ? d.d : d.w,
    n = Math.ceil(across / 0.42),
    wide = across / n - 0.012
  for (let i = 0; i < n; i++) {
    const o = ((i + 0.5) / n - 0.5) * across
    const length = d.r ? 2 * Math.sqrt(max(0.1, d.r * d.r - o * o)) : long ? d.w : d.d
    k.at(d.x + (long ? 0 : o), d.y, d.z + (long ? o : 0), long ? 0 : PI / 2, () =>
      k.box('timber', tone[(i * 7 + abs(round(d.x))) & 3], 0, -0.16, 0, length, 0.16, wide),
    )
  }
}
/** The beams under a deck's edge. */
function frame(k, d) {
  if (d.r) {
    const rim = [
      [d.r - 0.7, 0],
      [d.r + 0.12, 0.35],
      [d.r + 0.12, 1.07],
      [d.r - 0.1, 1.07],
    ]
    k.lathe('timber', wood, d.x, d.y - 1.1, d.z, rim, 72)
    const under = [
      [0.01, 0],
      [d.r - 0.7, 0],
    ]
    k.lathe('timber', lacquer, d.x, d.y - 1.1, d.z, under, 48, { inside: true })
    return
  }
  k.box('timber', lacquer, d.x, d.y - 1.05, d.z, d.w - 0.2, 0.86, d.d - 0.2, { base: true })
  for (const s of [-1, 1]) {
    k.box('timber', wood, d.x + (s * d.w) / 2, d.y - 0.5, d.z, 0.28, 0.46, d.d + 0.28, {
      base: true,
    })
    k.box('timber', wood, d.x, d.y - 0.5, d.z + (s * d.d) / 2, d.w + 0.28, 0.46, 0.28, {
      base: true,
    })
  }
}
/** Storeys of lit rooms under a deck: every platform is a roof of something. */
function below(k, p, d, floors) {
  const hw = d.w / 2 - 1.4,
    hd = d.d / 2 - 1.4
  for (let f = 1; f <= floors; f++) {
    const y = d.y - 1.1 - f * 4.2
    const c = [
      [-hw, -hd],
      [hw, -hd],
      [hw, hd],
      [-hw, hd],
    ]
    for (let i = 0; i < 4; i++) {
      const [u, v] = c[i],
        [s, t] = c[(i + 1) % 4]
      screens(k, p, d.x + u, d.z + v, d.x + s, d.z + t, y + 0.5, 3.6, { dark: 3, power: 0.7 })
    }
    k.box('timber', lacquer, d.x, y, d.z, d.w - 0.4, 0.4, d.d - 0.4, { base: true })
    for (const s of [-1, 1]) {
      k.box('timber', red, d.x, y + 1.3, d.z + s * (hd + 0.9), d.w - 0.8, 0.12, 0.12)
      k.box('timber', red, d.x + s * (hw + 0.9), y + 1.3, d.z, 0.12, 0.12, d.d - 0.8)
    }
    for (const u of [-1, 0, 1])
      for (const s of [-1, 1])
        andon(k, p, d.x + u * (hw - 1.5), y + 0.4, d.z + s * (hd + 0.8), 0.8, 1.6)
  }
  roof(k, d.x, d.y - 1.1 - floors * 4.2 - 2.6, d.z, d.w + 3, d.d + 3, 2.4, 1.3)
}
function ramp(k, r, p, air) {
  const isX = r.axis === 'x'
  const run = isX ? r.x1 - r.x0 : r.z1 - r.z0
  const rise = r.y1 - r.y0
  const n = Math.ceil(abs(run) / 0.45)
  const len = hypot(run, rise)
  if (isX) {
    // Blazing crimson-vermilion grand staircase climbing westward into Doma's Lotus Hall!
    // Right-handed +Z rotation lifts +X, so rising toward -X requires negative pitch (sign(run)).
    const mid = [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, r.z]
    const pitch = Math.atan2(rise, abs(run)) * Math.sign(run)
    k.at(
      ...mid,
      0,
      () => {
        k.box('timber', lacquer, 0, -0.34, 0, len, 0.3, r.w, { base: true })
        for (const s of [-1, 1])
          k.box('timber', red, 0, -0.78, (s * r.w) / 2, len, 1.05, 0.4, { base: true })
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) / n - 0.5) * len
          k.box('timber', i % 2 ? 0xa32617 : 0x8e1f14, u, -0.09, 0, len / n - 0.015, 0.11, r.w - 0.36)
          k.box('metal', brass, u, 0.015, 0, 0.06, 0.025, r.w - 0.4)
        }
      },
      0,
      pitch,
    )
    // Radiant step-riser uplights & sturdy under-stair pilings descending into the lotus pond.
    for (let i = 1; i < n; i += 2) {
      const t = i / n
      const sx = plan.lerp(r.x0, r.x1, t)
      const sy = plan.lerp(r.y0, r.y1, t)
      p.add(sx + 0.28, sy + 0.08, r.z, r.w - 0.85, 0.16, PI / 2, t > 0.55 ? crimson : orange, 1.85 + 0.65 * (1 - t))
    }
    for (const t of [0.22, 0.48, 0.74, 0.92]) {
      const px = plan.lerp(r.x0, r.x1, t)
      const py = plan.lerp(r.y0, r.y1, t)
      for (const s of [-1, 1])
        k.box('timber', lacquer, px, 1.5, r.z + s * (r.w / 2 - 0.35), 0.52, py - 1.9, 0.52)
    }
    for (const t of [0.15, 0.45, 0.75])
      air.push({
        x: plan.lerp(r.x0, r.x1, t) + 0.5,
        y: plan.lerp(r.y0, r.y1, t) + 1.2,
        z: r.z,
        w: 11,
        h: 4.5,
        tone: t < 0.5 ? orange : crimson,
        power: 0.28,
      })
    // Heavy vermilion side balustrades with bronze caps rising along the grand staircase
    for (const s of [-1, 1]) {
      for (let i = 0; i <= n; i += 6) {
        const t = i / n
        const x = plan.lerp(r.x0, r.x1, t)
        const y = plan.lerp(r.y0, r.y1, t)
        k.box('timber', red, x, y, r.z + s * (r.w / 2 - 0.08), 0.26, 1.22, 0.26)
        k.box('metal', brass, x, y + 1.22, r.z + s * (r.w / 2 - 0.08), 0.34, 0.1, 0.34)
      }
      for (const h of [0.6, 1.1])
        k.at(
          mid[0],
          mid[1] + h,
          r.z + s * (r.w / 2 - 0.08),
          0,
          () => k.box('timber', h > 0.9 ? red : lacquer, 0, -0.05, 0, len, 0.12, 0.16, { base: true }),
          0,
          pitch,
        )
    }
    return
  }
  const tilt = Math.atan2(rise, abs(run)) * -Math.sign(run)
  const mid = [r.x, (r.y0 + r.y1) / 2, (r.z0 + r.z1) / 2]
  k.at(
    ...mid,
    0,
    () => {
      k.box('timber', lacquer, 0, -0.24, 0, r.w, 0.2, len, { base: true })
      for (const s of [-1, 1])
        k.box('timber', wood, (s * r.w) / 2, -0.6, 0, 0.26, 0.82, len, { base: true })
      // Stair treads with a darker nosing.
      for (let i = 0; i < n; i++) {
        const v = ((i + 0.5) / n - 0.5) * len
        k.box('timber', plank[i % 4], 0, -0.06, v, r.w - 0.26, 0.07, len / n - 0.02)
        k.box('timber', lacquer, 0, 0.005, v, r.w - 0.26, 0.025, 0.07)
      }
    },
    tilt,
  )
  // Rails follow the slope.
  for (const s of [-1, 1]) {
    for (let i = 0; i <= n; i += 4) {
      const t = i / n
      const y = plan.lerp(r.y0, r.y1, t),
        z = plan.lerp(r.z0, r.z1, t)
      k.box('timber', wood, r.x + s * (r.w / 2 - 0.06), y, z, 0.14, 1.05, 0.14)
      k.box('metal', brass, r.x + s * (r.w / 2 - 0.06), y + 1.05, z, 0.19, 0.07, 0.19)
    }
    for (const h of [0.55, 1])
      k.at(
        r.x + s * (r.w / 2 - 0.06),
        mid[1] + h,
        mid[2],
        0,
        () => k.box('timber', h > 0.9 ? red : wood, 0, -0.04, 0, 0.1, 0.08, len, { base: true }),
        tilt,
      )
  }
}
function railing(k, list) {
  for (const { ax, az, bx, bz, y } of list) {
    const x = (ax + bx) / 2,
      z = (az + bz) / 2,
      len = hypot(bx - ax, bz - az),
      yaw = Math.atan2(-(bz - az), bx - ax)
    k.box('timber', wood, ax, y, az, 0.14, 1.04, 0.14)
    k.box('metal', brass, ax, y + 1.04, az, 0.2, 0.07, 0.2)
    k.box('timber', red, x, y + 0.92, z, len, 0.09, 0.12, { yaw, base: true })
    k.box('timber', wood, x, y + 0.52, z, len, 0.05, 0.07, { yaw, base: true })
    k.box('timber', wood, x, y + 0.14, z, len, 0.07, 0.09, { yaw, base: true })
    for (const t of [0.33, 0.66])
      k.box('timber', lacquer, ax + (bx - ax) * t, y + 0.14, az + (bz - az) * t, 0.05, 0.8, 0.05)
  }
}

// ---- The rooms ----
function threshold(k, p) {
  // Sliding walls on three sides, open to the north like a stage on the city.
  for (const s of [-1, 1]) {
    screens(k, p, s * 12.1, 112, s * 12.1, 132, 0, 5.4)
    screens(k, p, s * 6.6, 111.9, s * 12.1, 111.9, 0, 5.4)
  }
  screens(k, p, -12.1, 132.2, -5.4, 132.2, 0, 5.4)
  screens(k, p, 5.4, 132.2, 12.1, 132.2, 0, 5.4)
  for (const z of [112, 118.5, 125, 132]) k.box('timber', lacquer, 0, 5.4, z, 25, 0.45, 0.5)
  for (const x of [-12.1, -6.4, 6.4, 12.1]) k.box('timber', lacquer, x, 5.85, 122, 0.4, 0.4, 20.6)
  const { z, h } = plan.threshold
  for (const s of [-1, 1]) {
    k.box('timber', red, s * 4.4, 0, z, 0.6, h + 0.6, 0.6)
    for (const y of [0, 2, 4.4, 6.6]) k.box('metal', brass, s * 4.4, y, z, 0.72, 0.16, 0.72)
    k.box('timber', lacquer, s * 4.4, 0, z, 1.3, 0.35, 1.6)
  }
  k.box('timber', red, 0, h, z, 10.4, 0.46, 0.5, { base: true })
  k.box('timber', lacquer, 0, h + 0.85, z, 11.8, 0.3, 0.8, { base: true })
}
function pillarHall(k, p, lit, air) {
  for (const [x, z] of plan.columns) {
    k.box('timber', lacquer, x, 0, z, 2, 0.45, 2)
    k.lathe(
      'timber',
      0x3b2014,
      x,
      0.45,
      z,
      [
        [0.82, 0],
        [0.74, 11.8],
        [0.9, 12.3],
        [1.15, 12.5],
      ],
      28,
    )
    k.box('timber', wood, x, 12.9, z, 2.4, 0.5, 2.4)
    // Cold light washes the outer side of every column, warm the inner.
    const out = Math.sign(x)
    p.add(x + out * 0.79, 3.4, z, 0.5, 6, (out * PI) / 2, blue, 1.5)
    p.add(x - out * 0.79, 2.8, z, 0.14, 4.6, (-out * PI) / 2, orange, 1.7)
    air.push({ x: x + out * 1.3, y: 3.4, z, w: 3.4, h: 11, tone: blue, power: 0.42 })
    air.push({ x, y: 0.5, z, w: 6, h: 1.8, tone: blue, power: 0.3 })
  }
  // The great sanctuary doorway at the far end: blazing icy-cyan spirit portal contrasting warm amber lintels!
  p.add(0, 4.4, 49.0, 9.6, 8.8, 0, blue, 2.2)
  for (const x of [-5, -2.5, 0, 2.5, 5])
    air.push({ x, y: 4.4, z: 49.6, w: 9, h: 11, tone: blue, power: 0.28 })
  air.push({ x: 0, y: 1.6, z: 54, w: 22, h: 7, tone: blue, power: 0.36 })
  for (const x of [-18, -9, 9, 18]) k.box('timber', wood, x, 13.4, 72, 0.7, 0.8, 46)
  for (const z of [55, 63, 81, 89]) {
    k.box('timber', wood, 0, 14.2, z, 46, 0.8, 0.7)
    // A lit lintel across the aisle: one glowing doorway behind another.
    k.box('timber', red, 0, 8.6, z, 17.4, 0.7, 0.6, { base: true })
    p.add(0, 8.45, z + 0.32, 16.2, 0.22, 0, orange, 2.2)
    p.add(0, 8.45, z - 0.32, 16.2, 0.22, PI, orange, 2.2)
  }
  for (let x = -22; x <= 22; x += 2.75) k.box('timber', lacquer, x, 15, 72, 0.18, 0.26, 47)
  for (let z = 49; z <= 95; z += 2.75) k.box('timber', lacquer, 0, 15.2, z, 47, 0.26, 0.18)
  for (const s of [-1, 1])
    for (let z = 52; z <= 92; z += 4)
      if (!(s < 0 && abs(z - 72) < 6)) p.add(s * 25.5, 3, z, 0.6, 6.5, (-s * PI) / 2, blue, 1.3)
}
function doorways(k, p, air) {
  const stair = plan.ramps[0]
  for (const z of plan.doorways) {
    const t = max(0, (z - stair.z0) / (stair.z1 - stair.z0))
    const y = plan.lerp(stair.y0, stair.y1, t)
    for (const s of [-1, 1]) {
      k.box('timber', red, s * 3.6, y - 0.6, z, 0.55, 6.8, 0.55)
      p.add(s * 3.31, y + 2.8, z, 0.34, 5.2, (-s * PI) / 2, orange, 2.6)
      p.add(s * 3.6, y + 2.8, z + 0.29, 0.16, 5.2, 0, orange, 1.8)
      air.push({ x: s * 3.4, y: y + 2.8, z, w: 2.4, h: 7, tone: orange, power: 0.22 })
    }
    k.box('timber', red, 0, y + 6.2, z, 8.6, 0.55, 0.6, { base: true })
    k.box('timber', lacquer, 0, y + 7, z, 9.6, 0.26, 0.8, { base: true })
    p.add(0, y + 6.02, z + 0.31, 6.6, 0.3, 0, orange, 2.6)
  }
}
/** A floating lantern cube: the same face on all six sides. */
const flat = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), PI / 2)
function cube(p, x, y, z, s, power, tone = gold) {
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    p.add(x + (sin(a) * s) / 2, y, z + (cos(a) * s) / 2, s, s, a, tone, power)
  }
  for (const v of [-1, 1]) {
    p.add(x, y + (v * s) / 2, z, s, s, 0, tone, power)
    p.list.at(-1).q = v < 0 ? flat : flat.clone().invert()
  }
}
/** Lanterns in ranks: a ceiling of them, walls of them, on and on. */
function cubeHall(k, p, lit) {
  for (const c of plan.cubes) cube(lit, c.x, c.y, c.z, c.s, c.power, c.warm ? gold : orange)
}
function lotusPier(k) {
  for (let x = -99; x <= -61; x += 6.3)
    for (let z = -15; z <= 27; z += 7) {
      k.box('timber', lacquer, x, 3, z, 0.4, 4.8, 0.4)
      k.box('timber', wood, x, 6.9, z, 0.6, 0.22, 0.6)
    }
}
/** Elevated stilted pier bridge crossing the glowing turquoise lotus pond to Doma's staircase. */
function lotusWalkBridge(k) {
  for (let x = -142; x <= -102; x += 5.5) {
    for (const s of [-1, 1]) {
      k.box('timber', lacquer, x, 1.5, 6 + s * 4.9, 0.44, 6.4, 0.44)
      k.box('timber', red, x, 7.98, 6 + s * 5.18, 0.2, 1.08, 0.2)
      k.box('metal', brass, x, 9.06, 6 + s * 5.18, 0.28, 0.08, 0.28)
    }
  }
  for (const s of [-1, 1])
    k.box('timber', red, -122, 8.95, 6 + s * 5.18, 44.6, 0.1, 0.16, { base: true })
}
/**
 * Doma's Lotus Hall (Rengeden) — monumental 44×44 m walkable boss-fight interior!
 * Features colossal crimson pillars with tokyō brackets, koshi-ita wainscoting,
 * wrap-around mezzanine balconies, coffered ceiling with gilded chandeliers,
 * inlaid lotus battle circle, stepped gilded cult dais & radial kōhai halo.
 */
function domaHall(k, p, _lit, air) {
  const cx = -183.5,
    cz = 6,
    y = 15.6,
    hw = 22,
    hd = 22,
    ceil = y + 15.0
  const vermilion = 0xa92215
  const darkCedar = 0x24130f
  const iceCol = 0x5be2ff
  const brightGold = 0xdba94e

  // Perimeter dark-lacquered hardwood gallery deck border around the tatami arena
  for (const sz of [-1, 1])
    k.box('timber', lacquer, cx, y + 0.01, cz + sz * (hd - 1.5), hw * 2 - 0.5, 0.06, 2.8)
  k.box('timber', lacquer, cx - hw + 1.5, y + 0.01, cz, 2.8, 0.06, hd * 2 - 0.5)
  k.box('timber', lacquer, cx + hw - 1.5, y + 0.01, cz, 2.8, 0.06, hd * 2 - 0.5)

  // Flat inlaid dark-lacquered octagonal lotus battle ring with brushed-gold & cyan rims
  const rx = cx + 1.5
  k.shape(
    'timber',
    0x1d1212,
    new T.RingGeometry(2.6, 7.1, 8).rotateX(-PI / 2),
    rx,
    y + 0.014,
    cz,
  )
  k.shape(
    'metal',
    iceCol,
    new T.RingGeometry(7.05, 7.35, 48).rotateX(-PI / 2),
    rx,
    y + 0.024,
    cz,
  )
  k.shape(
    'metal',
    brightGold,
    new T.RingGeometry(6.65, 6.82, 48).rotateX(-PI / 2),
    rx,
    y + 0.025,
    cz,
  )
  k.shape(
    'metal',
    brightGold,
    new T.RingGeometry(2.45, 2.7, 32).rotateX(-PI / 2),
    rx,
    y + 0.026,
    cz,
  )
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2
    k.box('metal', brightGold, rx + cos(a) * 4.7, y + 0.02, cz + sin(a) * 4.7, 4.0, 0.015, 0.09, {
      yaw: -a,
    })
  }

  // Outer perimeter walls with refined cedar koshi-ita wainscoting & carved upper frieze
  screens(k, p, cx - hw, cz - hd, cx - hw, cz + hd, y + 2.0, 12.5, {
    bay: 2.2,
    power: 0.48,
    tone: blue,
  })
  k.box('timber', darkCedar, cx - hw + 0.14, y, cz, 0.28, 2.0, hd * 2)
  k.box('timber', vermilion, cx - hw + 0.18, y + 1.98, cz, 0.34, 0.22, hd * 2)
  k.box('timber', vermilion, cx - hw + 0.18, y + 13.6, cz, 0.4, 0.42, hd * 2)
  for (let pz = cz - 20; pz <= cz + 20; pz += 4.4)
    k.box('timber', darkCedar, cx - hw + 0.22, y, pz, 0.36, 14.5, 0.36)

  for (const sz of [-1, 1]) {
    screens(k, p, cx - hw, cz + sz * hd, cx + hw, cz + sz * hd, y + 2.0, 12.5, {
      bay: 2.2,
      power: 0.44,
      tone: warm,
    })
    k.box('timber', darkCedar, cx, y, cz + sz * (hd - 0.14), hw * 2, 2.0, 0.28)
    k.box('timber', vermilion, cx, y + 1.98, cz + sz * (hd - 0.18), hw * 2, 0.22, 0.34)
    k.box('timber', vermilion, cx, y + 13.6, cz + sz * (hd - 0.18), hw * 2, 0.42, 0.4)
    for (let px = cx - 20; px <= cx + 20; px += 4.4)
      k.box('timber', darkCedar, px, y, cz + sz * (hd - 0.22), 0.36, 14.5, 0.36)
    // Open east front portal wings: refined interior shoji facing west (exterior crimson built in temple()).
    k.box('timber', darkCedar, cx + hw - 0.14, y, cz + sz * 13.9, 0.28, 2.0, 16.2)
    k.box('timber', vermilion, cx + hw - 0.18, y + 1.98, cz + sz * 13.9, 0.34, 0.22, 16.2)
    k.box('timber', wood, cx + hw, y + 2.0, cz + sz * 13.9, 0.2, 12.5, 16.2)
    for (let i = 0; i < 7; i++) {
      const bz = cz + sz * (7.1 + i * 2.15)
      p.add(cx + hw - 0.16, y + 6.4, bz, 1.9, 8.2, -PI / 2, warm, 0.48)
      p.add(cx + hw - 0.16, y + 12.0, bz, 1.9, 2.4, -PI / 2, orange, 0.35)
      k.box('timber', darkCedar, cx + hw - 0.2, y + 2.0, bz + sz * 1.07, 0.28, 12.5, 0.24)
    }
  }
  // Open portal frame header & gilded transom board facing west inside
  k.box('timber', vermilion, cx + hw - 0.4, y + 10.6, cz, 1.6, 1.2, 13.4, { base: true })
  k.box('metal', brightGold, cx + hw - 0.4, y + 10.1, cz, 1.8, 0.24, 12.6)
  for (const sz of [-1, 1])
    k.box('timber', vermilion, cx + hw - 0.4, y, cz + sz * 6.4, 1.5, 13.2, 1.5)

  // Elevated wrap-around mezzanine balcony galleries (y + 7.2 m) with carved ranma trim
  const balY = y + 7.2
  for (const sz of [-1, 1]) {
    k.box('timber', lacquer, cx, balY, cz + sz * (hd - 2.2), hw * 2 - 0.8, 0.38, 4.2, { base: true })
    k.box('timber', vermilion, cx, balY + 1.15, cz + sz * (hd - 4.1), hw * 2 - 2.2, 0.16, 0.22)
    k.box('metal', brightGold, cx, balY + 1.0, cz + sz * (hd - 4.1), hw * 2 - 2.4, 0.05, 0.14)
    for (let u = -18; u <= 18; u += 3.0)
      k.box('timber', lacquer, cx + u, balY + 0.25, cz + sz * (hd - 4.1), 0.14, 0.9, 0.14)
  }
  k.box('timber', lacquer, cx - hw + 2.2, balY, cz, 4.2, 0.38, hd * 2 - 0.8, { base: true })
  k.box('timber', vermilion, cx - hw + 4.1, balY + 1.15, cz, 0.22, 0.16, hd * 2 - 8.4)
  for (let v = -18; v <= 18; v += 3.0)
    k.box('timber', lacquer, cx - hw + 4.1, balY + 0.25, cz + v, 0.14, 0.9, 0.14)

  // Colossal crimson-lacquer round columns with bronze base collars & tokyō capital brackets
  for (const [px, pz] of plan.domaColumns) {
    k.box('timber', darkCedar, px, y, pz, 2.25, 0.42, 2.25)
    k.lathe(
      'metal',
      brightGold,
      px,
      y + 0.42,
      pz,
      [
        [1.06, 0],
        [0.98, 0.26],
        [0.9, 0.48],
      ],
      28,
    )
    k.lathe(
      'timber',
      0x881b12,
      px,
      y + 0.9,
      pz,
      [
        [0.9, 0],
        [0.84, 6.2],
        [0.8, 12.2],
        [0.94, 12.7],
      ],
      32,
    )
    k.lathe(
      'metal',
      brightGold,
      px,
      y + 12.2,
      pz,
      [
        [0.85, 0],
        [0.96, 0.16],
        [0.85, 0.32],
      ],
      28,
    )
    // Traditional 4-way tokyō corbel bracket arms meeting the coffered beams
    k.box('timber', lacquer, px, y + 13.6, pz, 2.7, 0.38, 0.56)
    k.box('timber', lacquer, px, y + 13.6, pz, 0.56, 0.38, 2.7)
    k.box('timber', vermilion, px, y + 13.98, pz, 3.3, 0.32, 0.44)
    k.box('timber', vermilion, px, y + 13.98, pz, 0.44, 0.32, 3.3)
    air.push({ x: px, y: y + 1.5, z: pz, w: 6.5, h: 4.0, tone: iceCol, power: 0.16 })
  }

  // Deep coffered dark-cedar ceiling grid with gilded intersections
  for (let u = -20; u <= 20; u += 4) {
    k.box('timber', lacquer, cx + u, ceil - 0.82, cz, 0.44, 0.64, hd * 2)
    k.box('timber', 0x4f150f, cx, ceil - 0.42, cz + u, hw * 2, 0.5, 0.44)
  }
  k.box('timber', lacquer, cx, ceil + 0.1, cz, hw * 2 + 1, 0.3, hd * 2 + 1, { base: true })
  // Ornate gilded hanging temple lantern chandeliers framing the duel arena
  for (const [lx, lz, ly] of [
    [-174, -1, 25.4],
    [-174, 13, 25.4],
    [-186, -1, 25.4],
    [-186, 13, 25.4],
    [-180, 6, 26.2],
  ]) {
    k.lathe(
      'metal',
      brightGold,
      lx,
      ly + 1.0,
      lz,
      [
        [1.15, 0],
        [0.85, 0.25],
        [0.18, 0.5],
      ],
      8,
    )
    k.box('metal', brightGold, lx, ly + 1.5, lz, 0.06, ceil - ly - 1.5, 0.06)
    air.push({ x: lx, y: ly, z: lz, w: 7.5, h: 6.5, tone: orange, power: 0.36 })
  }
  air.push({ x: cx + 2, y: ceil - 3.6, z: cz, w: 28, h: 12, tone: orange, power: 0.2 })
  air.push({ x: cx - 12, y: y + 6.5, z: cz, w: 26, h: 18, tone: blue, power: 0.26 })

  // Raised sculpted 3-tier gilded Lotus Throne Dais at the West altar (fits `domaDais` box cleanly!)
  const ds = plan.domaDais
  k.box('timber', darkCedar, ds.x, ds.y, ds.z, ds.w, 0.72, ds.d, { base: true })
  k.box('metal', brightGold, ds.x + 0.05, ds.y + 0.7, ds.z, ds.w + 0.08, 0.08, ds.d + 0.08)
  k.box('timber', vermilion, ds.x - 0.35, ds.y + 0.78, ds.z, ds.w - 1.1, 0.88, ds.d - 2.0, {
    base: true,
  })
  k.box('metal', brightGold, ds.x - 0.3, ds.y + 1.64, ds.z, ds.w - 0.95, 0.09, ds.d - 1.85)
  k.box('timber', lacquer, ds.x - 0.55, ds.y + 1.72, ds.z, ds.w - 2.0, 0.44, ds.d - 3.6, {
    base: true,
  })
  k.box('metal', brightGold, ds.x - 0.55, ds.y + 2.15, ds.z, ds.w - 1.9, 0.08, ds.d - 3.45)

  // Centered ceremonial stepped approach stair at east front of dais
  for (let s = 0; s < 5; s++) {
    const t = s / 4
    k.box('timber', 0x6f1612, ds.x + 4.0 - t * 1.45, ds.y + s * 0.42, ds.z, 0.48, 0.42, 4.4)
    k.box('metal', brightGold, ds.x + 4.2 - t * 1.45, ds.y + (s + 1) * 0.42 - 0.03, ds.z, 0.06, 0.05, 4.42)
  }

  // Ornate royal crimson-velvet & gold-carved lotus throne chair (cradled by lotus petals in house())
  k.box('cloth', 0x7c1416, ds.x - 0.75, ds.y + 2.22, ds.z, 2.2, 0.62, 2.9)
  k.box('metal', brightGold, ds.x - 0.75, ds.y + 2.82, ds.z, 2.26, 0.08, 2.96)
  // Sculpted arched katōmado-style gold-trimmed backrest & lotus crest finial
  k.box('timber', vermilion, ds.x - 1.65, ds.y + 2.22, ds.z, 0.34, 2.45, 2.5)
  k.shape(
    'timber',
    0x7c1416,
    new T.CylinderGeometry(1.22, 1.22, 0.36, 20, 1, false, 0, PI).rotateZ(PI / 2),
    ds.x - 1.65,
    ds.y + 4.65,
    ds.z,
  )
  k.shape(
    'metal',
    brightGold,
    new T.TorusGeometry(1.24, 0.1, 8, 24, PI).rotateY(PI / 2),
    ds.x - 1.65,
    ds.y + 4.65,
    ds.z,
  )
  k.shape(
    'metal',
    brightGold,
    new T.ConeGeometry(0.28, 0.85, 6),
    ds.x - 1.65,
    ds.y + 6.2,
    ds.z,
  )
  for (const s of [-1, 1]) {
    k.box('timber', vermilion, ds.x - 0.65, ds.y + 2.22, ds.z + s * 1.42, 2.0, 1.15, 0.28)
    k.box('metal', brightGold, ds.x - 0.65, ds.y + 3.35, ds.z + s * 1.42, 2.1, 0.14, 0.34)
    k.box('metal', brightGold, ds.x + 0.32, ds.y + 2.22, ds.z + s * 1.42, 0.3, 1.2, 0.32)
  }

  // Ornate carved radial golden kōhai halo ring + 12 slender spokes framing the animated mandala!
  k.shape(
    'metal',
    brightGold,
    new T.TorusGeometry(4.75, 0.24, 10, 48),
    ds.x - 2.95,
    ds.y + 7.2,
    ds.z,
    [1, 1, 1],
    [0, PI / 2, 0],
  )
  k.shape(
    'metal',
    0xf5cf7a,
    new T.TorusGeometry(3.8, 0.1, 8, 48),
    ds.x - 2.9,
    ds.y + 7.2,
    ds.z,
    [1, 1, 1],
    [0, PI / 2, 0],
  )
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2
    k.box(
      'metal',
      brightGold,
      ds.x - 2.92,
      ds.y + 7.2 + sin(a) * 4.28,
      ds.z + cos(a) * 4.28,
      0.1,
      0.12,
      0.95,
      { rx: -a },
    )
  }
  air.push({ x: ds.x - 2.2, y: ds.y + 7.2, z: ds.z, w: 17, h: 15, tone: blue, power: 0.32 })

  // Twin tall draped crimson cult banners & bronze lotus incense braziers flanking the dais
  for (const s of [-1, 1]) {
    k.box('timber', lacquer, ds.x + 2.8, ds.y + 0.78, ds.z + s * 5.2, 0.65, 1.35, 0.65)
    k.lathe(
      'metal',
      brightGold,
      ds.x + 2.8,
      ds.y + 2.13,
      ds.z + s * 5.2,
      [
        [0.42, 0],
        [0.72, 0.45],
        [0.58, 0.68],
      ],
      16,
    )
    air.push({
      x: ds.x + 2.8,
      y: ds.y + 3.15,
      z: ds.z + s * 5.2,
      w: 3.8,
      h: 3.8,
      tone: orange,
      power: 0.55,
    })
    air.push({
      x: ds.x + 2.8,
      y: ds.y + 3.6,
      z: ds.z + s * 5.2,
      w: 2.8,
      h: 3.2,
      tone: iceCol,
      power: 0.24,
    })
    k.box('cloth', 0x8e1719, ds.x - 2.55, ds.y + 3.0, ds.z + s * 7.8, 0.14, 9.5, 1.9)
    k.box('metal', brightGold, ds.x - 2.48, ds.y + 12.4, ds.z + s * 7.8, 0.16, 0.24, 2.2)
    k.box('metal', brightGold, ds.x - 2.47, ds.y + 8.6, ds.z + s * 7.8, 0.1, 1.15, 1.15, {
      rx: PI / 4,
    })
  }
}
/** Doma's Lotus Temple exterior: symmetrical twin 4-tier pagoda towers & open portal framing the walkable battle hall. */
function temple(k, p, air) {
  const x = -183.5,
    z = 6
  const darkRoof = 0x101c2a
  const darkTrim = 0x201518
  const iceRidge = 0x62d2ff
  const vermilion = 0xb82416
  const brightGold = 0xffbe55

  const face = (u, v, y, w, d, h, tone = crimson, power = 1.65) => {
    for (const [a, b, c, e] of [
      [-1, -1, 1, -1],
      [1, -1, 1, 1],
      [1, 1, -1, 1],
      [-1, 1, -1, -1],
    ]) {
      const ax = u + (a * d) / 2,
        az = v + (b * w) / 2,
        bx = u + (c * d) / 2,
        bz = v + (e * w) / 2
      screens(k, p, ax, az, bx, bz, y, h, { bay: 1.85, power, tone })
      lattice(k, ax, az, bx, bz, y + h * 0.68, 0.1)
    }
    for (const i of [-1, -0.5, 0, 0.5, 1]) {
      k.box('timber', vermilion, u + d / 2 + 0.65, y, v + (i * w) / 2, 0.36, h, 0.36)
      k.box('timber', lacquer, u - d / 2 - 0.65, y, v + (i * w) / 2, 0.32, h, 0.32)
      p.add(u + d / 2 + 0.85, y + h - 0.72, v + (i * w) / 2, 0.52, 0.68, PI / 2, orange, 2.2)
    }
    k.box('timber', vermilion, u + d / 2 + 1.05, y - 0.12, v, 2.2, 0.26, w + 1.8, { base: true })
    k.box('timber', vermilion, u + d / 2 + 2.0, y + 0.92, v, 0.18, 0.18, w + 1.8)
    for (let i = -3; i <= 3; i++)
      k.box('timber', darkTrim, u + d / 2 + 2.0, y + 0.08, v + (i * w) / 6.6, 0.14, 0.88, 0.14)
  }

  // Deep elevated foundation pilings supporting the entire walkable palace above the turquoise pond
  for (let u = -22; u <= 22; u += 7.2)
    for (let v = -34; v <= 34; v += 8) k.box('timber', lacquer, x + u, 1.5, z + v, 0.72, 14.0, 0.72)

  // Exterior east palace facade flanking Doma's open grand portal (rich crimson colonnades, balconies & dark hisashi eaves!)
  for (const s of [-1, 1]) {
    const fz = z + s * 13.9
    // Deep crimson lattice facing east across the lotus pond (matching references 1–3!)
    for (let i = 0; i < 6; i++) {
      const bz = z + s * (7.2 + i * 2.65)
      p.add(-161.22, 18.6, bz, 2.2, 4.4, PI / 2, crimson, 1.45)
      p.add(-161.22, 25.0, bz, 2.2, 4.2, PI / 2, crimson, 1.15)
      k.box('timber', vermilion, -161.05, 15.6, bz + s * 1.32, 0.36, 14.6, 0.36)
      p.add(-160.8, 21.1, bz, 0.48, 0.62, PI / 2, orange, 2.1)
    }
    k.box('timber', lacquer, -160.2, 15.45, fz, 2.4, 0.32, 16.4, { base: true })
    k.box('timber', vermilion, -159.1, 16.5, fz, 0.2, 0.18, 16.4)
    for (let i = -3; i <= 3; i++)
      k.box('timber', darkTrim, -159.1, 15.7, fz + i * 2.3, 0.14, 0.82, 0.14)
    // Mid-level dark cyan-rimmed curved eave belt across both wings (strictly clear of x=-161.5 & portal posts z±6.4!)
    k.shape(
      'slate',
      darkRoof,
      eaves(4.4, 13.8, 1.25, 0.85, 3, 8),
      -159.0,
      21.9,
      z + s * 14.8,
    )
    k.box('timber', vermilion, -160.2, 22.8, fz, 2.0, 0.24, 16.0, { base: true })
    k.box('timber', vermilion, -159.3, 23.75, fz, 0.18, 0.16, 16.0)
    // Continuous connecting covered wing bridge joining domaHall (z±22) cleanly to each twin tower (z±28.25)
    k.box('timber', lacquer, x + 4, 8.9, z + s * 25.4, 14.0, 6.4, 6.8)
    for (const fy of [10.4, 13.6])
      p.add(x + 11.1, fy, z + s * 25.4, 5.4, 2.4, PI / 2, crimson, 1.4)
  }

  // Waterfront cross-walkway pier flanking north & south of the new walkable bridge (`lotusWalk`)
  for (const s of [-1, 1]) {
    k.box('timber', lacquer, -142.5, 7.6, z + s * 39, 4.2, 0.38, 66, { base: true })
    for (let v = 10; v <= 70; v += 6) {
      k.box('timber', lacquer, -141.0, 1.5, z + s * v, 0.44, 6.2, 0.44)
      k.box('timber', lacquer, -144.0, 1.5, z + s * v, 0.44, 6.2, 0.44)
      if (v % 12 === 10) postLantern(k, p, -140.8, 7.8, z + s * v, 1.45)
    }
  }

  // Blazing crimson-gold portal arch & sacred white shimenawa rope spanning the walkable staircase (5 m clear of doorway!).
  for (const s of [-1, 1]) {
    k.box('timber', vermilion, -151.5, 8.9, z + s * 6.4, 1.25, 17.3, 1.25)
    k.box('metal', brightGold, -151.5, 25.6, z + s * 6.4, 1.5, 0.55, 1.5)
  }
  k.box('timber', lacquer, -151.5, 24.4, z, 1.0, 1.4, 13.0, { base: true })
  for (let i = -4; i <= 4; i++) {
    const t = i / 4
    const sz = z + t * 5.8
    const dip = 0.85 * (1 - t * t)
    k.box('metal', 0xebe4d2, -151.0, 23.4 - dip, sz, 0.52, 0.52, 1.38)
    if (i % 2 === 0 && abs(i) < 4)
      k.box('metal', 0xf6f2e8, -150.8, 22.1 - dip, sz, 0.12, 1.32, 0.42)
  }
  roof(k, -151.5, 26.2, z, 9.8, 19.6, 3.4, 2.0, darkRoof, darkTrim, iceRidge)

  // Luminous atmospheric uplight pools framing the twin pagoda silhouette
  air.push({ x: -151.5, y: 15.0, z, w: 22, h: 16, tone: orange, power: 0.42 })
  air.push({ x: -155, y: 21, z, w: 26, h: 20, tone: crimson, power: 0.22 })
  for (const s of [-1, 1]) {
    air.push({ x: -168, y: 18, z: z + s * 34, w: 28, h: 26, tone: crimson, power: 0.18 })
    air.push({ x: -172, y: 34, z: z + s * 34, w: 22, h: 16, tone: blue, power: 0.16 })
  }

  // Sweeping monumental dark-eave roof crowning the walkable 44×44 m interior battle hall!
  roof(k, x, 30.8, z, 54, 50, 6.2, 3.2, darkRoof, darkTrim, iceRidge)
  face(x - 1, z, 36.2, 18, 14, 5.0, crimson, 1.6)
  roof(k, x - 1, 41.4, z, 26, 22, 4.8, 2.6, darkRoof, darkTrim, iceRidge)

  // ICONIC SYMMETRICAL TWIN 4-TIER PAGODA TOWERS placed at z±36.5 (zero eaves clip into domaHall walls at ±22!).
  for (const s of [-1, 1]) {
    const v = z + s * 36.5
    let y = 8.9
    for (const [w, h, tone, pw] of [
      [16.5, 6.2, crimson, 1.8],
      [14.2, 5.4, crimson, 1.65],
      [12.2, 4.8, orange, 1.4],
      [10.2, 4.4, orange, 1.3],
    ]) {
      face(x + 4, v, y, w, w, h, tone, pw)
      roof(k, x + 4, y + h + 0.35, v, w + 8.0, w + 8.0, 2.9, 2.5, darkRoof, darkTrim, iceRidge)
      y += h + 3.0
    }
    roof(k, x + 4, y - 0.3, v, 14.5, 14.5, 6.4, 2.9, darkRoof, darkTrim, iceRidge)
    k.lathe(
      'metal',
      brightGold,
      x + 4,
      y + 5.8,
      v,
      [
        [0.52, 0],
        [0.2, 2.0],
        [0.48, 2.6],
        [0.18, 4.2],
        [0.03, 6.8],
      ],
      12,
    )
    // Outer splayed lower wing gallery beyond each tower
    const wz = z + s * 52.5
    face(x + 6, wz, 8.9, 14, 12, 5.2, crimson, 1.7)
    roof(k, x + 6, 14.3, wz, 20, 18, 3.6, 2.4, darkRoof, darkTrim, iceRidge)
  }

  // Distant atmospheric lakeside pavilion shrines framing far left & right horizon
  for (const [u, v] of [
    [-16, -78],
    [14, -84],
    [16, 82],
    [-14, 78],
  ]) {
    k.box('timber', lacquer, x + u, 7.6, z + v, 7.5, 0.45, 7.5, { base: true })
    for (const a of [-3.0, 3.0])
      for (const b of [-3.0, 3.0])
        k.box('timber', vermilion, x + u + a, 1.5, z + v + b, 0.34, 10.6, 0.34)
    roof(k, x + u, 12.1, z + v, 9.6, 9.6, 3.1, 1.6, darkRoof, darkTrim, iceRidge)
    andon(k, p, x + u, 8.2, z + v, 1.5, 2.4, orange)
  }
}
function crimsonHall(k, p, _lit, air) {
  for (const [x, z] of plan.redPosts) {
    k.box('timber', lacquer, x, 8, z, 1.4, 0.4, 1.4)
    k.lathe(
      'timber',
      0x7c2416,
      x,
      8.4,
      z,
      [
        [0.55, 0],
        [0.5, 8.2],
        [0.75, 8.6],
      ],
      20,
    )
  }
  for (let u = -24; u <= 24; u += 4) {
    k.box('timber', red, 80 + u, 17, 6, 0.4, 0.55, 49)
    k.box('timber', 0x6a1c10, 80, 17.5, 6 + u, 49, 0.55, 0.4)
  }
  k.box('timber', lacquer, 80, 18.6, 6, 50, 0.2, 50, { base: true })
  // Square recessed ceiling lamps set in crimson coffers, lighting the oiled floorboards below.
  for (const u of [-12, 0, 12])
    for (const v of [-12, 0, 12]) {
      for (const [a, b, w, d] of [
        [0, -1.8, 4, 0.4],
        [0, 1.8, 4, 0.4],
        [-1.8, 0, 0.4, 3.2],
        [1.8, 0, 0.4, 3.2],
      ]) {
        p.add(80 + u + a, 16.95, 6 + v + b, w, d, 0, orange, 3.1)
        p.list.at(-1).q = flat.clone().invert()
      }
      p.add(80 + u, 17.08, 6 + v, 2.8, 2.8, 0, warm, 2.4)
      p.list.at(-1).q = flat.clone().invert()
      air.push({ x: 80 + u, y: 16.4, z: 6 + v, w: 3.8, h: 2.0, tone: orange, power: 0.14 })
    }
  // Ornate hanging lanterns framing the Crimson Hall perimeter above head height
  for (const [u, v] of [
    [-16, -10],
    [-16, 10],
    [16, -10],
    [16, 10],
    [0, -16],
    [0, 16],
  ])
    hanging(k, p, 80 + u, 13.8, 6 + v, 3.2, 0.95)
  // The red-lit walls stand a little way off, across the dark.
  const at = 29.5
  for (const [ax, az, bx, bz] of [
    [at, -at, at, at],
    [-at + 10, -at, -6, -at],
    [6, -at, at, -at],
    [-at + 10, at, at, at],
  ])
    for (const y of [5, 10.4])
      screens(k, p, 80 + ax, 6 + az, 80 + bx, 6 + bz, y, 4.4, { power: 0.55, tone: crimson })
}
function bridgeSides(k, list) {
  for (const [ax, az, bx, bz, y] of list) lattice(k, ax, az, bx, bz, y)
}
function stackedCourt(k, p) {
  const { x, z } = plan.tower
  // The lantern tower in the middle.
  let y = 18
  for (const [r, h] of [
    [2.1, 2.4],
    [1.6, 1.9],
    [1.1, 1.5],
  ]) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI + PI / 8
      p.add(
        x + r * 0.94 * sin(a),
        y + h / 2 + 0.2,
        z + r * 0.94 * cos(a),
        r * 0.72,
        h - 0.3,
        a,
        gold,
        1.1,
      )
      k.box('timber', lacquer, x + r * sin(a + PI / 8), y, z + r * cos(a + PI / 8), 0.18, h, 0.18)
    }
    k.lathe(
      'slate',
      0x1c2032,
      x,
      y + h,
      z,
      [
        [r + 0.9, 0],
        [r + 0.3, 0.3],
        [0.1, 0.7],
      ],
      8,
    )
    y += h + 0.6
  }
  // Balconies stacked all around, open toward the bridge.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * PI
    if (abs(a - PI / 2) < 0.7) continue
    const r = 32,
      u = x + r * sin(a),
      v = z + r * cos(a),
      tx = cos(a) * 7,
      tz = -sin(a) * 7
    for (let f = -3; f <= 3; f++) {
      const h = 18 + f * 4.6 - 0.6
      screens(k, p, u - tx, v - tz, u + tx, v + tz, h + 0.4, 3.8, { dark: 4, power: 0.6 })
      const iu = x + (r - 1.6) * sin(a),
        iv = z + (r - 1.6) * cos(a)
      k.box('timber', wood, iu, h, iv, 14.4, 0.3, 2, { yaw: a, base: true })
      lattice(
        k,
        iu - tx - sin(a),
        iv - tz - cos(a),
        iu + tx - sin(a),
        iv + tz - cos(a),
        h + 0.3,
        1.1,
      )
      for (const e of [-0.6, 0.6])
        andon(k, p, iu + tx * e - sin(a) * 0.5, h + 0.45, iv + tz * e - cos(a) * 0.5, 1, 2)
    }
    roof(k, u, 18 + 4 * 4.6 - 1, v, 8, 8, 3, 1.6)
  }
}
function openDeck(k, p, lit, air) {
  for (const [x, z] of plan.pillars) {
    k.box('timber', lacquer, x, 18, z, 1.2, 0.3, 1.2)
    k.box('timber', wood, x, 18.3, z, 0.66, 8.7, 0.66)
    k.box('timber', wood, x, 26.6, z, 1.3, 0.4, 1.3)
  }
  for (const s of [-1, 1]) {
    k.box('timber', wood, 74 + s * 21, 27, -78, 0.6, 0.7, 45)
    k.box('timber', wood, 74, 27, -78 + s * 21, 45, 0.7, 0.6)
  }
  for (let v = -20; v <= 20; v += 3.4) k.box('timber', lacquer, 74, 27.8, -78 + v, 46, 0.35, 0.3)
  k.box('timber', lacquer, 74, 28.4, -78, 47, 0.18, 47, { base: true })
  for (let v = -18; v <= 18; v += 6)
    for (const s of [-1, 1]) {
      hanging(k, p, 74 + v, 22.3, -78 + s * 22.6, 5, 1.1)
      hanging(k, p, 74 + s * 22.6, 22.3, -78 + v, 5, 1.1)
      air.push({ x: 74 + v, y: 22.6, z: -78 + s * 22.6, w: 3.4, tone: orange, power: 0.34 })
      air.push({ x: 74 + s * 22.6, y: 22.6, z: -78 + v, w: 3.4, tone: orange, power: 0.34 })
    }
  air.push({ x: 74, y: 24.5, z: -78, w: 24, h: 10, tone: warm, power: 0.24 })
  // A second open floor overhead and one below.
  for (const y of [31.5, 9]) {
    k.box('timber', wood, 74, y, -78, 40, 0.5, 40, { base: true })
    for (let v = -18; v <= 18; v += 6)
      for (const s of [-1, 1]) {
        k.box('timber', wood, 74 + v, y, -78 + s * 19.6, 0.4, 5, 0.4)
        k.box('timber', wood, 74 + s * 19.6, y, -78 + v, 0.4, 5, 0.4)
        andon(k, p, 74 + v + 3, y + 0.5, -78 + s * 19, 1.1, 2)
        andon(k, p, 74 + s * 19, y + 0.5, -78 + v + 3, 1.1, 2)
      }
  }
}
/** The biwa: a pear of a body with a flat face, its pegbox bent sharply back. */
function biwa(k) {
  const pear = () => {
    const o = new T.Shape()
    o.moveTo(0, 0)
    o.bezierCurveTo(0.36, 0, 0.54, 0.19, 0.51, 0.42)
    o.bezierCurveTo(0.48, 0.7, 0.16, 0.88, 0.09, 1.26)
    o.lineTo(-0.09, 1.26)
    o.bezierCurveTo(-0.16, 0.88, -0.48, 0.7, -0.51, 0.42)
    o.bezierCurveTo(-0.54, 0.19, -0.36, 0, 0, 0)
    return o
  }
  const solid = (depth, bevel) =>
    new T.ExtrudeGeometry(pear(), {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
      curveSegments: 28,
    })
  const dark = 0x2a140a,
    gilt = 0xd9b36a
  k.shape('timber', 0x4a2210, solid(0.18, 0.035), 0, 0.04, 0)
  k.shape('timber', 0xc4853f, solid(0.02, 0), 0, 0.085, 0.215, [0.91, 0.93, 1])
  // The leather guard the plectrum strikes, two crescent holes and the bridge.
  k.box('cloth', 0x5c1c14, 0, 0.46, 0.245, 0.84, 0.17, 0.012)
  for (const s of [-1, 1]) {
    const moon = new T.RingGeometry(0.05, 0.082, 20, 1, s > 0 ? -1.9 : 1.25, 3.8)
    k.shape('timber', dark, moon, s * 0.2, 0.82, 0.242)
  }
  k.box('timber', dark, 0, 0.24, 0.26, 0.34, 0.05, 0.055)
  // Neck, frets, then the pegbox leaning away with two pegs to a side.
  k.box('timber', dark, 0, 1.26, 0.13, 0.14, 0.52, 0.11)
  for (let i = 0; i < 4; i++) k.box('metal', gilt, 0, 1.31 + i * 0.115, 0.195, 0.165, 0.032, 0.035)
  k.at(
    0,
    1.77,
    0.13,
    0,
    () => {
      k.box('timber', dark, 0, 0, 0, 0.11, 0.42, 0.09)
      for (const [i, y] of [0.1, 0.18, 0.27, 0.35].entries()) {
        const peg = new T.CylinderGeometry(0.02, 0.028, 0.3, 8)
        k.shape('timber', 0x6b3a18, peg, i % 2 ? 0.14 : -0.14, y, 0, [1, 1, 1], [0, 0, PI / 2])
      }
    },
    -1.45,
  )
  for (let i = 0; i < 4; i++) {
    const string = new T.CylinderGeometry(0.0045, 0.0045, 1.53, 5)
    k.shape('metal', 0xf2e8cc, string, (i - 1.5) * 0.028, 1.02, 0.272)
  }
}

function biwaChamber(k, p) {
  const a = plan.chamber
  const front = a.z + a.d / 2,
    back = a.z - a.d / 2
  screens(k, p, a.x - a.w / 2, back, a.x + a.w / 2, back, a.y, a.h)
  for (const s of [-1, 1]) {
    screens(k, p, a.x + (s * a.w) / 2, back, a.x + (s * a.w) / 2, front, a.y, a.h)
    screens(k, p, a.x + (s * a.door) / 2, front, a.x + (s * a.w) / 2, front, a.y, a.h)
    for (const e of [back, front])
      k.box('timber', red, a.x + (s * a.w) / 2, a.y, e, 0.55, a.h + 0.2, 0.55)
    k.box('timber', red, a.x + (s * a.door) / 2, a.y, front, 0.32, a.h, 0.45)
  }
  k.box('timber', lacquer, a.x, a.y + a.h, front, a.w + 1.6, 0.55, 0.7, { base: true })
  // Two tiers of sweeping roof.
  roof(k, a.x, a.y + a.h + 0.55, a.z, a.w + 6, a.d + 6, 2.6, 2.1)
  screens(k, p, a.x - 5, front - 3, a.x + 5, front - 3, a.y + a.h + 2.4, 2, { bay: 1.4 })
  roof(k, a.x, a.y + a.h + 4.4, a.z, 15, 12, 3.6, 1.8)
  // The curved gable over the doorway.
  const wave = new T.Shape()
  wave.moveTo(-6, 0)
  wave.bezierCurveTo(-3.6, 0.1, -3, 2.5, 0, 2.6)
  wave.bezierCurveTo(3, 2.5, 3.6, 0.1, 6, 0)
  wave.lineTo(6, 0.45)
  wave.bezierCurveTo(3.8, 0.5, 3.2, 3.1, 0, 3.2)
  wave.bezierCurveTo(-3.2, 3.1, -3.8, 0.5, -6, 0.45)
  const gable = new T.ExtrudeGeometry(wave, { depth: 3.4, bevelEnabled: false, curveSegments: 24 })
  k.shape('slate', 0x232842, gable, a.x, a.y + a.h + 0.2, front + 0.4)
  // The dais, crimson runner, and the biwa that moves the castle.
  k.box('cloth', 0x6f1916, a.x, a.y + 0.015, a.z + 2.1, 3.2, 0.04, 9.2)
  k.box('timber', lacquer, a.x, a.y, a.z - 3.6, 5.2, 0.5, 2.2, { base: true })
  k.box('cloth', 0x7c1f1a, a.x, a.y + 0.5, a.z - 3.6, 4.6, 0.14, 1.9)
  k.at(a.x, a.y + 0.64, a.z - 3.7, 0, () => biwa(k), -0.16)
  // Coffered ceiling beams & flanking dais lanterns inside the Biwa Chamber
  for (let u = -7.5; u <= 7.5; u += 3.0) {
    k.box('timber', lacquer, a.x + u, a.y + a.h - 0.35, a.z, 0.24, 0.36, a.d)
    k.box('timber', wood, a.x, a.y + a.h - 0.28, a.z + u * 0.85, a.w, 0.28, 0.24)
  }
  for (const s of [-1, 1]) {
    andon(k, p, a.x + s * 3.6, a.y + 0.12, a.z - 3.6, 1.1, 2.2, orange)
  }
  screens(k, p, a.x - 3, a.z - 5.6, a.x + 3, a.z - 5.6, a.y, 3.4, { power: 1.1, bay: 1.5 })
}

/** One bay of the Endless Corridor: screens, posts, beams and floor lamps. */
function bay() {
  const k = new Kit(),
    p = sheets()
  const { bay: long } = plan.gallery
  for (const s of [-1, 1]) {
    const x = s * 4.05
    for (let i = 0; i < 4; i++) {
      const z = i * 3
      k.box('timber', wood, x - s * 0.06, 0, z, 0.3, 6.4, 0.3)
      for (const [y, h] of [
        [1.55, 2.5],
        [4.75, 2.1],
      ]) {
        p.add(x, y, z + 1.5, 2.6, h, (-s * PI) / 2, warm, y < 3 ? 0.3 : 0.17)
        k.box('timber', lacquer, x + s * 0.06, y - h / 2, z + 1.5, 0.08, h, 2.62)
      }
      k.box('metal', brass, x - s * 0.22, 3.05, z, 0.06, 0.16, 0.16)
    }
    for (const [y, t] of [
      [0, 0.3],
      [2.9, 0.34],
      [5.9, 0.4],
    ])
      k.box('timber', lacquer, x - s * 0.04, y, long / 2, 0.26, t, long)
    for (const z of [1.2, 7.2]) andon(k, p, s * 3.25, 0.12, z, 0.9, 2)
  }
  // A plank ceiling with beams, and one lamp after another down its middle.
  k.box('timber', 0x2c180e, 0, 6.4, long / 2, 8.4, 0.18, long, { base: true })
  for (let z = 0; z < long; z += 1.5)
    k.box('timber', lacquer, 0, 6.2, z, 8.2, 0.2, 0.22, { base: true })
  for (let x = -3; x <= 3; x += 1.5) k.box('timber', wood, x, 6.3, long / 2, 0.14, 0.12, long)
  andon(k, p, 0, 5.3, 4.5, 0.8, 2.2)
  k.box('timber', lacquer, 0, 5.8, 4.5, 0.04, 0.6, 0.04)
  return { body: k.build(), panes: p.list }
}

// ---- The endless city ----
/**
 * One building of the far city, its paper listed apart. `lite` leaves out what
 * is too thin to see from far off.
 */
function building(kind, lite = false) {
  const k = new Kit(),
    p = sheets()
  const [w, d, floors, rise] = [
    [18, 14, 3, 4.6],
    [10, 10, 7, 4.2],
    [34, 7, 2, 4.4],
    [26, 20, 2, 5.4],
    [22, 16, 4, 4],
  ][kind]
  for (let f = 0; f < floors; f++) {
    const y = f * rise
    k.box('timber', 0x3a2013, 0, y, 0, w + 2.6, 0.45, d + 2.6, { base: true })
    const open = kind === 4
    const inset = open ? 1.6 : 0
    const c = [
      [-w / 2 + inset, -d / 2 + inset],
      [w / 2 - inset, -d / 2 + inset],
      [w / 2 - inset, d / 2 - inset],
      [-w / 2 + inset, d / 2 - inset],
    ]
    for (let i = 0; i < 4; i++) {
      const [u, v] = c[i],
        [s, t] = c[(i + 1) % 4]
      const len = hypot(s - u, t - v),
        yaw = Math.atan2(-(t - v), s - u),
        n = max(2, round(len / 2.6))
      for (let j = 0; j <= n; j += lite ? max(1, n) : 1)
        k.box(
          'timber',
          wood,
          u + ((s - u) * j) / n,
          y + 0.45,
          v + ((t - v) * j) / n,
          0.26,
          rise - 0.45,
          0.26,
        )
      for (let j = 0; j < n; j++) {
        const a = (j + 0.5) / n
        const lit = (j * 5 + i * 3 + f * 7 + kind) % 6
        p.add(
          u + (s - u) * a,
          y + 0.45 + (rise - 0.9) / 2,
          v + (t - v) * a,
          len / n - 0.3,
          rise - 0.9,
          yaw,
          warm,
          [0.12, 0.6, 0.85, 0.3, 0.55, 0.08][lit],
        )
      }
      // The balcony rail runs in front of the screens.
      const ox = sin(yaw) * (1.1 + inset),
        oz = cos(yaw) * (1.1 + inset)
      k.box('timber', red, (u + s) / 2 + ox, y + 1.35, (v + t) / 2 + oz, len + 1.6, 0.14, 0.14, {
        yaw,
      })
      for (let j = 0; j <= (lite ? -1 : n * 2); j++)
        k.box(
          'timber',
          lacquer,
          u + ((s - u) * j) / (n * 2) + ox,
          y + 0.45,
          v + ((t - v) * j) / (n * 2) + oz,
          0.08,
          0.95,
          0.08,
        )
    }
    for (const [u, v] of c)
      p.add(u * 1.12, y + rise * 0.7, v * 1.12, 0.6, 0.8, Math.atan2(u, v), orange, 2.6)
    if (f)
      k.shape(
        'slate',
        0x171a29,
        eaves(w + 4.4, d + 4.4, 0.9, 0.8, lite ? 1 : 2, lite ? 4 : 6),
        0,
        y - 0.25,
        0,
      )
  }
  const top = floors * rise
  k.box('timber', 0x3a2013, 0, top, 0, w + 2, 0.4, d + 2, { base: true })
  k.shape(
    'slate',
    0x1c2032,
    eaves(w + 5, d + 5, kind === 3 ? 6.5 : 3.4, kind === 3 ? 3 : 1.5, lite ? 2 : 4, lite ? 6 : 10),
    0,
    top + 0.4,
    0,
  )
  k.box('metal', brass, 0, top + (kind === 3 ? 6.4 : 3.3), 0, max(1, w - d), 0.3, 0.34)
  return { body: k.build(), panes: p.list, size: [w, floors * rise, d] }
}
/** A long flight of stairs with rails, climbing from nowhere to nowhere. */
function flight() {
  const k = new Kit()
  const long = 30
  for (let i = 0; i < 48; i++) {
    const x = (i / 48 - 0.5) * long
    k.box('timber', 0x5a331b, x, x * 0.6, 0, 0.66, 0.14, 3.2, { base: true })
  }
  const len = hypot(long, long * 0.6),
    tilt = Math.atan2(0.6, 1)
  for (const z of [-1.7, 1.7])
    for (const h of [-0.2, 1.3])
      k.box('timber', h > 0 ? red : wood, 0, h - 0.1, z, len, h > 0 ? 0.14 : 0.5, 0.2, { rz: tilt })
  for (let i = 0; i <= 14; i++) {
    const x = (i / 14 - 0.5) * long
    for (const z of [-1.7, 1.7]) k.box('timber', wood, x, x * 0.6, z, 0.18, 1.3, 0.18)
  }
  return k.build()
}
/** One lotus petal: pointed, cupped and curling up toward its tip. */
function petalShape() {
  const g = new T.PlaneGeometry(1, 1, 6, 10)
  const { position, uv } = g.attributes
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i) * 2 - 1,
      v = uv.getY(i)
    const wide = 0.21 * sin(PI * min(1, v * 0.92 + 0.03)) ** 0.8
    position.setXYZ(i, u * wide, 0.3 * v * v + 0.09 * u * u * sin(PI * v), v * 0.75)
  }
  g.computeVertexNormals()
  return g
}
/** A lacquer board with gold characters, naming a room. */
function sign(scene, text, x, y, z, yaw = 0) {
  const c = document.createElement('canvas')
  c.width = 128 + text.length * 112
  c.height = 176
  const g = c.getContext('2d')
  g.fillStyle = '#160b08'
  g.fillRect(0, 0, c.width, c.height)
  g.strokeStyle = '#c99a55'
  g.lineWidth = 10
  g.strokeRect(9, 9, c.width - 18, c.height - 18)
  g.lineWidth = 3
  g.strokeRect(24, 24, c.width - 48, c.height - 48)
  g.fillStyle = '#f4cf85'
  g.font = "600 100px 'Hiragino Mincho ProN', 'Yu Mincho', serif"
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, c.width / 2, c.height / 2 + 4)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const face = new T.PlaneGeometry(c.width / 150, c.height / 150),
    paint = new T.MeshBasicNodeMaterial({ map })
  // One face each way, so a name never reads backwards from behind.
  for (const turn of [0, PI]) {
    const board = new T.Mesh(face, paint)
    board.position.set(x, y, z)
    board.rotation.y = yaw + turn
    board.name = 'Infinity Castle / sign ' + text
    scene.add(board)
  }
}

export function house(scene, stone, leaves, clock) {
  // Wood and paper near a lantern glow with its light.
  const mirrored = Array.from({ length: 10 }, () => new T.Vector4(0, -999, 0, 0))
  stone.emissiveNode = (stone.emissiveNode ?? N.vec3(0)).add(
    N.diffuseColor.rgb.mul(nodes.glow(mirrored.slice(0, 6))),
  )
  const polished = nodes.polish(mirrored)
  const mats = nodes.tatami(mirrored.slice(0, 6), [
    [0, 9, 10, 2.2],
    [0, -134, 8, 1.3],
    [0, 119, 8, 0.12],
    [-182, 6, 15, 0.35],
  ])
  const washi = nodes.paper()
  const still = (name, draw, material = stone) => {
    const k = new Kit()
    draw(k)
    const mesh = new T.Mesh(k.build(), material)
    mesh.name = 'Infinity Castle / ' + name
    mesh.castShadow = material === stone
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  const p = sheets()
  // Faces of the floating lanterns, and the glows that hang in the air.
  const lit = sheets(),
    air = []

  // ---- Decks, floors and rails ----
  const bridges = ['causeway', 'west', 'east', 'reeds', 'landing', 'lotusWalk']
  const rooms = {
    gate: threshold,
    court: pillarHall,
    loom: cubeHall,
    dye: lotusPier,
    lotusWalk: lotusWalkBridge,
    doma: domaHall,
    garden: crimsonHall,
    library: stackedCourt,
    pattern: openDeck,
    attic: biwaChamber,
  }
  const matted = ['gate', 'loom', 'attic', 'doma']
  const under = { gate: 2, court: 2, loom: 2, garden: 2, attic: 3, landing: 1 }
  for (const d of plan.decks) {
    still(d.id, (k) => {
      frame(k, d)
      if (d.id === 'gallery') return
      if (!bridges.includes(d.id))
        railing(
          k,
          plan.rails.filter(
            (r) =>
              r.y === d.y &&
              !(d.id === 'gate' && !(abs(r.az - 112) < 0.5 && abs(r.ax) < 6.4)) &&
              plan.deckAt(
                ((r.ax + r.bx) / 2) * 0.999 + d.x * 0.001,
                ((r.az + r.bz) / 2) * 0.999 + d.z * 0.001,
              ) === d,
          ),
        )
      if (under[d.id]) below(k, p, d, under[d.id])
      rooms[d.id]?.(k, p, lit, air)
      if (d.id === 'court') doorways(k, p, air)
    })
    if (matted.includes(d.id)) {
      const mat = new T.Mesh(new T.PlaneGeometry(d.w - 0.5, d.d - 0.5).rotateX(-PI / 2), mats)
      mat.position.set(d.x, d.y + 0.004, d.z)
      mat.receiveShadow = true
      mat.name = 'Infinity Castle / ' + d.id + ' mats'
      scene.add(mat)
      still(d.id + ' floor', (k) => boards(k, { ...d, y: d.y - 0.006 }), polished)
    } else {
      // A bridge runs a little under the deck it enters, so two floors never
      // share a plane and flicker.
      const low = bridges.indexOf(d.id)
      const y = low < 0 ? d.y : d.y - 0.02 - 0.004 * low
      still(d.id + ' floor', (k) => boards(k, { ...d, y }), polished)
    }
  }
  still('corridor beyond', (k) => boards(k, { x: 0, z: -514, w: 7.6, d: 236, y: 30 }), polished)
  for (const r of plan.ramps) still(r.id, (k) => ramp(k, r, p, air))
  still('lattices', (k) => {
    const list = plan.lattices
    bridgeSides(k, list)
    // Bridges stand on long posts that vanish below.
    for (const [ax, az, bx, bz, y] of list)
      for (let i = 0; i <= 3; i++) {
        const x = ax + ((bx - ax) * i) / 3,
          z = az + ((bz - az) * i) / 3
        k.box('timber', lacquer, x, y - 40, z, 0.45, 39, 0.45)
      }
  })
  still('lanterns', (k) => {
    for (const { kind, x, y, z } of plan.lanterns)
      if (kind === 'post') postLantern(k, p, x, y, z, 1.6)
      else if (kind === 'floor') andon(k, p, x, y + 0.12, z, 1.15, 2)
      else hanging(k, p, x, y, z, 2.4, 1.1)
  }).castShadow = false
  // Add dramatic overhead cross-beams along Lattice Bridge matching reference Image 1 Panel 3
  still('bridge arches', (k) => {
    for (const bx of [-42, -24, 24, 42]) {
      k.box('timber', lacquer, bx, 21.6, -78, 0.35, 0.45, 9.4, { base: true })
      hanging(k, p, bx, 20.6, -78, 1.0, 0.9)
    }
  }).castShadow = false
  still('temple', (k) => temple(k, p, air), nodes.lacquered()).castShadow = false

  // ---- Doma's Sanctum: animated mandala halo, crystalline frost-lotus shards & cupped throne petals ----
  const ds = plan.domaDais
  const haloDisc = new T.Mesh(new T.CircleGeometry(4.65, 48).rotateY(PI / 2), nodes.mandala(clock))
  haloDisc.position.set(ds.x - 3.05, ds.y + 7.2, ds.z)
  haloDisc.name = 'Infinity Castle / doma mandala'
  scene.add(haloDisc)

  const iceMat = nodes.crystal()
  const shards = new Kit()
  for (const [px, pz] of plan.domaColumns) {
    for (let c = 0; c < 6; c++) {
      const ca = (c / 6) * PI * 2 + 0.3
      const h = 1.1 + (c % 3) * 0.55
      shards.shape(
        'metal',
        0xffffff,
        new T.CylinderGeometry(0.06, 0.28, h, 6),
        px + cos(ca) * 1.14,
        15.6 + h * 0.42,
        pz + sin(ca) * 1.14,
        [1, 1, 1],
        [sin(ca) * 0.42, ca, -cos(ca) * 0.42],
      )
    }
  }
  for (const s of [-1, 1]) {
    for (let c = 0; c < 5; c++) {
      const ca = (c / 5) * PI * 2 + 0.15
      const h = 0.85 + (c % 2) * 0.6
      shards.shape(
        'metal',
        0xffffff,
        new T.CylinderGeometry(0.05, 0.24, h, 6),
        ds.x + 2.4 + cos(ca) * 0.85,
        ds.y + h * 0.45,
        ds.z + s * 6.8 + sin(ca) * 0.85,
        [1, 1, 1],
        [sin(ca) * 0.38, ca, -cos(ca) * 0.38],
      )
    }
  }
  // Cupped glowing translucent ice-lotus petals framing the throne base
  const petalG = petalShape()
  const throneIce = []
  const throneGold = []
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2
    throneIce.push({
      at: [ds.x - 0.72 + cos(a) * 1.35, ds.y + 2.22, ds.z + sin(a) * 1.55],
      turn: [-0.28, -a + PI / 2, 0],
      size: [3.6, 2.8, 3.2],
      color: 0xc2f6ff,
    })
    throneGold.push({
      at: [ds.x - 0.72 + cos(a + PI / 12) * 1.05, ds.y + 2.38, ds.z + sin(a + PI / 12) * 1.2],
      turn: [-0.45, -a - PI / 12 + PI / 2, 0],
      size: [2.8, 2.3, 2.5],
      color: 0xffd270,
    })
  }
  const shardMesh = new T.Mesh(shards.build(), iceMat)
  shardMesh.name = 'Infinity Castle / doma crystals'
  scene.add(shardMesh)

  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    at = new T.Vector3(),
    s3 = new T.Vector3(),
    tint = new T.Color()
  const many = (name, geometry, material, list, shade = false) => {
    const mesh = new T.InstancedMesh(geometry, material, list.length)
    mesh.name = 'Infinity Castle / ' + name
    for (const [i, one] of list.entries()) {
      const { turn = [0, 0, 0], size = [1, 1, 1], color = 0xffffff } = one
      mesh.setMatrixAt(
        i,
        m.compose(
          at.set(...one.at),
          one.q ?? q.setFromEuler(e.set(...turn, 'YXZ')),
          s3.set(...size),
        ),
      )
      mesh.setColorAt(i, tint.set(color))
    }
    mesh.computeBoundingSphere()
    mesh.castShadow = shade
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }

  // ---- Endless Corridor ----
  const { gallery: way } = plan
  const hall = bay()
  const bays = Array.from({ length: way.bays }, (_, i) => way.z - (i + 1) * way.bay)
  many(
    'corridor',
    hall.body,
    stone,
    bays.map((z) => ({ at: [0, 30, z] })),
  )
  for (const z of bays)
    for (const one of hall.panes) p.list.push({ ...one, y: one.y + 30, z: one.z + z })
  scene.add(paper('Infinity Castle / paper', p.list, washi))

  for (const [x, y, z] of [...lamps, ...stand])
    air.push({ x, y, z, w: 2.6, tone: 0xff8a2e, power: 0.2 })
  for (const u of [-12, 0, 12])
    for (const v of [-12, 0, 12])
      air.push({ x: 80 + u, y: 16.4, z: 6 + v, w: 8, h: 4, tone: crimson, power: 0.3 })
  scene.add(paper('Infinity Castle / lantern cubes', lit.list, nodes.slots()))
  const glows = nodes.halos(air)
  glows.name = 'Infinity Castle / glows'
  scene.add(glows)

  // ---- Lotus pond with true HDR planar reflection ----
  const pondTarget = new T.RenderTarget(640, 360, { type: T.HalfFloatType })
  pondTarget.texture.generateMipmaps = false
  pondTarget.texture.wrapS = pondTarget.texture.wrapT = T.ClampToEdgeWrapping
  onRealmExit(() => pondTarget.dispose())
  const pondMirror = new T.PerspectiveCamera()
  const reflectLens = mirrorLens(pondMirror)
  const pondCadence = waterView(pondTarget, 0.065)
  const pondFrustum = new T.Frustum()
  const pondClip = new T.Matrix4()
  const pondBox = new T.Box3(new T.Vector3(-327, 6.4, -109), new T.Vector3(-37, 6.8, 121))
  const pondRefl = {
    mirrorMap: { value: pondTarget.texture },
    toMirror: { value: new T.Matrix4() },
    mirroring: { value: 0 },
  }
  const water = new T.Mesh(
    new T.PlaneGeometry(290, 230).rotateX(-PI / 2),
    nodes.pond(clock, pondRefl),
  )
  water.position.set(-182, 6.6, 6)
  water.name = 'Infinity Castle / pond'
  scene.add(water)

  function reflect(renderer, camera, t, actor) {
    camera.updateWorldMatrix(true, false)
    if (camera.position.y < 6.65 || camera.position.x > -10) {
      pondRefl.mirroring.value = 0
      return
    }
    pondClip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    pondFrustum.setFromProjectionMatrix(pondClip, camera.coordinateSystem)
    if (!pondFrustum.intersectsBox(pondBox)) {
      pondRefl.mirroring.value = 0
      return
    }
    if (!pondCadence.due(camera, t, !pondRefl.mirroring.value)) return
    reflectLens(renderer, camera, 6.6, pondRefl.toMirror.value)
    const prevTarget = renderer.getRenderTarget()
    const prevShadow = renderer.shadowMap.needsUpdate
    const prevAuto = renderer.shadowMap.autoUpdate
    const wasVis = water.visible
    const actorVis = actor?.visible
    const culled = []
    const skipNames = [
      'Infinity Castle / corridor',
      'Infinity Castle / corridor beyond',
      'Infinity Castle / stairs in the void',
      'Infinity Castle / far lamps',
      'Infinity Castle / library',
      'Infinity Castle / garden',
      'Infinity Castle / pattern',
    ]
    try {
      water.visible = false
      if (actor) actor.visible = false
      for (const name of skipNames) {
        const obj = scene.getObjectByName(name)
        if (obj?.visible) {
          culled.push(obj)
          obj.visible = false
        }
      }
      renderer.shadowMap.needsUpdate = false
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(pondTarget)
      renderer.render(scene, pondMirror)
      pondRefl.mirroring.value = 1
    } finally {
      if (actor) actor.visible = actorVis
      for (const obj of culled) obj.visible = true
      water.visible = wasVis
      renderer.shadowMap.autoUpdate = prevAuto
      renderer.shadowMap.needsUpdate = prevShadow
      renderer.setRenderTarget(prevTarget)
    }
  }
  const rng = plan.random(612)
  const pads = [],
    petals = []
  for (let i = 0; i < 1200; i++) {
    const x = -60 - 102 * rng(),
      z = -84 + 178 * rng()
    if (x > -100 && x < -59 && z > -17 && z < 29 && rng() < 0.85) continue
    if (x > -145 && x < -99 && abs(z - 6) < 6.4) continue
    if (x < -160 && abs(z - 6) < 28) continue
    const s = 0.35 + 0.75 * rng()
    pads.push({
      at: [x, 6.62 + rng() * 0.02, z],
      turn: [0, rng() * 6, 0],
      size: [s, 1, s],
      color: [0x1d5a3a, 0x2a7048, 0x174a3a][i % 3],
    })
    if (rng() < 0.12)
      for (let j = 0; j < 8; j++)
        petals.push({
          at: [x, 6.82, z],
          turn: [0.75 + (j % 2) * 0.35, (j / 8) * PI * 2, 0],
          size: [s, s, s],
          color: j % 2 ? 0xffc4d6 : 0xffffff,
        })
  }
  // Graceful layered lotus blossoms floating naturally on the jade lily pads (no giant cartoon cups)
  for (const [x, z, s] of [
    [-108, -12, 0.85],
    [-114, -4, 0.72],
    [-106, 16, 0.92],
    [-120, 22, 0.78],
    [-118, -22, 0.82],
    [-126, -8, 0.68],
    [-128, 18, 0.74],
    [-132, -14, 0.76],
  ])
    for (let ring = 0; ring < 3; ring++)
      for (let j = 0; j < 8; j++)
        petals.push({
          at: [x, 6.72 + ring * 0.08 * s, z],
          turn: [-0.22 - ring * 0.36, (j / 8) * PI * 2 + ring * 0.4, 0],
          size: [s * (1 - ring * 0.2), s * 0.9, s * (1 - ring * 0.2)],
          color: [0xffb7d1, 0xffdde9, 0xffffff][ring],
        })
  const pad = new T.CircleGeometry(1, 20, 0.25, PI * 2 - 0.25).rotateX(-PI / 2)
  many('lotus pads', pad, nodes.lilyPad(), pads).receiveShadow = false
  many('lotus blossoms', petalShape(), nodes.petal(), petals).receiveShadow = false
  many('doma throne ice petals', petalG, iceMat, throneIce).receiveShadow = false
  many('doma throne gold petals', petalG, new T.MeshStandardNodeMaterial({ roughness: 0.28, metalness: 0.75, side: T.DoubleSide }), throneGold).receiveShadow = false

  // ---- The endless city ----
  // Halls above, below, beside and upside down. Gravity gave up here.
  const far = nodes.hall()
  const kinds = [0, 1, 2, 3, 4].map((kind) => building(kind)),
    lite = [0, 1, 2, 3, 4].map((kind) => building(kind, true))
  const keep = [
    ...plan.decks.map((d) => ({
      x: d.x,
      y: d.y,
      z: d.z,
      w: (d.r ?? d.w / 2) + 6,
      d: (d.r ?? d.d / 2) + 6,
      low: -26,
      high: 46,
    })),
    { x: 0, y: 8, z: 0, w: 52, d: 48, low: -20, high: 44 },
    // Keep vast clear night sky & glowing cyan horizon behind Doma's Lotus Temple!
    { x: -206, y: 12, z: 6, w: 165, d: 155, low: -40, high: 125 },
    { x: -74, y: 18, z: -78, w: 38, d: 38, low: -20, high: 28 },
    { x: 0, y: 30, z: -270, w: 12, d: 140, low: -14, high: 16 },
  ]
  const clear = (x, y, z, r) =>
    keep.every(
      (v) =>
        abs(x - v.x) > v.w + r ||
        abs(z - v.z) > v.d + r ||
        y + r < v.y + v.low ||
        y - r > v.y + v.high,
    )
  const towns = new Map(),
    panes = Array.from({ length: 6 }, sheets)
  const slice = (x, z) => Math.floor((Math.atan2(z + 40, x) / (2 * PI) + 0.5) * 5.999)
  const turned = new T.Vector3(),
    spot = new T.Quaternion(),
    whole = new T.Quaternion()
  const up = new T.Vector3(0, 1, 0),
    side = new T.Vector3(1, 0, 0)
  /** Stand a building at x, y, z, turned as `whole` says, with its windows. */
  function place(kind, x, y, z, size) {
    const part = slice(x, z),
      plain = hypot(x, z + 40) > 140
    const key = [kind, part, plain ? 1 : 0].join()
    if (!towns.has(key)) towns.set(key, [])
    towns.get(key).push({ at: [x, y, z], q: whole.clone(), size: [size, size, size] })
    const windows = panes[part]
    const hue = 0.75 + 0.5 * rng()
    for (const one of kinds[kind].panes) {
      turned.set(one.x, one.y, one.z).multiplyScalar(size).applyQuaternion(whole)
      windows.add(
        x + turned.x,
        y + turned.y,
        z + turned.z,
        one.w * size,
        one.h * size,
        0,
        one.tone,
        one.power * hue,
      )
      windows.list.at(-1).q = whole.clone().multiply(spot.setFromAxisAngle(up, one.yaw))
    }
  }
  for (let i = 0, built = 0; i < 1600 && built < 520; i++) {
    const a = i * 2.39996,
      r = 30 + 330 * Math.sqrt(rng())
    const kind = [0, 1, 2, 3, 4, 0, 1, 2][i % 8]
    const size = 0.75 + 0.5 * rng()
    const x = round((r * sin(a)) / 6) * 6,
      z = round((r * cos(a)) / 6) * 6,
      y = round((10 + (rng() - 0.5) * (rng() < 0.65 ? 170 : 440)) / 5) * 5
    const { size: box } = kinds[kind]
    if (!clear(x, y + (box[1] * size) / 2, z, (hypot(...box) * size) / 2)) continue
    built++
    whole.setFromAxisAngle(up, (round(rng() * 4) * PI) / 2)
    // One in seven lies on its side or hangs upside down.
    const flip = rng()
    if (flip < 0.15)
      whole.multiply(spot.setFromAxisAngle(side, flip < 0.05 ? PI : flip < 0.1 ? PI / 2 : -PI / 2))
    place(kind, x, y, z, size)
  }
  // Near neighbours at eye level, clear of every deck and both carriers.
  for (const [kind, x, y, z, turns, size] of [
    [1, -36, -13, 108, 1, 1],
    [0, -44, -6, 134, 1, 1],
    [3, 4, -16, 178, 0, 1.2],
    [1, 40, -9, 132, 3, 1.05],
    [0, 46, -7, 104, 3, 1],
    [2, 50, -3, 68, 1, 1],
    [1, 44, -16, 44, 0, 1.1],
    [4, -48, -18, 104, 0, 1],
    [0, 122, 6, -60, 3, 1],
    [1, 118, 2, -108, 1, 1.2],
    [3, 78, -4, -146, 0, 1.1],
    [2, 30, -2, -118, 0, 1],
    [1, -34, -8, -112, 2, 1.1],
    [4, -48, 30, -122, 1, 0.9],
    [1, 40, 22, -130, 1, 1],
    [0, -122, 12, -92, 1, 1.1],
    [3, -40, -34, -40, 0, 1],
    [0, 42, -20, -30, 3, 1],
    [2, 126, 12, -78, 1, 1.1],
    [3, 138, -8, -80, 1, 1.1],
    [0, 116, 26, -112, 3, 1],
    [1, 114, 14, -46, 3, 1],
    [1, 58, 24, -126, 0, 1],
    [0, -56, 20, -134, 1, 1],
  ]) {
    whole.setFromAxisAngle(up, (turns * PI) / 2)
    place(kind, x, y, z, size)
  }
  // And past all of them, storey after storey of windows with no building left
  // to be seen: the castle has no last wall.
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * PI * 2,
      r = 250 + 90 * ((i * 0.618) % 1),
      yaw = a + PI
    // Leave the western sky behind Doma's Lotus Temple pure dark indigo & glowing cyan mist!
    if (sin(a) < -0.52) continue
    for (let row = -16; row <= 20; row++) {
      if (rng() < 0.3) continue
      const y = row * 7 + 9 * ((i * 0.37) % 1),
        n = 4 + Math.floor(rng() * 6),
        power = 0.7 + 2.6 * rng() ** 2
      for (let j = 0; j < n; j++) {
        const u = (j - n / 2) * 3.4
        panes[slice(r * sin(a), r * cos(a))].add(
          r * sin(a) + u * cos(yaw),
          y,
          r * cos(a) - u * sin(yaw),
          2.2,
          2.8,
          yaw,
          rng() < 0.8 ? warm : orange,
          power,
        )
      }
    }
  }
  for (const [key, list] of towns) {
    const [kind, , plain] = key.split(',').map(Number)
    many('city ' + key, (plain ? lite : kinds)[kind].body, far, list)
  }
  for (const [i, { list }] of panes.entries())
    scene.add(paper('Infinity Castle / city windows ' + i, list, washi))
  const flights = []
  for (let i = 0; i < 400 && flights.length < 110; i++) {
    const a = i * 2.39996 + 1.1,
      r = 40 + 240 * Math.sqrt(rng()),
      x = r * sin(a),
      z = r * cos(a),
      y = -150 + 300 * rng(),
      size = 0.7 + 0.7 * rng()
    if (clear(x, y, z, 18 * size))
      flights.push({
        at: [x, y, z],
        turn: [rng() < 0.15 ? PI : 0, round(rng() * 4) * (PI / 2), 0],
        size: [size, size, size],
      })
  }
  many('stairs in the void', flight(), far, flights)
  // Lamps too far off to have a shape.
  const sparks = Array.from({ length: 2400 }, (_, i) => {
    const a = i * 2.39996,
      r = 90 + 340 * Math.sqrt((i + 0.5) / 2400),
      s = 0.6 + 1.2 * rng()
    return {
      at: [r * sin(a), -240 + 500 * rng(), r * cos(a)],
      size: [s, s, s],
      color: new T.Color(rng() < 0.85 ? 0xffa24a : 0xffe0a8).multiplyScalar(0.8 + 2 * rng()),
    }
  }).filter(({ at: [x, y, z] }) => clear(x, y, z, 3))
  many('far lamps', new T.IcosahedronGeometry(0.34, 0), new T.MeshBasicNodeMaterial(), sparks)

  // ---- Halls that move ----
  // The biwa plays and a room rises, sinks or turns.
  // Placed all round, so a room is shifting whichever way the traveler looks.
  const movers = []
  for (const [x, z] of [
    [142, 24],
    [90, 127],
    [-80, 140],
    [-125, 108],
    [-115, -145],
    [-65, -195],
    [95, -185],
    [125, -120],
    [140, -50],
  ]) {
    const i = movers.length,
      kind = [0, 1, 4][i % 3]
    const group = new T.Group()
    group.name = 'Infinity Castle / moving hall'
    group.add(new T.Mesh(kinds[kind].body, far))
    group.add(paper('Infinity Castle / moving windows', kinds[kind].panes, washi))
    group.position.set(x, 0, z)
    scene.add(group)
    movers.push({
      group,
      low: -26 + 14 * (i % 5),
      beat: 9 + (i % 4),
      at: i * 3.1,
    })
  }

  // ---- Rooms that carry people ----
  const boats = plan.ferries.map((f) => {
    const k = new Kit(),
      lit = sheets()
    k.lathe(
      'timber',
      wood,
      0,
      -0.7,
      0,
      [
        [2.9, 0],
        [f.r, 0.45],
        [f.r, 0.7],
        [0, 0.7],
      ],
      8,
    )
    // Low rails on two sides; the other two are the way on.
    for (const s of [-1, 1])
      for (let i = -2; i <= 2; i++) {
        const a = (s * PI) / 2 + i * 0.26
        k.box('timber', red, (f.r - 0.16) * sin(a), 0, (f.r - 0.16) * cos(a), 0.1, 0.95, 0.1)
      }
    // A small lit room rides underneath, under its own eaves.
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2
      lit.add(2 * sin(a), -2.4, 2 * cos(a), 3.6, 2.8, a, warm, 0.8)
      k.box(
        'timber',
        lacquer,
        2 * sin(a + PI / 4) * 1.41,
        -3.9,
        2 * cos(a + PI / 4) * 1.41,
        0.26,
        3.2,
        0.26,
      )
    }
    k.shape('slate', 0x1c2032, eaves(5.4, 5.4, 0.8, 0.8, 3, 8), 0, -1.55, 0)
    k.box('timber', lacquer, 0, -4.1, 0, 4.4, 0.3, 4.4, { base: true })
    hanging(k, lit, 0, 3.1, 0, 4, 1.2)
    const mesh = new T.Mesh(k.build(), stone)
    mesh.name = 'Infinity Castle / ' + f.name
    mesh.receiveShadow = true
    mesh.add(paper(mesh.name + ' paper', lit.list, washi))
    const mat = new T.Mesh(new T.CircleGeometry(f.r - 0.3, 8).rotateX(-PI / 2), mats)
    mat.position.y = 0.012
    mat.receiveShadow = true
    mesh.add(mat)
    scene.add(mesh)
    return mesh
  })

  // ---- Names ----
  sign(scene, '無限城', 0, 4.9, 112.4)
  sign(scene, '柱の間', 0, 9.9, 89.5)
  sign(scene, '万灯の間', 0, 16, -22)
  sign(scene, '蓮華殿', -150.7, 25.1, 6, PI / 2)
  sign(scene, '紅の間', 57.4, 13.4, 6, -PI / 2)
  sign(scene, '吹抜', -52, 22.4, -78, PI / 2)
  sign(scene, '舞台', 52.6, 22.4, -78, -PI / 2)
  sign(scene, '琵琶の間', 0, 34.3, -126.6)
  sign(scene, '無限回廊', 0, 35.4, -146.4)

  // Embers drift through the lamplight.
  const motes = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.025, 0),
    new T.MeshBasicNodeMaterial({ color: new T.Color(0xffb060).multiplyScalar(2) }),
    160,
  )
  motes.frustumCulled = false
  motes.name = 'Infinity Castle / embers'
  scene.add(motes)

  return {
    movers,
    mirrored,
    update(dt, t, player, carriers, eye) {
      for (const { group, low, beat, at: from } of movers) {
        const k = (t + from) / beat,
          n = Math.floor(k),
          go = plan.smooth((k - n) * 2.2, 0, 1)
        // Up three tiers, down three tiers.
        const tier = (i) => abs((((i % 6) + 6) % 6) - 3)
        group.position.y = low + 17 * plan.lerp(tier(n), tier(n + 1), go)
        group.rotation.y = (n + go) * (PI / 2)
      }
      for (const [i, c] of carriers.entries()) boats[i].position.set(c.x, c.y, c.z)
      for (let i = 0; i < 160; i++) {
        const u = ((i * 0.618) % 1) * 30 - 15,
          v = ((i * 0.414) % 1) * 30 - 15
        at.set(
          player.x + u + 0.6 * sin(t * 0.4 + i),
          player.y - 1 + ((i * 0.37 + t * 0.09) % 6),
          player.z + v + 0.6 * cos(t * 0.3 + i),
        )
        // One drifting into the lens would fill it, so they fade out close by.
        const size = (0.5 + ((i * 0.31) % 1)) * plan.smooth(at.distanceTo(eye) - 1.5, 0, 2)
        motes.setMatrixAt(i, m.compose(at, q.identity(), s3.setScalar(size)))
      }
      motes.instanceMatrix.needsUpdate = true
    },
    floor: polished,
    reflect,
    configureWater: pondCadence.configure,
  }
}
