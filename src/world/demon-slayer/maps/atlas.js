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
  for (let z = -half; z < half; z += 2) {
    let prev = elevation(-half, z)
    for (let x = -half; x < half; x += 2) {
      const y = elevation(x, z),
        shade = Math.round(Math.max(-7, Math.min(8, (prev - y) * 1.9)))
      const band = Math.min(12, Math.floor(y / 7))
      ctx.fillStyle = 'hsl(' + (190 - band * 2) + ' 33% ' + (14 + band * 1.3 + shade) + '%)'
      ctx.fillRect(x, z, 2, 2)
      if (Math.floor(y / 9) !== Math.floor(prev / 9)) {
        ctx.fillStyle = '#c7dbb42d'
        ctx.fillRect(x, z, 1, 2)
      }
      prev = y
    }
  }
  function line(points, color, width) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineJoin = 'round'
    ctx.beginPath()
    for (const [x, z] of points) ctx.lineTo(x, z)
    ctx.stroke()
  }
  const stream = Array.from({ length: 82 }, (_, i) => [river(i * 4 - 114), i * 4 - 114])
  line(stream, '#326975', 9)
  line(stream, '#83d1ca', 1.3)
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
  ])
    line(points, '#d9b97d', 1.6)
  ctx.fillStyle = '#ecd8a57d'
  for (const b of buildings) {
    ctx.save()
    ctx.translate(b.x, b.z)
    ctx.rotate(-b.yaw)
    ctx.fillRect(-b.w / 2, -b.d / 2, b.w, b.d)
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
  ])
    ctx.fillText(name, x, z)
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
