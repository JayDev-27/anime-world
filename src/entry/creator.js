import { slots } from './portraits.js'
import {
  choices,
  cleanLook,
  listOf,
  onLook,
  original,
  randomLook,
  readLook,
  setLook,
  sliders,
} from '../shared/look.js'
import { drawFace, faceSize } from '../shared/face.js'
import './creator.css'

// Every tab lists the parts it edits and where the camera should look.
const tabs = [
  {
    id: 'face',
    name: 'Face',
    view: 'face',
    icon: 'M12 3c5 0 7 4 7 8 0 6-4 10-7 10s-7-4-7-10c0-4 2-8 7-8zM9 11v1M15 11v1M9.5 16q2.5 1.5 5 0',
    parts: [
      'skin',
      'faceWidth',
      'jaw',
      'chin',
      'cheeks',
      'ears',
      'nose',
      'noseSize',
      'noseHeight',
      'mark',
      'markColor',
      'blush',
    ],
  },
  {
    id: 'eyes',
    name: 'Eyes',
    view: 'eyes',
    icon: 'M2 12q10-12 20 0-10 12-20 0zM12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',
    parts: [
      'eyes',
      'iris',
      'irisRight',
      'pupil',
      'eyeSize',
      'eyeWidth',
      'eyeSpace',
      'eyeHeight',
      'eyeTilt',
      'irisSize',
    ],
  },
  {
    id: 'brows',
    name: 'Brows & mouth',
    view: 'eyes',
    icon: 'M3 8q4-4 8-1M13 7q4-3 8 1M5 16q7-3 14 0-7 6-14 0z',
    parts: [
      'brows',
      'browColor',
      'browHeight',
      'browTilt',
      'browWeight',
      'mouth',
      'lips',
      'mouthWidth',
      'mouthHeight',
    ],
  },
  {
    id: 'hair',
    name: 'Hair',
    view: 'hair',
    icon: 'M4 21C1 9 6 3 12 3s11 6 8 18c-1-6-3-9-5-10-4 2-7 1-8-1-2 3-2 6-3 11z',
    parts: ['style', 'fringe', 'hairLength', 'hairVolume', 'hair', 'tips'],
  },
  {
    id: 'body',
    name: 'Body',
    view: 'body',
    icon: 'M12 2.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM6 10q6-3 12 0l-2 5-1 7H9l-1-7z',
    parts: [
      'bodyMass',
      'muscularity',
      'shoulderWidth',
      'chestWidth',
      'waistWidth',
      'hipWidth',
      'neckThickness',
    ],
  },
  {
    id: 'outfit',
    name: 'Outfit',
    view: 'outfit',
    icon: 'M8 3L2 7l3 5 2-1v10h10V11l2 1 3-5-6-4q-4 4-8 0z',
    parts: ['topStyle', 'top', 'accent', 'bottomStyle', 'bottom', 'shoes'],
  },
  {
    id: 'extras',
    name: 'Accessories',
    view: 'extras',
    icon: 'M12 2l3 7 7 .5-5.5 4.5 2 7.5L12 17.5 5.5 21.5l2-7.5L2 9.5 9 9z',
    parts: ['extra', 'extraColor'],
  },
]
// Sheet regions shown on option tiles.
const crops = {
  eyes: [150, 205, 340, 300],
  pupil: [225, 255, 210, 220],
  brows: [150, 110, 340, 300],
  nose: [400, 450, 224, 190],
  mouth: [396, 600, 232, 180],
  mark: [110, 60, 804, 720],
}
// These two cuts already use an explicit fringe for their default style.
// Present the actual option only once, preserving the original save value.
const defaultFringe = { bob: 'blunt', windswept: 'swept' }
const samples = new Set(['style', 'fringe', 'extra', 'topStyle', 'bottomStyle'])
// Fringe and the length sliders shape the generated cuts only.
const needsCut = new Set(['fringe', 'hairLength', 'hairVolume'])
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`

let screen
export function openCreator(id, back, saved = () => {}) {
  if (screen) return screen
  let slot = slots.find((s) => s.id === id) ?? slots[0]
  let tab = tabs[0]
  let stage
  const before = Object.fromEntries(slots.map((s) => [s.id, readLook(s.id)]))
  const history = { male: [], female: [] }
  const future = { male: [], female: [] }
  const dialog = (screen = document.createElement('dialog'))
  dialog.id = 'creator'
  dialog.setAttribute('aria-labelledby', 'creator-title')
  dialog.innerHTML = `<canvas aria-label="Traveler preview. Drag to turn."></canvas>
    <p class="status" role="status">Preparing the mirror…</p>
    <div class="fit-area" aria-hidden="true"></div>
    <header><small>Traveler studio</small><h2 id="creator-title"></h2>
      <div class="who" role="group" aria-label="Traveler">${slots
        .map((s) => `<button type="button" data-slot="${s.id}">${s.name}</button>`)
        .join('')}</div></header>
    <nav role="tablist" aria-label="Parts" aria-orientation="vertical">${tabs
      .map(
        (t) =>
          `<button type="button" role="tab" id="tab-${t.id}" data-tab="${t.id}" aria-label="${t.name}" title="${t.name}" aria-controls="creator-panel">${icon(t.icon)}<span>${t.name}</span></button>`,
      )
      .join('')}</nav>
    <div class="chapter"><h3></h3><div>
      <button type="button" data-act="undo" title="Undo" aria-label="Undo">${icon('M8 4L3 9l5 5M4 9h10a6 6 0 010 12h-3')}</button>
      <button type="button" data-act="redo" title="Redo" aria-label="Redo">${icon('M16 4l5 5-5 5M20 9H10a6 6 0 000 12h3')}</button></div></div>
    <section id="creator-panel" role="tabpanel" tabindex="-1"></section>
    <div class="turn" role="group" aria-label="Preview">
      <button type="button" data-turn="-0.6" aria-label="Turn left">${icon('M9 5L4 10l5 5M4 10h9a7 7 0 017 7v2')}</button>
      ${['idle', 'walk', 'run'].map((p) => `<button type="button" data-pose="${p}" aria-pressed="${p === 'idle'}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}
      <button type="button" data-turn="0.6" aria-label="Turn right">${icon('M15 5l5 5-5 5M20 10h-9a7 7 0 00-7 7v2')}</button>
      <button type="button" data-act="center" title="Reset view" aria-label="Reset view">${icon('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M15 12a3 3 0 11-6 0 3 3 0 016 0z')}</button>
    </div>
    <footer>
      <button type="button" data-act="shuffle" title="Randomize" aria-label="Randomize">${icon('M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-4-4 4 4-4 4')}<span>Randomize</span></button>
      <button type="button" data-act="reset" title="Reset look" aria-label="Reset">${icon('M3 4v6h6M3 10a9 9 0 119 11 9 9 0 01-8-5')}<span>Reset</span></button>
      <span></span>
      <button type="button" data-act="cancel">Cancel</button>
      <button type="button" class="done" data-act="done">Save look</button>
    </footer>`
  const $ = (q) => dialog.querySelector(q)
  const panel = $('section')
  const area = $('.fit-area')

  // Coalesce slider input to one rebuild per frame. Storage is written on save.
  let queued
  function flush() {
    if (!queued) return
    const change = queued
    queued = undefined
    setLook(slot.id, change, false)
  }
  function put(change, group) {
    const list = history[slot.id]
    future[slot.id].length = 0
    // One drag is one undo step.
    if (!group || list.group !== group) {
      list.push({ ...readLook(slot.id), ...queued })
      if (list.length > 60) list.shift()
    }
    list.group = group
    if (!queued) requestAnimationFrame(flush)
    queued = { ...queued, ...change }
    sync({ ...readLook(slot.id), ...queued })
  }

  function tile(name, option) {
    const media = name === 'extra' && option.value === 'none'
      ? '<i class="remove">' + icon('M21 12a9 9 0 11-18 0 9 9 0 0118 0zM6 18 18 6') + '</i>'
      : crops[name] || samples.has(name) ? '<canvas width="216" height="176" aria-hidden="true"></canvas>' : ''
    return `<label class="tile${media ? '' : ' words'}"><input type="radio" name="look-${name}" value="${option.value}">${media}<span>${option.name}</span></label>`
  }
  const swatches = (name) =>
    `${choices[name].colors
      .map(
        (c) =>
          `<label title="${c.name}"><input type="radio" name="look-${name}" value="${c.value}" aria-label="${c.name}"><i style="--dye:${c.value ?? 'transparent'}"${c.value ? '' : ' class="authored"'}></i></label>`,
      )
      .join(
        '',
      )}<label class="any" title="Any colour"><input type="color" data-any="${name}" aria-label="${choices[name].label}: any colour"><i></i></label>`
  function build() {
    $('.chapter h3').textContent = tab.name
    panel.setAttribute('aria-labelledby', 'tab-' + tab.id)
    panel.innerHTML = tab.parts
      .map((name) => {
        const s = sliders[name]
        if (s)
          return `<div class="slide" data-part="${name}"><label for="look-${name}">${s.label}</label><output></output>
            <input id="look-${name}" type="range" min="${s.min * 100}" max="100" step="5" data-slide="${name}">
            <small><span>${s.low}</span><span>${s.high}</span></small></div>`
        const { label, colors, options } = choices[name]
        return `<fieldset data-part="${name}" class="${colors ? 'dyes' : 'tiles'}"><legend>${label}<b></b></legend>${
          colors ? swatches(name) : options.map((o) => tile(name, o)).join('')
        }</fieldset>`
      })
      .join('')
    panel.scrollTop = 0
    thumbnails()
    sync()
  }
  let sheet, drawing
  function thumbnails() {
    const look = readLook(slot.id)
    cancelAnimationFrame(drawing)
    const previews = []
    for (const part of tab.parts) {
      if (!samples.has(part) || (part === 'fringe' && ['original', 'crest', 'shaved'].includes(look.style))) continue
      for (const sheet of panel.querySelectorAll(`[data-part="${part}"] canvas`)) {
        const value = sheet.parentNode.firstChild.value
        if (part === 'fringe' && defaultFringe[look.style] && value === 'natural') continue
        previews.push({ slot: slot.id, part, sheet, look: { ...look, [part]: value } })
      }
    }
    stage?.thumbnails(previews)
    const jobs = tab.parts.flatMap((name) =>
      crops[name]
        ? [...panel.querySelectorAll(`[data-part="${name}"] .tile`)].map((label) => [name, label])
        : [],
    )
    if (!jobs.length) return
    sheet ??= Object.assign(document.createElement('canvas'), { width: faceSize, height: faceSize })
    const c = sheet.getContext('2d', { willReadFrequently: true })
    // Two tiles a frame keeps the turntable smooth while the grid fills in.
    function next() {
      for (let i = 0; i < 2 && jobs.length; i++) {
        const [name, label] = jobs.shift()
        const value = label.firstChild.value
        // The authored art itself is not redrawn. Show its closest drawn form.
        const drawn =
          value === 'original'
            ? { brows: 'arched', eyes: 'bright', nose: 'line', mouth: 'calm' }[name]
            : value
        drawFace(c, { ...look, [name]: drawn }, slot.id)
        const out = label.querySelector('canvas')
        out.getContext('2d').drawImage(sheet, ...crops[name], 0, 0, out.width, out.height)
      }
      if (jobs.length) drawing = requestAnimationFrame(next)
    }
    drawing = requestAnimationFrame(next)
  }
  function sync(look = readLook(slot.id)) {
    for (const part of panel.querySelectorAll('[data-part]')) {
      const name = part.dataset.part
      const fringe = name === 'fringe' && defaultFringe[look.style]
      if (name === 'fringe') {
        const natural = part.querySelector('[value="natural"]')
        natural.parentNode.hidden = natural.disabled = !!fringe
      }
      const value = fringe && look.fringe === 'natural' ? fringe : look[name]
      if (sliders[name]) {
        const input = part.querySelector('input')
        input.value = Math.round(value * 100)
        const { min } = sliders[name]
        input.style.setProperty('--at', `${((value - min) / (1 - min)) * 100}%`)
        part.querySelector('output').textContent = Math.round(value * 100)
      } else {
        const known = listOf(name).find((o) => o.value === value)
        for (const input of part.querySelectorAll('input[type=radio]'))
          input.checked = input.value === String(value)
        part.querySelector('legend b').textContent = known?.name ?? 'Custom'
        const any = part.querySelector('.any')
        any?.classList.toggle('chosen', !known)
        if (any && value) any.style.setProperty('--dye', (any.firstChild.value = value))
      }
      const off =
        (needsCut.has(name) && look.style === 'original') ||
        (name === 'fringe' && ['crest', 'shaved'].includes(look.style)) ||
        (['hairLength', 'hairVolume'].includes(name) && look.style === 'shaved') ||
        (name === 'markColor' && look.mark === 'none') ||
        (name === 'extraColor' && look.extra === 'none')
      part.hidden = off
    }
    $('[data-act="undo"]').disabled = !history[slot.id].length
    $('[data-act="redo"]').disabled = !future[slot.id].length
  }
  function choose(next, focus) {
    flush()
    tab = next
    for (const button of dialog.querySelectorAll('[role=tab]')) {
      const on = button.dataset.tab === tab.id
      button.setAttribute('aria-selected', on)
      button.tabIndex = on ? 0 : -1
      if (on && focus) button.focus()
    }
    stage?.focus(tab.view)
    build()
  }
  async function wear(next) {
    flush()
    slot = next
    dialog.dataset.traveler = slot.id
    shown = readLook(slot.id)
    $('h2').textContent = slot.name
    for (const button of dialog.querySelectorAll('[data-slot]'))
      button.setAttribute('aria-pressed', button.dataset.slot === slot.id)
    build()
    if (stage) await stage.show(slot.id)
  }

  panel.oninput = ({ target }) => {
    const { slide, any } = target.dataset
    if (slide) put({ [slide]: target.value / 100 }, slide)
    else if (any) put({ [any]: target.value }, any)
  }
  panel.onchange = ({ target }) => {
    history[slot.id].group = undefined
    if (target.type !== 'radio') return
    const name = target.name.slice(5)
    put({ [name]: target.value === 'null' ? null : target.value })
  }
  panel.ondblclick = ({ target }) => {
    if (target.dataset.slide) put({ [target.dataset.slide]: 0 })
  }
  dialog.onclick = ({ target }) => {
    const button = target.closest('button')
    if (!button) return
    const { act, pose, turn } = button.dataset
    if (button.dataset.tab) choose(tabs.find((t) => t.id === button.dataset.tab))
    else if (button.dataset.slot) wear(slots.find((s) => s.id === button.dataset.slot))
    else if (turn) stage?.spin(+turn)
    else if (pose) {
      stage?.pose(pose)
      for (const b of dialog.querySelectorAll('[data-pose]'))
        b.setAttribute('aria-pressed', b === button)
    } else if (act === 'shuffle') put(randomLook())
    else if (act === 'reset') put({ ...original })
    else if (act === 'center') stage?.center()
    else if (act === 'undo' || act === 'redo') {
      const [from, to] = act === 'undo' ? [history, future] : [future, history]
      const last = from[slot.id].pop()
      if (!last) return
      to[slot.id].push({ ...readLook(slot.id), ...queued })
      history[slot.id].group = undefined
      queued = undefined
      setLook(slot.id, cleanLook(last), false)
      sync()
    } else if (act === 'cancel') cancel()
    else if (act === 'done') {
      flush()
      for (const s of slots) setLook(s.id, readLook(s.id))
      dialog.close()
      saved(slot.id)
    }
  }
  function cancel() {
    queued = undefined
    for (const s of slots) setLook(s.id, before[s.id], false)
    dialog.close()
  }
  $('nav').onkeydown = (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    choose(tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length], true)
  }
  // Movement and shortcut keys belong to the creator while it is open.
  dialog.onkeydown = (event) => {
    event.stopPropagation()
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault()
      $(event.shiftKey ? '[data-act=redo]' : '[data-act=undo]').click()
    }
  }
  dialog.oncancel = (event) => {
    event.preventDefault()
    cancel()
  }
  // Keep existing tiles while the renderer updates their material and shape.
  let shown = readLook(slot.id)
  const unlisten = onLook((changed, look) => {
    if (changed !== slot.id) return
    // Selecting an attachment doesn't invalidate every other model.
    const inputs = tab.id === 'extras' ? ['extraColor'] :
      tab.id === 'outfit' ? ['top', 'bottom', 'accent'] :
      tab.id === 'hair' ? ['skin', 'style', 'fringe', 'hair', 'tips', 'hairLength', 'hairVolume'] :
      ['skin', 'iris', 'irisRight', 'browColor', 'lips', 'markColor']
    if (inputs.some((k) => shown[k] !== look[k])) thumbnails()
    shown = look
  })
  dialog.onclose = () => {
    screen = undefined
    cancelAnimationFrame(drawing)
    unlisten()
    stage?.dispose()
    dialog.remove()
    back?.focus({ preventScroll: true })
  }
  document.body.append(dialog)
  choose(tab)
  wear(slot)
  dialog.showModal()
  $('[role=tab][aria-selected=true]').focus({ preventScroll: true })
  import('./creator-stage.js')
    .then(({ creatorStage }) =>
      creatorStage($('canvas'), {
        workshop: () => area.getBoundingClientRect(),
      }),
    )
    .then(async (ready) => {
      if (screen !== dialog) return ready.dispose()
      stage = ready
      stage.focus(tab.view)
      await stage.show(slot.id)
      thumbnails()
      dialog.classList.add('ready')
    })
    .catch((error) => {
      console.warn('Creator preview unavailable', error)
      if (screen === dialog)
        $('.status').textContent = 'The preview could not start. Your choices still save.'
    })
  return dialog
}
