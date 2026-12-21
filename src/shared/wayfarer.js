import { bindModel } from './morphora.js'

// All realms drive the same skinned outfit with their local pose solver.
export function dressTraveler(rig, slot = 'male', standingHeight = rig.hips.position.y) {
  rig.root.name = slot === 'female' ? 'Anya · V2' : 'Alex · V2'
  return bindModel(slot, rig, standingHeight)
}
