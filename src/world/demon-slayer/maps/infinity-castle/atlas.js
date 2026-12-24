import { columns, decks, ferries, gallery, ramps, random, redPosts, stops, tower } from './plan.js'

export const half = 235
const tone = { 0: '#e8c48a', 8: '#d4a564', 15.6: '#c45b3e', 18: '#b67f42', 30: '#955c2e' }
const { abs, floor, hypot, max, min, PI } = Math
/**
 * The house has no outline. Halls fill the paper in every direction and only
 * grow fainter, on the full map and on the small one alike. Each square of the
 * grid has its own fixed hall, so both maps agree.
 */
function halls(c, x0, z0, x1, z1) {
  const step = 21
  for (let i = floor(x0 / step) - 1; i <= x1 / step + 1; i++)
    for (let j = floor(z0 / step) - 1; j <= z1 / step + 1; j++) {
      const rng = random(((i + 500) * 7919) ^ ((j + 500) * 104729))
      rng()
      const x = (i + 0.2 + 0.6 * rng()) * step,
        z = (j + 0.2 + 0.6 * rng()) * step
      const near = min(
        ...decks.map((d) =>
          d.r ? hypot(x - d.x, z - d.z) - d.r : max(abs(x - d.x) - d.w / 2, abs(z - d.z) - d.d / 2),
        ),
      )
      if (near < 11) continue
      const w = 7 + 11 * rng(),
        d = 6 + 6 * rng(),
        lit = rng(),
        turn = floor(rng() * 4) * (PI / 4)
      c.save()
      c.globalAlpha = max(0.16, 0.75 - near / 260)
      c.translate(x, z)
      c.rotate(turn)
      c.fillStyle = '#2a1710'
      c.strokeStyle = lit > 0.85 ? '#a8392a' : '#a8713c'
      c.lineWidth = 0.55
      c.fillRect(-w / 2, -d / 2, w, d)
      c.strokeRect(-w / 2, -d / 2, w, d)
      c.beginPath()
      c.moveTo(-w / 2, 0)
      c.lineTo(w / 2 + step * 0.6, 0)
      c.stroke()
      c.fillStyle = lit > 0.85 ? '#ff6a3c' : '#ffc777'
      for (let k = -w / 2 + 2; k < w / 2 - 1; k += 2.6) c.fillRect(k, -d / 4, 1, 1.3)
      c.restore()
    }
}
function paint(c) {
  // The lotus pond lies to the west, with Doma's Lotus Temple standing in it.
  c.fillStyle = '#0d3d40'
  c.fillRect(-265, -96, 210, 198)
  c.fillStyle = '#8e2a1c'
  c.fillRect(-210, -39, 52, 90)
  c.fillStyle = '#ff9a4a'
  for (const v of [-30.5, 6, 42.5]) c.fillRect(-196, v - 6, 22, 12)
  c.strokeStyle = '#c9553a'
  c.lineWidth = 0.9
  c.setLineDash([3, 2.4])
  for (const { from, to } of ferries) {
    c.beginPath()
    c.moveTo(from[0], from[2])
    c.lineTo(to[0], to[2])
    c.stroke()
  }
  c.setLineDash([])
  const shape = (d, grow) => {
    c.beginPath()
    if (d.r) c.arc(d.x, d.z, d.r + grow, 0, 7)
    else c.rect(d.x - d.w / 2 - grow, d.z - d.d / 2 - grow, d.w + grow * 2, d.d + grow * 2)
  }
  c.fillStyle = '#1a0f12'
  for (const d of decks) (shape(d, 1), c.fill())
  for (const r of ramps) {
    c.fillStyle = '#1a0f12'
    if (r.axis === 'x') {
      const x0 = Math.min(r.x0, r.x1)
      c.fillRect(x0, r.z - r.w / 2 - 0.8, Math.abs(r.x1 - r.x0), r.w + 1.6)
      for (let x = x0; x < Math.max(r.x0, r.x1) - 1; x += 2) {
        c.fillStyle = '#ffaa64'
        c.fillRect(x, r.z - r.w / 2, 1.3, r.w)
      }
    } else {
      c.fillRect(r.x - r.w / 2 - 0.8, Math.min(r.z0, r.z1), r.w + 1.6, Math.abs(r.z1 - r.z0))
      for (let z = Math.min(r.z0, r.z1); z < Math.max(r.z0, r.z1) - 1; z += 2) {
        c.fillStyle = '#f0e0bd'
        c.fillRect(r.x - r.w / 2, z, r.w, 1.3)
      }
    }
  }
  for (const d of decks) {
    c.fillStyle = tone[d.y]
    shape(d, 0)
    c.fill()
  }
  // The gallery leaves the paper and never comes back.
  const { x, w } = decks.find((d) => d.id === 'gallery')
  for (let z = gallery.z; z > -half * 4; z -= gallery.bay) {
    c.fillStyle = '#1a0f12'
    c.fillRect(x - w / 2 - 1, z - gallery.bay, w + 2, gallery.bay)
    c.fillStyle = tone[30]
    c.fillRect(x - w / 2, z - gallery.bay, w, gallery.bay)
    c.fillStyle = '#ffd08a'
    for (const s of [-1, 1]) c.fillRect(x + s * 2.6 - 0.6, z - 6, 1.2, 1.2)
  }
  const dot = (x, z, r, color) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, z, r, 0, 7)
    c.fill()
  }
  for (const [x, z] of columns) dot(x, z, 1.5, '#3b2014')
  for (const [x, z] of redPosts) dot(x, z, 1.2, '#8c2a1b')
  dot(tower.x, tower.z, 4, '#ffcf7a')
  for (let i = 0; i < 34; i++) {
    const rng = random(i * 997 + 5)
    c.fillStyle = '#ffd98a'
    c.fillRect((rng() - 0.5) * 42, (rng() - 0.5) * 40, 2.6, 2.6)
  }
  c.fillStyle = '#3a1b12'
  c.fillRect(-9.6, -142, 19.2, 16)
}
export function drawCastle(c, { x, z, width, scale }) {
  const reach = width / scale
  c.fillStyle = '#0d0705'
  c.fillRect(x - reach, z - reach, reach * 2, reach * 2)
  halls(c, x - reach / 2, z - reach / 2, x + reach / 2, z + reach / 2)
  paint(c)
}
export function chart(canvas) {
  const c = canvas.getContext('2d')
  const k = canvas.width / (half * 2)
  c.fillStyle = '#0d0705'
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.scale(k, k)
  c.translate(half, half)
  halls(c, -half, -half, half, half)
  paint(c)
  c.textAlign = 'center'
  c.lineJoin = 'round'
  c.font = '600 7.6px Cinzel, serif'
  c.lineWidth = 1.6
  for (const { name, id } of stops) {
    const d = decks.find((one) => one.id === id)
    const moved = { reeds: d.z - 12, attic: d.z - 2, loom: d.z - 6, gallery: -196, doma: d.z + d.d / 2 + 12 }
    const y = moved[id] ?? d.z + (d.r ?? d.d / 2) + 8
    c.strokeStyle = '#22303f'
    const x = id === 'reeds' ? 0 : id === 'attic' ? d.x + 40 : d.x
    c.strokeText(name, x, y)
    c.fillStyle = '#fff3d6'
    c.fillText(name, x, y)
  }
}
