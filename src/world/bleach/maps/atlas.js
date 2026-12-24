import {
  barracks,
  compounds,
  districts,
  edge,
  gates,
  hill,
  prison,
  senkaimon,
  wall,
} from './plan.js'
import { ground_colour } from './land.js'

// The round map is painted once at high clarity from the terrain plan.
export const half = edge
let sheet = null

function paint() {
  if (sheet) return sheet
  const px = 4
  const size = Math.round((2 * edge) / px)
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = -edge + (i + 0.5) * px
      const z = -edge + (j + 0.5) * px
      const [r, gg, b] = ground_colour(x, z)
      g.fillStyle = `rgb(${(r * 255) | 0},${(gg * 255) | 0},${(b * 255) | 0})`
      g.fillRect(i, j, 1, 1)
    }

  const at = (x, z) => [(x + edge) / px, (z + edge) / px]
  const [cx, cz] = at(0, 0)

  // Seireitei Sekkiseki wall ring
  g.strokeStyle = '#f5f0e3'
  g.lineWidth = wall.thick / px + 1.8
  g.beginPath()
  g.arc(cx, cz, wall.r / px, 0, Math.PI * 2)
  g.stroke()

  // Sōkyoku Hill mesa + bridge + Senzaikyū + Senkaimon
  g.fillStyle = '#6f6a64'
  g.beginPath()
  g.arc(cx, cz, hill.r / px, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#dfd9ca'
  g.lineWidth = 2.5
  g.beginPath()
  g.moveTo(...at(-58, 0))
  g.lineTo(...at(-91, 0))
  g.stroke()
  g.fillStyle = '#f7f4ed'
  for (const [x, z, r] of [
    [prison.x, prison.z, prison.r + 3],
    [senkaimon.x, senkaimon.z, senkaimon.r],
  ]) {
    const [u, v] = at(x, z)
    g.beginPath()
    g.arc(u, v, r / px, 0, Math.PI * 2)
    g.fill()
  }

  // Thirteen Gotei barracks compounds
  for (const b of barracks) {
    const [u, v] = at(b.x - b.w / 2, b.z - b.d / 2)
    g.fillStyle = b.number === 1 ? '#d8b76a' : '#cfc9bc'
    g.fillRect(u, v, b.w / px, b.d / px)
    g.strokeStyle = '#484d55'
    g.lineWidth = 1
    g.strokeRect(u, v, b.w / px, b.d / px)
  }

  // Central 46, Kuchiki Manor (+ koi pond), Shin'ō Academy
  for (const cp of compounds) {
    const [u, v] = at(cp.x - cp.w / 2, cp.z - cp.d / 2)
    g.fillStyle = cp.id === 'central46' ? '#b8b2a6' : '#d2b262'
    g.fillRect(u, v, cp.w / px, cp.d / px)
    g.strokeStyle = '#3f444c'
    g.lineWidth = 1.2
    g.strokeRect(u, v, cp.w / px, cp.d / px)
  }
  // Kuchiki garden pond
  const [pu, pv] = at(154, 114)
  g.fillStyle = '#366f89'
  g.beginPath()
  g.ellipse(pu, pv, 13 / px, 10 / px, 0.3, 0, Math.PI * 2)
  g.fill()

  // Four great gatehouses
  for (const gate of gates) {
    const [u, v] = at(gate.x, gate.z)
    g.fillStyle = '#c9a14a'
    g.fillRect(u - 4.5, v - 4.5, 9, 9)
    g.strokeStyle = '#3b352c'
    g.lineWidth = 1
    g.strokeRect(u - 4.5, v - 4.5, 9, 9)
  }

  // Rukongai district outlines
  g.strokeStyle = 'rgba(55,44,34,.38)'
  g.lineWidth = 1
  for (const d of districts) {
    const [u, v] = at(d.x - d.w / 2, d.z - d.d / 2)
    g.strokeRect(u, v, d.w / px, d.d / px)
  }
  sheet = c
  return c
}

/** Paint the round minimap in metres with north up. */
export function drawCity(c, { x, z, width, scale }) {
  const reach = width / scale
  c.fillStyle = '#6c804e'
  c.fillRect(x - reach / 2, z - reach / 2, reach, reach)
  c.drawImage(paint(), -edge, -edge, edge * 2, edge * 2)
}

/** Paint the full-screen labeled cartographic chart used by the M-key Field Atlas. */
export function chart(canvas) {
  const w = canvas.width
  const h = canvas.height
  const g = canvas.getContext('2d')
  g.fillStyle = '#5e7045'
  g.fillRect(0, 0, w, h)
  g.drawImage(paint(), 0, 0, w, h)

  // Subtle compass rose rings & degree crosshairs
  const cx = w / 2
  const cy = h / 2
  g.strokeStyle = 'rgba(244, 232, 198, 0.25)'
  g.lineWidth = Math.max(1, w / 650)
  g.beginPath()
  g.moveTo(cx, 0)
  g.lineTo(cx, h)
  g.moveTo(0, cy)
  g.lineTo(w, cy)
  g.stroke()

  const toCanvas = (x, z) => [((x + edge) / (edge * 2)) * w, ((z + edge) / (edge * 2)) * h]
  const fontPx = Math.max(13, Math.round(w / 56))
  g.font = `600 ${fontPx}px Cinzel, serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const label = (text, x, z, color = '#fff7e2') => {
    const [u, v] = toCanvas(x, z)
    g.lineWidth = Math.max(3, fontPx * 0.28)
    g.strokeStyle = 'rgba(18, 22, 32, 0.85)'
    g.strokeText(text, u, v)
    g.fillStyle = color
    g.fillText(text, u, v)
  }

  label('SEIREITEI', 0, -490, '#fff2c9')
  label('RUKONGAI NE', 650, -640, '#e3ead4')
  label('RUKONGAI SE', 650, 640, '#e3ead4')
  label('RUKONGAI SW', -650, 640, '#e3ead4')
  label('RUKONGAI NW', -650, -640, '#e3ead4')
}
