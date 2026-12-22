import { Box3, DynamicDrawUsage, Frustum, Matrix4, Vector3 } from 'three'

// Cull tiles from the existing ocean grid, including the irregular rim. The
// retained triangles share the original vertices and still use one draw.
// A stationary camera only animates shader uniforms, never uploads indices.
export function oceanTiles(surface) {
  const geometry = surface.geometry,
    index = geometry.index,
    pos = geometry.attributes.position
  const buckets = new Map(),
    v = new Vector3()
  const end = geometry.drawRange.count
  for (let i = 0; i < end; i += 3) {
    const a = index.array[i]
    const key = Math.floor(pos.getX(a) / 120) * 64 + Math.floor(pos.getY(a) / 120)
    let tile = buckets.get(key)
    if (!tile) {
      tile = { bounds: new Box3(), indices: [], visible: true }
      buckets.set(key, tile)
    }
    for (let j = i; j < i + 3; j++) {
      const vertex = index.array[j]
      tile.indices.push(vertex)
      tile.bounds.expandByPoint(v.fromBufferAttribute(pos, vertex))
    }
  }
  const tiles = Array.from(buckets.values())
  for (const tile of tiles) {
    tile.indices = new Uint32Array(tile.indices)
    tile.bounds.expandByScalar(0.4)
  }
  index.setUsage(DynamicDrawUsage)
  const clip = new Frustum(),
    m = new Matrix4()
  return (camera) => {
    camera.updateMatrixWorld()
    surface.updateMatrixWorld()
    clip.setFromProjectionMatrix(
      m
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .multiply(surface.matrixWorld),
      camera.coordinateSystem,
    )
    let dirty = false
    for (const tile of tiles) {
      const visible = clip.intersectsBox(tile.bounds)
      if (tile.visible !== visible) dirty = true
      tile.visible = visible
    }
    if (!dirty) return
    let offset = 0
    for (const tile of tiles) {
      if (!tile.visible) continue
      index.array.set(tile.indices, offset)
      offset += tile.indices.length
    }
    geometry.setDrawRange(0, offset)
    index.clearUpdateRanges()
    if (offset) index.addUpdateRange(0, offset)
    index.needsUpdate = true
  }
}
