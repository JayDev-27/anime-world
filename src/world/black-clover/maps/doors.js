import * as T from 'three/webgpu'
import { foley } from '../../../shared/sound.ts'
import { damp } from '../character/ease.js'
import { looks } from './houses.js'
import { headroom } from './interiors.js'
import { Kit } from './kit.js'
import { placed, rooms } from './plan.js'

// Doors swing into the room as someone comes near, and close behind them.
const { PI, abs, hypot, max, sqrt } = Math
const iron = 0x3d3b3b,
  brass = 0xc39a4a
/** One leaf, from its hinge at 0 along +x. Round heads follow the arch. */
function leaf(w, h, { paint, trim, grand = false, round = 0, flip = false }) {
  const k = new Kit()
  const n = grand ? 5 : 4,
    t = grand ? 0.11 : 0.07
  const head = (u) => {
    if (!round) return h
    const from = round - u
    return h - round + sqrt(max(0, round * round - from * from))
  }
  const X = (u) => (flip ? -u : u)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * w,
      b = ((i + 1) / n) * w
    const top = head((a + b) / 2)
    k.box('timber', i % 2 ? paint : trim, X((a + b) / 2), 0, 0, w / n - 0.012, top, t)
  }
  for (const y of [0.32, h * 0.42, h * 0.74]) {
    const reach = round ? Math.min(w, w * 0.96) : w
    k.box(
      'metal',
      grand ? brass : iron,
      X(reach / 2),
      y,
      0,
      reach * 0.94,
      grand ? 0.11 : 0.06,
      t + 0.03,
    )
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1])
        k.box(
          'metal',
          grand ? brass : iron,
          X(((i + 0.5) / 5) * reach),
          y + 0.02,
          s * (t / 2 + 0.02),
          0.035,
          0.035,
          0.02,
        )
  }
  for (const s of [-1, 1]) {
    k.shape(
      'metal',
      brass,
      new T.TorusGeometry(grand ? 0.09 : 0.055, 0.014, 6, 14),
      X(w - 0.15),
      1.06,
      s * (t / 2 + 0.035),
    )
    k.box('metal', brass, X(w - 0.15), 1.08, s * (t / 2 + 0.01), 0.07, 0.2, 0.02)
  }
  return k.build()
}
const wares = {
  bakery: (k) =>
    k.shape('cloth', 0xc98a45, new T.SphereGeometry(0.17, 12, 8), 0, 0.3, 0, [1.35, 0.7, 0.6]),
  tavern: (k) => {
    k.lathe(
      'timber',
      0x9a6f42,
      -0.03,
      0.14,
      0,
      [
        [0.13, 0],
        [0.14, 0.3],
        [0, 0.3],
      ],
      12,
    )
    k.shape('cloth', 0xfaf4e2, new T.SphereGeometry(0.14, 10, 6), -0.03, 0.45, 0, [1, 0.45, 1])
    k.shape('metal', brass, new T.TorusGeometry(0.08, 0.022, 6, 12), 0.14, 0.29, 0)
  },
  potions: (k) => {
    k.shape('glass', 0x59b06a, new T.SphereGeometry(0.14, 12, 9), 0, 0.27, 0)
    k.lathe(
      'glass',
      0x9fc0b0,
      0,
      0.38,
      0,
      [
        [0.045, 0],
        [0.045, 0.14],
        [0.07, 0.16],
      ],
      9,
    )
  },
  tailor: (k) => {
    k.shape('cloth', 0x8a5a9a, new T.CylinderGeometry(0.1, 0.1, 0.34, 12), 0, 0.31, 0)
    for (const y of [0.13, 0.48])
      k.shape('timber', 0xc79c5c, new T.CylinderGeometry(0.14, 0.14, 0.04, 12), 0, y, 0)
  },
  tools: (k) => {
    k.box('timber', 0x8a5c36, 0, 0.12, 0, 0.05, 0.4, 0.05, { rz: 0.5 })
    k.box('metal', 0xb9bcc0, -0.19, 0.42, 0, 0.24, 0.1, 0.1, { rz: 0.5 })
  },
  inn: (k) => {
    k.shape(
      'metal',
      brass,
      new T.TorusGeometry(0.15, 0.05, 7, 18, PI * 1.25),
      0,
      0.31,
      0,
      [1, 1, 1],
      [0, 0, 0.9],
    )
    k.box('metal', brass, 0.07, 0.34, 0, 0.07, 0.07, 0.03, { rz: 0.78 })
  },
  cafe: (k) => {
    k.lathe(
      'plaster',
      0xf4efe4,
      0,
      0.18,
      0,
      [
        [0.07, 0],
        [0.15, 0.2],
        [0, 0.18],
      ],
      14,
    )
    k.lathe(
      'plaster',
      0xf4efe4,
      0,
      0.14,
      0,
      [
        [0.2, 0.02],
        [0.08, 0],
      ],
      14,
    )
  },
}
function sign(kind) {
  const k = new Kit()
  k.box('metal', iron, 0, 0.72, 0.42, 0.04, 0.04, 0.95)
  k.shape(
    'metal',
    iron,
    new T.TorusGeometry(0.28, 0.018, 5, 12, PI / 2),
    0,
    0.44,
    0,
    [1, 1, 1],
    [0, -PI / 2, 0],
  )
  for (const z of [0.24, 0.66]) k.box('metal', iron, 0, 0.6, z, 0.015, 0.14, 0.015)
  k.at(0, 0, 0.45, PI / 2, () => {
    k.shape(
      'timber',
      0x5b3b28,
      new T.CylinderGeometry(0.36, 0.36, 0.05, 22).rotateX(PI / 2),
      0,
      0.3,
      0,
    )
    k.shape('metal', brass, new T.TorusGeometry(0.35, 0.022, 6, 26), 0, 0.3, 0)
    wares[kind](k)
  })
  return k.build()
}

export function doors(scene, stone) {
  const sets = new Map()
  const all = []
  const reach = 64
  const add = (door) => all.push(Object.assign(door, { swing: 0, set: 0 }))
  const boards = new Map()
  const instanced = (geometry, count, name) => {
    const mesh = new T.InstancedMesh(geometry, stone, count)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3)
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    mesh.count = 0
    mesh.name = name
    scene.add(mesh)
    return mesh
  }
  for (const r of rooms) {
    if (r.home) {
      const [x, z] = placed(r, 0, r.d / 2 + 0.12)
      add({ x, z, y: r.level, yaw: r.yaw, style: r.home.style, w: 1.28, tint: r.home.tint })
      if (wares[r.kind]) {
        const [u, v] = placed(r, 1.75, r.d / 2 + 0.3)
        if (!boards.has(r.kind)) boards.set(r.kind, [])
        boards.get(r.kind).push({ x: u, y: r.y + 2.34, z: v, yaw: r.yaw })
      }
      continue
    }
    // Great doors have two leaves. Doors between rooms belong to one of them.
    for (const [side, at, wide, deep] of r.gaps) {
      if (
        !(side === 0 && deep > 0.5) &&
        r.kind !== 'common' &&
        !(r.kind === 'dining' && side === 2)
      )
        continue
      const away = r.round ?? (side % 2 ? r.w : r.d) / 2
      const out = away + (deep > 0.5 ? r.thick * 0.5 : r.thick)
      const [u, v] = [
        [at, out],
        [out, at],
        [at, -out],
        [-out, at],
      ][side]
      const [x, z] = placed(r, u, v)
      const w = wide - 0.1,
        h = (side ? 2.6 : headroom(r)) - r.floor - 0.02
      const round = side === 0 && deep > 0.5 && !r.plain ? w / 2 : 0
      const double = side === 0
      const parts = []
      for (const s of double ? [-1, 1] : [-1]) {
        const span = double ? w / 2 : w
        const mesh = new T.Mesh(
          leaf(span - 0.01, h, {
            paint: r.kind === 'dawn' ? 0xe9dcc4 : 0x7a4f34,
            trim: r.kind === 'dawn' ? 0xd9c7a6 : 0x68422b,
            grand: h > 3,
            round,
            flip: s > 0,
          }),
          stone,
        )
        mesh.castShadow = mesh.receiveShadow = true
        const hinge = new T.Group()
        hinge.position.set((s * w) / 2, 0, 0)
        hinge.add(mesh)
        parts.push([hinge, s])
      }
      const group = new T.Group()
      group.position.set(x, r.level, z)
      group.rotation.y = r.yaw + [0, PI / 2, PI, -PI / 2][side]
      group.add(...parts.map((p) => p[0]))
      scene.add(group)
      add({ x, z, y: r.level, group, parts, w, far: 90 + w * 16 })
    }
  }
  for (const [style, look] of Object.entries(looks)) {
    const list = all.filter((d) => d.style === style)
    sets.set(style, {
      list,
      mesh: instanced(
        leaf(1.28, 2.26, {
          paint: look.shut,
          trim: new T.Color(look.shut).multiplyScalar(0.8).getHex(),
        }),
        Math.min(list.length, 130),
        `${style} doors`,
      ),
    })
  }
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    p = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    one = new T.Vector3(1, 1, 1),
    c = new T.Color()
  const hung = (d) => {
    // The hinge is on the left of the opening, seen from the street.
    p.set(...((v) => [v[0], d.y, v[1]])(placed(d, -d.w / 2, 0)))
    return m.compose(p, q.setFromAxisAngle(up, d.yaw + d.swing * 1.75), one)
  }
  const signs = [...boards].map(([kind, list]) => {
    const mesh = instanced(sign(kind), list.length, `${kind} signs`)
    return { list, mesh }
  })
  let at = null
  function near({ x, z }) {
    if (at && hypot(at.x - x, at.z - z) < 5) return
    at = { x, z }
    for (const { list, mesh } of sets.values()) {
      mesh.count = 0
      for (const d of list) {
        d.slot = -1
        if (hypot(d.x - x, d.z - z) > reach || mesh.count >= mesh.instanceMatrix.count) continue
        d.slot = mesh.count
        mesh.setMatrixAt(mesh.count, hung(d))
        mesh.setColorAt(mesh.count++, c.setRGB(...(d.tint ?? [1, 1, 1])))
      }
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    }
    for (const { list, mesh } of signs) {
      mesh.count = 0
      for (const s of list)
        if (hypot(s.x - x, s.z - z) < reach + 10)
          mesh.setMatrixAt(
            mesh.count++,
            m.compose(p.set(s.x, s.y, s.z), q.setFromAxisAngle(up, s.yaw), one),
          )
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  const awake = new Set()
  function update(dt, { x, y, z }, flying) {
    near({ x, z })
    for (const d of all) {
      const far = hypot(d.x - x, d.z - z)
      if (d.group) d.group.visible = far < d.far
      const want = far < 2.7 + d.w * 0.5 && !flying && abs(y - d.y) < 2.4
      if (want !== !!d.set) {
        d.set = +want
        awake.add(d)
        foley('door', { gain: want ? 0.8 : 0.5, rate: d.w > 2.4 ? 0.72 : 1 })
      }
    }
    for (const d of awake) {
      d.swing = damp(d.swing, d.set, d.w > 2.4 ? 5 : 8, dt)
      if (abs(d.swing - d.set) < 0.002) {
        d.swing = d.set
        awake.delete(d)
      }
      if (d.group) for (const [hinge, s] of d.parts) hinge.rotation.y = -s * d.swing * 1.7
      else if (d.slot >= 0) {
        const { mesh } = sets.get(d.style)
        mesh.setMatrixAt(d.slot, hung(d))
        mesh.instanceMatrix.needsUpdate = true
      }
    }
  }
  return { update, all }
}
