// The title meadow draws while the world loads behind it. On a slow graphics
// device the two compete and loading takes twice as long. A long gap after a
// drawn frame means the device is behind, so the meadow rests before the next.
const slow = 250
const longest = 8000

export function pace() {
  let drawn = -Infinity
  let next = 0
  let waiting = false
  /** True when the meadow should draw this frame. */
  return (now, loading) => {
    if (!loading) {
      waiting = false
      next = 0
      return true
    }
    if (waiting) {
      const gap = now - drawn
      if (gap > slow) next = now + Math.min(longest, gap * 8)
      waiting = false
    }
    if (now < next) return false
    drawn = now
    waiting = true
    return true
  }
}
