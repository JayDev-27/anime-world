import * as T from 'three'

const names = {
  0: 'N',
  45: 'NE',
  90: 'E',
  135: 'SE',
  180: 'S',
  225: 'SW',
  270: 'W',
  315: 'NW',
}
const degree = 3.2 // pixels per degree on the compass strip

// One strip for every realm. Takes a clockwise heading in degrees from north.
export function compassStrip(strip) {
  strip.innerHTML = Array.from({ length: 72 }, (_, k) => {
    const a = (k * 15) % 360
    const label = names[a]
    const x = (k * 15 - 360) * degree
    return `<b style="left:${x}px" class="${label ? (label.length === 1 ? 'card' : 'inter') : 'tick'}">${label ?? ''}</b>`
  }).join('')
  let shift = ''
  return (heading) => {
    const next = `translateX(${(-heading * degree).toFixed(1)}px)`
    if (next !== shift) strip.style.transform = shift = next
  }
}

// Heading strip and performance overlay. Both read the presented camera and
// write the DOM only when their text or position changes.
export function heads() {
  const strip = document.querySelector('#compass .strip')
  const fps = document.getElementById('fps')
  const turn = compassStrip(strip)
  const dir = new T.Vector3()
  const frames = []
  let previous = 0
  let report = 0
  return {
    tick(t, camera) {
      if (previous) frames.push(t - previous)
      previous = t
      if (frames.length > 240) frames.shift()
      camera.getWorldDirection(dir)
      const heading = (T.MathUtils.radToDeg(Math.atan2(dir.x, -dir.z)) + 360) % 360
      turn(heading)
      if (t - report > 500 && document.body.classList.contains('show-fps') && frames.length) {
        report = t
        const sorted = [...frames].sort((a, b) => a - b)
        const median = sorted[sorted.length >> 1]
        const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]
        fps.innerHTML = `<b>${Math.round((1000 * frames.length) / frames.reduce((sum, n) => sum + n, 0))}</b> FPS<span>${median.toFixed(1)} ms · p95 ${p95.toFixed(1)}</span>`
      }
    },
  }
}
