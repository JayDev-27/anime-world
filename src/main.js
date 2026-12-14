import { walkingControls } from './controls.js'
import { createScene } from './scene.js'
import { stops, secondsPerStop, duration } from './route.js'
import { trailDuration, trailStops, length, sprintSpeed } from './trail.js'

const scene = createScene()
const walk = walkingControls(scene.renderer.domElement)
const explore = document.querySelector('#explore')
const play = document.querySelector('#play')
const label = document.querySelector('#view')
const title = document.querySelector('h1')
const link = document.querySelector('#switch')
const slider = document.querySelector('#distance')
slider.max = length
let walking, trail, time, playing, index, frame
let last = null

function draw(dt = 0) {
  if (walking) return walk.update(scene, dt, time)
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
  const dt = last === null ? 0 : (now - last) / 1000
  time += dt
  if (!walking) time %= trail ? trailDuration : duration
  last = now
  draw(Math.min(0.1, dt))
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
  walking = params.has('walk')
  walk.open(walking, params)
  document.querySelector('main').hidden = walking
  explore.href = walking ? '?view=1' : '?walk'
  explore.querySelector('span').textContent = walking ? 'Village tour' : 'Explore'
  trail = !walking && params.has('trail')
  const requested = params.get(trail ? 'trail' : 'view')
  const stop = (trail ? trailStops : stops).findIndex((_, i) => String(i + 1) === requested)
  time = stop < 0 ? 0 : trail ? trailStops[stop].time : stop * secondsPerStop
  playing = walking || (stop < 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  title.textContent = 'Willowbend'
  document.querySelector('small').textContent = trail ? 'Windcrest trail' : 'Forest nation'
  link.href = trail ? '?view=1' : '?trail'
  link.querySelector('span').textContent = trail ? 'Village tour' : 'Ridge trail'
  slider.hidden = !trail
  update()
}

explore.onclick = link.onclick = event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  history.pushState(null, '', event.currentTarget.href)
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
