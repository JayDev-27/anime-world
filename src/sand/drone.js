// The player pose is never used as the free camera's translation target.
export function flight(x = 0, y = 330, z = -57) {
  return { x, y, z }
}
export function fly(p, yaw, forward, right, rise, step) {
  const speed = step / Math.max(1, Math.hypot(forward, right, rise))
  p.x += speed * (right * Math.cos(yaw) - forward * Math.sin(yaw))
  p.z -= speed * (forward * Math.cos(yaw) + right * Math.sin(yaw))
  p.y = Math.max(0.2, Math.min(650, p.y + rise * speed))
}

// Repeatable QA angles. Positions use the same metre grid as the atlas.
export const views = [
  [0, 330, -57, 0, -0.74],
  [0, 8, 382, 0, -0.08],
  [0, 2, 156, 0, 0.14],
  [-17.45, 2, 30, 0, 0.03],
  [17.5, 2.05, 12, -Math.PI / 2, 0.24],
  [-9, 2, 362, Math.PI / 2, 0],
  [-46, 2, 362, Math.PI / 2, -0.12],
  [0, 3, 22, 0, 0.12],
  [0, 10, 2, 0, 0.24],
  [2.8, 2, 23, -Math.PI / 2, 0.09],
]
export const inspections = [
  [-11, 24, 37, 0, -0.7],
  [-11, 54, 44, 0, -1.16],
  [-11, 85, 44, 0, -1.32],
  [35, 12, 50, 0, -0.46],
  [-35, 10, 22, 0, -0.42],
  [-35, 4, -9, 0, -0.13],
  [35, 4, -9, 0, -0.13],
  [35, 18, -30, 0, -0.46],
  [-35, 18, -30, 0, -0.46],
  [35, 4, 22, 0, -0.13],
]
