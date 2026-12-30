import { sides, tau, tone } from '../../../../shared/cast/sculpt.js'
import { belt, collar, gold, ink, pearl, pouch } from '../../../../shared/cast/tailor.js'
import { robe, scarf, bandolier } from '../../../../shared/cast/layers.js'
import { plate, sandals, thighKit, navy, wrap } from '../field-gear.js'

const { sin, cos } = Math
const plum = 0x68234f, cloth = 0x282734, flax = 0xe7c062
const village = { pants: ink, noShoes: true, armOut: 0.079, drape: 0.46 }
const shoes = (limbs, d) => limbs.forEach(limb => sandals(limb, d.skin, 0x302b38))

// A creased sheet, both sides printed. Map the circular crests through
// the pleats too, so a quarter view shows the silk folding through them.
function fan(p) {
  const leaf = 44, half = 1.356
  const depth = (a, r) => {
    const f = ((a + half) / (2 * half) * leaf) % 2
    return (Math.abs(f - 1) * 2 - 1) * r * 0.014
  }
  for (const s of sides) {
    const start = p.start()
    for (const r of [64, 304, 312, 1027, 1034]) {
      for (let i = 0; i <= leaf; i++) {
        const a = s * half * (i * 2 / leaf - 1)
        const c = r <= 304 || r > 1027 ? ink : i % 2 ? 0xd0b787 : 0xffefc9
        p.vertex(sin(a) * r, cos(a) * r, depth(a, r) + s, c, 0.11)
      }
    }
    p.link(start, leaf + 1, 5, false, false)
  }
  for (let i = 0; i <= leaf; i += 2) {
    const a = half * (i * 2 / leaf - 1), outer = !i || i === leaf
    const pt = r => [r * sin(a), r * cos(a), depth(a, r)]
    p.tube(outer ? ink : 0xb49c71, [pt(0), pt(1037)], outer ? 18 : 3.16, 6)
    p.tube(ink, [pt(1), pt(317)], 11, 7)
  }
  for (const angle of [-0.98, 0, 0.98]) {
    for (const s of sides) {
      const hub = p.start()
      for (let j = 0; j <= 11; j++) for (let i = 0; i < 48; i++) {
        const a = s * tau * i / 48, r = 137 * (11 - j) / 11
        const x = 791 * sin(angle) + r * cos(a), y = 791 * cos(angle) + r * sin(a)
        p.vertex(x, y, depth(Math.atan2(x, y), Math.hypot(x, y)) + 7 * s, 0x97569a, 0.08)
      }
      p.link(hub, 48, 12, false)
    }
  }
  p.box(ink, [0, -24, 0], [83, 196, 42], 10)
  p.tube(gold, [[0, 8, -39], [0, 8, 46]], 22, 16)
}

function temariDetail({ h, t, limbs, skirt, extensions }, d) {
  for (const s of sides) {
    for (const side of sides) {
      const x = s * (side > 0 ? 89 : 98), y = side > 0 ? 107 : -36
      h.ball(ink, [x, y, -81], [34, 28, 25])
      for (let i = 0; i < 18; i++) {
        const a = i * tau / 18, u = sin(a), v = cos(a), w = sin(i * 10.17)
        h.tress(tone(flax, 0.96 + 0.12 * w), [[x, y, -89, 21, 22],
          [x + 53 * s, y + 33 * side + v * 46, -116 + u * 48, 28, 31],
          [x + 78 * s, y + 47 * side + v * 63, -123 + u * 65, 20, 24],
          [x + (91 + w * 36) * s, y + side * 56 + v * (98 + w * 29), -181 + u * 106]],
        [0, u, -v], 7)
      }
    }
  }
  collar(t, navy, 75, 0x54546f, 117, 122, 1380)
  plate(t, 1415, 126, 0.99, 'sand')
  robe(skirt, d.top, { y: 1031, hem: 687, radius: 221, stripe: 0x897599 })
  for (let j = 0; j < 4; j++) belt(t, j % 2 ? 0x882136 : 0xa42a3f, null, 988 + 31 * j, 38, 165 - j * 3, 112)
  for (const s of sides) {
    t.tube(0x86313b, [[133, 986, 47, 41, 21], [s * 32 + 141, 932, 116, 36, 21],
      [s * 57 + 112, 756, 183, 35, 13], [s * 75 + 115, 629 - 87 * s, 176, 31, 11]], 1, 9)
    for (let i = 0; i < 2; i++) {
      const y = 1127 + 42 * i
      const p = limbs[s > 0 ? 1 : 0]
      p.arm.loft(ink, [[y, 64 + 4 * i, 74], [y + 8, 66 + 4 * i, 76]], 16)
    }
  }
  thighKit(limbs[0].thigh)
  shoes(limbs, d)
  fan(extensions[0])
}
export const temari = {
  id: 'temari', name: 'Temari', cm: 165, ...village, body: 'f', hair: flax, length: 51,
  hairline: 63, fringe: 'parted', top: 0xe2d4ee, pants: 0x3d2834, sleeve: 'rolled',
  face: { iris: 0x468c89, smile: 1.8, lashes: true, size: 11, brow: 3, tilt: 0.18, fierce: 0.46 },
  anchors: [[-81, 885, -214]], detail: temariDetail,
  pose({ attachments: [fan] }, { time, stride }) {
    fan.rotation.set(-0.16 - stride * 0.17, 0.048, 0.28 + sin(time * 2.32) * 0.03)
  },
}

function bundle(p) {
  p.loft(wrap, [[-631, 37, 51], [-541, 94, 102], [-194, 139, 133],
    [218, 146, 138], [436, 161, 153], [573, 118, 107], [637, 28, 21]], 18)
  for (let j = 0; j < 18; j++) {
    const y = j * 64 - 550
    const r = y < -180 ? 145 + (y + 180) * 0.12 : y > 423 ? 164 - (y - 423) * 0.34 : 158
    p.loft(tone(wrap, 0.78 + 0.16 * sin(j * 10.07)),
      [[y, r, r - 4], [y + 6, r + 4, r + 1], [y + 65, r + 2, r - 2]], 21)
  }
  for (let i = -2; i <= 2; i++) p.tube(ink, [[i * 21, 398, 139], [i * 28, 453, 162],
    [i * 31, 503 + i * 11, 184]], 9)
  for (const y of [-247, 181]) p.loft(0x503e31, [[y, 166, 163], [y + 58, 165, 160]], 24)
}

export const kankuro = {
  id: 'kankuro', name: 'Kankurō', cm: 175, ...village, bald: true, top: cloth, pants: cloth,
  face: { iris: 0x2e2539, size: 7, brow: 3.7, fierce: 0.68, height: 9.3, mouth: 23, smile: -2 },
  anchors: [[0, 1104, -276]],
  paint({ ctx, shape }, layer) {
    if (layer !== 'under') return
    shape('M-6 -56 H6 L5 28 L-5 28 Z M-34 69 Q-17 60 0 62 Q24 59 36 69 L34 78 Q23 71 7 72 L9 108 L-9 108 L-7 72 L-34 78Z', plum)
    for (const s of sides) {
      ctx.save()
      ctx.scale(s, 1)
      shape('M12 7 L21 -20 L84 -25 L95 6 L61 9 L61 25 L91 25 L88 41 L48 39 L48 8Z', plum)
      ctx.restore()
    }
  },
  detail({ t, h, limbs, extensions }, d) {
    collar(t, ink, 53, 0x39333e, 105, 106, 1399)
    h.loft(cloth, [[36, 111, 114], [71, 114, 118], [135, 109, 104], [151, 59, 61]], 24)
    h.ball(cloth, [0, 3, -63], [120, 145, 97])
    plate(h, 68, 119, 1.04, 'sand')
    for (const s of sides) {
      h.lock(cloth, [[s * 67, 97, -28, 44, 62], [s * 81, 141, -32, 45, 39],
        [s * 118, 223, -18]], undefined, 12)
      h.tube(cloth, [[s * 89, 110, 3, 31, 90], [s * 99, 0, 12, 27, 68],
        [s * 108, -122, 18, 26, 84], [s * 119, -261, 12, 29, 84]], 1, 11, { axis: [1, 0, 0], square: 0.52 })
    }
    bandolier(t, 0x938367, -1, { width: 38, back: 55 })
    t.ball(0xe2dacb, [0, 1208, 97], [81, 83, 17])
    t.ball(0xa83942, [0, 1208, 105], [69, 69, 11])
    t.tube(0xb48d37, [[0, 1142, 117], [0, 1276, 117]], 11)
    belt(t, cloth, null)
    shoes(limbs, d)
    bundle(extensions[0])
  },
  pose({ attachments: [roll] }, { stride, phase }) {
    roll.rotation.z = 0.78 + 0.04 * stride * cos(phase * tau)
  },
}

function turban(h, pale, low) {
  h.loft(pale, [[low, 113, 116], [87, 112, 116], [142, 83, 93], [161, 47, 49], [164, 5, 7]], 25)
  for (let j = 0; j < 5; j++) {
    const y = low + 14 + (139 - low) * j / 4
    const r = 106 - 41 * (j / 4) ** 2.3
    const path = []
    for (let i = 0; i <= 30; i++) {
      const a = tau * i / 30
      path.push([r * sin(a), y - 10 * cos(a + j * 2.87), (r + 9) * cos(a), 23, 12])
    }
    h.tube(tone(pale, 0.94 + j * 0.015), path, 1, 9, { axis: [0, 1, 0], square: 0.69, cap: false })
  }
}
const ash = 0xaba1bd, chalk = 0xf5eae1
function elders(old) {
  const hair = old ? ash : pearl, c = old ? 0xd7c7c3 : 0xbaccca
  return {
    ...village, id: old ? 'chiyo' : 'ebizo', name: old ? 'Chiyo' : 'Ebizō', body: old ? 'f' : 'm',
    cm: old ? 149 : 161, hair, bald: true, top: old ? 0x675263 : 0x404654, skin: old ? 0xf8d7be : 0xefc5aa,
    hairline: 83, build: old ? 0.94 : 0.98, headWidth: 1.06, headSize: 1.11,
    jaw: 1.12, chin: 1.1, nose: 1.32, armOut: 0.14,
    face: { iris: 0x393039, brows: old ? 0x74594e : pearl, brow: 5, width: old ? 20 : 16,
      height: old ? 7.7 : 6.3, tired: true, tilt: -0.053, heavy: true, mouth: 27, smile: -1, size: 6.8, shout: 7 },
    paint({ ctx, oval, line }, layer) {
      if (layer !== 'over') return
      const wrinkle = 0xa27766
      for (const s of sides) {
        ctx.save()
        ctx.scale(s, 1)
        line('M7 -17 Q4 -30 12 -36 M10 -25 Q38 -40 62 -32 M11 3 L18 21 M21 3 Q36 15 63 9', wrinkle, 1.37)
        line('M9 43 Q23 46 26 53 L40 67 L44 82 M16 35 Q23 42 38 52 M53 37 Q61 51 60 64 L59 72', wrinkle, 1.63)
        line('M2 83 L8 83 L23 86 M9 63 L19 64 M59 3 L81 2 M61 6 L77 12 M13 -44 L49 -48', wrinkle, 1.12)
        ctx.restore()
      }
      if (old) {
        oval(-33, -49, 6, 5, 0x6d4c47)
        oval(65, 26, 6.81, 6.16, 0x684339)
        line('M58 29 Q67 39 72 31 M-40 -44 Q-32 -38 -25 -43', wrinkle, 1.6)
      } else oval(-68, 29, 9, 12, 0x956559)
    },
    detail({ t, h, skirt, limbs }, d) {
      if (old) {
        h.ball(ash, [0, 51, -26], [112, 113, 121], null, 22)
        h.ball(ash, [0, 128, -143], [57, 66, 58], null, 16)
        h.loft(0x4f3441, [[57, 113, 116], [67, 117, 121], [104, 102, 106], [115, 91, 95]], 28)
        for (const s of sides) {
          for (let j = 0; j < 10; j++) {
            const z = 61 - 18 * j
            h.tress(tone(ash, 0.94 + 0.11 * sin(3.6 * j)),
              [[s * 78, 68, z, 15, 21], [s * 95, 4, z + 4, 17, 23],
                [s * 94, -94, z + 11, 12, 14], [s * 81, -194 + j * 9, z + 23]], [1, 0, -s * 0.17])
          }
        }
      } else {
        turban(h, 0xe3d5b4, 39)
        for (const s of sides) for (let j = 0; j < 5; j++) {
          h.tress(tone(chalk, 0.84 + 0.04 * j), [[s * (11 + 3 * j), 12, 98, 5, 3],
            [s * 43, 26 + j * 2, 96, 13, 9], [s * (67 + j * 5), -4, 74, 12, 9],
            [s * (78 + j * 3), -74 + 7 * j, 71, 8, 6],
            [s * (87 + j * 4), -145 + j * 9, 59 - j * 3]])
        }
      }
      robe(skirt, d.top, { hem: 207, radius: 247, y: 1037, stripe: 0x514451 })
      t.loft(c, [[1160, 229, 149], [1225, 241, 166], [1326, 287, 192],
        [1383, 268, 179], [1427, 157, 157]], 34, { folds: 8, seam: 0.043 })
      scarf(t, c, { size: 1.61, n: 6, y: 1307 })
      shoes(limbs, d)
      belt(t, c, null, 1013, 96)
    },
    pose({ body, head }) {
      body.rotation.x += old ? 0.13 : 0.08
      head.rotation.x -= 0.062
    },
  }
}
export const chiyo = elders(true), ebizo = elders(false)

export const baki = {
  id: 'baki', name: 'Baki', ...village, cm: 188, bald: true, build: 1.1, top: 0x413733,
  pants: 0x484038, glove: cloth, leggings: wrap, tucked: 331, jaw: 1.22, chin: 1.17, skin: 0xce8d61,
  face: { iris: 0x362828, width: 23, height: 9.4, size: 8, brow: 5, fierce: 0.66, smile: -2 },
  paint({ shape }, layer) {
    if (layer !== 'under') return
    shape('M-95 5 L-25 17 L-84 25Z M-84 27 L-28 24 L-79 63Z', 0x89273c)
  },
  detail({ t, h, limbs }, d) {
    turban(h, chalk, 77)
    h.loft(navy, [[24, 117, 118], [28, 121, 127], [79, 121, 128], [88, 117, 121]], 24)
    plate(h, 55, 129, 1.06, 'sand')
    const olive = 0x807654
    for (let j = 0; j < 8; j++) {
      const x = 11 + j * 14, z = 108 - 0.0034 * x * x
      h.tube(tone(chalk, 0.96 + sin(j * 2) * 0.07), [[x, 33, z, 14, 7],
        [x + 2, -39, z + 6, 13, 8], [x - 1, -124, z + 9, 14, 7],
        [x + 1, -197 + 5 * j, z + 15, 14, 6]], 1, 7, { axis: [1, 0, 0], square: 0.81 })
    }
    t.loft(olive, [[953, 163, 121], [981, 171, 123], [1176, 175, 126], [1311, 201, 149],
      [1377, 214, 155], [1419, 178, 139]], 26, { square: 0.82 })
    collar(t, olive, 99, 0x635c47, 167, 151, 1361)
    for (const s of sides) {
      for (const y of [1053, 1268]) pouch(t, olive, [s * 85, y, 118], [115, 159, 61], s * 0.16)
      t.tube(0x635640, [[s * 12, 950, 127], [s * 13, 1198, 138], [s * 26, 1396, 157]], 7)
    }
    thighKit(limbs[0].thigh)
    shoes(limbs, d)
  },
}
