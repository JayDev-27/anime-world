import './realm-cast.css'
import { castRealm } from '../shared/cast/techniques.js'
import { galleries, loadCast } from '../shared/cast/roster.js'
import { realms } from '../shared/realm-path.js'

const pad = (value) => String(value).padStart(2, '0')
const button = (name, action, value, chosen) =>
  `<button type="button" data-${action}="${value}" aria-pressed="${chosen}">${name}</button>`

// The gallery reuses the party's canvas. No downloads, story flags or changes
// to the traveler are required to inspect a character.
export function realmCast(dialog, stage, back) {
  let collection, selected, model, closed = false, version = 0
  const page = document.createElement('div')
  page.className = 'cast-page'
  page.innerHTML = `
    <div class="cast-index">
      <button type="button" data-back><svg viewBox="0 0 24 24"><path d="M12 5l-7 7 7 7M6 12h14"/></svg> Party</button>
      <h2>Realm cast</h2>
      <select aria-label="Choose a realm">${galleries.map(({ id, number }) =>
        `<option value="${id}">${pad(number)} · ${realms[id][0]}</option>`).join('')}</select>
      <div class="cast-grid" role="group" aria-label="Realm characters"></div>
    </div>
    <div class="cast-window" aria-hidden="true"></div>
    <div class="cast-about" aria-live="polite">
      <small></small>
      <h3></h3>
      <p></p>
      <div class="cast-size"><strong></strong> <span></span></div>
      <div class="cast-forms"></div>
    </div>
    <button type="button" data-powers hidden>Powers &amp; party</button>
    <div class="cast-controls">
      <div role="group" aria-label="Framing">${button('Full body', 'frame', 0, true)}${button('Face', 'frame', 1, false)}</div>
      <div role="group" aria-label="Motion">${['Idle', 'Walk', 'Run'].map((label, i) => button(label, 'clip', i, i === 0)).join('')}</div>
    </div>
    <div class="cast-arrows"><button type="button" data-spin="-1" aria-label="Turn left">↶</button>
      <span>Drag to rotate</span><button type="button" data-spin="1" aria-label="Turn right">↷</button></div>`
  dialog.append(page)
  dialog.classList.add('browsing')
  const $ = (s) => page.querySelector(s)
  const chooser = $('select')
  const grid = $('.cast-grid')
  const windowBox = $('.cast-window')
  const opts = { face: false, motion: 0, aperture: {} }
  // The grid changes from rows to a horizontal strip on a narrow screen.
  // Keep both the selected card and the whole model inside the new layout.
  const layout = new ResizeObserver(() => {
    const area = opts.aperture
    area.width = windowBox.clientWidth
    area.height = windowBox.clientHeight
    area.top = windowBox.offsetTop
    grid.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })
  layout.observe(windowBox)
  layout.observe(grid)
  function choose(n, focus = false, alternate = false) {
    const entry = collection.cast[n]
    if (!entry || closed) return
    const next = collection.create(entry.id, alternate)
    selected = n
    model = next
    stage.examine(model, opts)
    const slots = grid.querySelectorAll('button')
    slots.forEach((slot, i) => slot.setAttribute('aria-pressed', String(n === i)))
    const card = slots[n]
    card.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if (focus) card.focus({ preventScroll: true })
    $('.cast-about small').textContent = pad(n + 1) + ' / ' + pad(collection.cast.length) + '   ·   ' + realms[chooser.value][0]
    $('.cast-about h3').textContent = entry.name
    $('[data-powers]').hidden = !castRealm.has(entry.id)
    const form = alternate ? entry.alternate : entry
    $('.cast-about p').textContent = form.role ?? entry.role
    $('.cast-size strong').textContent = form.cm + ' cm'
    $('.cast-size span').textContent = form.measure || 'Model height'
    $('.cast-forms').innerHTML = entry.alternate ?
      button(entry.form, 'form', 0, !alternate) + button(entry.alternate.form, 'form', 1, alternate) : ''
  }

  async function open(id) {
    const ticket = ++version
    grid.textContent = 'Loading cast…'
    selected = undefined
    collection = undefined
    $('[data-powers]').hidden = true
    const realm = realms[id]
    try {
      const shelf = await loadCast(id)
      if (closed || version !== ticket) return
      collection = shelf
      page.style.setProperty('--cast-color', realm[2])
      grid.replaceChildren()
      shelf.cast.forEach((entry, n) => {
        const slot = document.createElement('button')
        slot.type = 'button'
        slot.dataset.figure = String(n)
        slot.setAttribute('aria-label', entry.name)
        slot.innerHTML = '<canvas width="224" height="224" aria-hidden="true"></canvas><span></span>'
        slot.querySelector('span').textContent = entry.name
        grid.append(slot)
      })
      stage.shroud(false)
      stage.tint(realm[2])
      choose(0)
      // Bake one live portrait per frame, then free its temporary skin.
      const shots = grid.querySelectorAll('canvas')
      let i = 0
      function sample() {
        if (closed || version !== ticket) return
        const temp = model.id === shelf.cast[i].id ? model : shelf.create(shelf.cast[i].id)
        try { stage.portraitOf(temp, shots[i]) }
        finally { if (temp !== model) temp.dispose() }
        if (++i < shots.length) stage.betweenFrames(sample)
      }
      stage.betweenFrames(sample)
    } catch (error) {
      if (closed || version !== ticket) return
      console.warn('Realm cast unavailable', error)
      grid.textContent = 'This realm could not load. Choose another realm or reopen the cast.'
    }
  }
  function stop() {
    closed = true
    layout.disconnect()
    stage.betweenFrames(undefined)
    page.remove()
    dialog.classList.remove('browsing')
  }
  chooser.onchange = () => open(chooser.value)
  page.onclick = (event) => {
    event.stopPropagation()
    const found = event.target.closest('button')
    if (!found) return
    const { back: exit, spin, figure, frame, clip, form } = found.dataset
    if (exit !== undefined) return back()
    if (!collection) return
    if (found.hasAttribute('data-powers')) return back(collection.cast[selected].id)
    if (form !== undefined) {
      choose(selected, false, form === '1')
      $('[data-form="' + form + '"]').focus()
    } else if (figure !== undefined) {
      if (selected !== Number(figure)) choose(Number(figure))
    } else if (spin) stage.spin(Number(spin) * Math.PI / 4)
    else if (frame !== undefined || clip !== undefined) {
      if (frame !== undefined) opts.face = frame === '1'
      if (clip !== undefined) opts.motion = Number(clip)
      for (const target of found.parentNode.children)
        target.setAttribute('aria-pressed', String(target === found))
      stage.examine(model, opts)
    }
  }
  function key(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      back()
    } else if (collection && event.target !== chooser && event.key.startsWith('Arrow')) {
      event.preventDefault()
      const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length
      const offsets = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -columns, ArrowDown: columns }
      const n = collection.cast.length
      choose((selected + offsets[event.key] + n) % n, true)
    }
  }
  open(chooser.value)
  chooser.focus({ preventScroll: true })
  return { key, stop }
}
