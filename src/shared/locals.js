import { lay } from './combat/bystanders.js'
import { original, originals } from './original.js'
import { showing } from './showing.js'

const { sin, cos, atan2, hypot, exp } = Math
const wrap = (a) => atan2(sin(a), cos(a))
const reach = { build: 70, draw: 85, coarse: 24, shade: 34, talk: 2.9, heed: 5 }

/**
 * Originals who live in a realm. Each strolls between two spots, rests, turns
 * to a visitor, talks, shows a power, and strikes back when hit.
 *
 *   places   [{ id, from: [x, z], to: [x, z], rest: yaw }]
 *   floor(x, z, y)   height of the ground
 *   open(x, z)       can a power be shown here
 */
export function locals(scene, folk, places, { floor, open }) {
  const show = showing(scene, { floor, open })
  const people = places.map(({ id, from, to = from, rest = 0 }, i) => ({
    id,
    who: originals.find((o) => o.id === id),
    from,
    to,
    rest,
    length: hypot(to[0] - from[0], to[1] - from[1]),
    x: from[0],
    y: floor(...from, Infinity),
    z: from[1],
    yaw: rest,
    // Metres walked along the path, and seconds of rest left.
    at: 0,
    way: 1,
    wait: 4 + i * 3,
    gait: 0,
    look: 0,
    talk: 0,
    hero: null,
  }))
  let near = null,
    clock = 0
  function stroll(p, dt, still) {
    if (!p.length || still) return 0
    if (p.wait > 0) {
      p.wait -= dt
      return 0
    }
    p.at = Math.min(p.length, p.at + dt * 1.15 * p.gait)
    if (p.at >= p.length) {
      p.at = 0
      p.way *= -1
      p.wait = 9 + 5 * Math.abs(sin(clock))
      return 0
    }
    // Ease in and out of the walk, so the feet never slide.
    return Math.min(1, 0.25 + (p.length - p.at) * 1.4)
  }
  return {
    get near() {
      return near
    },
    get showing() {
      return show.id
    },
    at: (id) => people.find((p) => p.id === id),
    /** Somebody stands here, so the traveler walks around them. */
    blocks: (x, z) =>
      people.some((p) => p.drawn && folk.speaks(p.id) && hypot(p.x - x, p.z - z) < 0.42),
    show(id, viewer) {
      const p = people.find((one) => one.id === id)
      if (p?.hero && !show.id) show.begin(id, p, viewer)
    },
    update(dt, player, talking, camera, on = true) {
      clock += dt
      near = null
      let best = reach.talk
      show.settle()
      for (const p of people) {
        const d = hypot(p.x - player.x, p.z - player.z)
        p.drawn = on && d < reach.draw && (!!p.hero || d < reach.build)
        if (!p.drawn) {
          if (p.hero) p.hero.actor.visible = false
          if (show.id === p.id) show.stop()
          continue
        }
        if (!p.hero) {
          p.hero = original(p.who)
          scene.add(p.hero.actor)
        }
        const { actor, rig, animate, distance } = p.hero
        const busy = talking === p.id,
          acting = show.id === p.id
        const level = Math.abs(player.y - p.y) < 2.2
        const heed = d < reach.heed && level && folk.speaks(p.id)
        const goal = stroll(p, dt, busy || acting || !folk.speaks(p.id) || (heed && d < 2.4))
        p.gait += (goal - p.gait) * (1 - exp(-dt * 6))
        const u = p.length ? (p.way > 0 ? p.at : p.length - p.at) / p.length : 0
        p.x = p.from[0] + (p.to[0] - p.from[0]) * u
        p.z = p.from[1] + (p.to[1] - p.from[1]) * u
        p.y = floor(p.x, p.z, p.y)
        const toward = atan2(player.x - p.x, player.z - p.z)
        const ahead = p.length && (p.wait <= 0 || p.gait > 0.1)
        const course = atan2(p.to[0] - p.from[0], p.to[1] - p.from[1]) + (p.way > 0 ? 0 : Math.PI)
        const want = busy || (heed && d < 3.2) ? toward : ahead ? course : p.rest
        if (!acting) p.yaw += wrap(want - p.yaw) * (1 - exp(-dt * 5))
        const state = folk.meet(p.id, p.x, p.y, p.z)
        actor.visible = !!state
        if (!state) {
          if (acting) show.stop()
          continue
        }
        distance(d > reach.coarse, d < reach.shade)
        const hurt = state.fall > 0 || state.still
        if (hurt && acting) show.stop()
        show.notice(p.id, p, player, dt, folk.state(p.id), !!talking)
        actor.position.set(p.x, p.y, p.z)
        actor.scale.setScalar(p.who.size * (state.scale ?? 1))
        lay(actor, p.yaw, state)
        animate(dt, hurt ? 0 : p.gait * 1.15)
        const side = wrap(toward - p.yaw)
        p.look += ((heed && Math.abs(side) < 1.7 ? side * 0.6 : 0) - p.look) * (1 - exp(-dt * 6))
        p.talk += ((busy ? 1 : 0) - p.talk) * (1 - exp(-dt * 5))
        if (show.id === p.id) show.pose(actor, rig)
        else {
          rig.head.rotation.y += p.look
          rig.body.rotation.y += p.look * 0.15
          if (p.talk > 0.01) {
            // One hand explains, and the head keeps time with it.
            const beat = sin(clock * 3.1) * (0.6 + 0.4 * cos(clock * 1.3))
            const l = rig.limbs.find((one) => one.s === 1)
            l.arm.rotation.x -= (0.32 + 0.14 * beat) * p.talk
            l.elbow.rotation.x -= (0.95 + 0.3 * beat) * p.talk
            rig.head.rotation.x += 0.05 * beat * p.talk
          }
        }
        if (d < best && level && !hurt && !acting && folk.speaks(p.id)) {
          best = d
          near = p.id
        }
      }
      show.update(dt, camera)
    },
  }
}
