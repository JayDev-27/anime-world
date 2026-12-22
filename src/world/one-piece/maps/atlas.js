import { onRealmExit, listenRealm } from '../../../shared/realm-life.js'
import { charts, destinations, initialChart, fit, project, bearing, zoom } from './chart.js'
import { drawChart } from './cartography.js'
import './atlas.css'

export function seaAtlas(button, read, visit, reset) {
  const modal = document.createElement('dialog')
  modal.id = 'sea-atlas'
  modal.setAttribute('aria-labelledby', 'atlas-title')
  modal.innerHTML = `<div class="atlas-top"><div><small>REALM 02 &nbsp; / &nbsp; GRAND LINE</small><h2 id="atlas-title">Nautical Chart</h2></div>
 <div class="atlas-tabs">${charts.map((c) => '<button>' + c.name + '</button>').join('')}</div>
 <button class="atlas-close" aria-label="Close map" title="Close map (M or Escape)">×</button></div>
 <div class="atlas-map"><canvas tabindex="0" aria-label="Nautical chart. Arrows select a landmark. Plus and minus zoom. Enter visits the selection."></canvas>
 <div class="atlas-tools"><button title="Locate traveler" aria-label="Locate traveler">◎</button><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Fit chart" title="Fit chart">⛶</button></div></div>
 <div class="atlas-side"><div class="atlas-location"></div>
 <input type="search" aria-label="Find a landmark" placeholder="Find a landmark">
 <div class="atlas-list" aria-label="Landmarks"></div>
 <div class="atlas-actions"><div class="atlas-note" aria-live="polite"></div>
 <button class="atlas-visit"></button><button class="atlas-back">Return to previous position</button></div></div>
 <div class="atlas-key"><span>➤ &nbsp;You</span><span>◉ &nbsp;Portal</span><span>● &nbsp;Landmark</span><span>Drag to pan &nbsp; · &nbsp; Scroll to zoom &nbsp; · &nbsp; M to close</span></div>`
  const get = (s) => modal.querySelector(s)
  const canvas = get('canvas'),
    ctx = canvas.getContext('2d'),
    list = get('.atlas-list'),
    search = get('input')
  const go = get('.atlas-visit'),
    back = get('.atlas-back'),
    tabs = [...modal.querySelectorAll('.atlas-tabs button')]
  const [locate, plus, minus, home] = modal.querySelectorAll('.atlas-tools button')
  let player,
    region,
    view,
    selected,
    pins,
    hits = [],
    ticket = 0,
    previous = null
  function paint() {
    if (!modal.open || ticket) return
    ticket = requestAnimationFrame(() => {
      ticket = 0
      if (!modal.open) return
      const dpr = Math.min(2, devicePixelRatio)
      const w = Math.round(view.width * dpr),
        h = Math.round(view.height * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      hits = drawChart(ctx, view, player, pins, selected)
    })
  }
  function fitView() {
    view = fit(
      charts[region],
      canvas.clientWidth,
      canvas.clientHeight,
      region === 2 ? player : undefined,
    )
    paint()
  }
  function choose(pin, recenter = true) {
    selected = pin
    const note = get('.atlas-note')
    note.textContent =
      player.lock ||
      (!pin
        ? 'No matching landmarks'
        : !pin.landing
          ? 'Enter the ocean through a realm portal.'
          : pin.kind + '  ·  ' + distance(pin) + ' m away')
    go.textContent = player.lock ? 'Resume journey' : pin ? 'Visit ' + pin.name : 'Visit'
    if (pin && !pin.landing && !player.lock) go.textContent = 'Portal access only'
    go.disabled = !player.lock && !pin?.landing
    back.hidden = !previous || !!player.lock
    for (const [i, b] of [...list.children].entries()) {
      b.setAttribute('aria-pressed', String(pins[i] === pin))
      if (pins[i] === pin) b.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    if (pin && recenter) {
      const { x, y } = project(view, pin)
      if (x < 65 || x > view.width - 65 || y < 65 || y > view.height - 65) {
        view.x = pin.x
        view.z = pin.z
      }
    }
    paint()
  }
  function distance(pin) {
    return Math.round(Math.hypot(pin.x - player.x, pin.z - player.z))
  }
  function populate() {
    pins = destinations.filter(
      (p) =>
        (region === 2 || p.stop === region) &&
        (p.name + ' ' + p.kind).toLowerCase().includes(search.value.trim().toLowerCase()),
    )
    list.replaceChildren()
    for (const p of pins) {
      const b = document.createElement('button')
      b.innerHTML =
        '<i>' +
        (p.kind === 'Portal'
          ? '◉'
          : p.kind === 'Station'
            ? '▤'
            : p.kind === 'Rescue'
              ? '⚓'
              : '✦') +
        '</i><span>' +
        p.name +
        '</span><em>' +
        distance(p) +
        ' m</em>'
      b.onclick = () => choose(p)
      list.append(b)
    }
    const closest = [...pins].sort((a, b) => distance(a) - distance(b))[0]
    choose(closest, !!search.value)
  }
  function show(i) {
    region = i
    tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    search.value = ''
    fitView()
    populate()
  }
  function open() {
    if (
      document.querySelector('dialog[open], #seaway.in-conversation, #crossing-veil:not(.arrive)')
    )
      return
    reset()
    player = read()
    if (!modal.isConnected) document.body.append(modal)
    get('.atlas-location').textContent =
      '➤  ' + player.label + '   ·   ' + bearing(player.yaw) + '°'
    modal.showModal()
    show(initialChart(player))
    canvas.focus({ preventScroll: true })
  }
  function close() {
    modal.close()
    reset()
    // A restored button focus would turn the next Space jump into a click.
    if (document.activeElement === button) button.blur()
  }
  function travel(returning) {
    if (player.lock) {
      close()
      return
    }
    const target = returning ? previous : selected
    if (!target?.landing || read().lock) return
    previous = returning
      ? null
      : {
          stop: player.stop,
          landing: { x: player.x, z: player.z, yaw: player.look, pitch: player.pitch },
        }
    close()
    visit(target)
  }
  go.onclick = () => travel(false)
  back.onclick = () => travel(true)
  button.onclick = open
  get('.atlas-close').onclick = close
  modal.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  search.oninput = populate
  tabs.forEach((b, i) => (b.onclick = () => show(i)))
  locate.onclick = () => {
    show(initialChart(player))
    view.x = player.x
    view.z = player.z
    view.scale = Math.max(view.scale, 2)
    paint()
  }
  home.onclick = fitView
  function magnify(r, x, y) {
    zoom(view, r, x, y)
    paint()
  }
  plus.onclick = () => magnify(1.5)
  minus.onclick = () => magnify(1 / 1.5)
  canvas.onwheel = (e) => {
    e.preventDefault()
    magnify(Math.exp(-Math.sign(e.deltaY) * 0.22), e.offsetX, e.offsetY)
  }
  let drag = null,
    pinch = null
  function span() {
    return Math.max(1, Math.hypot(pinch.x - drag.fingerX, pinch.y - drag.fingerY))
  }
  canvas.onpointerdown = (e) => {
    if (pinch) return
    canvas.setPointerCapture(e.pointerId)
    if (drag) {
      drag.moved = true
      pinch = { id: e.pointerId, x: e.clientX, y: e.clientY }
      return
    }
    drag = {
      id: e.pointerId,
      fingerX: e.clientX,
      fingerY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      u: view.x,
      v: view.z,
      moved: false,
    }
  }
  canvas.onpointermove = (e) => {
    if (pinch) {
      const previous = span()
      if (e.pointerId === drag.id) {
        drag.fingerX = e.clientX
        drag.fingerY = e.clientY
      } else if (e.pointerId === pinch.id) {
        pinch.x = e.clientX
        pinch.y = e.clientY
      } else return
      const rect = canvas.getBoundingClientRect()
      magnify(
        span() / previous,
        (pinch.x + drag.fingerX) / 2 - rect.left,
        (pinch.y + drag.fingerY) / 2 - rect.top,
      )
      return
    }
    if (drag?.id !== e.pointerId) return
    drag.fingerX = e.clientX
    drag.fingerY = e.clientY
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (Math.hypot(dx, dy) > 4) drag.moved = true
    if (!drag.moved) return
    view.x = Math.min(1250, Math.max(-700, drag.u - dx / view.scale))
    view.z = Math.min(420, Math.max(-925, drag.v - dy / view.scale))
    paint()
  }
  canvas.onlostpointercapture = () => {
    pinch = drag = null
  }
  canvas.onpointerup = (e) => {
    if (drag?.id !== e.pointerId || drag.moved) return
    const x = e.offsetX,
      y = e.offsetY
    const dist = (h) => Math.hypot(h.x - x, h.y - y)
    const hit =
      hits.find(({ rect: r }) => r && x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) ||
      hits.filter((h) => dist(h) < 17).sort((a, b) => dist(a) - dist(b))[0]
    if (hit) choose(hit.pin)
  }
  listenRealm(
    'keydown',
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.code === 'KeyM' && e.target !== search) {
        if (!e.repeat) {
          if (modal.open) close()
          else open()
        }
        e.preventDefault()
        return
      }
      if (!modal.open) return
      // Keep a confirming Enter inside this dialog even after it closes.
      e.stopImmediatePropagation()
      if (e.code === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.target === search && e.code !== 'ArrowDown' && e.code !== 'Enter') return
      if (e.key === '+' || e.key === '=') magnify(1.5)
      else if (e.key === '-') magnify(1 / 1.5)
      else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight')
        show((region + (e.code === 'ArrowLeft' ? 2 : 1)) % 3)
      else if ((e.code === 'ArrowDown' || e.code === 'ArrowUp') && pins.length) {
        choose(
          pins[
            (pins.indexOf(selected) + (e.code === 'ArrowDown' ? 1 : -1) + pins.length) % pins.length
          ],
        )
        canvas.focus({ preventScroll: true })
      } else if (e.code === 'Enter' && (e.target === canvas || e.target === search)) travel(false)
      else return
      e.preventDefault()
    },
    true,
  )
  const observer = new ResizeObserver(() => {
    if (modal.open) fitView()
  })
  observer.observe(canvas)
  onRealmExit(()=>{observer.disconnect();cancelAnimationFrame(ticket)})
  return modal
}
