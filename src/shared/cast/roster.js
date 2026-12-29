// Reverse production order. These are model libraries, independent of party,
// story and reward data. A scene only imports the realm it needs.
export const galleries = [
  { number: 15, id: 'academy', load: () => import('../../world/my-hero-academia/character/cast.js') },
  { number: 14, id: 'frieren', load: () => import('../../world/frieren/character/cast.js') },
]
export async function loadCast(realm) {
  const gallery = galleries.find((entry) => entry.id === realm)
  if (!gallery) throw new RangeError('Unknown cast ' + realm)
  const [{ cast }, { castModel }] = await Promise.all([gallery.load(), import('./model.js')])
  function create(id) {
    const design = cast.find((d) => d.id === id)
    if (!design) throw new RangeError('Unknown portrait ' + id)
    return castModel(design)
  }
  return { cast, create }
}
