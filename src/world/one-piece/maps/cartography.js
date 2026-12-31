import { plots } from './landmark-plots.js'
import { axis, rings, crossings, mouths, waterways, jetties, lotCenter } from './route.js'
import { barracks, rim, courtX } from './precinct.js'
import { keep, lawns, orchard } from './greens.js'
import { piers } from './coast.js'
import { landfalls, oceanArch } from './landfalls.js'
import { project, bearing } from './chart.js'

const tau = Math.PI * 2,
  ink = '#092331',
  gold = '#f2cd86',
  ivory = '#fff1c9',
  teal = '#67f3df'
const land = '#d3b987',
  sea = '#187382',
  wall = '#956b45',
  shadow = '#684937'
function tools(c) {
  const line = (a, b, x, y, color, width = 1) => {
    c.beginPath()
    c.moveTo(a, b)
    c.lineTo(x, y)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  const box = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x - w / 2, y - h / 2, w, h)
  }
  function disk(x, y, r, color, stroke, width = 1, ry = r) {
    c.beginPath()
    c.ellipse(x, y, r, ry, 0, 0, tau)
    if (color) {
      c.fillStyle = color
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke()
    }
  }
  function roof(x, y, w, h, color) {
    box(x + 0.8, y + 1, w, h, shadow)
    box(x, y, w, h, color)
    box(x - w * 0.21, y, w * 0.42, h, '#fff5b93f')
    box(x, y, 0.6, h, ivory)
  }
  function tree(x, y, r) {
    disk(x + 0.7, y + 0.9, r, '#315749')
    disk(x, y, r, '#477653')
    disk(x - r * 0.22, y - r * 0.23, r * 0.68, '#95af62')
  }
  return { line, box, disk, roof, tree }
}

function waterSeven(c, t) {
  const { disk, line, box, roof, tree } = t
  c.save()
  c.translate(0, axis)
  for (const r of [277, 266, 256]) disk(0, 0, r, null, '#7de9db66', 1)
  for (const angle of jetties) {
    c.save()
    c.rotate(-angle)
    box(0, 253, 5, 19, wall)
    c.restore()
  }
  disk(0, 0, 248, land, ivory, 2)
  disk(0, 0, 237, sea, wall, 2)
  for (const { radius: r } of rings) {
    disk(0, 0, r + 7, land, shadow, 3)
    disk(0, 0, r + 4, null, ivory, 1)
    disk(0, 0, r - 10, null, wall, 12)
    const n = 12 * Math.floor(r / 24)
    for (let i = 0; i < n; i++) {
      const angle = (tau * (i + 0.5)) / n
      c.save()
      c.rotate(angle)
      if (i % (n / 12) !== 0)
        roof(
          0,
          r - 10,
          (((r - 10) * tau) / n) * 0.78,
          12,
          ['#995536', '#b46c40', '#42726a', '#c57a50'][i % 4],
        )
      else tree(0, r, 3)
      c.restore()
    }
  }
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    box(0, 150, 14, 181, land)
    box(0, 150, 8, 180, sea)
    for (const { radius: r } of rings) line(-6, r, 6, r, ivory, 2)
  }
  disk(0, 0, 59, sea, ivory, 2)
  for (const r of [44, 31, 16]) disk(0, 0, r, '#78bfab', ivory, 3)
  c.restore()
  box(0, 41, 224, 104, land)
  for (const x of waterways) {
    box(x, 38, x ? 14 : 20, 81, sea)
    for (const z of crossings) box(x, z, x ? 17 : 23, 5, ivory)
  }
  for (const m of mouths) {
    box(m.x, 85.5, m.half * 2, 17, sea)
    box(m.x, 85, m.half * 2 + 3, 8, ivory)
  }
  for (const s of [-1, 1]) {
    for (const x of [22, 38, 82, 99])
      for (let i = 0; i < 8; i++) {
        roof(x * s, lotCenter(i), 7, 7, i % 3 ? '#aa6240' : '#4c7979')
      }
    for (let i = 0; i < 6; i++) tree(s * 15, 3 + 12 * i, 1.8)
  }
  for (const {x,z} of plots) {
    box(Math.sign(x)*88,-16,48,30,land)
    roof(x,z,12,16,x<0?'#b74148':'#eeb338')
  }
  box(-44, 75, 18, 4, wall)
  box(40, 88, 34, 8, '#407774')
}
function enies(c, t) {
  const { disk, box, roof, tree, line } = t
  c.save()
  c.translate(courtX, 0)
  for (const r of [169, 161, 155]) disk(0, -128, r, null, '#9fdcdc77', 1)
  disk(0, -128, 150, '#0b354b', '#98e6df', 4)
  for (let i = 0; i < 144; i++) {
    const a = (tau * i) / 144,
      d = 136 + 7 * Math.sin(i * 17)
    line(
      148 * Math.sin(a),
      -128 + 148 * Math.cos(a),
      d * Math.sin(a),
      -128 + d * Math.cos(a),
      '#8eddda99',
      2.5,
    )
  }
  box(0, -114, 144, 144, land)
  for (const { z, edge } of rim) box(0, z, edge * 2, 6.2, land)
  box(0, -8, 74, 70, land)
  box(0, 50, 32, 46, land)
  box(0, 82, 62, 22, land)
  for (const s of [-1, 1])
    for (const [a, b, z, end] of piers) box((s * (a + b)) / 2, (z + end) / 2, b - a, end - z, wall)
  box(0, -206, 12, 40, land)
  box(0, -244, 58, 36, land)
  box(0, -291, 14, 61, land)
  disk(0, keep.z, keep.rx, land, ivory, 1, keep.rz)
  disk(0, keep.z, 26, '#819757', ivory, 1, 19)
  for (const l of lawns) box(l.x, l.z, l.w, l.d, '#8fa461')
  for (const b of barracks) roof(b.x, b.z, b.w, b.d, b.i % 2 ? '#ba7044' : '#a25337')
  for (const { x, z, h } of orchard) tree(x, z, h * 0.41)
  for (const [z, w] of [
    [13, 53],
    [-36, 36],
    [-158, 96],
    [-245, 41],
  ]) {
    roof(0, z, w, 11, '#2d6771')
    for (const s of [-1, 1]) disk((s * w) / 2, z, 5, '#2a5662', ivory, 1)
    disk(0, z, 4, gold, wall)
  }
  c.restore()
}
function rose(c, t, x, y) {
  c.save()
  c.translate(x, y)
  t.disk(0, 0, 26, '#092331a8', gold, 0.8)
  t.disk(0, 0, 21, null, gold, 0.5)
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8)
    const r = i % 2 ? 24 : 16
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(s * 4, -4)
      c.lineTo(0, -r)
      c.fillStyle = s === 1 ? gold : '#836747'
      c.fill()
    }
  }
  c.font = 'bold 12px Cinzel,serif'
  c.textAlign = 'center'
  c.fillStyle = ivory
  c.fillText('N', 0, -31)
  c.restore()
}

// Streets and islands in metres, for the round map. The context is already
// scaled and centred on the traveler.
export function drawLand(c, { x, z, width, scale }) {
  const t = tools(c)
  const span = width / scale
  t.box(x, z, span + 4, span + 4, '#247988')
  if (x - span / 2 < 285) waterSeven(c, t)
  if (x + span / 2 > 585) enies(c, t)
  t.line(40, 96, 760, 96, ink, 5)
  t.line(40, 96, 760, 96, gold, 2)
}

export function drawChart(c, view, player, pins, selected) {
  const { width: w, height: h, scale: k } = view
  const t = tools(c)
  const g = c.createRadialGradient(w * 0.4, h * 0.47, 10, w * 0.4, h * 0.47, Math.max(w, h) * 0.76)
  g.addColorStop(0, '#329591')
  g.addColorStop(0.43, '#247988')
  g.addColorStop(1, '#17425c')
  t.box(w / 2, h / 2, w, h, g)
  // Anchor current strokes to sea coordinates as the chart pans and zooms.
  const spacing = 24 * Math.pow(2, -Math.floor(Math.log2(k)))
  const z0 = view.z - h / (2 * k),
    x0 = view.x - w / (2 * k)
  const wave = spacing * k
  for (let row = Math.floor(z0 / spacing); row * spacing < z0 + h / k; row++) {
    for (let col = Math.floor(x0 / spacing); col * spacing < x0 + w / k; col++) {
      const a = Math.sin(row * 17.77 + col * 1.17),
        b = Math.sin(row * 8.17 - col * 234.49)
      if (a < 0.35) continue
      const px = (col * spacing - x0) * k + b * wave * 0.34,
        py = (row * spacing - z0) * k + wave * 0.42 * a
      t.line(px, py, px + wave * 0.38, py - 1.5, '#c6fbe441', 1)
      t.line(px + wave * 0.25, py + 2.3, px + wave * 0.52, py + 2, '#d5fee633', 0.9)
    }
  }
  c.save()
  c.translate(w / 2 - view.x * k, h / 2 - view.z * k)
  c.scale(k, k)
  const grid = 100 / 2 ** Math.ceil(Math.log2(k))
  for (let x = -1200; x < 1500; x += grid) t.line(x, -1200, x, 1200, '#addbd620', 0.8 / k)
  for (let z = -1200; z < 1200; z += grid) t.line(-1200, z, 1500, z, '#addbd620', 0.8 / k)
  for (const gate of landfalls) {
    for (let i = 0; i < 16; i++)
      t.line(
        gate.x,
        gate.z,
        gate.x + 1600 * Math.cos((i * tau) / 16),
        gate.z + 1600 * Math.sin((i * tau) / 16),
        '#efcf861b',
        0.75 / k,
      )
  }
  if (view.x - w / (2 * k) < 285) waterSeven(c, t)
  if (view.x + w / (2 * k) > 585) enies(c, t)
  t.line(40, 96, 760, 96, ink, 5 / k)
  c.setLineDash([7 / k, 4 / k])
  t.line(40, 96, 760, 96, gold, 2 / k)
  t.line(oceanArch.x, oceanArch.z, -29, 96, '#8de5dc', 1.5 / k)
  c.setLineDash([])
  c.restore()
  const text = (str, x, y, size, color) => {
    c.font = '700 ' + size + 'px Manrope,sans-serif'
    c.textAlign = 'center'
    c.lineWidth = 3.5
    c.strokeStyle = ink
    c.strokeText(str, x, y)
    c.fillStyle = color
    c.fillText(str, x, y)
  }
  for (const [x, z, name] of [
    [400, 96, 'SEA RAILWAY'],
    [-29, 244, 'RESCUE ROUTE'],
  ]) {
    const p = project(view, { x, z })
    if (p.x > 60 && p.x < w - 60 && p.y > 28 && p.y < h - 56) text(name, p.x, p.y - 9, 10, gold)
  }
  const hits = []
  const loc = project(view, player)
  const used = [
    [loc.x - 14, loc.y - 14, loc.x + 14, loc.y + 14],
    [w - 81, 0, w, 87],
    [0, h - 50, 123, h],
    [w - 205, h - 59, w, h],
  ]
  const ranked = [...pins].sort((a, b) => Number(b === selected) - Number(a === selected))
  for (const pin of ranked) {
    const { x, y } = project(view, pin)
    if (x < 0 || y < 0 || x > w || y > h) continue
    const active = pin === selected,
      portal = pin.kind === 'Portal' || pin.kind === 'Rescue'
    const tint = portal ? teal : gold
    const r = active ? 8 : portal ? 6 : 4
    t.disk(x, y, r, active ? tint : ink, tint, 2)
    if (portal) t.disk(x, y, 2, active ? ink : teal)
    hits.push({ pin, x, y })
  }
  // Reserve every point before placing the labels, including the player's heading.
  for (const { x, y } of hits) used.push([x - 6, y - 6, x + 6, y + 6])
  for (const hit of hits) {
    const { pin, x, y } = hit
    c.font = '700 12px Manrope,sans-serif'
    const width = c.measureText(pin.name).width + 18
    for (const [s, dy] of [
      [1, 0],
      [-1, 0],
      [1, -27],
      [-1, 27],
      [1, 27],
      [-1, -27],
      [1, -54],
      [-1, 54],
    ]) {
      const a = x + s * 19 - (s < 0 ? width : 0),
        b = y + dy - 11
      if (
        a < 4 ||
        a + width > w - 4 ||
        b < 4 ||
        b + 22 > h - 4 ||
        used.some(([l, u, r, d]) => a < r + 3 && a + width > l - 3 && b < d + 3 && b + 22 > u - 3)
      )
        continue
      const color = pin === selected ? gold : pin.kind === 'Landmark' ? ivory : teal
      t.line(x + s * 5, y, a + (s < 0 ? width : 0), b + 11, color, 1)
      c.fillStyle = pin === selected ? '#61492c' : '#071d30ee'
      c.beginPath()
      c.roundRect(a, b, width, 22, 5)
      c.fill()
      text(pin.name, a + width / 2, b + 15, 12, color)
      hit.rect = [a, b, a + width, b + 22]
      used.push(hit.rect)
      break
    }
  }
  c.save()
  c.translate(loc.x, loc.y)
  c.rotate((bearing(player.yaw) * tau) / 360)
  t.disk(0, 0, 13, '#0baeb999', ivory, 1)
  c.beginPath()
  c.moveTo(0, -14)
  c.lineTo(8, 10)
  c.lineTo(0, 6)
  c.lineTo(-8, 10)
  c.closePath()
  c.fillStyle = '#fff'
  c.fill()
  c.strokeStyle = ink
  c.lineWidth = 1.5
  c.stroke()
  c.restore()
  rose(c, t, w - 45, 50)
  t.line(18, h - 18, 18 + grid * k, h - 18, ivory, 2)
  for (let i = 1; i < 4; i++)
    t.line(18 + (i * grid * k) / 4, h - 21, 18 + (i * grid * k) / 4, h - 18, ivory, 1)
  for (const x of [18, 18 + grid * k]) t.line(x, h - 23, x, h - 16, ivory, 2)
  text(grid + ' m', 18 + (grid * k) / 2, h - 26, 11, ivory)
  return hits
}
