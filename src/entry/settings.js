const defaults = {
  sensitivity: 100,
  volume: 70,
  steady: matchMedia('(prefers-reduced-motion: reduce)').matches,
  invert: false,
  compact: false,
}
export const preferences = { ...defaults }
const dialog = document.getElementById('preferences')
const toggle = document.getElementById('preferences-toggle')
const key = 'aw:preferences:1'
try {
  const stored = JSON.parse(localStorage.getItem(key))
  for (const [id, fallback] of Object.entries(defaults)) {
    if (typeof stored?.[id] === typeof fallback) preferences[id] = stored[id]
  }
} catch {
  /* Optional storage */
}
function apply() {
  for (const [id, value] of Object.entries(preferences)) {
    const input = dialog.querySelector('[name="' + id + '"]')
    if (input.type === 'range') {
      input.value = value
      preferences[id] = Number(input.value)
      input.nextElementSibling.textContent = input.value + '%'
    } else input.checked = value
  }
  document.body.classList.toggle('compact', preferences.compact)
}
apply()
dialog.oninput = (e) => {
  const el = e.target
  preferences[el.name] = el.type === 'range' ? Number(el.value) : el.checked
  apply()
  try {
    localStorage.setItem(key, JSON.stringify(preferences))
  } catch {
    /* Optional storage */
  }
}
function show() {
  if (document.getElementById('launch') || document.querySelector('dialog[open]')) return
  window.dispatchEvent(new Event('blur'))
  dialog.showModal()
}
toggle.onclick = show
addEventListener(
  'keydown',
  (e) => {
    if (dialog.open) {
      e.stopImmediatePropagation()
      return
    }
    if (
      e.code === 'Escape' &&
      !e.repeat &&
      !document.querySelector('dialog[open]') &&
      !document.getElementById('launch')
    ) {
      e.preventDefault()
      e.stopImmediatePropagation()
      show()
    }
  },
  true,
)
