import * as T from 'three/webgpu'
import { batches, rig } from '../../../shared/traveler.js'
import { astride, broomGeometry } from './broom.js'
import { blocked, ground, places, random, roads, way } from '../maps/plan.js'

const { sin, cos, hypot, atan2, PI, floor } = Math
// Everyone with something to say, where they stand and which way they look.
export const speakers = [
  ['father', -58.6, -647.4, 0.6, 'porter', 0x2c2c33],
  ['keeper', 38.5, -683.5, -1.1, 'passenger', 0x5b3a72],
  ['grocer', 5.1, -346, -PI / 2, 'merchant', null],
  ['steward', 68, -350, -PI / 2, 'watch', 0x243a78],
  ['guard', 6.6, -181, PI, 'watch', 0x243a78],
  ['clerk', -84, 7, PI / 2, 'passenger', 0x243a78],
  ['noble', 9.6, -8, PI, 'passenger', 0x8f2f3a],
  ['bull', -317, -308, 1.2, 'passenger', 0x17171c],
  ['dawn', -293, 109, PI / 2, 'passenger', 0xd9ae3a],
  ['sister', 262.5, -353, 0.3, 'passenger', 0x2c2c33],
  ['warden', 513, -66, PI, 'watch', 0x4f7048],
  ['fisher', 226, 351, 0.4, 'sailor', null],
].map(([id, x, z, yaw, role, cape]) => ({ id, x, z, yaw, role, cape }))

const squads = [0x17171c, 0xd9ae3a, 0x9fb6cf, 0xa3302c, 0x2f7d93, 0x4f8a45]
/** Straight walks that never meet a wall. Found once, from the plan. */
export function routes() {
  const rng = random(411),
    list = []
  const town = [
    ['hage', 5],
    ['kikka', 14],
    ['capital', 24],
    ['castle', 5],
    ['nean', 9],
    ['kiten', 10],
    ['bulls', 3],
    ['dawn', 4],
    ['colosseum', 4],
  ]
  const free = (ax, az, bx, bz) => {
    const n = Math.ceil(hypot(bx - ax, bz - az) / 0.7)
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n,
        z = az + ((bz - az) * i) / n
      if (blocked(x, z, 0.65) || ground(x, z) < 1.4) return false
    }
    return true
  }
  for (const [id, count] of town) {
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
      if (Math.abs(ground(x, z) - ground(u, v)) > len * 0.24) continue
      list.push({
        id: 'walker' + list.length,
        place: id,
        x,
        z,
        u,
        v,
        len,
        pace: 1.05 + 0.5 * rng(),
        at: rng() * 100,
      })
      made++
    }
  }
  // Raque has no place circle. People stroll under the arcade and on the sand.
  for (let i = 0; i < 12; i++) {
    const z = i % 2 ? 338 : 349.5 + (i % 3) * 3.4,
      x = 182 + ((i * 37) % 92),
      u = x + 16 + (i % 4) * 5
    if (free(x, z, u, z))
      list.push({
        id: 'walker' + list.length,
        place: 'raque',
        x,
        z,
        u,
        v: z,
        len: u - x,
        pace: 0.9 + 0.1 * (i % 4),
        at: i * 9,
      })
  }
  // Travelers between the towns.
  for (const road of roads) {
    if (road.stair) continue
    for (let i = 6; i + 9 < road.line.length; i += 46) {
      const [x, z] = road.line[i],
        [u, v] = road.line[i + 6]
      const len = hypot(u - x, v - z)
      if (len > 8 && free(x, z, u, v))
        list.push({ id: 'walker' + list.length, place: 'road', x, z, u, v, len, pace: 1.2, at: i })
    }
  }
  return list
}
function cloak(actor, color, wide = 1) {
  // The rig keeps one list of shapes. A cape is two more of them.
  const add = (parent, geometry, c, x, y, z, w, h, d, rx = 0) =>
    actor.pieces.push({
      parent,
      geometry,
      color: new T.Color(c),
      m: new T.Matrix4()
        .makeRotationX(rx)
        .scale(new T.Vector3(w, h, d))
        .setPosition(x, y, z),
    })
  const { chest } = actor.bones
  add(chest, 'tube', color, 0, 0.4, -0.012, 0.6 * wide, 0.27, 0.41)
  add(chest, 'tube', color, 0, 0.1, -0.13, 0.57 * wide, 0.62, 0.21, 0.09)
  add(chest, 'tube', 0xd6a943, 0, 0.535, -0.008, 0.33, 0.035, 0.3)
  add(chest, 'oval', 0xd6a943, 0.09, 0.45, 0.19, 0.06, 0.06, 0.025)
}
const roles = ['passenger', 'merchant', 'carpenter', 'passenger', 'sailor', 'passenger', 'porter']

export function townsfolk(scene, folk, material) {
  const crowd = batches(scene, false, true)
  const cast = speakers.map((s, i) => {
    const actor = rig(30 + i * 5, s.role, true)
    if (s.cape !== null) cloak(actor, s.cape)
    return { ...s, y: ground(s.x, s.z), actor, frame: {}, stride: 0, turn: s.yaw }
  })
  const walkers = routes().map((w, i) => {
    const knight = ['capital', 'castle', 'colosseum'].includes(w.place) && i % 3 === 0
    const role = knight ? 'watch' : roles[i % roles.length]
    // Bodies are shared between people who can never be seen together.
    return {
      ...w,
      role,
      cape: knight ? squads[i % 6] : i % 7 === 2 ? 0x5a4632 : null,
      seed: 100 + i,
      frame: {},
      stride: i,
      actor: null,
    }
  })
  // Mages on patrol above the kingdom.
  const mages = Array.from({ length: 9 }, (_, i) => ({
    x: [0, 0, 0, 118, -40, 270, -330, 520, 0][i],
    z: [0, 0, 14, -356, -640, -330, -100, 30, -330][i],
    r: [120, 84, 52, 62, 74, 66, 150, 76, 70][i],
    y: [112, 128, 146, 74, 38, 66, 74, 56, 72][i],
    way: i % 2 ? 1 : -1,
    speed: 8 + (i % 4) * 2,
    actor: rig(300 + i, i % 2 ? 'watch' : 'passenger', false),
    frame: {},
  }))
  for (const [i, m] of mages.entries()) cloak(m.actor, squads[i % 6])
  const brooms = new T.InstancedMesh(broomGeometry(44), material, mages.length)
  brooms.frustumCulled = false
  brooms.name = 'Patrol brooms'
  scene.add(brooms)
  const seat = new T.Object3D()
  let near = null
  const lay = (p, state) => {
    if (state.still) p.laid = state
    else delete p.laid
  }
  return {
    get near() {
      return near
    },
    at: (id) => cast.find((p) => p.id === id),
    update(t, dt, player, talking) {
      crowd.clear()
      near = null
      let best = 2.6
      const person = (p, frame, id, distant) => {
        const state = folk.meet(id, frame.x, frame.y, frame.z)
        if (!state) return false
        lay(frame, state)
        crowd.draw(p.actor, t, frame, distant)
        return true
      }
      for (const s of cast) {
        const d = hypot(s.x - player.x, s.z - player.z)
        if (d > 110) continue
        const close = d < 4 && Math.abs(player.y - s.y) < 2
        const goal = close ? atan2(player.x - s.x, player.z - s.z) : s.yaw
        const up = person(
          s,
          Object.assign(s.frame, {
            x: s.x,
            y: s.y,
            z: s.z,
            yaw: goal,
            gait: 0,
            stride: 0,
            task: 'walk',
            talking: talking === s.id,
            speech: talking === s.id,
          }),
          s.id,
          d > 26,
        )
        if (up && d < best && Math.abs(player.y - s.y) < 2 && folk.speaks(s.id)) {
          best = d
          near = s.id
        }
      }
      let drawn = 0
      const list = walkers
        .map((w) => ({ w, d: hypot((w.x + w.u) / 2 - player.x, (w.z + w.v) / 2 - player.z) }))
        .filter(({ d }) => d < 95)
        .sort((a, b) => a.d - b.d)
      for (const { w } of list) {
        if (drawn++ >= 30) break
        w.actor ??= make(w)
        const lap = (2 * w.len) / w.pace + 5
        const k = (t + w.at) % lap,
          go = w.len / w.pace
        // Walk there, stand a moment, walk back, stand again.
        const out =
          k < go ? k / go : k < go + 2.5 ? 1 : k < 2 * go + 2.5 ? 1 - (k - go - 2.5) / go : 0
        const moving = k < go || (k > go + 2.5 && k < 2 * go + 2.5)
        const back = k > go + 1.2 && k < 2 * go + 3.7
        const hold = folk.pin(w.id, w.x + (w.u - w.x) * out, w.z + (w.v - w.z) * out)
        const x = hold ? hold.x : w.x + (w.u - w.x) * out,
          z = hold ? hold.z : w.z + (w.v - w.z) * out
        const yaw = atan2(w.u - w.x, w.v - w.z) + (back ? PI : 0)
        w.gait = (w.gait ?? 0) + ((moving ? 1 : 0) - (w.gait ?? 0)) * (1 - Math.exp(-dt * 7))
        w.stride += w.gait * w.pace * dt * 4.1
        person(
          w,
          Object.assign(w.frame, {
            x,
            y: ground(x, z),
            z,
            yaw,
            gait: w.gait,
            stride: w.stride,
            task: 'walk',
          }),
          w.id,
          hypot(x - player.x, z - player.z) > 24,
        )
      }
      brooms.count = 0
      for (const [i, m] of mages.entries()) {
        const a = (t * m.speed * m.way) / m.r + i * 1.7
        const x = m.x + m.r * sin(a),
          z = m.z + m.r * cos(a),
          y = m.y + 4 * sin(t * 0.31 + i)
        if (hypot(x - player.x, z - player.z) > 420) continue
        const yaw = a + (m.way > 0 ? PI / 2 : -PI / 2)
        const f = Object.assign(m.frame, {
          x,
          y,
          z,
          yaw,
          gait: 0,
          stride: 0,
          task: 'walk',
          sitting: 0.001,
        })
        f.terrainPose = (bones) => {
          bones.root = m.actor.bones.root
          bones.root.rotation.z = -m.way * 0.24
          astride(bones, 1, 0.7, m.way * 0.4, t + i)
        }
        crowd.draw(m.actor, t, f, true)
        seat.position.set(x, y, z)
        seat.rotation.set(0, yaw, -m.way * 0.24, 'YXZ')
        seat.updateMatrix()
        seat.position.add(
          new T.Vector3(0, 0.8 * m.actor.height, 0).applyQuaternion(seat.quaternion),
        )
        seat.updateMatrix()
        brooms.setMatrixAt(brooms.count++, seat.matrix)
      }
      brooms.instanceMatrix.needsUpdate = true
      crowd.flush()
    },
    count: { speakers: cast.length, walkers: walkers.length, mages: mages.length },
  }
  function make(w) {
    const actor = rig(w.seed, w.role, false)
    if (w.cape !== null) cloak(actor, w.cape, 0.96 + 0.08 * (floor(w.at) % 2))
    return actor
  }
}
