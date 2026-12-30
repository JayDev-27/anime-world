import { sides, tau, tone } from '../../../../shared/cast/sculpt.js'
import { gold, ink, pearl } from '../../../../shared/cast/tailor.js'
import { robe } from '../../../../shared/cast/layers.js'
import { sandals } from '../field-gear.js'
import { coat, shortSpikes, uniform, ripple } from './coat.js'

const { sin, cos, PI, sqrt, max } = Math
const blade = 0x121320, red = 0xb92b3b

// Interpolate the right eye socket to the perimeter of an off-centre
// ellipse. Spiral flutes follow the same parameterisation, so none can
// bridge across the aperture even when the head turns in profile.
function spiral(h) {
  const bands = 9, n = bands * 9
  function point(u, a, v) {
    const r = 1 - u, angle = a + 2.28 * (1 - Math.sqrt(u))
    const x = r * -42 + (r * 17 + 125 * u) * cos(angle)
    const y = 11 * u - (r * 17 + 146 * u) * sin(angle)
    const z = sqrt(max(0, 1 - (x / 128) ** 2 - ((y - 11) / 151) ** 2))
    return [x, y, 19 + 119 * z + v]
  }
  const f = h.start()
  const shades = [0x532019, 0xaf4726, 0xe57128, 0xeb782a, 0xfa912f,
    0xfd9933, 0xf78a2d, 0xeb7425, 0xf4932c]
  for (let i = 0; i <= 23; i++) {
    const u = i / 23
    for (let j = 0; j < n; j++) {
      const t = j % 9
      h.vertex(...point(u, tau * j / n, (t - 4) * 1.13), shades[t], 0.6)
    }
  }
  h.link(f, n, 24, false)
  for (let i = 0; i < bands; i++) {
    const flute = []
    for (let j = 0; j <= 23; j++) flute.push(point(j / 23, tau * i / bands, 0))
    h.tube(0x6d2e20, flute, 1.36, 5)
  }
  for (const r of [1, 0]) {
    const ring = h.start()
    for (const depth of r ? [0, -33] : [-34, 0]) {
      for (let i = 0; i < n; i++) h.vertex(...point(r, i / n * tau, depth), r ? 0x712517 : blade)
    }
    h.link(ring, n, 2, false)
  }
  h.loop(blade, [-42, 0, 129], 17, 17, 3.3)
  h.ball(blade, [-42, 0, 118], [17, 16, 11])
  h.ball(red, [-42, 0, 127], [10, 10, 3])
  h.ball(ink, [-42, 0, 130], [4, 4, 1])
  h.loft(ink, [[-68, 91, 87], [-31, 108, 97], [53, 110, 113], [92, 93, 103]], 32)
}

function dimensionalBand(hand) {
  hand.loop(0xb27a24, [-7, -59, 23], 20, 16, 5, 'xz', 16)
  hand.ball(gold, [4, -59, 42], [15, 13, 8])
  hand.ball(0x9649ca, [4, -59, 47], [10, 10, 5])
}
export function obito(mask) {
  return {
    id: mask ? 'tobi' : 'obito', name: mask ? 'Masked man' : 'Obito Uchiha', cm: 182,
    ...uniform, ...shortSpikes(48, 1.41, 1, 1.18),
    glove: 0x302835, skin: 0xe0bea7, hair: 0x292233, jaw: 1.04, chin: 1.11,
    nose: 1.04, hairline: 59, neckline: mask ? 1483 : 1462,
    face: { iris: 0xd4352d, right: 0x9b8abb, matte: true, fierce: 0.66,
      height: 10, width: 29, size: 10, brow: 3.8, smile: -3, mouth: 25, shout: mask ? 0 : 10 },
    detail(parts, d) {
      coat(parts, d)
      if (mask) spiral(parts.h)
      else {
        for (let j = -4; j < 5; j++) {
          const x = j * 21
          parts.h.tress(tone(d.hair, 1 + 0.13 * cos(j * 12)), [[x * 0.64, 95, 39, 23, 21],
            [x * 0.79, 89, 84 - j * j, 24, 19], [x, 67, 105 - j * j * 2.61, 18, 11],
            [x + 11, 38 + 13 * sin(j * 1.28), 108 - j * j * 1.86]])
        }
      }
      dimensionalBand(parts.limbs[0].hand)
    },
    paintEye(tool) {
      const { oval, x, y, s } = tool
      if (s > 0) return ripple(tool)
      oval(x, y, 8, 8, null, 0x2d1921, 0.9)
      for (let i = 0; i < 3; i++) {
        const a = i * tau / 3
        oval(x + cos(a) * 7, y + sin(a) * 7, 1.7, 2.9, blade, null, 0, a + 0.38)
      }
    },
    paint({ shape, line }, layer) {
      if (mask || layer !== 'under') return
      shape('M-117 -85 L-47 -73 L-6 1 L-10 30 L-54 74 L-112 91Z', 0xd3ad98)
      for (let i = 0; i < 5; i++) {
        const y = 9 + i * 6
        line('M-19 ' + y + ' Q-62 ' + (y + i * 11 + 12) + ' -96 ' + (i * 28 - 18), 0x986151, 1.77)
      }
      line('M-12 -21 L-57 -73 M-15 -12 L-72 -52 M-19 -4 L-89 -35 M10 13 L17 26 M38 30 L45 24', 0x8a584c, 1.46)
      line('M-35 53 L-63 85 M-41 33 L-46 44 M-56 17 L-60 25 M-68 39 L-79 47', 0x8a584c, 1.41)
    },
  }
}

// The two figures can separate during the theft. Tendrils on the shadow
// and the toothed leaves on the pale body use different shoulder pivots.
const pitch = 0x1a1a22, ash = 0xe4e1df
export const blackZetsu = {
  id: 'black-zetsu', name: 'Black Zetsu', cm: 177, skin: pitch, top: pitch,
  build: 0.89, bulk: 0.83, helmet: true, noShoes: true,
  anchors: [[-111, 1324, -83], [111, 1324, -83]],
  detail({ h, t, limbs, extensions }) {
    h.loft(pitch, [[-119, 21, 37, 0, 40], [-88, 77, 81, 0, 18], [-27, 103, 106],
      [48, 111, 113], [105, 83, 99], [135, 37, 56], [139, 7, 13]], 23)
    h.tube(0x33313d, [[-60, 76, 83], [-19, 122, 63], [8, 138, -16], [21, 93, -89]], 8)
    for (let i = -8; i <= 8; i++) {
      const x = i * 6, q = 1 - x * x / 2360
      h.ball(pearl, [x, -37 - q * 16, 92 + q * 13], [3.62, 9 * q + 1, 3.82], null, 6)
    }
    for (const [i, s] of sides.entries()) {
      h.ball(0xf6c455, [s * 43, 0, 97], [13, 15, 9])
      t.tube(0x292431, [[s * 76, 961, 61], [s * 104, 1175, 69], [s * 49, 1372, 97]], 9)
      limbs[i].foot.ball(pitch, [0, 53, 42], [59, 53, 125])
      const p = extensions[i]
      for (let j = 0; j < 3; j++) {
        const f = 1 - j * 0.27
        p.tube(pitch, [[0, 0, 0, 44, 38], [s * 209, j * 71, -106, 43, 44],
          [s * 430 * f, j * 108 - 65, -166, 31, 19], [s * 601 * f, j * 157 - 98, 19, 21, 19],
          [s * 562 * f, j * 134 - 118, 263, 16, 12], [s * 407 * f, j * 116 - 57, 396, 1, 1]], 1, 12)
      }
    }
  },
  pose({ attachments, body }, { time }) {
    body.rotation.x += 0.17
    for (const [i, s] of sides.entries()) attachments[i].rotation.set(sin(time + i) * 0.22,
      s * cos(time * 2.11) * 0.25, -s * (0.56 + 0.31 * cos(time * 3 + i)))
  },
}

function frond(p, s) {
  const root = 0x58694a
  const curve = a => 98 + 82 * sin(a * PI)
  p.tube(root, Array.from({ length: 18 }, (_, j) => {
    const a = j / 17, r = 31 + sin(a * PI) * 37
    return [s * curve(a), a * 682 - 72, -84, r, j === 17 ? 4 : 126 + 49 * sin(a * PI)]
  }), 1, 14, { axis: [1, 0, 0] })
  for (let i = 0; i < 8; i++) {
    const y = i * 73 + 21, x = s * curve((y + 72) / 682)
    for (const dir of sides) {
      p.lock(i % 2 ? 0x7a894e : 0x889961, [
        [x + s * 19, y - 41, -68 + 111 * dir, 57, 68], [x, y, -81 + 173 * dir, 49, 66],
        [x - s * 62, y + 37, -71 + 222 * dir, 37, 36],
        [x - s * (113 + 57 * sin(i * 2.47)), y + 94, -66 + dir * 231]], [0, 1, 0], 10)
    }
  }
}
export const whiteZetsu = {
  id: 'white-zetsu', name: 'White Zetsu', cm: 177, ...shortSpikes(39, 0.81),
  hair: 0x93a192, skin: ash, top: ash, sleeve: 'none', pants: ink, noShoes: true,
  face: { iris: 0xd3bf4a, matte: true, height: 9.2, size: 8.5, teeth: true, smile: 13, mouth: 37 },
  anchors: [[-108, 1367, -41], [108, 1367, -41]],
  detail({ t, h, skirt, extensions, limbs }, d) {
    robe(skirt, ink, { y: 1020, hem: 405, radius: 216, stripe: 0x742236 })
    for (const [i, s] of sides.entries()) {
      sandals(limbs[i], d.skin, ink)
      frond(extensions[i], s)
      for (let j = 0; j < 5; j++) {
        t.tube(0xbfbdb8, [[s * 154, 1364 - j * 52, 49], [s * 89, 1323 - j * 49, 94],
          [s * 39, 1264 - j * 51, 101]], 4)
        const y = -68 + j * 30
        if (s < 0) h.lock(ash, [[s * 96, y + 32, 24, 17, 23], [s * 70, y, 79, 22, 11],
          [s * 33, y - 12, 101, 11, 11], [0, y - 27, 96]])
      }
    }
  },
  pose({ attachments }, { time }) {
    for (const [i, s] of sides.entries()) attachments[i].rotation.z = -s * (0.067 + 0.073 * sin(time * 1.75))
  },
}
