import './fresh-build.js'
import './party.css'
import { provinceLoader, mountExpedition } from './expeditions.js'
import './skills.css'
import { installSound, playRealmMusic } from '../shared/sound.ts'
import { crest } from './seals.ts'
import { seal, configurePassage, warmup, cancelWarmup } from './passage.js'
import { prepareSurfaces } from '../shared/surface.js'
import { prepareModel } from '../shared/morphora.js'
import { preferences, configureSettings } from './settings.js'
import { leaveRealm } from '../shared/realm-life.js'
import { realms, passageURL, realmFromQuery } from '../shared/realm-path.js'
import { preloadOpening, showOpening } from './opening.js'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-700.css'
import { resumeRoute } from '../story/canon/save.js'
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
  document.title = 'Uncanon · Hidden Leaf Village'
  playRealmMusic('leaf')
  world.play(slot?.id)
  mountExpedition('leaf',transfer)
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

function choose(leaf, preview) {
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
    const story = !params.has('rehearse') && resumeRoute(slots[selected].id, params)
    if (story) return location.assign(story)
    stage.inert = true
    // Stop repeated Enter or movement keys reaching the mission during the fade.
    addEventListener('keydown', (e) => e.stopImmediatePropagation(), { capture: true, signal })
    find('choose').hidden = true
    find('loading').hidden = false
    find('status').textContent = 'Preparing the Hidden Leaf'
    find('progress').style.width = '85%'
    await paint()
    try {
      const world = await leaf.village()
      await open(world,slots[selected])
    } catch (error) {
      stage.inert=false
      failed(error)
    }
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
  let returnColumn = 0
  function browse(show) {
    stage.classList.toggle('browsing', show)
    main.hidden = show
    realmsMenu.hidden = !show
    list.setAttribute('aria-expanded', String(show))
    find('choose').scrollTop = 0
    ;(show ? realmsMenu.firstElementChild : list).focus({ preventScroll: true })
  }
  // Keep the actual links for new tabs and keyboard navigation. For normal
  // activation, transition through the same lifecycle as an in-world gate.
  for (const a of stage.querySelectorAll('#roam-start,#gate-start,#preview-note a')) {
    const id = realmFromQuery(new URL(a.href).searchParams)
    if (!id) continue
    if (realmsMenu.contains(a)) {
      a.style.setProperty('--jewel', realms[id][2])
      a.insertAdjacentHTML('afterbegin', crest(id))
    }
    const preload = () => warmup(id, slots[selected].id)
    a.onpointerenter = a.onfocus = preload
    a.onpointerleave = a.onblur = cancelWarmup
    a.onclick = (e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return
      e.preventDefault()
      if (entering) return
      entering=true
      stage.inert=true
      cancelWarmup()
      transfer(a.href, false, id)
    }
  }
  list.onclick = () => browse(true)
  find('realms-back').onclick = () => browse(false)
  find('title-settings').onclick = () => find('preferences-toggle').click()
  stage.onkeydown = (e) => {
    if (document.querySelector('dialog[open]')) return
    const active = [...(main.hidden ? realmsMenu : main).children]
    if (main.hidden && realmsMenu.contains(e.target) && e.key.startsWith('Arrow')) {
      e.preventDefault()
      const columns = getComputedStyle(realmsMenu).gridTemplateColumns.split(' ').length
      const here = active.indexOf(e.target)
      const back = active.length - 1
      let next
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        // Back spans the bottom row. Return to the same column on the
        // way up, even when the screen has switched to two columns.
        const down = e.key === 'ArrowDown'
        if (here === back) {
          const col = Math.min(returnColumn, columns - 1)
          next = down ? col : back - 1 - ((back - 1 - col) % columns)
        } else {
          returnColumn = here % columns
          next = here + (down ? columns : -columns)
          if (next < 0 || next >= back) next = back
        }
      } else next = (here + active.length + (e.key === 'ArrowRight' ? 1 : -1)) % active.length
      active[next].focus({ preventScroll: true })
      return
    }
    if (e.key === 'Escape' && main.hidden) browse(false)
    else if (e.key === 'Enter' && !active.includes(e.target) && (!row.contains(e.target) || buttons.includes(e.target))) {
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
  const gate = realmFromQuery(params)
  const outer = provinceLoader(gate,params)
  const direct = gate && (gate !== 'leaf'||outer)
  const title = !direct && !skip
  // The story begins as the chosen traveler.
  if (title) setAlly(null)
  // Start the scene, wardrobe and texture worker together. On first visit
  // keep the quiet loading mark until the film begins, even on a slow link.
  const progress = (width, label) => {
    if (signal.aborted) return
    find('status').textContent = label
    find('progress').style.width = width + '%'
  }
  if (direct) {
    progress(
      19,
      outer ? 'Following the atlas route' : gate === 'sand'
        ? 'Crossing the Land of Wind'
        : gate === 'swordsmith'
          ? 'Entering Swordsmith Village'
          : gate === 'castle'
            ? 'The biwa is playing'
          : gate === 'clover'
            ? 'Flying to the Clover Kingdom'
          : gate === 'solo'
            ? 'Following the light through Seoul'
          : gate === 'chainsaw'
            ? 'Following the evening train'
          : gate === 'titan'
            ? 'Raising the gates of Shiganshina'
          : gate === 'ghoul'
            ? 'Following the lights to the 20th Ward'
          : gate === 'alchemy'
            ? 'Arriving at Central City'
          : gate === 'tempest'
            ? 'Following the forest road'
          : gate === 'frieren'
            ? 'Opening the northern road'
          : gate === 'academy'
            ? 'Arriving at the academy'
          : gate === 'dragon'
            ? 'Entering Palm Valley'
          : gate === 'jjk'
            ? 'Following the cedar trail'
          : gate === 'bleach'
            ? 'Walking up to the Seireitei gate'
          : gate === 'ocean'
            ? 'Reaching the open sea'
            : 'Approaching Water Seven',
    )
    const game = await preflight(gate, slot,params)
    progress(73, 'Preparing the realm')
    return startPreview(game,gate)
  }
  let seen = false
  try {
    seen = sessionStorage.getItem('aw:opening') === '1'
  } catch {
    /* Storage is optional */
  }
  const intro = title && !seen && !params.has('rehearse')
  if (intro) preloadOpening()
  progress(12, title ? 'Opening the realms' : 'Preparing the village')
  const preview = title
    ? Promise.all([
        meadow(find('sky'), signal, () => preferences.steady).then((show) => {
          if (signal.aborted) return
          if (!intro) stage.classList.add('painted')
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
      p.style.cssText = `left:${(i * 73) % 115 - 14}%;animation-duration:${9 + (i % 9)}s;animation-delay:-${i * 3.7}s;scale:${0.35 + (i % 6) / 5}`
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
  // Loading a title must not construct an entire second GPU scene under
  // the menu. Its assets are warm for story play and its module has loaded,
  // so a missing chunk still goes through the normal retry screen.
  if (skip) {
    progress(72, 'Preparing the Hidden Leaf')
    return open(await leaf.village(),resume)
  }
  find('progress').style.width = '100%'
  find('status').textContent = 'Ready to explore'
  await paint()
  if (intro) {
    await showOpening()
    stage.classList.add('painted')
    try {
      sessionStorage.setItem('aw:opening', '1')
    } catch {
      /* Replay stays available */
    }
  }
  choose(leaf, showTraveler)
}

const sea = () => import('../world/one-piece/game.js')
const modules = {
  leaf: () => import('../world/naruto/main.js'),
  sand: () => import('../world/naruto/maps/sand/game.js'),
  water: sea, ocean: sea, enies: sea,
  swordsmith: () => import('../world/demon-slayer/game.js'),
  castle: () => import('../world/demon-slayer/infinity-castle.js'),
  clover: () => import('../world/black-clover/game.js'),
  bleach: () => import('../world/bleach/game.js'),
  jjk: () => import('../world/jujutsu-kaisen/game.js'),
  solo: () => import('../world/solo-leveling/game.js'),
  chainsaw: () => import('../world/chainsaw-man/game.js'),
  dragon: () => import('../world/dragon-ball/game.js'),
  titan: () => import('../world/attack-on-titan/game.js'),
  ghoul: () => import('../world/tokyo-ghoul/game.js'),
  alchemy: () => import('../world/fullmetal-alchemist/game.js'),
  tempest: () => import('../world/tensura/game.js'),
  frieren: () => import('../world/frieren/game.js'),
  academy: () => import('../world/my-hero-academia/game.js'),
}

async function startPreview(game, id){
  playRealmMusic(id)
  if (id === 'sand'){
    document.title = 'Uncanon · Hidden Sand'
    return game.start()
  }
  if (modules[id] === sea&&!game.province) await game.sail()
  else await game.explore()
  mountExpedition(id,transfer)
}

async function preflight(id,slot,query){
  const province=provinceLoader(id,query)
  const module=(province??modules[id])()
  const [game] = await Promise.all([
    module.then(async (game) => { await game.prepare?.(); return game }),
    prepareModel(slot),
    id === 'ocean' ? prepareModel('sailor') : null,
    id === 'leaf'&&!province ? prepareSurfaces() : null,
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
async function transfer(href, back = false, titleChoice) {
  const url = new URL(href, location.href)
  // Preserve explicit backend and profiling overrides during in-place crossings.
  for (const key of ['backend', 'measure', 'tone'])
    if (params.has(key) && !url.searchParams.has(key)) url.searchParams.set(key, params.get(key))
  const id = titleChoice ?? url.searchParams.get('gate') ?? realmFromQuery(url.searchParams)
  if (transferring || !Object.hasOwn(realms, id)) {
    location.reload()
    return
  }
  transferring = true
  const slot = url.searchParams.get('traveler') === 'female' ? 'female' : 'male'
  const veil = find('crossing-veil') ?? seal(id, true, url.searchParams)
  try {
    if (titleChoice) {
      await paint()
      events.abort()
    }
    const game = await preflight(id, slot,url.searchParams)
    if (!back) history.pushState(null, '', url)
    leaveRealm()
    for (const element of [...document.body.children]) {
      if (
        !element.matches(
          'script,#rotate,#preferences,#preferences-toggle,#realm-fps,#crossing-veil,#companion,#companion-toggle,#photo-studio',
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
    document.title = 'Uncanon · ' + realms[id][0]
    configureSettings()
    if (id === 'leaf'&&!game.province) await open(await game.village())
    else await startPreview(game,id)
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
  veil = seal(arrival, true, params)
  document.body.dataset.traveler = params.get('traveler') === 'female' ? 'female' : 'male'
} else document.documentElement.classList.remove('crossing')

start()
  .then(() => veil && reveal(veil))
  .catch(failed)
