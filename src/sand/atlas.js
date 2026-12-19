import { mapCamera } from '../leaf/cartography.js'
import { houses, destinations, annexes } from './route.js'
import { venues } from './districts.js'

export function atlas(jump, close) {
  const byId = (id) => document.getElementById(id)
  const modal = byId('atlas'),
    list = byId('destinations'),
    input = byId('find-site'),
    chart = byId('chart')
  modal.querySelector('small').textContent = 'LAND OF WIND'
  modal.querySelector('h2').textContent = 'Sunagakure'
  modal.querySelector('p').textContent =
    'Gold arrow • You     Red ring • Mission     Green • Visited     ◆ • Checkpoint'
  const fit = mapCamera(modal.querySelector('svg'))
  byId('forest-view').hidden = byId('village-view').hidden = true
  byId('close-map').onclick = close
  modal.oncancel = (e) => {
    e.preventDefault()
    close()
  }

  const point = (x, z) =>
    Math.hypot(x, z + 500) > 700 && (Math.abs(x) > 60 || z > 396)
      ? [83 + x * 0.04, -45 + (z + 500) * 0.04]
      : z < -75 || Math.abs(x) > 60
        ? [83 + x * 0.1, -45 + (z + 500) * 0.1]
        : z <= 51
          ? [x * 2 - 110, z * 2]
          : [185 + x * 1.5, (z - 220) * 0.63 - 30]
  const pin = (x, z, r, color) =>
    '<circle cx="' +
    x +
    '" cy="' +
    z +
    '" r="' +
    r +
    '" fill="' +
    color +
    '" stroke="#643621" stroke-width="1"/>'
  const base =
    '<rect x="-304" y="-174" width="608" height="288" fill="#b97c50"/><path d="M-228 -148H8V102H-228Z M177 -151H193V21H287V97H83V21H177Z" fill="#f7d192"/><path d="M-110 -65V102 M-148 -140V95 M-72 -140V95 M185 -150V48H237" fill="none" stroke="#fff0bc" stroke-width="9"/>' +
    pin(-110, -98, 26, '#c95231') +
    pin(83, -45, 59, '#f7d192') +
    destinations
      .slice(47, 107)
      .map(
        ([name, z, x], i) =>
          '<g data-pin="' +
          (47 + i) +
          '" style="cursor:pointer"><title>' +
          name +
          '</title>' +
          pin(
            ...point(x, z),
            i < 12 ? 3 : 1.3,
            i < 12 ? '#ac432b' : '#246b6b',
          ) +
          '</g>',
      )
      .join('') +
    houses
      .map((a) =>
        a.venue?.lot
          ? '<g style="cursor:pointer" data-pin="' +
            (13 + annexes.indexOf(a)) +
            '"><title>' +
            a.venue.name +
            '</title>' +
            pin(...point(a.x, a.z), a.r * 2, '#467c79') +
            '</g>'
          : pin(...point(a.x, a.z), a.r * 2, a.venue ? '#367777' : '#cf9961'),
      )
      .join('') +
    '<g font-size="10" fill="#fff4ce" text-anchor="middle"><text x="85" y="-124">12 wards</text><text x="85" y="-139">Capital</text><text x="239" y="80">Camp</text><text x="117" y="80">Ruins · Cave</text><text x="-267" y="-130">N ↑</text></g>'
  let previous = ''
  const rows = destinations.map(([name], i) => {
    const row = document.createElement('button')
    row.onclick = () => jump(i)
    list.append(row)
    return { row, name }
  })
  input.oninput = () => {
    for (const { name, row } of rows)
      row.hidden = !name.toLowerCase().includes(input.value.toLowerCase())
  }
  chart.onclick = (e) => {
    const id = e.target.closest('[data-pin]')?.dataset.pin
    if (id !== undefined) jump(Number(id))
  }
  byId('here').innerHTML =
    '<path d="M0 -11L6 6L0 3L-6 6Z" fill="#ffbc19" stroke="#3f2416" stroke-width="1.6"/>'
  return (open, districts, x, z, yaw, data) => {
    if (!open) {
      if (modal.open) modal.close()
      return
    }
    if (!modal.open) {
      document.exitPointerLock()
      modal.showModal()
      byId('close-map').focus()
      fit(false)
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
      data.checkpoint,
      data.visited.length,
    ].join()
    if (state === previous) return
    previous = state
    const target = [1, 6, 5, 7, -1, 6][data.stage]
    let markup = base
    rows.forEach(({ row, name }, i) => {
      const [, pz, px = 0] = destinations[i]
      const [cx, cy] = point(px, pz)
      const visited = data.visited.includes(venues[i - 5]?.id)
      const index = i < 5 ? i + 1 : i - 4
      row.textContent =
        (i === data.checkpoint ? '◆ ' : '') +
        (i < 13 ? index : '↳') +
        '   ' +
        name +
        (visited ? '  ✓' : '') +
        (i === target ? '  • Mission' : '')
      row.hidden = !name.toLowerCase().includes(input.value.toLowerCase())
      row.style.display = i >= 5 === districts ? '' : 'none'
      if (i >= 13) return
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
        '<circle cx="237" cy="48" r="12" stroke="#d53223" stroke-width="2" fill="none"/>'
    chart.innerHTML = markup
    byId('village-view').hidden = false
    byId('village-view').textContent = districts
      ? 'D • Main route'
      : 'D • Districts'
  }
}
