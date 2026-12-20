import { personalName, floorPlan } from '../maps/households.js'

const jobs = {
  carpenter: [
    'shipwright',
    'inspect the joists',
    'mark the timbers',
    'stow the mallets',
    'check the moorings',
    'Hear the tap from Dock One? Two quick knocks mean the plank is sound. One dull thud and we start again.',
    'Follow Shipwright Street south to the red doors at Dock One.',
  ],
  porter: [
    'porter',
    'take parcels to the quay',
    'collect orders',
    'load the last train',
    'bring crates in from the tide',
    'I carried a crate that whistled all the way up the steps. Six kettles and one very angry cook.',
    'The launch berth is west of Blue Station. Look for the sign facing the street.',
  ],
  sailor: [
    'deckhand',
    'read the tide',
    'watch for returning boats',
    'signal the night crew',
    'stand the late watch',
    'The rails sing a little before the whistle. You can hear them through the hull if you put your ear to the deck.',
    'Take the western channel around the city. Leave the rails to the sea train.',
  ],
  passenger: [
    'courier',
    'sort letters',
    'call on the shops',
    'meet the train',
    'carry night mail',
    'One letter today was addressed to the blue door by the canal. Do you know how many blue doors there are?',
    'All seven walks meet the spillway steps. Take either side of the water.',
  ],
  merchant: [
    'trader',
    'open the market',
    'check the prices',
    'count the day’s takings',
    'pack the market stalls',
    'I once traded a whole basket of oranges for a single map. It showed the city before they built over the old streets.',
    'Try the covered bridge halfway down the Grand Canal. The cafés are on both banks.',
  ],
}
export function portHour(t) {
  return (8 + t / 20) % 24
}
export function period(t) {
  const h = portHour(t)
  return h < 6 || h >= 21 ? 3 : h < 12 ? 0 : h < 16 ? 1 : 2
}
export function clockText(t) {
  const mins = Math.floor(portHour(t) * 60)
  return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0')
}
export function streetProfile(index, role) {
  const [job, ...lines] = jobs[role]
  return {
    id: 'resident-' + index,
    name: personalName(524 + index),
    role,
    job,
    tasks: lines.slice(0, 4),
    story: lines[4],
    tip: lines[5],
    index,
  }
}
const keepsakes = {
  letters: [
    'the letters',
    'The mail on my desk came from my brother. He’s been sailing for six years and he still addresses it to “the noisy house”.',
    'Does it get here?',
    'Every time. The post crew knows which windows rattle when the train rolls in.',
  ],
  music: [
    'the mandolin',
    'I built the mandolin upstairs from an old rowboat. When it rains, it goes sharp.',
    'Can you play?',
    'Two tunes. One calls the cat home, and one sends the neighbours running.',
  ],
  garden: [
    'the seedlings',
    'Those little shoots upstairs came from a fruit crate. They’ve survived three floods and my cooking.',
    'What are they?',
    'Give them a year. I’m hoping for lemons, but the porter swears they’re melons.',
  ],
  reading: [
    'the books',
    'I buy old logbooks by the pound. There’s one upstairs with a whole island crossed out in red ink.',
    'Where was it?',
    'Three days east of here, if you believe the captain. He also wrote that he caught the moon in a net.',
  ],
  supper: [
    'the bread',
    'See that loaf upstairs? My sister bakes an extra one whenever a storm’s coming.',
    'For you?',
    'For whoever gets stranded here. Last time we had eight sailors sleeping on the floor.',
  ],
  painting: [
    'the mask',
    'My first carnival mask is on the desk upstairs. One eye is a little higher than the other.',
    'An accident?',
    'On purpose! I made it on a boat. Everything looked straight until I came ashore.',
  ],
}
export function homeProfile(home) {
  const { role, job, story, early, late } = home.trade
  return {
    id: 'owner-' + home.id,
    index: home.id,
    name: home.owner,
    role,
    job,
    story,
    home,
    keepsake: keepsakes[floorPlan(home, true).home],
    tasks: [
      early.toLowerCase(),
      'serve the midday customers',
      late.toLowerCase(),
      'prepare for tomorrow',
    ],
    tip:
      home.id === 523
        ? 'The sea train leaves from Blue Station, along the waterfront to the east.'
        : 'Take the right-hand stairs to see how we live upstairs. Come back down the same way.',
  }
}
export function activity(person, t) {
  if (onBreak(person, t)) return 'take a lunch break'
  return person.tasks[period(t)]
}
export function onBreak(person, t) {
  const pause = (portHour(t) + (person.index % 4) * 0.17) % 24
  return pause >= 12 && pause < 12.65
}
// Integrate smooth stops into each walking circuit. Both position and velocity
// stay continuous when a worker pauses or makes a turn at the end of a lane.
export function routeTime(t, i) {
  const offset = i * 5.737,
    cycle = 32 + (i % 7),
    u = t + offset
  const phase = u % cycle
  const run = cycle - 6
  const rounded = Math.min(run, phase)
  const distance =
    rounded < 1
      ? (rounded * rounded) / 2
      : rounded > run - 1
        ? run - 1 - (run - rounded) ** 2 / 2
        : rounded - 0.5
  return {
    time: Math.floor(u / cycle) * (run - 1) + distance,
    gait: Math.min(1, phase, Math.max(0, run - phase)),
  }
}

// The first station is for making things and the second handles orders.
// Street stops share the hand poses, but never swing hammers in a crowd.
const stations = {
  coffee: ['pour', 'serve'],
  bread: ['knead', 'serve'],
  fish: ['weigh', 'wrap'],
  inn: ['write', 'serve'],
  glass: ['inspect', 'wrap'],
  lamp: ['inspect', 'polish'],
  mask: ['paint', 'polish'],
  cloth: ['stitch', 'fold'],
  chart: ['write', 'read'],
  book: ['stitch', 'read'],
  coin: ['weigh', 'write'],
  mail: ['stamp', 'read'],
  customs: ['stamp', 'write'],
  rope: ['splice', 'fold'],
  oar: ['plane', 'polish'],
  keel: ['hammer', 'plane'],
}
export function occupation(p) {
  if (p.talking) return 'talk'
  if (p.profile.role === 'porter') return p.gait > 0.1 ? 'carry' : 'brace'
  if (p.rest) return 'drink'
  if (p.shift === 3) return 'lantern'
  if (p.gait > 0.08) return 'walk'
  if (!p.profile.home)
    return { sailor: 'lookout', passenger: 'read', carpenter: 'inspect', merchant: 'weigh' }[
      p.profile.role
    ]
  if (p.shift === 2) return ['polish', 'write', 'fold'][p.profile.index % 3]
  return stations[p.profile.home.trade.stock][p.station]
}

export function shopProfile(home, assistant) {
  const index = assistant ? 6237 + home.id * 7 : 3109 + home.id * 5
  const visitor = streetProfile(
    index,
    assistant ? home.trade.role : home.id % 3 ? 'passenger' : 'sailor',
  )
  const { stock, early, late } = home.trade
  const orders = {
    coffee: 'a flask of coffee for the dawn train',
    keel: 'two replacement ribs for my sloop',
    glass: 'a storm lantern with blue glass',
    cloth: 'a new topsail',
    chart: 'a chart of the western shoals',
    book: 'a tide almanac',
    inn: 'a dry bunk',
    bread: 'a dozen rolls for the night crew',
    coin: 'change for the boatman',
    mask: 'a silver gull mask',
    lamp: 'a new wick',
    fish: 'a sea bass for supper',
    mail: 'a letter from my sister',
    customs: 'a second copy of my landing papers',
    rope: 'a coil of hemp',
    oar: 'a matched pair of oars',
  }
  const order = orders[stock]
  if (assistant) {
    visitor.job = 'apprentice ' + home.trade.job
    visitor.tasks = [
      early.toLowerCase(),
      'take the next order',
      late.toLowerCase(),
      'sweep the floor',
    ]
    visitor.story = 'I work with ' + home.owner + '. ' + home.trade.story
    visitor.tip = 'The counter is inside the main room. The stairs are on the right as you come in.'
  } else {
    visitor.job = 'customer'
    visitor.tasks = ['check the price', 'collect my order', 'meet the last launch', 'head home']
    visitor.story =
      'I came in for ' +
      order +
      '. ' +
      home.owner.split(' ')[0] +
      ' set it aside for me before the morning rush.'
  }
  return visitor
}
