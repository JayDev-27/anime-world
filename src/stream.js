import { Group, Mesh, MeshLambertMaterial } from 'three'
import { forestAssets } from './forest.js'
import { terrainTile, tileSize } from './terrain.js'
import { seed } from './valley.js'

export const radius = 3

function cell({ x, z }) {
  return [Math.floor(x / tileSize), Math.floor(z / tileSize)]
}

function layout([cx, cz]) {
  const result = new Map()
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const tx = cx + dx
      const tz = cz + dz
      const lod = Math.max(0, Math.max(Math.abs(dx), Math.abs(dz)) - 1)
      result.set(`${tx},${tz}/${lod}`, { tx, tz, lod })
    }
  }
  return result
}

export function createStream(scene, worldSeed = seed) {
  const ground = new MeshLambertMaterial({ vertexColors: true })
  const forest = forestAssets()
  const tiles = new Map()
  const stats = { built: 0, released: 0, prefetched: 0, hits: 0, misses: 0 }
  let active = new Map()
  let queue = []
  let plan = ''
  let closed = false

  function build(key, { tx, tz, lod }) {
    const group = new Group()
    group.name = key
    const surface = new Mesh(terrainTile(tx, tz, lod, worldSeed), ground)
    surface.receiveShadow = true
    group.add(surface)
    forest.scatter(group, tx, tz, lod, worldSeed)
    tiles.set(key, group)
    stats.built++
    return group
  }

  function release(key, group) {
    group.removeFromParent()
    for (const mesh of group.children) {
      if (mesh.isInstancedMesh) mesh.dispose()
      else mesh.geometry.dispose()
    }
    tiles.delete(key)
    stats.released++
  }

  // Replan only when an actual or predicted tile changes. No timers or promises
  // survive a turn. Pending work is replaced before any more tiles are built.
  function update(position, ...predictions) {
    if (closed) throw new Error('Terrain stream has been disposed')
    const cells = [position, ...predictions].map(cell)
    const next = cells.join(';')
    if (next !== plan) {
      const visible = layout(cells[0])
      const wanted = new Map(visible)
      for (const future of cells.slice(1)) {
        if (future[0] === cells[0][0] && future[1] === cells[0][1]) continue
        for (const [key, spec] of layout(future)) wanted.set(key, spec)
      }

      // Fast travel still fills the entire window in the same frame. Prepared
      // groups are detached until activation, so two LODs never draw together.
      for (const [key, spec] of visible) {
        if (active.has(key)) continue
        let group = tiles.get(key)
        if (group) stats.hits++
        else {
          if (plan) stats.misses++
          group = build(key, spec)
        }
        scene.add(group)
      }
      for (const [key, group] of tiles) {
        if (!wanted.has(key)) release(key, group)
        else if (!visible.has(key)) group.removeFromParent()
      }
      active = visible
      queue = [...wanted].filter(([key]) => !tiles.has(key))
      plan = next
    }
    // A fixed work limit prevents the whole leading strip landing in one frame.
    for (let i = 0; i < 2 && queue.length; i++) {
      const [key, spec] = queue.shift()
      build(key, spec)
      stats.prefetched++
    }
  }

  function snapshot() {
    return { ...stats, active: active.size, ready: tiles.size - active.size, pending: queue.length }
  }

  function dispose() {
    if (closed) return
    closed = true
    for (const [key, group] of tiles) release(key, group)
    active.clear()
    queue = []
    forest.dispose()
    ground.dispose()
  }
  function surfaceAt(tx, tz) {
    for (let lod = 0; lod < radius; lod++) {
      const key = `${tx},${tz}/${lod}`
      if (active.has(key)) return tiles.get(key).children[0].geometry
    }
  }

  return { update, snapshot, surfaceAt, dispose }
}
