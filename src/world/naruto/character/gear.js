import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { familiar } from '../../../shared/combat/familiar.js'
import { craft } from '../../../shared/combat/workshop.js'
import { needles, points, shadow, surge, sandStream, packed } from './ninjutsu-surfaces.js'

// Spectral lion pair. The full lower jaw pivots just behind the fangs and the
// layers of the mane trail a moving fist. Units are millimetres along +Z.
const blue = 0x324ddb, ice = 0xc7fbff, ink = 0x141664, sky = 0x5cbdff
const lion = familiar((joint, part) => {
  const root = joint(), head = joint(root, 0, 34, 37), jaw = joint(head, 0, -65, 41)
  const skull = part(head), chin = part(jaw)
  skull.ball(blue, [0, 15, 0], [139, 123, 137])
  skull.ball(ice, [0, -9, 104], [66, 48, 67])
  skull.ball(ink, [0, -23, 149], [36, 19, 25])
  chin.ball(ink, [0, 0, 53], [85, 31, 83])
  chin.ball(sky, [0, -16, 52], [96, 22, 99])
  for (const s of sides) {
    skull.ball(blue, [s * 97, 99, 13], [41, 39, 22])
    skull.ball(ink, [s * 97, 99, 24], [28, 28, 16])
    skull.ball(ice, [s * 58, 31, 114], [30, 12, 17], [0, s * 0.38, s * 0.42])
    skull.ball(ink, [s * 55, 32, 128], [4, 10, 5])
    skull.lock(sky, [[s * 21, 48, 123, 12, 9], [s * 67, 53, 106, 18, 15],
      [s * 109, 69, 70, 16, 10], [s * 123, 117, -26]])
    skull.ball(0x70cffa, [s * 45, -38, 121], [45, 31, 35])
    skull.lock(ice, [[s * 59, -49, 131, 14, 12], [s * 57, -93, 142, 10, 9], [s * 51, -129, 147]])
    chin.lock(ice, [[s * 71, -11, 84, 12, 14], [s * 69, 19, 97, 9, 9], [s * 66, 37, 98]])
    for (let j = 0; j < 3; j++)
      skull.tube(ice, [[s * 49, -32, 149, 2, 2], [s * 113, -24 - j * 8, 122, 2, 2],
        [s * (193 - j * 15), -5 - j * 38, 73, 0.36, 0.36]], 1, 5)
  }
  for (let i = 0; i < 24; i++) {
    const a = tau * i / 24, x = Math.cos(a), y = Math.sin(a)
    const shade = tone(i % 2 ? blue : 0x419eff, 0.83 + 0.27 * Math.sin(i))
    skull.lock(shade, [
      [x * 81, y * 75, 66, 29, 43], [x * 146, y * 123, 12, 42, 38],
      [x * 174, y * 156 + 33, -68, 32, 18],
      [x * 151 - y * 35, y * 138 + 64, -197, 21, 16],
      [x * 194, y * 184 + 93, -317 + Math.cos(i * 3.1) * 83]],
    [-y, x, 0], 8)
  }
  return (time, bite) => {
    head.rotation.set(-0.09 - 0.15 * Math.sin(time * 12), 0, Math.sin(time * 14) * 0.13)
    jaw.rotation.x = 0.06 + bite * 0.68
  }
}, 0x102475)

// A pale medicinal familiar with two independent antennae and a flexing
// neck. A group of smaller bodies fans out from this same pooled skin.
const slug = familiar((joint, part) => {
  const root = joint(), belly = part(root), crown = joint(root, 0, 254, 254)
  const neck = part(crown), cream = 0xfff5d7, teal = 0x61b5c6, eyes = []
  belly.loft(cream, [[2, 343, 716, 0, -116], [54, 409, 771, 0, -91],
    [151, 381, 749, 0, -61], [278, 308, 507, 0, 91], [383, 248, 311, 0, 212]], 36)
  neck.loft(cream, [[-122, 314, 341], [57, 296, 291], [205, 242, 229, 0, 43],
    [428, 228, 212, 0, 81], [503, 239, 235, 0, 109], [612, 203, 208, 0, 107],
    [679, 129, 131, 0, 103], [707, 12, 11, 0, 107]], 30)
  for (const s of sides) {
    belly.tube(teal, [[s * 207, 104, -692, 56, 29], [s * 326, 159, -457, 65, 28],
      [s * 371, 157, -165, 66, 37], [s * 340, 217, 64, 76, 31],
      [s * 286, 281, 192, 86, 48]], 1, 10, { axis: [0, 1, 0] })
    neck.tube(teal, [[s * 305, -45, -47, 63, 27], [s * 278, 99, -3, 61, 28],
      [s * 233, 271, 16, 61, 33], [s * 211, 429, 45, 64, 27],
      [s * 218, 582, 138, 42, 28], [s * 91, 681, 133, 23, 9]], 1, 12, { axis: [0, 0, 1] })
    const eye = joint(crown, s * 127, 626, 134), tip = part(eye)
    eyes.push(eye)
    tip.tube(cream, [[0, 0, 0, 38, 41], [s * 68, 112, 32, 24, 21], [s * 99, 182, 51, 19, 16]], 1, 10)
    tip.ball(cream, [s * 99, 184, 51], [32, 51, 34])
    tip.ball(0x27556c, [s * 99, 189, 78], [19, 28, 13])
    tip.ball(0xf5ffff, [s * 103, 201, 89], [7, 7, 4], null, 8)
    neck.lock(cream, [[s * 137, 416, 251, 46, 29], [s * 187, 411, 306, 24, 23],
      [s * 214, 396, 383]])
  }
  neck.tube(0x766b62, [[-77, 473, 324], [0, 459, 338], [77, 473, 324]], 5, 6)
  return (time, push) => {
    crown.rotation.set(Math.sin(time * 6.51) * 0.1 - push * 0.24, Math.cos(time * 4) * 0.19, 0)
    for (const [i, eye] of eyes.entries()) eye.rotation.z = Math.sin(time * 8 + i * 4) * 0.23
  }
}, 0x132425)

const chakraKnife = craft(({ block, hoop, rod }) => {
  block(0x34334f, [0.169, 0.03, 0.023], [0, 0, 0])
  for (let i = 0; i < 4; i++) hoop(0x4e637a, 0.019, 0.005, [-0.063 + i * 0.042, 0.025, 0])
  rod(0x7d9ab3, 0.02, [-0.094, 0, 0], [0.073, -0.034, 0])
  rod(0x90a1bd, 0.031, [0.074, -0.034, 0], [0.267, 0.024, 0], 4, 0.001)
  rod(0xbdefff, 0.009, [0.068, -0.057, 0], [0.267, 0.024, 0], 6, 0.001)
  rod(0xc4edff, 0.024, [-0.089, -0.023, 0], [-0.154, 0.037, 0], 5, 0.003)
})

export const gear = {
  items: {
    'blue-mane': lion, 'healing-slug': slug, 'twin-knife': chakraKnife,
    'palm-grid': points, 'shadow-tape': shadow, 'needle-burst': needles,
    'dune-crest': surge, 'dune-stream': sandStream,
    'dune-wall': () => packed(true), 'dune-shell': () => packed(false),
  },
  bags: {
    'sasuke-uchiha': Array(5).fill('shuriken'),
    'hinata-hyuga': ['blue-mane', 'blue-mane', 'palm-grid'],
    'neji-hyuga': ['palm-grid'],
    tsunade: Array(4).fill('healing-slug'),
    'shikamaru-nara': ['twin-knife', 'shadow-tape'],
    jiraiya: ['toad', 'needle-burst'],
    gaara: ['dune-crest', 'dune-stream', 'dune-stream', 'dune-wall', 'dune-shell'],
  },
}
