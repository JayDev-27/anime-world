import { venues } from './districts.js'
import { dome, landmarks, avenues, plazaRadius } from './basin.js'
import { bridges } from './links.js'
// The player pose is never used as the free camera's translation target.
export function flight(x = 0, y = 330, z = -57) {
  return { x, y, z }
}
export function fly(p, yaw, forward, right, rise, step) {
  const speed = step / Math.max(1, Math.hypot(forward, right, rise))
  p.x += speed * (right * Math.cos(yaw) - forward * Math.sin(yaw))
  p.z -= speed * (forward * Math.cos(yaw) + right * Math.sin(yaw))
  p.y = Math.max(0.2, Math.min(1100, p.y + rise * speed))
}

// Repeatable QA angles. Positions use the same metre grid as the atlas.
export const views = [
  [0, 330, -57, 0, -0.74],
  [0, 8, 382, 0, -0.08],
  [0, 2, 156, 0, 0.14],
  [0, 1.65, -55, 0, 0.06],
  [venues[6].x - 10, 2.05, venues[6].z, -Math.PI / 2, 0.24],
  [-9, 2, 362, Math.PI / 2, 0],
  [-46, 2, 362, Math.PI / 2, -0.12],
  [0, 3, 22, 0, 0.12],
  [0, 10, 2, 0, 0.24],
  [2.8, 2, 23, -Math.PI / 2, 0.09],
]
export const inspections = [
  [-15, 24, 37, 0, -0.7],
  [-15, 54, 44, 0, -1.16],
  [-15, 85, 44, 0, -1.32],
  [0, 143, 153, 0, -0.71],
  [0, 48, 68, 0, -0.34],
  [0, 1.65, 67, 0, 0.08],
  [0, 1.65, -24, 0, 0.09],
  [venues[0].x - 7.9, 1.65, venues[0].z, 0, 0.01],
  [0, 410, -478, 0, -1.35],
  [
    bridges[0].a.x,
    bridges[0].a.h + 1.65,
    bridges[0].a.z,
    Math.atan2(-bridges[0].dx, -bridges[0].dz),
    -0.12,
  ],
]

const firstRoof = bridges[0]
const towardShade = Math.atan2(-firstRoof.dz, firstRoof.dx)
export const streetViews = [
  [0, 1.65, 19, 0, 0],
  [-0.6, 1.65, 2, 1.17, 0],
  [-1, 1.65, 13, 1.4, -0.2],
  [-52.5, 1.65, -83, 0, 0],
  [-52.5, 1.65, -93, 1.57, 0.08],
  [54.5, 1.65, -82, 0, 0],
  [54.5, 1.65, -97, -0.62, 0],
  [-130, 1.65, -403, 0, 0.14],
  [-124, 1.65, -401, -0.38, -0.09],
  [0, 1.65, dome.z + 55, 0, 0.32],
  [8, 1.65, dome.z + 43, 0, 0.05],
  [landmarks[4].x, 1.65, landmarks[4].z + 32, 0, 0.16],
  [landmarks[4].x + 7, 1.65, landmarks[4].z + 26, 0, 0],
  [landmarks[5].x, 1.65, landmarks[5].z + 35, 0, 0.11],
  [venues[3].x - 9, 1.65, venues[3].z + 5, -1.57, 0.02],
  [-230, 1.65, -561, 0, 0.12],
  [-272, 1.65, -417, 0, 0.12],
  [0, 1.65, 65, 0, 0.1],
  [-60, 12, -87, 0, -0.51],
  [0, 1.65, 16, 0, -0.65],
  [0, 1.65, -15, 0, 0.1],
  [0, 1.65, 19, 0, 0],
  [0, 1.65, 19, 0, 0],
  [0, 1.65, 19, 0, 0],
  [-124, 1.65, -401, -0.38, -0.09],
  [firstRoof.a.x, firstRoof.a.h + 1.65, firstRoof.a.z, towardShade, -0.13],
  [firstRoof.a.x - 5, firstRoof.a.h + 6, firstRoof.a.z + 3, -0.58, -0.54],
]

// The same centerlines drive the 8 eye-level sightline checks.
export const surveyViews = [
  [dome.x, 1010, dome.z, 0, -Math.PI / 2],
  [dome.x, 670, dome.z + 620, 0, -0.89],
  ...avenues.map((road) => {
    const [x, z] = road[21]
    return [x, 1.65, z, road.angle, 0.22]
  }),
  [0, 1.65, dome.z + plazaRadius, 0, 0.47],
  [0, 1.65, 48, 0, 0.06],
  [0, 3, dome.z + 162, 1.28, -0.05],
  [-2, 1.65, 5.4, 1.12, 0.08],
  [-46.7, 1.65, -85.6, 1.66, 0.13],
  streetViews[7],
  [0, 75.65, dome.z + 5, Math.PI, -0.22],
  [-90.994, 1.65, -506.738, 0.73457, 0.18],
  [-29.8366, 1.65, -8.6, -2.97376, 0.38],
  [-3, 12, -353, 1.07, -0.09],
  [-90.994, 1.65, -506.738, 0.73457, 0.18],
]
export const frontageViews = {
  home: [69.734, 1.65, -558.045, -3.04038, 0.09],
  market: surveyViews[17],
  alley: surveyViews[18],
  bazaar: surveyViews[13],
}
