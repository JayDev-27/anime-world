import * as T from 'three'
import { relief } from './basin.js'

const width = 256
export function sandTile(tx, tz) {
  const g = new T.PlaneGeometry(width, width, 32, 32).rotateX(-Math.PI / 2)
  const p = g.attributes.position
  const colors = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
  const sand = new T.Color(0xe3bb87)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + width * (tx + 0.5),
      z = p.getZ(i) + width * (tz + 0.5)
    const y = relief(x, z)
    p.setXYZ(i, x, y - 0.014, z)
    const light = 1 + 0.045 * Math.sin(x * 0.04 + z * 0.03) + y * 0.01
    colors.setXYZ(i, sand.r * light, sand.g * light, sand.b * light)
  }
  g.setAttribute('color', colors)
  g.computeVertexNormals()
  // Boundary vertices use the same two-sided gradient on adjacent tiles.
  for (let i = 0; i < p.count; i++) {
    if (i % 33 !== 0 && i % 33 !== 32 && i >= 33 && i < p.count - 33) continue
    const x = p.getX(i),
      z = p.getZ(i)
    const n = new T.Vector3(
      relief(x - 8, z) - relief(x + 8, z),
      16,
      relief(x, z - 8) - relief(x, z + 8),
    ).normalize()
    g.attributes.normal.setXYZ(i, n.x, n.y, n.z)
  }
  return g
}
export function frontier(scene, finish) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true })
  finish({ material: mat })
  const active = new Map()
  let previous = ''
  let prefetch = []
  function add(tx, tz) {
    const id = tx + ',' + tz
    if (active.has(id)) return
    const mesh = new T.Mesh(sandTile(tx, tz), mat)
    mesh.userData = { tx, tz }
    mesh.receiveShadow = true
    scene.add(mesh)
    active.set(id, mesh)
  }
  return (camera) => {
    const cx = Math.floor(camera.position.x / width),
      cz = Math.floor(camera.position.z / width)
    const radius = scene.fog.density < 0.0019 ? 13 : 6
    const key = [cx, cz, radius].join()
    if (key !== previous) {
      prefetch = []
      previous = key
      const reach = radius + 2
      for (const [id, m] of active) {
        if (Math.hypot(m.userData.tx - cx, m.userData.tz - cz) > reach) {
          scene.remove(m)
          m.geometry.dispose()
          active.delete(id)
        }
      }
      for (let tx = cx - reach; tx <= cx + reach; tx++)
        for (let tz = cz - reach; tz <= cz + reach; tz++) {
          const d = Math.hypot(tx - cx, tz - cz)
          // The walkable core is always available, including after teleport.
          if (d <= 6.5) add(tx, tz)
          else if (d <= reach && !active.has(tx + ',' + tz))
            prefetch.push({ tx, tz, d })
        }
      prefetch.sort((a, b) => b.d - a.d)
    }
    // Unveil the long flight view as its rings arrive. Never draw an open edge.
    const budget = radius === 6 ? 1 : 6
    for (let i = 0; i < budget && prefetch.length; i++) {
      const { tx, tz } = prefetch.pop()
      add(tx, tz)
    }
    if (prefetch.length && radius > 6) {
      const safe = (prefetch.at(-1).d - Math.SQRT2) * width
      if (safe < 3200)
        scene.fog.density = Math.max(scene.fog.density, 2.64 / safe)
    }
  }
}
