import { onRealmExit, listenRealm } from '../shared/realm-life.js'
import { everyone } from '../shared/allies.js'
import { forms } from '../shared/cast/forms.js'
import { foley } from '../shared/sound.ts'
import './awakening.css'

const glyph = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
const blades = 'M12 1L15 9L22 12L15 15L12 23L9 15L2 12L9 9ZM12 8V16M8 12H16'
const blocked = 'dialog[open], #launch, #crossing-veil, #conversation:not([hidden]), #speech:not([hidden]), #siege:not([hidden]), .wind-duel:not([hidden]), #voyage-line:not([hidden])'

// In Sand Y is already the expedition key. Keep both actions available.
export function awakeningControl(clock, request, key, host = document.body, switchForm) {
  const dock = document.createElement('div')
  dock.id = 'awakening'
  dock.hidden = true
  dock.innerHTML = `<button id="power-button" type="button" aria-pressed="false">
    <span><small></small><em></em></span>
    <i>${glyph(blades)}<b class="timer"></b><kbd>${key}</kbd></i></button>`
  host.append(dock)
  const power = dock.firstElementChild
  const label = power.querySelector('em')
  const info = power.querySelector('small')
  const timer = power.querySelector('.timer')
  const select = document.getElementById('mode')
  let shown = false, previous, lastSecond, lastProgress, switching = false
  const swapInfo = () => (switchForm ? forms[clock.owner] : null)
  const hasDial = () => !!swapInfo() || clock.list.length > 0
  function display() {
    const { list, active, mode, owner } = clock
    const swap = swapInfo()
    if (select && owner !== previous) {
      select.replaceChildren(new Option('Base', '0'))
      list.forEach((f, i) => select.add(new Option(f.name, String(i + 1))))
      select.disabled = !list.length
    }
    previous = owner
    if (select) select.value = String(mode)
    dock.hidden = !shown || !hasDial()
    if (swap) {
      const color = everyone.find((one) => one.id === owner)?.color || '#ffcfab'
      dock.dataset.form = swap.base ? 'alternate' : 'base'
      dock.style.setProperty('--aura', color)
      dock.style.setProperty('--remaining', '100%')
      label.textContent = swap.label
      power.classList.toggle('charged', !!swap.base)
      power.setAttribute('aria-pressed', String(!!swap.base))
      power.setAttribute('aria-label', swap.label + ' (' + key + ')')
      power.title = swap.label + ' (' + key + ')'
      info.textContent = 'Form shift'
      timer.textContent = ''
      lastSecond = lastProgress = undefined
      return
    }
    if (!list.length) return
    const form = active || list[0]
    const next = list[mode]
    dock.dataset.form = active?.id || 'base'
    dock.style.setProperty('--aura', form.color)
    const hint = next ? 'Activate ' + next.name : 'Return to base'
    label.textContent = active?.name || 'Awaken'
    power.classList.toggle('charged', !!active)
    power.setAttribute('aria-pressed', String(!!active))
    power.setAttribute('aria-label', (active ? active.name + '. ' : '') + hint + ' (' + key + ')')
    power.title = hint + ' (' + key + ')'
    info.textContent = list.length === 1 ? form.name : list.length + ' forms'
    timer.textContent = ''
    lastSecond = lastProgress = undefined
  }
  function available() {
    return !dock.hidden && !document.body.matches('.bound, [data-chapter]') &&
      !document.querySelector(blocked) && !!dock.getClientRects().length
  }
  function cycle() {
    if (!available()) return
    const swap = swapInfo()
    if (swap) {
      if (switching) return
      switching = true
      power.ariaBusy = 'true'
      power.blur()
      Promise.resolve(switchForm(clock.owner))
        .catch((error) => console.warn('Could not change form', error))
        .finally(() => {
          switching = false
          power.ariaBusy = null
        })
      return
    }
    request((clock.requested + 1) % (clock.list.length + 1))
    power.blur()
  }
  power.onclick = cycle
  if (select) select.onchange = () => request(Number(select.value))
  listenRealm('keydown', event => {
    if (event.code !== 'Key' + key || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        event.shiftKey || event.target?.closest?.('input, textarea, select, [contenteditable=true]')) return
    cycle()
  })
  onRealmExit(() => {
    if (select) select.onchange = null
    dock.remove()
  })
  return {
    element: dock,
    display,
    changed() {
      display()
      foley(clock.active ? 'chime' : 'cloth')
    },
    update(on, now) {
      if (on !== shown) {
        shown = on
        dock.hidden = !on || !hasDial()
      }
      if (!clock.list.length) return
      if (!clock.timed) {
        if (lastProgress !== 100) {
          lastProgress = 100
          dock.style.setProperty('--remaining', '100%')
        }
        if (timer.textContent) timer.textContent = ''
        if (clock.active && lastSecond !== -1) {
          lastSecond = -1
          info.textContent = 'Active'
        }
        return
      }
      const remaining = clock.remaining(now)
      const spread = clock.active ? Math.round(remaining * 100 / clock.active.seconds) : 100
      if (spread !== lastProgress) {
        lastProgress = spread
        dock.style.setProperty('--remaining', spread + '%')
      }
      const second = Math.ceil(remaining)
      if (clock.active && second !== lastSecond) {
        lastSecond = second
        info.textContent = 'Active · ' + second + ' s'
        timer.textContent = String(second)
      } else if (!clock.active && timer.textContent) {
        timer.textContent = ''
      }
    },
  }
}
