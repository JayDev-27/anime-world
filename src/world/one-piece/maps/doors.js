import { streetHeight, walkable } from './route.js'

// Match each doorway to the facade that already frames it.
export function doorSpec(door) {
  const face = door.face ?? {}
  const civic = door.dept !== undefined
  const out = face.out ?? (civic ? 0.49 : 0.12)
  const x = door.x + door.dx * out,
    z = door.z + door.dz * out
  const look = civic
    ? door.dept >= 6
      ? { paint: 0x153956, trim: 0x2e6b5b }
      : { paint: 0x663329, trim: 0x8a4c35 }
    : { paint: 0x5d2d2c, trim: 0x3c1d20 }
  const ground = streetHeight(door.x + door.dx * 1.4, door.z + door.dz * 1.4)
  // Porches differ in depth. Step out to the first open paving.
  let clear = 1.3
  while (clear < 3 && !walkable(x + door.dx * clear, z + door.dz * clear)) clear += 0.1
  return {
    rise: face.rise,
    clear,
    style: 'panel',
    metal: 0xe8b84f,
    ...look,
    x,
    y: ground + (face.rise ?? 0),
    z,
    dx: door.dx,
    dz: door.dz,
    w: civic ? 2.46 : 1.5,
    h: civic ? 2.7 : 2.62,
    ...face.size,
  }
}
