// Stable sampling by semantic slot. Rejected candidates do not change later lots.
export function seed(id) {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
export function local(a, u, v) {
  const c = Math.cos(a.yaw),
    s = Math.sin(a.yaw)
  return { x: a.x + c * u + s * v, z: a.z - s * u + c * v }
}
export function grid(size) {
  const chunks = new Map()
  const key = (x, z) => Math.floor(x / size) + ',' + Math.floor(z / size)
  function add(a) {
    const k = key(a.x, a.z)
    if (!chunks.has(k)) chunks.set(k, [])
    chunks.get(k).push(a)
    return k
  }
  function around(x, z, r) {
    const out = []
    for (
      let i = Math.floor((x - r) / size);
      i <= Math.floor((x + r) / size);
      i++
    )
      for (
        let j = Math.floor((z - r) / size);
        j <= Math.floor((z + r) / size);
        j++
      ) {
        const bucket = chunks.get(i + ',' + j)
        if (bucket) out.push(...bucket)
      }
    return out
  }
  return { chunks, key, add, around }
}
export function streets({ height, allowed, clear }) {
  const index = grid(5),
    tiles = grid(32),
    objects = [],
    ids = new Set()
  function place(a) {
    if (!allowed(a) || ids.has(a.id)) return false
    const { x, z, r } = a
    if (![x, z, r, a.yaw].every(Number.isFinite)) return false
    const base = height(x, z, a.category)
    if (!Number.isFinite(base)) return false
    if (r > 0) {
      if (!clear(a)) return false
      for (const [u, v] of [
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r],
      ]) {
        if (Math.abs(height(x + u, z + v) - base) > 0.08) return false
      }
      if (
        index
          .around(x, z, 5)
          .some((b) => Math.hypot(b.x - x, b.z - z) < r + b.r + 0.15)
      )
        return false
      index.add(a)
    }
    a.y = base + (a.lift || 0)
    a.chunk = tiles.add(a)
    objects.push(a)
    ids.add(a.id)
    return true
  }
  function nearby(x, z, r = 3) {
    return index
      .around(x, z, r)
      .filter((a) => (a.x - x) ** 2 + (a.z - z) ** 2 < r * r)
  }
  const blocked = (x, z, broken) =>
    nearby(x, z).some(
      (a) =>
        !broken?.has(a.building) &&
        (x - a.x) ** 2 + (z - a.z) ** 2 < (a.r + 0.24) ** 2,
    )
  return { place, objects, tiles, nearby, blocked }
}
