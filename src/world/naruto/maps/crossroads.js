import { emerge } from '../../../shared/emerge.js'

export const leafGate = { id: 'leaf', x: -11, y: 0, z: 46, yaw: Math.PI / 2 }
export const sandGate = { id: 'sand', x: 0, y: 0, z: 391, yaw: Math.PI }

export const approachGate = (gate) => emerge(gate)
