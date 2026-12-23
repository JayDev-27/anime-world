// Preview crossings never read or write story rewards. Change the policy here
// once the journal defines which passages a traveler has earned.
export const realms = {
  leaf: ['Hidden Leaf', 'Vermilion seal', '#ff9965', '#932843', 'play=1'],
  ocean: ['Open sea', 'The rescue', '#70f8ff', '#1650ad', 'realm=water-seven'],
  water: ['Water Seven', 'Tide clock', '#59eeef', '#0064a2', 'realm=water-seven'],
  sand: ['Hidden Sand', 'Sun of the dunes', '#ffc055', '#af4125', 'realm=sand'],
  swordsmith: ['Swordsmith Village', 'Wisteria veil', '#d59eff', '#593aa4', 'realm=demon-slayer'],
  clover: ['Clover Kingdom', 'Four-leaf seal', '#9dff8a', '#1f6b3a', 'realm=black-clover'],
  enies: ['Enies Lobby', 'Ivory tribunal', '#a0fff0', '#056254', 'realm=water-seven'],
}
export function destinations(source) {
  const order = ['leaf', 'ocean', 'water', 'sand', 'swordsmith', 'clover', 'enies']
  const i = order.indexOf(source)
  if (i < 0) throw new RangeError('Unknown gate')
  return [...order.slice(i + 1), ...order.slice(0, i)]
}

export function passageURL(destination, slot) {
  if (!Object.hasOwn(realms, destination)) throw new RangeError('Unknown destination')
  const query = new URLSearchParams(realms[destination][4])
  query.set('gate', destination)
  query.set('traveler', slot === 'female' ? 'female' : 'male')
  return '?' + query
}

// Intersect the swept motion with the circular opening, from either side.
// A map warp, drone flight or spawn on the plane cannot initiate travel.
export function crosses(previous, next) {
  if (!previous || previous.z === 0 || previous.z * next.z > 0) return false
  const dx = next.x - previous.x,
    dy = next.y - previous.y,
    dz = next.z - previous.z
  if (dx * dx + dy * dy + dz * dz > 4) return false
  const t = -previous.z / dz
  const side = previous.x + t * dx,
    height = previous.y + t * dy
  return height > -0.65 && side ** 2 + (height + 1 - 2.25) ** 2 < 2.27 ** 2
}
