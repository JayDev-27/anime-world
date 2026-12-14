import { rooms, homes, furniture, stairBase, stairTop, riser, stepDepth, eave, pitch, cap } from './districts.js'

export const eyeHeight = 1.6
export const walkSpeed = 3.4
const radius = 0.3
const obstacles = rooms.flatMap(furniture)
const lane = 1.53
const bridge = 1.555

export const starts = [
  { id: 'market', name: 'Market lane', x: 9.2, z: 5.7, yaw: 0.33, pitch: 0 },
  { id: 'tea', name: 'Tea house', x: 13.7, z: -0.35, yaw: 1.89, pitch: -0.19 },
  { id: 'pottery', name: 'Pottery', x: 13.7, z: 8.45, yaw: 1.31, pitch: -0.18 },
  { id: 'bridge', name: 'River bridge', x: 1.5, z: 0, yaw: -0.49, pitch: 0.12 },
  { id: 'court', name: 'Training yard', x: -10.3, z: 0, yaw: -1.41, pitch: -0.12 },
  { id: 'stairs', name: 'Back stair', x: 21, z: -29.6, yaw: Math.PI, pitch: 0.23 },
  { id: 'roofs', name: 'Roof walk', x: 16, z: -7.1, yaw: -0.55, pitch: -0.16 }
]

// Walkable centres, inset from walls, rails and drops. The stair and ridge
// have separate footprints so walking below an overhang never snaps upward.
export function floorAt(x, z) {
  const bank = Math.abs(x)
  if (bank <= 8.5 && Math.abs(z) <= 1.08) return bridge
  if (x >= 7.85 && x <= 21.7 && z >= -30.75 && z <= -28) return stairBase
  if (x >= 20.38 && x <= 21.62 && z > -28 && z < -16) {
    return stairBase + Math.ceil((z + 28) / stepDepth) * riser
  }
  if (x >= 19.45 && x <= 21.62 && z >= (x < 20.38 ? -15.62 : -16) && z <= -14.35) return stairTop
  const crossing = Math.abs(z + 12) <= 0.62 || Math.abs(z + 20) <= 0.62
  if (crossing && Math.abs(x - 16) <= 0.73) return cap
  if (x >= 12.55 && x <= 19.45 && homes.some(c => Math.abs(z - c) <= 3.52)) {
    const dx = Math.abs(x - 16)
    // The two lower bearers double as steps when approaching from the eaves.
    if (crossing && dx < 1.4) return cap - (dx < 1.05 ? 0.22 : 0.44)
    return dx < 0.21 ? cap : eave + (3.8 - dx) * pitch
  }
  if (x >= -20.4 && x <= -10 && Math.abs(z) <= 3.95) return 1.57
  const insideRail = Math.abs(z) < 1.93 ? 8.5 : 8
  if (x <= -insideRail && x >= -11.38 && Math.abs(z) <= 27.4) return lane
  if (x >= insideRail && x <= 11.38 && z >= -28 && z <= 27.4) return lane
  for (const room of rooms) {
    const offset = Math.abs(z - room.z)
    if (x < 11.38 || x > 18.5 || offset > 2.73) continue
    if (x < 13.56 && offset > 0.72) continue
    if (obstacles.some(o => Math.abs(x - o.x) < o.w / 2 + radius && Math.abs(z - o.z) < o.d / 2 + radius)) continue
    return x < 12.25 ? lane : 1.62
  }
  return null
}

export function spawn(id) {
  const start = starts.find(s => s.id === id) ?? starts[0]
  return { ...start, y: floorAt(start.x, start.z) }
}

export function district({ x, y, z }) {
  if (x > 19.45 || z <= -28) return 'Back stair'
  if (y > 6) return 'Roof walk'
  if (Math.abs(x) <= 8.5 && Math.abs(z) <= 1.08) return 'River bridge'
  if (x <= -10 && Math.abs(z) <= 3.95) return 'Training yard'
  if (x < 0) return 'West bank'
  if (z < -4) return 'Cedar row'
  if (x >= 13) return rooms.find(r => Math.abs(z - r.z) < 3)?.name
  return 'Market lane'
}

function attempt(pose, x, z) {
  const y = floorAt(x, z)
  if (y === null || Math.abs(y - pose.y) > 0.24) return
  pose.x = x
  pose.z = z
  pose.y = y
}

// Short, axis-separated steps slide along a blocked face, even after a slow frame.
export function move(pose, dx, dz) {
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.08)
  for (let i = 0; i < steps; i++) {
    attempt(pose, pose.x + dx / steps, pose.z)
    attempt(pose, pose.x, pose.z + dz / steps)
  }
}
