import { CatmullRomCurve3, Vector3, MathUtils } from 'three'

// Metres, Y up. Every stop is also a reproducible camera + lighting sample.
export const stops = [
  { name: 'River approach', eye: [2, 7, 26], aim: [-2, 5, -4] },
  { name: 'Market lane', eye: [9.5, 3.2, 11], aim: [11, 3.7, -4] },
  { name: 'Paper lanterns', eye: [9.6, 3.35, 2.9], aim: [12, 3.5, 0] },
  { name: 'West crossing', eye: [4, 3.35, 0], aim: [-10, 6, -4] },
  { name: 'Watchtower', eye: [-4, 9, 5], aim: [-13, 9.5, -14] },
  { name: 'Valley skyline', eye: [-4, 17, 19], aim: [2, 4, -5] }
]
export const secondsPerStop = 5
export const duration = secondsPerStop * stops.length
const path = key => new CatmullRomCurve3(stops.map(stop => new Vector3(...stop[key])), true)
const eyes = path('eye')
// Interpolating world targets makes the camera almost turn in place as
// it passes the shop. Interpolate heading and pitch independently of range.
const angles = new CatmullRomCurve3(stops.map(({ eye, aim }) => {
  const d = new Vector3(...aim).sub(new Vector3(...eye)).normalize()
  return new Vector3(Math.atan2(d.x, -d.z), Math.asin(d.y), 0)
}), true)

export function sampleRoute(seconds, eye, aim) {
  const t = MathUtils.euclideanModulo(seconds, duration) / duration
  eyes.getPoint(t, eye)
  angles.getPoint(t, aim)
  const { x: yaw, y: pitch } = aim
  aim.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).add(eye)
  return t
}
