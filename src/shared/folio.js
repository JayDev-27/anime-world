import { atlasPins, tracePins } from './atlas-pins.js'

// The field atlas that opens on M: a painted sheet, numbered pins and a list
// of places. A realm brings its own chart. `half` is half the sheet in metres.
export function folio(
  panel,
  { half, title, number, stops, pins, draw, fallback, size = 840, travel, close },
) {
  // A chart without its own pin layout gets one where no marker hides another.
  const spaced = pins ?? atlasPins(stops, half)
  const label = (i) => String(i + 1).padStart(2, '0')
  const place = (x, z) => 'left:' + (50 + (50 * x) / half) + '%;top:' + (50 + (50 * z) / half) + '%'
  const nearest = (x, z) =>
    stops.reduce((a, b) =>
      Math.hypot(a[2] - x, a[3] - z) <= Math.hypot(b[2] - x, b[3] - z) ? a : b,
    )
  panel.innerHTML = `
 <div class="folio">
 <div class="map-head"><div><small>REALM ${number} &nbsp; / &nbsp; FIELD ATLAS</small><h2>${title}</h2></div>
 <button class="resume" aria-label="Return to game">Return &nbsp; ×</button></div>
 <div class="terrain">
 <div class="sheet"><canvas width="${size}" height="${size}" aria-hidden="true"></canvas>
 ${stops.map(([id, name], i) => `<button class="pin" data-pin="${id}" style="${place(...spaced[i])}" title="${name}" aria-label="Select ${name}">${label(i)}</button>`).join('')}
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
  return (x, z, yaw, previous, levelId) => {
    if (!drawn) {
      const canvas = get('canvas')
      draw(canvas)
      if (!pins) {
        const ctx = canvas.getContext('2d')
        const scale = canvas.width / (2 * half)
        ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
        tracePins(ctx, stops, spaced, half)
        ctx.resetTransform()
      }
      drawn = true
    }
    const [id, name] = (levelId && stops.find(([key]) => key === levelId)) || nearest(x, z)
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
    const other = fallback.find((k) => k !== id)
    const target = stops.find(([key]) => key === (previous && previous !== id ? previous : other))
    currentId = id
    shortcut = target[0]
    shortcutLabel = (previous === target[0] ? 'Return to ' : 'Go to ') + target[1].split(' · ')[0]
    select(id)
    get('.resume').focus({ preventScroll: true })
  }
}
