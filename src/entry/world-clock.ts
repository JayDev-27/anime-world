import {
  clockText,
  dayMinutes,
  dragMinutes,
  forwardMinutes,
  handMinute,
  maxWait,
  pickMinutes,
  sunlight,
  type worldTime,
} from '../shared/clock.js'
import { onRealmExit } from '../shared/realm-life.js'
import { preferences } from './settings.js'
import { panorama } from './clock-panorama.ts'
import './world-clock.css'

type Clock = ReturnType<typeof worldTime>
let active: Clock | undefined
let panel: HTMLDialogElement | undefined
let display: HTMLElement | undefined
let frame = 0

export function bindWorldClock(clock: Clock) {
  active = clock
  onRealmExit(() => {
    if (active !== clock) return
    active = undefined
    cancelAnimationFrame(frame)
    panel?.close()
    panel?.remove()
    display?.remove()
    panel = display = undefined
  })
}

const rotation = (minute: number) => `rotate(${minute / 4 - 180})`

// The inner landscape previews the light without touching the live scene.
// Each quarter-hour has a machined tick. The four larger seals are the
// cardinal hours, and the thin diamond marks the departure time.
function face(now: number) {
  const marks = Array.from({ length: 96 }, (_, i) => {
    const hour = (12 + i / 4) % 24
    const degree = i * 3.75
    const a = (degree * Math.PI) / 180
    const label =
      i % 12
        ? ''
        : `<text x="${Math.sin(a) * 158}" y="${-Math.cos(a) * 158 + 6}">${String(hour).padStart(2, '0')}</text>`
    return `<path transform="rotate(${degree})" d="M0 -184v${i % 4 ? 5 : 13}" stroke="${i % 4 ? '#c1cae0' : '#ffe3a6'}" stroke-width="${i % 4 ? 1 : 2}"/>${label}`
  }).join('')
  const rays = Array.from(
    { length: 8 },
    (_, i) => `<path d="M0 -10v-4" transform="rotate(${45 * i})"/>`,
  ).join('')
  return `<svg viewBox="-230 -230 460 460" aria-hidden="true">
  <defs>
    <linearGradient id="wc-brass" x1=".1" y1=".15" x2=".79" y2=".94">
      <stop stop-color="#8a6336"/><stop offset=".1" stop-color="#fff4d2"/>
      <stop offset=".31" stop-color="#daa854"/><stop offset=".54" stop-color="#835937"/>
      <stop offset=".76" stop-color="#fae4b5"/><stop offset=".9" stop-color="#daa962"/><stop offset="1" stop-color="#916038"/>
    </linearGradient>
    <radialGradient id="wc-enamel"><stop stop-color="#112238"/><stop offset=".67" stop-color="#0d1827"/>
      <stop offset=".8" stop-color="#1b3448"/><stop offset=".94" stop-color="#0d1d2e"/><stop offset="1" stop-color="#070e1c"/>
    </radialGradient>
  </defs>
  <circle r="201" fill="url(#wc-enamel)" stroke="url(#wc-brass)" stroke-width="5"/>
  <circle r="198" fill="none" stroke="#000919" stroke-width="2"/>
  <circle r="194" fill="none" stroke="#d3ad76" stroke-width="3" stroke-dasharray=".5 1.95" opacity=".47"/>
  <circle r="136" fill="url(#wc-brass)" stroke="#071222" stroke-width="2"/>
  <g stroke="#cab786" fill="none">
    <circle r="189"/><circle r="140" opacity=".6"/>
    <path d="M-208 -20A209 209 0 0 1 -20 -208 M20 -208A209 209 0 0 1 208 -20 M208 20A209 209 0 0 1 20 208 M-20 208A209 209 0 0 1 -208 20" opacity=".6"/>
    <g stroke="#ffe3aa" stroke-width="2" stroke-linecap="round">
      <g transform="translate(0 -211)"><circle r="6" fill="#ffde94"/>${rays}</g>
      <path fill="#ffecb5" d="M4 201a11 11 0 1 0 6 15q-17 1-6-15Z"/>
      <path d="M-226 2h29m-24 5h17m-12 5h8m-13-14a9 9 0 0 1 18 0m-9-13v-3"/>
      <path d="M226 2h-29m24 5h-17m12 5h-8m13-14a9 9 0 0 0-18 0" stroke="#ffa37e" fill="#ffa37e"/>
    </g>
  </g>
  ${panorama()}
  <circle r="133" stroke="#fae0a1" stroke-width="2" fill="none"/>
  <g text-anchor="middle" fill="#ffedc7" font-size="17" font-weight="700">${marks}</g>
  <g fill="none" transform="${rotation(now)}" stroke-linecap="round">
    <circle data-sweep r="194" pathLength="1440" stroke="#ffe0a4" stroke-width="7" transform="rotate(-90)"/>
    <circle data-extra r="137" pathLength="1440" stroke="#94ffe7" stroke-width="4" transform="rotate(-90)"/>
    <path d="M0-186l-6-9 6-9 6 9Z" fill="#96ffed" stroke="#07293e" stroke-width="2"/>
  </g>
  <g data-needle stroke-linejoin="round" pointer-events="visiblePainted">
    <path d="M0 39l-6-35 6-144 6 144Z" stroke="#0e2134" stroke-width="3" fill="#ffe6af"/>
    <path d="M0 34V-129L4 3Z" fill="#ad763c"/>
    <path d="M0-175l-13-20 13-19 13 19Z" stroke="#172945" stroke-width="3" fill="#ffe3a1"/>
    <path d="M0-211V-179L10-195Z" fill="#a67943"/>
    <circle cy="-195" r="5.5" fill="#163049"/><circle cy="-195" r="2.5" fill="#9cf0de"/>
  </g>
  <circle r="12" fill="#0a1e2b" stroke="url(#wc-brass)" stroke-width="3.5"/>
  <circle r="7" fill="url(#wc-brass)"/><circle r="4" fill="#63cdc9"/><circle r="1.8" cx="-1.1" cy="-1.1" fill="#ecffff"/>
</svg>`
}

function showPassage(clock: Clock) {
  const readout = document.createElement('output')
  readout.id = 'clock-passage'
  readout.setAttribute('aria-live', 'off')
  document.body.append(readout)
  display = readout
  function show() {
    if (!clock.waiting || clock !== active) {
      readout.remove()
      display = undefined
      return
    }
    const label = clockText(clock.minute)
    if (readout.textContent !== label) readout.textContent = label
    frame = requestAnimationFrame(show)
  }
  show()
}

export const menuKey = (event: KeyboardEvent) =>
  !event.ctrlKey &&
  !event.metaKey &&
  !event.altKey &&
  (event.code === 'Backquote' || event.key === '~' || event.key === '`')

export function currentWorldTime() {
  return active ? clockText(active.minute) : undefined
}

export function openWorldClock(onCancel: () => void) {
  const clock = active
  if (!clock || panel || clock.waiting) return onCancel()
  const now = clock.minute
  let wait = 60
  window.dispatchEvent(new Event('blur'))
  document.exitPointerLock?.()
  const dialog = document.createElement('dialog')
  panel = dialog
  dialog.id = 'world-clock'
  const steady = preferences.steady || matchMedia('(prefers-reduced-motion: reduce)').matches
  dialog.classList.toggle('wc-steady', steady)
  dialog.setAttribute('aria-labelledby', 'wc-heading')
  dialog.innerHTML = `<button type="button" class="wc-close" aria-label="Cancel" title="Cancel (Esc)">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
    </button>
    <div class="wc-layout">
      <div class="wc-details">
        <h2 id="wc-heading">World Clock</h2>
        <div class="wc-divider"></div>
        <div class="wc-readings">
          <div><span>Current time</span><b>${clockText(now)}</b></div>
          <svg viewBox="0 0 42 20" stroke="currentColor" fill="none" stroke-width="1.6" aria-hidden="true"><path d="M0 10h40L30 2m10 8-10 8"/></svg>
          <div><span>Wait until</span><b data-time></b></div>
        </div>
        <p data-phase></p>
        <div class="wc-presets" role="group" aria-label="Next time of day">
          ${['Dawn', 'Noon', 'Dusk', 'Midnight'].map((name, i) =>
            `<button data-hour="${(i + 1) * 6 % 24}" title="Next ${name.toLowerCase()} · ${clockText((i+1)*360)}">${name}</button>`,
          ).join('')}
        </div>
        <div class="wc-nudge">
          <button data-step="-15" aria-label="Subtract 15 minutes">−15 min</button>
          <button data-step="15" aria-label="Add 15 minutes">+15 min</button>
          <button data-step="1440" aria-label="Add one day">+1 day</button>
        </div>
      </div>
      <div class="wc-dial" tabindex="0" role="slider" aria-label="Wait until" aria-describedby="wc-tip" aria-valuemin="0" aria-valuemax="${maxWait}">${face(now)}</div>
      <div class="wc-controls">
        <button data-confirm><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5l10 7L3 19zm10 0 10 7-10 7z"/></svg>Wait <span data-duration></span></button>
        <p id="wc-tip">Drag the hand or use the arrow keys</p>
      </div>
    </div>`
  const get = <T extends Element = HTMLElement>(selector: string) =>
    dialog.querySelector<T>(selector)!
  const dial = get('.wc-dial')
  const confirm = get<HTMLButtonElement>('[data-confirm]')
  const steps = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-step]'))
  const hand = get('[data-needle]')
  const sun = get('[data-sun]')
  const moon = get('[data-moon]')
  const glint = get('[data-glint]')
  const presets = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-hour]'))
  let animation = 0
  let painted = 0
  function update(minutes: number, glide = false) {
    wait = Math.min(maxWait, Math.max(0, minutes))
    const end = now + wait
    const minute = end % dayMinutes
    const day = ['Today', 'Tomorrow', 'Day after tomorrow'][Math.floor(end / dayMinutes)]
    const h = minute / 60
    const phase = sunlight(h)
    const name = phase.name[0].toUpperCase() + phase.name.slice(1)
    get('[data-time]').textContent = clockText(minute)
    get('[data-phase]').textContent = day + ' · ' + name
    get('[data-duration]').textContent =
      (wait >= 60 ? Math.floor(wait / 60) + 'h ' : '') +
      (wait % 60 || !wait ? (wait % 60) + 'm' : '')
    dial.setAttribute('aria-valuenow', String(wait))
    dial.setAttribute('aria-valuetext', day + ' ' + clockText(minute))
    confirm.disabled = !wait
    for (const button of steps) {
      const by = Number(button.dataset.step)
      button.disabled = by < 0 ? !wait : by === dayMinutes ? wait + by > maxWait : wait === maxWait
    }
    for (const button of presets)
      button.setAttribute('aria-pressed', String(Number(button.dataset.hour) * 60 === minute))
    cancelAnimationFrame(animation)
    if (!glide || steady) return paint(wait)
    const start = performance.now()
    const from = painted
    const duration = Math.min(620, 150 + Math.abs(wait - from) * 0.49)
    // Keep a continuous angle across midnight. A full extra day has to
    // move the hand even though it ends up on the same number.
    function sweep(t: number) {
      if (!dialog.open) return
      const x = Math.min(1, Math.max(0, t - start) / duration)
      paint(from + (wait - from) * (1 - (1 - x) ** 3))
      if (x < 1) animation = requestAnimationFrame(sweep)
    }
    animation = requestAnimationFrame(sweep)
  }
  function paint(wait: number) {
    painted = wait
    const h = ((now + wait) % dayMinutes) / 60
    const phase = sunlight(h)
    hand.setAttribute('transform', rotation(now + wait))
    get('[data-sweep]').setAttribute('stroke-dasharray', Math.min(wait, dayMinutes) + ' 1441')
    get('[data-extra]').setAttribute('stroke-dasharray', Math.max(0, wait - dayMinutes) + ' 1441')
    const { night, glow, elevation } = phase
    const tone = (sky: string, warm: string, dark: string) =>
      `color-mix(in srgb, color-mix(in srgb, ${sky}, ${warm} ${glow * 100}%), ${dark} ${night * 100}%)`
    dial.style.setProperty('--wc-top', tone('#3985c6', '#685c9b', '#0d1938'))
    dial.style.setProperty('--wc-horizon', tone('#fdfbf2', '#ffc277', '#698dc9'))
    dial.style.setProperty('--wc-depth', tone('#3888a4', '#874569', '#16264a'))
    dial.style.setProperty('--wc-ranges', tone('#81aec9', '#ba736c', '#415884'))
    dial.style.setProperty('--wc-stars', String(night))
    const x = Math.sin(((h - 12) * Math.PI) / 12) * 97
    sun.setAttribute('transform', `translate(${x} ${-elevation * 58 - 27})`)
    moon.setAttribute('transform', `translate(${-x} ${elevation * 58 - 27})`)
    sun.setAttribute('opacity', String(1 - night))
    moon.setAttribute('opacity', String(night))
    glint.setAttribute('transform', `translate(${x * (1 - 2 * night)} 0)`)
  }
  function close(accept = false) {
    if (!dialog.open) return
    if (accept && !wait) return
    cancelAnimationFrame(animation)
    window.removeEventListener('keydown', key, true)
    dialog.close()
    dialog.remove()
    panel = undefined
    if (!accept) {
      onCancel()
      return
    }
    if (clock?.wait(wait, steady)) showPassage(clock)
  }
  function key(e: KeyboardEvent) {
    e.stopImmediatePropagation()
    if (e.key === 'Tab') return
    if (e.key === 'Escape' || menuKey(e)) {
      e.preventDefault()
      if (!e.repeat) close()
      return
    }
    if (e.target instanceof HTMLButtonElement && ['Enter', ' '].includes(e.key)) return
    const offsets: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowUp: 15,
      ArrowDown: -15,
      PageUp: 60,
      PageDown: -60,
      Home: -wait,
      End: maxWait - wait,
    }
    if (e.key in offsets) {
      e.preventDefault()
      update(wait + offsets[e.key], !e.repeat)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) close(true)
    }
  }
  let last: number | undefined
  function pick(e: PointerEvent, grip = false) {
    const box = dial.getBoundingClientRect()
    const x = e.clientX - box.left - box.width / 2,
      y = e.clientY - box.top - box.height / 2
    if (Math.hypot(x, y) < box.width * 0.08) {
      // There is no direction at the hub. Reacquire on the next valid point.
      last = undefined
      return
    }
    const angle = handMinute(x, y)
    // A grab anywhere on the painted hand starts relative motion. Tapping
    // an adjacent tick selects its minute even within a few pixels of it.
    if (!grip) {
      const next =
        last === undefined ? pickMinutes(now, wait, angle) : dragMinutes(wait, last, angle)
      if (next !== wait) update(next)
    }
    last = angle
  }
  dial.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return
    e.preventDefault()
    dial.focus({ preventScroll: true })
    cancelAnimationFrame(animation)
    paint(wait)
    // A key or preset can have moved the selected hour ahead of the
    // animated hand. Resolve the grip against both faces before capturing.
    const grip = (e.target instanceof Element && !!e.target.closest('[data-needle]')) ||
      !!document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-needle]')
    dial.setPointerCapture(e.pointerId)
    last = undefined
    pick(e, grip)
  }
  dial.onpointermove = (e) => {
    if (dial.hasPointerCapture(e.pointerId)) pick(e)
  }
  for (const button of steps) button.onclick = () => update(wait + Number(button.dataset.step), true)
  for (const button of presets) button.onclick = () =>
    update(forwardMinutes(now, Number(button.dataset.hour) * 60) || dayMinutes, true)
  get('.wc-close').onclick = () => close()
  confirm.onclick = () => close(true)
  dialog.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  dialog.onclose = () => window.removeEventListener('keydown', key, true)
  document.body.append(dialog)
  update(wait)
  dialog.showModal()
  dial.focus({ preventScroll: true })
  window.addEventListener('keydown', key, true)
}
