import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { familiar } from '../../../shared/combat/familiar.js'
import { fade, smooth } from '../../../shared/combat/strokes.js'
import { placement } from '../../../shared/combat/cast-strokes.js'

// Cover color, inlay, number of leaves on the stamp. The coverless
// grimoire keeps separate turning leaves around a central stack.
const designs = {
  asta: [0x291c26, 0xd33432, 5],
  'yuno-grinberryall': [0x225741, 0xadf685, 4],
  'noelle-silva': [0x6ab1b8, 0xaef7ef, 3],
  'yami-sukehiro': [0x351c50, 0xb194e3, 3],
  'luck-voltia': [0x74b1bf, 0xffdd82, 3],
  'magna-swing': [0x923124, 0xffaa44, 3],
  'mimosa-vermillion': [0x506741, 0xffdd91, 3],
  'julius-novachrono': [0x986c3c, 0xffeabd, 0],
  'nacht-faust': [0x232437, 0x7569b8, 3],
  'vanessa-enoteca': [0xa33964, 0xffbad6, 3],
}

function spellbook([hide, thread, leaf]) {
  return familiar((joint, part) => {
    const spine = joint()
    const binding = part(spine)
    if (leaf) {
      binding.box(tone(hide, 0.61), [0, 0, -17], [22, 264, 28], 6)
      for (const y of [-119, -89, 89, 119]) binding.box(thread, [0, y, -17], [24, 7, 31], 3)
    }
    const covers = [], sheets = []
    for (const s of sides) {
      const hinge = joint(spine, 6 * s)
      const p = part(hinge)
      covers.push({ s, hinge })
      if (leaf) {
        p.box(hide, [s * 96, 0, -21], [192, 264, 12], 4)
        for (const z of [-28, -14]) {
          p.box(thread, [s * 174, 0, z], [3, 237, 2])
          for (const t of sides) {
            p.box(thread, [s * 95, t * 117, z], [159, 3, 2])
            p.box(thread, [s * 163, t * 106, z], [26, 17, 3], 1, [0, 0, 0.77 * s * t])
          }
        }
        p.loop(thread, [s * 96, 0, -28], 51, 66, 3)
        for (let i = 0; i < leaf; i++) for (const side of sides) {
          const a = tau * i / leaf + side * 0.27
          p.ball(thread, [s * 96 + 27 * Math.sin(a), 27 * Math.cos(a), -31],
            [12, 22, 2.7], [0, 0, -a], 8)
        }
      }
      for (let layer = 0; layer < 4; layer++)
        p.box(layer % 2 ? 0xf7e5ba : 0xd5b484, [s * 93, 0, layer * 4 - 12],
          [178 - (layer % 2) * 3, 248, 4])
      for (let i = 0; i < 13; i++) {
        const width = 109 + 26 * Math.cos(7.23 * i)
        p.box(tone(hide, 0.72), [s * (24 + width * 0.5), i * 16 - 99, 2.4], [width, 2.3, 1.6])
      }
    }
    // Stagger the page pivots so that each side has an illuminated edge.
    const count = leaf ? 5 : 14
    for (let i = 0; i < count; i++) {
      const page = joint(spine, 0, 0, 4)
      const p = part(page)
      p.box(i % 2 ? 0xffead2 : 0xf5d4a8, [87, 0, 0], [172, 239, 1.4])
      for (let j = 0; j < 7; j++) {
        const c = j % 3 ? tone(hide, 0.91) : thread
        p.box(c, [84, 19 * j - 92, 0], [103 + Math.sin(7.3 * (i + j)) * 27, 3.4, 2.1])
      }
      p.loop(thread, [84, 68, 0], 22, 22, 3, 'xy', 12, 4)
      sheets.push(page)
    }
    return (open, age) => {
      const turn = 1.44 - open * 1.16
      for (const { s, hinge } of covers) hinge.rotation.y = -s * turn
      for (const [i, f] of sheets.entries()) {
        const t = i / count
        f.rotation.y = leaf ? -turn - 0.062 - (Math.PI - turn * 2 - 0.124) *
          (0.5 + 0.5 * Math.cos(age * 6.8 - t * 3.86)) : tau * t + age * 1.31
        if (!leaf) f.position.y = 0.09 * Math.sin(age * 3.73 + tau * t)
      }
    }
  }, leaf ? 0x1c1410 : 0x604216)
}

const prop = (id) => 'folio-' + id
export const books = Object.fromEntries(Object.entries(designs).map(([id, design]) => [prop(id), spellbook(design)]))
export const libraries = Object.fromEntries(Object.keys(designs).map((id) => [id, [prop(id)]]))

export function read(s) {
  const id = s.attack.hero, size = id === 'julius-novachrono' ? 1.59 : 1.07
  const side = ['noelle-silva', 'magna-swing', 'yami-sukehiro', 'luck-voltia', 'vanessa-enoteca'].includes(id) ? -1 : 1
  s.prop(prop(id), 0, Math.min(s.end, s.hit + 0.71), (u, age, m) => {
    const open = smooth(age, 0.03, Math.min(s.wind * 0.77, 0.39)) * (1 - smooth(age, s.hit + 0.32, s.hit + 0.71))
    const height = 0.92 * s.scale + 0.36 * open + 0.034 * Math.sin(age * 8.4)
    placement(m.position, s, s.feet, side * (0.21 + 0.51 * open), height, 0.28 + 0.24 * open)
    m.rotation.set(0.69 * open, s.yaw + Math.PI + side * 0.67, 0.15 * Math.cos(age * 5.18), 'YXZ')
    m.scale.setScalar(size * (0.08 + 0.92 * fade(u, 0.18, 0.81)))
    m.pose(open, age)
  })
}
