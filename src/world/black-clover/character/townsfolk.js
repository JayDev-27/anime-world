import * as T from 'three/webgpu'
import { lay } from '../../../shared/combat/bystanders.js'
import {
  covered,
  footing,
  ground,
  places,
  placed,
  random,
  roads,
  rooms,
  way,
  within,
} from '../maps/plan.js'
import { astride, broomGeometry } from './broom.js'
import { cast, shapeOf } from './cast.js'
import { activeAlly } from '../../../shared/allies.js'
import { squadKey, squadMember, squadModel } from './squad-model.js'
import { person } from './figure.js'
import { glance, seated, strike } from './poses.js'

// Everyone who lives here. Members of the squads and people of the towns come
// from cast.js; no other realm shares a body with them.
const { sin, cos, hypot, atan2, abs, PI } = Math
// People outdoors with something to say. The rest talk where they work.
export const speakers = [
  ['lily', -58.6, -647.4, 0.6, 'clasp'],
  ['keeper', 38.5, -683.5, -1.1, 'hold', 'elder'],
  ['grocer', 5.1, -346, -PI / 2, 'hips', 'merchant'],
  ['steward', 68, -350, -PI / 2, 'fold', 'soldier'],
  ['guard', 6.6, -181, PI, 'stand', 'guard'],
  ['herald', -84, 7, PI / 2, 'hold', 'scholar'],
  ['noble', 9.6, -8, PI, 'clasp', 'noblewoman'],
  ['asta', -319, -294, 1.2, 'pushups'],
  ['luck', -321, -305.4, 0.2, 'hips'],
  ['magna', -320.6, -302.6, 2.9, 'fold'],
  ['nacht', -313, -290, -1.76, 'stand', 'soldier'],
  ['mimosa', -296, 104, 1.04, 'clasp', 'dawnB'],
  ['sentry', -293, 109, PI / 2, 'fold', 'dawnB'],
  ['villager', 262.5, -353, 0.3, 'clasp', 'farmwife'],
  ['warden', 513, -66, PI, 'hips', 'guard'],
  ['angler', 226, 351, 0.4, 'stand', 'fisher'],
].map(([id, x, z, yaw, pose, who = id]) => ({ id, x, z, yaw, pose, who }))

/** Who plays each part inside a house. */
const parts = {
  lady: ['noblewoman', 'farmwife'],
  tailor: ['merchant'],
  apothecary: ['elder', 'scholar'],
  patron: ['traveller', 'soldier', 'farmer'],
  regular: ['fisher', 'smith', 'farmer'],
  artificer: ['smith'],
  mother: ['farmwife'],
  child: ['girl', 'boy', 'lad'],
  carpenter: ['smith', 'farmer'],
  innkeeper: ['barmaid'],
  lodger: ['traveller', 'soldier'],
  granny: ['farmwife'],
  netmaker: ['islander'],
  host: ['islander'],
  bather: ['fisher'],
  sentinel: ['guard'],
  chairman: ['nobleman'],
  clerk: ['scholar'],
  clerkess: ['scholar'],
  witness: ['farmer'],
  teacher: ['scholar'],
  pupil: ['lad'],
}
const seats = { sofa: 0.47, armchair: 0.47, chair: 0.47, stool: 0.45, pew: 0.46, throne: 0.7 }
/** Everyone with a place inside a building, and what they do there. */
export function occupants() {
  const list = [],
    taken = new Set(speakers.map((s) => s.id))
  for (const [n, room] of rooms.entries())
    for (const [i, s] of (room.plan.spots ?? []).entries()) {
      let who = parts[s.who]?.[n % parts[s.who].length] ?? s.who
      if (s.who === 'father') who = room.id === 'church' ? 'orsi' : 'elder'
      const named = !parts[s.who] && !room.home && who === s.who
      if (named && taken.has(who)) continue
      const [x, z] = placed(room, s.x, s.z)
      let seat = 0
      if (seated.has(s.pose)) {
        let best = 1.2
        for (const o of room.plan.things) {
          const high = seats[o.k] ?? (/^bench/.test(o.k) ? o.h : 0)
          const d = hypot(max0(abs(o.x - s.x) - o.w / 2), max0(abs(o.z - s.z) - o.d / 2))
          if (high && d < best) {
            best = d
            seat = high
          }
        }
        seat ||= 0.46
      }
      const id = named && !taken.has(who) ? who : `${s.who}:${n}.${i}`
      taken.add(id)
      list.push({
        id,
        part: s.who,
        who,
        x,
        z,
        y: s.y === undefined ? footing(x, z) : room.level + s.y,
        yaw: room.yaw + s.yaw,
        pose: s.pose,
        seat,
        room,
      })
    }
  return list
}
const max0 = (v) => Math.max(0, v)

// How many stroll in each place, and who they may be.
const town = [
  ['hage', 6, ['farmer', 'girl', 'farmwife', 'boy', 'elder']],
  [
    'kikka',
    14,
    ['merchant', 'barmaid', 'traveller', 'smith', 'girl', 'baker', 'soldier', 'lad', 'farmwife'],
  ],
  [
    'capital',
    26,
    [
      'nobleman',
      'noblewoman',
      'guard',
      'scholar',
      'merchant',
      'lion',
      'duchess',
      'traveller',
      'rose',
      'lad',
      'soldier',
      'mantis',
      'deer',
    ],
  ],
  ['castle', 5, ['nobleman', 'guard', 'duchess', 'eagle', 'noblewoman']],
  ['nean', 9, ['farmer', 'farmwife', 'lad', 'girl', 'traveller', 'elder']],
  ['kiten', 10, ['soldier', 'farmer', 'guard', 'farmwife', 'deer', 'merchant', 'boy']],
  ['dawn', 4, ['dawnA', 'dawnB']],
  ['colosseum', 5, ['peacock', 'orca', 'mantis', 'lion', 'rose']],
]
/** Straight walks that never meet a wall. Found once, from the plan. */
export function routes() {
  const rng = random(411),
    list = []
  const free = (ax, az, bx, bz) => {
    const n = Math.ceil(hypot(bx - ax, bz - az) / 0.7)
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n,
        z = az + ((bz - az) * i) / n
      if (covered(x, z, 0.65) || ground(x, z) < 1.4) return false
    }
    return true
  }
  const add = (place, who, x, z, u, v, pace, at) =>
    list.push({
      id: 'walker' + list.length,
      place,
      who,
      x,
      z,
      u,
      v,
      len: hypot(u - x, v - z),
      pace,
      at,
    })
  for (const [id, count, people] of town) {
    const p = places[id]
    let made = 0
    for (let tries = 0; tries < 900 && made < count; tries++) {
      const a = rng() * PI * 2,
        r = p.r * Math.sqrt(rng())
      const x = p.x + r * sin(a),
        z = p.z + r * cos(a)
      const b = rng() * PI * 2,
        len = 14 + 22 * rng()
      const u = x + len * sin(b),
        v = z + len * cos(b)
      if (hypot(u - p.x, v - p.z) > p.r || !free(x, z, u, v)) continue
      if (id !== 'castle' && id !== 'colosseum' && way(x, z).d > 7 && rng() < 0.7) continue
      if (abs(ground(x, z) - ground(u, v)) > len * 0.24) continue
      add(id, people[made % people.length], x, z, u, v, 1.05 + 0.4 * rng(), rng() * 100)
      made++
    }
  }
  // Raque has no place circle. People stroll under the arcade and on the sand.
  for (let i = 0; i < 12; i++) {
    const z = i % 2 ? 338 : 349.5 + (i % 3) * 3.4,
      x = 182 + ((i * 37) % 92),
      u = x + 16 + (i % 4) * 5
    if (free(x, z, u, z))
      add(
        'raque',
        ['islander', 'fisher', 'girl', 'traveller', 'boy'][i % 5],
        x,
        z,
        u,
        z,
        0.9 + 0.1 * (i % 4),
        i * 9,
      )
  }
  // Travelers between the towns.
  for (const road of roads) {
    if (road.stair) continue
    for (let i = 6; i + 9 < road.line.length; i += 46) {
      const [x, z] = road.line[i],
        [u, v] = road.line[i + 6]
      if (hypot(u - x, v - z) > 8 && free(x, z, u, v))
        add('road', ['traveller', 'merchant', 'soldier'][list.length % 3], x, z, u, v, 1.2, i)
    }
  }
  return list
}

/** Put a drawn body where the shared rules say it is, upright or fallen. */
export function settle(object, { x, y, z, yaw }, state, size = 1) {
  // All of it, every frame. Nothing from an earlier fall may be left over.
  object.position.set(x, y, z)
  object.scale.setScalar(size * (state.scale ?? 1))
  lay(object, yaw, state)
}
/** An open book for scholars and a tablet for clerks, held at the chest. */
function book() {
  const g = []
  for (const s of [-1, 1]) {
    g.push([s * 0.075, 0, 0, 0.15, 0.022, 0.2, -s * 0.16, 0xe9dfc6])
    g.push([s * 0.078, -0.014, 0, 0.16, 0.01, 0.215, -s * 0.16, 0x6d2f2a])
  }
  const xyz = [],
    normal = [],
    rgb = []
  for (const [x, y, z, w, h, d, tilt, tint] of g) {
    const b = new T.BoxGeometry(w, h, d).rotateZ(tilt).translate(x, y, z).toNonIndexed()
    xyz.push(...b.attributes.position.array)
    normal.push(...b.attributes.normal.array)
    const c = new T.Color(tint)
    for (let i = 0; i < b.attributes.position.count; i++) rgb.push(c.r, c.g, c.b)
    b.dispose()
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  out.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  out.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  return out
}
const nearest = 9,
  crowd = 30
export function townsfolk(scene, folk, material) {
  const residents = speakers.map((s) => ({
    ...s,
    part: s.id,
    y: footing(s.x, s.z),
    turn: s.yaw,
    outdoors: true,
  }))
  const indoors = occupants().map((s) => ({ ...s, turn: s.yaw }))
  const walkers = routes().map((w) => ({ ...w, gait: 0, turn: 0 }))
  const everyone = new Map([...residents, ...indoors].map((s) => [s.id, s]))
  const pages = book()
  // Bodies wait here until somebody of that look comes into view.
  const spare = new Map(),
    live = new Map(),
    sewn = new Set()
  let budget = 0
  function body(p, now) {
    let held = live.get(p)
    if (!held) {
      const key = squadKey(p.id) ?? p.who
      const pool = spare.get(key)
      let one = pool?.pop()
      if (!one) {
        if (budget < 1) return null
        budget -= sewn.has(key) ? 0.34 : 1
        sewn.add(key)
        one = squadModel(p.id)
        if (!one) {
          const shape = shapeOf(p.who)
          one = person(shape, { height: cast[p.who].height })
          one.bones.head.scale.setScalar(shape.head)
        }
        scene.add(one.actor)
      }
      live.set(p, (held = { one, key }))
      p.look = 0
      p.fresh = true
      const reads = p.pose === 'read' || p.pose === 'hold'
      if (reads) {
        one.page ??= new T.Mesh(pages, material)
        one.page.position.set(0, 0.2, 0.33)
        one.page.rotation.x = 0.55
        one.bones.chest.add(one.page)
      }
      if (one.page) one.page.visible = reads
    }
    held.used = now
    return held.one
  }
  // Mages on patrol above the kingdom, one from each squad.
  const mages = Array.from({ length: 9 }, (_, i) => ({
    x: [0, 0, 0, 118, -40, 270, -330, 520, 0][i],
    z: [0, 0, 14, -356, -640, -330, -100, 30, -330][i],
    r: [120, 84, 52, 62, 74, 66, 150, 76, 70][i],
    y: [112, 128, 146, 74, 38, 66, 74, 56, 72][i],
    way: i % 2 ? 1 : -1,
    speed: 8 + (i % 4) * 2,
    who: ['dawnA', 'eagle', 'lion', 'rose', 'mantis', 'peacock', 'orca', 'deer', 'dawnB'][i],
  }))
  const brooms = new T.InstancedMesh(broomGeometry(44), material, mages.length)
  brooms.frustumCulled = false
  brooms.name = 'Patrol brooms'
  scene.add(brooms)
  const seat = new T.Object3D(),
    lift = new T.Vector3()
  let near = null,
    frame = 0,
    full = 0
  function draw(p, at, t, dt, d, speed, act) {
    const state = folk.meet(p.id, at.x, at.y, at.z)
    if (!state) return false
    const one = body(p, frame)
    if (!one) return true
    const fine = d < 15 && full < nearest
    if (fine) full++
    one.show(fine ? 1 : 2)
    const hurt = state.fall > 0 || state.still
    one.drive(p.fresh ? 1 : dt, hurt ? 0 : speed / one.height, false)
    p.fresh = false
    one.bones.hips.position.z = 0
    if (!hurt) act?.(one)
    one.finishPose?.()
    settle(one.actor, at, state)
    return true
  }
  return {
    get near() {
      return near
    },
    at: (id) => everyone.get(id),
    update(t, dt, player, talking) {
      frame++
      full = 0
      // Sewing a new body takes a moment, so only one is sewn at a time.
      budget = 1
      near = null
      let best = 2.6
      const room = within(player.x, player.z)?.room
      const list = []
      const hero = activeAlly()
      const consider = (p, reach) => {
        if (hero && squadMember(p.id) === hero) return
        const d = hypot(p.x - player.x, p.z - player.z)
        if (d < reach) list.push([d, p])
      }
      for (const s of residents) consider(s, 95)
      for (const s of indoors)
        if (s.room === room) consider(s, 60)
        else if (!room || !room.home) consider(s, s.room.home ? 13 : 34)
      list.sort((a, b) => a[0] - b[0])
      for (const [d, s] of list.slice(0, 18)) {
        const level = abs(player.y - s.y) < 2.2
        const goal = atan2(player.x - s.x, player.z - s.z)
        const fixed = seated.has(s.pose) || s.pose === 'pushups' || s.pose === 'bar'
        const busy = talking === s.id
        const heed = d < 4.5 && level && folk.speaks(s.id)
        // People on their feet turn to a visitor. Others only look up.
        const want = heed && (!fixed || (busy && s.pose === 'pushups')) && d < 3.4 ? goal : s.yaw
        s.turn += atan2(sin(want - s.turn), cos(want - s.turn)) * (1 - Math.exp(-dt * 5))
        const up = draw(s, { x: s.x, y: s.y, z: s.z, yaw: s.turn }, t, dt, d, 0, (one) => {
          const rest = s.pose === 'pushups' && busy ? 'hips' : s.pose
          strike(one.bones, busy && !fixed ? 'talk' : rest, t + s.x * 3, {
            seat: s.seat,
            tall: one.height,
          })
          const side = atan2(sin(goal - s.turn), cos(goal - s.turn))
          glance(one.bones, s, heed && rest !== 'pushups' && abs(side) < 1.9 ? side : 0, dt)
        })
        if (up && d < best && level && folk.speaks(s.id)) {
          best = d
          near = s.id
        }
      }
      const strolling = room?.home
        ? []
        : walkers
            .map((w) => [hypot((w.x + w.u) / 2 - player.x, (w.z + w.v) / 2 - player.z), w])
            .filter(([d]) => d < 95)
            .sort((a, b) => a[0] - b[0])
            .slice(0, crowd - Math.min(12, list.length))
      for (const [, w] of strolling) {
        const lap = (2 * w.len) / w.pace + 5
        const k = (t + w.at) % lap,
          go = w.len / w.pace
        // Walk there, stand a moment, walk back, stand again.
        const out =
          k < go ? k / go : k < go + 2.5 ? 1 : k < 2 * go + 2.5 ? 1 - (k - go - 2.5) / go : 0
        const moving = k < go || (k > go + 2.5 && k < 2 * go + 2.5)
        const back = k > go + 1.2 && k < 2 * go + 3.7
        const px = w.x + (w.u - w.x) * out,
          pz = w.z + (w.v - w.z) * out
        const hold = folk.pin(w.id, px, pz)
        const x = hold ? hold.x : px,
          z = hold ? hold.z : pz
        const yaw = atan2(w.u - w.x, w.v - w.z) + (back ? PI : 0)
        const swing = atan2(sin(yaw - w.turn), cos(yaw - w.turn))
        w.turn += w.fresh === undefined ? swing : swing * (1 - Math.exp(-dt * 6))
        w.gait += ((moving ? 1 : 0) - w.gait) * (1 - Math.exp(-dt * 7))
        draw(
          w,
          { x, y: ground(x, z), z, yaw: w.turn },
          t,
          dt,
          hypot(x - player.x, z - player.z),
          w.gait * w.pace,
        )
      }
      brooms.count = 0
      for (const [i, m] of mages.entries()) {
        const a = (t * m.speed * m.way) / m.r + i * 1.7
        const x = m.x + m.r * sin(a),
          z = m.z + m.r * cos(a),
          y = m.y + 4 * sin(t * 0.31 + i)
        if (room || hypot(x - player.x, z - player.z) > 380) continue
        const one = body(m, frame)
        if (!one) continue
        one.show(2)
        one.drive(dt, 0, false)
        astride(one.bones, 1, 0.7, m.way * 0.4, t + i)
        seat.position.set(x, y, z)
        seat.rotation.set(0, a + (m.way > 0 ? PI / 2 : -PI / 2), -m.way * 0.24, 'YXZ')
        seat.updateMatrix()
        one.actor.position.copy(seat.position)
        one.actor.quaternion.copy(seat.quaternion)
        one.actor.scale.setScalar(1)
        seat.position.add(lift.set(0, 0.8 * one.height, 0).applyQuaternion(seat.quaternion))
        seat.updateMatrix()
        brooms.setMatrixAt(brooms.count++, seat.matrix)
      }
      brooms.visible = brooms.count > 0
      brooms.instanceMatrix.needsUpdate = true
      // Whoever is out of view gives their body back.
      for (const [p, held] of live) {
        if (held.used === frame) continue
        held.one.show(0)
        live.delete(p)
        if (!spare.has(held.key)) spare.set(held.key, [])
        spare.get(held.key).push(held.one)
      }
    },
    dispose() {
      for (const { one } of live.values()) one.dispose()
      for (const pool of spare.values()) for (const one of pool) one.dispose()
      live.clear()
      spare.clear()
      brooms.removeFromParent()
      brooms.geometry.dispose()
      brooms.dispose()
      pages.dispose()
    },
    count: {
      speakers: residents.length,
      indoors: indoors.length,
      walkers: walkers.length,
      mages: mages.length,
    },
  }
}
