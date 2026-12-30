import * as T from 'three/webgpu'
import { veils } from './energy.js'

const { cos, sin, PI } = Math
const tau = PI * 2
const yAxis = new T.Vector3(0, 1, 0)

// Transient props, weapon trails, paper, lightning and dolls are counted
// into shared buffers. No scene nodes or GPU allocations per impact.
export function ink(scene) {
  const root = new T.Group()
  root.name = 'Story effects'
  scene.add(root)
  const air = veils(root)
  const solid = new T.MeshStandardNodeMaterial({ roughness: 0.66, metalness: 0.16 })
  const enamel = new T.MeshBasicNodeMaterial()
  const veil = new T.MeshBasicNodeMaterial({
    opacity: 0.23, depthWrite: false, transparent: true, side: T.DoubleSide, forceSinglePass: true,
  })
  const glow = new T.MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, opacity: 0.72, blending: T.AdditiveBlending,
  })
  const batches = []
  function batch(g, m, cap) {
    const o = new T.InstancedMesh(g, m, cap)
    o.count = 0
    o.frustumCulled = false
    o.setColorAt(0, new T.Color())
    o.instanceColor.setUsage(T.DynamicDrawUsage)
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.renderOrder = m === glow ? 4 : m === veil ? 3 : 0
    batches.push(o)
    root.add(o)
    return o
  }
  const blocks = batch(new T.BoxGeometry(), solid, 652)
  const shard = batch(new T.OctahedronGeometry(), solid, 764)
  const studs = batch(new T.SphereGeometry(1, 8, 6), solid, 362)
  const glints = batch(new T.OctahedronGeometry(), glow, 824)
  const stick = batch(new T.CylinderGeometry(1, 1, 1, 6), enamel, 514)
  const rods = batch(new T.CylinderGeometry(0.85, 1, 1, 7), solid, 1140)
  const bolt = batch(new T.CylinderGeometry(0.74, 1, 1, 5), glow, 592)
  const ring = batch(new T.TorusGeometry(1, 0.024, 6, 56), enamel, 82)
  const hollow = batch(new T.TorusGeometry(1, 0.092, 8, 36), solid, 69)
  const circles = batch(new T.CircleGeometry(1, 48), veil, 48)
  const panels = batch(new T.PlaneGeometry(), veil, 53)
  const flares = batch(new T.SphereGeometry(1, 24, 14), glow, 29)
  const hilite = batch(new T.BoxGeometry(), enamel, 296)

  const piece = new T.Object3D(), delta = new T.Vector3(), color = new T.Color()
  function write(o, c, radiant = 1) {
    if (o.count >= o.instanceMatrix.count) return
    piece.updateMatrix()
    o.setMatrixAt(o.count, piece.matrix)
    o.setColorAt(o.count++, color.set(c).multiplyScalar(radiant))
  }
  function pieceAt(o, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, radiant = 1) {
    piece.position.set(x, y, z)
    piece.rotation.set(rx, ry, rz, 'YXZ')
    piece.scale.set(sx, sy, sz)
    write(o, c, radiant)
  }
  const box = (...p) => pieceAt(blocks, ...p)
  const lit = (...p) => pieceAt(hilite, ...p)
  const fleck = (...p) => pieceAt(shard, ...p)
  const spark = (...p) => pieceAt(glints, ...p)
  const ball = (...p) => pieceAt(studs, ...p)
  const glowAt = (...p) => pieceAt(flares, ...p)
  const band = (c, x, y, z, r, angle = PI / 2, turn = 0, w = r) =>
    pieceAt(ring, c, x, y, z, r, w, r, angle, turn, 0, 1.36)
  const hoop = (c, x, y, z, r, angle = PI / 2, turn = 0) =>
    pieceAt(hollow, c, x, y, z, r, r, r, angle, turn)
  const pool = (c, x, y, z, r) => pieceAt(circles, c, x, y, z, r, r, r, -PI / 2)
  const plane = (c, x, y, z, w, h, turn) => pieceAt(panels, c, x, y, z, w, h, 1, -PI / 2, turn)
  function segment(o, c, r, x, y, z, u, v, w) {
    delta.set(u - x, v - y, w - z)
    const len = delta.length()
    if (len < 0.0001) return
    piece.position.set((x + u) * 0.5, (y + v) * 0.5, (z + w) * 0.5)
    piece.scale.set(r, len * 1.08, r)
    piece.quaternion.setFromUnitVectors(yAxis, delta.multiplyScalar(1 / len))
    write(o, c, o === bolt ? 3.4 : o === stick ? 1.24 : 1)
  }
  const beam = (...p) => segment(stick, ...p)
  const ray = (...p) => segment(bolt, ...p)
  const shaft = (...p) => segment(rods, ...p)
  function flash(x, y, z, t, n = 29, c = 0xbeeaff) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.398, k = (i % 6 + 3) / 7, length = k * (0.21 + 2.17 * t)
      const s = 0.086 * k * (1 - t)
      spark(c, x + sin(a) * length, y + sin(i * 7.915) * length - t * t, z + cos(a) * length,
        s * 0.37, s * 2.79, s, t * 2.92 - a, a)
    }
  }
  function lightning(x, y, z, u, v, w, t, scale = 1) {
    let px = x, py = y, pz = z
    for (let i = 1; i <= 12; i++) {
      const a = i / 12, phase = Math.floor(t * 13) + i * 14.8
      const s = scale * (i === 12 ? 0 : 1)
      const dx = x + (u - x) * a + 0.84 * s * cos(phase * 3.6)
      const dy = y + (v - y) * a - s * sin(phase * 8.7) * 0.37
      const dz = z + (w - z) * a + 0.7 * s * sin(phase * 1.71)
      ray(0x448eff, 0.131 * scale, px, py, pz, dx, dy, dz)
      beam(0xe7ffff, 0.044 * scale, px, py, pz, dx, dy, dz)
      if (i % 4 === 1) ray(0x7acfff, 0.036 * scale, px, py, pz, dx + s * 1.81, dy - s * 1.33, dz - s * 1.42)
      px = dx; py = dy; pz = dz
    }
  }
  function sigil(x, y, z, r, c, t) {
    band(c, x, y, z, r)
    band(c, x, y + 0.017, z, r * 0.82)
    for (let i = 0; i < 8; i++) {
      const a = i * tau / 8 + t * 0.42, u = sin(a) * r, v = cos(a) * r
      lit(c, x + u * 0.91, y + 0.021, z + v * 0.91, 0.068 * r, 0.016, 0.25 * r, 0, a)
      beam(c, 0.013 * r, x + u * 0.78, y + 0.023, z + v * 0.78,
        x - v * 0.78, y + 0.023, z + u * 0.78)
    }
  }
  function start(t) {
    air.begin(t)
    for (const o of batches) o.count = 0
  }
  function end() {
    for (const o of batches) {
      o.visible = !!o.count
      if (!o.count) continue
      for (const a of [o.instanceMatrix, o.instanceColor]) {
        a.clearUpdateRanges()
        a.addUpdateRange(0, o.count * a.itemSize)
        a.needsUpdate = true
      }
    }
  }
  function dispose() {
    root.removeFromParent()
    air.dispose()
    for (const o of batches) {
      o.dispose()
      o.geometry.dispose()
    }
    for (const m of [enamel, glow, veil, solid]) m.dispose()
  }
  return { start, end, dispose, root, box, lit, fleck, spark, ball, glowAt, band, hoop, pool, plane,
    shaft, beam, ray, flash, lightning, sigil, portal: air.portal, sandFront: air.sandFront, dome: air.dome }
}
