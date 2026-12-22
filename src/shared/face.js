// The travelers' faces are flat vector art on a 1024 sheet. Draw the same
// construction from the look, so features stay crisp and follow the head mesh.
export const faceSize = 1024
export const faceSkin = '#ffd0b6'
const faceKeys = [
  'skin',
  'eyes',
  'iris',
  'irisRight',
  'pupil',
  'brows',
  'browColor',
  'nose',
  'mouth',
  'lips',
  'mark',
  'eyeSize',
  'eyeWidth',
  'eyeSpace',
  'eyeHeight',
  'eyeTilt',
  'irisSize',
  'browHeight',
  'browTilt',
  'browWeight',
  'noseHeight',
  'mouthWidth',
  'mouthHeight',
  'blush',
]
const plain = new Set([null, undefined, 0, 'original', 'none', 'oval'])
export const paintedFace = (look) => faceKeys.some((name) => !plain.has(look[name]))

function channels(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}
// Mix towards another colour. Used for every shadow and highlight, so darker
// skin keeps warm lines instead of a grey overlay.
export function mix(a, b, t) {
  const p = channels(a),
    q = channels(b)
  return (
    '#' +
    p
      .map((v, i) =>
        Math.round(v + (q[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
const lash = '#241c2f'

// Corners, lid heights and lash wing in sheet pixels for the viewer's left eye.
const shapes = {
  bright: {
    inner: [446, 378],
    outer: [204, 316],
    top: 250,
    low: 474,
    wing: 1,
    iris: [72, 90],
    flick: 2,
    lid: 252,
  },
  cool: {
    inner: [442, 376],
    outer: [200, 318],
    top: 278,
    low: 452,
    wing: 0.8,
    iris: [60, 76],
    flick: 1,
    lid: 282,
  },
  round: {
    inner: [436, 372],
    outer: [204, 352],
    top: 214,
    low: 500,
    wing: 0.45,
    iris: [78, 100],
    flick: 1,
    lid: 238,
  },
  almond: {
    inner: [450, 384],
    outer: [196, 326],
    top: 268,
    low: 446,
    wing: 0.9,
    iris: [62, 78],
    flick: 2,
    lid: 268,
  },
  sharp: {
    inner: [452, 392],
    outer: [190, 292],
    top: 282,
    low: 440,
    wing: 1.25,
    iris: [56, 72],
    flick: 1,
    lid: 276,
  },
  gentle: {
    inner: [440, 356],
    outer: [208, 368],
    top: 236,
    low: 478,
    wing: 0.55,
    iris: [72, 90],
    flick: 2,
    lid: 252,
  },
  sleepy: {
    inner: [446, 372],
    outer: [200, 348],
    top: 312,
    low: 464,
    wing: 0.7,
    iris: [66, 80],
    flick: 1,
    lid: 288,
  },
  fierce: {
    inner: [452, 398],
    outer: [196, 306],
    top: 304,
    low: 446,
    wing: 1,
    iris: [50, 64],
    flick: 0,
    lid: 284,
  },
}

function eye(c, name, skin, iris, look) {
  if (name === 'smiling') {
    c.strokeStyle = lash
    c.lineWidth = 19
    c.beginPath()
    c.moveTo(204, 384)
    c.quadraticCurveTo(322, 262, 442, 384)
    c.stroke()
    c.lineWidth = 9
    c.beginPath()
    c.moveTo(206, 380)
    c.lineTo(176, 366)
    c.moveTo(222, 362)
    c.lineTo(192, 340)
    c.stroke()
    return
  }
  const { inner, outer, top, low, wing, iris: size, flick, lid } = shapes[name]
  const [ix, iy] = inner,
    [ox, oy] = outer
  const upper = () => c.bezierCurveTo(ox + 62, top + 8, ix - 88, top - 4, ix, iy)
  const lower = () => c.bezierCurveTo(ix - 26, low - 26, ox + 78, low + 6, ox, oy)
  c.save()
  c.beginPath()
  c.moveTo(ox, oy)
  upper()
  lower()
  c.closePath()
  c.fillStyle = '#fffaf8'
  c.fill()
  c.clip()
  // Iris: rim, dark upper body, light lower crescent, pupil and catch lights.
  const k = 1 + 0.24 * look.irisSize
  const x = 316,
    y = 352,
    rx = size[0] * k,
    ry = size[1] * k
  const disc = (dx, dy, a, b, color) => {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x + dx, y + dy, a, b, 0, 0, 7)
    c.fill()
  }
  disc(0, 0, rx + 5, ry + 5, lash)
  disc(0, 0, rx - 3, ry - 3, mix(iris, '#30161c', 0.24))
  c.save()
  c.beginPath()
  c.ellipse(x, y, rx - 3, ry - 3, 0, 0, 7)
  c.clip()
  disc(0, ry * 0.44, rx * 0.84, ry * 0.6, mix(iris, '#fff6b8', 0.3))
  disc(0, ry * 0.72, rx * 0.5, ry * 0.24, mix(iris, '#fffbe4', 0.55))
  c.fillStyle = lash + '55'
  c.fillRect(x - rx, y - ry, rx * 2, ry * 0.84)
  c.restore()
  const pupil = look.pupil
  if (pupil === 'oval') disc(0, -ry * 0.1, rx * 0.56, ry * 0.7, '#20142a')
  else if (pupil === 'dot') disc(0, 0, rx * 0.3, ry * 0.32, '#20142a')
  else if (pupil === 'slit') disc(0, 0, rx * 0.15, ry * 0.8, '#20142a')
  else if (pupil === 'ring') {
    disc(0, 0, rx * 0.56, ry * 0.58, '#20142a')
    disc(0, 0, rx * 0.36, ry * 0.38, mix(iris, '#ffffff', 0.35))
    disc(0, 0, rx * 0.15, ry * 0.16, '#20142a')
  } else if (pupil === 'star') {
    c.fillStyle = '#20142a'
    c.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        r = i % 2 ? 0.28 : 0.68
      c.lineTo(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r)
    }
    c.fill()
  }
  disc(rx * 0.44, -ry * 0.36, 18 * k, 18 * k, '#ffffff')
  disc(rx * 0.11, -ry * 0.62, 6 * k, 6 * k, '#ffffff')
  disc(-rx * 0.39, ry * 0.44, 9.5 * k, 9.5 * k, '#fff4bd')
  // The lid casts one flat shadow over the white and the iris.
  c.fillStyle = '#4a3f5a4d'
  c.beginPath()
  c.moveTo(ox - 40, oy - 200)
  c.lineTo(ix + 40, oy - 200)
  c.lineTo(ix, iy + 2)
  c.bezierCurveTo(ix - 88, top + 44, ox + 62, top + 54, ox, oy + 30)
  c.fill()
  c.restore()
  // Upper lash: a tapered stroke with a wing at the outer corner.
  c.fillStyle = lash
  c.beginPath()
  c.moveTo(ox - 38 * wing, oy - 54 * wing)
  c.lineTo(ox + 26, oy - 34)
  c.bezierCurveTo(ox + 78, top - 18, ix - 84, top - 26, ix, iy + 4)
  c.bezierCurveTo(ix - 92, top + 18, ox + 72, top + 26, ox + 18, oy + 6)
  c.lineTo(ox + 18, oy + 34)
  c.lineTo(ox - 2, oy)
  c.closePath()
  c.fill()
  for (let i = 0; i < flick - 1; i++) {
    c.beginPath()
    c.moveTo(ox + 8, oy + 4)
    c.lineTo(ox - 42 * wing, oy - 30 * wing)
    c.lineTo(ox + 10, oy - 24)
    c.fill()
  }
  // Fold and lower lid.
  const line = mix(skin, '#6a2430', 0.5)
  c.strokeStyle = line
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(ox + 40, lid + 12)
  c.quadraticCurveTo(ox + 122, lid - 24, ix - 48, lid + 38)
  c.stroke()
  c.strokeStyle = mix(skin, '#3b1626', 0.75)
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(ox + 18, oy + (low - oy) * 0.52)
  c.quadraticCurveTo(ox + 38, low - 30, ox + 66, low - 28)
  c.moveTo(ix - 90, low - 28)
  c.quadraticCurveTo(ix - 52, low - 28, ix - 33, low - 52)
  c.stroke()
}

const browArt = {
  arched: [[190, 232], [318, 158], [452, 244], 17],
  straight: [[188, 214], [320, 196], [452, 226], 18],
  bold: [[184, 230], [306, 158], [456, 250], 32],
  angled: [[192, 190], [318, 178], [458, 268], 22],
  soft: [[196, 236], [324, 180], [440, 216], 12],
  short: [[262, 214], [330, 178], [432, 224], 27],
}
function brow(c, name, color, look) {
  const [a, b, d, weight] = browArt[name]
  const w = weight * (1 + 0.55 * look.browWeight)
  c.save()
  c.translate(0, -34 * look.browHeight)
  c.translate(320, 215)
  c.rotate(0.2 * look.browTilt)
  c.translate(-320, -215)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(...a)
  c.quadraticCurveTo(b[0], b[1], d[0], d[1])
  c.lineTo(d[0], d[1] + w)
  c.quadraticCurveTo(b[0] - 12, b[1] + w * 1.4, a[0], a[1])
  c.fill()
  c.restore()
}

function nose(c, name, skin, look) {
  if (name === 'bare') return
  c.save()
  c.translate(0, -30 * look.noseHeight)
  const shade = mix(skin, '#a03a3a', 0.4),
    line = mix(skin, '#40171f', 0.72)
  c.fillStyle = shade
  if (name === 'shadow') {
    c.beginPath()
    c.moveTo(512, 486)
    c.lineTo(486, 552)
    c.lineTo(515, 576)
    c.lineTo(533, 556)
    c.lineTo(512, 560)
    c.fill()
  }
  c.strokeStyle = line
  c.lineWidth = 6
  c.beginPath()
  if (name === 'button') {
    c.moveTo(498, 556)
    c.quadraticCurveTo(512, 568, 526, 556)
  } else {
    c.moveTo(505, 530)
    c.lineTo(496, 555)
    c.lineTo(510, 564)
  }
  c.stroke()
  c.restore()
}

function mouth(c, name, skin, look) {
  c.save()
  c.translate(512, 684 - 34 * look.mouthHeight)
  const k = 1 + 0.36 * look.mouthWidth
  c.scale(k, 0.5 + 0.5 * k)
  const line = look.lips ? mix(look.lips, '#2a1020', 0.55) : lash
  const inside = '#7c2738',
    tooth = '#fffaf2'
  c.strokeStyle = line
  c.lineWidth = 6
  const path = (draw, fill) => {
    c.beginPath()
    draw()
    if (fill) {
      c.fillStyle = fill
      c.fill()
    } else c.stroke()
  }
  if (look.lips && !['open', 'grin', 'fang'].includes(name)) {
    c.fillStyle = look.lips
    c.beginPath()
    c.moveTo(-52, 0)
    c.quadraticCurveTo(-24, -20, 0, -9)
    c.quadraticCurveTo(24, -20, 52, 0)
    c.quadraticCurveTo(0, 38, -52, 0)
    c.fill()
  }
  const arc = (w, y, bend) => () => {
    c.moveTo(-w, y)
    c.quadraticCurveTo(0, bend, w, y)
  }
  if (name === 'smile')
    path(() => {
      c.moveTo(-68, -17)
      c.quadraticCurveTo(0, 14, 68, -17)
      c.quadraticCurveTo(0, 40, -68, -17)
    }, line)
  else if (name === 'calm') path(arc(48, 3, 0))
  else if (name === 'pout')
    path(() => {
      c.moveTo(-40, 10)
      c.quadraticCurveTo(0, -18, 40, 10)
    })
  else if (name === 'smirk')
    path(() => {
      c.moveTo(-46, 6)
      c.quadraticCurveTo(20, 18, 64, -20)
      c.moveTo(56, -28)
      c.lineTo(70, -14)
    })
  else if (name === 'curl')
    path(() => {
      c.moveTo(-58, -10)
      c.quadraticCurveTo(-30, 24, 0, -4)
      c.quadraticCurveTo(30, 24, 58, -10)
    })
  else {
    const h = name === 'open' ? 62 : 48,
      w = name === 'open' ? 44 : 72
    const shape = () => {
      c.moveTo(-w, -14)
      c.quadraticCurveTo(0, name === 'open' ? -22 : 0, w, -14)
      c.quadraticCurveTo(w * 0.62, h, 0, h)
      c.quadraticCurveTo(-w * 0.62, h, -w, -14)
    }
    c.save()
    c.beginPath()
    shape()
    c.clip()
    c.fillStyle = inside
    c.fillRect(-90, -40, 180, 130)
    c.fillStyle = '#d9717a'
    c.beginPath()
    c.ellipse(0, h, w * 0.6, h * 0.42, 0, 0, 7)
    c.fill()
    c.fillStyle = tooth
    if (name === 'grin') c.fillRect(-90, -40, 180, 54)
    else if (name === 'open') c.fillRect(-90, -40, 180, 32)
    else {
      c.beginPath()
      c.moveTo(24, -14)
      c.lineTo(46, -14)
      c.lineTo(37, 20)
      c.fill()
    }
    c.restore()
    path(shape)
  }
  c.strokeStyle = mix(skin, '#7a2a32', 0.42)
  c.lineWidth = 4
  if (!['open', 'grin', 'fang'].includes(name)) path(arc(24, 46, 55))
  c.restore()
}

function markings(c, look, skin) {
  const ink = look.markColor ?? mix(skin, '#8a2f35', 0.45)
  c.fillStyle = c.strokeStyle = ink
  const { mark } = look
  if (mark === 'freckles')
    for (let i = 0; i < 22; i++) {
      const s = i % 2 ? 1 : -1,
        u = (i * 0.618) % 1,
        v = (i * 0.3819) % 1
      c.beginPath()
      c.arc(512 + s * (70 + u * 190), 474 + v * 74, 3.4 + 2.6 * ((i * 0.27) % 1), 0, 7)
      c.fill()
    }
  else if (mark === 'mole') {
    c.fillStyle = look.markColor ?? '#3a1c24'
    c.beginPath()
    c.arc(636, 640, 8, 0, 7)
    c.fill()
  } else if (mark === 'scar' || mark === 'eyescar') {
    c.lineWidth = 9
    c.beginPath()
    if (mark === 'scar') {
      c.moveTo(642, 512)
      c.lineTo(806, 566)
      for (let i = 0; i < 3; i++) {
        c.moveTo(686 + i * 38, 504 + i * 13)
        c.lineTo(674 + i * 38, 548 + i * 13)
      }
    } else {
      c.moveTo(742, 168)
      c.quadraticCurveTo(700, 340, 724, 560)
    }
    c.stroke()
  } else if (mark === 'stripes')
    for (const s of [-1, 1])
      for (let i = 0; i < 2; i++) {
        c.beginPath()
        c.moveTo(512 + s * 118, 502 + i * 44)
        c.lineTo(512 + s * 316, 474 + i * 44)
        c.lineTo(512 + s * 308, 494 + i * 44)
        c.lineTo(512 + s * 122, 520 + i * 44)
        c.fill()
      }
  else if (mark === 'tears')
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(512 + s * 182, 456)
      c.lineTo(512 + s * 210, 456)
      c.lineTo(512 + s * 198, 690)
      c.fill()
    }
  else if (mark === 'star' || mark === 'brow') {
    const [x, y, r, n] = mark === 'star' ? [742, 540, 44, 5] : [512, 112, 38, 4]
    c.beginPath()
    for (let i = 0; i < n * 2; i++) {
      const a = (i * Math.PI) / n - Math.PI / 2,
        q = i % 2 ? r * 0.4 : r
      c.lineTo(x + Math.cos(a) * q * (n === 4 ? 0.7 : 1), y + Math.sin(a) * q)
    }
    c.fill()
  } else if (mark === 'bandage') {
    c.save()
    c.translate(512, 530 - 30 * look.noseHeight)
    c.fillStyle = look.markColor ?? '#f3dcc0'
    c.strokeStyle = '#8a5a4877'
    c.lineWidth = 4
    c.beginPath()
    c.roundRect(-104, -26, 208, 52, 22)
    c.fill()
    c.stroke()
    c.fillStyle = '#ffffff66'
    c.fillRect(-34, -25, 68, 50)
    c.restore()
  }
}

export function drawFace(c, look, slot) {
  const female = slot === 'female'
  const skin = look.skin ?? faceSkin
  const shape = look.eyes === 'original' ? (female ? 'bright' : 'cool') : look.eyes
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = skin
  c.fillRect(0, 0, faceSize, faceSize)
  c.lineCap = c.lineJoin = 'round'
  const rosy = Math.max(look.blush, female ? 0.45 : 0)
  const hue = mix(skin, '#ff5a5f', 0.5)
  if (rosy)
    for (const x of [246, 778]) {
      const glow = c.createRadialGradient(0, 0, 8, 0, 0, 108)
      glow.addColorStop(0, hue)
      glow.addColorStop(1, hue + '00')
      c.save()
      c.globalAlpha = Math.min(1, rosy * 1.25)
      c.translate(x, 472)
      c.scale(1, 0.48)
      c.fillStyle = glow
      c.fillRect(-120, -120, 240, 240)
      c.restore()
    }
  const browName = look.brows === 'original' ? (female ? 'arched' : 'straight') : look.brows
  const browInk = look.browColor
    ? mix(look.browColor, '#1c1220', 0.35)
    : female
      ? '#572c38'
      : '#241c30'
  // Both sides share one drawing. The sheet mirrors at x = 512.
  for (const side of [0, 1]) {
    c.save()
    if (side) {
      c.translate(faceSize, 0)
      c.scale(-1, 1)
    }
    c.save()
    c.translate(320 - 26 * look.eyeSpace, 352 - 32 * look.eyeHeight)
    c.rotate(0.15 * look.eyeTilt)
    const k = 1 + 0.2 * look.eyeSize
    c.scale(k * (1 + 0.14 * look.eyeWidth), k)
    c.translate(-320, -352)
    // The traveler's left eye is on the viewer's right.
    const iris = (side ? look.iris : (look.irisRight ?? look.iris)) ?? '#e9a429'
    eye(c, shape, skin, iris, look)
    c.restore()
    brow(c, browName, browInk, look)
    c.restore()
  }
  nose(c, look.nose === 'original' ? (female ? 'line' : 'shadow') : look.nose, skin, look)
  mouth(c, look.mouth === 'original' ? (female ? 'smile' : 'calm') : look.mouth, skin, look)
  markings(c, look, skin)
}

// Move the head's bind-space vertices. Offsets fade out before the neck, so
// the skin stays closed under the collar.
const skulls = {
  male: { eye: 1.45, chin: 1.35, nose: 1.411 },
  female: { eye: 1.372, chin: 1.29, nose: 1.337 },
}
const bell = (d, s) => Math.exp(-((d / s) ** 2))
export const sculptKeys = ['faceWidth', 'jaw', 'chin', 'cheeks', 'ears', 'noseSize']
export function sculpt(slot, look, [x, y, z], out = []) {
  const s = skulls[slot]
  const front = Math.max(0, Math.min(1, (z + 0.01) / 0.06))
  const wide = 0.05 * look.faceWidth * bell(y - s.eye + 0.03, 0.062)
  const jaw = 0.1 * look.jaw * bell(y - s.chin - 0.024, 0.026) * (0.35 + 0.65 * front)
  const cheek =
    0.0045 * look.cheeks * bell(y - s.eye + 0.036, 0.022) * bell(Math.abs(x) - 0.052, 0.026)
  let u = x * (1 + wide + jaw) + Math.sign(x) * cheek,
    v = y - 0.011 * look.chin * bell(y - s.chin, 0.024) * front,
    w = z + cheek * front + 0.011 * look.noseSize * bell(x, 0.011) * bell(y - s.nose, 0.014) * front
  // Ear tips: only the outer shell above the middle of the ear moves.
  const shell = Math.max(0, Math.min(1, (Math.abs(x) - 0.0735) / 0.009))
  const tip =
    look.ears *
    shell *
    Math.max(0, Math.min(1, (y - s.eye + 0.02) / 0.034)) *
    bell(z + 0.004, 0.034)
  if (tip > 0) {
    u += Math.sign(x) * 0.022 * tip
    v += 0.034 * tip
    w -= 0.024 * tip
  }
  out[0] = u
  out[1] = v
  out[2] = w
  return out
}
