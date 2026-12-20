import './settings.js'
import { showOpening } from './opening.js'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-700.css'
import '../story/story.css'
import './hud.css'
import '../world/naruto/maps/atlas.css'
import { twilight } from './sky.js'
import { portrait, slots } from './portraits.js'

const find = (id) => document.getElementById(id)
const stage = find('launch')
const hud = find('hud')
const params = new URLSearchParams(location.search)
const resume = slots.find((slot) => slot.id === params.get('resume'))
const skip = !!resume || ['view', 'site', 'hero', 'clean', 'play', 'walk', 'portrait', 'dusk', 'form'].some(
  (key) => params.has(key),
)
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reduced ? 0 : ms))
const paint = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const events = new AbortController()
const signal = events.signal

async function open(world, slot) {
  if (slot) {
    document.body.dataset.traveler = slot.id
    try {
      sessionStorage.setItem('anime-world:traveler', slot.id)
    } catch {
      /* Storage is optional. */
    }
  }
  stage.onkeydown = null
  world.play(slot?.id)
  if (slot) {
    // The warm-up canvas is free roam. Keep it covered until the selected
    // campaign has drawn its first frame, even with reduced motion.
    await paint()
    stage.classList.add('leaving')
    await wait(460)
  }
  events.abort()
  stage.replaceChildren()
  stage.remove()
  hud.inert = false
}

function choose(world) {
  const group = find('slots')
  group.innerHTML = slots
    .map(
      (slot) => `<button role="radio" class="slot ${slot.id}" aria-checked="false">
    ${portrait(slot)}<span>${slot.name}</span><i aria-hidden="true"></i></button>`,
    )
    .join('')
  const buttons = [...group.children]
  let selected = 0
  function select(i, focus = true) {
    selected = i
    buttons.forEach((b, j) => {
      b.setAttribute('aria-checked', i === j)
      b.tabIndex = i === j ? 0 : -1
    })
    if (focus) buttons[i].focus({ preventScroll: true })
  }
  let entering = false
  async function enter() {
    if (entering) return
    entering = true
    stage.inert = true
    // Stop repeated Enter or movement keys reaching the mission during the fade.
    addEventListener('keydown', (e) => e.stopImmediatePropagation(), { capture: true, signal })
    await open(world, slots[selected])
  }
  find('loading').hidden = true
  find('choose').hidden = false
  stage.classList.add('ready')
  let previous
  try {
    previous = sessionStorage.getItem('anime-world:traveler')
  } catch {
    /* Private browsing */
  }
  select(
    Math.max(
      0,
      slots.findIndex((s) => s.id === previous),
    ),
    false,
  )
  buttons.forEach((b, i) => (b.onclick = () => select(i)))
  find('enter').onclick = enter
  const replay = find('replay')
  replay.hidden = false
  replay.onclick = async () => {
    await showOpening()
    buttons[selected].focus({ preventScroll: true })
  }
  stage.onkeydown = (e) => {
    if (find('opening').open || e.target === replay || e.target.tagName === 'A') return
    if (e.key === 'Enter') {
      e.preventDefault()
      enter()
    }
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      select((selected + 1) % slots.length)
    }
  }
}

async function start() {
  if (params.get('realm') === 'sand') {
    find('status').textContent = 'Crossing the Land of Wind'
    return (await import('../world/naruto/maps/sand/game.js')).start()
  }
  if (params.get('realm') === 'demon-slayer') {
    find('status').textContent = 'Entering Swordsmith Village'
    const { explore } = await import('../world/demon-slayer/game.js')
    explore()
    return
  }
  if (params.get('realm') === 'water-seven') {
    find('status').textContent = 'Approaching Water Seven'
    const { sail } = await import('../world/one-piece/game.js')
    sail()
    return
  }
  if (!skip) {
    const sky = find('sky')
    twilight(sky)
    stage.classList.add('painted')
    let pending
    addEventListener(
      'resize',
      () => {
        cancelAnimationFrame(pending)
        pending = requestAnimationFrame(() => {
          if (!signal.aborted) twilight(sky)
        })
      },
      { signal },
    )
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i')
      p.style.cssText = `left:${(i * 73) % 115}%;animation-duration:${8 + (i % 9)}s;animation-delay:-${i * 3.7}s;scale:${0.35 + (i % 6) / 5}`
      find('petals').append(p)
    }
    // Keep the game's global shortcuts out of the entry UI.
    addEventListener(
      'keydown',
      (e) => {
        if (e.target === document.body) stage.onkeydown?.(e)
        e.stopImmediatePropagation()
      },
      { signal },
    )
    await paint()
    find('progress').style.width = '38%'
    await Promise.all([document.fonts.ready, wait(650)])
    find('status').textContent = 'Preparing the Hidden Leaf'
    find('progress').style.width = '72%'
    await paint()
  }
  const world = await import('../world/naruto/main.js')
  if (skip) return open(world, resume)
  find('progress').style.width = '100%'
  find('status').textContent = 'Village ready'
  await wait(800)
  let seen = false
  try {
    seen = sessionStorage.getItem('aw:opening') === '1'
  } catch {
    /* Storage is optional */
  }
  if (!seen && !params.has('rehearse')) {
    await showOpening()
    try {
      sessionStorage.setItem('aw:opening', '1')
    } catch {
      /* Replay stays available */
    }
  }
  choose(world)
}

start().catch((error) => {
  console.error(error)
  find('status').textContent = 'Couldn’t open the village. Check your connection and WebGL support.'
  find('retry').hidden = false
  find('retry').onclick = () => location.reload()
})
