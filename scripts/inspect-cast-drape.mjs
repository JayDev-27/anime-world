// Project the skinned costume along the chest's forward axis. This catches
// hair disappearing behind moving coats and wings. A high value also occurs
// for an intentional tuck into a scarf, so inspect the matching turntable.
import { Matrix4, Vector3 } from 'three/webgpu'
import { argv } from 'node:process'
import console from 'node:console'
import { galleries, loadCast } from '../src/shared/cast/roster.js'

const support = new Set(['Chest', 'Hips', 'Mantle', 'HemBack', 'KneeBack'])
const bin = (v) => Math.floor(v * 32)
const key = (x, y) => x + y * 1024

function rearSurface(vertices, triangles) {
  const bins = new Map()
  for (let i = 0; i < triangles.length; i += 3) {
    const a = vertices[triangles[i]], b = vertices[triangles[i + 1]], c = vertices[triangles[i + 2]]
    if (!a || !b || !c) continue
    const ax = a.x - c.x, ay = a.y - c.y, bx = b.x - c.x, by = b.y - c.y
    const det = ax * by - ay * bx
    if (Math.abs(det) < 1e-10) continue
    const face = { a, b, c, ax, ay, bx, by, det }
    const right = bin(Math.max(a.x, b.x, c.x)), top = bin(Math.max(a.y, b.y, c.y))
    for (let x = bin(Math.min(a.x, b.x, c.x)); x <= right; x++) {
      for (let y = bin(Math.min(a.y, b.y, c.y)); y <= top; y++) {
        const k = key(x, y)
        if (!bins.has(k)) bins.set(k, [])
        bins.get(k).push(face)
      }
    }
  }
  return (p) => {
    const list = bins.get(key(bin(p.x), bin(p.y)))
    let depth = Infinity
    if (list) for (const { a, b, c, ax, ay, bx, by, det } of list) {
      const dx = p.x - c.x, dy = p.y - c.y
      const u = (by * dx - bx * dy) / det, v = (ax * dy - ay * dx) / det
      if (u < 0 || v < 0 || u + v > 1) continue
      depth = Math.min(depth, u * a.z + v * b.z + (1 - u - v) * c.z)
    }
    return depth
  }
}

export function drapeSamples(model, drop = 0.176) {
  const mesh = model.actor.getObjectByName('Costume')
  const { position, uv, skinIndex } = mesh.geometry.attributes
  const bones = mesh.skeleton.bones
  const eye = model.eye / model.size
  const coat = [], hair = []
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i), z = position.getZ(i)
    if (y < 0.6 || y > eye - 0.045 || z > -0.03) continue
    if (uv.getX(i) < -1 && y < eye - drop && z < -0.084) hair.push(i)
    if (uv.getX(i) === 0 && support.has(bones[skinIndex.getX(i)].name)) coat.push(i)
  }
  if (!hair.length) return []
  const samples = []
  for (const [pose, steps, speed, spin, air] of [
    ['rest', 0, 0, 0], ['walk', 25, 2.45, 0], ['run', 26, 8.5, 0], ['left', 19, 7.5, -4],
    ['right', 32, 7.5, 4], ['jump', 18, 6, 0, true], ['land', 8, 0, 0], ['settle', 70, 0, 0],
  ]) {
    for (let i = 1; i <= steps; i++) {
      model.actor.rotation.y += spin / 60
      model.animate(1 / 60, speed, !!air, -1, { land: pose === 'land' ? i / 60 : 0 })
    }
    model.actor.updateMatrixWorld(true)
    const toBody = new Matrix4().copy(model.rig.body.matrixWorld).invert().multiply(mesh.matrixWorld)
    const loc = (i, p) => mesh.getVertexPosition(i, p).applyMatrix4(toBody)
    const vertices = new Array(position.count)
    for (const i of coat) vertices[i] = loc(i, new Vector3())
    const depth = rearSurface(vertices, mesh.geometry.index.array)
    const p = new Vector3()
    let hidden = 0, deepest = -Infinity, checked = 0
    for (const i of hair) {
      loc(i, p)
      const mm = (p.z - depth(p)) * 1000
      if (!Number.isFinite(mm)) continue
      deepest = Math.max(deepest, mm)
      if (mm > 3) hidden++
      checked++
    }
    samples.push({ pose, hidden, checked, deepest })
  }
  return samples
}

if (import.meta.main) {
  const selected = argv.slice(2)
  for (const { id } of galleries) {
    const { cast, create } = await loadCast(id)
    for (const d of cast) {
      if (d.creature || (selected.length && !selected.includes(d.id))) continue
      const model = create(d.id, false, true)
      try {
        const samples = drapeSamples(model)
        if (samples.length) console.log(d.id, ...samples.map(({ pose, hidden, checked, deepest }) =>
          pose + '=' + (checked ? (hidden * 100 / checked).toFixed(1) + '%/' + Math.round(deepest) : '—')))
      } finally {
        model.dispose()
      }
    }
  }
}
