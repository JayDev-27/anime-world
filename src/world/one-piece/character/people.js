import { escort, march } from './transfer.js'
import { blocksView } from '../maps/follow.js'
import { advanceDuty, behindOffice, clearDuty, dutyRoster } from './duty.js'
import { courtX, departments } from '../maps/precinct.js'
import { shopActivity, shopRoute } from './shopLife.js'
import { rig, batches } from '../../../shared/traveler.js'
import {
  occupation,
  onBreak,
  shopProfile,
  homeProfile,
  streetProfile,
  routeTime,
  period,
} from './routine.js'
import * as T from 'three'
import { axis, streetHeight, rings, walkable } from '../maps/route.js'
import { pi } from '../maps/kit.js'

export function neighbourhood() {
  const routes = []
  function lane(x, z, dx, dz, count, roles) {
    const length = Math.hypot(dx, dz)
    for (let i = 0; i < count; i++)
      routes.push({
        x,
        z,
        dx,
        dz,
        length,
        phase: (i + 0.34) / count,
        role: roles[i % roles.length],
      })
  }
  for (const s of [-1, 1]) {
    lane(13.46 * s, 1, 0, 73, 6, ['merchant', 'porter', 'sailor', 'passenger'])
    lane(31 * s, 2, 0, 69, 5, ['carpenter', 'sailor', 'carpenter'])
    lane(49 * s, 2, 0, 69, 5, ['merchant', 'passenger', 'sailor'])
    lane(71 * s, 1, 0, 73, 5, ['carpenter', 'merchant', 'passenger'])
    lane(89 * s, 2, 0, 67, 4, ['passenger', 'porter'])
    lane(109 * s, 2, 0, 72, 4, ['sailor', 'carpenter'])
  }
  for (const z of [5, 38, 69]) lane(-9, z + 0.78, 18, 0, 2, ['passenger', 'merchant'])
  lane(-92, 80, 186, 0, 14, ['carpenter', 'porter', 'sailor', 'passenger'])
  lane(-62, 86, 39, 0, 5, ['carpenter', 'porter'])
  lane(25, 88, 30, 0, 4, ['passenger', 'sailor'])
  for (const { radius } of [...rings, { radius: 242 }]) {
    const count = Math.round(radius * 0.25)
    for (let j = 0; j < count; j++)
      routes.push({
        radius,
        phase: (j + 0.23) / count,
        role: ['merchant', 'porter', 'passenger', 'sailor', 'carpenter'][j % 5],
      })
  }
  return routes
}

export function patrol(route, t, idx, out = {}) {
  const speed = 1.05 + (idx % 5) * 0.098
  if (route.radius) {
    const r = route.radius
    const dir = idx % 2 ? 1 : -1
    const a = 2 * pi * route.phase + (dir * t * 1.19) / r
    out.x = Math.sin(a) * (r + dir * 0.76)
    out.z = axis + Math.cos(a) * (r + dir * 0.76)
    out.yaw = a + (dir * pi) / 2
    out.gait = 1
  } else {
    const span = route.length / speed + 2.4
    const u = (t + route.phase * span * 2) % (span * 2)
    const v = u % span
    const along = Math.min(1, (v * speed) / route.length)
    const direction = u < span ? 1 : -1
    const phase = direction === 1 ? along : 1 - along
    const turn = T.MathUtils.smoothstep(v, span - 1.85, span)
    const shift = 0.59 * direction * Math.cos(pi * turn)
    out.x = route.x + phase * route.dx + (shift * route.dz) / route.length
    out.z = route.z + phase * route.dz - (shift * route.dx) / route.length
    // Subtract pi * turn so the actor faces into the lateral lane-change arc
    // (sin/cos of -pi/2 matches the actual sideways velocity) instead of spinning backward.
    out.yaw = Math.atan2(route.dx, route.dz) + (direction < 0 ? pi : 0) - pi * turn
    const walkGait = Math.min(1, v * 3, Math.max(0, (span - 2.4 - v) * 3))
    out.gait = Math.max(walkGait, Math.sin(pi * turn) * 0.85)
    out.turn = turn
    out.turnCount = Math.floor((t + route.phase * span * 2) / span)
  }
  out.y = streetHeight(out.x, out.z)
  return out
}

export function resident(k, role, index, x, y, z, seated = false) {
  const actor = rig(index, role)
  actor.pose(0, { x, y, z, yaw: 0, gait: 0 }, seated)
  const matrix = new T.Matrix4(),
    pos = new T.Vector3(),
    rotation = new T.Quaternion(),
    scale = new T.Vector3()
  const angles = new T.Euler()
  for (const p of actor.pieces) {
    matrix.multiplyMatrices(p.parent.matrixWorld, p.m).decompose(pos, rotation, scale)
    angles.setFromQuaternion(rotation, 'YXZ')
    k.part(
      p.geometry === 'oval' ? 'ball' : p.geometry === 'tube' ? 'post' : 'box',
      p.color,
      pos.x,
      pos.y,
      pos.z,
      scale.x,
      scale.y,
      scale.z,
      angles.y,
      angles.x,
      angles.z,
    )
  }
}

export function railPassengers(train, coach) {
  const group = new T.Group()
  train.add(group)
  const batch = batches(group, true)
  // Sit forward enough that the shins clear the seat-base front instead
  // of landing inside it (the bench cushion front stands at |z| 0.925).
  const seats = [-1, 1].map((s) => ({
    actor: rig(532 + s, s > 0 ? 'sailor' : 'merchant', true),
    x: -coach + s * 3.41,
    y: 2.54,
    z: s * 1.2,
    yaw: s > 0 ? pi : 0,
    gait: 0,
    chair: true,
    glance: 0,
    task: s > 0 ? 'read' : 'drink',
  }))
  return (t, near) => {
    group.visible = near
    if (!near) return
    batch.clear()
    for (const person of seats) {
      person.glance = Math.sin(t * 0.79 + person.z) * 0.17
      batch.draw(person.actor, t, person)
    }
    batch.flush()
  }
}

export function shopkeeper(scene, plan) {
  const profile = homeProfile(plan.address)
  const actor = rig(plan.address.id + 524, profile.role, true)
  const batch = batches(scene, true)
  const counter = plan.blocks.find((b) => b.type === 'counter')
  const booth = plan.blocks.find((b) => b.type === 'booth' || b.type === 'lounge')
  const guests = booth
    ? [-1, 1].map((s, i) => {
        const cafe = booth.type === 'booth'
        return {
          actor: rig(1203 + plan.address.id * 2 + i, i ? 'passenger' : 'sailor', true),
          x: booth.x + s * (cafe ? 0.583 : 1.127),
          y: 0.017,
          z: booth.z - (cafe ? 0.18 : 0),
          yaw: cafe ? -s * 0.367 : (-s * pi) / 2,
          chair: true,
          gait: 0,
          side: s,
        }
      })
    : []
  const route = shopRoute(plan)
  const customer = {
    profile: shopProfile(plan.address, false),
    actor: rig(3109 + plan.address.id * 5, plan.address.id % 3 ? 'passenger' : 'sailor', true),
    y: 0.015,
  }
  const helper = {
    profile: shopProfile(plan.address, true),
    actor: rig(6237 + plan.address.id * 7, profile.role, true),
    ...route.helper,
    y: 0.015,
    gait: 0,
  }
  let pause = 0
  const facing = plan.keeper.yaw
  const span = Math.max(counter.w, counter.d) * 0.212
  let previous = 0,
    elapsed = 0
  const p = { ...plan.keeper, y: 0.015, yaw: 0, gait: 0, profile }
  return (camera, t, conversation) => {
    const phase = period(t)
    p.talking = conversation.active?.profile === profile
    p.speech = p.talking && conversation.speaking
    p.rest = onBreak(profile, t)
    p.shift = phase
    if (!p.talking && !p.rest) elapsed += Math.min(0.08, Math.max(0, t - previous))
    if (conversation.active?.profile === customer.profile)
      pause += Math.max(0, Math.min(t - previous, 0.12))
    previous = t
    const u = (elapsed + (profile.index % 3)) % 16
    const left = T.MathUtils.smoothstep(u, 5.4, 7.15)
    const right = T.MathUtils.smoothstep(u, 13.4, 15.15)
    const along = span * (left - right - 0.5) * 1.65
    p.x = plan.keeper.x + along * Math.cos(facing)
    p.z = plan.keeper.z - along * Math.sin(facing)
    p.facing = facing
    p.stride =
      (span * 1.65 * (left + right + 2 * Math.floor((elapsed + (profile.index % 3)) / 16)) * pi) /
      0.57
    const travel = left * (1 - left) + right * (1 - right)
    p.gait = p.talking || p.rest ? 0 : Math.min(1, Math.sqrt(travel) * 1.98)
    const turn = (start) =>
      T.MathUtils.smoothstep(u, start - 0.43, start + 0.214) -
      T.MathUtils.smoothstep(u, start + 1.46, start + 2.25)
    p.yaw = facing + (p.talking ? 0 : Math.sin(t * 0.92) * 0.083 + (turn(5.4) - turn(13.4)) * 1.488)
    p.station = Number(left - right > 0.5)
    p.mood = p.talking ? conversation.active.mood : null
    p.task = occupation(p)
    shopActivity(route, customer, helper, p, t - pause)
    let target = p,
      range = 1.92
    batch.clear()
    for (const person of [customer, helper]) {
      const dx = (camera.position?.x ?? 1e6) - person.x,
        dz = (camera.position?.z ?? 1e6) - person.z
      const d = Math.hypot(dx, dz)
      person.talking = conversation.active?.profile === person.profile
      person.facing = Math.atan2(dx, dz)
      if (person.talking) {
        target = person
        range = 0
        person.yaw = person.facing = conversation.active.facing
        person.gait = 0
        person.speech = conversation.speaking
        person.mood = conversation.active.mood
        person.task = 'talk'
      } else {
        person.mood = null
        if (person === helper) person.speech = false
        if (d < range && d > 0.43 && roomSight(plan, camera.position, person)) {
          target = person
          range = d
        }
      }
      // Leave an unobstructed sightline when the conversation camera moves in.
      if (p.talking && Math.hypot(person.x - p.x, person.z - p.z) < 1.85) continue
      if (
        camera.position &&
        Math.hypot(person.x - camera.position.x, person.z - camera.position.z) < 0.43
      )
        continue
      batch.draw(person.actor, t, person)
    }
    batch.draw(actor, t, p)
    // Daytime visitors have a drink, compare papers, and take turns speaking.
    if (phase !== 3)
      for (const visitor of guests) {
        const beat = (t + plan.address.id + (visitor.side > 0 ? 8 : 0)) % 16
        visitor.speech = beat > 1 && beat < 4
        visitor.glance =
          -visitor.side *
          0.483 *
          T.MathUtils.smoothstep(beat, 0, 1) *
          (1 - T.MathUtils.smoothstep(beat, 4, 5))
        visitor.task = beat < 5 ? 'talk' : visitor.side < 0 ? 'drink' : 'read'
        batch.draw(visitor.actor, t, visitor)
      }
    batch.flush()
    return target
  }
}

// Test the eye line against tall fixtures before offering a conversation.
function roomSight(plan, a, b) {
  for (let i = 1; i < 6; i++) {
    const x = a.x + ((b.x - a.x) * i) / 6,
      z = a.z + ((b.z - a.z) * i) / 6
    if (
      plan.blocks.some(
        (f) => f.h > 1.46 && Math.abs(f.x - x) < f.w / 2 && Math.abs(f.z - z) < f.d / 2,
      )
    )
      return false
  }
  return true
}

// Stable identities across approaches, including when the walk changes direction.
export function population(scene, folk) {
  const routes = neighbourhood()
  const slots = routes.map((r, i) => ({ profile: streetProfile(i, r.role), delay: 0 }))
  const library = new Map()
  const batch = batches(scene)
  const front = new T.Vector3()
  const screen = new T.Frustum()
  const view = new T.Matrix4()
  const body = new T.Sphere(new T.Vector3(), 1.53)
  let previous = 0
  return function update(camera, t, show, conversation, lens = camera) {
    batch.clear()
    const dt = Math.min(0.08, Math.max(0, t - previous))
    previous = t
    if (!show) return null
    camera.getWorldDirection(front)
    lens.updateMatrixWorld()
    screen.setFromProjectionMatrix(
      view.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse),
      lens.coordinateSystem,
    )
    const shift = period(t)
    let nearest = null,
      limit = 3.72 ** 2
    routes.forEach((route, i) => {
      const p = slots[i]
      p.talking = conversation.active?.profile === p.profile
      p.speech = p.talking && conversation.speaking
      p.shift = shift
      p.rest = onBreak(p.profile, t)
      // A person on the floor keeps their place on the route.
      const id = 'street-' + i
      const hurt = folk?.state(id)
      if (p.talking || p.rest || hurt === 'stagger' || hurt === 'down') p.delay += dt
      const cycle = routeTime(t - p.delay, i)
      patrol(route, cycle.time, i, p)
      const speed = route.radius ? 1.19 : 1.05 + (i % 5) * 0.098
      const turnTravel = route.radius
        ? 0
        : (p.turnCount ?? 0) * 1.18 + 0.59 * (1 - Math.cos(pi * (p.turn ?? 0)))
      p.stride = ((cycle.time * speed + turnTravel) * Math.PI) / 0.57
      p.gait *= p.rest ? 0 : Math.max(cycle.gait, route.radius ? 0 : Math.sin(pi * (p.turn ?? 0)) * 0.85)
      const x = p.x - camera.position.x,
        z = p.z - camera.position.z
      const d = x * x + z * z
      const ahead = x * front.x + z * front.z
      // Keep actors behind the player visible to the trailing third-person lens.
      if (!p.talking && (d > 94 ** 2 || Math.abs(camera.position.y - p.y) > 35 || ahead < -10))
        return
      if (p.talking) {
        p.gait = 0
        p.avoid = 0
        p.yaw = Math.atan2(
          camera.position.x - conversation.active.x,
          camera.position.z - conversation.active.z,
        )
        p.x = conversation.active.x
        p.z = conversation.active.z
        p.y = conversation.active.y
      } else {
        let targetAvoid = 0
        if (d < 4 && Math.abs(camera.position.y - p.y) < 3) {
          const nx = Math.cos(p.yaw),
            nz = -Math.sin(p.yaw)
          const side = x * nx + z * nz
          // Latch the sidestep side until clear so crossing dead-center never snaps across.
          if (Math.abs(p.avoid ?? 0) < 0.05) p.avoidSide = side < 0 ? -1 : 1
          const wanted = Math.max(0, 0.96 - Math.abs(side)) * Math.min(1, (4 - d) * 0.45)
          targetAvoid = (p.avoidSide ?? 1) * wanted
        }
        const blend = 1 - Math.exp(-dt * 6)
        p.avoid = (p.avoid ?? 0) + (targetAvoid - (p.avoid ?? 0)) * blend
        if (Math.abs(p.avoid) > 0.01) {
          const nx = Math.cos(p.yaw),
            nz = -Math.sin(p.yaw)
          const u = p.x + p.avoid * nx,
            v = p.z + p.avoid * nz
          if (walkable(u, v) && Math.abs(streetHeight(u, v) - p.y) < 0.32) {
            p.x = u
            p.z = v
            p.y = streetHeight(u, v)
          } else if (
            walkable(p.x - p.avoid * nx, p.z - p.avoid * nz) &&
            Math.abs(streetHeight(p.x - p.avoid * nx, p.z - p.avoid * nz) - p.y) < 0.32
          ) {
            p.avoidSide = -(p.avoidSide ?? 1)
            p.x -= p.avoid * nx
            p.z -= p.avoid * nz
            p.y = streetHeight(p.x, p.z)
          }
        }
      }
      if (
        d < limit &&
        (!folk || folk.speaks(id)) &&
        ahead > Math.sqrt(d) * 0.32 &&
        Math.abs(camera.position.y - p.y - 1.69) < 1.63
      ) {
        nearest = p
        limit = d
      }
      if (
        !p.talking &&
        conversation.active &&
        Math.hypot(p.x - conversation.active.x, p.z - conversation.active.z) < 1.93
      )
        return
      // Keep the route running off screen without building or skinning invisible rigs.
      body.center.set(p.x, p.y + 1, p.z)
      if (!p.talking && !conversation.active && d > 16 && !screen.intersectsSphere(body)) return
      p.task = occupation(p)
      p.mood = p.talking ? conversation.active.mood : null
      const gaze = Math.atan2(-x, -z) - p.yaw
      p.look =
        !p.talking && Math.cos(gaze) > 0.12
          ? Math.sin(gaze) * 0.57 * (1 - T.MathUtils.smoothstep(d, 4, 36))
          : 0
      p.laid = folk?.meet(id, p.x, p.y, p.z)
      if (p.laid === null) return
      if (p.laid?.still) p.gait = 0
      if (!p.talking && !p.laid?.still && blocksView(lens.position, camera.position, p.x, p.z)) return
      const close = d < 18 ** 2
      const key = i * 2 + Number(close)
      if (!library.has(key)) {
        if (library.size >= 135) library.delete(library.keys().next().value)
        library.set(key, rig(i, route.role, close))
      }
      batch.draw(library.get(key), t, p)
    })
    batch.flush()
    return nearest
  }
}

export function watch(town, folk,security={level:'normal'},escape) {
  const batch = batches(town, false, true)
  const patrols = dutyRoster()
  const party=escort()
  if(escape) patrols.push(...party)
  const frustum = new T.Frustum(),
    view = new T.Matrix4()
  const bounds = new T.Sphere(new T.Vector3(), 1.69)
  function update(time, active, player, chat, dt, camera) {
    batch.clear()
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      camera.coordinateSystem,
    )
    let nearest,
      range = 3.64
    let upcoming,
      distance = 38
    if(escape) march(party,escape,active?dt:0,active?player:null,chat.active,escape.pass)
    const absent=security.level==='abandoned'
    const alarm=['alert','lockdown','siege','evacuation'].includes(security.level)
    for (const g of patrols) {
      if(g.escort!==undefined) g.offDuty=absent||g.offDuty
      else g.offDuty=absent || (alarm && g.role!=='watch' && security.level!=='alert')
      if(g.offDuty) continue
      if(g.role==='watch') {
        g.normalTip??=g.profile.tip
        g.profile.tip=security.level==='evacuation'?'The island gates are clear. Head through the west transfer stairs to the pier.'
          :alarm?'The watch has sounded the alarm. Stay clear of the gate leaves.':g.normalTip
      }
      const down = folk && !folk.speaks('duty-' + g.index)
      if(g.escort===undefined) advanceDuty(g, down ? 0 : dt*(alarm?1.7:1), active ? player : null, active ? chat.active : null)
      const x = courtX + g.x
      const d = active ? Math.hypot(player.x - x, player.z - g.z) : Infinity
      const id = 'duty-' + g.index
      if (g.talking || (!nearest?.talking && d < range && (!folk || folk.speaks(id)))) {
        nearest = g
        range = d
      }
      // Prepare one detailed outfit per frame before the resident comes
      // into close range, including those just around a street corner.
      if (!g.actor && d >= 18 && d < distance) {
        upcoming = g
        distance = d
      }
      bounds.center.set(x, g.y + 1, g.z)
      // Conversation can rotate the camera after this pass. Keep nearby
      // speakers even when they were behind the player on the previous frame.
      if (
        d > 3.7 &&
        !g.talking &&
        (!frustum.intersectsSphere(bounds) || behindOffice(camera.position, x, g.z))
      )
        continue
      g.laid = active ? folk?.meet(id, x, g.y, g.z) : undefined
      if (g.laid === null) continue
      if (g.laid?.still) g.gait = 0
      if (active && !g.talking && !g.laid?.still && blocksView(camera.position, player, x, g.z))
        continue
      g.speech = g.talking && chat.speaking
      const near = d < 18
      const slot = near ? 'actor' : 'far'
      g[slot] ??= rig(g.index, g.role, near, true)
      batch.draw(
        g[slot],
        time,
        g,
        !near && bounds.center.distanceToSquared(camera.position) > 38 * 38,
      )
    }
    if (upcoming) upcoming.actor = rig(upcoming.index, upcoming.role, true, true)
    batch.flush()
    return nearest ? { ...nearest, x: nearest.x + courtX } : null
  }
  update.free = (x, z, p) => clearDuty(patrols, x, z, p)
  return update
}

export function attendant(scene, plan) {
  const { id, dept } = plan.address
  const [, job, story] = departments[dept]
  const profile = {
    ...streetProfile(5000 + id, 'sailor'),
    job,
    story,
    judicial: true,
    tasks: ['open the duty book', 'check the seals', 'deliver a report', 'brief the next watch'],
    tip: 'High Court is on the west side of the courthouse passage. The bridge beyond it leads to the Tower Council.',
  }
  const actor = rig(5000 + id, 'watch', true)
  const batch = batches(scene, true)
  const clerk = {
    profile,
    x: plan.station,
    y: 0.014,
    z: -plan.depth + 1.17,
    facing: 0,
    yaw: 0,
    gait: 0,
  }
  const aide = rig(7000 + id, dept === 2 ? 'merchant' : 'watch', true)
  const walker = { x: 0.793, y: 0.014, z: 0, yaw: 0, gait: 0 }
  return (camera, t, chat) => {
    const a = t * 0.36 + id,
      d = plan.depth * 0.48
    clerk.talking = chat.active?.profile === profile
    clerk.speech = clerk.talking && chat.speaking
    clerk.mood = clerk.talking ? chat.active.mood : null
    clerk.task = clerk.talking ? 'talk' : Math.sin(t * 0.57) > 0 ? 'read' : 'write'
    walker.z = d * Math.sin(a)
    walker.yaw = pi * T.MathUtils.smoothstep(-Math.cos(a), -0.18, 0.18)
    walker.gait = Math.min(1, d * 0.27 * Math.abs(Math.cos(a)))
    walker.task = walker.gait < 0.08 ? 'lookout' : 'walk'
    batch.clear()
    batch.draw(actor, t, clerk)
    if (Math.hypot(camera.position.x - walker.x, camera.position.z - walker.z) > 0.48)
      batch.draw(aide, t, walker)
    batch.flush()
    return Math.hypot(camera.position.x - clerk.x, camera.position.z - clerk.z) < 4.3 ? clerk : null
  }
}
