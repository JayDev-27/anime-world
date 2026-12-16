import { lanes, wallX } from './neighborhoods.js'
import { gardenLots } from './city.js'
import { trees, roadside, portals } from './exam-ground.js'
import { treeHabit } from './species.js'

// Batch tree silhouettes by ink. No per-frame rebuilding as the player moves.
export function woods() {
  const inks = new Map()
  for (const { x, z, h } of [...trees, ...roadside, ...gardenLots]) {
    const habit = treeHabit(x, z)
    const ink = h
      ? { cedar: '#385d51', pine: '#426753', maple: '#73915a', zelkova: '#618358' }[habit.name]
      : '#86a360'
    const r = Math.round(h ? Math.min(6, h * 0.25) * habit.breadth : 6)
    const path =
      'M' +
      (Math.round(x) - r) +
      ' ' +
      Math.round(z) +
      'a' +
      r +
      ' ' +
      r +
      ' 0 1 0 ' +
      2 * r +
      ' 0a' +
      r +
      ' ' +
      r +
      ' 0 1 0 ' +
      -2 * r +
      ' 0'
    inks.set(ink, (inks.get(ink) || '') + path)
  }
  return Array.from(
    inks,
    ([ink, d]) => `<path d="${d}" fill="${ink}" stroke="#335c44" stroke-width=".45"/>`,
  ).join('')
}

export function streets() {
  let grid = ''
  for (const side of [-1, 1]) {
    for (let j = 0; j <= 7; j++) {
      grid += 'M' + side * 180 + ' ' + (-92 + j * 20) + 'H' + side * wallX
      grid += 'M0 ' + (-91 + j * 18) + 'H' + 181 * side
    }
    for (let j = 0; j < 10; j++) grid += 'M' + side * (19 + j * 18) + ' -94V50'
  }
  for (const points of lanes) {
    grid += 'M' + points.map(([x, z]) => x.toFixed(1) + ' ' + z).join('L')
  }
  return `<path d="M-${wallX} -100H${wallX}V54H-${wallX}Z" fill="#d2af7c" stroke="#634730" stroke-width="4"/>
  <path d="${grid}" fill="none" stroke="#eed098" stroke-width="4.3"/>
  <path d="M0-55V54" stroke="#ffe7af" stroke-width="9"/>
  <path d="M100-100V53" stroke="#aa8258" stroke-width="15"/>
  <path d="M100-100V53" stroke="#52999a" stroke-width="12"/>
  <path d="M97-99V53" stroke="#9ed5c0" stroke-width="1"/>`
}
export function annotations() {
  const gates = portals
    .map(({ x, z }) => `<circle cx="${x}" cy="${z}" r="1.65" fill="#f4cf8c"/>`)
    .join('')
  const headings = [
    [-232, -112, 'West lanes'],
    [232, -112, 'East lanes'],
    [0, -112, 'Hokage Rock'],
    [-68, 49, 'Market'],
    [-141, 181, 'Forest road'],
    [133, 162, 'Ground 44'],
  ]
  return (
    gates +
    headings
      .map(
        ([x, y, name]) =>
          `<text class="district-name" text-anchor="middle" x="${x}" y="${y}">${name.toUpperCase()}</text>`,
      )
      .join('')
  )
}

export function mapCamera(svg) {
  let x = 0,
    z = -30,
    scale = 1,
    center = -30,
    gesture
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
  function draw() {
    const w = 608 / scale,
      h = 288 / scale
    x = clamp(x, -304 + w / 2, 304 - w / 2)
    z = clamp(z, center - 144 + h / 2, center + 144 - h / 2)
    svg.setAttribute('viewBox', [x - w / 2, z - h / 2, w, h].join(' '))
    document.getElementById('zoom-out').disabled = scale === 1
    document.getElementById('zoom-in').disabled = scale === 5
    svg.classList.toggle('magnified', scale > 1)
  }
  function fit(forest) {
    center = forest ? 178 : -30
    scale = 1
    draw()
  }
  function zoom(factor, anchor = { x, y: z }) {
    const next = clamp(scale * factor, 1, 5)
    x += (anchor.x - x) * (1 - scale / next)
    z += (anchor.y - z) * (1 - scale / next)
    scale = next
    draw()
  }
  svg.onwheel = (e) => {
    e.preventDefault()
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    zoom(e.deltaY < 0 ? 1.25 : 0.8, point)
  }
  svg.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    gesture = { id: e.pointerId, u: e.clientX, v: e.clientY, x, z, drag: false }
  }
  svg.onpointermove = (e) => {
    if (!gesture || gesture.id !== e.pointerId || !e.buttons || scale === 1) return
    const dx = e.clientX - gesture.u,
      dy = e.clientY - gesture.v
    if (!gesture.drag && Math.hypot(dx, dy) < 5) return
    svg.setPointerCapture(e.pointerId)
    gesture.drag = true
    const ratio = svg.getScreenCTM().a
    x = gesture.x - dx / ratio
    z = gesture.z - dy / ratio
    draw()
  }
  svg.addEventListener(
    'click',
    (e) => {
      if (gesture?.drag) e.stopPropagation()
      gesture = null
    },
    true,
  )
  svg.onpointercancel = () => {
    gesture = null
  }
  document.getElementById('zoom-in').onclick = () => zoom(1.5)
  document.getElementById('zoom-out').onclick = () => zoom(1 / 1.5)
  document.getElementById('map-reset').onclick = () => fit(center > 0)
  return fit
}
