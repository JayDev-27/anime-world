import * as T from 'three/webgpu'
import { plantView } from './plant-view.js'
import { covered, edge, fields, giant, grade, ground, noise, places, random, way } from './plan.js'
import { cover } from './land.js'
import { Plant, broadleaf, bush, crown, golden, mistletoe, palm, pine, puffs } from './trees.js'

const { sin, cos, hypot, PI, floor, min, max } = Math
const V = (x, y, z) => new T.Vector3(x, y, z)
const kinds = {
  oak: [(l) => broadleaf('oak', 3, l), 3.6],
  oak2: [(l) => broadleaf('oak', 19, l), 3.6],
  beech: [(l) => broadleaf('beech', 8, l), 3],
  pine: [(l) => pine(5, l), 2.4],
  palm: [(l) => palm(6, l), 5],
  bush: [(l) => bush(9, l), 1.1],
}
/** Where everything grows. Trunks are returned so nobody walks through one. */
export function plantings() {
  const rng = random(77)
  const list = []
  const add = (kind, x, z, s = 1) =>
    list.push({
      kind,
      x,
      z,
      y: ground(x, z) - 0.06,
      s: s * (0.78 + 0.5 * rng()),
      a: rng() * PI * 2,
      tone: rng(),
    })
  const mask = [0, 0, 0, 0]
  for (let z = -edge; z < edge; z += 8.5)
    for (let x = -edge; x < edge; x += 8.5) {
      const u = x + rng() * 8,
        v = z + rng() * 8
      const h = ground(u, v)
      if (h < 2.6 || h > 62 || (hypot(u, v) < 186 && hypot(u, v) > 55)) continue
      let near = 1e9
      for (const p of Object.values(places)) near = min(near, hypot(u - p.x, v - p.z) - p.r)
      if (near < 5) continue
      const woods = noise(u * 0.0105 + 31, v * 0.0105 + 17) + 0.45 * noise(u * 0.031, v * 0.031)
      const bulls = 1 - min(1, max(0, (hypot(u + 330, v + 300) - 60) / 120))
      const rim = min(1, max(0, (max(Math.abs(u), Math.abs(v)) - 640) / 90))
      const tower = 1 - min(1, max(0, (hypot(u - 72, v + 715) - 24) / 42))
      const chance =
        0.05 + 0.9 * min(1, max(0, (woods - 0.02) * 2.6)) + 0.85 * bulls + 0.7 * rim + 0.8 * tower
      if (rng() > chance || way(u, v).d < 3.4 || grade(u, v) > 0.95 || covered(u, v, 2.6)) continue
      if (cover(u, v, mask).some((m) => m > 0.2)) continue
      if (fields.some((f) => Math.abs(u - f.x) < f.w / 2 + 3 && Math.abs(v - f.z) < f.d / 2 + 3))
        continue
      const cold = noise(u * 0.006 - 9, v * 0.006) + (h - 34) * 0.012
      add(
        v > 270 && h < 9
          ? 'palm'
          : cold > 0.16
            ? 'pine'
            : rng() < 0.3
              ? 'beech'
              : rng() < 0.5
                ? 'oak'
                : 'oak2',
        u,
        v,
      )
      if (rng() < 0.5) add('bush', u + 2.5 * rng(), v + 2.5 * rng(), 1.1)
    }
  // Planted by hand: the castle wood, village oaks, the promenade.
  for (let i = 0; i < 170; i++) {
    const a = i * golden,
      r = 52 + 14 * rng()
    const x = r * sin(a),
      z = 14 + r * cos(a)
    if (Math.abs(x) > 8)
      add(['oak', 'beech', 'oak2', 'pine', 'bush'][i % 5], x, z, i % 5 === 4 ? 1.2 : 0.62)
  }
  for (const [x, z, s] of [
    [-54, -622, 1.15],
    [-22, -628, 0.95],
    [18, -648, 1],
    [-88, -668, 1.1],
    [-8, -590, 1.2],
    [-74, -592, 1],
    [258, -306, 0.6],
    [284, -306, 0.6],
  ])
    if (!covered(x, z, 1.5)) add('oak', x, z, s)
  for (let i = 0; i < 13; i++) if (Math.abs(i - 6) > 1) add('palm', 181 + i * 9, 346.5, 0.95)
  for (const s of [-1, 1])
    for (let z = -386; z < -276; z += 17)
      if (!covered(s * 9.4, z, 0.5)) add('bush', s * 9.4, z, 0.8)
  return list
}
export function forest(scene, material, plain, list) {
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = V(0, 1, 0),
    c = new T.Color()
  const sets = {}
  for (const [kind, [make]] of Object.entries(kinds)) {
    const all = list.filter((p) => p.kind === kind)
    sets[kind] = {
      all,
      levels: [0, 1, 2, 3].map((l) => {
        const size = min(all.length, [30, 200, 700, 1e9][l])
        const opaque = l > 2 && !['oak', 'oak2', 'beech'].includes(kind)
        const mesh = new T.InstancedMesh(make(l), opaque ? plain : material, max(1, size))
        mesh.name = kind + ' ' + l
        mesh.instanceColor = new T.InstancedBufferAttribute(
          new Float32Array(max(1, size) * 3).fill(1),
          3,
        )
        mesh.frustumCulled = false
        mesh.castShadow = l < 2
        mesh.receiveShadow = l < 2
        scene.add(mesh)
        return mesh
      }),
    }
    for (const p of all)
      p.matrix = new T.Matrix4().compose(
        V(p.x, p.y, p.z),
        q.setFromAxisAngle(up, p.a),
        V(p.s, p.s * (0.92 + 0.16 * p.tone), p.s),
      )
  }
  const giantLeaves = new T.Mesh(mistletoe(), material)
  giantLeaves.position.set(giant.x, giant.y, giant.z)
  giantLeaves.castShadow = giantLeaves.receiveShadow = true
  scene.add(giantLeaves)
  let at = null
  const visibility=plantView(Object.values(sets).flatMap(({levels})=>levels))
  // `view` is the heading of the camera and half the angle it sees. Trees well
  // outside it are left out, except close ones, whose shadows fall into view.
  const update = ({ x, z }, view, full = 30, range = 520) => {
    const turned = at && Math.abs(Math.atan2(sin(view.yaw - at.yaw), cos(view.yaw - at.yaw)))
    if (at && hypot(at.x - x, at.z - z) < 6 && turned < 0.2 && at.half === view.half) return
    at = { x, z, ...view }
    const ahead = cos(min(PI, view.half + 0.42)),
      fx = -sin(view.yaw),
      fz = -cos(view.yaw)
    for (const { all, levels } of Object.values(sets)) {
      for (const mesh of levels) mesh.count = 0
      for (const p of all) {
        const d = hypot(p.x - x, p.z - z)
        if (d > (p.kind === 'bush' ? 150 : range + 260)) continue
        if (d > 75 && (p.x - x) * fx + (p.z - z) * fz < ahead * d) continue
        let l = d < full ? 0 : d < 72 ? 1 : d < 190 ? 2 : 3
        while (l < 3 && levels[l].count >= levels[l].instanceMatrix.count) l++
        const mesh = levels[l]
        mesh.setMatrixAt(mesh.count, m.copy(p.matrix))
        mesh.setColorAt(
          mesh.count++,
          c.setRGB(0.84 + 0.3 * p.tone, 0.88 + 0.2 * p.tone, 0.8 + 0.25 * p.tone),
        )
      }
      for (const mesh of levels) {
        mesh.visible = mesh.count > 0
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      }
    }
    visibility.capture()
  }
  return Object.assign(update,{show:visibility.show})
}

/** A clump of grass, with a flower of one of three colours when `kind` is set. */
export function tuft(kind) {
  const plant = new Plant(),
    rng = random(kind * 7 + 3)
  const base = new T.Color(0x4d6a22),
    pale = new T.Color(0x86993c)
  const blades = kind === 3 ? 7 : 11
  for (let i = 0; i < blades; i++) {
    const a = i * golden,
      r = 0.17 * Math.sqrt((i + 0.5) / blades)
    const h = (kind ? 0.2 : 0.3) + 0.19 * rng(),
      w = 0.011 + 0.006 * rng()
    const d = V(cos(a), 0, sin(a)),
      s = V(-sin(a), 0, cos(a))
    const p = d.clone().multiplyScalar(r)
    const mid = p
        .clone()
        .addScaledVector(d, h * 0.13)
        .add(V(0, h * 0.58, 0)),
      tip = p
        .clone()
        .addScaledVector(d, h * 0.45)
        .add(V(0, h, 0))
    const c = base.clone().lerp(pale, rng())
    const l = p.clone().addScaledVector(s, w),
      q = p.clone().addScaledVector(s, -w),
      ml = mid.clone().addScaledVector(s, w * 0.8),
      mq = mid.clone().addScaledVector(s, -w * 0.8)
    plant.tri(l, q, mq, d, c, 0)
    plant.tri(l, mq, ml, d, c, 0)
    plant.tri(ml, mq, tip, d, c, 0)
  }
  if (kind) {
    const petal = new T.Color([0, 0xf3efe2, 0xe9b63a, 0x7a72c4][kind])
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + kind,
        h = 0.3 + 0.1 * rng()
      const p = V(cos(a) * 0.12, h, sin(a) * 0.12)
      const root = V(p.x * 0.4, 0, p.z * 0.4)
      plant.tri(root, root.clone().add(V(0.012, 0, 0)), p, V(0, 1, 0), base, 0)
      for (let k = 0; k < 6; k++) {
        const t = (k / 6) * PI * 2
        const e = V(cos(t) * 0.042, 0.012, sin(t) * 0.042),
          f = V(cos(t + 0.8) * 0.034, 0.016, sin(t + 0.8) * 0.034)
        plant.tri(p, p.clone().add(f), p.clone().add(e), V(0, 1, 0), petal, 0)
      }
    }
  }
  return plant.build()
}
function nomotato(leaves, detail) {
  // The hard little crop that Hage lives on: low leaves over pale roots.
  const plant = new Plant(),
    rng = random(12)
  crown(
    plant,
    [{ x: 0, y: 0.2, z: 0, r: 0.24, flat: 0.8 }],
    leaves,
    detail ? 0.16 : 0.3,
    [0x37541f, 0x5b7f2c, 0x89a744],
    rng,
  )
  if (detail)
    puffs(
      plant,
      [
        { x: 0.13, y: 0.03, z: 0.1, r: 0.09 },
        { x: -0.12, y: 0.02, z: 0.08, r: 0.075 },
      ],
      [0x8a6a42, 0xb08e5c, 0xcaa970],
      1,
    )
  return plant.build()
}
/** Grass, flowers and crops in a ring that follows the traveler. */
export function meadowland(scene, material, plantMaterial) {
  const size = [9000, 900, 600, 500]
  const sets = size.map((n, k) => {
    const mesh = new T.InstancedMesh(tuft(k), material, n)
    mesh.frustumCulled = false
    mesh.receiveShadow = true
    mesh.count = 0
    mesh.name = 'Meadow ' + k
    scene.add(mesh)
    return mesh
  })
  const crops = []
  for (const f of fields)
    for (let z = f.z - f.d / 2 + 1.4; z < f.z + f.d / 2 - 1; z += 0.9)
      for (let x = f.x - f.w / 2 + 1.4; x < f.x + f.w / 2 - 1; x += 0.72)
        crops.push([x + 0.1 * sin(z * 9 + x), z])
  // Whole plants close by, a few broad leaves in the rows further off.
  const rows = [nomotato(34, 1), nomotato(7, 0)].map((shape, k) => {
    const mesh = new T.InstancedMesh(shape, plantMaterial, crops.length)
    mesh.instanceColor = new T.InstancedBufferAttribute(
      new Float32Array(crops.length * 3).fill(1),
      3,
    )
    mesh.name = 'Nomotato fields ' + k
    mesh.frustumCulled = false
    mesh.receiveShadow = true
    mesh.castShadow = !k
    mesh.visible = false
    scene.add(mesh)
    return mesh
  })
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = V(0, 1, 0)
  const planted = crops.map(([x, z], i) => {
    const s = 0.8 + 0.5 * ((sin(i * 91.7) + 1) / 2)
    return new T.Matrix4().compose(V(x, ground(x, z), z), q.setFromAxisAngle(up, i), V(s, s, s))
  })
  const farm = (x, z) => {
    const seen = hypot(x + 30, z + 605) < 260
    for (const mesh of rows) {
      mesh.visible = seen
      mesh.count = 0
    }
    if (!seen) return
    for (const [i, [u, v]] of crops.entries()) {
      const mesh = rows[hypot(u - x, v - z) < 22 ? 0 : 1]
      mesh.setMatrixAt(mesh.count++, planted[i])
    }
    for (const mesh of rows) mesh.instanceMatrix.needsUpdate = true
  }
  let at = null
  const mask = [0, 0, 0, 0]
  const seeded = (i, j, k) => {
    const v = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453
    return v - floor(v)
  }
  const visibility=plantView([...sets,...rows])
  const update = ({ x, z }, density = 1) => {
    if (at && hypot(at.x - x, at.z - z) < 3) return
    at = { x, z }
    farm(x, z)
    for (const mesh of sets) mesh.count = 0
    // Close grass stands four times as thick as the grass at the rim.
    const step = 0.42 / Math.sqrt(density),
      reach = Math.ceil(40 / step)
    const ci = Math.round(x / step),
      cj = Math.round(z / step)
    for (let j = -reach; j <= reach; j++)
      for (let i = -reach; i <= reach; i++) {
        if (i * i + j * j > reach * reach) continue
        const a = ci + i,
          b = cj + j
        const away = hypot(i, j) * step
        if (away > 11 && seeded(a, b, 6) > 11 / away) continue
        const u = (a + seeded(a, b, 1)) * step,
          v = (b + seeded(a, b, 2)) * step
        const pick = seeded(a, b, 3)
        const lush = noise(u * 0.09, v * 0.09) + 0.5 * noise(u * 0.4, v * 0.4)
        if (pick > 0.72 + lush * 0.5) continue
        const h = ground(u, v)
        if (h < 2.4 || grade(u, v) > 0.72) continue
        cover(u, v, mask)
        if (mask[0] > 0.3 || mask[1] > 0.42 || mask[2] > 0.3 || mask[3] > 0.2 || covered(u, v, 0.1))
          continue
        const bloom = noise(u * 0.055 + 40, v * 0.055) > 0.05 ? seeded(a, b, 4) : 1
        const mesh = sets[bloom < 0.07 ? 1 : bloom < 0.11 ? 2 : bloom < 0.14 ? 3 : 0]
        if (mesh.count >= mesh.instanceMatrix.count) continue
        const s = (0.5 + 0.5 * seeded(a, b, 5) + 0.24 * lush) * (1 + 0.012 * away)
        mesh.setMatrixAt(
          mesh.count++,
          m.compose(V(u, h - 0.02, v), q.setFromAxisAngle(up, pick * 40), V(s, s, s)),
        )
      }
    for (const mesh of sets) {
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = true
    }
    visibility.capture()
  }
  return Object.assign(update,{show:visibility.show})
}
export const reachOf = (kind) => kinds[kind][1]
