import { Quaternion, Vector3 } from 'three'

// People who are not enemies. Every realm shares these rules: a blow makes
// them stagger, enough blows knock them down, they leave in a puff of dust and
// come back a little later. Nobody is lost, so no quest can lose its speaker.
export const rules = { health: 100, down: 1.7, away: 11, clear: 4.5 }
// Harm by slot: the quick attack, then the powers on Q, E, Z and X.
export const harm = [40, 70, 100, 200, 150]

const calm = Object.freeze({ fall: 0, still: false })
const axis = new Vector3(),
  turn = new Quaternion()
const clamp = (n) => Math.min(1, Math.max(0, n))
const smooth = (n) => {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}

export function bystanders({ puff } = {}) {
  const hurt = new Map()
  // Everyone drawn on this tick, and the full list from the one before. Blows
  // land in the middle of a tick, so they always use the full list.
  let seen = [],
    ready = []
  let now = 0,
    last = 0,
    player = null
  function begin(dt, p) {
    now += dt
    ;[ready, seen] = [seen, ready]
    seen.length = 0
    player = p ?? player
    for (const [id, s] of hurt) {
      const age = now - s.since
      if ((s.phase === 'stagger' && age > 0.55) || (s.phase === 'held' && age >= s.hold)) {
        s.phase = 'ready'
        s.since = now
      } else if (s.phase === 'ready' && age > 9) hurt.delete(id)
      else if (s.phase === 'down' && age > rules.down) {
        s.phase = 'away'
        s.since = now
        puff?.(s)
      } else if (s.phase === 'away' && age > rules.away) {
        const near = player ? Math.hypot(player.x - s.x, player.z - s.z) : Infinity
        if (near < rules.clear && age < rules.away * 2) continue
        s.phase = 'back'
        s.since = now
        s.hp = rules.health
      } else if (s.phase === 'back' && age > 0.4) hurt.delete(id)
    }
  }
  // Where a crowd follows the clock, the routine walks on without the person
  // who was hit. They stay where the blow found them, then catch up.
  function pin(id, x, z) {
    const s = hurt.get(id)
    if (!s || s.phase === 'away' || s.phase === 'back') return null
    if (s.phase === 'ready') {
      const k = Math.exp(-(now - s.since) * 1.6)
      return { x: x + (s.gx ?? 0) * k, z: z + (s.gz ?? 0) * k }
    }
    s.gx = s.x - x
    s.gz = s.z - z
    return s
  }
  // A crowd calls this for everyone it is about to draw. Nothing comes back
  // while a person is away. Otherwise it is how to lay the body.
  function meet(id, x, y, z) {
    const s = hurt.get(id)
    if (!s) {
      seen.push({ id, x, y, z })
      return calm
    }
    if (s.phase === 'away') {
      // Keep the spot current, so they return where their day has taken them.
      Object.assign(s, { x, y, z })
      return null
    }
    const age = now - s.since
    if (s.phase === 'back') {
      if (!s.greeted) {
        s.greeted = true
        Object.assign(s, { x, y, z })
        puff?.(s)
      }
      s.fall = 0
      s.scale = 0.2 + 0.8 * smooth(age / 0.35)
      s.still = false
      return s
    }
    s.scale = 1
    if (s.phase === 'down') {
      // Drop with weight, touch the ground, and rock once.
      const u = clamp(age / 0.46)
      s.fall =
        1.5 * u * u +
        (u === 1 ? -0.09 * Math.exp(-(age - 0.46) * 7) * Math.sin((age - 0.46) * 16) : 0)
      s.slide = 0.75 * (1 - (1 - clamp(age / 0.6)) ** 2)
      s.still = true
      return s
    }
    seen.push({ id, x, y, z })
    s.fall = s.phase === 'stagger' ? 0.36 * Math.sin(Math.PI * smooth(age / 0.55)) : 0
    s.slide = 0
    s.still = s.phase === 'stagger' || s.phase === 'held'
    return s
  }
  function aim({ x, y, z }, yaw, range) {
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    let found,
      best = Infinity
    for (const who of ready) {
      const u = who.x - x,
        v = who.z - z
      const d = Math.hypot(u, v)
      if (d > range || d < 0.05 || Math.abs(who.y - y) > 2.2) continue
      const ahead = (u * dx + v * dz) / d
      // Close by, a glance is enough. Far off, the aim has to be true.
      if (ahead < (d < 3 ? 0.35 : 0.93)) continue
      const score = d * (2.2 - ahead)
      if (score < best) {
        best = score
        found = who
      }
    }
    return found
  }
  function strike(point, radius, slot, from, move) {
    // Restorative powers help anyone in the circle, even someone who has
    // already fallen out of the aim list. Never respawn an absent resident.
    if (move?.mend) {
      let helped = 0
      for (const s of hurt.values()) {
        if (s.phase === 'away' || s.phase === 'back') continue
        if (Math.abs(s.y - (point.y ?? s.y)) > 3 || Math.hypot(s.x - point.x, s.z - point.z) > radius) continue
        s.hp = Math.min(rules.health, s.hp + move.mend)
        if (s.hp <= 0) continue
        Object.assign(s, { phase: 'ready', since: now, fall: 0, still: false, slide: 0 })
        helped++
      }
      return { hits: 0, downs: 0, helped }
    }
    const damage = Math.round(harm[slot] * (move?.damage ?? 1))
    let hits = 0,
      downs = 0
    for (const { id, x, y, z } of ready) {
      if (Math.hypot(x - point.x, z - point.z) > radius || Math.abs(y - (point.y ?? y)) > 3)
        continue
      let s = hurt.get(id)
      if (!s) hurt.set(id, (s = { id, hp: rules.health, scale: 1, slide: 0 }))
      if (s.phase === 'down') continue
      const away = Math.hypot(x - from.x, z - from.z) || 1
      Object.assign(s, { x, y, z, dx: (x - from.x) / away, dz: (z - from.z) / away })
      s.hold = move?.hold ?? 0
      s.hp = Math.max(0, s.hp - (s.hold ? Math.min(30, damage) : damage))
      s.phase = !s.hp ? 'down' : s.hold ? 'held' : 'stagger'
      s.since = now
      s.greeted = false
      hits++
      if (s.phase === 'down') downs++
    }
    last = hits ? now : last
    return { hits, downs }
  }
  return {
    begin,
    meet,
    pin,
    aim,
    strike,
    // Someone on the floor has nothing to say.
    speaks: (id) => {
      const s = hurt.get(id)
      return !s || s.phase === 'ready'
    },
    get count() {
      return hurt.size
    },
    get since() {
      return now - last
    },
    state: (id) => hurt.get(id)?.phase ?? 'well',
    // For the play checks: how many are hurt, how far the closest standing
    // person is, and how far the view has to turn to face them.
    report(p, yaw) {
      let near = Infinity,
        bearing = 0
      for (const who of ready) {
        const d = Math.hypot(who.x - p.x, who.z - p.z)
        if (d >= near || Math.abs(who.y - p.y) > 2.2) continue
        near = d
        bearing = Math.atan2(p.x - who.x, p.z - who.z) - yaw
      }
      const down = [...hurt.values()].filter((s) => s.phase === 'down' || s.phase === 'away')
      return [
        hurt.size,
        down.length,
        near.toFixed(2),
        Math.atan2(Math.sin(bearing), Math.cos(bearing)).toFixed(3),
      ].join('|')
    },
  }
}

// Lay a body whose origin is between its feet. Heading comes first, then the
// fall away from the blow, so it reads right from every side.
export function lay(object, yaw, s) {
  object.rotation.set(0, yaw, 0)
  if (!s?.fall) return
  object.quaternion.premultiply(turn.setFromAxisAngle(axis.set(s.dz, 0, -s.dx), s.fall))
  object.position.x += s.dx * (s.slide ?? 0)
  object.position.z += s.dz * (s.slide ?? 0)
  // Rest on the back, not inside the ground.
  object.position.y += 0.13 * clamp(s.fall / 1.5)
}
