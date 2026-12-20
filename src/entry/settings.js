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
  fn(preferences)
  return () => listeners.delete(fn)
}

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
  ['audio', 'volume', 'Story effects', 'Volume of story sounds and impacts.', percent],
]

const dialog = document.getElementById('preferences')
const toggle = document.getElementById('preferences-toggle')
const form = dialog.querySelector('form')
const nav = form.querySelector('.tabs')
const panel = form.querySelector('.rows')
const about = form.querySelector('.about')
let tab = 'graphics'

nav.innerHTML = tabs
  .map(([id, name]) => `<button type="button" role="tab" data-tab="${id}">${name}</button>`)
  .join('')
panel.innerHTML = rows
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

function show(id) {
  tab = id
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
    else if (input) input.value = value
    if (out) out.textContent = format(value)
  }
  const root = document.documentElement.style
  root.setProperty('--hud-scale', preferences.hudScale / 100)
  document.body.classList.toggle('compact', preferences.compact)
  document.body.classList.toggle('no-compass', !preferences.compass)
  document.body.classList.toggle('show-fps', preferences.showFps)
  for (const fn of listeners) fn(preferences)
}

function set(id, raw) {
  Object.assign(preferences, change(preferences, id, raw))
  persist(storage, preferences)
  apply()
}

nav.onclick = (e) => e.target.dataset.tab && show(e.target.dataset.tab)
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
  for (const [group, id] of rows) if (group === tab) preferences[id] = defaults[id]
  if (tab === 'graphics') Object.assign(preferences, presets[defaults.quality])
  if (tab === 'controls') preferences.steady = reduced
  persist(storage, preferences)
  apply()
}
show('graphics')
apply()

function open() {
  if (document.getElementById('launch') || document.querySelector('dialog[open]')) return
  window.dispatchEvent(new Event('blur'))
  dialog.showModal()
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
