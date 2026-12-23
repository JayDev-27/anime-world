import * as N from 'three/tsl'
import { Color } from 'three/webgpu'

// Woven patterns for the coats of the valley's fighters. They are drawn per
// pixel from the cloth's own measure, so they stay sharp close up and follow
// every fold. scripts/slim-model.mjs --coat writes that measure:
//   x   0 not the coat, 0.5 the body of it, 1 a sleeve
//   y   half the height in metres, or half the way down the arm
//   zw  sine and cosine of the way round, 0 at the front
const tint = (hex) => N.color(new Color(hex))
const { abs, atan, clamp, cos, fract, max, min, mix, sin, smoothstep, step } = N
const tau = Math.PI * 2
// A hard edge that softens to one pixel, and to an even mix when it is tiny.
const edge = (n) => {
  const w = N.fwidth(n).max(0.0001)
  return smoothstep(w.negate(), w, n)
}
const within = (n, limit) => edge(N.float(limit).sub(n))

const patterns = {
  // Squares, 5 cm wide.
  tanjiro: ({ round, h, sleeve, base }) => {
    const n = mix(10, 4, sleeve)
    const squares = edge(sin(round.mul(n)).mul(sin(h.mul(tau / 0.104))))
    return mix(base, tint(0x10161c), squares)
  },
  // Orange at the hem and rows of small white triangles.
  zenitsu: ({ round, h, sleeve, rise }) => {
    const ground = mix(tint(0xef6326), tint(0xffc532), smoothstep(0.02, 0.45, rise))
    const row = h.div(0.085)
    const across = round
      .mul(mix(12, 5, sleeve))
      .div(tau)
      .add(N.floor(row).mul(0.5))
    const x = abs(fract(across).sub(0.5)),
      y = fract(row)
    const flip = mix(y, y.oneMinus(), sleeve)
    const shape = min(flip.sub(0.3), N.float(0.8).sub(flip).mul(0.55).sub(x))
    return mix(ground, tint(0xfff6df), edge(shape))
  },
  // Tongues of flame climb from the hem and the cuffs.
  flame: ({ round, rise, base, sleeve }) => {
    const n = mix(11, 5, sleeve)
    const tongue = abs(sin(round.mul(n).mul(0.5)))
      .pow(0.6)
      .oneMinus()
      .mul(0.11)
      .add(sin(round.mul(3)).mul(0.012))
      .add(0.055)
    const glow = mix(base, tint(0xffa62b), edge(tongue.sub(rise)))
    return mix(glow, tint(0xd9331a), edge(tongue.sub(0.022).sub(rise)))
  },
  // Wings: white, then sea green, then pink, with dark veins and a dotted rim.
  butterfly: ({ round, rise, base, sleeve }) => {
    const wash = mix(tint(0xf08fc0), tint(0x7fd8c6), smoothstep(0.08, 0.2, rise))
    const wing = mix(wash, base, smoothstep(0.2, 0.42, rise))
    const n = mix(9, 4, sleeve)
    const sway = sin(rise.mul(13)).mul(0.22)
    const vein = abs(sin(round.mul(n).mul(0.5).add(sway)))
    const thick = mix(0.13, 0.03, smoothstep(0.05, 0.4, rise))
    const across = abs(sin(rise.mul(17).add(cos(round.mul(n)).mul(0.5))))
    const lines = max(within(vein, thick), within(across, 0.05).mul(step(0.12, rise)))
    const veined = mix(wing, tint(0x35253f), lines.mul(smoothstep(0.6, 0.35, rise)))
    const rim = within(rise, 0.05)
    const dots = within(
      N.length(N.vec2(fract(round.mul(n).mul(2).div(tau)).sub(0.5).mul(0.09), rise.sub(0.026))),
      0.011,
    )
    return mix(mix(veined, tint(0x2a1d33), rim), tint(0xfff4fb), dots)
  },
  // Upright stripes, a little uneven like hand-dyed cloth.
  serpent: ({ round, h, base, sleeve }) =>
    mix(
      base,
      tint(0x17151f),
      edge(sin(round.mul(mix(13, 5, sleeve)).add(sin(h.mul(6)).mul(0.12)))),
    ),
  // One plain half and one of three-coloured blocks.
  water: ({ round, h, base, sleeve, left }) => {
    const u = round.mul(mix(9, 4, sleeve)).div(tau),
      v = h.div(0.13)
    const row = N.floor(v)
    const x = fract(u.add(row.mul(0.5))).sub(0.5),
      y = fract(v)
    const slant = y.sub(0.5).add(abs(x))
    const lid = edge(slant.sub(0.42))
    const side = mix(tint(0xd9a63c), tint(0x2f6b52), edge(x))
    const blocks = mix(side, tint(0xc8562e), lid)
    const seams = min(abs(x), abs(slant.sub(0.42)))
    return mix(base, mix(tint(0x2a2a30), blocks, edge(seams.sub(0.02))), left)
  },
  // Hemp leaves in a darker thread.
  nezuko: ({ round, h, base, sleeve }) => {
    const u = round.mul(mix(9, 5, sleeve)).div(tau),
      v = h.div(0.17)
    const line = (n, wide) => within(abs(fract(n).sub(0.5)), wide)
    const thread = 0.018
    const star = max(
      max(line(u.add(v), thread), line(u.sub(v), thread)),
      max(
        line(u.mul(2), thread * 1.4),
        max(line(u.add(v.mul(3)), thread), line(u.sub(v.mul(3)), thread)),
      ),
    )
    return mix(base, tint(0xb5556e), clamp(star, 0, 1).mul(0.75))
  },
}
// Height of the hem in metres, and how far down the arm the cuff is.
const hems = {
  zenitsu: [0.57, 0.5],
  flame: [0.45, 0.5],
  butterfly: [0.53, 0.46],
}
export const woven = Object.keys(patterns)

export function weave(id, paint) {
  const draw = patterns[id]
  if (!draw) return paint
  const cloth = N.attribute('_coat', 'vec4')
  const sleeve = step(0.75, cloth.x)
  const h = cloth.y.mul(2)
  const round = atan(cloth.z.sub(0.5), cloth.w.sub(0.5))
  const [hem, cuff] = hems[id] ?? [0.5, 0.5]
  const rise = mix(h.sub(hem), N.float(cuff).sub(h), sleeve)
  const left = step(0, N.attribute('position', 'vec3').x)
  // Folds are painted into the cloth. Keep how much darker they are.
  const base = coats[id]
  const [r, g, b] = new Color(base).toArray()
  const fold = N.luminance(paint).div(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const dyed = draw({ round, h, sleeve, rise, left, base: tint(base) })
  return mix(paint, dyed.mul(clamp(fold, 0.45, 1.05)), step(0.3, cloth.x))
}
const coats = {
  tanjiro: 0x189479,
  zenitsu: 0xffbc27,
  flame: 0xfff5df,
  butterfly: 0xe2f6e4,
  serpent: 0xfff8e6,
  water: 0x7e2437,
  nezuko: 0xf0a0b6,
}
