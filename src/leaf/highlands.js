import * as T from 'three'
import { color, geometry, tau } from './build.js'
import { fbm, noise } from './surfaces.js'
import { clamp, random } from './route.js'

// The three terrain belts meet their own seams in world space. The low
// shoulder of the first belt stays behind the last playable ground tiles.
export function ridgePoint(angle, level, band) {
  const dx = Math.sin(angle),
    dz = Math.cos(angle)
  const gap = 164 * Math.max(0, Math.cos(angle - 0.64)) ** 3
  const foot =
    Math.max(224 + gap, 304 * Math.abs(dx) + (dz > 0 ? 318 : 125) * Math.abs(dz)) + band * 57
  const seed = band * 38
  const q = dx * 4.2 + seed,
    s = dz * 4.2 + seed
  const spine = fbm(q, s)
  const crease = 1 - Math.abs(2 * noise(q * 3.7 + level * 0.65, s * 3.7 + level * 0.67) - 1)
  const spur = fbm(q * 7 + level * 1.28, s * 7 + level * 0.62)
  const broken = fbm(q * 28 + level * 5, s * 28 + level * 3.3)
  const jag = 14 * crease * crease + 18 * spur + 6 * broken
  const silhouette = 7 + band * 12 + (28 + band * 28) * spine + (0.49 + band * 0.34) * jag
  const distance = foot + 15 * spine + level * (65 + band * 24) + 7 * spur
  // Irregular terraces, deeply cut ravines and flattened outcrops.
  const y =
    level * silhouette - 7 + Math.sin(level * Math.PI) * ((spur - 0.5) * 22 + (broken - 0.5) * 11)
  return { x: dx * distance, y, z: dz * distance, spur, crease, broken }
}

function spire() {
  const p = [],
    c = []
  for (let j = 0; j < 4; j++) {
    const start = j * 0.188,
      r = 0.274 - j * 0.044
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6 + j * 0.713,
        b = a + tau / 6
      p.push(
        Math.sin(a) * r,
        start + 0.038 * Math.cos(i),
        Math.cos(a) * r,
        Math.sin(b) * r,
        start,
        Math.cos(b) * r,
        0,
        start + 0.46 - j * 0.017,
        0,
      )
      for (const shade of [0.51, 0.6, 1.06]) c.push(shade, shade, shade * 0.88)
    }
  }
  return geometry(p, null, null, c)
}
export function highlands(b) {
  const stone = new T.MeshLambertMaterial({
    vertexColors: true,
    map: b.mat.rock.map,
    side: T.DoubleSide,
  })
  const forest = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  // Extend the ground under the horizon where the wall and forest end.
  b.box(0x435d34, 0, -3, 55, 1050, 0.35, 1050, 'earth')
  b.shapes.cedar = spire()
  b.mat.cedar = forest
  // Cluster the tallest leaders on the lip, leaving saddles between stands.
  const ridge = random(137)
  for (let i = 0; i < 338; i++) {
    const x = ridge() * 492 - 246
    const cluster = noise(x * 0.044, 19)
    const h = 4 + cluster * cluster * 17 + ridge() * 4
    b.part(
      'cedar',
      'cedar',
      i % 3 ? 0x294e3c : 0x557535,
      x,
      83 + ridge() * 3,
      -167 - ridge() * 6 + Math.max(0, Math.abs(x) - 85) * 0.19,
      h * (0.31 + ridge() * 0.32),
      h,
      h * 0.51,
      i * 2.41,
    )
  }
  const rng = random(827)
  // The sector bounds let Three.js skip the mountains behind the camera.
  for (let sector = 0; sector < 16; sector++) {
    const p = [],
      c = [],
      uv = [],
      ix = []
    for (let k = 0; k < 3; k++) {
      const n = k === 0 ? 50 : 43,
        rows = 18 + k * 2
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= n; i++) {
          const a = ((sector + i / n) * tau) / 16,
            v = j / rows
          const { x, y, z, spur, crease, broken } = ridgePoint(a, v, k)
          p.push(x, y, z)
          uv.push((sector + i / n) * 3.5, (y + 0.07 * x - 0.04 * z) / 22)
          const rock = clamp((y - 49) / 75 + (broken - 0.49) * 1.3 + (crease - 0.61) * 0.7, 0, 1)
          const tint = color([0x538b36, 0x396849, 0x34575a][k]).lerp(
            color(k === 2 ? 0xbba88b : 0xa98452),
            rock,
          )
          const ledge = Math.max(0, Math.cos(y * 0.51 + spur * 7 + crease * 3)) ** 4
          const s =
            0.64 + 0.68 * spur + 0.58 * broken + 0.16 * Math.sin(y * 0.8 + spur) - 0.22 * ledge
          c.push(tint.r * s, tint.g * s, tint.b * s)
          const t = p.length / 3 - 1
          if (i && j) ix.push(t - n - 2, t - 1, t, t - n - 2, t, t - n - 1)
        }
    }
    b.mesh(geometry(p, ix, uv, c), stone, false)
    for (let i = 0; i < 255; i++) {
      const a = ((sector + rng()) * tau) / 16,
        band = i % 4 === 0 ? 1 : 0
      const v = 0.22 + rng() * 0.78
      const { x, y, z, broken } = ridgePoint(a, v, band)
      const h = 4.2 + rng() * 10
      const leaf = [0x396027, 0x264b36, 0x57732c, 0x364f27, 0x61823e][i % 5]
      b.part(
        'cedar',
        'cedar',
        color(leaf, 0.66 + 0.61 * broken),
        x,
        y - h * 0.23,
        z,
        h * (0.53 + broken * 0.52),
        h,
        h * (0.47 + broken * 0.74),
        a,
      )
    }
  }
}
