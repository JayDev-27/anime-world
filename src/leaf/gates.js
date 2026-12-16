import { portalAt, portals } from './exam-ground.js'
import { Group, InstancedMesh, Object3D, Color } from 'three'
import { workshop } from './build.js'

// Progress drives both the visual pivots and the swept panel segments.
export function gateMotion() {
  const gates = [
    {
      residence: true,
      x: 0,
      z: -50.38,
      width: 4,
      travel: 0.98,
      trigger: 10.8,
      progress: 0,
      sliding: true,
    },
    { x: 0, z: 54, width: 6, travel: 1.45, trigger: 16, progress: 0 },
    { x: 133, z: 79, width: 5.18, travel: 1.1, trigger: 11.8, progress: 0, sliding: true },
  ]
  const ring = portals.map((p) => ({ ...p, open: 0, progress: 0 }))
  function advance(dt, pos) {
    for (const p of ring) {
      if (!p.i) continue
      const near = pos && (pos.x - p.x) ** 2 + (pos.z - p.z) ** 2 < (p.progress ? 134 : 101)
      p.progress = Math.max(0, Math.min(1, p.progress + dt * (near ? 1.21 : -0.84)))
      p.open = p.progress * p.progress * (3 - 2 * p.progress)
    }
    for (const g of gates) {
      const extra = g.progress > 0 ? 2 : 0
      const near =
        pos && Math.abs(pos.x - g.x) < 10 + extra && Math.abs(pos.z - g.z) < g.trigger + extra
      g.progress = Math.max(0, Math.min(1, g.progress + (dt * (near ? 1 : -0.75)) / g.travel))
      g.open = g.progress ** 2 * (3 - 2 * g.progress)
      g.angle = (g.open * Math.PI) / 2
    }
  }
  function clear(x, z) {
    if (z > 78) {
      const p = ring[portalAt(x, z).i]
      const dx = x - p.x,
        dz = z - p.z
      if (
        p.i &&
        Math.abs(dx * p.dx + dz * p.dz) < 0.52 &&
        Math.abs(dx * p.dz - dz * p.dx) >= p.open * 2.56 - 0.35
      )
        return false
    }
    for (const g of gates) {
      const dx = Math.abs(x - g.x),
        dz = z - g.z
      if (dx > 6.5 || dz < -0.75 || dz > 6.75) continue
      if (g.sliding) {
        if (Math.abs(dz) < 0.53 && dx >= g.open * g.width - 0.39) return false
      } else {
        const a = Math.cos(g.angle),
          b = Math.sin(g.angle)
        const t = Math.min(g.width, Math.max(0, (g.width - dx) * a + dz * b))
        if (Math.hypot(g.width - dx - a * t, dz - b * t) < 0.71) return false
      }
    }
    return true
  }
  advance(0, null)
  return { gates, ring, advance, clear }
}

function mainLeaf(b, paint, s) {
  const { box, part } = b
  const iron = 0x193b36,
    brass = 0xba8a46
  for (let i = 0; i < 12; i++)
    box(
      [0x267a6c, 0x277f72, 0x238477][i % 3],
      -s * (i + 0.5) * 0.5,
      4.84,
      0,
      0.494,
      9.62,
      0.49,
      'wood',
    )
  for (const f of [-1, 1]) {
    for (const y of [0.36, 4.57, 9.34]) {
      box(iron, -s * 3, y, f * 0.27, 5.98, 0.38, 0.145, 'metal')
      for (let i = 0; i < 8; i++)
        part('ball', 'metal', brass, -s * (0.34 + i * 0.76), y, f * 0.352, 0.157, 0.157, 0.077)
      b.drum(brass, 0, y, 0, 0.39, 0.5, 'metal')
    }
    for (const x of [0.18, 5.85]) box(0x18584f, -s * x, 4.84, f * 0.26, 0.27, 9.6, 0.131, 'wood')
    const sign = paint(
      s < 0 ? 'あ' : 'ん',
      -s * 3,
      6.88,
      f * 0.254,
      3.87,
      3.87,
      f > 0 ? 0 : Math.PI,
      '#b53421',
      '#26796b',
    )
    b.scene.add(sign)
    box(iron, -s * 5.33, 2.27, f * 0.26, 0.52, 0.66, 0.13, 'metal', 0, 0, 0.785)
    part('ball', 'metal', brass, -s * 5.33, 2.26, f * 0.39, 0.23, 0.23, 0.31)
    for (let i = 0; i < 16; i++) {
      const arc = (i * Math.PI) / 8
      box(
        brass,
        -s * 5.33 + 0.22 * Math.sin(arc),
        2.04 + 0.22 * Math.cos(arc),
        f * 0.47,
        0.104,
        0.055,
        0.066,
        'metal',
        0,
        0,
        -arc,
      )
    }
  }
}
function officeLeaf(b, s) {
  const { box, part } = b
  for (let j = 0; j < 10; j++)
    box(j % 2 ? 0x62231a : 0x722b1d, s * (j + 0.5) * 0.4, 3.89, 0, 0.396, 5.69, 0.24, 'wood')
  for (const f of [-1, 1]) {
    for (const y of [1.3, 2, 5.8, 6.52]) {
      box(0x4e3226, s * 2, y, 0.13 * f, 3.94, 0.23, 0.084, 'metal')
      for (let j = 0; j < 6; j++)
        part('ball', 'metal', 0xedb94d, s * (0.61 + j * 0.58), y, f * 0.19, 0.125, 0.125, 0.125)
    }
    box(0xd69248, s * 0.139, 3.89, f * 0.132, 0.17, 5.67, 0.09, 'metal')
    box(0xb69356, s * 0.69, 3.94, f * 0.167, 0.46, 0.46, 0.13, 'metal', 0, 0, 0.78)
    box(0xe4aa52, s * 0.56, 2.45, f * 0.22, 0.114, 0.68, 0.13, 'metal')
  }
}
function forestLeaf(b, s) {
  const iron = 0x344340
  for (let i = 0; i <= 4; i++)
    b.box(iron, s * (i * 1.26 + 0.07), 2.67, 0, 0.148, 5.3, 0.21, 'metal')
  for (const y of [0.17, 1.35, 4.09, 5.21]) b.box(iron, s * 2.59, y, 0, 5.18, 0.21, 0.21, 'metal')
  for (let i = -16; i < 16; i++) {
    const a = i * 0.32,
      from = Math.max(0, -a),
      to = Math.min(5.14, 5.14 - a)
    for (const d of [-1, 1]) {
      const p = (t) => [s * (t + 0.02), 2.69 + d * (t + a - 2.57), 0.019 * d]
      b.beam(0x889581, p(from), p(to), 0.032, 'metal')
    }
  }
  b.box(0xa1432c, s * 1.31, 2.75, 0, 2.43, 1.31, 0.16, 'wood')
  for (const d of [-1, 1]) b.box(0xf1c682, s * 1.31, 2.75, 0.09 * d, 1.12, 0.142, 0.044)
}
export function entrances(b, kit) {
  const motion = gateMotion()
  const leaves = motion.gates.flatMap((g) =>
    [-1, 1].map((s) => {
      const pivot = new Group()
      const batch = workshop(pivot, b)
      if (g.residence) officeLeaf(batch, s)
      else if (g.sliding) forestLeaf(batch, s)
      else mainLeaf(batch, kit.paint, s)
      batch.finish()
      for (const mesh of pivot.children) mesh.castShadow = false
      b.scene.add(pivot)
      return { g, s, pivot }
    }),
  )
  const panel = new InstancedMesh(b.shapes.box, b.mat.metal, (motion.ring.length - 1) * 6)
  panel.receiveShadow = true
  panel.frustumCulled = false
  b.scene.add(panel)
  const part = new Object3D()
  function update(dt, pos) {
    motion.advance(dt, pos)
    let changed = false
    for (const p of motion.ring) {
      if (!p.i || p.last === p.open) continue
      changed = true
      let j = (p.i - 1) * 6
      for (const s of [-1, 1]) {
        const u = s * (1.28 + p.open * 2.56)
        for (const y of [2.8, 1.15, 4.73]) {
          const main = y === 2.8
          part.position.set(p.x - u * p.dz, p.y + y, p.z + u * p.dx)
          part.rotation.y = -p.a
          part.scale.set(main ? 2.52 : 2.55, main ? 6.5 : 0.23, main ? 0.21 : 0.32)
          part.updateMatrix()
          panel.setMatrixAt(j, part.matrix)
          if (p.last === undefined) panel.setColorAt(j, new Color(main ? 0x3b4e4c : 0x293337))
          j++
        }
      }
      p.last = p.open
    }
    if (changed) panel.instanceMatrix.needsUpdate = true
    for (const { g, s, pivot } of leaves) {
      pivot.position.set(g.x + s * g.width * (g.sliding ? g.open : 1), 0, g.z)
      pivot.rotation.y = g.sliding ? 0 : s * g.angle
    }
  }
  update(0, null)
  return { ...motion, update }
}
