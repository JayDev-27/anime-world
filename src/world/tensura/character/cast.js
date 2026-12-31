import { Bone } from 'three/webgpu'
import { sculpt, sides, tone, mix, tau } from '../../../shared/cast/sculpt.js'
import { belt, collar, ink, gold, pearl, steel } from '../../../shared/cast/tailor.js'
import { scarf, robe, cape, binding } from '../../../shared/cast/layers.js'
import { jacket, tie, gem, ascot } from '../../../shared/cast/accessories.js'
import { ponytail } from '../../../shared/cast/hair.js'
import * as cuts from './hair.js'
import { blade, carry, sword } from '../../../shared/cast/arms.js'
import { crossover, hakama, sandals, sleeves, obi, horn } from '../../../shared/cast/eastern.js'
import { ranga } from './ranga.js'

const wolf = {
  id: 'ranga', name: 'Ranga', cm: 176, measure: 'Horn height', role: 'Tempest star wolf',
  creature: ranga, tip: [0, 0.439, 0.536], eye: 1281, focusZ: 1056, portraitDistance: 3.77, contact: [1.25, 2.42],
}

const dusk = 0x24263b, sea = 0x384877, frost = 0x9aabdc, sand = 0xe4ce99
const black = 0x1e1927, violet = 0x482957, red = 0xc82d37, brass = 0xb77a28, rose = 0xfa939c

function rime({ h, t, skirt, cloak, limbs }) {
  robe(skirt, sea, { hem: 518, radius: 238, y: 1054, gap: 0.011, opening: 0.19, fold: 9,
    stripe: 0x27345c, seam: 3, band: 6, lining: 0x29355d })
  for (const s of sides) {
    t.tube(0x27355a, [[s * 50, 1412, 96], [s * 37, 1254, 103],
      [s * 19, 1176, 100], [s * 9, 1011, 104]], 3)
    h.tress(0x9dcee5, [[s * 59, 81, 90, 19, 13], [s * 86, 11, 64, 22, 17],
      [s * 79, -103, 51, 15, 12], [s * 92, -143, 51]])
    cloak.tube(sand, [[s * 99, 1397, -86, 54, 45], [s * 125, 1268, -137, 39, 42],
      [s * 115, 1115, -157, 37, 37], [s * 83, 979, -178, 45, 33], [s * 107, 882, -208, 34, 14]], 1, 12)
    for (let j = -1; j <= 1; j++)
      cloak.lock(sand, [[s * (108 + 16 * j), 902, -208, 17, 11], [s * (93 + 23 * j), 842, -215]])
  }
  scarf(t, sand, { size: 1.04, n: 4, y: 1374 })
  for (const { s, fore, shin } of limbs) {
    fore.loft(sea, [[792, 59, 63], [924, 64, 71], [1074, 58, 64]], 18)
    shin.loft(frost, [[289, 77, 88, 0, -12], [342, 85, 95, 0, -8]], 18)
    for (let j = 0; j < 12; j++) {
      const a = j * Math.PI / 6
      const x = Math.sin(a), z = Math.cos(a)
      fore.lock(frost, [[x * 44, 859, z * 47, 18, 17], [x * 54, 816, z * 58, 23, 16],
        [x * 68, 776 + 12 * Math.sin(j * 6.8), z * 69]])
      shin.lock(frost, [[x * 67, 332, z * 72 - 7, 24, 17], [x * 79, 306, z * 84 - 8, 23, 22],
        [x * 89, 270 + 17 * Math.sin(j * 2.76), z * 98 - 13]])
    }
    if (s < 0) fore.ball(0xfedba9, [0, 810, 0], [31, 39, 41])
  }
}

function slime(actor) {
  const root = new Bone(), head = new Bone()
  actor.add(root)
  root.add(head)
  const bones = [root, head], { part, finish } = sculpt(bones)
  const p = part(head)
  const start = p.start()
  // A low, broad dome and flatter underside. Paint the two highlights
  // directly on its surface so they do not stand proud in profile.
  for (let row = 0; row <= 68; row++) {
    const angle = (row / 68 - 0.5) * Math.PI
    const rad = Math.max(0.003, Math.cos(angle))
    const y = 612 + (angle < 0 ? 612 : 1108) * Math.sin(angle)
    for (let k = 0; k < 144; k++) {
      const a = tau * k / 144
      const x = 1140 * rad * Math.sin(a), z = 959 * rad * Math.cos(a)
      const glint = z > 0 && (((x + 419) / 210) ** 2 + ((y - 1444 - 0.42 * (x + 419)) / 80) ** 2 < 1 ||
        ((x + 682) / 65) ** 2 + ((y - 1207 - 0.53 * (x + 682)) / 90) ** 2 < 1)
      const c = mix(0x99aadd, 0xc9edff, Math.min(1, (y / 1720) ** 2))
      const highlight = Math.max(0, 1 - Math.abs(z / 959)) ** 3
      p.vertex(x, y, z, glint ? pearl : mix(c, 0xeefeff, highlight * 0.58), 3)
    }
  }
  p.link(start, 144, 69)
  for (const s of sides) {
    for (const small of [false, true]) {
      const path = []
      for (let j = 0; j <= 12; j++) {
        const u = j / 12
        const x = s * (small ? 231 + 201 * u : 216 + 536 * u)
        const y = (small ? 486 + 163 * u : 416 + 282 * u)
        const z = 959 * Math.sqrt(1 - ((y - 612) / (y > 612 ? 1108 : 612)) ** 2 - (x / 1140) ** 2)
        path.push([x, y, z + 4, small ? 6 : 10])
      }
      p.tube(0x303557, path, 9, 8, { edge: 0 })
    }
  }
  let t = 0, squash = 1
  function action(run, age) {
    // Match the body pulse to release, without accumulating scale drift.
    const load = run ? Math.sin(Math.PI * Math.min(1, age / run.wind)) : 0
    const spring = run && age > run.wind
      ? Math.sin(Math.PI * Math.min(1, (age - run.wind) / 0.31)) : 0
    const height = squash * (1 - 0.21 * load + 0.19 * spring)
    root.scale.set(1 / Math.sqrt(height), height, 1 / Math.sqrt(height))
    head.rotation.x = 0.09 * load - 0.085 * spring
  }
  function move(dt, speed, jump, clip = -1) {
    const v = clip < 0 ? Math.min(8, speed) : [0, 2, 6][clip] || 0
    t += dt * (3 + v * 1.7)
    const hop = Math.max(0, Math.sin(t))
    squash = 1 + Math.sin(t) * (0.032 + 0.019 * v)
    action(null)
    root.position.y = jump ? 0 : hop * v * 0.055
  }
  return { bones, finish, rig: { hip: root, head, body: root, limbs: [], action }, move }
}

function dragon({ t, h, pelvis, cloak, limbs }, d) {
  cape(cloak, 0x2f2939, { hem: 587, width: 471, opening: 1.37, depth: 0.12, wind: 255, wave: 58 })
  scarf(t, 0x28222e, { n: 5, size: 1.4, y: 1335 })
  belt(pelvis, ink, steel, 978, 82, 176, 113)
  for (const { s, arm, fore } of limbs) {
    h.tress(d.hair, [[s * 67, 132, 52, 38, 28], [s * 85, 84, 84, 28, 16],
      [s * 84, 14, 79, 12, 11], [s * 95, -51, 66]])
    t.tube(0x2c2335, [[s * 77, 1410, 77, 39, 24], [s * 153, 1414, 46, 58, 38],
      [s * 206, 1381, -26, 53, 49], [s * 235, 1343, -91, 47, 47]], 1, 11)
    t.tube(0xa96e53, [[s * 24, 1206, 105], [s * 42, 1174, 100], [s * 64, 1163, 88]], 1.8, 5)
    t.tube(0xaa6e55, [[s * 27, 1213, 104], [s * 88, 1222, 101],
      [s * 125, 1249, 86]], 2)
    arm.loft(black, [[1166, 61, 76], [1267, 62, 70]], 18)
    fore.loft(ink, [[791, 38, 47], [922, 51, 54], [975, 58, 65]], 18)
    fore.lock(ink, [[s * 39, 904, 0, 33, 38], [s * 57, 968, 0, 24, 26], [s * 85, 1067, 0]])
    pelvis.tube(0xe4ae45, [[0, 989, 121, 45, 16], [s * 65, 946, 117, 37, 15], [s * 151, 981, 57, 16, 8]])
  }
  gem(pelvis, 0x673861, [0, 969, 136], 35)
}
function marks({ line }, layer) {
  if (layer === 'under') for (const s of sides) {
    line('M' + s * 66 + ' 4 l' + s * 16 + ' 17 l' + s * 12 + ' -6 l' + s * 24 + ' 22', '#58273c', 3.5)
    line('M' + s * 57 + ' 8 l' + s * 19 + ' 19 l' + s * 13 + ' -4 l' + s * 18 + ' 20', '#64293e', 2)
  }
}

function secretary({ h, t, limbs }, d) {
  ponytail(h, d.hair, [0, 158, -48], 828, 73, 125, 0xbe86d6, undefined, 88)
  h.tress(d.hair, [[-19, 136, -48, 38, 49], [-25, 199, -119, 51, 55],
    [2, 98, -193, 47, 42], [23, -186, -214, 28, 20], [82, -407, -197]])
  horn(h, 0x281d37, 0, { x: 0, y: 66, z: 105, size: 1.11, curl: 8 })
  jacket(t, violet, { lapel: 0x342139, open: 0.19, button: gold, hem: 866 })
  collar(t, 0xb7daa5, 44, 0xa8c791)
  for (const { s, fore } of limbs) {
    t.tube(0xbddf99, [[s * 38, 1396, 110, 26, 11], [s * 79, 1410, 91, 33, 9],
      [s * 112, 1351, 81, 2, 4]], 1, 9)
    binding(fore, 0xb7d79a, 794, 846, 45, 2)
    t.ball(0xe2c572, [s * 41, 1126, 110], [7, 7, 5])
  }
  if (d.battle) blade(limbs.find((l) => l.s < 0).held, {
    edge: 0x53435f, inlay: 0xbca3cd, trim: brass, grip: 0x65402b, length: 994,
    width: 93, guard: 139, dir: 1, swept: 41,
  })
  else sword(t, { s: -1, x: 185, z: -76, lean: 0.59, c: 0x69505c, grip: 0x84624c })
}

function marshal({ t, h, cloak, skirt, limbs }, d) {
  for (const s of sides) horn(h, 0x2b2936, s, { x: 73, y: 78, z: 68, size: 0.95 })
  collar(t, 0x7b2132, 73, brass, 119, 109)
  crossover(t, ink, 0x6b2543)
  robe(skirt, 0x832236, { hem: 194, radius: 274, gap: 0.14, opening: 0.31, stripe: 0x47182a,
    band: 9, lining: ink, seam: 5 })
  robe(skirt, red, { hem: 272, radius: 327, gap: 0.42, opening: 0.83, stripe: 0xe2ae4d,
    band: 83, lining: 0x9d2539, seam: 6 })
  cape(cloak, red, { hem: 715, width: 284, opening: 1.45, trim: 0xdda947, lining: 0xa01e33 })
  obi(t, 0x62294c, 0x9f6224, { y: 1085, h: 138 })
  for (const arm of limbs) {
    const { s, foot, fore } = arm
    sleeves(arm, red, 0x721f35, { volume: 1.07, pattern: ink })
    fore.ball(ink, [0, 929, 87], [57, 53, 8])
    t.tube(0xecbd64, [[s * 92, 1285, 103, 33, 16], [s * 140, 1427, 73, 53, 18],
      [s * 159, 1461, 3, 59, 21], [s * 148, 1420, -78, 49, 17]], 1, 9)
    t.ball(brass, [s * 168, 1339, 73], [64, 81, 58])
    t.loop(0xeec273, [s * 169, 1340, 127], 43, 45, 8)
    gem(t, brass, [s * 169, 1341, 132], 21)
    sandals(foot)
  }
  gem(t, 0xb04d48, [0, 1012, 144], 52)
  if (d.battle) blade(limbs.find((l) => l.s < 0).held, {
    edge: 0x463543, inlay: 0xbcc1cb, grip: black, length: 809, swept: 76, dir: 1,
  })
  else sword(t, { x: 279, y: 935, z: 37, c: 0x352d39, metal: gold, lean: 1.24, grip: black })
}

function shrine({ h, t, skirt, limbs }, d) {
  ponytail(h, d.hair, [0, -171, -159], 561, 99, 64, 0xdf636c, red, 78)
  for (const s of sides) {
    horn(h, 0xffeee1, s, { x: 35, y: 69, z: 109, size: 0.9 })
    h.tress(d.hair, [[s * 88, 67, 61, 29, 20], [s * 91, -52, 61, 26, 14],
      [s * 114, -219, 113, 26, 15], [s * 96, -374, 122]])
  }
  crossover(t, pearl, red)
  hakama(skirt, red, 174, 257)
  obi(t, 0x9f2533, red, { bow: true, h: 141 })
  for (const arm of limbs) {
    sleeves(arm, 0xfff6f6, red, { volume: 1.22 })
    arm.fore.ball(0xc93247, [arm.s * 92, 872, -38], [16, 39, 39])
    sandals(arm.foot, ink, red)
  }
}

function wings({ h, t, cloak, skirt, limbs }, d) {
  collar(t, 0x30223e, 43, violet)
  robe(skirt, dusk, { hem: 681, radius: 218, stripe: 0x644178, band: 22, fold: 14 })
  belt(t, 0x161423, violet, 1001, 91, 168, 119)
  gem(t, 0x973659, [0, 1004, 126], 31, 0x745287)
  horn(h, 0x2b1b39, 0, { size: 0.92, y: 83, curl: -12 })
  for (const { s, arm, fore, shin } of limbs) {
    ponytail(h, d.hair, [s * 101, 94, -57], 641, 62, s * 133, 0xfa96ac, 0x30243e, 193)
    t.tube(0x603778, [[s * 152, 1378, 86, 22, 11], [s * 91, 1313, 129, 23, 9],
      [0, 1204, 114, 16, 11]])
    for (let j = 0; j < 3; j++)
      arm.loft(j === 2 ? violet : 0x312043, [[1242 + j * 64, 96 - j * 7, 103 - j * 7],
        [1309 + j * 57, 71, 84]], 9)
    fore.loft(0x271c3a, [[798, 46, 56], [949, 67, 68], [1009, 68, 79]], 9)
    shin.loft(0x412750, [[421, 67, 78], [479, 73, 87], [532, 69, 79]], 12)
    // Membranes span the articulated leading edge and scalloped trailing spars.
    const rows = [[100, 1336, 1180], [274, 1435, 1132], [401, 1659, 1111], [485, 1738, 995],
      [597, 1607, 1111], [696, 1541, 1105], [806, 1512, 1023],
      [864, 1468, 1170], [956, 1438, 1265], [1064, 1421, 1342]]
    const edge = []
    for (const rear of [false, true]) {
      const start = cloak.start()
      for (let i = 0; i < rows.length; i++) {
        const [x, y, floor] = rows[(s === 1) !== rear ? i : rows.length - 1 - i]
        const z = -132 - x * 0.26
        if (!rear) edge.push([s * x, y, z])
        for (let j = 0; j <= 6; j++) {
          const u = j / 6
          cloak.vertex(s * x, y * (1 - u) + floor * u, z - 17 * Math.sin(Math.PI * u) - (rear ? 8 : 0),
            tone(0x794c98, 0.68 + u * 0.38))
        }
      }
      cloak.link(start, 7, rows.length, false, false)
    }
    cloak.tube(0x322243, edge, 19, 8)
    for (const [x, , floor] of [rows[3], rows[6]])
      cloak.tube(0x442758, [[s * 480, 1725, -256, 16], [s * (x + 480) / 2, 1375, -250 - x * 0.08, 10],
        [s * x, floor, -132 - x * 0.26, 4]])
  }
}

function butler({ t, h, cloak, limbs }) {
  jacket(t, 0x202031, { open: 0.66, lapel: 0x373443, lining: 0x151320, button: 0x867872, hem: 951 })
  cape(cloak, black, { hem: 528, width: 233, opening: 1.91, lining: 0x781e39, wind: 44 })
  collar(t, pearl, 45)
  tie(t, black, 207, 14)
  ascot(t, black, 0x1d1d22, 0.55, 1351)
  h.tress(0xb73131, [[37, 142, 53, 9, 9], [55, 84, 107, 7, 6], [69, 12, 92]])
  h.tress(0xf1b346, [[40, 140, 65, 6, 4], [57, 78, 112, 4, 3], [68, 26, 97]])
  for (const { s, fore } of limbs) {
    fore.loft(pearl, [[785, 39, 45], [831, 42, 47]], 16)
    t.tube(red, [[s * 126, 991, 78], [s * 61, 932, 106], [0, 967, 125]], 6)
    for (let j = 0; j < 3; j++) t.ball(steel, [s * 34, 1218 - 62 * j, 106], [5, 5, 4])
  }
}

export const cast = [
  {
    id: 'rimuru-tempest', name: 'Rimuru Tempest', role: 'Ruler · Jura Tempest Federation', cm: 145,
    body: 'f', skin: 0xffdfc9, bangs: cuts.rimuru, hair: 0x97cdea, tips: 0x78abdc, volume: 1.025,
    length: 185, wave: 0.31, headSize: 1.1, chin: 0.928, nose: 0.62, jaw: 0.976, part: -21,
    face: { iris: 0xd59c31, width: 25, height: 13, size: 13, smile: 5, mouth: 16, lashes: true, brow: 3 },
    top: sea, pants: dusk, drape: 0.63, baggy: 0.92, tucked: 326, armOut: 0.12,
    shoe: sea, bootY: 336, sole: ink, detail: rime, form: 'Human',
    alternate: { id: 'rimuru-slime', cm: 48, eye: 654, form: 'Slime', portraitDistance: 5.8,
      creature: slime, contact: [3.25, 2.65] },
  },
  {
    id: 'veldora-tempest', name: 'Veldora Tempest', role: 'Storm Dragon · Human form', cm: 193,
    tufts: {
      edge: [
        [-149, -89, -47], [-156, -29], [-181, 15], [-162, 59], [-203, 88, -78], [-151, 117],
        [-192, 153], [-129, 162, -69], [-111, 188, 14], [-75, 167], [-58, 191], [-11, 178, 21],
        [27, 202, -39], [49, 166], [83, 188, 33], [119, 153], [143, 97, -61], [165, 33], [147, -41],
      ],
      back: [[179, -143, -76], [122, -204, -66], [70, -231, -41], [-7, -217, -29], [-96, -199, -19], [-164, -144, -7, 6]], width: 25, lean: -0.54, bend: 0.28,
    },
    bangs: cuts.veldora, hair: 0xffde95, skin: 0xe5ad83, length: 145, volume: 1.08, sweep: 0.66, spikes: 52, part: 31,
    headSize: 0.99, jaw: 1.01, build: 1.21, bulk: 1.32, athletic: 1.16, spread: 0.115,
    face: { shout: 19, smirk: 3.1, iris: 0xe5bb38, width: 25, height: 11, tilt: 0.22, size: 7, pupil: 0.28,
      brow: 4, brows: 0x84502f, fierce: 0.15, teeth: 12, smile: 9, mouth: 35 },
    top: 0xe5ad83, pants: 0x34313a, sleeve: 'none', glove: black, shoe: black, bootY: 422,
    armOut: 0.112, curlHand: 0.58, paint: marks, detail: dragon,
  },
  {
    id: 'shion', name: 'Shion', role: 'First secretary · Tempest', cm: 170, body: 'f', skin: 0xffd9c7,
    hair: 0xc394da, length: 95, fringe: 'parted', part: -14, jaw: 0.948, chin: 1.024,
    face: { smirk: -1.8, lipTint: 0.15, iris: 0x8a53b2, width: 25, height: 11.5, size: 11, lashes: true, tilt: 0.105, mouth: 19, smile: 4 },
    top: 0xc6dca5, sleeves: violet, pants: 0x4e315c, shoe: black, bootY: 462, stance: 0.99, armOut: 0.04,
    detail: secretary,
    equip: { grip: [1.17, 2.57], pose: carry(-1, 0.77), curlHand: [0.92, 0.22] },
  },
  {
    id: 'benimaru', name: 'Benimaru', role: 'Commander · Tempest', cm: 182, hair: 0xc4233d,
    tufts: {
      edge: [
        [-138, -73], [-188, -3, -67], [-147, 33], [-190, 53], [-147, 89, 28], [-184, 131],
        [-137, 139], [-134, 196], [-86, 181, -26], [-53, 226, 23], [-16, 180], [19, 211, -67],
        [47, 173], [94, 192], [137, 152], [179, 144, 8], [158, 115], [200, 82], [155, 58],
        [179, 33, 15], [145, 21], [180, -33], [141, -48, -96],
      ],
      back: [[194, -132, 53], [141, -218, 25], [76, -226, 29], [7, -217, 42], [-54, -179], [-125, -178]], width: 23, lean: 0.34, scatter: 1.1,
    },
    spikes: 52, sweep: 0.28, volume: 1.09, length: 134, chin: 1.016, headWidth: 0.968,
    face: { shout: 16, iris: 0xd58027, size: 8.3, width: 24.8, height: 8.1, tilt: 0.22, browY: 17, fierce: 0.11, smile: 2 },
    top: dusk, sleeves: red, pants: 0x373041, shoe: pearl, armOut: 0.16, stance: 1.085, spread: 0.09, detail: marshal,
    equip: { grip: [1.17, 2.57], pose: carry(-1, 0.77), curlHand: [0.92, 0.22] },
  },
  {
    id: 'shuna', name: 'Shuna', role: 'Shrine princess · Tempest', cm: 155, body: 'f', bangs: cuts.shuna, hair: 0xf7a2a2,
    skin: 0xffdcc6, headSize: 1.062, chin: 0.953, nose: 0.61, volume: 1.09, length: 287, hairBack: 166,
    face: { iris: 0xb94b63, size: 13, width: 25, height: 14, tilt: 0, lashes: true, blush: 0.23, smile: 5, mouth: 17 },
    top: pearl, pants: pearl, shoe: pearl, armOut: 0.16, detail: shrine,
  },
  {
    id: 'milim-nava', name: 'Milim Nava', role: 'Demon lord · Dragon armor', cm: 139, body: 'f',
    bangs: cuts.milim, hair: rose, skin: 0xffd7bb, length: 87, headSize: 1.107, chin: 0.89, nose: 0.58,
    face: { iris: 0x4a97bb, width: 26, height: 14, size: 12, tilt: 0.16, smile: 7, mouth: 24, teeth: 8, lashes: true },
    top: violet, sleeves: dusk, glove: 0x241e33, pants: 0x502b47, shoe: black, bootY: 472,
    curlHand: 0.71, armOut: 0.104, detail: wings,
  },
  wolf,
  {
    id: 'diablo', name: 'Diablo', role: 'Second secretary · Primordial Black', cm: 186,
    hair: 0x191726, skin: 0xffdac6, part: 21, sweep: -0.59, length: 119, bangY: -7, jaw: 0.93,
    chin: 1.062, build: 0.943, headWidth: 0.964,
    face: { smirk: 3.4, iris: 0xff9c31, sclera: '#451f34', size: 6.4, height: 8, width: 25, tilt: 0.129,
      matte: true, smile: 6, mouth: 26, brow: 3 },
    top: pearl, pants: 0x201f2b, sleeves: black, glove: pearl, shoe: black, shoes: { laces: 0x514651 },
    armOut: 0.044, detail: butler,
  },
]
