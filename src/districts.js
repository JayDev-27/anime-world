import { randomAt } from './valley.js'

export const homes = [-24, -16, -8]
export const rooms = [
  { name: 'Tea house', z: 0, cloth: 0xc9432b, furnishing: 0xb74732 },
  { name: 'Pottery', z: 8, cloth: 0x197572, furnishing: 0x367e81 }
]
export const steps = 32
export const eave = 7.28
export const pitch = 0.38
export const stairBase = 1.56
export const stairTop = eave + 0.15
export const riser = (stairTop - stairBase) / steps
export const stepDepth = 12 / steps
export const cap = eave + 3.8 * pitch + 0.12

export function facade(side, z) {
  const home = side > 0 && homes.includes(z)
  const room = side > 0 && rooms.find(r => r.z === z)
  const choose = (values, salt) => values[Math.floor(randomAt(side, z, salt) * values.length)]
  return {
    room, home,
    edge: home ? eave : choose([6.95, 7.2, 7.55, 7.9], 824),
    plaster: choose([0xffe1aa, 0xffecce, 0xeab787, 0xf2cdad], 825),
    roof: choose([0x293e57, 0x385265, 0x414052, 0x3c5152], 826),
    cloth: room ? room.cloth : choose([0xb63826, 0x225566, 0x375984, 0xcb7823], 827),
    slats: choose([6, 8, 10], 828),
    offset: choose([-1, 1], 829)
  }
}

// Dimensions describe the actual furniture. Both drawing and collision use them.
export function furniture(room) {
  return [
    { kind: 'shelf', x: 18.35, z: room.z, w: 0.76, d: 5.8 },
    { kind: 'table', x: 16, z: room.z + 1.85, w: 2.1, d: 1.05 },
    { kind: room.z ? 'table' : 'bench', x: 16, z: room.z - 2.26, w: 2.6, d: 0.85 }
  ]
}
