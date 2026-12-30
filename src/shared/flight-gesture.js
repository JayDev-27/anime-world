// Shared 320 ms double-tap Space gesture for toggling flight across every realm
// and touch jump button.
export const FLIGHT_TAP_MS = 320

export function flightGesture() {
  let last = -Infinity
  return {
    reset() {
      last = -Infinity
    },
    press(now = performance.now()) {
      const twice = now - last <= FLIGHT_TAP_MS
      last = twice ? -Infinity : now
      return twice
    },
  }
}

export function flightVelocity(current, rise, dt, speed = 22) {
  const target = rise * speed
  const velocity = target + (current - target) * Math.exp(-dt * 8)
  // End the exponential hover tail when less than half a millimetre of
  // travel remains. A stationary camera can then reuse the reflection.
  return !rise && Math.abs(velocity) < .003 ? 0 : velocity
}
