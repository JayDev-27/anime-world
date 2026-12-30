// Preview crossings never read or write story rewards. Change the policy here
// once the journal defines which passages a traveler has earned.
export const realms = {
  leaf: ['Hidden Leaf', 'Vermilion seal', '#ff9965', '#932843', 'play=1'],
  ocean: ['Open sea', 'The rescue', '#70f8ff', '#1650ad', 'realm=water-seven'],
  water: ['Water Seven', 'Tide clock', '#59eeef', '#0064a2', 'realm=water-seven'],
  sand: ['Hidden Sand', 'Sun of the dunes', '#ffc055', '#af4125', 'realm=sand'],
  rain: ['Hidden Rain', 'Amegakure', '#90ddff', '#384c88', 'realm=rain'],
  swordsmith: ['Swordsmith Village', 'Wisteria veil', '#d59eff', '#593aa4', 'realm=demon-slayer'],
  clover: ['Clover Kingdom', 'Four-leaf seal', '#9dff8a', '#1f6b3a', 'realm=black-clover'],
  bleach: ['Soul Society', 'Gates of the Seireitei', '#f4efe2', '#4a4f57', 'realm=bleach'],
  jjk: ['Jujutsu Kaisen', 'The silent bell', '#bbd7ff', '#463274', 'realm=jujutsu-kaisen'],
  solo: ['Solo Leveling', 'Beyond the breach', '#99ceff', '#33216c', 'realm=solo-leveling'],
  chainsaw: ['Chainsaw Man', 'Rain on the railway', '#ffba78', '#702430', 'realm=chainsaw-man'],
  dragon: ['Dragon Ball', 'The sky road', '#ffe781', '#af4118', 'realm=dragon-ball'],
  titan: ['Attack on Titan', 'The southern gate', '#fbe1aa', '#7e341c', 'realm=attack-on-titan'],
  ghoul: ['Tokyo Ghoul', 'Coffee at dusk', '#fa9bbd', '#651535', 'realm=tokyo-ghoul'],
  alchemy: ['Fullmetal Alchemist', 'The central rail', '#F4C375', '#7F3030', 'realm=fullmetal-alchemist'],
  tempest: ['Tensura', 'The forest charter', '#91EADB', '#196B76', 'realm=tensura'],
  frieren: ['Frieren', 'Beyond the plateau', '#CEDEFA', '#574787', 'realm=frieren'],
  academy: ['My Hero Academia', 'Rescue school', '#FFE77B', '#275895', 'realm=my-hero-academia'],
  castle: ['Infinity Castle', 'Halls without end', '#ffcf8a', '#7a2414', 'realm=infinity-castle'],
  enies: ['Enies Lobby', 'Ivory tribunal', '#a0fff0', '#056254', 'realm=water-seven'],
}
// Direct visits and title choices share one lookup. Only an explicit gate
// request places a traveler at an arch. Ordinary links use the normal start.
export function realmFromQuery(query) {
  const slug = query.get('realm')
  if (slug === 'ghoul') return 'ghoul'
  if (slug === 'water-seven') {
    const gate = query.get('gate')
    return gate === 'ocean' || gate === 'enies' ? gate : 'water'
  }
  if (!slug) return query.has('play') ? 'leaf' : undefined
  return Object.keys(realms).find(id => realms[id][4] === 'realm=' + slug)
}

export function destinations(source) {
  const tour = ['leaf', 'ocean', 'water', 'sand', 'rain', 'swordsmith', 'clover', 'bleach', 'jjk', 'solo', 'chainsaw', 'dragon', 'titan', 'ghoul', 'alchemy', 'tempest', 'frieren', 'academy', 'enies']
  // Infinity Castle belongs to the valley and is entered through its ruin, so it
  // stays off the tour: its own gate offers the valley first, others list it last.
  if (source === 'castle') return ['swordsmith', ...tour.filter((id) => id !== 'swordsmith')]
  const i = tour.indexOf(source)
  if (i < 0) throw new RangeError('Unknown gate')
  return [...tour.slice(i + 1), ...tour.slice(0, i), 'castle']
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
