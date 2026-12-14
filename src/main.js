import { createScene } from './scene.js'
import { stops, secondsPerStop, duration } from './route.js'

const scene = createScene()
const play = document.querySelector('#play')
const label = document.querySelector('#view')
const requested = new URLSearchParams(location.search).get('view')
const index = stops.findIndex((_, i) => String(i + 1) === requested)
let time = Math.max(0, index) * secondsPerStop
let playing = index < 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches
let last = null
let frame

function draw() {
  scene.render(time)
  const i = Math.floor(time / secondsPerStop)
  const text = `0${i + 1} / 0${stops.length}   ${stops[i].name}`
  if (label.textContent !== text) label.textContent = text
}

function tick(now) {
  if (last !== null) time = (time + (now - last) / 1000) % duration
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
  const i = Math.floor(time / secondsPerStop)
  time = ((i + delta + stops.length) % stops.length) * secondsPerStop
  playing = false
  update()
}

play.onclick = () => { playing = !playing; update() }
document.querySelector('#previous').onclick = () => select(-1)
document.querySelector('#next').onclick = () => select(1)
document.addEventListener('visibilitychange', () => { last = null })
addEventListener('resize', () => {
  scene.resize(innerWidth, innerHeight)
  if (!playing) draw()
})
scene.resize(innerWidth, innerHeight)
update()
