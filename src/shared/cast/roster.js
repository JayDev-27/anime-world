// Reverse production order. These are model libraries, independent of party,
// story and reward data. A scene only imports the realm it needs.
export const galleries = [
  { number: 15, id: 'academy', load: () => import('../../world/my-hero-academia/character/cast.js') },
  { number: 14, id: 'frieren', load: () => import('../../world/frieren/character/cast.js') },
  { number: 13, id: 'tempest', load: () => import('../../world/tensura/character/cast.js') },
  { number: 12, id: 'alchemy', load: () => import('../../world/fullmetal-alchemist/character/cast.js') },
  { number: 11, id: 'ghoul', load: () => import('../../world/tokyo-ghoul/character/cast.js') },
  { number: 10, id: 'titan', load: () => import('../../world/attack-on-titan/character/cast.js') },
  { number: 9, id: 'dragon', load: () => import('../../world/dragon-ball/character/cast.js') },
  { number: 8, id: 'chainsaw', load: () => import('../../world/chainsaw-man/character/cast.js') },
  { number: 7, id: 'solo', load: () => import('../../world/solo-leveling/character/cast.js') },
  { number: 6, id: 'jjk', load: () => import('../../world/jujutsu-kaisen/character/cast.js') },
  { number: 5, id: 'bleach', load: () => import('../../world/bleach/character/cast.js') },
  { number: 4, id: 'clover', load: () => import('../../world/black-clover/character/reference-cast.js') },
  { number: 2, id: 'water', load: () => import('../../world/one-piece/character/cast.js') },
  { number: 1, id: 'leaf', load: () => import('../../world/naruto/character/cast.js') },
]
export async function loadCast(realm) {
  const gallery = galleries.find((entry) => entry.id === realm)
  if (!gallery) throw new RangeError('Unknown cast ' + realm)
  const [{ cast }, { castModel }] = await Promise.all([gallery.load(), import('./model.js')])
  function create(id, alternate = false, battle = false) {
    const design = cast.find((d) => d.id === id)
    if (!design) throw new RangeError('Unknown portrait ' + id)
    if (alternate && !design.alternate) throw new RangeError('Unknown form ' + id)
    const look = alternate ? { name: design.name, ...design.alternate } : design
    return castModel(battle ? { ...look, ...look.equip, battle } : look)
  }
  return { cast, create }
}
