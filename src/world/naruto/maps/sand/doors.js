import { addresses } from './basin.js'

// Civic halls carry tall doors on a dark porch. Homes reuse the planked pair
// already modelled on the shell.
export function doorSpec(a) {
  const dx = Math.sin(a.yaw || 0),
    dz = Math.cos(a.yaw || 0)
  const out = a.r + (a.open ? 0.68 : 0.4)
  return {
    id: a.id,
    x: a.x + dx * out,
    y: 0.02,
    z: a.z + dz * out,
    dx,
    dz,
    w: a.open ? (a.kind === undefined ? 2.92 : 4.9) : 2.56,
    h: a.open ? 3.3 : 2.72,
    style: 'studded',
    paint: a.open ? 0x7a4527 : 0x845536,
    trim: 0x4a2a20,
    metal: a.open ? 0xc08a3c : 0x56352d,
  }
}
export const civicSpecs = () => addresses.map(doorSpec)
