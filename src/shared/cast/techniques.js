import { realms } from '../realm-path.js'
import { techniques as academy } from '../../world/my-hero-academia/character/techniques.js'
import { techniques as frieren } from '../../world/frieren/character/techniques.js'
import { techniques as tempest } from '../../world/tensura/character/techniques.js'
import { techniques as alchemy } from '../../world/fullmetal-alchemist/character/techniques.js'
import { techniques as ghoul } from '../../world/tokyo-ghoul/character/techniques.js'
import { techniques as titan } from '../../world/attack-on-titan/character/techniques.js'
import { techniques as dragon } from '../../world/dragon-ball/character/techniques.js'
import { techniques as chainsaw } from '../../world/chainsaw-man/character/techniques.js'
import { techniques as solo } from '../../world/solo-leveling/character/techniques.js'
import { techniques as jjk } from '../../world/jujutsu-kaisen/character/techniques.js'
import { techniques as bleach } from '../../world/bleach/character/techniques.js'
import { techniques as clover } from '../../world/black-clover/character/techniques.js'
import { techniques as water } from '../../world/one-piece/character/techniques.js'
import { techniques as leaf } from '../../world/naruto/character/techniques.js'

// Plain cards and move descriptions are independent of meshes and shaders.
// Only the body of a selected guest and the local residents are constructed.
const books = { academy, frieren, tempest, alchemy, ghoul, titan, dragon, chainsaw, solo, jjk, bleach, clover, water, leaf }
export const fighters = Object.entries(books).flatMap(([realm, rows]) =>
  rows.map(({ id, name, color, skill, note }) => ({
    id, name, color, skill, note, realm, home: realms[realm][0], hint: 'Plays in free roam',
  })),
)
export const disciplines = Object.values(books).flat()
export const castRealm = new Map(fighters.map(({ id, realm }) => [id, realm]))
