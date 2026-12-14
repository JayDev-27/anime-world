import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { tileSize } from './terrain.js'
import { heightAt, randomAt, riverX, trailX } from './valley.js'

// Combine the trunk and tiers once. Each tile only owns its instance buffers.
function combine(parts) {
  const shapes = parts.map(([shape, tint]) => {
    const color = new T.Color(tint)
    const colors = new Float32Array(shape.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
    shape.setAttribute('color', new T.BufferAttribute(colors, 3))
    return shape
  })
  const merged = mergeGeometries(shapes)
  for (const shape of shapes) shape.dispose()
  return merged
}

export function forestAssets() {
  const pine = combine([
    [new T.CylinderGeometry(0.016, 0.031, 0.62, 6).translate(0, 0.19, 0), 0x805449],
    [new T.ConeGeometry(0.256, 0.45, 8).translate(0, 0.45, 0), 0x215348],
    [new T.ConeGeometry(0.211, 0.45, 8).translate(0, 0.625, 0), 0x377650],
    [new T.ConeGeometry(0.148, 0.37, 8).translate(0, 0.815, 0), 0x609342]
  ])
  const stone = new T.DodecahedronGeometry(0.5)
  const maple = combine([
    [new T.CylinderGeometry(0.017, 0.05, 0.8, 6).toNonIndexed().translate(0, 0.25, 0), 0x704239],
    [new T.DodecahedronGeometry(0.32).translate(-0.15, 0.65, 0.1), 0xe35428],
    [new T.DodecahedronGeometry(0.29).translate(0.17, 0.7, -0.06), 0xf08126],
    [new T.DodecahedronGeometry(0.26).translate(0.08, 0.84, 0.14), 0xfcab31]
  ])
  const tuft = combine([
    [new T.ConeGeometry(0.14, 0.65, 4).rotateZ(0.45).translate(-0.16, 0.24, 0), 0x86a337],
    [new T.ConeGeometry(0.12, 0.83, 4).translate(0, 0.32, 0.02), 0x648435],
    [new T.ConeGeometry(0.12, 0.61, 4).rotateZ(-0.64).translate(0.18, 0.19, 0), 0xacc938]
  ])
  const foliage = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  const earth = new T.MeshLambertMaterial({ flatShading: true })
  const model = new T.Object3D()
  const color = new T.Color()

  function scatter(group, tx, tz, lod, seed) {
    const trees = []
    const maples = []
    const rocks = []
    const grass = []
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const u = tx * 8 + i
        const v = tz * 8 + j
        const roll = salt => randomAt(u, v, seed + salt)
        const x = u * tileSize / 8 + 0.4 + 3.2 * roll(1)
        const z = v * tileSize / 8 + 0.4 + 3.2 * roll(2)
        if (Math.abs(x) < 23 && Math.abs(z) < 31) continue
        const bank = Math.abs(x - riverX(-z))
        const path = Math.abs(x - trailX(-z))
        const y = heightAt(x, z, seed)
        const clearing = Math.hypot(x - 64, z + 178)
        if (bank < 4.4 || clearing < 8 || (z < -25 && z > -183 && path < 4.5)) continue
        const density = y > 21 ? 0.17 : bank < 14 ? 0.16 : 0.72
        const lookout = x > 23 && x < 64 && Math.abs(z + 178) < 17
        if (roll(3) < density && clearing > 13 && !lookout && bank > 8) {
          const h = 5.5 + roll(4) * 7.5
          const w = Math.min(10, h * (0.73 + 0.42 * roll(5)))
          if (roll(12) < 0.17) maples.push([x, y, z, w * 0.83, h * 0.63, w * 0.83, roll(6), roll(7)])
          else trees.push([x, y, z, w, h, w, roll(6), roll(7)])
        } else if (roll(8) < 0.36 || bank < 7.2) {
          const d = 0.45 + roll(9) * (y > 16 ? 3.6 : 1.8)
          rocks.push([x, y - 0.12, z, d * 1.24, d * 0.83, d, roll(10), roll(11)])
        }
      }
    }

    // Keep the path readable even when it turns across the grid.
    if (lod === 0) {
      for (let n = -tz * tileSize; n > -(tz + 1) * tileSize; n -= 0.5) {
        if (n < 30 || n > 180) continue
        for (const side of [-1, 1]) {
          const roll = salt => randomAt(n * 2, side, seed + salt)
          const x = trailX(n) + side * (1.9 + roll(15) * 2)
          if (Math.floor(x / tileSize) !== tx) continue
          const h = 0.4 + roll(16) * 0.6
          grass.push([x, heightAt(x, -n, seed), -n, h, h, h, roll(17), roll(18)])
        }
      }
    }

    function batch(entries, geometry, material) {
      if (!entries.length) return
      const mesh = new T.InstancedMesh(geometry, material, entries.length)
      entries.forEach(([x, y, z, w, h, d, rotation, tint], i) => {
        model.position.set(x, y, z)
        model.scale.set(w, h, d)
        model.rotation.y = rotation * 6.28
        model.updateMatrix()
        mesh.setMatrixAt(i, model.matrix)
        if (geometry === pine) color.setRGB(0.6 + tint * 0.9, 0.72 + tint * 0.53, 1.2 - tint * 0.75)
        else if (geometry === stone) color.setHex(tint > 0.5 ? 0x75796b : 0x979585)
        else color.setRGB(1, 0.6 + tint * 0.62, 0.7 + 0.4 * tint)
        mesh.setColorAt(i, color)
      })
      mesh.castShadow = lod === 0
      mesh.receiveShadow = true
      group.add(mesh)
    }
    batch(trees, pine, foliage)
    batch(maples, maple, foliage)
    batch(grass, tuft, foliage)
    if (lod < 2) batch(rocks, stone, earth)
  }

  function dispose() {
    for (const item of [pine, maple, tuft, stone, foliage, earth]) item.dispose()
  }
  return { scatter, dispose }
}
