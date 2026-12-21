import { onRealmExit } from '../shared/realm-life.js'
import { change, choicesOf, defaults, persist, presets, restore, schema } from './options.js'

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const storage = (() => {
  try {
    return localStorage
  } catch {
    return null
  }
})()

// Shared, mutated in place: controls, story and renderer read it live.
export const preferences = restore(storage, reduced)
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
    'Sets every graphics option at once. Changing any option below switches to Custom.',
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
    'Multisample edge smoothing.',
    (v) => (v ? 'MSAA ×' + v : 'Off'),
  ],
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
  ['display', 'exposure', 'Brightness', 'Overall exposure before tone mapping.', percent],
  ['display', 'grading', 'Color grading', 'Film look applied to the final image.'],
  [
    'display',
    'fov',
    'Field of view',
    'Vertical field of view of the exploration camera.',
    (v) => v + '°',
  ],
  ['display', 'vignette', 'Vignette', 'Gently darkens the screen corners.'],
  ['display', 'grain', 'Film grain', 'Fine grain that hides color banding in the sky.'],
  ['display', 'showFps', 'Performance overlay', 'Frame rate and frame time in the top corner.'],
  ['interface', 'hudScale', 'HUD scale', 'Size of the map, party and prompts.', percent],
  ['interface', 'compass', 'Compass', 'Heading strip at the top of the screen.'],
  ['interface', 'compact', 'Compact HUD', 'Hide the location card and party while exploring.'],
  ['controls', 'sensitivity', 'Camera sensitivity', 'Speed of mouse and touch look.', percent],
  ['controls', 'invert', 'Invert vertical look', 'Drag up to look down.'],
  ['controls', 'steady', 'Reduce camera motion', 'Calmer story cameras and fewer shakes.'],
  [
    'audio',
    'volume',
    'Sound effects',
    'Volume for portal chimes, story effects and train whistles.',
    percent,
  ],
]

// Only offer controls wired to the current renderer.
const shared = new Set([
  'renderScale',
  'exposure',
  'grading',
  'showFps',
  'hudScale',
  'sensitivity',
  'invert',
  'steady',
  'volume',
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
  realm = new URLSearchParams(location.search).get('realm')
  local = ['demon-slayer', 'water-seven', 'sand'].includes(realm)
  document.body.classList.toggle('realm-hud', local)
  toggle.hidden = false
  available = rows.filter(([, id]) => !local || shared.has(id))
  panel.innerHTML = available
    .map(([group, id, label]) => {
      const rule = schema[id]
      let control
      let title = `<label for="pref-${id}">${label}</label>`
      if (rule === 'flag')
        control = `<input id="pref-${id}" name="${id}" type="checkbox" role="switch">`
      else if (choicesOf(id)) {
        title = `<span>${label}</span>`
        control = `<span class="stepper"><button type="button" data-step="-1" aria-label="Previous ${label} option">‹</button><output name="${id}-value"></output><button type="button" data-step="1" aria-label="Next ${label} option">›</button></span>`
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
function describe(row) {
  const entry = rows.find((r) => r[1] === row?.dataset.id)
  if (entry) about.textContent = entry[3]
}

function apply() {
  for (const [, id, , , format = words] of rows) {
    const value = preferences[id]
    const input = form.querySelector(`[name="${id}"]`)
    const out = form.querySelector(`[name="${id}-value"]`)
    if (input?.type === 'checkbox') input.checked = value
    else if (input) {
      input.value = value
      input.style.setProperty('--fill', (100 * (value - input.min)) / (input.max - input.min) + '%')
    }
    if (out) out.textContent = format(value)
  }
  const root = document.documentElement.style
  root.setProperty('--hud-scale', preferences.hudScale / 100)
  document.body.classList.toggle('compact', preferences.compact)
  document.body.classList.toggle('no-compass', !preferences.compass)
  document.body.classList.toggle('show-fps', preferences.showFps)
  if (local) {
    const grade = {
      natural: 'saturate(.93)',
      cinematic: '',
      vivid: 'saturate(1.2) contrast(1.04)',
      'warm dusk': 'sepia(.23) saturate(1.12)',
    }[preferences.grading]
    root.setProperty(
      '--realm-filter',
      [preferences.exposure === 100 ? '' : 'brightness(' + preferences.exposure + '%)', grade]
        .filter(Boolean)
        .join(' ') || 'none',
    )
    document.body.classList.add('realm-hud')
  }
  updatePerformance()
  for (const fn of listeners) fn(preferences)
  if (dialog.open && tab === 'graphics') {
    const canvas = document.querySelector('body > canvas')
    if (canvas)
      form.querySelector('.category span').textContent = canvas.width + ' × ' + canvas.height
  }
}

function set(id, raw) {
  Object.assign(preferences, change(preferences, id, raw))
  persist(storage, preferences)
  apply()
}

nav.onclick = (e) => {
  const button = e.target.closest('button')
  if (button) show(button.dataset.tab)
}
nav.onkeydown = (e) => {
  const delta = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[e.key]
  if (!delta) return
  e.preventDefault()
  const i = tabs.findIndex(([id]) => id === tab)
  show(tabs[(i + delta + tabs.length) % tabs.length][0])
}
form.oninput = (e) => {
  const el = e.target
  if (!el.name) return
  set(el.name, el.type === 'checkbox' ? el.checked : Number(el.value))
}
panel.onclick = (e) => {
  const step = Number(e.target.dataset?.step)
  if (!step) return
  e.preventDefault()
  const id = e.target.closest('.row').dataset.id
  const options = id === 'quality' ? Object.keys(presets) : choicesOf(id)
  const i = options.indexOf(preferences[id])
  set(id, options[(i + step + options.length) % options.length])
}
panel.onpointerover = (e) => describe(e.target.closest('.row'))
panel.onfocusin = (e) => describe(e.target.closest('.row'))
panel.onkeydown = (e) => {
  const row = e.target.closest('.row')
  if (!row?.querySelector('.stepper') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  e.preventDefault()
  row.querySelector(`[data-step="${e.key === 'ArrowLeft' ? -1 : 1}"]`).click()
}
form.querySelector('.reset').onclick = () => {
  for (const [group, id] of available) if (group === tab) preferences[id] = defaults[id]
  if (!local && tab === 'graphics') Object.assign(preferences, presets[defaults.quality])
  if (tab === 'controls') preferences.steady = reduced
  persist(storage, preferences)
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

function open() {
  if (document.getElementById('launch') || document.querySelector('dialog[open]')) return
  window.dispatchEvent(new Event('blur'))
  document.exitPointerLock?.()
  const canvas = document.querySelector('body > canvas')
  const enies = canvas?.dataset.stop === '1'
  const ocean = ['rescue', 'boarding', 'voyage'].includes(canvas?.dataset.view)
  form.querySelector('.realm').textContent =
    realm === 'water-seven'
      ? enies
        ? 'Enies Lobby'
        : ocean
          ? 'Open sea'
          : 'Water Seven'
      : realm === 'demon-slayer'
        ? 'Swordsmith Village'
        : realm === 'sand'
          ? 'Hidden Sand'
          : 'Hidden Leaf'
  dialog.showModal()
  show(tab)
  nav.querySelector('[aria-selected="true"]').focus()
}
toggle.onclick = open
addEventListener(
  'keydown',
  (e) => {
    if (dialog.open) {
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
      open()
    }
  },
  true,
)
