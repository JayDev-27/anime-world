export const leafGate = { id: 'leaf', x: -11, y: 0, z: 46, yaw: Math.PI / 2 }
export const sandGate = { id: 'sand', x: 0, y: 0, z: 391, yaw: Math.PI }

export function approachGate({ x, y, z, yaw }) {
  return { x: x + 4.5 * Math.sin(yaw), y, z: z + 4.5 * Math.cos(yaw), yaw }
}
