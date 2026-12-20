// The shared rig faces local +Z. Keep all valley-specific pose choices here.
const mix = (a, b, t) => a + (b - a) * t
export function climbing({ limbs, hips, chest, head }, p) {
  const grade = p.grade
  const stairs = p.tread != null
  if (!stairs && !grade) return
  const amount = stairs ? 1 : Math.min(1, Math.abs(grade) * 1.1) * p.gait
  const direction = stairs ? p.direction : Math.sign(grade)
  const brace = direction > 0 && !stairs ? Math.min(1, Math.max(0, (grade - 0.7) * 1.24)) : 0
  const phase = stairs ? p.tread : p.stride / Math.PI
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
    const forward = reach * (stairs ? 0.27 : 0.34)
    const rise = reach * direction * (stairs ? 0.2 : 0.22) + arc * (stairs ? 0.18 : 0.205)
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
