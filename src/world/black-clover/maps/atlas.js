import { cover } from './land.js'
import {
  arcade,
  field,
  giant,
  halls,
  hideout,
  landmarks,
  lots,
  noise,
  palace,
  pitch,
  places,
  roads,
  skullAt,
  span,
  towerRadius,
  walls,
  castleWall,
  kitenWall,
  wallRadius,
} from './plan.js'

export const half = 790
const row = span * 2 + 1
/** One pixel for every height sample, shaded from the northwest. */
function relief() {
  const paper = document.createElement('canvas')
  paper.width = paper.height = row
  const c = paper.getContext('2d')
  const image = c.createImageData(row, row)
  const mask = [0, 0, 0, 0]
  const tones = {
    deep: [58, 118, 150],
    sea: [104, 180, 190],
    grass: [142, 170, 98],
    wood: [92, 132, 82],
    rock: [176, 158, 124],
    paved: [214, 198, 162],
    sand: [236, 216, 164],
    soil: [168, 126, 84],
  }
  for (let j = 0; j < row; j++)
    for (let i = 0; i < row; i++) {
      const x = (i - span) * pitch,
        z = (j - span) * pitch
      const h = field[j * row + i]
      const left = field[j * row + Math.max(0, i - 1)],
        above = field[Math.max(0, j - 1) * row + i]
      const steep = Math.hypot(h - left, h - above) / pitch
      cover(x, z, mask)
      let tone = tones.grass
      if (h < 0) tone = h < -3 ? tones.deep : tones.sea
      else if (mask[0] > 0.5) tone = tones.paved
      else if (mask[3] > 0.4) tone = tones.sand
      else if (mask[2] > 0.5) tone = tones.soil
      else if (steep > 0.75) tone = tones.rock
      else if (noise(x * 0.0105 + 31, z * 0.0105 + 17) + 0.45 * noise(x * 0.031, z * 0.031) > 0.16)
        tone = tones.wood
      const contour =
        h > 0 &&
        (Math.floor(left / 10) !== Math.floor(h / 10) ||
          Math.floor(above / 10) !== Math.floor(h / 10))
      const sun = h < 0 ? 0 : Math.max(-44, Math.min(38, (h - left + h - above) * 11))
      const k = (j * row + i) * 4
      for (let n = 0; n < 3; n++)
        image.data[k + n] = tone[n] + sun - (contour ? 16 : 0) + 5 * Math.sin(i * 2.7 + j * 1.9)
      image.data[k + 3] = 255
    }
  c.putImageData(image, 0, 0)
  return paper
}
let sheet
/** Everything at metre scale. Shared by the atlas and the round map. */
function paint() {
  if (sheet) return sheet
  sheet = document.createElement('canvas')
  sheet.width = sheet.height = half * 4
  const c = sheet.getContext('2d')
  c.scale(2, 2)
  c.translate(half, half)
  const reach = span * pitch
  c.fillStyle = '#8a9a6a'
  c.fillRect(-half, -half, half * 2, half * 2)
  c.drawImage(relief(), -reach - pitch / 2, -reach - pitch / 2, row * pitch, row * pitch)
  c.lineJoin = c.lineCap = 'round'
  for (const [extra, color] of [
    [1.8, '#6d5740'],
    [0, '#efdcae'],
  ])
    for (const r of roads) {
      c.strokeStyle = color
      c.lineWidth = r.w * 1.6 + extra
      c.beginPath()
      for (const [x, z] of r.line) c.lineTo(x, z)
      c.stroke()
    }
  const roof = {
    city: '#4a6da8',
    stone: '#6b7f95',
    timber: '#a5633f',
    coast: '#cc6a42',
    cottage: '#8a6a48',
  }
  const block = (x, z, yaw, w, d, color) => {
    c.save()
    c.translate(x, z)
    c.rotate(-yaw)
    c.fillStyle = '#2c2a2e70'
    c.fillRect(-w / 2 + 0.8, -d / 2 + 1.1, w, d)
    c.fillStyle = color
    c.fillRect(-w / 2, -d / 2, w, d)
    c.fillStyle = '#ffffff30'
    c.fillRect(-w / 2, -d / 2, w, d / 2)
    c.restore()
  }
  for (const lot of lots) block(lot.x, lot.z, lot.yaw, lot.w, lot.d, roof[lot.style] ?? '#8a6a48')
  const ring = (x, z, r, w, color) => {
    c.beginPath()
    c.arc(x, z, r, 0, 7)
    c.lineWidth = w + 2
    c.strokeStyle = '#4b463f'
    c.stroke()
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  ring(0, 0, wallRadius, 5, '#f2ecdc')
  ring(0, 14, castleWall, 3.4, '#fdf8ea')
  ring(520, 30, kitenWall, 4, '#dccfae')
  ring(118, -356, 33, 16, '#dccba2')
  ring(56, -694, towerRadius, 3.4, '#a65f42')
  for (const list of [walls.capital, walls.kiten])
    for (const { gate, x, z, a } of list) if (gate) block(x, z, a, 13, 7, '#3f5f9d')
  block(0, 35, 0, 25, 36, '#c9707a')
  block(-29, 14, Math.PI / 2, 24, 14, '#6b7f9f')
  block(29, 14, Math.PI / 2, 24, 14, '#8a332c')
  block(halls.knights.x, halls.knights.z, halls.knights.yaw, 40, 26, '#33548f')
  c.fillStyle = '#8f8a80'
  c.beginPath()
  c.arc(halls.parliament.x, halls.parliament.z, 15, 0, 7)
  c.fill()
  block(landmarks.church.x, landmarks.church.z, landmarks.church.yaw, 9, 17, '#5a4a46')
  block(landmarks.school.x, landmarks.school.z, landmarks.school.yaw, 11, 7, '#7a5136')
  block(landmarks.cathedral.x, landmarks.cathedral.z, 0, 22, 30, '#b8452f')
  block(palace.x, palace.z, 0, 34, 34, '#d6a943')
  block(hideout.x, hideout.z, hideout.yaw, 36, 21, '#4d5872')
  block(hideout.x + 2, hideout.z, hideout.yaw, 16, 14, '#6f4a3a')
  c.fillStyle = '#e8dcc0'
  c.beginPath()
  c.ellipse(skullAt.x, skullAt.z, 11, 9, 0, 0, 7)
  c.fill()
  c.fillStyle = '#4c7a37d0'
  c.beginPath()
  c.arc(giant.x, giant.z, 34, 0, 7)
  c.fill()
  c.strokeStyle = '#c2512f'
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(arcade.from, arcade.z)
  c.lineTo(arcade.to, arcade.z)
  c.stroke()
  return sheet
}
export function drawKingdom(c, { x, z, width, scale }) {
  const reach = width / scale
  c.fillStyle = '#8a9a6a'
  c.fillRect(x - reach / 2, z - reach / 2, reach, reach)
  c.drawImage(paint(), -half, -half, half * 2, half * 2)
}
const names = [
  ['COMMON REALM', 390, -180],
  ['NOBLE REALM', -330, -60],
  ['ROYAL REALM', -250, 236],
  ['FORSAKEN REALM', 330, -560],
  ['Southern Sea', -120, 600],
]
export function chart(canvas) {
  const c = canvas.getContext('2d')
  const k = canvas.width / (half * 2)
  c.imageSmoothingQuality = 'high'
  c.drawImage(paint(), 0, 0, canvas.width, canvas.height)
  c.scale(k, k)
  c.translate(half, half)
  c.textAlign = 'center'
  c.lineJoin = 'round'
  const write = (text, x, z, size, color) => {
    c.font = `600 ${size}px Cinzel, serif`
    c.lineWidth = size * 0.24
    c.strokeStyle = '#1f2f3a'
    c.strokeText(text, x, z)
    c.fillStyle = color
    c.fillText(text, x, z)
  }
  for (const [name, x, z] of names) write(name, x, z, 27, '#ffe8bf')
  for (const { name, x, z, r } of Object.values(places))
    if (r > 50 && name !== 'Clover Castle')
      write(name, x, name.endsWith('Colosseum') ? z - r - 12 : z + r + 24, 21, '#fff5de')
  write('N', 720, -690, 40, '#ffe8bf')
  c.strokeStyle = '#ffe8bf'
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(-730, 700)
  c.lineTo(-730, 712)
  c.lineTo(-530, 712)
  c.lineTo(-530, 700)
  c.stroke()
  write('200 m', -630, 696, 24, '#ffe8bf')
}
