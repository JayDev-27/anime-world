import { awakenedEffects } from './awakening-effects.js'
import { castRealm } from '../cast/techniques.js'
import { techniques } from './cast-kits.js'
import { common } from './cast-common.js'
import { schoolEffects as academy } from '../../world/my-hero-academia/character/effects.js'
import { effects as frieren } from '../../world/frieren/character/effects.js'
import { effects as tempest } from '../../world/tensura/character/effects.js'
import { effects as alchemy } from '../../world/fullmetal-alchemist/character/effects.js'
import { effects as ghoul } from '../../world/tokyo-ghoul/character/effects.js'
import { effects as titan } from '../../world/attack-on-titan/character/effects.js'
import { effects as dragon } from '../../world/dragon-ball/character/effects.js'
import { effects as chainsaw } from '../../world/chainsaw-man/character/effects.js'
import { effects as solo } from '../../world/solo-leveling/character/effects.js'
import { effects as jjk } from '../../world/jujutsu-kaisen/character/effects.js'
import { effects as bleach } from '../../world/bleach/character/effects.js'
import { effects as clover } from '../../world/black-clover/character/effects.js'
import { effects as water } from '../../world/one-piece/character/effects.js'
import { effects as leaf } from '../../world/naruto/character/effects.js'

// Realm namespacing lets two casts use the same move name without stealing
// one another's choreography. Shared effects still read the individual attack.
const libraries = { academy, frieren, tempest, alchemy, ghoul, titan, dragon, chainsaw, solo, jjk, bleach, clover, water, leaf }
export const castEffects = Object.fromEntries(techniques.map(({ id, hero, effect, formId }) => {
  if (formId) return [id, awakenedEffects[effect]]
  const library = libraries[castRealm.get(hero)]
  return [id, library[effect] ?? common[effect]]
}))
