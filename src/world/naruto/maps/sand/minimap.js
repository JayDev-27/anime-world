import { city, dome, gap, landmarks, plazaRadius, polar, rim, roads, tau } from './basin.js'

// Paint the Hidden Sand in metres from the same cliff, road and lot data as
// the walkable scene. The atlas keeps its own magnified southern inset.
export function drawSand(c, { x, z, width, scale }) {
  const half = width / scale / 2
  const near = (u, v, r = 0) => Math.abs(u - x) < half + r && Math.abs(v - z) < half + r
  const trace = (points, close) => {
    c.beginPath()
    for (const [u, v] of points) c.lineTo(u, v)
    if (close) c.closePath()
  }
  c.fillStyle = '#d79f63'
  c.fillRect(x - half, z - half, half * 2, half * 2)
  c.lineJoin = c.lineCap = 'round'
  c.strokeStyle = '#b97a4488'
  c.lineWidth = 1.2
  for (let v = Math.floor((z - half) / 26) * 26; v < z + half; v += 26) {
    const dune = []
    for (let u = x - half; u <= x + half; u += 9)
      dune.push([u, v + 5 * Math.sin(u * 0.021 + v) + 3 * Math.sin(u * 0.053)])
    trace(dune)
    c.stroke()
  }
  // Cliff ring, then the city floor inside it.
  const ring = Array.from({ length: 240 }, (_, i) => polar((i * tau) / 240, rim((i * tau) / 240)))
  trace(ring, true)
  c.lineWidth = 116
  c.strokeStyle = '#a45f3a'
  c.stroke()
  c.lineWidth = 60
  c.strokeStyle = '#8b4b31'
  c.stroke()
  c.fillStyle = '#efcd8f'
  c.fill()
  // The southern pass is open between two rock walls.
  for (const side of [-1, 1]) {
    const wall = []
    for (let v = 48; v <= 330; v += 6) wall.push([side * (gap(v) + 22), v])
    trace(wall)
    c.lineWidth = 44
    c.strokeStyle = '#8b4b31'
    c.stroke()
    c.lineWidth = 26
    c.strokeStyle = '#a9643d'
    c.stroke()
  }
  c.strokeStyle = '#f1d9a2'
  c.lineWidth = 9
  trace([
    [0, 20],
    [0, 420],
  ])
  c.stroke()
  for (const road of roads) {
    if (!road.some(([u, v]) => near(u, v, 20))) continue
    trace(road)
    c.lineWidth = road.width * 1.25
    c.strokeStyle = '#fff0bc'
    c.stroke()
  }
  c.beginPath()
  c.arc(dome.x, dome.z, plazaRadius, 0, tau)
  c.fillStyle = '#ffeabc'
  c.fill()
  for (const [i, lot] of city.entries()) {
    if (!near(lot.x, lot.z, 40)) continue
    const w = lot.w || 2 * lot.r || 9,
      d = lot.d || 2 * lot.r || 9
    c.fillStyle = ['#b67543', '#d9995a', '#ce8356', '#b96949'][i % 4]
    c.strokeStyle = '#7d4a2f'
    c.lineWidth = 0.8
    c.beginPath()
    c.roundRect(lot.x - w / 2, lot.z - d / 2, w, d, Math.min(w, d) * 0.3)
    c.fill()
    c.stroke()
  }
  for (const { x: u, z: v, r } of landmarks) {
    if (!near(u, v, r)) continue
    c.beginPath()
    c.arc(u, v, r, 0, tau)
    c.fillStyle = u === dome.x && v === dome.z ? '#953d2f' : '#a7573a'
    c.fill()
    c.lineWidth = 1.6
    c.strokeStyle = '#ffe2a8'
    c.stroke()
  }
}
