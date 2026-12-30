import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { steel, pearl, ink, collar, belt } from '../../../shared/cast/tailor.js'
import { binding } from '../../../shared/cast/layers.js'
import { carry } from '../../../shared/cast/arms.js'
import { sealHands, pocket, navy, vest, meshSleeve, sandals, thighKit, wrap, plate } from './field-gear.js'

const weed = 0x245141, brick = 0xae5027, soot = 0x211d28
function knife(p) {
  // Four open rings and the notched outer edge on the trench knife.
  p.box(ink, [0, -3, 0], [24, 158, 28], 6)
  for (let i = 0; i < 4; i++)
    p.loop(0x424047, [-31, 49 - 33 * i, 1], 18, 15, 5.9, 'xy', 14)
  p.tube(0x424047, [[-45, 94, 0], [-55, 47, 0], [-55, -64, 0], [-13, -119, 0],
    [6, -87, 0], [0, -52, 0]], 9.5)
  p.tube(steel, [[-6, 66, 0, 12, 7], [-44, 76, 0, 16, 7], [-63, 102, 0, 1, 3]], 1, 6)
  p.tube(0x75747b, [[-11, -119, 0, 14, 7], [6, -167, 0, 24, 7],
    [21, -228, 0, 1, 1]], 1, 6)
  p.tube(pearl, [[0, -110, 0], [27, -167, 0], [21, -228, 0]], 2.6)
}
export const shikamaru = {
  id: 'shikamaru-nara', name: 'Shikamaru Nara', role: 'Team 10 · Strategist', cm: 170,
  hair: soot, skin: 0xf1c3aa, length: 0, fringe: 'none', volume: 0.926, hairline: 114,
  headWidth: 0.948, chin: 1.092, jaw: 0.996, nose: 1.174, top: 0x272632, sleeve: 'short',
  pants: 0x353543, leggings: wrap, noShoes: true, bootY: 0, tucked: 380, stance: 1.068,
  build: 0.976, armOut: 0.089, headSize: 1.016, portraitDistance: 2.04,
  face: { smirk: -1.7, width: 25, height: 6.8, size: 6.5, iris: soot, tilt: 0.226, pupil: 0.86,
    brow: 3.38, browY: 17, fierce: 0.143, smile: -1.34, mouth: 20, arch: -0.21, lid: 2 },
  paint({ line }, layer) {
    if (layer === 'over') line('M-36 19 L-31 22 M29 19 L37 17 M-14 -15 L-11 -10 M7 -13 L9 -11', '#a97460', 1.2)
  },
  pose: carry(-1, 0.12), curlHand: [0.94, 0.33],
  equip: { ...sealHands, pose: carry(-1, 0.12, false), grip: [1.07, 2.61], tip: [0.021, -0.228, 0] },
  detail(parts, d) {
    const { h, limbs } = parts
    for (let i = -8; i <= 8; i++) {
      const a = i * 0.169, x = Math.sin(a), z = Math.cos(a)
      h.tress(soot, [[x * 58, 131, z * 75, 16, 9], [x * 99, 99 - x * x * 44, z * 97, 15, 13],
        [x * 104, 62 - x * x * 58 + 6 * Math.sin(i * 1.61), z * 102, 2, 3]])
    }
    for (let i = -13; i <= 13; i++) {
      const a = i * 0.21, x = Math.sin(a), z = Math.cos(a)
      const shade = tone(soot, 0.77 + Math.sin(i * 2) * 0.19)
      h.tress(shade, [
        [x * 21, 163, z * 24 - 82, 6, 8], [x * 67, 142, z * 65 - 38, 12, 9],
        [x * 94, 93, z * 103 - 5, 9, 12], [x * 106, 87 - x * x * 58, z * 107, 3, 4],
        [x * 107, 74 - x * x * 79, z * 105]], [z, 0, -x])
    }
    h.ball(soot, [0, 130, -71], [62, 54, 67])
    h.loop(0x9f917a, [0, 157, -91], 47, 47, 9, 'xz')
    for (let i = 0; i < 15; i++) {
      const a = i * tau / 15, x = Math.sin(a), z = Math.cos(a)
      h.tress(tone(soot, 0.98 + 0.42 * Math.sin(i)), [
        [x * 31, 160, z * 34 - 91, 12, 9], [x * 69, 194, z * 86 - 114, 15, 11],
        [x * 91, 217, z * 97 - 122, 10, 8], [x * 124 - 19, 257 + 24 * Math.sin(i), z * 124 - 122]],
      [z, 0, -x], 7)
      h.tress(tone(soot, 0.86 + 0.14 * Math.cos(i)), [[x * 23, 160, z * 21 - 95, 21, 20],
        [x * 59, 194, z * 57 - 120, 32, 36], [x * 79, 224, z * 69 - 132, 20, 22],
        [x * 145, 263 + Math.sin(i * 3.6) * 37, z * 96 - 157]])
    }
    h.tress(soot, [[0, 171, -95, 46, 53], [0, 230, -129, 64, 61], [35, 313, -197]])
    vest(parts, 0x667c68)
    if (d.battle) pocket(limbs[0].held, knife)
    else knife(limbs[0].held)
    for (const { s, arm, fore, shin, thigh, ...leg } of limbs) {
      if (s === -1) thighKit(thigh)
      else {
        arm.loft(navy, [[1207, 71, 81], [1282, 68, 79]], 23)
        arm.box(steel, [s * 72, 1244, 0], [11, 54, 126], 4)
      }
      h.loop(steel, [s * 102, -43, 1], 8, 11, 2.4)
      meshSleeve(fore, 813, 1061)
      meshSleeve(arm, 1055, 1224, 58, 71)
      shin.loft(d.pants, [[321, 69, 80], [356, 82, 95, 0, -9], [459, 71, 92], [525, 63, 76]], 21)
      binding(shin, wrap, 134, 338, 51, 7, { taper: 18 })
      sandals({ ...leg, s }, d.skin)
    }
  },
}

// Sample the highlight and the hair with the same curved cross-section.
// Reusing the silhouette keeps the thin light stripe stable on a turn.
function bowl(h, c) {
  const n = 96, first = h.start()
  const rows = [[0, 92], [0.15, 112], [0.31, 118], [0.48, 120], [0.64, 108],
    [0.71, 97], [0.83, 75], [0.95, 41], [1, 5]]
  const point = (i, j) => {
    const [t, r] = rows[j]
    const a = i * tau / n, z = Math.cos(a), x = Math.sin(a)
    const bang = Math.max(0, Math.min(1, (z - 0.528) * 9))
    const edge = -91 + 23 * x * x
    const y = edge + (170 - edge) * t + bang * (1 - t) ** 3 * 132
    const rx = r + (1 - t) ** 4 * bang * 22 + 8.6 * x * x * (1 - t) ** 2
    const rz = rx + 10 - (1 - t) * Math.max(z, 0) * 4
    return [rx * x, y + Math.sin(27 * a) * 4.9 * (1 - t) ** 4, rz * z - 9]
  }
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < n; i++) {
    const f = 0.71 + 0.38 * rows[j][0] + Math.sin(i * 1.14) * 0.091
    h.vertex(...point(i, j), tone(c, f))
  }
  h.link(first, n, rows.length, false)
  h.ball(c, [0, 168, -9], [12, 2.4, 13])
  // Narrow flutes round the ear and break the straight hem. Start under
  // the cap, emerge just outside and end in pairs of short pointed locks.
  for (let i = 0; i < n; i += 2) {
    const u = i * tau / n, s = Math.sin(u), v = Math.cos(u)
    const path = [8, 7, 6, 5, 4, 3, 2, 1, 0].map((j) => {
      const [x, y, z] = point(i, j)
      const offset = j === 0 ? 6 : j > 3 ? -3.5 : -0.5
      return [x + offset * s, y, z + offset * v, j > 6 ? 7 : 11, j > 4 ? 4.1 : 6]
    })
    const [x, y, z] = path.at(-1)
    path.push([x + 3 * v, y - 4 - 6 * Math.abs(Math.sin(i * 2.87)), z - 3 * s])
    h.tress(tone(c, 0.94 + Math.sin(i) * 0.19), path, [v, 0, -s], 7)
  }
  for (let i = -20; i < 20; i++) {
    if ((i + 20) % 6 === 2) continue
    const start = h.start()
    for (const f of [0.22 + Math.cos(i * 3.06) * 0.159, 0.78 - Math.cos(i * 1.15) * 0.116])
      for (const k of [i, i + 1]) {
        const a = point(k, 4), b = point(k, 6), u = k * tau / n
        // Project along the normal to the strip between the adjacent courses.
        const mid = point(k, 5)
        const p = f < 0.5 ? a : mid, q = f < 0.5 ? mid : b
        const t = f < 0.5 ? 2 * f : f * 2 - 1
        const at = (j) => p[j] + (q[j] - p[j]) * t
        h.vertex(at(0) + Math.sin(u) * 2.3, at(1) + 0.8, at(2) + Math.cos(u) * 2.3,
          i % 3 ? 0xc2cde4 : 0xe8e7e1, 0.09)
      }
    h.link(start, 2, 2, false, false)
  }
}

function baseLee({ h, t, skirt, limbs }, d) {
  if (!d.early) vest({ t, skirt }, 0x637454, false)
  else {
    belt(skirt, 0x982332, null, 994, 78, 164, 119)
    plate(skirt, 995, 122, 1.05)
  }
  collar(t, weed, 69, null, 84, 79)
  bowl(h, d.hair)
  for (const { s, thigh, shin, fore, ...leg } of limbs) {
    if (s === -1) thighKit(thigh, ink)
    binding(fore, pearl, 768, 1071, 39, 14, { taper: 25, thread: 0xb5b4b2 })
    const rows = [[61, 61, 72], [83, 72, 83], [121, 71, 81], [149, 57, 76],
      [199, 68, 84], [224, 65, 83], [425, 80, 94], [482, 78, 88], [489, 70, 83]]
    shin.loft(0xcb844f, rows, 24, { folds: 8, seam: 0.047 })
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * i / 4
      shin.tube(brick, rows.map(([y, r, z]) => [Math.sin(a) * r * 1.04, y, Math.cos(a) * z * 1.04]), 2.2, 5)
    }
    sandals({ ...leg, s }, d.skin, navy)
  }
}
const green = {
  id: 'rock-lee', name: 'Rock Lee', role: 'Team Guy · Taijutsu', cm: 172, skin: 0xffc19b,
  hair: 0x111119, bald: true,
  headWidth: 1.057, chin: 1.012, jaw: 0.998, nose: 0.923, top: weed, pants: weed, bootY: 0,
  noShoes: true, tucked: 502, stance: 1.03, face: { shout: 22, iris: ink, width: 23, height: 21, size: 10.9,
    roundness: 1, pupil: 0.959, brows: 0x111118, brow: 0, tilt: 0.049, mouth: 22, smile: 2.4 },
  equip: { active: { selective: true, skin: 0xed8372, face: { matte: true, pupil: 0 },
    paintEye({ oval }) { oval(0, 0, 45, 39, '#fffef8') } } },
  paint({ oval, ctx, shape, line, blink, skin }, layer) {
    if (layer !== 'over') return
    for (const s of sides) {
      ctx.save()
      ctx.scale(s, 1)
      if (blink < 1) {
        const eye = shape(blink
          ? 'M22 1 Q42 3 62 1 C61 26 23 26 22 1Z'
          : 'M22 -0.5 a20 20.6 0 1 0 40 0 a20 20.6 0 1 0 -40 0Z',
        '#fffff8', '#13111b', 2.35)
        if (skin !== 0xed8372) {
          ctx.save()
          ctx.clip(eye)
          oval(41, -1, 10.6, 11.2, '#121416')
          oval(37, -6, 2.6, 2.3, '#f9ffff')
          ctx.restore()
        }
      }
      shape('M9 -19 L63 -44 74 -29 17 -3 Z', '#13111b')
      line('M48 19 l3 5 M55 16 l4 4 M60 11 l5 4', ink, 1.7)
      ctx.restore()
    }
  },
  curlHand: 0.49, armOut: 0.049, spread: 0.081, form: 'Flak vest', detail: baseLee,
}
export const lee = { ...green, alternate: {
  ...green, id: 'rock-lee-training', cm: 158.5, form: 'Training suit', early: true,
  headSize: 1.132, build: 0.92, leg: 0.92, curlHand: 0.92,
} }
