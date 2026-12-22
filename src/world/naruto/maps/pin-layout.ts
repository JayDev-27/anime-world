type Point = { x: number; z: number }
type Group<P> = { anchor: P; members: P[] }

// Distances are in display pixels. Keep the first pin at its real street
// coordinate. A stable ordering means panning never reshuffles the groups.
export function pinGroups<P extends Point>(pins: readonly P[], unit: number, zoom: number) {
  const groups: Group<P>[] = []
  const gap = (unit > 1.1 ? 34 : 41) * unit
  for (const pin of pins) {
    let nearest: Group<P> | undefined
    let best = gap * gap
    if (zoom < 6)
      for (const group of groups) {
        const dx = pin.x - group.anchor.x,
          dz = pin.z - group.anchor.z
        const d = dx * dx + dz * dz
        if (d < best) {
          nearest = group
          best = d
        }
      }
    if (nearest) nearest.members.push(pin)
    else groups.push({ anchor: pin, members: [pin] })
  }
  return groups
}

export function expandGroup(pins: readonly Point[], level: number) {
  let minX = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxZ = -Infinity
  for (const { x, z } of pins) {
    minX = Math.min(x, minX)
    maxX = Math.max(x, maxX)
    minZ = Math.min(z, minZ)
    maxZ = Math.max(z, maxZ)
  }
  return [(maxX + minX) / 2, (maxZ + minZ) / 2, Math.min(6, level * 2.35)]
}
