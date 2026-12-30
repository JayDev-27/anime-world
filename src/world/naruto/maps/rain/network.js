import { lerp, smooth } from '../../../../shared/terrain-math.js'
import { canals, flood } from './canals.js'
import { stronghold } from './keep.js'
import { refineries, shop } from './skyline.js'
import { street } from './iron.js'

// All districts share the original lake, rather than placing a second
// water plane over the terrain. Leave the southern quay and Mist intact.
export function rainBed(x, z, y) {
  if (z > 300 || z < -5 || x < 25 || x > 440) return y
  const coast = Math.max(52 - x, x - 414, 21 - z, z - 274)
  const port = Math.max(Math.abs(x - 220) - 87, 133 - z)
  const wet = (1 - smooth(coast, 0, 26)) * smooth(port, 0, 9)
  return lerp(y, -7.3 + Math.sin(x * 0.18 + z * 0.043) * 0.46, wet)
}

export function rainWeight(x, z) {
  return 1 - smooth(Math.max(Math.abs(x - 220) - 172, 36 - z, z - 321), 0, 83)
}

export const rainStops = [
  ['sluice', 'Rain • West Sluice', 127, 194, Math.PI / 2, 0.05, street],
  ['bell', 'Rain • Drowned Bell', 104, 194, Math.PI / 2, -0.07, street],
  ['overflow', 'Rain • Flooded Works', 304, 194, -Math.PI / 2, 0.13, street],
  ['basin', 'Rain • East Spillway', 342, 209, 0.16, -0.044, flood],
  ['assembly', 'Rain • Akatsuki Base', 220, 135.4, 0, -0.493, street],
  ['paths', 'Rain • Six Paths Court', 220, 122, 0, -0.12, street],
  ['sanctum', 'Rain • Council Chamber', 220, 80, 0, -0.084, street],
  ['lookout', 'Rain • Watcher’s Gallery', 220, 94.5, Math.PI, 0.19, 24.03],
  ['refuge', 'Rain • Tower Shelter', 253, 67, Math.PI / 2, 0.041, street],
  ['relay', 'Rain • Storm Relay', 278, 97, 0.14, -0.05, street],
]

export function rainDistricts(p) {
  canals(p)
  stronghold(p)
  refineries(p)
  for (const d of [-1, 1]) for (let j = 1; j <= 5; j++) {
    const z = 155 + j * 25.81 - 4.74
    shop(p.site(220 + d * 14.19, z, 4, -d * Math.PI / 2), j + (d === 1 ? 2 : 0))
  }
}

// General province maps omit all decks so upper storeys do not occlude
// streets. In Rain the streets ARE decks. Draw the lowest accessible slice,
// including the submerged aprons and treads, then just walls crossing it.
export function districtMap(p) {
  const water = [], road = [], towers = []
  for (const r of p.solids) {
    if (r.x < 45 || r.x > 425 || r.z < 12 || r.z > 344 || r.open) continue
    if (r.deck && r.top <= street + 0.1 && r.top > -3) (r.top < -1 ? water : road).push(r)
    else if (r.low < street + 1.1 && r.top > street + 1.1 && r.a * r.b > 0.57) towers.push(r)
  }
  return ctx => {
    p.drawMap(ctx)
    function ink(shapes, color) {
      ctx.fillStyle = color
      for (const r of shapes) {
        ctx.save()
        ctx.translate(r.x, r.z)
        if (r.form === 'round') {
          ctx.beginPath()
          ctx.arc(0, 0, r.a, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.rotate(-r.angle)
          ctx.fillRect(-r.a - 0.07, -r.b - 0.07, r.a * 2 + 0.14, r.b * 2 + 0.14)
        }
        ctx.restore()
      }
    }
    ink(water, '#83b7bd')
    ink(road, '#e1cca1')
    ink(towers, '#4b485c')
    ctx.strokeStyle = '#aa6a49'
    ctx.lineWidth = 1.45
    for (const [x, z, r] of [[220, 110, 16.2], [278, 79, 16.2], [98, 194, 8.8], [220, 67, 9.9]]) {
      ctx.beginPath()
      ctx.arc(x, z, r, 0, 2 * Math.PI)
      ctx.stroke()
    }
  }
}
