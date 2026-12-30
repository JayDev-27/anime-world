// Fixed lighting is a view setting. It never advances campaign events,
// local shop hours or saved progress. One complete cycle takes 12 minutes
// unless the realm already has a local clock.
export const hours = Object.freeze({ morning: 6.75, day: 12, sunset: 17.75, night: 23 })
export const daySeconds = 720
const wrap = (h) => ((h % 24) + 24) % 24
const known = (mode) => Object.hasOwn(hours, mode)
const smooth = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export function sunlight(h) {
  const hour = wrap(h)
  const elevation = Math.cos(((hour - 12) * Math.PI) / 12)
  const night = 1 - smooth(-0.39, 0.16, elevation)
  const glow = 1 - smooth(0.04, 0.5, Math.abs(elevation))
  const morning = hour < 12 ? glow : 0
  const name = night > 0.8 ? 'night' : glow > 0.18 ? (morning ? 'morning' : 'sunset') : 'day'
  // Legacy skies use one scalar with the warm horizon at 0.5, noon at
  // zero and moonlight at one. Dawn has a softer band than sunset.
  const twilight = night + (1 - night) * glow * (hour < 12 ? 0.31 : 0.42)
  return { hour, elevation, night, glow, morning, name, twilight }
}

export const dayMinutes = 24 * 60
export const maxWait = dayMinutes * 2

export function clockText(minute) {
  const m = Math.floor(minute) % dayMinutes
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
}

// The minute at the top of the face is noon, the bottom is midnight.
// A new press selects the next occurrence. While dragging, crossing the
// starting hand adds or subtracts a full day without a discontinuity.
export function handMinute(x, y) {
  return Math.round((Math.atan2(x, -y) / (Math.PI * 2) + 0.5) * dayMinutes) % dayMinutes
}
export function forwardMinutes(from, to) {
  return (to - from + dayMinutes) % dayMinutes
}
// Near the hand, keep the selected revolution while still honoring the
// tapped minute. Otherwise choose the next occurrence on the clock face.
export function pickMinutes(now, wait, minute) {
  const next = forwardMinutes(now, minute) || dayMinutes
  const nearest = next + Math.round((wait - next) / dayMinutes) * dayMinutes
  return nearest > 0 && nearest <= maxWait && Math.abs(nearest - wait) <= 20 ? nearest : next
}
export function dragMinutes(wait, last, minute) {
  const turn = forwardMinutes(last, minute)
  return Math.max(0, Math.min(maxWait, wait + (turn > dayMinutes / 2 ? turn - dayMinutes : turn)))
}

export function worldTime(settings, initial = 11, query = '', syncLocal) {
  let previous = settings.timeOfDay
  let override = known(query)
  let mode = override ? query : known(previous) ? previous : 'cycle'
  let now = hours[mode] ?? initial
  let elapsed = 2,
    from = now
  const duration = 1.6
  let skip
  // Seek just the active realm's clock. Never advance the simulation by the
  // skipped interval. Quests, cooldowns and physics keep their normal dt.
  function wait(minutes, instant = false) {
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > maxWait || skip) return false
    previous = settings.timeOfDay
    override = false
    mode = 'cycle'
    elapsed = duration
    const end = (Math.floor(now * 60 + 1e-8) + minutes) / 60
    skip = { start: now, end, time: 0, duration: instant ? 0 : Math.min(2.8, 0.85 + minutes / 880) }
    return true
  }
  function set(next, local = false, instant = false) {
    if (next !== 'cycle' && !known(next)) return
    skip = undefined
    mode = next
    override = local
    // A cut to a different time starts with the right sky on its first
    // visible frame. Player-initiated changes retain the eased transition.
    if (instant && known(next)) now = hours[next]
    from = now
    elapsed = instant ? duration : 0
  }
  function step(dt, localHour) {
    if (settings.timeOfDay !== previous) {
      previous = settings.timeOfDay
      set(previous)
    }
    const external = Number.isFinite(localHour)
    if (skip) {
      skip.time += dt
      if (skip.time >= skip.duration) {
        now = wrap(skip.end)
        skip = undefined
      } else now = wrap(skip.start + (skip.end - skip.start) * smooth(0, skip.duration, skip.time))
      if (external) syncLocal?.(now)
    } else if (mode === 'cycle' && !external) {
      now = wrap(now + (24 * dt) / daySeconds)
      elapsed = duration
    } else {
      const goal = mode === 'cycle' ? wrap(localHour) : hours[mode]
      elapsed += dt
      // Cross midnight by the short arc. When a local schedule is resumed,
      // ease back into its advancing hour instead of popping between skies.
      const delta = wrap(goal - from + 12) - 12
      now = elapsed >= duration ? goal : wrap(from + delta * smooth(0, duration, elapsed))
    }
    return sunlight(now)
  }
  return {
    step,
    set,
    release() { set(known(settings.timeOfDay) ? settings.timeOfDay : 'cycle') },
    wait,
    get mode() {
      return mode
    },
    get local() {
      return override
    },
    get minute() {
      return Math.floor(now * 60 + 1e-8) % dayMinutes
    },
    get waiting() {
      return !!skip
    },
  }
}
