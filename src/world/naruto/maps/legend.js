// Map legend: categories, pin icons and one-line descriptions. Pure data and
// lookups, shared by the full map and its tests. Icons are drawn in a 24-unit
// box centred on the origin and stroked in the pin's ink.

export const categories = [
  {
    id: 'waypoint',
    name: 'Waypoints',
    color: '#71ddd6',
    kinds: ['open'],
    icon: 'M0-8L5 0 0 8-5 0Z M0-3.6L2.2 0 0 3.6-2.2 0Z',
  },
  {
    id: 'food',
    name: 'Food',
    color: '#f0a04e',
    kinds: ['ramen', 'cafe', 'grill'],
    icon: 'M-7-1H7C7 4 4 7 0 7S-7 4-7-1Z M-4-4C-3-6-5-7-4-9 M0-4C1-6-1-7 0-9 M4-4C5-6 3-7 4-9',
  },
  {
    id: 'civic',
    name: 'Village offices',
    color: '#ecc56c',
    kinds: ['tower', 'office', 'police', 'library', 'academy', 'hospital', 'exam'],
    icon: 'M-8-2L0-8 8-2Z M-6-2V5 M-2-2V5 M2-2V5 M6-2V5 M-8 7H8',
  },
  {
    id: 'shop',
    name: 'Shops and baths',
    color: '#de91c4',
    kinds: ['flowers', 'shop', 'baths', 'aviary'],
    icon: 'M-6-3H6L5 7H-5Z M-3-3V-5C-3-8 3-8 3-5V-3',
  },
  {
    id: 'home',
    name: 'Homes and clans',
    color: '#a8cd78',
    kinds: ['estate', 'apartment', 'home', 'inn'],
    icon: 'M-8 0L0-7 8 0 M-5-2V7H5V-2 M-1.6 7V2H1.6V7',
  },
  {
    id: 'training',
    name: 'Shrines and training',
    color: '#ec7559',
    kinds: ['shrine', 'dojo'],
    icon: 'M-9-6C-3-8 3-8 9-6 M-7-3H7 M-5-6V8 M5-6V8',
  },
]

const byKind = new Map(categories.flatMap((c) => c.kinds.map((k) => [k, c])))
export const category = (kind) => byKind.get(kind) ?? categories[2]

const lines = {
  open: 'An open waypoint. Travel here to arrive on foot at its edge.',
  ramen: 'A noodle counter with steaming bowls and a seat at the bar.',
  cafe: 'Tea, sweets and a quiet table off the street.',
  grill: 'Charcoal grills and long tables for teams after a mission.',
  tower: 'The seat of the village leader, above the round hall.',
  office: 'Desks, ledgers and assignment boards for village work.',
  police: 'Headquarters of the village guard.',
  library: 'Shelves of scrolls and records open to readers.',
  academy: 'Classrooms and a yard where new students train.',
  hospital: 'Wards and a clinic for injured shinobi.',
  exam: 'The tower at the heart of the exam ground.',
  flowers: 'Cut flowers and seedlings by the doorway.',
  shop: 'A lane shop with goods behind the counter.',
  baths: 'Steam rooms and outdoor pools fed by hot springs.',
  aviary: 'Messenger birds and their keepers.',
  estate: 'A walled clan house with a private court.',
  apartment: 'A small rented room above the street.',
  home: 'A family house in the lanes.',
  inn: 'Rooms for travellers around a courtyard.',
  shrine: 'A quiet shrine with lanterns and a stone path.',
  dojo: 'A training hall with a sprung floor.',
}
export const describe = (a) => lines[a.kind] ?? 'A place in the village.'

// The exam ground and the forest road lie south of the village wall.
export const outside = (a) => a.z > 77
export const regionName = (a) => (outside(a) ? 'Ground 44' : 'Hidden Leaf')

export function distanceLabel(from, a) {
  const d = Math.hypot(a.x - from.x, a.z - from.z)
  return d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'
}
