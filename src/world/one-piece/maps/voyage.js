import * as T from 'three'
import { locomotion } from './follow.js'
import { streetHeight } from './route.js'
import { swimmable } from './swim.js'
import {
  berthNear,
  berths,
  deckAt,
  decks,
  gangway,
  helm,
  lounge,
  mast,
  outline,
  steer,
  swell,
  toShip,
  toWorld,
  walkDeck,
} from './merry-plan.js'
import { kit } from './kit.js'

const { smootherstep, lerp, clamp } = T.MathUtils
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const easeAngle = (a, b, k) => a + wrap(b - a) * k

// Owns the Going Merry between scenes: her berth, the walk aboard, the deck
// underfoot, the helm and both cameras.
export function voyager(scene, { ship: hull, animate, sails, moored }, clock, channel) {
  const ship = { ...berths[0], speed: 0, rudder: 0 }
  let berth = berths[0],
    aboard = false,
    helming = false,
    close = false,
    set = 0,
    heel = 0,
    trim = 0,
    walk = null,
    glide = null,
    fresh = true,
    boom = 0,
    arrived = false,
    stale = true
  const p = { u: 0, v: 0 },
    body = {},
    traveler = {}
  // The gangplank belongs to the quay and stays when she sails.
  const planks = berths.map((b) => {
    const group = new T.Group()
    const k = kit(group)
    const quay = streetHeight(b.shore.x, b.shore.z) + 0.05
    const lip = toWorld(b, 3.55, gangway.v)
    const foot = {
      x: b.shore.x + (lip.x - b.shore.x) * 0.25,
      z: b.shore.z + (lip.z - b.shore.z) * 0.25,
    }
    const length = Math.hypot(lip.x - foot.x, lip.z - foot.z)
    const across = Math.atan2(lip.x - foot.x, lip.z - foot.z)
    const tilt = Math.atan2(decks.main + 0.05 - quay, length)
    for (let i = 0; i < 5; i++) {
      const s = (i - 2) * 0.27
      k.box(
        [0xb67f4a, 0xc99055, 0xa87342][i % 3],
        (foot.x + lip.x) / 2 + s * Math.cos(across),
        (quay + decks.main + 0.05) / 2,
        (foot.z + lip.z) / 2 - s * Math.sin(across),
        0.255,
        0.08,
        length + 0.3,
        across,
        -tilt,
      )
    }
    for (let i = 1; i < 7; i++) {
      const t = i / 7
      k.box(
        0x7d5230,
        lerp(foot.x, lip.x, t),
        lerp(quay, decks.main + 0.05, t) + 0.06,
        lerp(foot.z, lip.z, t),
        1.36,
        0.045,
        0.07,
        across,
        -tilt,
      )
    }
    for (const s of [-0.9, 0.9])
      k.post(
        0x5f3c24,
        foot.x + s * Math.cos(across),
        quay + 0.4,
        foot.z - s * Math.sin(across),
        0.2,
        0.9,
        0.2,
      )
    k.finish()
    scene.add(group)
    return group
  })
  function settle() {
    const { x, z, yaw } = ship
    const t = clock.value
    // Ride the same swell the water shows, sampled along and across the hull.
    const at = (u, v) => {
      const q = toWorld(ship, u, v)
      return swell(q.x, q.z, t)
    }
    const bow = at(0, -8),
      stern = at(0, 8),
      port = at(-3, 0),
      starboard = at(3, 0)
    hull.position.set(x, (bow + stern + port + starboard) / 4 + 0.03 * Math.sin(t * 1.1), z)
    hull.rotation.set(
      Math.atan2(bow - stern, 16) * 0.8 + trim + 0.004 * Math.sin(t * 0.9),
      yaw,
      Math.atan2(starboard - port, 6) * 0.6 + heel + 0.007 * Math.sin(t * 0.7),
      'YXZ',
    )
    hull.updateMatrixWorld()
  }
  const spot = new T.Vector3()
  function pose(dt, u, v, y, yaw, vehicle) {
    // Gait is measured against the planks, so a moving ship never adds steps.
    locomotion(body, u, y, v, yaw, dt, 0, vehicle, fresh)
    fresh = false
    spot.set(u, y, v).applyMatrix4(hull.matrixWorld)
    Object.assign(traveler, body, { x: spot.x, y: spot.y, z: spot.z, yaw: body.yaw + ship.yaw })
  }
  const atHelm = () => Math.hypot(p.u - helm.u, p.v - helm.v) < 1.4
  function moor(b) {
    berth = b
    Object.assign(ship, { x: b.x, z: b.z, yaw: b.yaw, speed: 0, rudder: 0 })
    moored(true)
    stale = true
  }
  function takeHelm() {
    helming = true
    close = false
    p.u = helm.u
    p.v = helm.v
    if (berth) {
      // Cast off sideways until the quay is clear of the rudder.
      const out = toWorld(berth, -7.5, -3)
      glide = { from: { ...ship }, to: { ...out, yaw: ship.yaw }, time: 0, span: 2.6 }
      berth = null
      moored(false)
      stale = true
    }
  }
  const hullPoints = [-8, -6, -4, -2, 0, 2, 4, 6, 8].flatMap((v) => [-2, 0, 2].map((u) => [u, v]))
  moor(berth)
  settle()
  return {
    traveler,
    get position(){return ship},
    get helming() {
      return helming
    },
    get close() {
      return close
    },
    get report() {
      return [
        ship.x.toFixed(1),
        ship.z.toFixed(1),
        ship.yaw.toFixed(2),
        ship.speed.toFixed(1),
        berth?.name ?? 'sea',
      ].join(',')
    },
    get prompt() {
      if (walk || glide) return ''
      const port = !berth && berthNear(ship)
      if (helming) return port ? 'Moor at ' + port.name : 'Leave the helm'
      if (atHelm() && !arrived) return berth ? 'Set sail' : 'Take the helm'
      return berth ? 'Go ashore' : 'Take the helm'
    },
    // Boarding works from the gangplank, or from the water beside the hull.
    near(from, swimming) {
      if (aboard) return false
      if (swimming) {
        const { u, v } = toShip(ship, from.x, from.z)
        return Math.abs(u) < 7.5 && Math.abs(v) < 13 && !berth
      }
      return !!berth && Math.hypot(from.x - berth.shore.x, from.z - berth.shore.z) < 2.6
    },
    board(from) {
      aboard = true
      arrived = false
      boom = 0
      helming = false
      fresh = true
      const start = berth ? toShip(ship, from.x, from.z) : { u: 4.6, v: 0 }
      walk = {
        from: { ...start, y: berth ? streetHeight(from.x, from.z) : 0.4 },
        to: { u: 2.35, v: 0, y: decks.main },
        time: 0,
        span: berth ? Math.max(1, Math.hypot(start.u - 2.35, start.v) / 3) : 1.1,
      }
      p.u = 2.35
      p.v = 0
      return ship.yaw + Math.PI / 2
    },
    // The interact key. Returns a place on the quay once the traveler leaves.
    act() {
      if (walk || glide) return null
      const port = !berth && berthNear(ship)
      if (helming) {
        if (port) {
          glide = { from: { ...ship }, to: port, time: 0, span: 3.6, port }
          return null
        }
        helming = false
        fresh = true
        boom = 0
        return null
      }
      if (berth && (arrived || !atHelm())) {
        aboard = false
        return { x: berth.shore.x, z: berth.shore.z, yaw: berth.yaw - Math.PI / 2 }
      }
      takeHelm()
      return null
    },
    // Over the side: the nearest rail, if there is open water below it.
    overboard() {
      if (!aboard || helming || walk || glide) return null
      const side = Math.sign(p.u) || 1
      if (outline(p.v) - Math.abs(p.u) > 1.7) return null
      // Clear the swimmer's hull boxes, which reach 4.94 m from the
      // centreline even where the bow or stern narrows to a point.
      const target = toWorld(ship, side * Math.max(outline(p.v) + 2.6, 5.6), p.v)
      if (!swimmable(target.x, target.z)) return null
      aboard = false
      const { x, z } = berths[0].shore
      return { target, eye: traveler.y + 1.69, origin: { x, z, yaw: 0 } }
    },
    // Swimmers go round the hull. These stand in for it as small boats.
    get hull() {
      return hullPoints.map(([u, v]) => {
        const { x, z } = toWorld(ship, u, v)
        return { x, y: z }
      })
    },
    look() {
      if (helming) close = !close
    },
    // A trip by map, train or portal sends her home without the traveler.
    abandon() {
      if (!aboard && berth === berths[0] && hull.position.z < 101) return
      aboard = helming = false
      walk = glide = null
      set = 0
      moor(berths[0])
    },
    rest(dt) {
      set += (0 - set) * (1 - Math.exp(-dt * 2))
      heel *= Math.exp(-dt * 2)
      trim *= Math.exp(-dt * 2)
      // Left at sea, she drifts to a stop and waits.
      ship.speed = 0
      sails(set < 0.02 ? 0 : set)
      animate(clock.value)
      settle()
    },
    step(dt, input, yaw) {
      const before = ship.yaw
      let turning = 0
      if (glide) {
        glide.time += dt
        const k = smootherstep(glide.time / glide.span, 0, 1)
        ship.x = lerp(glide.from.x, glide.to.x, k)
        ship.z = lerp(glide.from.z, glide.to.z, k)
        ship.yaw = easeAngle(glide.from.yaw, glide.to.yaw, k)
        ship.speed *= Math.exp(-dt * 2)
        ship.rudder *= Math.exp(-dt * 2)
        if (k === 1) {
          if (glide.port) {
            moor(glide.port)
            helming = false
            arrived = fresh = true
            boom = 0
          }
          glide = null
        }
      } else if (helming) {
        turning = clamp(input.x, -1, 1)
        steer(ship, { throttle: clamp(input.y, -1, 1), turn: turning, boost: input.boost }, dt,channel)
      } else {
        // Nobody at the helm: she loses way and stays put.
        steer(ship, { throttle: 0, turn: 0 }, dt,channel)
      }
      const way = clamp(ship.speed / 13, -0.2, 1.6)
      const sail =
        berth || (glide && glide.port) ? 0 : helming ? (input.y > 0 || way > 0.25 ? 1 : 0.55) : 0.55
      set += (sail - set) * (1 - Math.exp(-dt * 1.7))
      sails(set < 0.02 ? 0 : set > 0.985 ? 1 : set)
      const calm = input.still ? 0.35 : 1
      heel += (ship.rudder * 0.085 * way * calm - heel) * (1 - Math.exp(-dt * 1.6))
      trim += (way * 0.014 * calm - trim) * (1 - Math.exp(-dt * 1.4))
      animate(clock.value)
      settle()
      const swing = wrap(ship.yaw - before)
      if (walk) {
        walk.time += dt
        const k = Math.min(1, walk.time / walk.span)
        pose(
          dt,
          lerp(walk.from.u, walk.to.u, k),
          lerp(walk.from.v, walk.to.v, k),
          lerp(walk.from.y, walk.to.y, Math.min(1, k * 1.25)),
          0,
          false,
        )
        if (k === 1) walk = null
      } else if (helming) {
        pose(dt, helm.u, helm.v + 0.12, decks.aft, 0, 'boat')
      } else {
        const speed = (input.boost ? 7 : 3.6) * dt
        const a = yaw + swing - ship.yaw
        const length = Math.max(1, Math.hypot(input.x, input.y))
        const f = (input.y / length) * speed,
          s = (input.x / length) * speed
        if (!atHelm()) arrived = false
        const y = walkDeck(p, s * Math.cos(a) - f * Math.sin(a), -s * Math.sin(a) - f * Math.cos(a))
        pose(dt, p.u, p.v, lerp(body.y ?? y, y, 1 - Math.exp(-dt * 18)), a, false)
      }
      // Under way, an untouched view settles astern again.
      const drift = helming && Math.abs(ship.speed) > 3 ? wrap(ship.yaw - yaw - swing) : 0
      return swing + drift * (1 - Math.exp(-dt * (Math.abs(turning) > 0.1 ? 0.9 : 0.35)))
    },
    view(camera, yaw, pitch, dt) {
      if (helming && close) {
        // The lookout behind Merry's head, moving with the deck.
        camera.position.set(0, decks.fore + 3.15, -4.9).applyMatrix4(hull.matrixWorld)
        camera.rotation.set(clamp(pitch - 0.02, -1.1, 1.1), yaw, hull.rotation.z * 0.5, 'YXZ')
        return
      }
      const wide = helming
      const reach = wide ? 25 : 4.3
      const angle = wide
        ? clamp(0.27 - pitch * 0.8, 0.07, 1.2)
        : clamp(0.2 - pitch * 0.82, -0.35, 1.15)
      const focus = wide ? hull.position : traveler
      const lift = wide ? 7.2 : 1.55
      const back = [
        Math.sin(yaw) * Math.cos(angle),
        Math.sin(angle),
        Math.cos(yaw) * Math.cos(angle),
      ]
      let free = reach
      if (!wide)
        for (let d = 0.4; d <= reach; d += 0.2) {
          const q = toShip(ship, focus.x + back[0] * d, focus.z + back[2] * d)
          const y = focus.y - hull.position.y + lift + back[1] * d
          const house =
            Math.abs(q.u) < lounge.half + 0.35 &&
            q.v > lounge.front - 0.35 &&
            q.v < lounge.back + 0.35 &&
            y < decks.roof + 0.6
          const ground = deckAt(q.u, q.v)
          if (
            house ||
            Math.hypot(q.u, q.v - mast.v) < 0.95 ||
            (ground !== null && y < ground + 0.35)
          ) {
            free = Math.max(0.7, d - 0.25)
            break
          }
        }
      boom = free < boom && !wide ? free : lerp(boom || free, free, 1 - Math.exp(-dt * 3.2))
      camera.position.set(
        focus.x + back[0] * boom,
        Math.max(1.2, focus.y + lift + back[1] * boom),
        focus.z + back[2] * boom,
      )
      camera.lookAt(focus.x, focus.y + lift, focus.z)
    },
    wake(target) {
      const way = clamp(ship.speed / 12, 0, 1.25)
      target.set(ship.x, ship.z, way > 0.01 ? way : 0, ship.yaw)
    },
    // Shadows are redrawn once whenever she arrives or leaves.
    settled() {
      const redraw = stale
      stale = false
      return redraw
    },
    planks,
  }
}
