import {reliefChart} from './relief-chart.js'
import { portalPin } from '../portal-pin.js'
import { sandGate } from '../crossroads.js'
import { roads, center, dome, plazaRadius } from './basin.js'
import { mapCamera } from '../cartography.js'
import { destinations } from './route.js'
import { venues } from './districts.js'

export function atlas(jump, close, returnToGate) {
  const byId = (id) => document.getElementById(id)
  const modal = byId('atlas'),
    list = byId('destinations'),
    input = byId('find-site'),
    chart = byId('chart')
  modal.querySelector('small').textContent = 'LAND OF WIND'
  modal.querySelector('h2').textContent = 'Sunagakure'
  modal.querySelector('p').textContent =
    'Gold arrow • You     Red ring • Mission     Green • Visited     ◆ • Checkpoint'
  modal.classList.add('sand-chart')
  const portal = portalPin(sandGate, returnToGate)
  list.prepend(portal.button)
  const { fit, look } = mapCamera(byId('atlas-map'), (unitsPerPixel) => {
    portal.pin.setAttribute('transform', `translate(${point(sandGate.x, sandGate.z).join(' ')}) scale(${unitsPerPixel})`)
    byId('here').firstElementChild.setAttribute('transform', 'scale(' + 1.65 * unitsPerPixel + ')')
  })
  modal.querySelector('.atlas-keys span:nth-child(3)').lastChild.textContent =
    'Travel'
  byId('forest-view').hidden = byId('village-view').hidden = true
  byId('close-map').onclick = close
  modal.oncancel = (e) => {
    e.preventDefault()
    close()
  }

  const basin = (x, z) => [-125 + x * 0.205, -36 + (z - center) * 0.205]
  const point = (x, z) =>
    z > 51 && z < 399 && Math.abs(x) < 64
      ? [213 + x * 1.22, -126 + (z - 52) * 0.59]
      : Math.hypot(x, z - center) > 690
        ? [90 + x * 0.058, -39 + (z - center) * 0.058]
        : basin(x, z)
  const pin = (x, z, r, color) =>
    '<circle cx="' +
    x +
    '" cy="' +
    z +
    '" r="' +
    r +
    '" fill="' +
    color +
    '" stroke="#643621" stroke-width=".58"/>'
  const base =
    reliefChart(basin) +
    roads
      .map(
        (trail) =>
          '<polyline fill="none" stroke="#fff0bc" stroke-width="' +
          (trail.kind === 'primary' ? 4.1 : trail.width * 0.35) +
          '" points="' +
          trail.map(([x, z]) => basin(x, z).join(',')).join(' ') +
          '"/>',
      )
      .join('') +
    pin(...basin(dome.x, dome.z), plazaRadius * 0.205, '#ffeabc') +
    pin(...basin(dome.x, dome.z), dome.r * 0.205, '#953d2f') +
    '<path d="M213 -126V74M213 57H256 M213 57H145" fill="none" stroke="#ffe3ac" stroke-width="9"/>' +
    destinations
      .map(([name, z, x = 0], i) =>
        i < 13
          ? ''
          : '<g style="cursor:pointer" data-pin="' +
            i +
            '"><title>' +
            name +
            '</title>' +
            pin(
              ...point(x, z),
              i >= 47 && i < 59 ? 3.15 : 1.48,
              i >= 47 && i < 59 ? '#b54124' : '#276c68',
            ) +
            '</g>',
      )
      .join('') +
    '<g font-size="10" class="pass-label" text-anchor="middle"><text x="213" y="-143">South pass</text><text x="258" y="86">Camp</text><text x="139" y="86">Ruins · Cave</text><text x="79" y="-145">Desert</text><text x="-270" y="-133">N ↑</text></g>'
  let previous = ''
  const rows = destinations.map(([name], i) => {
    const row = document.createElement('button')
    row.onclick = () => jump(i)
    list.append(row)
    return { row, name }
  })
  let districtList = false
  function filter() {
    const term = input.value.trim().toLowerCase()
    portal.button.hidden = !portal.tags.includes(term)
    let count = portal.button.hidden ? 0 : 1
    rows.forEach(({ row, name }, i) => {
      row.hidden = term
        ? !name.toLowerCase().includes(term)
        : i >= 5 !== districtList
      if (!row.hidden) count++
    })
    byId('no-match').hidden = count !== 0
    list.scrollTop = 0
  }
  input.oninput = filter
  chart.onclick = (e) => {
    const id = e.target.closest('[data-pin]')?.dataset.pin
    if (id !== undefined) jump(Number(id))
  }
  byId('here').innerHTML =
    '<path d="M0 -11L6 6L0 3L-6 6Z" fill="#ffbc19" stroke="#3f2416" stroke-width="1.6"/>'
  return (open, districts, x, z, yaw, data, objective) => {
    if (!open) {
      if (modal.open) modal.close()
      return
    }
    if (!modal.open) {
      document.exitPointerLock()
      modal.showModal()
      byId('close-map').focus()
      fit(false)
      byId('map-here').onclick = () => look(...point(x, z), 2.4)
      previous = ''
      input.value = ''
    }
    byId('here').setAttribute(
      'transform',
      'translate(' +
        point(x, z).join(' ') +
        ') rotate(' +
        (-yaw * 180) / Math.PI +
        ')',
    )
    const state = [
      districts,
      data.stage,
      objective,
      data.checkpoint,
      data.visited.length,
    ].join()
    if (state === previous) return
    previous = state
    const target = objective ?? [1, 6, 5, 7, -1, 6][data.stage]
    let markup = base
    rows.forEach(({ row, name }, i) => {
      const [, pz, px = 0] = destinations[i]
      const [cx, cy] = i > 0 && i < 5 ? [43, -5 - i * 23] : point(px, pz)
      if (!districts && i > 0 && i < 5)
        markup +=
          '<path stroke="#915839" fill="none" d="M' +
          point(px, pz).join(' ') +
          ' L' +
          cx +
          ' ' +
          cy +
          '"/><text x="55" y="' +
          (cy + 3) +
          '" fill="#fff1cc" font-size="9">' +
          name +
          '</text>'
      const visited = data.visited.includes(venues[i - 5]?.id)
      const index = i < 5 ? i + 1 : i - 4
      row.textContent =
        (i === data.checkpoint ? '◆ ' : '') +
        (i < 13 ? index : '↳') +
        '   ' +
        name +
        (visited ? '  ✓' : '') +
        (i === target ? '  • Mission' : '')

      if (i >= 13 || i >= 5 !== districts) return
      markup +=
        '<g style="cursor:pointer" data-pin="' +
        i +
        '">' +
        pin(cx, cy, 7, visited ? '#247045' : i >= 5 ? '#175364' : '#703525') +
        '<text x="' +
        cx +
        '" y="' +
        (cy + 3) +
        '" fill="white" text-anchor="middle" font-size="9">' +
        index +
        '</text></g>'
      if (i === target)
        markup +=
          '<circle cx="' +
          cx +
          '" cy="' +
          cy +
          '" r="11" fill="none" stroke="#e0391d" stroke-width="2"/>'
    })
    if (target === -1)
      markup +=
        '<circle cx="256" cy="57" r="12" stroke="#d53223" stroke-width="2" fill="none"/>'
    if (districtList !== districts) input.value = ''
    districtList = districts
    filter()
    chart.innerHTML = markup
    chart.append(portal.pin)
    byId('village-view').hidden = false
    byId('village-view').textContent = districts
      ? 'D • Main route'
      : 'D • Districts'
  }
}
