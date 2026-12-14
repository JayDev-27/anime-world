import { createScene } from './scene.js'
import { stops, secondsPerStop, duration } from './route.js'
import { trailDuration, trailStops, length, sprintSpeed } from './trail.js'

const scene = createScene()
const play = document.querySelector('#play')
const label = document.querySelector('#view')
const title = document.querySelector('h1')
const link = document.querySelector('#switch')
const slider = document.querySelector('#distance')
slider.max = length
let trail, time, playing, index, frame
let last = null

function draw() {
  let text
  if (trail) {
    const pose = scene.renderTrail(time)
    index = pose.station
    const name = trailStops[index].name
    if (title.textContent !== name) title.textContent = name
    slider.value = pose.metres
    text = `${Math.round(pose.metres)} / ${Math.round(length)} m   ${pose.back ? 'Return' : 'Ascent'}`
  } else {
    scene.render(time)
    index = Math.floor(time / secondsPerStop)
    text = `0${index + 1} / 0${stops.length}   ${stops[index].name}`
  }
  if (label.textContent !== text) label.textContent = text
}

function tick(now) {
  if (last !== null) time = (time + (now - last) / 1000) % (trail ? trailDuration : duration)
  last = now
  draw()
  frame = requestAnimationFrame(tick)
}

function update() {
  cancelAnimationFrame(frame)
  last = null
  play.title = playing ? 'Pause tour' : 'Play tour'
  play.setAttribute('aria-label', play.title)
  document.querySelector('#icon').setAttribute('d', playing ? 'M9 5v14M15 5v14' : 'M7 4v16l13-8Z')
  draw()
  if (playing) frame = requestAnimationFrame(tick)
}

function select(delta) {
  const count = trail ? trailStops.length : stops.length
  const next = (index + delta + count) % count
  time = trail ? trailStops[next].time : next * secondsPerStop
  playing = false
  update()
}

function openRoute() {
  const params = new URLSearchParams(location.search)
  trail = params.has('trail')
  const requested = params.get(trail ? 'trail' : 'view')
  const stop = (trail ? trailStops : stops).findIndex((_, i) => String(i + 1) === requested)
  time = stop < 0 ? 0 : trail ? trailStops[stop].time : stop * secondsPerStop
  playing = stop < 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches
  title.textContent = 'Willowbend'
  document.querySelector('small').textContent = trail ? 'Windcrest trail' : 'Forest nation'
  link.href = trail ? '?view=1' : '?trail'
  link.querySelector('span').textContent = trail ? 'Village tour' : 'Ridge trail'
  slider.hidden = !trail
  update()
}

link.onclick = event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  history.pushState(null, '', link.href)
  openRoute()
}
slider.oninput = () => {
  const metres = slider.valueAsNumber
  time = metres >= length ? trailStops.at(-1).time : metres / sprintSpeed
  playing = false
  update()
}
play.onclick = () => { playing = !playing; update() }
document.querySelector('#previous').onclick = () => select(-1)
document.querySelector('#next').onclick = () => select(1)
document.addEventListener('visibilitychange', () => { last = null })
addEventListener('popstate', openRoute)
addEventListener('resize', () => {
  scene.resize(innerWidth, innerHeight)
  if (!playing) draw()
})
scene.resize(innerWidth, innerHeight)
openRoute()
