import { identity } from './forms.js'
import { castRealm } from './techniques.js'
import { loadCast } from './roster.js'

// Dynamic imports are shared. Store constructors only, never a living body,
// in this map. A failed realm import can be retried after the network returns.
const sources = new Map()
const preparing = new Map()

export function prepareFighter(id) {
  const realm = castRealm.get(id)
  if (!realm || sources.has(realm)) return Promise.resolve()
  if (!preparing.has(realm)) {
    preparing.set(realm, loadCast(realm)
      .then((library) => { sources.set(realm, library) })
      .finally(() => preparing.delete(realm)))
  }
  return preparing.get(realm)
}

// The viewer retains the original and the alternate. On the field, wear
// combat gear with the blade, gauntlet or bow already in the hand.
const armed = new Set([
  'denji', 'roronoa-zoro', 'uryu-ishida', 'yasutora-sado',
  'choi-jong-in', 'asta', 'yuno-grinberryall', 'noelle-silva', 'luck-voltia',
])
export function fighterModel(id, alternate) {
  const realm = castRealm.get(id)
  if (!realm) return null
  const library = sources.get(realm)
  if (!library) throw new Error('Prepare ' + id + ' before fitting the fighter')
  const useAlt = alternate ?? (id === 'rimuru-slime' || armed.has(id))
  const model = library.create(identity(id), useAlt, true)
  model.appearance = model.id
  model.id = id
  // The realm already supplies a ground patch that tracks jumps and stairs.
  model.contact.visible = false
  return model
}
