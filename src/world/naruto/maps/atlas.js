import { pinGroups, expandGroup } from './pin-layout.ts'
import { chartInks, relief, roof } from './relief.ts'
import { portalPin } from './portal-pin.js'
import { leafGate } from './crossroads.js'
import { woods, streets, annotations, mapCamera } from './cartography.js'
import { southTrack, crossings, exam, stream, trail } from './exam-ground.js'
import { buildings, sites, bridges, gardenLots } from './city.js'
import { categories, category, describe, regionName, outside, distanceLabel } from './legend.js'

const ns = 'http://www.w3.org/2000/svg'

// Patterns and pin icons live in an always-rendered SVG: a closed dialog is
// display:none, and paint servers inside it would not resolve for the minimap.
function definitions() {
  if (document.getElementById('atlas-defs')) return
  const svg = document.createElementNS(ns, 'svg')
  svg.id = 'atlas-defs'
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'
  svg.innerHTML = `<defs>${chartInks}
    <pattern id="map-grass" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <rect width="9" height="9" fill="#55795a"/>
      <path d="M1 2h1.6M5.5 6.5h1.4M6 1.5h.9M2 7h.8" stroke="#6f9468" stroke-width=".9" stroke-linecap="round"/>
      <path d="M3.4 4.4h1M7.8 3.8h.7" stroke="#476a4e" stroke-width=".8" stroke-linecap="round"/>
    </pattern>
    <linearGradient id="map-water" x2="0" y2="1">
      <stop offset="0" stop-color="#67d4bb"/><stop offset="1" stop-color="#3092a0"/>
    </linearGradient>
    <radialGradient id="map-glow">
      <stop offset="0" stop-color="#bff7ef" stop-opacity=".85"/>
      <stop offset="1" stop-color="#7be3da" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="map-cone" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#fffaf0" stop-opacity=".95"/>
      <stop offset=".55" stop-color="#fff2cf" stop-opacity=".45"/>
      <stop offset="1" stop-color="#fff2cf" stop-opacity="0"/>
    </linearGradient>
    ${categories
      .map(
        (c) =>
          `<symbol id="icon-${c.id}" viewBox="-12 -12 24 24"><path d="${c.icon}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></symbol>`,
      )
      .join('')}
  </defs>`
  document.body.prepend(svg)
}

function pinShape(c) {
  // Waypoints stand as a lit diamond; every other place is a teardrop pin
  // whose point marks the spot. Drawn in screen pixels, then counter-scaled.
  if (c.id === 'waypoint')
    return `<ellipse class="pin-shadow" cy="1.5" rx="9" ry="3.2"/>
      <circle class="pin-aura" cy="-14" r="20" fill="url(#map-glow)"/>
      <path class="pin-body" d="M0-31L11-15 0 1-11-15Z" fill="${c.color}"/>
      <path d="M0-31L11-15 0-13Z" fill="#fff" opacity=".28"/>
      <path class="pin-rim" d="M0-31L11-15 0 1-11-15Z"/>
      <use href="#icon-${c.id}" x="-7" y="-22" width="14" height="14" color="#14302f"/>`
  return `<ellipse class="pin-shadow" cy="1.5" rx="8" ry="3"/>
    <path class="pin-body" d="M0 0C-3-6-13-11-13-21A13 13 0 1 1 13-21C13-11 3-6 0 0Z" fill="${c.color}"/>
    <circle cx="0" cy="-21" r="9.6" fill="#1b2430"/>
    <path class="pin-rim" d="M0 0C-3-6-13-11-13-21A13 13 0 1 1 13-21C13-11 3-6 0 0Z"/>
    <use href="#icon-${c.id}" x="-8" y="-29" width="16" height="16" color="${c.color}"/>`
}

export function atlas(jump, returnToGate) {
  definitions()
  const get = (id) => document.getElementById(id)
  const modal = get('atlas'),
    svg = get('atlas-map'),
    chart = get('chart'),
    pinLayer = get('pins'),
    list = get('destinations'),
    search = get('find-site'),
    card = get('pin-card'),
    here = get('here')
  const normalize = (value) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const rows = []
  const hidden = new Set()
  function filter() {
    const query = normalize(search.value.trim())
    for (const { row, tags, cat } of rows) row.hidden = !tags.includes(query) || hidden.has(cat)
    get('no-match').hidden = rows.some(({ row }) => !row.hidden)
    if (chosen && rows.some(({ id, row }) => id === chosen.id && row.hidden)) select(null)
    else arrange()
  }
  search.oninput = filter
  const icon = document.querySelector('.map')
  const mini = get('mini')
  let unit = 1,
    player = { x: 0, z: 0 },
    yaw = 0
  const marks = []
  let zoom = 1
  function arrange() {
    const query = normalize(search.value.trim())
    const visible = []
    for (const mark of marks) {
      const { g, site, tags } = mark
      g.classList.remove('absorbed', 'cluster')
      mark.members = null
      const matches = !query || tags.includes(query)
      g.classList.toggle('unmatched', !matches)
      if (site && matches && !g.classList.contains('filtered')) visible.push(mark)
    }
    if (chosen) visible.sort((a, b) => Number(b.site === chosen) - Number(a.site === chosen))
    const groups = pinGroups(visible, unit, zoom)
    for (const { anchor, members } of groups) {
      const { g, site } = anchor
      const stacked = members.length > 1 && chosen !== site
      if (stacked) {
        g.classList.add('cluster')
        g.querySelector('.pin-amount').textContent = String(members.length)
        anchor.members = members
        for (const other of members.slice(1)) other.g.classList.add('absorbed')
      }
      const label = stacked ? 'Zoom to ' + members.length + ' places near ' + site.name : site.name
      g.setAttribute('aria-label', label)
      g.querySelector('title').textContent = label
    }
  }
  // The player marker follows every move, even with the map closed, so it
  // also serves as the traveler's recorded map position.
  const mark = () =>
    here.setAttribute(
      'transform',
      `translate(${player.x} ${player.z}) rotate(${((-yaw * 180) / Math.PI).toFixed(1)}) scale(${unit.toFixed(4)})`,
    )
  function place() {
    for (const { g, x, z } of marks)
      g.setAttribute('transform', `translate(${x} ${z}) scale(${unit.toFixed(4)})`)
    mark()
    svg.style.setProperty('--unit', unit.toFixed(4))
  }
  const view = mapCamera(svg, (perPixel, level) => {
    if (unit === perPixel && zoom === level && svg.style.getPropertyValue('--unit')) return
    unit = perPixel
    zoom = level
    place()
    arrange()
  })
  const layer = buildings
    .map(
      (a) =>
        `<rect class="lot-shadow" x="${a.x - a.w / 2 + 1.1}" y="${a.z - a.d / 2 + 1.5}" width="${a.w}" height="${a.d}" rx="${a.round ? a.w / 2 : 0.9}"/>` +
        `<rect data-lot="${a.id}" x="${a.x - a.w / 2}" y="${a.z - a.d / 2}" width="${a.w}" height="${a.d}" rx="${a.round ? a.w / 2 : 0.9}" fill="${a.landmark ? '#b4553a' : a.round ? '#6a8c84' : '#b5835a'}" stroke="#5d4434" stroke-width=".65"><title>${a.name}</title></rect>`,
    )
    .join('')
  const line = (n, point) =>
    Array.from({ length: n }, (_, i) =>
      point(i)
        .map((v) => v.toFixed(1))
        .join(','),
    ).join(' ')
  const water = line(88, (i) => [46 + 2 * i, stream(46 + 2 * i)])
  const road = line(40, (i) => [trail(79 + 2 * i), 79 + 2 * i])
  const southernPath = line(100, (i) => [southTrack(64 + i * 2.4), 64 + i * 2.4])
  const land = `@RELIEF@
  <circle cx="${exam.x}" cy="${exam.z}" r="${exam.r}" fill="#709d64" stroke="#ebcd83" stroke-width="2.2" stroke-dasharray="2.3 1.34"/>
  @TREES@
  <polyline points="${southernPath}" fill="none" stroke="#ecd599" stroke-width="4"/>
  <path d="M-286 69.5H286" stroke="#ecd599" stroke-width="4"/>
  <circle cx="133" cy="181" r="111" fill="none" stroke="#c8b579" stroke-width="3"/>
  <circle cx="133" cy="181" r="51" fill="none" stroke="#dabc80" stroke-width="3"/>
  <circle cx="133" cy="181" r="20" fill="#c5a56c"/>
  <polyline points="${road}" fill="none" stroke="#edcc91" stroke-width="4"/>
  <polyline points="${southernPath}" fill="none" stroke="#fff6b8" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="1 4"/>
  <polyline points="${road}" fill="none" stroke="#fff6bc" stroke-width="1.55" stroke-linecap="round" stroke-dasharray="1 4"/>
  <path d="M133 176V255 M76 184V246 M191 184V246" stroke="#dabc80" stroke-width="4"/>
  <polyline points="${water}" fill="none" stroke="#e6d492" stroke-linejoin="round" stroke-width="14" opacity=".95"/>
  <polyline points="${water}" fill="none" stroke="#416458" stroke-width="11.4" stroke-linejoin="round"/>
  <polyline points="${water}" fill="none" stroke="#99e5c6" stroke-width="9.9" stroke-linejoin="round"/>
  <polyline points="${water}" fill="none" stroke="url(#map-water)" stroke-width="7.8" stroke-linejoin="round"/>
  <polyline points="${water}" fill="none" stroke="#c9f0e6" stroke-width=".8" stroke-dasharray="5 9" opacity=".8"/>
  ${crossings.map((x) => `<path d="M${x} ${stream(x) - 6}v12" stroke="#864128" stroke-width="4"/>`).join('')}
  <path d="M133 69V86" stroke="#e8ca8c" stroke-width="7"/>
  ${streets()}
  ${gardenLots.map(({ x, z }) => `<circle cx="${x}" cy="${z}" r="6.3" fill="#809757" stroke="#678650" stroke-width="1.2"/>`).join('')}
  ${bridges.map((z) => `<path d="M93 ${z}h14" stroke="#9e502f" stroke-width="5"/>`).join('')}
  <rect x="-180" y="-23" width="60" height="69" rx="14" fill="#889953"/>
  <circle cx="150" cy="13" r="21.4" fill="#bdbd79" stroke="#9c6a50" stroke-width="6"/>
  <rect x="-9" y="52" width="18" height="5" fill="#395e4c"/>@LOTS@`
  mini.innerHTML = land
    .replace('@TREES@', '')
    .replace(
      '@RELIEF@',
      '<rect x="-600" y="-340" width="1200" height="940" fill="url(#map-grass)"/>',
    )
    .replace('@LOTS@', layer)
  chart.innerHTML =
    land
      .replace('@TREES@', woods())
      .replace('@RELIEF@', relief())
      .replace('@LOTS@', buildings.map(roof).join('')) + annotations()
  for (const a of buildings) {
    chart.querySelector('[data-lot="' + a.id + '"]').onclick = () => {
      modal.close()
      jump(a, true)
    }
  }

  // Detail card for the chosen pin.
  let chosen = null
  const pins = new Map()
  function select(a) {
    pins.get(chosen?.id)?.classList.remove('selected')
    chosen = a
    arrange()
    if (!a) {
      card.hidden = true
      return
    }
    const c = category(a.kind)
    pins.get(a.id)?.classList.add('selected')
    card.style.setProperty('--accent', c.color)
    card.querySelector('use').setAttribute('href', '#icon-' + c.id)
    get('pin-kind').textContent = c.name
    get('pin-name').textContent = a.name
    get('pin-text').textContent = describe(a)
    get('pin-distance').textContent = distanceLabel(player, a)
    get('pin-region').textContent = regionName(a)
    get('map-door').hidden = a.kind === 'open'
    get('map-door').textContent = 'Enter ' + a.name
    card.hidden = false
  }
  function go(a, door = false) {
    modal.close()
    select(null)
    jump(a, door)
  }
  get('map-travel').onclick = () => chosen && go(chosen)
  get('map-door').onclick = () => chosen && go(chosen, true)
  get('pin-close').onclick = () => select(null)
  modal.addEventListener('keydown', (e) => {
    if (e.code === 'KeyF' && chosen && e.target !== search) {
      e.preventDefault()
      go(chosen)
    }
  })
  // Selecting the dark map, not a pin or roof, clears the card.
  svg.addEventListener('click', (e) => {
    if (!e.target.closest('.pin, [data-lot]')) select(null)
  })

  // Category filters.
  const filters = get('map-filters')
  for (const c of categories) {
    const count = sites.filter((a) => category(a.kind) === c).length
    if (!count) continue
    const chip = document.createElement('button')
    chip.dataset.filter = c.id
    chip.setAttribute('aria-pressed', 'true')
    chip.style.setProperty('--accent', c.color)
    chip.innerHTML = `<svg viewBox="-12 -12 24 24" aria-hidden="true"><use href="#icon-${c.id}" x="-12" y="-12" width="24" height="24"/></svg><span>${c.name}</span><b>${count}</b>`
    chip.onclick = () => {
      const on = hidden.has(c.id)
      if (on) hidden.delete(c.id)
      else hidden.add(c.id)
      chip.setAttribute('aria-pressed', String(on))
      for (const [id, g] of pins) {
        const a = sites.find((s) => s.id === id)
        g.classList.toggle('filtered', hidden.has(category(a.kind).id))
      }
      filter()
    }
    filters.append(chip)
  }

  let inForest = false
  const village = get('village-view')
  const forest = get('forest-view')
  // Saved campaigns use the dispatch in the journal.
  const sand = document.createElement('button')
  sand.textContent = 'Hidden Sand ↗'
  sand.onclick = () => location.assign('?realm=sand')
  forest.after(sand)
  function page(inWoods) {
    sand.hidden = !!document.body.dataset.traveler
    select(null)
    const local = rows.filter((r) => r.outside === inWoods).map((r) => r.row)
    list.prepend(portalRow, ...local)
    list.scrollTop = 0
    view.fit(inWoods)
    forest.setAttribute('aria-pressed', String(inWoods))
    village.setAttribute('aria-pressed', String(!inWoods))
    get('atlas-title').textContent = inWoods ? 'Forest of Death' : 'Village map'
    get('atlas-count').textContent =
      sites.filter((a) => outside(a) === inWoods).length + ' places marked'
  }
  forest.onclick = () => page(true)
  village.onclick = () => page(false)
  get('map-here').onclick = () => view.look(player.x, player.z, 2.6)
  function open() {
    if (modal.open) {
      modal.close()
      return
    }
    search.value = ''
    select(null)
    filter()
    if (document.pointerLockElement) document.exitPointerLock()
    modal.showModal()
    get('close-map').focus()
    page(inForest)
    list.scrollTop = 0
  }
  modal.addEventListener('close', () => select(null))
  function item(a, cat) {
    const row = document.createElement('div')
    rows.push({
      id: a.id,
      row,
      cat,
      outside: outside(a),
      tags: normalize(a.name + ' ' + a.id + ' ' + a.kind),
    })
    list.append(row)
    if (a.kind !== 'open') {
      const door = document.createElement('button')
      door.dataset.door = a.id
      door.textContent = 'Door'
      door.setAttribute('aria-label', 'Door to ' + a.name)
      door.onclick = () => go(a, true)
      row.append(door)
    }
    return row
  }
  const swatch = (c) =>
    `<i style="--accent:${c.color}"><svg viewBox="-12 -12 24 24" aria-hidden="true"><use href="#icon-${c.id}" x="-12" y="-12" width="24" height="24"/></svg></i>`
  for (const a of sites) {
    const c = category(a.kind)
    const btn = document.createElement('button')
    btn.dataset.site = a.id
    btn.innerHTML = swatch(c) + '<span>' + a.name + '</span>'
    btn.title = 'Travel to ' + a.name
    const pin = document.createElementNS(ns, 'g')
    pin.classList.add('pin', 'pin-' + c.id)
    pin.dataset.pin = a.id
    pin.setAttribute('role', 'button')
    pin.setAttribute('aria-label', a.name)
    pin.innerHTML = `<g class="pin-art">${pinShape(c)}
        <g class="pin-count" aria-hidden="true">
          <circle cx="11" cy="-31" r="9"/>
          <text class="pin-amount" x="11" y="-27" text-anchor="middle"></text>
        </g>
      </g><title>${a.name}</title>`
    pins.set(a.id, pin)
    const mark = {
      g: pin,
      x: a.x,
      z: a.z,
      site: a,
      tags: normalize(a.name + ' ' + a.id + ' ' + a.kind),
    }
    marks.push(mark)
    pin.setAttribute('tabindex', '0')
    pin.onkeydown = (e) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault()
        e.stopPropagation()
        pin.onclick(e)
      }
    }
    btn.onclick = () => go(a)
    pin.onclick = (e) => {
      e.stopPropagation()
      if (mark.members) {
        const target = expandGroup(mark.members, zoom)
        select(null)
        view.look(...target)
        if (document.activeElement === pin) svg.focus({ preventScroll: true })
        return
      }
      select(a)
    }
    pin.onmouseenter = () => {
      btn.classList.add('active')
      btn.scrollIntoView({ block: 'nearest' })
    }
    pin.onmouseleave = () => btn.classList.remove('active')
    btn.onmouseenter = btn.onfocus = () => pin.classList.add('active')
    btn.onmouseleave = btn.onblur = () => pin.classList.remove('active')
    pin.onfocus = () => {
      const r = pin.getBoundingClientRect()
      const index = get('location-index')
      const margin = index.hidden ? 0 : index.getBoundingClientRect().right
      if (
        r.left < Math.min(margin, innerWidth * 0.48) ||
        r.right > innerWidth - 48 ||
        r.top < 84 ||
        r.bottom > innerHeight - 38
      )
        view.look(a.x, a.z)
    }
    item(a, c.id).prepend(btn)
    pinLayer.append(pin)
  }
  // Southern pins draw over northern ones, as a painted map would.
  for (const pin of [...pinLayer.children].sort(
    (p, q) =>
      sites.find((a) => a.id === p.dataset.pin).z - sites.find((a) => a.id === q.dataset.pin).z,
  ))
    pinLayer.append(pin)
  for (const a of buildings
    .filter((a) => !a.landmark)
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const c = category(a.kind)
    const row = item(a, c.id)
    const btn = document.createElement('button')
    btn.innerHTML = swatch(c) + '<span>' + a.name + '</span>'
    btn.onclick = () => go(a)
    row.prepend(btn)
  }
  const { button, pin, tags } = portalPin(leafGate, () => {
    modal.close()
    returnToGate()
  })
  const portalRow = document.createElement('div')
  portalRow.append(button)
  rows.push({ row: portalRow, tags })
  marks.push({ g: pin, x: leafGate.x, z: leafGate.z, tags })
  pinLayer.append(pin)
  icon.onclick = open
  icon.onkeydown = (e) => {
    if (['Enter', ' '].includes(e.key)) open()
  }
  get('close-map').onclick = open
  return {
    open,
    modal,
    move(x, z) {
      if (player.x === x && player.z === z) return
      inForest = z > 77
      player = { x, z }
      mini.setAttribute('transform', `translate(${-x * 0.84} ${-z * 0.84}) scale(.84)`)
      mark()
    },
    face(angle) {
      if (angle === yaw) return
      yaw = angle
      mark()
    },
  }
}
