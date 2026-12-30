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
      call: face.shout,
      ...(face.shout && { tilt: (face.tilt ?? 0.09) + 0.085, height: (face.height ?? 12) * 0.87 }),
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
    let face = N.uv().sub(0.5).mul(paper)
    if (state.speech) {
      // Compress the mouth within its painted panel, pinning the nose,
      // cheeks and bottom of the chin. Keep one atlas and one draw.
      const mouth = N.reference('speech', 'vec4', state)
      const y = face.y.add(mouth.y)
      const span = N.select(y.lessThan(0), mouth.z, mouth.z.mul(0.58))
      const where = y.abs().div(span)
      const inside = where.div(mouth.x)
      const outside = N.oneMinus(N.smoothstep(mouth.x, 1.4, where))
      const mask = N.oneMinus(N.smoothstep(mouth.w, mouth.w.add(9), face.x.abs()))
      const delta = N.min(inside, outside).mul(N.oneMinus(mouth.x)).mul(mask)
      face = N.vec2(face.x, face.y.add(delta.mul(span).mul(N.sign(y))))
    }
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
export function expression(id, jaw, design) {
  let hash = 17
  for (const ch of id) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0
  const gap = 2.6 + (hash % 251) / 100
  let next = 1.2 + (hash % 318) / 100
  const offset = new T.Vector2()
  const speech = jaw ? new T.Vector4(1, design.mouthY ?? 70, design.shout, callWidth(design)) : null
  return {
    offset, speech,
    focus(on) {
      offset.set(on ? 1 : 0, 0)
      if (jaw) {
        jaw.rotation.x = 0
        speech.x = on ? 0.12 : 1
      }
    },
    articulate: jaw ? (t, release, hit) => {
      const peak = Math.max(0.04, release)
      const end = Math.min(peak + 0.38, hit + 0.27)
      const open = T.MathUtils.smoothstep(t, peak * 0.27, peak) *
        (1 - T.MathUtils.smoothstep(t, peak + 0.052, end))
      speech.x = 0.12 + open * 0.88
      jaw.rotation.x = design.shout * 0.0046 * open
    } : null,
    update(time) {
      if (time - next >= 0.175) next += gap + 0.6 * Math.sin(next * 2.38)
      const t = time - next
      offset.y = offset.x || t < 0 || t >= 0.175 ? 0 : t < 0.039 || t > 0.109 ? 1 : 2
    },
  }
}

function callWidth(face) {
  return Math.max(face.mouth ?? 21, face.shout * 1.08 + 4)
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
  // Ink mass, crease depth and the path of the corner vary with the
  // supplied eye proportions. Keep the same aperture for custom pupils.
  const { clamp, smoothstep } = T.MathUtils
  const sharp = clamp((tilt - 0.03) * 2.48 + fierce * 1.2 + (12 - height) * 0.051 +
    (tired ? 0.21 : 0), 0, 1)
  const lip = mix(skin, 0x481923, 0.88)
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
    const corner = h * (0.34 + arch + sharp * 0.09)
    const end = h * (blink * 0.24 - (1 - blink) * (face.angular ? 0.95 : 0.32 + sharp * 0.34))
    const start = `M${-w} ${corner}`
    const crest = -h * (1.5 - sharp * 0.28), outer = -h * (1.47 + sharp * 0.09)
    const top = start + (blink ? `Q0 ${h * (2.61 * blink - 1.65)} ${w} ${end}` :
      face.angular ? `L${w} ${end}` :
      `C${w * (-0.65 + sharp * 0.32)} ${crest} ${w * 0.61} ${outer} ${w} ${end}`)
    const bottom = face.angular ? `L${w * 0.84} ${h * 0.59} L${-w * 0.71} ${h * 0.87}Z` :
      `C${w * 0.98} ${h * (1.41 - sharp * 0.19)} ${-w * 0.74} ${h * 1.23} ${-w} ${corner}`
    if (tired) {
      shape('M-22 7 Q6 14 31 3 Q27 16 4 19 Q-15 18 -22 7', hollow)
      line('M-14 15 Q5 26 26 11 M8 22 L20 18', lip, 1.1)
    }
    if (heavy) {
      ctx.save()
      ctx.translate(0, lid - 5)
      line(top, dark, 7)
      ctx.restore()
    } else if (!face.angular) {
      const fold = lid - 4.7 + h * (blink - 0.93)
      line(`M${-w * 0.69} ${fold + 3.4} Q${w * 0.15} ${fold - 5.4} ${w * 0.81} ${fold + sharp * 4}`,
        mix(hollow, lip, tired ? 0.39 : 0.14), 1.04 + sharp * 0.28)
    }
    if (blink < 1) {
      const sclera = shape(top + bottom + 'Z', (s === 1 ? face.rightSclera : null) || face.sclera || '#fffaf6')
      ctx.save()
      ctx.clip(sclera)
      const x = -w * 0.13, y = -(face.lookUp || 0)
      const tint = s === 1 ? right : iris
      const color = ctx.createLinearGradient(x, y - size, x, y + size)
      color.addColorStop(0, css(tone(tint, 0.13)))
      color.addColorStop(0.42, css(tone(tint, 0.51)))
      color.addColorStop(0.56, css(tint))
      color.addColorStop(0.84, css(mix(tint, 0xfff6b6, face.matte ? 0.13 : 0.28)))
      color.addColorStop(1, css(tone(tint, 0.66)))
      const rx = size * (face.roundness || 0.87)
      oval(x, y, rx, size, color, dark, 1.8)
      if (size > 7 && !face.matte) {
        const hi = mix(tint, 0xffffed, 0.51)
        const rim = new Path2D()
        rim.ellipse(x, y, rx * 0.71, size * 0.72, 0, 0.59, 2.65)
        line(rim, hi, 0.88)
        for (let i = -4; i <= 4; i++) {
          const a = i * 0.293, dx = Math.sin(a) * rx, dy = Math.cos(a) * size
          line(`M${x + dx * 0.57} ${y + dy * 0.57} l${dx * 0.21} ${dy * 0.21}`, i % 2 ? hi : tint, 0.74)
        }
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
      else {
        line(`M${w} ${end}` + bottom, mix(hollow, dark, tired ? 0.92 : 0.75), 1.18)
        line(`M${w} ${end} Q${w} ${h * 0.55} ${w * 0.65} ${h * 0.71}`, dark, 1.34)
      }
    }
    line(top, dark, face.angular ? lash : lash * 0.8)
    if (!face.angular) {
      const crown = blink ? h * (1.55 * blink - 1.08) : outer
      shape(top + `Q${w * 0.54} ${crown - lash} ${w * 0.02} ${crown * 0.7 - lash * 0.68}
        Q${-w * 0.55} ${crown * 0.69} ${-w} ${corner}Z`, dark)
    }
    if (lashes) {
      const length = w * 0.29
      shape(`M${w - 8} ${end - 3} l${length + 9} -3 -6 6 5 -1 -11 5Z`, dark)
      shape(`M${w - 8} ${end - 3} l7 -7 -2 9Z`, dark)
    }
    ctx.translate(0, -browY)
    ctx.rotate(-fierce)
    const rise = 3.4 + sharp * 2.6 + (lashes ? 1.7 : 0)
    const tail = Math.min(37, w + 7.5)
    const root = Math.min(31, w + 2.4)
    const browShape = `M${-root} 3 Q-5 ${-rise} 12 ${-rise * 0.9}
      Q${tail * 0.78} ${-rise * 0.78} ${tail} ${1 + sharp * 2.2}
      Q18 ${-rise + brow * 0.51} 10 ${-rise + brow * 0.91}
      Q-6 ${brow - rise} ${2 - root} ${3 + brow} l-2 -1Z`
    if (brow && face.angular) {
      shape('M-32 7 L28 -12 L36 -15 L25 ' + (-10 + brow) + ' L-25 ' + (6 + brow) + 'Z', brows, dark, 0.88)
    } else if (brow) {
      shape(browShape, brows, dark, Math.min(0.96, 0.33 + brow * 0.115))
      if (brow > 4.8) line(`M${-root} 4 l-2 -2 M${3 - root} 3 l1 -3`, brows, 1.2)
    }
    ctx.restore()
  }
  if (design.nose !== 0) {
    const scale = design.nose ?? 1, plane = smoothstep(scale, 0.76, 1.3)
    ctx.save()
    ctx.translate(0, 37)
    ctx.scale(0.72 + scale * 0.3, 0.62 + 0.39 * scale)
    shape('M-0.4 -26 Q-1.3 -7 -6 1 L-1 6 6 4 2.7 0 0 -13Z', shadow)
    shape('M-6 1 L-1 6 4.8 4.1 0 3.7Z', mix(hollow, lip, plane * 0.36))
    if (plane > 0.4) {
      line('M-2 -14 L-4 -5 -7 0', hollow, 0.78 + plane * 0.57)
      line('M-5 4 l3 1 M4 4 l2 -1', lip, 1.27)
    } else line('M-4 1 l2 1.7', mix(hollow, lip, 0.87), 1.31)
    line('M1 -4 l1.5 2.7', mix(skin, 0xfffaf2, 0.6), 1.93)
    ctx.restore()
  }
  if (stubble) for (let i = 0; i < 67; i++) {
    const x = 79 * Math.sin(i * 4.654)
    const y = 95 - 31 * Math.abs(x / 79) + 9 * Math.sin(i * 17.8)
    line('M' + x + ' ' + y + ' l' + -x * 0.023 + ' -3', mix(hollow, dark, 0.54), 1.1)
  }
  ctx.save()
  ctx.translate(0, mouthY)
  const { smirk = 0, call = 0 } = face
  const left = -smile + smirk, rightY = -smile - smirk
  const upper = `M${-mouth} ${left} Q0 ${smile} ${mouth} ${rightY}`
  if (call) {
    const w = callWidth(face), h = call
    const open = shape(`M${-w} -1 Q0 ${-h * 0.86} ${w} -1 Q${w * 0.67} ${h} 0 ${h * 0.84}
      Q${-w * 0.77} ${h} ${-w} -1Z`, 0x632736, lip, 1.8)
    ctx.save()
    ctx.clip(open)
    oval(0, h, w * 0.74, h * 0.59, 0xce7378)
    shape(`M${-w} -1 Q0 ${4 - h * 0.63} ${w} -1 V-24 H${-w}Z`, 0xfff5e7)
    ctx.restore()
    line(`M${-w * 0.38} ${h + 1} q${w * 0.38} 2.4 ${w * 0.7} 0`, hollow, 1.45)
  } else if (teeth) {
    shape(upper + ' Q0 ' + (2 * teeth + smile) + ' ' + -mouth + ' ' + left + 'Z', '#fffef7', lip, 1.8)
    if (teeth > 10) line('M' + (3 - mouth) + ' ' + (2 - smile) + ' Q0 ' + (teeth + smile) + ' ' + (mouth - 3) + ' ' + (2 - smile), hollow, 1)
  } else {
    const w = mouth * 0.54
    const blush = mix(skin, lip, 0.18 + (face.lipTint || 0))
    shape(upper + `Q${w} 1 0 2.4 Q${-w} 1 ${-mouth} ${left}Z`, blush)
    const weight = 1.46 + sharp * 0.48
    line(upper, lip, weight)
    if (mouth >= 19) {
      shape(`M${-mouth} ${left} l4 -0.5 -1.7 2.1Z M${mouth} ${rightY} l-5 2.1 1.2 -2.6Z`, lip)
      line(`M${-w * 0.58} 4.5 q${w * 0.48} 1.6 ${w * 0.93} 0.1`, mix(skin, 0xfff8ef, 0.46), 1.26)
    }
    line(`M${-w * 0.51} 7 Q0 9 ${w * 0.56} 7`, hollow, 1.26)
  }
  ctx.restore()
  design.paint?.(tools, 'over')
}

export function headShape(p, d) {
  const { skin, jaw = 1, chin = 1, nose = 1, elf = 0 } = d
  const { clamp, smoothstep } = T.MathUtils
  const mouth = d.face?.mouthY ?? 70
  const maturity = clamp(0.48 + (chin - 1) * 2.6 + (nose - 1) * 0.42, 0, 1)
  const angle = clamp((jaw - 1) * 3.4 + (d.face?.angular ? 0.56 : 0), -0.35, 0.88)
  const rings = [
    ...(d.chinProfile ?? [[-113, 7 * jaw, 12, 53], [-107, 25 * jaw, 29, 40], [-97, 44 * jaw, 43, 31]]),
    // Blend angular jaws up into the cheek. A jump at -44 mm leaves
    // a protruding rim just below the ears on broad faces.
    [-88, 56 * jaw, 54, 22], [-80, 65 * jaw, 62, 16],
    [-74, 70 + 69 * (jaw - 1), 67, 13], [-70, 73 + 67 * (jaw - 1), 70, 11],
    [-65, 76 + 64 * (jaw - 1), 74, 8], [-59, 79 + 58 * (jaw - 1), 78, 6],
    [-51, 83 + 51 * (jaw - 1), 83, 1], [-44, 87 + 40 * (jaw - 1), 87, -1],
    [-39, 90 + 32 * (jaw - 1), 89, -2], [-35, 91 + 26 * (jaw - 1), 91, -3],
    [-27, 94 + 16 * (jaw - 1), 95, -5], [-20, 95 + 10 * (jaw - 1), 97, -6],
    [-13, 96 + 5 * (jaw - 1), 99, -7], [1, 97, 101, -8], [8, 97, 102, -8],
    [15, 98, 103, -8], [33, 100, 107, -9], [55, 99, 108, -10],
    [85, 91, 100, -10], [110, 74, 81, -10], [130, 45, 54, -10], [140, 5, 7, -8],
  ]
  const first = p.start(), n = 88
  for (const [y, rx, rz, center] of rings) {
    // Add fullness over the cheek and jaw without widening the cap or
    // moving accessories. Use a denser angular pitch around the nose.
    const fullness = 4.4 * (1 - maturity) * Math.exp(-(((y + 54) / 29) ** 2))
    const bone = 7.1 * angle * Math.exp(-(((y + 86) / 22) ** 2))
    const broad = rx + fullness + bone
    const bridge = (14 + 3 * maturity) * nose * Math.exp(-(((y + 35) / (y > -35 ? 30 : 8.7)) ** 2))
    const lower = Math.exp(-(((y + mouth + 5) / 4.6) ** 2)) * 2.4
    const upper = Math.exp(-(((y + mouth - 4) / 4.8) ** 2)) * 1.9
    const lip = lower + upper - 1.45 * Math.exp(-(((y + mouth) / 2.9) ** 2))
    const chinLine = smoothstep(-y, 85, 102) * (maturity * 5.4 + angle * 2.4 - 1.7)
    for (let i = 0; i < n; i++) {
      const theta = tau * (i / n - 0.5)
      const a = theta - 0.119 * Math.sin(2 * theta)
      const x = Math.sin(a) * broad, cheek = Math.abs(x)
      const face = Math.max(0, Math.cos(a))
      const ridge = bridge * Math.exp(-((x / (10.4 + maturity * 2.7)) ** 2))
      const socket = Math.exp(-(((cheek - 42) / 24) ** 2) - (y / 13) ** 2)
      const cheekbone = (1.7 + angle * 3) * Math.exp(-(((cheek - 62) / 26) ** 2) - ((y + 25) / 17) ** 2)
      const mouthPlane = lip * Math.exp(-((x / 21) ** 2))
      const z = center + rz * Math.cos(a) + face * (ridge + cheekbone + mouthPlane + chinLine -
        socket * (1.8 + maturity * 1.45) + 0.004 * x * x)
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
