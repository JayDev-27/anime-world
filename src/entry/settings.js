import { atDestination, destination, destinationName, directed } from './realm-looks.js'
import { playRealmMusic, setVolume } from '../shared/sound.ts'
import { onRealmExit } from '../shared/realm-life.js'
import {
  change,
  choicesOf,
  defaults,
  explorationFov,
  graphicsKeys,
  persist,
  presets,
  restore,
  schema,
} from './options.js'

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const storage = (() => {
  try {
    return localStorage
  } catch {
    return null
  }
})()

// Shared, mutated in place: controls, story and renderer read it live.
let selected = restore(storage, reduced)
let place = destination(new URLSearchParams(location.search))
export const preferences = { ...atDestination(selected, place) }
const listeners = new Set()
export function onPreferences(fn) {
  listeners.add(fn)
  onRealmExit(() => listeners.delete(fn))
  fn(preferences)
  return () => listeners.delete(fn)
}

let realm
let local
const tabs = [
  ['graphics', 'Graphics'],
  ['display', 'Display'],
  ['interface', 'Interface'],
  ['controls', 'Controls'],
  ['audio', 'Audio'],
]
const words = (v) => (typeof v === 'string' ? v.replace(/^./, (c) => c.toUpperCase()) : v)
const percent = (v) => v + '%'
const rows = [
  [
    'graphics',
    'quality',
    'Quality preset',
    'Auto tunes maximum detail, light and color for each destination. Edit an effect to use Custom.',
  ],
  [
    'graphics',
    'renderScale',
    'Render resolution',
    'Internal resolution relative to your display. Lower values trade sharpness for frame rate.',
    percent,
  ],
  [
    'graphics',
    'antialias',
    'Anti-aliasing',
    'Spatial anti-aliasing keeps moving edges clean without frame history.',
    (v) => ({ 0: 'Off', 2: 'FXAA', 4: '4× MSAA', 8: '4× MSAA + FXAA' })[v],
  ],
  ['graphics', 'jjkReflections', 'Coast and river reflections', 'Reflect the shoreline and bridge on Medium and higher.'],
  ['graphics', 'bleachReflections', 'Garden reflections', 'Mirror the Kuchiki estate in the pond on Medium and higher.'],
  ['graphics', 'castleReflections', 'Lotus pond reflections', 'Mirror the lanterns and halls on Medium and higher.'],
  ['graphics', 'shadows', 'Shadow quality', 'Sun shadow resolution and softness.'],
  [
    'graphics',
    'occlusion',
    'Ambient occlusion',
    'Contact shadows in creases, under eaves and around feet.',
  ],
  ['graphics', 'bloom', 'Bloom', 'Glow around lanterns, windows and bright sky.', percent],
  [
    'graphics',
    'haze',
    'Atmospheric haze',
    'Aerial perspective that softens distant hills and rooftops.',
  ],
  [
    'graphics',
    'viewDistance',
    'Detail distance',
    'How far trees, grass and props keep their close detail.',
    percent,
  ],
  [
    'graphics',
    'characterDetail',
    'Character detail',
    'How far villagers keep full faces, hair and clothing. Detail now fades in gradually.',
  ],
  [
    'graphics',
    'foliage',
    'Foliage quality',
    'Leaf density and the distance at which tree crowns simplify.',
  ],
  [
    'graphics',
    'sharpen',
    'Sharpening',
    'Restores fine texture lost to upscaling and anti-aliasing.',
    percent,
  ],
  [
    'graphics',
    'depthOfField',
    'Depth of field',
    'Soften distant detail with a cinematic lens. Near gameplay stays clear.',
  ],
  [
    'graphics',
    'motionBlur',
    'Motion blur',
    'A short shutter at the edge of a turning view. Reduced motion overrides this effect.',
  ],
  [
    'display',
    'focus',
    'Focus distance',
    'Distance to the sharpest part of the shot when depth of field is on.',
    (v) => v + ' m',
  ],
  ['display', 'exposure', 'Brightness', 'Overall exposure before tone mapping.', percent],
  ['display', 'grading', 'Color grading', 'Film look applied to the final image.'],
  [
    'display',
    'fov',
    'Field of view',
    'Vertical field of view of the exploration camera.',
    (v) => explorationFov(v, realm, innerWidth / innerHeight) + '°',
  ],
  ['display', 'timeOfDay', 'World time', 'Cycle starts by day. Press ~ and choose World Clock to wait, or set a fixed light for new visits.'],
  ['display', 'vignette', 'Vignette', 'Gently darkens the screen corners.'],
  ['display', 'grain', 'Film grain', 'Fine grain that hides color banding in the sky.'],
  ['display', 'showFps', 'Performance overlay', 'Frame rate and frame time in the top corner.'],
  ['interface', 'hudScale', 'HUD scale', 'Size of the map, party and prompts.', percent],
  ['interface', 'compass', 'Compass', 'Heading strip at the top of the screen.'],
  [
    'interface',
    'northUp',
    'Lock north up',
    'Keep the map aligned with north while the player marker turns.',
  ],
  ['interface', 'subtitles', 'Dialogue size', 'Scale dialogue, choices and captions.', percent],
  [
    'interface',
    'contrast',
    'High contrast',
    'Use solid surfaces and bright focus outlines for important controls.',
  ],
  [
    'interface',
    'captions',
    'Opening captions',
    'Describe music, voices and sound effects in the opening film.',
  ],
  [
    'interface',
    'flashes',
    'Light flashes',
    'Allow brief bright highlights during combat and transitions.',
  ],
  ['interface', 'compact', 'Compact HUD', 'Hide the location card and party while exploring.'],
  ['controls', 'sensitivity', 'Camera sensitivity', 'Speed of mouse and touch look.', percent],
  [
    'controls',
    'mouseLook',
    'Mouse moves the camera',
    'Hides the mouse while you play. Tab brings it back. Turn this off to drag instead.',
  ],
  ['controls', 'invert', 'Invert vertical look', 'Move the mouse up to look down.'],
  ['controls', 'steady', 'Reduce camera motion', 'Calmer story cameras and fewer shakes.'],
  ['audio', 'volume', 'Master volume', 'Set all gameplay audio. Set to zero for silence.', percent],
  ['audio', 'musicVolume', 'Realm music', 'Background score for your current destination.', percent],
  ['audio', 'muteMusic', 'Mute music', 'Silence the score without changing your music volume.'],
  ['audio', 'effectsVolume', 'Sound effects', 'Combat, travel, weather and menu sounds.', percent],
  ['audio', 'footstepVolume', 'Footsteps', 'Footfalls, landings and clothing rustle within effects.', percent],
  ['audio', 'muteEffects', 'Mute effects', 'Silence effects while keeping the music.'],
]

// Only offer controls wired to the current renderer.
const shared = new Set([
  'timeOfDay',
  'quality',
  'shadows',
  'fov',
  'antialias',
  'occlusion',
  'bloom',
  'haze',
  'sharpen',
  'vignette',
  'grain',
  'motionBlur',
  'depthOfField',
  'focus',
  'contrast',
  'subtitles',
  'flashes',
  'captions',
  'renderScale',
  'exposure',
  'grading',
  'showFps',
  'hudScale',
  'sensitivity',
  'mouseLook',
  'invert',
  'steady',
  'volume',
  'musicVolume',
  'muteMusic',
  'effectsVolume',
  'footstepVolume',
  'muteEffects',
])
let available
const categoryIcons = {
  graphics: 'M3 5h18v14H3z M3 16l5-6 4 5 3-3 6 6 M16 8h1v1h-1z',
  display: 'M3 4h18v12H3z M12 16v4 M8 20h8',
  interface: 'M3 4h18v16H3z M3 9h18 M9 9v11',
  controls: 'M8 6h8q4 0 5 8t-6 2H9q-7 6-6-2t5-8 M6 11h4 M8 9v4 M15 12h.4 M18 10h.4',
  audio: 'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',
}
const dialog = document.getElementById('preferences')
const toggle = document.getElementById('preferences-toggle')
const form = dialog.querySelector('form')
const nav = form.querySelector('.tabs')
const panel = form.querySelector('.rows')
const about = form.querySelector('.about')
let tab = 'graphics'

nav.innerHTML = tabs
  .map(
    ([id, name]) =>
      `<button type="button" role="tab" id="tab-${id}" aria-controls="settings-panel" data-tab="${id}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${categoryIcons[id]}"/></svg>${name}</button>`,
  )
  .join('')
export function configureSettings() {
  const query = new URLSearchParams(location.search)
  place = destination(query)
  realm = query.get('realm')
  if (realm === 'ghoul') realm = 'tokyo-ghoul'
  local = place.outer || [
    'demon-slayer',
    'infinity-castle',
    'black-clover',
    'bleach',
    'jujutsu-kaisen',
    'solo-leveling',
    'chainsaw-man',
    'dragon-ball',
    'attack-on-titan',
    'tokyo-ghoul',
    'fullmetal-alchemist',
    'tensura',
    'frieren',
    'my-hero-academia',
    'water-seven',
    'sand',
  ].includes(realm)
  document.body.classList.toggle('realm-hud', local)
  toggle.hidden = false
  available = rows.filter(([, id]) => {
    if (id === 'jjkReflections') return !place.outer && realm === 'jujutsu-kaisen'
    if (id === 'bleachReflections') return !place.outer && realm === 'bleach'
    if (id === 'castleReflections') return realm === 'infinity-castle'
    return !local || shared.has(id)
  })
  panel.innerHTML = available
    .map(([group, id, label, , format = words]) => {
      const rule = schema[id]
      let control
      let title = `<label for="pref-${id}">${label}</label>`
      if (rule === 'flag')
        control = `<input id="pref-${id}" name="${id}" type="checkbox" role="switch">`
      else if (choicesOf(id)) {
        if (id === 'quality') title = `<div class="quality-choice">${title}<small class="auto-look" aria-live="polite"></small></div>`
        const options = choicesOf(id)
          .map(
            (value) =>
              `<option value="${value}"${value === 'custom' ? ' disabled' : ''}>${format(value)}</option>`,
          )
          .join('')
        control = `<span class="stepper"><button type="button" data-step="-1" aria-label="Previous ${label} option">‹</button><select id="pref-${id}" name="${id}">${options}</select><button type="button" data-step="1" aria-label="Next ${label} option">›</button></span>`
      } else
        control = `<input id="pref-${id}" name="${id}" type="range" min="${rule[0]}" max="${rule[1]}" step="${rule[2]}"><output name="${id}-value"></output>`
      return `<div class="row${id === 'quality' ? ' lead' : ''}" data-group="${group}" data-id="${id}">${title}${control}</div>`
    })
    .join('')
  show('graphics')
  apply()
}

function show(id) {
  tab = id
  panel.setAttribute('aria-labelledby', 'tab-' + id)
  panel.scrollTop = 0
  form.querySelector('.category h3').textContent = tabs.find(([key]) => key === id)[1]
  const canvas = document.querySelector('body > canvas')
  form.querySelector('.category span').textContent =
    id === 'graphics' && canvas ? canvas.width + ' × ' + canvas.height : ''
  for (const b of nav.children) {
    const selected = b.dataset.tab === id
    b.setAttribute('aria-selected', selected)
    b.tabIndex = selected ? 0 : -1
    if (selected && dialog.open && nav.contains(document.activeElement)) b.focus()
  }
  for (const row of panel.children) row.hidden = row.dataset.group !== id
  describe(panel.querySelector(`[data-group="${id}"]`))
}
// Enies Lobby and the rescue at sea share a renderer with Water Seven.
 // They can change without a history event or a new realm mount.
export function seaDestination(id) {
  if (place.id === id || place.outer || realm !== 'water-seven') return
  place = { id, outer: false }
  playRealmMusic(id)
  if (selected.quality === 'auto') apply()
}

function describe(row) {
  const entry = rows.find((r) => r[1] === row?.dataset.id)
  if (entry) about.textContent = entry[3]
}

function apply() {
  Object.assign(preferences, atDestination(selected, place))
  const note = panel.querySelector('.auto-look')
  note.hidden = preferences.quality !== 'auto'
  note.textContent = note.hidden ? '' : destinationName(place) + ' · ' + words(preferences.grading)
  form.querySelector('.realm').textContent = destinationName(place)
  for (const [, id, , , format = words] of rows) {
    const value = preferences[id]
    const input = form.querySelector(`[name="${id}"]`)
    const out = form.querySelector(`[name="${id}-value"]`)
    if (input?.type === 'checkbox') input.checked = value
    else if (input?.tagName === 'SELECT') input.value = String(value)
    else if (input) {
      input.value = value
      input.style.setProperty('--fill', (100 * (value - input.min)) / (input.max - input.min) + '%')
    }
    if (out) {
      out.textContent = format(value)
      if (input?.type === 'range') input.setAttribute('aria-valuetext', out.textContent)
    }
  }
  const root = document.documentElement.style
  root.setProperty('--hud-scale', preferences.hudScale / 100)
  root.setProperty('--dialogue-scale', preferences.subtitles / 100)
  document.body.classList.toggle('high-contrast', preferences.contrast)
  document.body.classList.toggle('steady', preferences.steady)
  document.body.classList.toggle('quiet-lights', !preferences.flashes)
  document.body.classList.toggle('compact', preferences.compact)
  document.body.classList.toggle('no-compass', !preferences.compass)
  document.body.classList.toggle('show-fps', preferences.showFps)
  if (local) {
    root.removeProperty('--realm-filter')
    document.body.classList.add('realm-hud')
  }
  setVolume(preferences.volume, preferences)
  updatePerformance()
  for (const fn of listeners) fn(preferences)
  window.dispatchEvent(new Event('realm-display-change'))
  if (dialog.open && tab === 'graphics') {
    const canvas = document.querySelector('body > canvas')
    if (canvas)
      form.querySelector('.category span').textContent = canvas.width + ' × ' + canvas.height
  }
}

export function setOpeningCaptions(enabled) {
  set('captions', enabled)
}

function set(id, raw) {
  // Editing a directed control starts from the visible map look. Switching
  // directly to another preset restores the player's separate display choices.
  const tune = selected.quality === 'auto' && (graphicsKeys.includes(id) || directed.has(id))
  selected = change(tune ? preferences : selected, id, raw)
  persist(storage, selected)
  apply()
}

const horizontal = matchMedia('(max-width:860px),(max-height:560px)')
const orientation = () =>
  nav.setAttribute('aria-orientation', horizontal.matches ? 'horizontal' : 'vertical')
horizontal.addEventListener('change', orientation)
orientation()
nav.onclick = (e) => {
  const button = e.target.closest('button')
  if (button) show(button.dataset.tab)
}
nav.onkeydown = (e) => {
  if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault()
    show(tabs[e.key === 'Home' ? 0 : tabs.length - 1][0])
    return
  }
  const delta = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[e.key]
  if (!delta) return
  e.preventDefault()
  const i = tabs.findIndex(([id]) => id === tab)
  show(tabs[(i + delta + tabs.length) % tabs.length][0])
}
form.oninput = (e) => {
  const el = e.target
  if (!el.name) return
  const value =
    el.type === 'checkbox'
      ? el.checked
      : el.tagName === 'SELECT' && el.name !== 'antialias'
        ? el.value
        : Number(el.value)
  set(el.name, value)
}
panel.onclick = (e) => {
  const step = Number(e.target.dataset?.step)
  if (!step) return
  e.preventDefault()
  const id = e.target.closest('.row').dataset.id
  const options = choicesOf(id).filter((key) => key !== 'custom')
  const i = preferences[id] === 'custom' && step < 0 ? 0 : options.indexOf(preferences[id])
  set(id, options[(i + step + options.length) % options.length])
}
panel.onpointerover = (e) => describe(e.target.closest('.row'))
panel.onfocusin = (e) => describe(e.target.closest('.row'))
panel.onkeydown = (e) => {
  const row = e.target.closest('.row')
  if (
    e.target.tagName === 'SELECT' ||
    !row?.querySelector('.stepper') ||
    !['ArrowLeft', 'ArrowRight'].includes(e.key)
  )
    return
  e.preventDefault()
  row.querySelector(`[data-step="${e.key === 'ArrowLeft' ? -1 : 1}"]`).click()
}
form.querySelector('.reset').onclick = () => {
  if (tab === 'display' && selected.quality === 'auto')
    selected = { ...preferences, quality: 'custom' }
  for (const [group, id] of available) if (group === tab) selected[id] = defaults[id]
  if (tab === 'graphics') Object.assign(selected, presets[defaults.quality])
  if (tab === 'controls') selected.steady = reduced
  if (tab === 'interface') selected.flashes = !reduced
  persist(storage, selected)
  apply()
}
let performanceFrame, monitor
function updatePerformance() {
  if (!local || !preferences.showFps) {
    cancelAnimationFrame(performanceFrame)
    performanceFrame = 0
    monitor?.remove()
    return
  }
  if (performanceFrame) return
  monitor = document.createElement('output')
  monitor.id = 'realm-fps'
  monitor.setAttribute('aria-live', 'off')
  document.body.append(monitor)
  let previous = performance.now(),
    report = previous
  const times = []
  const frame = (t) => {
    if (t > previous) times.push(t - previous)
    previous = t
    if (t - report > 600 && times.length) {
      times.sort((a, b) => a - b)
      const mid = times[Math.floor(times.length / 2)],
        p95 = times[Math.ceil(0.95 * times.length) - 1]
      monitor.textContent =
        Math.round((1000 * times.length) / times.reduce((sum, n) => sum + n, 0)) +
        ' FPS  ·  ' +
        mid.toFixed(1) +
        ' ms  ·  p95 ' +
        p95.toFixed(1)
      report = t
      times.length = 0
    }
    performanceFrame = requestAnimationFrame(frame)
  }
  performanceFrame = requestAnimationFrame(frame)
}
configureSettings()

export function openSettings(category) {
  if (typeof category === 'string' && tabs.some(([key]) => key === category)) tab = category
  if (document.querySelector('#launch:not(.ready), dialog[open]')) return
  window.dispatchEvent(new Event('blur'))
  document.exitPointerLock?.()
  form.querySelector('.realm').textContent = destinationName(place)
  dialog.showModal()
  show(tab)
  form.querySelector('.done').textContent = document.getElementById('launch') ? 'Done' : 'Resume'
  nav.querySelector('[aria-selected="true"]').focus()
}
toggle.onclick = openSettings
addEventListener(
  'keydown',
  (e) => {
    if (dialog.open) {
      if (document.querySelector('#rotate[open]')) return
      if (nav.contains(e.target)) nav.onkeydown(e)
      if (panel.contains(e.target)) panel.onkeydown(e)
      if (e.code === 'KeyQ' || e.code === 'KeyE') {
        const i = tabs.findIndex(([id]) => id === tab)
        show(tabs[(i + (e.code === 'KeyE' ? 1 : -1) + tabs.length) % tabs.length][0])
      }
      e.stopImmediatePropagation()
      return
    }
    if (
      e.code === 'Escape' &&
      !e.repeat &&
      !document.querySelector(
        'dialog[open], #seaway.in-conversation, #valley #speech:not([hidden]), #valley aside:not([hidden])',
      ) &&
      !document.getElementById('launch')
    ) {
      e.preventDefault()
      e.stopImmediatePropagation()
      openSettings()
    }
  },
  true,
)
