import { sandLines } from './sand-lines.js'
import { rainLines } from './rain-lines.js'
import { six, fights, encounterActors } from './encounters.js'
import { points, goals } from './places.js'

export const lines = { ...sandLines, ...rainLines }
const group = (ids, x, z, spacing = 1.35, depth = 0.38) => ids.map((id, i) => {
  const offset = i - (ids.length - 1) / 2
  const u = x + offset * spacing, v = z + (z < 0 ? 1 : -1) * depth * offset * offset
  return [id, u, v, Math.atan2(-u, -v * 1.84)]
})
const two = group(['mc', 'kakashi'], 0, 2.36)
const leaf = group(['sakura', 'mc', 'naruto', 'kakashi'], 0, 3.38, 1.37, 0.31)
const allies = group(['kakashi', 'mc', 'konan'], 0.4, 2.27)
const friends = group(['temari', 'gaara', 'kankuro'], 0, -2.18)
const cliff = [['enel', 1.76, -3.38, -0.29], ['obito', -1.5, -1.34, 0.62]]
const safeguard = [['nagato-hurt', 0.52, -1, -0.32], ['jiraiya', 1.68, -0.74, -0.86],
  ['konan', -1.41, -1.17, 0.92]]
const meeting = [...leaf, ...friends, ['baki', -3.94, 0.52, 1.65]]
const puppet = [['mc', -0.43, 1.81, 2.93], ['sakura', -2.19, 1.12, 2.19], ['chiyo', 1.97, 1.24, -2.21],
  ['sasori-core', 0.38, -1.66, -0.15]]
const appeal = [...group(['jiraiya', 'kakashi', 'mc'], 0.69, 2.37), ['konan', -1.84, -1.68, 0.6]]
const paths = group(six, 0, -3.2, 1.64, 0.36)
paths[0] = ['deva', 0, -1.38, 0]
paths[2][1] = -1.63
paths[3][1] = 0
paths[4][1] = 1.63
paths[1][1] = -3.15
paths[5][1] = 3.15

// Actors face +Z at zero. All marks are local to a level, traversable patch
// in the world. The two meetings use the room at the same site on the map.
export const blocking = {
  storm: [...leaf, ['crocodile', 1.87, -3.03, -1.12], ['gaara', -1.99, -2.36, 1.36]],
  retreat: [...two, ['crocodile', 0, -1.97, 0.09], ['gaara', -2.23, 0.83, 2.39]],
  strategy: meeting,
  duo: [...leaf, ['sasori', -0.95, -2.76, 0.22], ['mahito-coat', 0.91, -2.44, -0.24]],
  breach: [...leaf, ['gaara', -2.98, 0.41, 1.61], ...group(['sasori', 'crocodile', 'mahito'], 0, -3.6, 2.8, 1.31)],
  lesson: [...two, ['naruto', 2.19, 0.96, -1.61], ['gaara', -1.66, -0.9, 0.93]],
  alabasta: [...two, ['crocodile', 0.21, -1.94, -0.15], ['gaara', -2.16, -0.42, 1.11]],
  contact: [...group(['naruto', 'mc', 'gaara'], 0, 1.8), ['mahito', 0.2, -1.75, 0]],
  return: [...group(['naruto', 'mc', 'gaara'], 0, 1.86), ['mahito', 0.18, -1.99, -0.09]],
  grandson: [...group(['sakura', 'mc', 'chiyo'], 0, 1.98), ['sasori', 0.22, -2, 0.16]],
  core: puppet,
  ghost: [...puppet, ['tobi', -0.72, -2.06, 0.28], ['kakashi', -3.08, -0.27, 2.04], ['naruto', 3.42, 0.35, -2]],
  silence: [['mc', -0.97, 0.1, 1.32], ['naruto', 0.94, 0.74, -1.94], ['kakashi', -0.23, -2.14, 3.14]],
  future: [...friends, ...leaf, ['chiyo', -3.62, -0.24, 1.37], ['resident-sumi', -4.51, 0.39, 1.92]],
  road: [...leaf, ...friends],
  dawn: [['mc', 0.09, 0.91, -3.05], ['naruto', -0.04, -0.48, 0.03],
    ['kakashi', 2.53, 0.52, -1.39], ['sakura', 1.64, -1.37, -0.68], ['gaara', -1.61, -1.29, 0.58],
    ['temari', -2.97, -1.99, 0.94], ['kankuro', 2.98, -2.07, -0.94]],
  rain: [...two],
  ambush: [...two, ['jiraiya', -3.22, 0.15, 1.58], ...group(['human', 'deva', 'animal'], 0, -2.47)],
  refuge: [...two, ['jiraiya', -0.34, -1.35, 0.09]],
  intercept: [...two, ['kisame', 0, -2.64, 0.09]],
  truth: [...two, ['itachi', 0.32, -1.62, -0.13]],
  pain: [...two, ...paths],
  peace: [...appeal, ['nagato', 0.05, -1.9, 0.06]],
  betrayal: [...appeal, ['nagato', 0.05, -1.9, 0.06], ['nagato-hurt', 0.05, -1.9, 0.06],
    ['black-zetsu', -0.5, -2.48, 0.66], ['white-zetsu', 3.61, -3.43, -0.86], ['tobi', 1.09, -1.1, -2.29]],
  mask: [...allies, ['tobi', -0.18, -2.13, 0.04], ['obito', -0.18, -2.13, 0.04]],
  portal: [...allies, ['obito', -0.32, -1.46, 0.13]],
  summons: [...allies, ...cliff],
  escape: [...two, ...safeguard, ['itachi', -2.41, 0.13, 1.51], ['obito', 7, -0.42, -1.3], ['black-zetsu', 7.84, 0.65, -1.97]],
  recall: [...allies, ['itachi', -2.72, 0.93, 1.79], ['enel', -0.22, -2.14, 0.17]],
  aftermath: [...two, ...safeguard],
}

const speakerIds = { 'MC (thinking)': 'mc', MC: 'mc', 'Sand Shinobi': 'baki', Sage: 'mc', Pain: 'deva', 'Kankurō': 'kankuro' }
export function speaking(id, speaker, line, age) {
  if (speaker === 'Obito' && (id === 'ghost' || id === 'betrayal')) return 'tobi'
  if (speaker === 'Nagato' && (id === 'aftermath' || id === 'betrayal' && line > 0)) return 'nagato-hurt'
  if (speaker === 'Mahito' && id === 'duo') return 'mahito-coat'
  if (id === 'mask' && line === 0 && age < 0.95) return age < 0.25 ? 'tobi' : 'obito'
  if (speaker === 'Dimensional Recall') return { alabasta: 'crocodile', return: 'mahito', recall: 'enel' }[id] ?? 'mc'
  return speakerIds[speaker] ?? speaker.toLowerCase()
}
export function roles(data) {
  if (blocking[data.id]) return blocking[data.id].map(row => row[0])
  if (fights[data.id]) return encounterActors(data.id)
  const cast = goals(data).map(id => points[id].actor).filter(Boolean)
  if (data.id === 'collapse') cast.push('obito', 'enel', 'konan')
  if (data.id === 'insulation') cast.push('jiraiya', 'nagato-hurt')
  return cast
}
