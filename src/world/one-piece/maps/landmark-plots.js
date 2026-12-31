// The two unused outer lots face each other across the Fountain Quay approach.
export const office = {
  id: 525,
  name: 'Iceburg’s Office',
  x: -102,
  z: -12,
  yaw: Math.PI / 2,
  kind: 4,
}
export const house = { id: 526, name: 'Franky House', x: 102, z: -12, yaw: -Math.PI / 2, kind: 6 }
export const plots = [office, house]
export const landmarkStops = plots.map(({ name, x, z, yaw }) => ({
  name,
  x: Math.sign(x) * 80,
  z,
  yaw,
  pitch: x < 0 ? 0.43 : 0.23,
}))
export function insideLandmark(x, z) {
  const u = Math.abs(x) - 102,
    v = Math.abs(z + 12)
  return (u < 6.34 && u > -6.82 && v < 8.42) || (u <= -6.82 && u > -7.48 && v > 4.27 && v < 8.32)
}

// The last display anchors the visitor's route. Staff work behind the counter.
export function landmarkFloor(address, fixture, blocks) {
  const civic = address.id === office.id
  const width = 7.62,
    depth = 6
  const counter = fixture(
    'counter',
    civic ? -0.65 : -2.8,
    civic ? -2.43 : -0.41,
    civic ? 3.74 : 0.89,
    civic ? 1.15 : 4.72,
    0.94,
  )
  const keeper = civic
    ? { x: counter.x, z: counter.z - 1.1, yaw: 0 }
    : { x: counter.x - 1.05, z: counter.z, yaw: Math.PI / 2 }
  fixture('stairs', 2.48, (-depth - 1.34) / 2, 1.35, depth - 1.34, 2.36)
  if (civic) {
    fixture('chartdesk', -4.96, -2.4, 2.83, 1.42, 0.92)
    fixture('lounge', -4.34, 1.23, 3.27, 2.68, 1.14)
    fixture('filing', -5.16, -5.33, 2.97, 0.68, 1.38)
    fixture('rack', -4.11, 4.91, 3.44, 0.72, 2.35)
    fixture('rack', 5.13, -5.38, 3.19, 0.65, 2.91)
    fixture('globe', 5.15, 1.24, 1.74, 1.74, 2.4)
  } else {
    fixture('engine', -3.79, -4.43, 4.29, 1.72, 2.93)
    fixture('signature', -5.96, 1.65, 1.31, 1.22, 0.86)
    fixture('booth', -4.54, 4.62, 2.65, 1.54, 1.18)
    fixture('tools', -0.06, -5.42, 2.76, 0.61, 2.71)
    fixture('timber', 5.2, -4.69, 3.57, 0.88, 1.6)
    fixture('salvage', 5.47, 1.71, 2.81, 2.01, 1.47)
  }
  return {
    address,
    up: false,
    width,
    depth,
    entrance: 5.02,
    keeper,
    blocks,
    style: civic ? 'hall' : 'studio',
    layout: civic ? 'office' : 'parlour',
    trim: civic ? 0x215051 : 0xac2d2e,
    wood: civic ? 0x552d29 : 0x86411e,
    wall: civic ? 0xffdec2 : 0xffb840,
    win: 3,
    focus: 'alcove',
  }
}
