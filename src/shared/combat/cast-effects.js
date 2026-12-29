import { techniques } from './cast-kits.js'
import { schoolEffects } from '../../world/my-hero-academia/character/effects.js'

const library = { ...schoolEffects }
export const castEffects = Object.fromEntries(techniques.map((attack) => [attack.id, library[attack.effect]]))
