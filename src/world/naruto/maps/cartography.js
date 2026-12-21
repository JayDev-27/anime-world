import { listenRealm } from '../../../shared/realm-life.js'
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

// Full-screen map camera. Each region (608 by 288 units) fits the space the
// side panels leave open; zoom multiplies that fit. Pins and labels read the
// current units-per-pixel to keep a constant on-screen size.
export const regions = { village: { x: 0, z: -30 }, forest: { x: 0, z: 178 } }
export function frame(width, height, narrow) {
  const inset = narrow
    ? { left: 12, right: 12, top: 132, bottom: height * 0.42 }
    : { left: 388, right: 96, top: 128, bottom: 76 }
  const w = Math.max(160, width - inset.left - inset.right),
    h = Math.max(160, height - inset.top - inset.bottom)
  const k = Math.min(w / 608, h / 288)
  return {
    k,
    dx: (inset.left - inset.right) / 2 / k,
    dz: (inset.top - inset.bottom) / 2 / k,
  }
}
export function mapCamera(svg, onView = () => {}) {
  let x = 0,
    z = -30,
    scale = 1,
    center = regions.village,
    gesture = null
  const touches = new Map()
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
  const max = 6
  const size = () => {
    const r = svg.getBoundingClientRect()
    return { width: r.width || innerWidth, height: r.height || innerHeight }
  }
  function draw() {
    const { width, height } = size()
    const f = frame(width, height, width < 761)
    const k = f.k * scale,
      w = width / k,
      h = height / k
    // The point under the middle of the open area stays over the region:
    // fixed at the fit, with more room to roam the further in you zoom.
    const room = 1 - 1 / scale,
      fx = clamp(x + f.dx / scale, center.x - 344 * room, center.x + 344 * room),
      fz = clamp(z + f.dz / scale, center.z - 204 * room, center.z + 204 * room)
    x = fx - f.dx / scale
    z = fz - f.dz / scale
    svg.setAttribute('viewBox', [x - w / 2, z - h / 2, w, h].map((v) => v.toFixed(2)).join(' '))
    document.getElementById('zoom-out').disabled = scale <= 1
    document.getElementById('zoom-in').disabled = scale >= max
    document.getElementById('zoom-level').style.height =
      ((Math.log(scale) / Math.log(max)) * 100).toFixed(1) + '%'
    svg.classList.toggle('magnified', scale > 1)
    onView(1 / k, scale)
  }
  function fit(forest) {
    center = forest ? regions.forest : regions.village
    const { width, height } = size()
    const f = frame(width, height, width < 761)
    scale = 1
    x = center.x - f.dx
    z = center.z - f.dz
    draw()
  }
  function zoom(factor, anchor = { x, y: z }) {
    const next = clamp(scale * factor, 1, max)
    x += (anchor.x - x) * (1 - scale / next)
    z += (anchor.y - z) * (1 - scale / next)
    scale = next
    draw()
  }
  function look(px, pz, level = scale) {
    scale = clamp(level, 1, max)
    const { width, height } = size()
    const f = frame(width, height, width < 761)
    x = px - f.dx / scale
    z = pz - f.dz / scale
    draw()
  }
  const point = (e) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  svg.onwheel = (e) => {
    e.preventDefault()
    zoom(e.deltaY < 0 ? 1.25 : 0.8, point(e))
  }
  svg.onpointerdown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    touches.set(e.pointerId, { u: e.clientX, v: e.clientY })
    if (touches.size === 2) {
      const [a, b] = [...touches.values()]
      gesture = { pinch: Math.hypot(a.u - b.u, a.v - b.v), scale, drag: true }
      return
    }
    gesture = { id: e.pointerId, u: e.clientX, v: e.clientY, x, z, drag: false }
  }
  svg.onpointermove = (e) => {
    if (!touches.has(e.pointerId) || !gesture) return
    touches.set(e.pointerId, { u: e.clientX, v: e.clientY })
    if (gesture.pinch) {
      if (touches.size < 2) return
      const [a, b] = [...touches.values()]
      const mid = point({ clientX: (a.u + b.u) / 2, clientY: (a.v + b.v) / 2 })
      zoom((gesture.scale * Math.hypot(a.u - b.u, a.v - b.v)) / gesture.pinch / scale, mid)
      return
    }
    if (gesture.id !== e.pointerId) return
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
  const release = (e) => {
    touches.delete(e.pointerId)
    if (gesture?.pinch && touches.size < 2) gesture = { drag: true }
  }
  svg.onpointerup = release
  svg.onpointercancel = (e) => {
    release(e)
    gesture = null
  }
  svg.addEventListener(
    'click',
    (e) => {
      if (gesture?.drag) e.stopPropagation()
      gesture = null
    },
    true,
  )
  document.getElementById('zoom-in').onclick = () => zoom(1.5)
  document.getElementById('zoom-out').onclick = () => zoom(1 / 1.5)
  document.getElementById('map-reset').onclick = () => fit(center === regions.forest)
  listenRealm('resize', () => {
    if (svg.isConnected && svg.closest('dialog')?.open) draw()
  })
  return { fit, look, zoom, redraw: draw }
}
