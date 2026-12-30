import { castModel } from '../../../../shared/cast/model.js'
import { crocodile, enel } from '../../../one-piece/character/intruders.js'
import { coat, uniform } from './coat.js'
import { mahito, spirit, stitchedBraid } from '../../../jujutsu-kaisen/character/visitor.js'
import { jiraiya } from '../sage.js'
import { gaara } from '../sand-envoy.js'
import { paths } from './paths.js'
import { kisame, konan, nagato } from './rain.js'
import { obito, blackZetsu, whiteZetsu } from './rift.js'
import { temari, kankuro, chiyo, ebizo, baki } from './sand.js'
import { sasori, core, hiruko, third } from './puppets.js'

// Encounter actors are independent of the playable roster. Keep the same
// skeleton and facial controls through dialogue, a form swap and battle.
const recruit = {
  ...mahito, ...uniform, id: 'mahito-coat', hairline: mahito.hairline, neckline: 1452,
  detail(parts, d) { coat(parts, d); stitchedBraid(parts.h) },
}
const figures = [
  recruit, gaara, temari, kankuro, chiyo, ebizo, baki, crocodile, mahito, spirit, sasori, core, hiruko, third,
  jiraiya, obito(true), obito(false), blackZetsu, whiteZetsu, kisame, konan, nagato(), nagato(true),
  ...paths, enel,
]
export const designs = Object.fromEntries(figures.map(d =>
  [d.id, { ...d, battle: true, face: { shout: 10, ...d.face } }]))

export function chapterModel(id) {
  const d = designs[id]
  if (!Object.hasOwn(designs, id)) throw new RangeError('Unknown story actor ' + id)
  const model = castModel(d)
  // The first pose has already lowered the hip onto the support.
  if (d.seated) {
    model.actor.updateMatrixWorld(true)
    model.eye = model.eyeOffset.clone().applyMatrix4(model.rig.head.matrixWorld).y
  }
  return model
}
