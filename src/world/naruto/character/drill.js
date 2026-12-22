export const arts = [
  { name: 'Gale', charge: 0.46, speed: 31, radius: 0.8, color: 0x28dfff },
  { name: 'Flare', charge: 0.75, speed: 21, radius: 1.45, color: 0xff6926 },
]

// Sample from the body through the palm so even a point-blank cast stops at a wall.
export function trace(origin, direction, open, marks, radius) {
  for (let i = 1; i <= 150; i++) {
    const distance = i * 0.16
    const x = origin.x + direction.x * distance,
      z = origin.z + direction.z * distance
    if (!open(x, z)) return { distance: distance - 0.16 }
    const hit = marks.find((m) => Math.hypot(m.x - x, m.z - z) <= radius)
    if (hit) return { distance, hit }
  }
  return { distance: 24 }
}

export function lane(origin, direction, open) {
  const limit = trace(origin, direction, open, [], 0).distance
  if (limit < 6) return []
  const step = Math.min(4, (limit - 2) / 4)
  return [2, 3, 4].map((i) => ({
    x: origin.x + direction.x * step * i,
    z: origin.z + direction.z * step * i,
    y: origin.y + 1.45,
  }))
}

export function stance({ body, head, limbs }, age, charge) {
  const weight = Math.min(1, age / 0.18, Math.max(0, (charge + 0.46 - age) / 0.29))
  const push = Math.min(1, Math.max(0, (age - charge + 0.14) / 0.14)) ** 2
  const twist = (0.54 - push * 0.96) * weight
  body.rotation.y += twist
  head.rotation.y -= twist * 0.8
  body.rotation.x += weight * (push * 0.32 - 0.14)
  for (const { arm, elbow, s } of limbs) {
    const reach = s < 0
    const mix = (a, b) => a + (b - a) * weight
    arm.rotation.x = mix(arm.rotation.x, reach ? -0.18 - 1.65 * push : -0.85 + 1.72 * push)
    arm.rotation.z = mix(arm.rotation.z, s * (0.58 - 0.31 * push))
    arm.rotation.y = mix(arm.rotation.y, -s * 0.48 * (1 - push))
    elbow.rotation.x = mix(elbow.rotation.x, reach ? -1.93 + 1.79 * push : -1.42 + 0.7 * push)
  }
}
