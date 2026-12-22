import { counterShop } from './market.js'

// Lattice panels on homes and halls, slatted ones on the avenue. Counters
// open straight onto the street and have nothing to slide.
export function doorSpec(a) {
  if (a.kind === 'exam' || a.kind === 'tower') return null
  const metal = 0xd3a151
  if (a.market) {
    if (counterShop(a)) return null
    const side = Math.sign(a.x)
    return {
      x: side * 5.76,
      y: 0.335,
      z: a.z,
      dx: -side,
      dz: 0,
      w: 2.42,
      h: 1.86,
      clear: 2,
      style: 'slat',
      slide: true,
      paint: 0x805037,
      trim: 0x4a2d23,
      metal,
    }
  }
  return {
    x: a.x,
    y: 0.16,
    z: a.z + a.d / 2 + 0.5,
    dx: 0,
    dz: 1,
    w: 2.08,
    h: 2.56,
    style: 'lattice',
    slide: true,
    paint: 0x965431,
    trim: 0xd8b371,
    metal,
  }
}
