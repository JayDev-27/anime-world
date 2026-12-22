export const duration = 30000
export function transformation() {
  let current = 0,
    end = 0
  return {
    set(mode, now) {
      current = mode
      end = mode ? now + duration : 0
    },
    tick(now) {
      if (now >= end) current = 0
      return { mode: current, remaining: current ? Math.min(duration, end - now) : 0 }
    },
  }
}
