import './party.css'
import './skills.css'
import { installSound } from '../shared/sound.ts'
import { seal, configurePassage } from './passage.js'
import { prepareSurfaces } from '../shared/surface.js'
import { prepareModel } from '../shared/morphora.js'
import { preferences, configureSettings } from './settings.js'
import { leaveRealm } from '../shared/realm-life.js'
import { realms, passageURL } from '../shared/realm-path.js'
import { preloadOpening, showOpening } from './opening.js'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-700.css'
import '../story/story.css'
import './hud.css'
import '../story/dialogue.css'
import './preferences.css'
import '../world/naruto/maps/atlas.css'
import '../world/naruto/maps/atlas-ink.css'
import { setupCompanion } from './companion.ts'
import { openCreator } from './creator.js'
import { setAlly } from '../shared/allies.js'
import { meadow } from './meadow.ts'
import '@fontsource/permanent-marker/latin-400.css'
import './title.css'
import './readability.css'
import './explorer.css'
import './touch.css'
import { watchTouch } from './touch.js'
import { portrait, slots } from './portraits.js'

installSound()
watchTouch()
configurePassage(preferences, preflight, transfer)
setupCompanion()
const find = (id) => document.getElementById(id)
let stage = find('launch')
let hud = find('hud')
const layout = ['launch', 'hud', 'wardrobe', 'atlas'].map((id) => find(id).cloneNode(true))
const params = new URLSearchParams(location.search)
const resume = slots.find((slot) => slot.id === params.get('resume'))
const skip =
  !!resume ||
  ['view', 'site', 'hero', 'clean', 'play', 'walk', 'portrait', 'dusk', 'form'].some((key) =>
    params.has(key),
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
  document.title = 'Anime World · Hidden Leaf Village'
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

function choose(world, preview) {
  const group = find('slots')
  group.innerHTML = slots
    .map(
      (slot) => `<button role="radio" class="slot ${slot.id}" aria-checked="false">
    ${portrait(slot)}<span>${slot.name}</span><i aria-hidden="true"></i></button>`,
    )
    .join('')
  const buttons = [...group.children]
  const customize = document.createElement('button')
  customize.id = 'customize'
  customize.setAttribute('aria-haspopup', 'dialog')
  customize.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3"/></svg>Customize'
  customize.onclick = () => openCreator(slots[selected].id, customize, (id) =>
      select(
        slots.findIndex((s) => s.id === id),
        false,
      ),
    )
  // Keep the radiogroup pure: the row holds it and the outfit button.
  const row = document.createElement('div')
  row.className = 'traveler-row'
  group.replaceWith(row)
  row.append(group, customize)
  let selected = 0
  function select(i, focus = true) {
    selected = i
    const id = slots[i].id
    preview(id)
    find('gate-start').href = passageURL('leaf', id)
    for (const a of stage.querySelectorAll('#roam-start,#preview-note a')) {
      const url = new URL(a.href)
      url.searchParams.set('traveler', id)
      a.href = url.href
    }
    let saved = false
    try {
      saved = !!JSON.parse(localStorage.getItem('aw:arrival:' + id))?.step
    } catch {
      /* Unavailable or damaged saves are handled by the journal. */
    }
    find('enter').textContent = saved && !params.has('rehearse') ? 'Continue Story' : 'Play Story'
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
  const main = find('title-actions')
  const realmsMenu = find('preview-note')
  const list = find('realm-list')
  function browse(show) {
    main.hidden = show
    realmsMenu.hidden = !show
    list.setAttribute('aria-expanded', String(show))
    ;(show ? realmsMenu.firstElementChild : list).focus()
  }
  list.onclick = () => browse(true)
  find('realms-back').onclick = () => browse(false)
  find('title-settings').onclick = () => find('preferences-toggle').click()
  stage.onkeydown = (e) => {
    if (document.querySelector('dialog[open]')) return
    const active = [...(main.hidden ? realmsMenu : main).children]
    if (e.key === 'Escape' && main.hidden) browse(false)
    else if (e.key === 'Enter' && !active.includes(e.target)) {
      e.preventDefault()
      if (main.hidden) browse(false)
      else enter()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      select((selected + 1) % slots.length)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const i = active.indexOf(e.target)
      active[
        (Math.max(0, i) + (e.key === 'ArrowUp' ? -1 : 1) + active.length) % active.length
      ].focus()
    }
  }
  find('enter').focus({ preventScroll: true })
}

async function start() {
  if (resume) document.body.dataset.traveler = resume.id
  const chosen = document.body.dataset.traveler ?? params.get('traveler')
  let saved
  try {
    saved = sessionStorage.getItem('anime-world:traveler')
  } catch {
    /* private tab */
  }
  const slot = chosen === 'female' || (!chosen && saved === 'female') ? 'female' : 'male'
  const destination = params.get('realm')
  const direct = [
    'sand',
    'demon-slayer',
    'infinity-castle',
    'black-clover',
    'bleach',
    'water-seven',
  ].includes(destination)
  const title = !direct && !skip
  // The story begins as the chosen traveler.
  if (title) setAlly(null)
  // Start the world module, wardrobe and texture worker together. The title
  // paints as soon as its own GPU is ready, even on a slow world download.
  const progress = (width, label) => {
    if (signal.aborted) return
    find('status').textContent = label
    find('progress').style.width = width + '%'
  }
  if (direct) {
    const gate =
      destination === 'sand'
        ? 'sand'
        : destination === 'demon-slayer'
          ? 'swordsmith'
          : destination === 'infinity-castle'
            ? 'castle'
          : destination === 'black-clover'
            ? 'clover'
          : destination === 'bleach'
            ? 'bleach'
          : params.get('gate') === 'ocean'
            ? 'ocean'
            : 'water'
    progress(
      19,
      gate === 'sand'
        ? 'Crossing the Land of Wind'
        : gate === 'swordsmith'
          ? 'Entering Swordsmith Village'
          : gate === 'castle'
            ? 'The biwa is playing'
          : gate === 'clover'
            ? 'Flying to the Clover Kingdom'
          : gate === 'bleach'
            ? 'Walking up to the Seireitei gate'
          : gate === 'ocean'
            ? 'Reaching the open sea'
            : 'Approaching Water Seven',
    )
    const game = await preflight(gate, slot)
    progress(73, 'Preparing the realm')
    if (gate === 'sand') {
      document.title = 'Anime World · Hidden Sand'
      return game.start()
    }
    if (['swordsmith', 'castle', 'clover', 'bleach'].includes(gate)) return game.explore()
    return game.sail()
  }
  let seen = false
  try {
    seen = sessionStorage.getItem('aw:opening') === '1'
  } catch {
    /* Storage is optional */
  }
  if (title && !seen && !params.has('rehearse')) preloadOpening()
  progress(12, title ? 'Opening the realms' : 'Preparing the village')
  const preview = title
    ? Promise.all([
        meadow(find('sky'), signal, () => preferences.steady).then((show) => {
          if (signal.aborted) return
          stage.classList.add('painted')
          progress(42, 'Gathering the travelers')
          return show
        }),
        import('../shared/traveler.js'),
        prepareModel(slot === 'male' ? 'female' : 'male'),
        document.fonts.ready,
      ]).then(
        ([show, { travelerAvatar }]) =>
          (id) =>
            show(id, travelerAvatar),
      )
    : null
  const [leaf, showTraveler] = await Promise.all([
    import('../world/naruto/main.js'),
    preview,
    prepareSurfaces(),
    prepareModel(slot),
  ])
  if (title) {
    for (let i = 0; i < 32; i++) {
      const p = document.createElement('i')
      p.style.cssText = `left:${(i * 73) % 115}%;animation-duration:${9 + (i % 9)}s;animation-delay:-${i * 3.7}s;scale:${0.35 + (i % 6) / 5}`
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
  }
  progress(72, 'Preparing the Hidden Leaf')
  if (title) await paint()
  const world = await leaf.village()
  if (skip) return open(world, resume)
  find('progress').style.width = '100%'
  find('status').textContent = 'Village ready'
  await paint()
  if (!seen && !params.has('rehearse')) {
    await showOpening()
    try {
      sessionStorage.setItem('aw:opening', '1')
    } catch {
      /* Replay stays available */
    }
  }
  choose(world, showTraveler)
}

async function preflight(id, slot) {
  const module =
    id === 'leaf'
      ? import('../world/naruto/main.js')
      : id === 'sand'
        ? import('../world/naruto/maps/sand/game.js')
        : id === 'swordsmith'
          ? import('../world/demon-slayer/game.js')
          : id === 'castle'
            ? import('../world/demon-slayer/infinity-castle.js')
          : id === 'clover'
            ? import('../world/black-clover/game.js')
          : id === 'bleach'
            ? import('../world/bleach/game.js')
          : import('../world/one-piece/game.js')
  const [game] = await Promise.all([
    module,
    prepareModel(slot),
    id === 'ocean' ? prepareModel('sailor') : null,
    id === 'leaf' ? prepareSurfaces() : null,
  ])
  return game
}

async function reveal(veil) {
  await paint()
  document.documentElement.classList.remove('crossing')
  veil.classList.add('reveal')
  if (!veil.classList.contains('steady')) await wait(560)
  veil.remove()
}
function failed(error) {
  events.abort()
  document.documentElement.classList.remove('crossing')
  find('crossing-veil')?.remove()
  console.error(error)
  if (!find('status')) {
    const retry = document.createElement('button')
    retry.textContent = 'Couldn’t load the realm · Try again'
    retry.id = 'realm-retry'
    retry.onclick = () => location.reload()
    document.body.append(retry)
    return
  }
  find('status').textContent =
    'Couldn’t open the realm. Check your connection and support for WebGPU or WebGL 2.'
  find('retry').hidden = false
  find('retry').onclick = () => location.reload()
}

let transferring = false
async function transfer(href, back = false) {
  const url = new URL(href, location.href)
  // Preserve explicit backend and profiling overrides during in-place crossings.
  for (const key of ['backend', 'measure', 'tone'])
    if (params.has(key) && !url.searchParams.has(key)) url.searchParams.set(key, params.get(key))
  const id = url.searchParams.get('gate')
  if (transferring || !Object.hasOwn(realms, id)) {
    location.reload()
    return
  }
  transferring = true
  const slot = url.searchParams.get('traveler') === 'female' ? 'female' : 'male'
  const veil = find('crossing-veil') ?? seal(id, true)
  try {
    const game = await preflight(id, slot)
    if (!back) history.pushState(null, '', url)
    leaveRealm()
    for (const element of [...document.body.children]) {
      if (
        !element.matches(
          'script,#preferences,#preferences-toggle,#realm-fps,#crossing-veil,#companion,#companion-toggle,#photo-studio',
        )
      )
        element.remove()
    }
    document.body.prepend(...layout.map((node) => node.cloneNode(true)))
    stage = find('launch')
    hud = find('hud')
    document.documentElement.classList.add('crossing')
    document.body.dataset.traveler = slot
    delete document.body.dataset.travelerModel
    delete document.body.dataset.castawayModel
    document.title = 'Anime World · ' + realms[id][0]
    configureSettings()
    if (id === 'leaf') await open(await game.village())
    else if (id === 'sand') await game.start()
    else if (['swordsmith', 'castle', 'clover', 'bleach'].includes(id))
      await game.explore()
    else await game.sail()
    await reveal(veil)
  } catch (error) {
    // Recover once through the ordinary cold-start error path.
    console.warn('Restarting the destination after a passage error', error)
    location.replace(url.href)
  } finally {
    transferring = false
  }
}
addEventListener('popstate', () => transfer(location.href, true))

const arrival = params.get('gate')
const crossing = Object.hasOwn(realms, arrival)
let veil
if (crossing) {
  veil = seal(arrival, true)
  document.body.dataset.traveler = params.get('traveler') === 'female' ? 'female' : 'male'
} else document.documentElement.classList.remove('crossing')

start()
  .then(() => veil && reveal(veil))
  .catch(failed)
