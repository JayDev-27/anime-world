// The shared rig faces local +Z. Keep all valley-specific pose choices here.
const mix = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

// A stance starts above the leading edge of a tread. The opposite foot
// travels two risers, lifting before advancing and lowering after clearing.
function stepPose({ limbs, hips, chest, head }, phase, direction, gait = 1) {
  const scale = hips.parent?.scale.x ?? 1
  const up = direction > 0
  const sway = gait * Math.sin(phase * Math.PI)
  hips.position.set(0.033 * sway, 0.825 + 0.021 * sway ** 2, 0)
  hips.rotation.set(0, 0, 0)
  chest.rotation.x = up ? 0.24 : 0.06
  chest.rotation.y = 0.09 * Math.cos(phase * Math.PI)
  chest.rotation.z = -0.045 * sway
  head.rotation.x = up ? -0.13 : 0.24
  for (const { s, arm, fore, thigh, knee, foot } of limbs) {
    const q = (phase + (s < 0 ? 1 : 0)) % 2
    const u = Math.max(0, q - 1)
    // Settle the free foot alongside the planted one when input stops.
    const rest = q >= 1 ? 1 - gait : 0
    const arc = Math.sin(Math.PI * u) * gait
    const start = Math.round(phase - q)
    const height = (n) => Math.min(16, Math.max(0, up ? n + 1 : 16 - n))
    const lift = smooth(up ? Math.min(1, u * 1.7) : Math.max(0, 1.7 * u - 0.7))
    const rise = height(start + mix(2 * lift, 1, rest)) - (up ? phase : 16 - phase)
    // Keep the full sole behind the overhang until the toes have lifted.
    // Lead with the foot on descent, so the heel clears before lowering.
    const swing = Math.max(0, Math.min(1, (u - (up ? 0.23 : 0.07)) / 0.7))
    const reach = 0.5 - q + mix(2 * smooth(swing), 1, rest)
    const dz = (0.27 * reach - (up ? 0.105 : 0.009)) / scale
    const dy = hips.position.y - 0.084 - (0.2 * rise + 0.065 * arc) / scale
    // Solve the shared traveler's two leg segments, including the ankle offset.
    const a = 0.394,
      b = 0.404
    const bend = Math.acos(
      Math.max(-1, Math.min(1, (dy * dy + dz * dz - a * a - b * b) / (2 * a * b))),
    )
    thigh.rotation.x = -Math.atan2(dz, dy) - Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend))
    knee.rotation.x = bend
    foot.rotation.x = -bend - thigh.rotation.x + (up ? -0.12 : 0.16) * arc
    arm.rotation.x = 0.71 * reach * gait
    arm.rotation.z = s * (up ? 0.2 : 0.32)
    fore.rotation.x = -0.57 - 0.19 * arc
  }
}

export function climbing({ limbs, hips, chest, head }, p) {
  const grade = p.grade
  if (p.tread != null) return stepPose({ limbs, hips, chest, head }, p.tread, p.direction, p.gait)
  if (!grade) return
  const amount = Math.min(1, Math.abs(grade) * 1.1) * p.gait
  const direction = Math.sign(grade)
  const brace = Math.min(1, Math.max(0, (grade - 0.7) * 1.24))
  const phase = p.stride / Math.PI
  const sway = Math.sin(phase * Math.PI)
  hips.position.y -= amount * (0.085 + 0.065 * brace + 0.024 * sway * sway)
  hips.position.x += amount * 0.036 * sway
  chest.rotation.x += amount * (direction > 0 ? 0.22 + 0.32 * brace : 0.055)
  chest.rotation.z += amount * 0.056 * sway
  head.rotation.x += amount * (direction > 0 ? -0.125 : 0.25)
  for (const { s, arm, fore, thigh, knee, foot } of limbs) {
    const q = (phase + (s < 0 ? 1 : 0)) % 2
    // During support the foot retreats at the speed of the advancing pelvis.
    // Swing uses a smooth recovery with clearance over the next nosing.
    const u = Math.max(0, q - 1),
      arc = Math.sin(u * Math.PI)
    const reach = 0.5 - q + 2 * u * u * (3 - 2 * u)
    const forward = reach * 0.34
    const rise = reach * direction * 0.22 + arc * 0.205
    const dy = Math.max(0.31, hips.position.y - 0.088 - rise)
    const bend = Math.acos(
      Math.min(
        1,
        Math.max(-1, (dy * dy + forward * forward - 0.394 ** 2 - 0.404 ** 2) / (2 * 0.394 * 0.404)),
      ),
    )
    thigh.rotation.x = mix(thigh.rotation.x, -Math.atan2(forward, dy) - bend * 0.505, amount)
    knee.rotation.x = mix(knee.rotation.x, bend, amount)
    foot.rotation.x = mix(foot.rotation.x, -knee.rotation.x - thigh.rotation.x + 0.17 * arc, amount)
    arm.rotation.x = mix(arm.rotation.x, 0.94 * reach - brace * (1.16 - 0.87 * reach), amount)
    arm.rotation.z += s * amount * (0.16 + 0.21 * brace)
    fore.rotation.x = mix(fore.rotation.x, -0.68 - 0.38 * brace - 0.21 * arc, amount)
  }
}
