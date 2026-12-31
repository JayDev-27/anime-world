import { onRealmExit, listenRealm } from '../shared/realm-life.js'
import { attackKeys, kitFor } from '../shared/combat/kits.js'
import { everyone } from '../shared/allies.js'
import { forms } from '../shared/cast/forms.js'
import { foley } from '../shared/sound.ts'
import './awakening.css'

const glyph = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
const close = 'M5 5L19 19M5 19L19 5'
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
  const modal = document.createElement('dialog')
  modal.id = 'awakenings'
  modal.setAttribute('aria-labelledby', 'awakening-title')
  document.body.append(modal)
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
      if (modal.open) modal.close()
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
    power.title = hint + ' (' + key + ' · Shift+' + key + ' to choose)'
    info.textContent = list.length === 1 ? form.name : list.length + ' forms'
    timer.textContent = ''
    lastSecond = lastProgress = undefined
    if (modal.open) modal.close()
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
  function choose() {
    if (!available() || swapInfo()) return
    const { list, owner, mode } = clock
    modal.innerHTML = `<header><div><small>Combat arts</small>
      <h2 id="awakening-title">Awakening</h2></div>
      <button type="button" data-close aria-label="Close">${glyph(close)}</button></header>
      <div class="form-list">${list.map((form, i) => {
        const kit = kitFor(owner, form)
        return `<button type="button" data-select="${i + 1}" aria-pressed="${i + 1 === mode}"
          style="--aura:${form.color}"><i>${glyph(kit[4].icon)}</i><span><strong>${form.name}</strong>
          <small>${form.seconds} s</small><p>${form.note}</p>
          <span class="form-moves">${kit.map((a, index) =>
            `<span title="${a.note}"><b>${attackKeys[index]}</b> ${a.name}</span>`).join('')}</span></span></button>`
      }).join('')}</div>
      <footer><span>One active form at a time</span><button type="button" data-select="0" ${mode ? '' : 'disabled'}>Return to base</button></footer>`
    document.exitPointerLock?.()
    modal.showModal()
    const first = modal.querySelector('[aria-pressed=true]') ?? modal.querySelector('[data-select]')
    first.focus()
    first.scrollIntoView({ block: 'nearest' })
  }
  power.onclick = cycle
  if (select) select.onchange = () => request(Number(select.value))
  modal.onclick = e => {
    const button = e.target.closest('button')
    if (!button) return
    modal.close()
    if (button.hasAttribute('data-select')) request(Number(button.dataset.select))
  }
  modal.onclose = () => power.blur()
  listenRealm('keydown', event => {
    if (event.code !== 'Key' + key || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        event.target?.closest?.('input, textarea, select, [contenteditable=true]')) return
    if (event.shiftKey) choose()
    else cycle()
  })
  onRealmExit(() => {
    if (select) select.onchange = null
    if (modal.open) modal.close()
    dock.remove()
    modal.remove()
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
