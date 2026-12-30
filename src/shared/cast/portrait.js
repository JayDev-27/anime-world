import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { mix, sides, tau, tone } from './sculpt.js'

// Surface coordinates stay in millimeters on the head. Preserve the original
// 1024 / 384 pixels per mm. A 1248 × 832 atlas costs 1% less than 1024².
// The top two panels contain faces. The bottom two contain only the eyes.
const paper = 384
const dark = '#221d2a'
const css = (c) => typeof c === 'string' ? c : '#' + (c.isColor ? c : new T.Color(c)).getHexString()

export function portrait(design) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 1248
  canvas.height = 832
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = css(design.skin)
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(1024 / paper, 1024 / paper)
  function panel(column, blink, look) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(column * 234, blink ? 234 : 0, 234, blink ? 78 : 234)
    ctx.clip()
    ctx.translate(column * 234 + 117, blink ? 273 : 103)
    paint(ctx, look, blink)
    ctx.restore()
  }
  panel(0, 0, design)
  panel(0, 0.52, design)
  panel(1, 1, design)
  if (design.battle) {
    const { face = {}, active } = design
    panel(1, 0, { ...design, ...active, face: {
      ...face,
      fierce: (face.fierce || 0) + 0.14,
      browY: (face.browY ?? 24) - 2.2,
      smile: face.teeth ? face.smile : Math.min(-0.8, face.smile ?? 0),
      ...active?.face,
    } })
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

// Use derivatives of the continuous surface. A change of panel at the
// eyelid edge must never make the sampler choose the coarsest mip level.
// Hair and clothing use their own vertex colors, including at a distance.
export function faceColor(atlas, state) {
  const pose = N.reference('offset', 'vec2', state)
  return N.Fn(() => {
    const face = N.uv().sub(0.5).mul(paper)
    const eyes = N.oneMinus(N.step(31, N.abs(face.y))).mul(pose.y)
    const local = N.clamp(face, N.vec2(-113, -114), N.vec2(113, 94))
    const tile = N.vec2(N.mix(pose.x, pose.y.sub(1), N.min(eyes, 1)).mul(234).add(117),
      N.float(209).sub(N.min(eyes, 1).mul(170)))
    const scale = N.vec2(1 / 468, 1 / 312)
    const uv = local.add(tile).mul(scale)
    const color = N.texture(atlas, uv).grad(N.dFdx(local).mul(scale), N.dFdy(local).mul(scale))
    return N.mix(N.vec3(1), color.rgb, N.step(0.01, N.uv().x))
  })()
}

// Stagger blinks even when all the guests on a street mounted together.
// Focus lasts only through the active gesture and wins over a blink.
export function expression(id) {
  let hash = 17
  for (const ch of id) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0
  const gap = 2.6 + (hash % 251) / 100
  let next = 1.2 + (hash % 318) / 100
  const offset = new T.Vector2()
  return {
    offset,
    focus(on) { offset.set(on ? 1 : 0, 0) },
    update(time) {
      if (time - next >= 0.175) next += gap + 0.6 * Math.sin(next * 2.38)
      const t = time - next
      offset.y = offset.x || t < 0 || t >= 0.175 ? 0 : t < 0.039 || t > 0.109 ? 1 : 2
    },
  }
}

function paint(ctx, design, blink) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  function shape(path, c, stroke, weight = 1) {
    const p = typeof path === 'string' ? new Path2D(path) : path
    if (c) {
      ctx.fillStyle = css(c)
      ctx.fill(p)
    }
    if (stroke) {
      ctx.strokeStyle = css(stroke)
      ctx.lineWidth = weight
      ctx.stroke(p)
    }
    return p
  }
  const line = (p, c, weight) => shape(p, null, c, weight)
  function oval(x, y, rx, ry, fill, stroke, weight, rot = 0) {
    const p = new Path2D()
    p.ellipse(x, y, rx, ry, rot, 0, tau)
    if (fill?.addColorStop) {
      ctx.fillStyle = fill
      ctx.fill(p)
      shape(p, null, stroke, weight)
    } else shape(p, fill, stroke, weight)
  }
  const { skin, hair, face = {} } = design
  const {
    brows = tone(hair, 0.32), iris = 0x624230, right = iris,
    width = 28, height = 12, space = 44, size = 13, tilt = 0.09, pupil = 0.5,
    arch = 0, lash = 3, brow = 4, browY = 24, fierce = 0, lid = 0, blush = 0,
    smile = 2, mouth = 21, mouthY = 70, teeth, heavy, lashes, tired, stubble,
  } = face
  const lip = mix(skin, 0x521e24, 0.91)
  const blushTint = mix(skin, 0xd9374c, 0.56)
  const hollow = mix(skin, 0x85332a, 0.39)
  const shadow = mix(skin, 0x742334, 0.175)
  ctx.fillStyle = css(skin)
  ctx.fillRect(-184, -170, 368, 340)
  function glow(x, y, rx, ry, c, alpha) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx, ry)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, css(c))
    g.addColorStop(1, css(skin))
    ctx.globalAlpha = alpha
    oval(0, 0, 1, 1, g)
    ctx.restore()
  }
  const tools = { ctx, shape, line, oval, glow, dark, lip, shadow, hollow, skin, blink }
  for (const s of sides) {
    glow(71 * s, 28, 37, 25, blushTint, 0.22 + 0.64 * blush)
    if (blush > 0.48) for (let i = 0; i < 5; i++) {
      const x = s * (57 + i * 5)
      line('M' + x + ' 24 l-2 5', blushTint, 1.1)
    }
  }
  design.paint?.(tools, 'under')
  for (const s of sides) {
    ctx.save()
    ctx.scale(s, 1)
    ctx.translate(space, 0)
    ctx.rotate(-tilt)
    const w = width, h = height
    const corner = h * (0.35 + arch)
    const crease = 'M' + -w + ' ' + corner + ' Q0 ' + (h * 0.96) + ' ' + w + ' ' + (h * 0.24)
    const top = blink === 1 ? crease : blink ?
      'M' + -w + ' ' + corner + ' Q0 ' + (-h * 0.36) + ' ' + w + ' ' + (h * 0.025) :
      face.angular ? 'M' + -w + ' ' + corner + ' L' + w + ' ' + -h * 0.95 :
      'M' + -w + ' ' + corner + ' C' + -w * 0.65 + ' ' + -1.5*h +
      ' ' + 0.53*w + ' ' + -1.47*h + ' ' + w + ' ' + -0.32*h
    const bottom = face.angular ? ' L' + w * 0.84 + ' ' + h * 0.59 + ' L' + -w * 0.71 + ' ' + h * 0.87 + 'Z' :
      ' C' + (w * 0.98) + ' ' + 1.41*h + ' ' + -0.74*w + ' ' + 1.23*h + ' ' + -w + ' ' + corner
    if (tired) {
      shape('M-22 7 Q6 14 31 3 Q27 16 4 19 Q-15 18 -22 7', hollow)
      line('M-14 15 Q5 26 26 11 M8 22 L20 18', lip, 1.1)
    }
    ctx.save()
    ctx.translate(0, lid - 5)
    line(top, heavy ? dark : hollow, heavy ? 7 : 1.25)
    ctx.restore()
    if (blink < 1) {
      const sclera = shape(top + bottom + 'Z', (s === 1 ? face.rightSclera : null) || face.sclera || '#fffaf6')
      ctx.save()
      ctx.clip(sclera)
      const x = -w * 0.13, y = -(face.lookUp || 0)
      const tint = s === 1 ? right : iris
      const color = ctx.createLinearGradient(x, y - size, x, y + size)
      color.addColorStop(0, css(tone(tint, 0.18)))
      color.addColorStop(0.46, css(tone(tint, 0.74)))
      color.addColorStop(0.86, css(mix(tint, 0xfff6b6, 0.26)))
      color.addColorStop(1, css(tint))
      const rx = size * (face.roundness || 0.87)
      oval(x, y, rx, size, color, dark, 1.8)
      if (size > 8) for (let i = -3; i <= 3; i++) {
        const a = i * 0.32, dx = Math.sin(a) * rx, dy = Math.cos(a) * size
        const hi = mix(tint, 0xffffed, 0.45)
        line('M' + (x + dx * 0.6) + ' ' + (y + dy * 0.6) + ' l' + dx * 0.19 + ' ' + dy * 0.19, hi, 0.7)
      }
      if (pupil) oval(x, y - size * 0.025, rx * pupil, size * pupil * 1.1, face.pupilInk || '#151323')
      ctx.save()
      ctx.translate(0, h * 0.23)
      line(top, 'rgba(56,33,61,0.21)', h * 0.44)
      ctx.restore()
      if (!face.matte) {
        oval(x - s * rx * 0.4, y - size * 0.43, size * 0.22, size * 0.225, '#ffffff')
        oval(x + s * rx * 0.55, y + size * 0.49, size * 0.108, size * 0.104, '#fffcf3')
      }
      design.paintEye?.({ ...tools, s, x, y, rx, size })
      ctx.restore()
      if (face.angular) shape(top + bottom, null, dark, 1.44)
      else line('M' + w + ' ' + -0.32*h + bottom, dark, 1.32)
    }
    line(top, dark, lash)
    if (lashes) {
      ctx.save()
      ctx.translate(0, h * blink)
      shape('M' + (w - 9) + ' ' + -0.81*h + ' l15 -1 -4 6 5 -2 -9 8Z', dark)
      line('M' + (w - 5) + ' ' + -0.66*h + ' l5 -6', dark, 1.5)
      ctx.restore()
    }
    ctx.translate(0, -browY)
    ctx.rotate(-fierce)
    const browShape = 'M-29 3 Q-5 -4 13 -3 Q23 -2 34 2 Q14 0 10 ' + (-3 + brow * 0.7) +
      ' Q-8 ' + (-4 + brow) + ' -27 ' + (3 + brow) + 'Z'
    if (brow && face.angular) {
      shape('M-32 7 L28 -12 L36 -15 L25 ' + (-10 + brow) + ' L-25 ' + (6 + brow) + 'Z', brows, dark, 0.88)
    } else if (brow) shape(browShape, brows, dark, 0.88)
    ctx.restore()
  }
  if (design.nose !== 0) {
    shape('M0 13 Q-0.8 29 -6 39 L1 44 L6 41 Q2 30 0 13', shadow)
    line('M-4 39 l3 2.2 m3 0 l1.8 -1.2', lip, 1.1)
    line('M-1 34 l1.2 -2', mix(skin, 0xffffff, 0.64), 1.95)
  }
  if (stubble) for (let i = 0; i < 67; i++) {
    const x = 79 * Math.sin(i * 4.654)
    const y = 95 - 31 * Math.abs(x / 79) + 9 * Math.sin(i * 17.8)
    line('M' + x + ' ' + y + ' l' + -x * 0.023 + ' -3', mix(hollow, dark, 0.54), 1.1)
  }
  ctx.save()
  ctx.translate(0, mouthY)
  const upper = 'M' + -mouth + ' ' + -smile + ' Q0 ' + smile + ' ' + mouth + ' ' + -smile
  if (teeth) {
    shape(upper + ' Q0 ' + (2 * teeth + smile) + ' ' + -mouth + ' ' + -smile + 'Z', '#fffef7', lip, 1.8)
    if (teeth > 10) line('M' + (3 - mouth) + ' ' + (2 - smile) + ' Q0 ' + (teeth + smile) + ' ' + (mouth - 3) + ' ' + (2 - smile), hollow, 1)
  } else {
    line(upper, lip, 1.7)
    line('M-7 6 Q0 8 6 6', hollow, 1.26)
  }
  ctx.restore()
  design.paint?.(tools, 'over')
}

export function headShape(p, d) {
  const { skin, jaw = 1, chin = 1, nose = 1, elf = 0 } = d
  const rings = [
    [-113, 7 * jaw, 12, 53], [-107, 25 * jaw, 29, 40], [-97, 44 * jaw, 43, 31],
    // Blend angular jaws up into the cheek. A jump at -44 mm leaves
    // a protruding rim just below the ears on broad faces.
    [-80, 65 * jaw, 62, 16], [-65, 76 + 64 * (jaw - 1), 74, 8],
    [-51, 83 + 51 * (jaw - 1), 83, 1], [-44, 87 + 40 * (jaw - 1), 87, -1],
    [-39, 90 + 32 * (jaw - 1), 89, -2], [-35, 91 + 26 * (jaw - 1), 91, -3],
    [-27, 94 + 16 * (jaw - 1), 95, -5], [-13, 96 + 5 * (jaw - 1), 99, -7], [1, 97, 101, -8],
    [15, 98, 103, -8], [33, 100, 107, -9], [55, 99, 108, -10],
    [85, 91, 100, -10], [110, 74, 81, -10], [130, 45, 54, -10], [140, 5, 7, -8],
  ]
  const first = p.start(), n = 88
  for (const [y, rx, rz, center] of rings) {
    for (let i = 0; i < n; i++) {
      const a = tau * (i / n - 0.5)
      const x = Math.sin(a) * rx
      const face = Math.max(0, Math.cos(a))
      const bridge = 14 * nose * Math.exp(-((x / 12) ** 2) - ((y + 35) / (y > -35 ? 30 : 9)) ** 2)
      const socket = Math.exp(-(((Math.abs(x) - 42) / 24) ** 2) - (y / 13) ** 2)
      const z = center + rz * Math.cos(a) + face * (bridge - socket * 2.2 + 0.032 * x * x / 8)
      const u = 0.5 + T.MathUtils.clamp(a * 100, -177, 177) / paper
      p.vertex(x, y < 0 ? y * chin : y, z, 0xffffff, 0.92, u, 0.5 + y / paper)
    }
  }
  p.link(first, n, rings.length)
  for (const s of sides) {
    const edge = [s * 100, -19, -8]
    p.ball(skin, edge, [15, 28, 15], [0.2, 0, -s * 0.3], 14)
    p.ball(tone(skin, 0.69), [s * 104, -18, 4], [9, 19, 4], [0, s * 0.4, -s * 0.37], 12, 0)
    p.tube(skin, [[107 * s, -30, 7], [102 * s, -18, 9], [108 * s, -8, 7]], 3, 7)
    if (elf) {
      p.lock(skin, [[90 * s, -21, -7, 26, 16], [114 * s, -8, -13, 26, 10],
        [(120 + elf * 0.45) * s, 5, -22, 14, 7], [(119 + elf) * s, 25, -36]])
      p.lock(tone(skin, 0.73), [[101 * s, -25, 4, 9, 2], [115 * s, -6, -2, 14, 3],
        [(112 + elf * 0.83) * s, 16, -21]])
    }
  }
}
