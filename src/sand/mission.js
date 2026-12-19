import { destinations, houses } from './route.js'
import { venues } from './districts.js'
const leads = [
  [
    'Sentry',
    'Show your orders to the gate sentry',
    'The Kazekage is missing. Report to the captain at Shinobi HQ.',
  ],
  [
    'Captain',
    'Meet the captain at Shinobi HQ',
    'Akatsuki took Gaara beyond the south pass. A scout survived. Ask the medic.',
  ],
  [
    'Medic',
    'Question the medic at Wind Clinic',
    'The scout brought back a broken joint. Take it to Puppet Works.',
  ],
  [
    'Artisan',
    'Identify the fragment at Puppet Works',
    'Caravan brass. Follow the red flags east of the desert landing.',
  ],
  [
    'Raider',
    'Defeat the raider at the desert camp',
    'The map points beyond the dunes. Bring it to the captain.',
  ],
  [
    'Captain',
    'Return the map to Shinobi HQ',
    'The rescue team has the route. Await orders at headquarters.',
  ],
]
export function dispatch(storage, suffix = '') {
  const key = 'aw:sand:dispatch:1' + suffix
  const data = {
    stage: 0,
    phase: 0,
    seals: 0,
    coins: 4,
    dates: 0,
    trained: false,
    cache: false,
    checkpoint: 0,
    visited: [],
    jobs: [],
  }
  try {
    const raw = JSON.parse(storage.getItem(key))
    if (raw?.version === 1) {
      for (const [field, max] of Object.entries({
        stage: leads.length,
        phase: 6,
        seals: 31,
        coins: 10 + houses.length,
        dates: 4,
        checkpoint: destinations.length - 1,
      }))
        if (
          Number.isInteger(raw[field]) &&
          raw[field] >= 0 &&
          raw[field] <= max
        )
          data[field] = raw[field]
      if (Array.isArray(raw.jobs))
        data.jobs = houses
          .map((a) => a.venue.id)
          .filter((id) => raw.jobs.includes(id))
      data.trained = raw.trained === true
      data.cache = raw.cache === true
      if (Array.isArray(raw.visited))
        data.visited = [
          ...new Set(
            raw.visited.filter((id) => venues.some((v) => v.id === id)),
          ),
        ]
    }
  } catch {
    /* Start fresh on invalid or unavailable storage. */
  }
  function save() {
    try {
      storage.setItem(key, JSON.stringify({ ...data, version: 1 }))
      return true
    } catch {
      return false
    }
  }
  function speak(name, fallback) {
    if (name === 'Supply cache') {
      if (data.cache) return 'The cache is empty.'
      data.cache = true
      data.coins += 3
      save()
      return 'Recovered three caravan coins.'
    }
    const venue = venues.find((v) => v.role === name)
    if (venue && !data.visited.includes(venue.id)) data.visited.push(venue.id)
    const lead = leads[data.stage]
    let line
    if (lead?.[0] === name) {
      line = lead[2]
      data.stage++
    } else if (
      name === 'Trader' ||
      (name.startsWith('Vendor ·') && name.endsWith('trading'))
    ) {
      if (data.coins >= 2 && data.dates < 4) {
        data.coins -= 2
        data.dates++
        line = 'Two coins for a packet of dates. Press G to recover health.'
      } else line = 'No trade today. Check your purse or pack.'
    } else if (name === 'Instructor' && !data.trained) {
      data.trained = true
      data.coins += 2
      line = 'Guard with B and strike with X. Take two coins for the road.'
    } else
      line = {
        Captain: 'The patrols are waiting for news from the gate.',
        Medic: 'Your wounds have been dressed.',
        Artisan: 'Every puppet leaves a maker’s mark in its joints.',
        Teacher:
          'Let the raider commit to a strike before you drop your guard.',
        Instructor: 'Keep your guard up when the raider raises his arms.',
        Innkeeper: 'Your room is ready. The inn is now your checkpoint.',
        Quartermaster: 'Follow the red standards east from the desert landing.',
        Weaver: 'Our red cloth marks the caravan route.',
      }[name]
    if (name === 'Innkeeper') data.checkpoint = 10
    save()
    return line ? name + '   ·   ' + line : fallback(name)
  }
  return {
    data,
    save,
    speak,
    goal: () =>
      leads[data.stage]?.[1] ?? 'Route secured   ·   Await rescue orders',
  }
}
export function duel() {
  let health = 5,
    foe = 5,
    clock = 0,
    cooldown = 0
  return {
    get health() {
      return health
    },
    heal() {
      health = 5
    },
    update(dt, guard, hit) {
      clock += dt
      cooldown -= dt
      if (hit && cooldown <= 0) {
        foe--
        cooldown = 0.42
      }
      if (foe <= 0) {
        foe = 5
        clock = 0
        return 'won'
      }
      if (clock >= 1.6) {
        clock = 0
        if (!guard) health--
      }
      if (health <= 0) {
        health = foe = 5
        clock = 0
        return 'lost'
      }
      return (
        'Health ' +
        health +
        ' / 5     Raider ' +
        foe +
        ' / 5     ' +
        (clock > 1 ? 'B   Guard!' : 'X   Strike')
      )
    },
  }
}
