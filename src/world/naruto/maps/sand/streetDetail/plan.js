import { shadePairs } from './lanes.js'
import { grid, local, seed, streets } from './engine.js'
import { houses, ground, destinations } from '../route.js'
import {
  outer,
  roads,
  regions,
  infill,
  avenues,
  dome,
  plazaRadius,
} from '../basin.js'
import { population, wardRoutes } from '../routine.js'
import { bridges } from '../links.js'
import { venues } from '../districts.js'
const secondary = new Set(infill)
export const profiles = {
  trade: ['produce', 'basket', 'counter', 'cargo', 'spices', 'tea'],
  home: ['jars', 'wash', 'stool', 'garden', 'rack', 'bench'],
  medical: ['medicine', 'stretcher', 'cart', 'herbs', 'bench'],
  watch: ['board', 'standards', 'scrolls', 'cargo', 'bench'],
  craft: ['puppet', 'tools', 'timber', 'gears', 'cart'],
  school: ['target', 'dummies', 'scrolls', 'rack', 'bench'],
  garden: ['herbs', 'garden', 'jars', 'nursery'],
  birds: ['perches', 'grain', 'cargo', 'water'],
  gate: ['cargo', 'standards', 'board', 'water'],
}
for (const key of ['medical', 'garden', 'home', 'trade', 'watch'])
  profiles[key].push('shadeTree')
const landmarkProfiles = [
  'medical',
  'watch',
  'birds',
  'garden',
  'craft',
  'school',
  'home',
  'home',
  'watch',
  'trade',
  'watch',
  'craft',
]
const wards = [
  'garden',
  'craft',
  'school',
  'watch',
  'watch',
  'home',
  'school',
  'home',
  'medical',
  'trade',
  'craft',
  'trade',
]
export function profile(a) {
  if (a.kind !== undefined) return landmarkProfiles[a.kind]
  if (a.ward !== undefined) return wards[a.ward]
  const n = a.venue.name
  if (Math.abs(a.x) < 16 && Math.abs(a.z) < 18) return 'trade'
  if (/Puppet|Carv|Joint|Timber/.test(n)) return 'craft'
  if (/Clinic|Herb|Apothecary|Heal/.test(n)) return 'medical'
  if (/Academy|Training|Dojo/.test(n)) return 'school'
  if (/Guard|HQ|Watch|Signal/.test(n)) return 'watch'
  return a.venue.lot === 2 ? 'home' : a.venue.lot === 3 ? 'trade' : 'home'
}
export function plan(slice = false) {
  const reserved = grid(8)
  const reserve = (x, z, r) => reserved.add({ x, z, r })
  for (const [, z, x = 0] of destinations) reserve(x, z, 1.65)
  for (const p of [...population(), ...wardRoutes()])
    for (const l of p.route.legs)
      for (let i = 0; i <= Math.ceil(l.size); i++)
        reserve(
          l.x + (l.dx * i) / Math.ceil(l.size),
          l.z + (l.dz * i) / Math.ceil(l.size),
          0.79,
        )
  for (const path of roads)
    for (const [i, [x, z]] of path.entries()) {
      if (!i) continue
      const [u, v] = path[i - 1]
      for (let j = 0; j < 10; j++)
        reserve(
          x + ((u - x) * j) / 10,
          z + ((v - z) * j) / 10,
          path.kind === 'primary' && z < 35 ? 5.5 : 2.1,
        )
    }
  for (const v of venues)
    for (let i = -10; i <= 10; i++)
      reserve(v.x + v.side * 8.5, v.z - 7.5 + i, 1.15)
  for (const a of houses)
    for (let i = 0; i <= 4; i++) reserve(a.x - a.entry * (a.r + i), a.z, 1.7)
  for (const s of [-1, 1]) {
    reserve(s * 4, 28, 7)
    reserve(s * 4, -24, 7)
    reserve(-130 + s * 10, -412, 3.2)
  }
  const engine = streets({
    allowed: (a) => a.r === 0 || profiles[a.profile].includes(a.type),
    height: (x, z, category) =>
      ['wall', 'overhead', 'counter', 'roof'].includes(category)
        ? 0
        : ground(x, z, 0),
    clear: ({ x, z, r }) =>
      ground(x, z) === 0 &&
      !(Math.abs(x) < 2.65 + r && z > -40) &&
      !reserved
        .around(x, z, 10)
        .some((b) => (b.x - x) ** 2 + (b.z - z) ** 2 < (r + b.r) ** 2),
  })
  function put(a, type, slot, u, v, r, category, lift = 0) {
    const id = a.id + '/street/' + slot,
      h = seed(id)
    const interaction = r
      ? {
          shadeTree: 'Rest',
          board: 'Read orders',
          jars: 'Drink',
          water: 'Drink',
          bench: 'Rest',
          target: 'Practice',
          dummies: 'Practice',
          puppet: 'Test joint',
          medicine: 'Check delivery',
          produce: 'Buy dates',
          spices: 'Buy dates',
          counter: 'Buy dates',
          scrolls: 'Read dispatch',
        }[type] || 'Inspect ' + type
      : null
    const o = {
      id,
      ...local(a, u, v),
      yaw: a.yaw,
      r,
      type,
      category,
      lift,
      building: a.id,
      district: a.district,
      profile: a.profile,
      variant: h % 10,
      material: (h >>> 12) % 5,
      scale: 1,
      interaction,
      animation:
        {
          flight: 'flight',
          garden: 'wind',
          herbs: 'wind',
          nursery: 'wind',
          puppet: 'joint',
          board: 'paper',
        }[type] ||
        ([
          'laundry',
          'awning',
          'crest',
          'standards',
          'produce',
          'spices',
          'medicine',
          'tea',
          'puppet',
          'basket',
          'grain',
          'counter',
        ].includes(type)
          ? 'cloth'
          : type === 'lantern'
            ? 'light'
            : null),
      collision: r
        ? 'interactive solid'
        : category === 'overhead'
          ? 'overhead'
          : lift
            ? 'wall-mounted'
            : 'traversable',
      lod:
        type === 'standard' || type === 'gallery'
          ? [45, 140, 145]
          : [35, 80, 145],
      states:
        a.profile === 'trade'
          ? 'shuttered during attacks'
          : type === 'medicine'
            ? 'emergency stock'
            : 'all',
    }
    if (!engine.place(o)) return
    if (r && type !== 'shadeTree') {
      const p = local(o, a.profile === 'gate' ? -1.43 : 1.43, 0.37)
      if (
        ground(p.x, p.z) === 0 &&
        !engine.blocked(p.x, p.z) &&
        !reserved
          .around(p.x, p.z, 3)
          .some((b) => Math.hypot(p.x - b.x, p.z - b.z) < b.r + 0.3)
      )
        o.anchor = p
    }
    return o
  }
  // Keep both sides of every axis active outside the through corridor.
  for (const road of avenues) {
    const a = {
      id: 'avenue.' + road.id,
      x: dome.x,
      z: dome.z,
      yaw: road.angle,
      profile: 'trade',
      district: road.name + ' Avenue',
    }
    for (const side of [-1, 1])
      put(
        a,
        'standard',
        'court-flag' + side,
        side * 8,
        plazaRadius + 5,
        0,
        'overhead',
        3.45,
      )
    put(a, 'produce', 'stall', 8, plazaRadius + 5, 1, 'frontage')
    put(
      { ...a, profile: 'home' },
      'bench',
      'rest',
      -8,
      plazaRadius + 5,
      1,
      'frontage',
    )
    put(
      { ...a, profile: 'watch' },
      'standards',
      'marker',
      -8,
      plazaRadius + 9,
      1,
      'frontage',
    )
    put(a, 'shadeTree', 'shade', -10.6, plazaRadius + 5, 1.3, 'court')
  }
  const buildings = [...houses, ...outer]
  if (!slice)
    for (const { a, b, x, z, yaw, gap } of shadePairs(buildings)) {
      const lane = put(
        {
          id: a.id,
          x,
          z,
          yaw,
          profile: profile(a),
          district: regions[a.ward] || a.venue?.name,
        },
        'lane',
        'lane',
        0,
        0,
        0,
        'overhead',
        Math.min(7.6, a.h - 0.52, b.h - 0.52),
      )
      if (lane) {
        lane.span = gap
        lane.other = b.id
        lane.lod = [40, 124, 140]
      }
    }
  for (const b of buildings) {
    const old = !!b.venue,
      central = old && Math.abs(b.x) < 16
    if (slice && !(old || b.kind <= 1)) continue
    const a = {
      ...b,
      profile: profile(b),
      yaw: old ? (-b.entry * Math.PI) / 2 : b.yaw || 0,
      district: old ? b.venue.name : regions[b.ward] || b.name,
    }
    if (central && a.profile === 'trade') a.yaw *= -1
    let baySide = 0
    const shop = a.profile === 'trade' || a.profile === 'craft'
    if (b.kind === undefined && !old && (shop || seed(a.id) % 3 === 0)) {
      const side = seed(a.id) % 2 ? 1 : -1
      baySide = side
      const yaw =
        a.yaw + side * Math.asin(Math.min(0.8, (a.open ? 4.75 : 3.78) / a.r))
      put({ ...a, yaw }, 'bay', 'sidebay', 0, a.r - 0.11, 0, 'wall')
    }
    const dx = Math.abs(b.x - dome.x),
      dz = Math.abs(b.z - dome.z)
    const setback = Math.min(dx, dz, Math.abs(dx - dz) / Math.SQRT2) - a.r
    const gallery =
      !old && b.kind === undefined && setback >= 8 && setback < 18 && a.h > 8
    if (gallery) put(a, 'gallery', 'porch-shade', 0, a.r, 0, 'overhead', 5.78)
    const types = profiles[a.profile]
    const major = a.kind !== undefined
    const small = secondary.has(b)
    if (
      !gallery &&
      !major &&
      !small &&
      a.h > 9 &&
      (old || seed(a.id) % 3 === 0)
    ) {
      const balcony = put(
        a,
        'loggia',
        'balcony',
        0,
        0,
        0,
        'overhead',
        old ? 6.68 : 5.4,
      )
      if (balcony) balcony.radius = a.r
    }
    if (old && !(central && a.profile === 'trade'))
      put(a, 'porch', 'threshold', 0, a.r + 1.94, 0, 'ground')
    if (central && a.x < 0 && [12, -18, 42].includes(a.z)) {
      const sail = put(
        { ...a, x: 0, yaw: 0 },
        'arcade',
        'sail',
        0,
        0,
        0,
        'overhead',
        6.15,
      )
      if (sail)
        sail.other = buildings.find((b) => b.x === -a.x && b.z === a.z)?.id
    }
    const sideRadius = a.r,
      frontRadius = a.r
    for (const side of [-1, 1]) {
      const h = seed(a.id + side)
      const market = central && a.profile === 'trade'
      const t = major
        ? types[side > 0 ? 0 : 1]
        : market
          ? side > 0
            ? 'produce'
            : 'spices'
          : types[h % (types.length - Number(types.includes('shadeTree')))]
      const u = side * (old ? 4.65 : major ? 5.65 : 3.94)
      const v = old ? a.r + 0.22 : a.r + 2
      const radius = old ? 0.77 : 1.03
      if (
        major ||
        old ||
        a.open ||
        h % ({ trade: 3, craft: 3, watch: 6, medical: 5 }[a.profile] || 4) === 0
      )
        put(a, t, 'stand' + side, u, v, radius, 'frontage')
      if (major) {
        if (a.profile === 'birds' && side === 1)
          put(a, 'flight', 'couriers', 0, a.r + 6, 0, 'overhead', a.h + 2)
        put(
          a,
          'crest',
          'crest' + side,
          side * (a.kind <= 1 ? 4.95 : 4.6),
          a.r + 1.17,
          0,
          'overhead',
          3.1,
        )
        put(a, 'paving', 'walk' + side, side * 2.5, a.r + 7, 0, 'ground')
        if (a.kind === 0)
          put(
            a,
            side > 0 ? 'medicine' : 'stretcher',
            'triage' + side,
            side * 8.2,
            a.r + 11,
            1.05,
            'court',
          )
        if (a.kind <= 1) {
          put(
            a,
            a.kind === 0 ? 'cart' : 'standards',
            'delivery' + side,
            side * 5.7,
            a.r + 10,
            1.04,
            'court',
          )
          put(
            a,
            a.kind === 0 ? 'herbs' : 'bench',
            'waiting' + side,
            side * 11,
            a.r + 13,
            1.04,
            'court',
          )
        }
      }
      if (major)
        put(
          a,
          types[
            2 + (h % (types.length - 2 - Number(types.includes('shadeTree'))))
          ],
          'court' + side,
          side * 9,
          a.r + 9,
          1.03,
          'court',
        )
      const angle =
        side *
        (baySide === side ? 1.36 : old ? 1.01 : a.kind === 1 ? 0.687 : 0.782)
      const facade = { ...a, yaw: a.yaw + angle }
      put(
        facade,
        side === 1 ? 'pipe' : 'vent',
        'service' + side,
        0,
        sideRadius + 0.035,
        0,
        'wall',
        3.65,
      )
      if (!gallery && a.h > 9 && side < 0 && baySide !== side)
        put(
          facade,
          old ? 'laundry' : 'awning',
          'canopy',
          0,
          sideRadius + 0.3,
          0,
          'overhead',
          5.6,
        )
    }
    if (central && a.profile === 'trade')
      put(a, 'display', 'counter', 0, a.r + 1.69, 0, 'counter', 1.29)
    put(
      a,
      'lantern',
      'lamp',
      old ? 1.88 : a.open ? 2.4 : 1.27,
      frontRadius + (old ? 2.05 : a.open ? 1.76 : 0.36),
      0,
      'wall',
      old ? 2.85 : a.open ? 3.71 : 3.18,
    )
    if (old && !a.dome)
      put(a, 'aerial', 'roof', 0, -a.r + 0.38, 0, 'roof', a.h + 0.12)
    if (!old && seed(a.id) % 3 === 0)
      put(a, 'drift', 'lee', -a.r * 0.37, frontRadius + 0.1, 0, 'ground')
    if (!old) put(a, 'wear', 'sill', 0, a.r + 2.9, 0, 'ground')
  }
  for (const side of [-1, 1]) {
    const a = {
      id: 'south' + side,
      x: side * 4.6,
      z: 0,
      yaw: Math.PI,
      profile: 'gate',
      district: 'Pass',
    }
    put(a, side > 0 ? 'board' : 'cargo', 'check', 0, -46.2, 0.95, 'court')
  }
  for (let i = 0; i < 23; i++) {
    const a = {
      id: 'walk' + i,
      x: 0,
      z: 49 - i * 3.52,
      yaw: 0,
      profile: 'trade',
      district: 'Avenue',
    }
    put(a, 'wear', 'track', 0, 0, 0, 'ground')
    if (i > 1 && i < 20) put(a, 'border', 'stones', 0, 0, 0, 'ground')
  }
  for (const { a, b, dx, dz } of bridges) {
    for (const [i, lot] of [a, b].entries()) {
      const yaw = Math.atan2(dx, dz) + (i ? Math.PI : 0)
      const terrace = {
        ...lot,
        yaw,
        profile: 'home',
        district: regions[lot.ward],
      }
      put(terrace, 'ladder', 'access', 0, -lot.r - 0.12, 0, 'wall', lot.h / 2)
      put(terrace, 'bridgeLamp', 'rail', 1.39, lot.r, 0, 'roof', lot.h)
      // The long side follows the crossing. The nearest mat edge stays
      // outside the bridge's 2.62 m wide center line.
      put(
        { ...terrace, yaw: yaw + Math.PI / 2 },
        i === 0 ? 'terrace' : 'roofGarden',
        'tea',
        0,
        Math.min(4.5, lot.r - 2.15),
        0,
        'roof',
        lot.h,
      )
    }
  }
  const gardens = outer.filter((b) => [0, 1, 3, 7, 9].includes(b.kind))
  for (const b of gardens)
    for (const side of [-1, 1]) {
      const a = { ...b, profile: profile(b), district: b.name, yaw: 0 }
      for (const d of [13, 16, 19, 22])
        if (put(a, 'shadeTree', 'tree' + side, side * d, a.r + 9, 1.3, 'court'))
          break
    }
  for (const b of houses.filter(
    (a) => a.venue.lot === 2 || (a.z === 12 && Math.abs(a.x) < 16),
  )) {
    const a = {
      ...b,
      profile: 'home',
      district: b.venue.name,
      yaw: (-b.side * Math.PI) / 2,
    }
    for (const u of [7.4, -7.4])
      if (put(a, 'shadeTree', 'tree', u, b.r + 0.52, 1.3, 'court')) break
  }
  // Only reserve clear, separated work positions once every solid is known.
  const occupied = grid(4)
  for (const a of engine.objects) {
    const p = a.anchor
    if (!p) continue
    if (
      engine.blocked(p.x, p.z) ||
      occupied
        .around(p.x, p.z, 2)
        .some((b) => Math.hypot(p.x - b.x, p.z - b.z) < 1.8) ||
      (Math.abs(p.x) < 3 && p.z > -60)
    )
      delete a.anchor
    else {
      occupied.add(p)
      // Reserve a short second work position for checking the other end
      // of a display. Every sampled step must clear the walking network.
      if (a.profile === 'gate') continue
      const end = local(a, 1.43, 1.67)
      const path = Array.from({ length: 9 }, (_, i) =>
        local(a, 1.43, 0.37 + (i * 1.3) / 8),
      )
      if (
        path.every(
          ({ x, z }) =>
            ground(x, z) === 0 &&
            !engine.blocked(x, z) &&
            !reserved
              .around(x, z, 4)
              .some((b) => Math.hypot(b.x - x, b.z - z) < b.r + 0.35) &&
            !occupied
              .around(x, z, 3)
              .some((b) => b !== p && Math.hypot(b.x - x, b.z - z) < 1.5),
        )
      ) {
        a.workEnd = end
        occupied.add(end)
      }
    }
  }
  // Roof furniture occupies a different elevation than the public road.
  const blockers = grid(8)
  for (const a of engine.objects) {
    if (a.type === 'terrace' || a.type === 'roofGarden')
      blockers.add({ ...a, w: 2.57, d: 1.26, h: 2.8 })
    if (a.type === 'porch')
      for (const side of [-1, 1])
        blockers.add({
          ...local(a, side * 2.19, -1.88),
          building: a.building,
          yaw: a.yaw,
          w: 0.33,
          d: 0.33,
          h: 1,
          y: 0,
        })
  }
  const solid = engine.blocked
  engine.blocked = (x, z, y = 0, broken) => {
    if (y <= 1.5 && solid(x, z, broken)) return true
    return blockers.around(x, z, 4).some((b) => {
      if (broken?.has(b.building) || y < b.y - 0.15 || y > b.y + b.h)
        return false
      const dx = x - b.x,
        dz = z - b.z,
        c = Math.cos(b.yaw),
        s = Math.sin(b.yaw)
      return (
        Math.abs(dx * c - dz * s) < b.w + 0.18 &&
        Math.abs(dx * s + dz * c) < b.d + 0.18
      )
    })
  }
  return engine
}
