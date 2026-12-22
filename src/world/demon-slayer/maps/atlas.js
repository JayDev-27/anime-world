import { buildings, elevation, river, stops, trail } from './route.js'
import { shrine } from './shrine.js'

const half = 210
export function chartPoint(x, z) {
  return [50 + (50 * x) / half, 50 + (50 * z) / half]
}
export function nearestStop(x, z) {
  const range = ([, , a, b]) => (x - a) ** 2 + (z - b) ** 2
  return stops.reduce((a, b) => (range(a) <= range(b) ? a : b))
}

// Relief comes from the same metre grid as the walking surface. Paint it once.
function draw(canvas) {
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  ctx.translate(half, half)
  // Paint one metre per sample. Contour bands and slopes come from the
  // walkable height field, including the low saddle at the river crossing.
  const paper = document.createElement('canvas')
  paper.width = paper.height = half * 2
  const paperContext = paper.getContext('2d')
  const pixels = paperContext.createImageData(paper.width, paper.height)
  const ramp = [
    [139, 181, 105],
    [80, 139, 91],
    [80, 127, 86],
    [147, 159, 88],
    [194, 167, 106],
    [213, 188, 134],
    [227, 202, 147],
  ]
  for (let z = -half; z < half; z++) {
    for (let x = -half; x < half; x++) {
      const h = elevation(x, z),
        left = elevation(x - 1, z),
        above = elevation(x, z - 1)
      const index = ((z + half) * half * 2 + x + half) * 4
      const tone = ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(h / 17)))]
      const steep = Math.hypot(h - left, h - above)
      const contour =
        Math.floor(left / 10) !== Math.floor(h / 10) ||
        Math.floor(above / 10) !== Math.floor(h / 10)
      const grain = 4 * Math.sin(x * 2.67 + z * 1.86) + 2.7 * Math.sin(z * 0.2 + x * 0.49)
      const sun = Math.max(-33, Math.min(31, (h - left + h - above) * 16))
      const value = sun + grain - (contour ? 24 : 0)
      for (let i = 0; i < 3; i++)
        pixels.data[index + i] = (steep > 1.08 ? [167, 129, 88][i] : tone[i]) + value
      pixels.data[index + 3] = 255
    }
  }
  paperContext.putImageData(pixels, 0, 0)
  ctx.drawImage(paper, -half, -half)
  function line(points, color, width) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineJoin = 'round'
    ctx.beginPath()
    for (const [x, z] of points) ctx.lineTo(x, z)
    ctx.stroke()
  }
  const stream = Array.from({ length: 82 }, (_, i) => [river(i * 4 - 114), i * 4 - 114])
  line(stream, '#4b654a', 12)
  line(stream, '#e8d69a', 10.8)
  line(stream, '#9be2c5', 9.6)
  line(stream, '#38a1a3', 7.6)
  ctx.setLineDash([3, 7, 1.5, 4])
  line(stream, '#b5f1d6', 1.1)
  ctx.setLineDash([])
  for (const [x, z] of [
    [-20, -84],
    [-20, -108],
    [-20, -132],
    [-20, -156],
  ])
    line(
      [
        [x - 20, z],
        [x + 20, z],
      ],
      '#c0a77a',
      1,
    )
  for (const points of [
    Array.from({ length: 50 }, (_, i) => [trail(i * 4 - 48), i * 4 - 48]),
    [
      [-52, 0],
      [49, 0],
      [49, -28],
      [0, -28],
    ],
    [
      [0, -46],
      [-20, -46],
      [-20, -178],
    ],
    [
      [-65, -143],
      [-20, -143],
    ],
    [
      [-20, -120],
      [48, -120],
      [48, -206],
    ],
    [
      [0, shrine.z],
      [shrine.x, shrine.z],
    ],
  ]) {
    line(points, '#7b6048', 3.4)
    line(points, '#f3dc9a', 2.35)
  }
  ctx.fillStyle = '#ecd8a57d'
  for (const b of buildings) {
    ctx.save()
    ctx.translate(b.x, b.z)
    ctx.rotate(-b.yaw)
    ctx.fillStyle = '#413930af'
    ctx.fillRect(-b.w / 2 + 0.9, -b.d / 2 + 1.5, b.w, b.d)
    ctx.fillStyle = '#b3674a'
    ctx.fillRect(-b.w / 2, -b.d / 2, b.w, b.d)
    ctx.fillStyle = '#edb980'
    ctx.fillRect(-b.w / 2, -b.d / 2, b.w, b.d * 0.5)
    ctx.lineWidth = 0.6
    ctx.strokeStyle = '#563d36'
    ctx.strokeRect(-b.w / 2, -b.d / 2, b.w, b.d)
    ctx.restore()
  }
  ctx.fillStyle = '#f5e6c4'
  ctx.font = '600 10px Cinzel, serif'
  ctx.textAlign = 'center'
  for (const [name, x, z] of [
    ['Training grounds', -115, -104],
    ['Swordsmith', -86, 37],
    ['Village', -86, 50],
    ['Cedar Pass', -54, 94],
    ['Charcoal Ridge', 77, 150],
    ['Wisteria Gate', -94, 151],
    ['East Ridge', 101, -117],
    ['N', 178, -172],
  ]) {
    ctx.strokeStyle = '#223d3d'
    ctx.lineWidth = 2.6
    ctx.lineJoin = 'round'
    ctx.strokeText(name, x, z)
    ctx.fillText(name, x, z)
  }
  line(
    [
      [171, -155],
      [178, -166],
      [185, -155],
      [178, -158],
      [171, -155],
    ],
    '#dfba7c',
    1.2,
  )
  line(
    [
      [-186, 180],
      [-186, 184],
      [-136, 184],
      [-136, 180],
    ],
    '#dfba7c',
    1,
  )
  ctx.fillText('50 m', -161, 176)
}

// The round map reuses the painted atlas sheet at its metre scale.
let sheet
export function drawValley(c, { x, z, width, scale }) {
  const span = width / scale
  c.fillStyle = '#8b9a63'
  c.fillRect(x - span / 2, z - span / 2, span, span)
  if (!sheet) {
    sheet = document.createElement('canvas')
    sheet.width = sheet.height = half * 4
    draw(sheet)
  }
  c.drawImage(sheet, -half, -half, half * 2, half * 2)
}

export function atlas(panel, travel, close) {
  const label = (i) => String(i + 1).padStart(2, '0')
  const place = (x, z) => {
    const [u, v] = chartPoint(x, z)
    return 'left:' + u + '%;top:' + v + '%'
  }
  panel.innerHTML = `
 <div class="folio">
 <div class="map-head"><div><small>REALM 03 &nbsp; / &nbsp; FIELD ATLAS</small><h2>Swordsmith Valley</h2></div>
 <button class="resume" aria-label="Return to game">Return &nbsp; ×</button></div>
 <div class="terrain">
 <div class="sheet"><canvas width="840" height="840" aria-hidden="true"></canvas>
 ${stops.map(([id, name, x, z], i) => `<button class="pin" data-pin="${id}" style="${place(x, z)}" title="${name}" aria-label="Select ${name}">${label(i)}</button>`).join('')}
 <i class="you" aria-label="Your location"></i></div>
 </div>
 <div class="directory"><div class="here"></div>
 <div class="places">${stops.map(([id, name], i) => `<button data-stop="${id}"><b>${label(i)}</b>${name}</button>`).join('')}</div>
 <button class="go"></button><button class="backtrack"></button></div>
 <div class="map-help">Select a marker to preview &nbsp; · &nbsp; Choose a destination to travel &nbsp; · &nbsp; M / Esc to return</div>
 </div>`
  const get = (s) => panel.querySelector(s)
  let drawn = false,
    currentId,
    shortcut,
    shortcutLabel
  const go = get('.go'),
    back = get('.backtrack'),
    you = get('.you')
  function select(id) {
    const [key, name] = stops.find(([k]) => id === k)
    const row = get('[data-stop="' + key + '"]')
    for (const e of panel.querySelectorAll('[data-stop],[data-pin]'))
      e.setAttribute('aria-pressed', String((e.dataset.stop || e.dataset.pin) === key))
    row.scrollIntoView({ block: 'nearest' })
    const locate = key === shortcut
    back.textContent = locate ? 'Show my location' : shortcutLabel
    back.onclick = () => (locate ? select(currentId) : travel(shortcut))
    go.textContent = 'Travel to ' + name.split(' · ')[0] + '  →'
    go.onclick = () => travel(key)
  }
  for (const button of panel.querySelectorAll('[data-pin]'))
    button.onclick = () => select(button.dataset.pin)
  for (const button of panel.querySelectorAll('[data-stop]'))
    button.onclick = () => travel(button.dataset.stop)
  get('.resume').onclick = close
  return (x, z, yaw, previous) => {
    if (!drawn) {
      draw(get('canvas'))
      drawn = true
    }
    const [id, name] = nearestStop(x, z)
    const off = Math.max(Math.abs(x), Math.abs(z)) > half
    you.hidden = off
    you.style.cssText = place(x, z) + ';transform:translate(-50%,-50%) rotate(' + -yaw + 'rad)'
    get('.here').textContent =
      (off ? 'Beyond chart' : 'You · ' + name.split(' · ')[0]) +
      '   /   ' +
      Math.round(x) +
      ', ' +
      Math.round(z) +
      ' m'
    const fallback = id === 'village' ? 'shrine' : 'village'
    const target = stops.find(
      ([key]) => key === (previous && previous !== id ? previous : fallback),
    )
    currentId = id
    shortcut = target[0]
    shortcutLabel = (previous === target[0] ? 'Return to ' : 'Go to ') + target[1].split(' · ')[0]
    select(id)
    get('.resume').focus({ preventScroll: true })
  }
}
