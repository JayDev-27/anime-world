import { stations, trailHeight, trailX, smooth } from './valley.js'

export const sprintSpeed = 10
const turnSeconds = 2
const start = stations[0].north
const end = stations.at(-1).north

// Sample arc length at 25 cm intervals so speed also holds through bends and climbs.
const distances = [0]
for (let n = start + 0.25; n <= end; n += 0.25) {
  distances.push(distances.at(-1) + Math.hypot(0.25,
    trailX(n) - trailX(n - 0.25), trailHeight(n) - trailHeight(n - 0.25)))
}
export const length = distances.at(-1)
const leg = length / sprintSpeed
export const trailDuration = 2 * (leg + turnSeconds)
export const trailStops = stations.map(({ name, north }) => ({
  name, time: distances[(north - start) * 4] / sprintSpeed
}))
// The summit view faces west, halfway through the turnaround.
trailStops.at(-1).time += turnSeconds / 2

export function updateTrail(stream, seconds) {
  const pose = trailPose(seconds)
  // Include the short-lived intermediate cell where the trail cuts a corner.
  stream.update(pose, trailPose(seconds + 0.2), trailPose(seconds + 1.5))
  return pose
}

function northAt(distance) {
  let lo = 0
  let hi = distances.length - 1
  while (hi > lo + 1) {
    const mid = (lo + hi) >> 1
    if (distances[mid] < distance) lo = mid
    else hi = mid
  }
  const fraction = (distance - distances[lo]) / (distances[hi] - distances[lo])
  return start + (lo + fraction) / 4
}

export function trailPose(seconds) {
  const t = ((seconds % trailDuration) + trailDuration) % trailDuration
  const back = t > leg + turnSeconds
  const elapsed = back ? t - leg - turnSeconds : t
  const distance = Math.min(leg, elapsed) * sprintSpeed
  const north = northAt(back ? length - distance : distance)
  const x = trailX(north)
  const y = trailHeight(north)
  const ahead = Math.min(end, north + 4)
  const behind = Math.max(start, north - 4)
  const dx = trailX(ahead) - trailX(behind)
  const dz = ahead - behind
  const turn = smooth(leg, leg + turnSeconds, elapsed)
  const yaw = Math.atan2(dx, dz) * smooth(0, 6, end - north) - Math.PI * ((back ? 1 : 0) + turn)
  const grade = (trailHeight(ahead) - trailHeight(behind)) / Math.hypot(dx, dz)
  const gate = 1 - smooth(0, 12, Math.abs(north - (back ? 46 : 30)))
  const pitch = grade * (back ? -1 : 1) - 0.13 - 0.14 * smooth(165, 178, north) + 0.21 * gate
  const station = stations.findLastIndex(s => s.north <= north + 1e-6)
  return {
    x, y: y + 1.85 + 0.55 * smooth(169, 178, north), z: -north, yaw, pitch, station,
    metres: back ? length - distance : distance, back
  }
}
