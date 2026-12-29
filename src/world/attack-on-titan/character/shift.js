import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { hairLight } from '../../../shared/cast/hair-light.js'
import { sculpt, sides, tone } from '../../../shared/cast/sculpt.js'

// Projected combat forms. A continuous skeleton takes a step, turns the
// ribcage, winds the shoulder, then follows the fist through its impact.
// One skinned draw per form. All quantities below are in rig millimetres.
const bone = 0xe8dac1, iron = 0x9b633e, tendon = 0x873339, red = 0xb44640
const deep = 0x3c1721, mouth = 0x260e1a, strand = 0x2b222b, pale = 0xe4b66c
const green = 0x80ffae, gold = 0xffe080

function face(p, { armor, giant, skin, shell }) {
  const jaw = armor ? 99 : 84
  p.loft(skin, [[-124, 29, 48, 0, 54], [-98, jaw, 81, 0, 32], [-31, 107, 102, 0, 20],
    [39, 118, 114], [101, 101, 109, 0, -5], [139, 62, 71, 0, -9], [149, 21, 29]], 20,
  { square: 0.83 })
  if (giant) {
    p.loft(bone, [[53, 118, 121, 0, -4], [101, 112, 112, 0, -5], [142, 70, 84],
      [159, 28, 33]], 20, { square: 0.88 })
    for (let j = -3; j <= 3; j++)
      p.tube(tendon, [[22 * j, 39, 112 - 3 * j * j], [20 * j, 88, 116 - 3 * j * j],
        [16 * j, 123, 90 - 2 * j * j]], 5)
  }
  for (const s of sides) {
    const cheek = armor ? shell : giant ? bone : tone(skin, 0.83)
    p.ball(cheek, [s * 73, -21, 89], [37, 26, 33], [0, 0, -s * 0.39])
    p.ball(mouth, [s * 49, 23, 109], [43, 19, 17], [0, 0, 0.35 * s])
    p.ball(giant ? bone : armor ? gold : green, [s * 46, 22, 125], [24, 6, 4], [0, 0, 0.24 * s])
    p.ball(mouth, [s * 43, 21, 129], [4, 6, 1])
    p.lock(shell, [[s * 3, 37, 125, 11, 16], [s * 49, 50, 123, 20, 22],
      [s * 84, 68, 86, 21, 37], [s * 111, 78, 44]], [0, 1, 0])
    p.tube(cheek, [[s * 91, 28, 62, 26, 19], [s * 102, -33, 52, 22, 25],
      [s * 77, -95, 70, 17, 17], [s * 23, -122, 108, 12, 11]], 1, 9)
    p.lock(skin, [[s * 98, -11, -10, 24, 17], [s * 127, 12, -16, 16, 11],
      [s * (giant ? 131 : 163), armor ? 49 : 73, -55]])
    if (giant || armor) {
      for (let j = 0; j < 5; j++) {
        const a = 30 + j * 15
        p.tube(j % 2 ? tendon : red, [[s * a, -101, 62, 7, 7], [s * (a + 9), -147, 52, 7, 6],
          [s * (a + 25), -218, 34, 7, 7]], 1, 6)
      }
    }
  }
  p.loft(giant ? mouth : shell, [[-32, 23, 22, 0, 122], [-24, 19, 29, 0, 125],
    [23, 11, 17, 0, 119], [52, 21, 18, 0, 111]], 10)
  p.ball(mouth, [0, -61, 117], [83, 34, 21], null, 20)
  p.loft(armor ? shell : skin, [[-142, 28, 19, 0, 95], [-122, 62, 43, 0, 94],
    [-91, 74, 22, 0, 99]], 16, { square: 0.54 })
  for (const s of sides) {
    p.lock(armor ? shell : giant ? bone : tone(skin, 0.72),
      [[s * 9, -100, 137, 4, 6], [s * 62, -88, 117, 9, 13], [s * 97, -53, 86, 11, 13],
        [s * 106, 11, 71]], [0, 1, 0])
    p.tube(deep, [[s * 15, -30, 138], [s * 32, -31, 123], [s * 57, -14, 125],
      [s * 93, -18, 92]], 2.6, 6)
    if (armor || giant) {
      p.tube(armor ? shell : tendon, [[s * 76, -52, 98, 9, 13],
        [s * 96, -29, 105, 9, 11], [s * 113, 24, 63, 22, 11]], 1, 8)
    } else {
      p.tress(strand, [[s * 41, 144, 51, 42, 23], [s * 74, 103, 109, 28, 17],
        [s * 105, 53, 87, 20, 12], [s * 103, -14, 82, 12, 9], [s * 92, -64, 95]])
    }
  }
  for (let i = -7; i <= 7; i++) {
    const x = i / 7
    for (const s of sides)
      p.box(i % 3 ? bone : 0xffefd9, [x * 77, -61 + s * 10 + 5 * x * x - 3 * Math.cos(i), 138 - 14 * x * x],
        [9, 17 + 5 * (i % 3 === 0) - 5 * x ** 2, 8], 1.1, [0, x * 0.32, x * 0.24])
  }
  if (giant) return
  const c = armor ? pale : strand
  p.ball(c, [0, 103, -7], [116, 74, 126], null, 18)
  if (armor) {
    for (let i = -7; i <= 7; i++) {
      const x = i / 7
      p.tress(tone(pale, 0.79 + 0.16 * Math.cos(i * 1.36)),
        [[x * 92, 67, 106 - x * x * 58, 15, 11], [x * 106, 122, 121 - x * x * 66, 18, 18],
          [x * 101, 181 - 29 * x * x, 45, 15, 12], [x * 107, 205 - 21 * x * x, -43 + 22 * Math.cos(i)]])
    }
  }
  for (let j = 0; j < 35; j++) {
    const a = j * 2.39996, x = Math.sin(a), z = Math.cos(a)
    const length = armor ? 66 : 148 - z * 96 + 31 * Math.sin(j)
    const angle = a + Math.sin(2.074 * j) * 0.16
    p.tress(tone(c, 0.68 + 0.45 * Math.cos(j * 5.09)), [
      [x * 20, 155, z * 37, 22, 15], [x * 84, 156, z * 93 - 11, 31, 19],
      [x * 113, 133 - 0.21 * length, z * 124 - 4, 25, 14],
      [Math.sin(angle) * 125, 111 - 0.53 * length, Math.cos(angle) * 123 - 7, 15, 11],
      [Math.sin(angle + 0.17) * 156, armor ? 136 + 43 * Math.sin(j) : 84 - length,
        Math.cos(angle + 0.17) * 144 - 29]], [z, 0, -x], 7)
  }
}
function body(p, { armor, giant, skin, shell }) {
  const width = armor ? 359 : giant ? 318 : 302
  p.loft(skin, [[-179, 218, 151], [-45, 167, 127], [52, 169, 129], [200, 227, 169],
    [411, width, 197, 0, 11], [498, width * 0.95, 179], [554, 189, 132],
    [591, 104, 101], [689, 102, 99]], 30, { folds: 12, seam: giant ? 0.08 : 0.018 })
  p.loft(armor ? iron : deep, [[-217, 182, 155], [-167, 236, 176],
    [-83, 223, 157], [-42, 189, 139]], 26, { folds: 12, seam: 0.045 })
  for (const s of sides) {
    const m = armor ? shell : giant ? red : tone(skin, 0.96)
    p.ball(m, [s * 149, 398, 146], [width * 0.49, 127, 95], [0.21, 0, s * 0.16], 22)
    if (armor) {
      // Individual plates above the dark interlocking layer.
      for (let j = 0; j < 3; j++)
        p.tube(j === 0 ? 0xebc399 : shell, [
          [s * 27, 467 - j * 58, 207, 24, 17], [s * 125, 478 - j * 58, 233, 37, 31],
          [s * 268, 514 - j * 53, 176, 41, 26], [s * 337, 503 - j * 41, 86, 28, 32]],
        1, 10, { axis: [0, 1, 0], square: 0.53 })
    }
    for (let k = 0; k < 3; k++)
      p.tube(tone(shell, 0.69 + 0.11 * k), [[s * 31, 539 - 17 * k, -106, 17, 13],
        [s * 155, 484 - k * 49, -219, 29, 23], [s * 297, 451 - 31 * k, -142, 21, 16]],
      1, 8, { axis: [0, 1, 0] })
    p.ball(m, [s * 141, 418, -127], [width * 0.57, 168, 94], [-0.16, 0.22 * s, 0.14 * s], 18)
    for (let j = 0; j < 4; j++) {
      const y = 245 - j * 75
      p.ball(armor ? shell : m, [s * (64 - j * 3), y, 159 - j * 16], [65, 46, 49],
        [0.18, 0.18 * s, s * 0.14])
      p.tube(armor || giant ? shell : tone(skin, 0.84), [
        [s * 111, y - 18, 121 - 11 * j, 21, 16], [s * (214 - 17 * j), y + 32, 39, 34, 21],
        [s * (225 - 18 * j), y + 103, -59, 26, 17]], 1, 10)
      p.ball(armor ? shell : tone(m, 0.83), [s * 78, y, -123 + 9 * j], [83, 47, 41])
    }
    for (let j = 0; j < (giant ? 14 : 7); j++) {
      const k = j / (giant ? 14 : 7)
      p.tube(giant ? (j % 2 ? red : bone) : tone(shell, 0.74 + 0.059 * j),
        [[s * (254 + k * 33), 431 + 97 * k, 127, 8, 6],
          [s * 146, 385 + 116 * k, 235 - 17 * k, 7, 6],
          [s * 29, 371 + 119 * k, 197, 6, 4]], 1, 6)
    }
    p.tube(shell, [[s * 55, 624, 51, 47, 38], [s * 153, 550, 61, 52, 42],
      [s * 317, 504, 39, 47, 35]], 1, 11)
  }
  p.tube(armor ? pale : shell, [[0, 39, -123], [0, 201, -164], [0, 409, -211],
    [0, 584, -100]], 22)
}
function limbs({ upper, lower, fist, thigh, knee, s }, { armor, giant, skin, shell }) {
  const large = armor || giant
  const kneeCap = armor ? shell : tone(skin, 0.9)
  upper.ball(kneeCap, [0, -11, 0], [149, 157, 157], null, 18)
  upper.loft(skin, [[-424, 81, 84], [-338, 99, 97], [-189, 117, 124], [-117, 94, 109], [11, 115, 116]], 18)
  upper.ball(skin, [s * 21, -233, 64], [95, 137, 69], [-0.09, 0, 0.14 * s], 16)
  lower.loft(skin, [[-387, 64, 65], [-268, 77, 86], [-143, 104, 111], [-6, 97, 99], [56, 65, 79]], 18)
  lower.ball(kneeCap, [s * 54, -143, 21], [57, 156, 85], [0.11, 0, -s * 0.16])
  lower.ball(kneeCap, [0, -1, -33], [101, 95, 89])
  fist.box(kneeCap, [0, -56, 8], [153, 154, 187], 28)
  for (let j = -1.5; j <= 1.5; j++) {
    fist.ball(large ? shell : skin, [s * 23, -113, j * 45], [69, 48, 24], [0, 0, 0.24 * s])
    fist.ball(kneeCap, [-s * 35, -80, j * 42], [36, 51, 24])
  }
  fist.ball(kneeCap, [-s * 54, -62, 64], [38, 71, 39], [-0.26, 0, -s * 0.32])
  thigh.loft(skin, [[-479, 105, 109], [-398, 114, 128], [-241, 143, 162],
    [-71, 137, 161], [11, 125, 134]], 18, { folds: 6, seam: 0.038 })
  knee.loft(skin, [[-406, 71, 79], [-216, 97, 113, 0, -17], [-109, 114, 121, 0, -35],
    [0, 94, 97], [58, 87, 89]], 18)
  knee.ball(kneeCap, [0, 0, 56], [117, 151, 84])
  knee.ball(skin, [0, -436, 56], [109, 76, 188], null, 16)
  for (let j = -2; j <= 2; j++)
    knee.ball(skin, [j * 38, -471, 195 + 7 * s * j], [22, 33, 60])
  if (large) for (let j = 0; j < 4; j++) {
    const color = j % 2 ? shell : tone(shell, 0.87)
    upper.ball(color, [s * 54, -41 * j, -6], [113, 37, 155 - 9 * j])
    lower.loft(color, [[-116 - 67 * j, 98 - 7 * j, 113 - 8 * j],
      [-91 - 67 * j, 118 - 7 * j, 137 - 8 * j], [-49 - 67 * j, 101 - 7 * j, 116 - 8 * j]], 10)
    thigh.ball(color, [s * 72, -148 - 75 * j, 55], [86, 77, 109])
    knee.ball(color, [s * 43, -95 - 70 * j, 36], [78, 59, 87])
  }
}

export const shift = (form) => () => {
  const armor = form === 'armored', giant = form === 'colossal'
  const palette = { armor, giant, skin: armor ? tendon : giant ? red : 0xc28366,
    shell: armor ? 0xd4b080 : giant ? 0xe7cbb6 : 0xad715c }
  const root = new T.Group(), bones = []
  const joint = (parent, x, y, z) => {
    const b = new T.Bone()
    b.position.set(x, y, z).multiplyScalar(0.001)
    parent.add(b)
    bones.push(b)
    return b
  }
  const hip = joint(root, 0, 990, 0)
  const ribs = joint(hip, 0, 107, 0)
  const head = joint(ribs, 0, 763, 19)
  const sidesOfBody = sides.map((s) => {
    const upper = joint(ribs, s * 342, 467, 0), lower = joint(upper, 0, -392, 0)
    const thigh = joint(hip, s * 143, -3, 0)
    return { s, upper, lower, fist: joint(lower, 0, -382, 0),
      thigh, knee: joint(thigh, 0, -474, 0) }
  })
  root.updateMatrixWorld(true)
  const { part, finish } = sculpt(bones, { [green]: 2.3, [gold]: 1.42 })
  face(part(head), palette)
  body(part(ribs), palette)
  for (const l of sidesOfBody) limbs({ s: l.s, upper: part(l.upper), lower: part(l.lower),
    thigh: part(l.thigh), knee: part(l.knee), fist: part(l.fist) }, palette)
  part(hip).loft(armor ? iron : deep, [[-111, 193, 162], [-9, 254, 193],
    [98, 223, 169], [159, 201, 157]], 20, { folds: 11, seam: 0.075 })
  const material = new T.MeshLambertNodeMaterial({ vertexColors: true })
  const geometry = finish()
  material.outputNode = N.Fn(() => {
    const base = N.diffuseColor.rgb
    const key = N.dot(N.normalView, N.normalize(N.vec3(-0.35, 0.63, 0.7)))
    const view = N.saturate(N.dot(N.normalView, N.positionViewDirection))
    const shade = N.smoothstep(-0.18, 0.09, key).mul(0.32).add(0.78)
    const rim = N.pow(view.oneMinus(), 3).mul(0.31)
    const ink = N.smoothstep(0.04, 0.19, view).mul(0.71).add(0.29)
    const lit = N.output.rgb.mul(shade).add(base.mul(rim)).mul(ink)
    const skin = geometry.userData.hair ? hairLight(lit, base, key) : lit
    return N.vec4(skin.add(base.mul(N.attribute('radiance', 'float'))), 1)
  })()
  const figure = new T.SkinnedMesh(geometry, material)
  root.add(figure)
  figure.bind(new T.Skeleton(bones))
  root.userData.pose = (t, k) => {
    const lean = giant ? 0.09 : armor ? 0.68 : 0.32
    ribs.rotation.set(lean * k - 0.17 * (1 - k), giant ? 0 : -0.59 + k * 1.16, -0.13 * k)
    head.rotation.set(0.11 - lean * 0.63 * k - (giant ? 0.28 * k : 0), -0.65 * ribs.rotation.y, 0.04)
    for (const { s, upper, lower, thigh, knee, fist } of sidesOfBody) {
      const swing = s < 0 ? k : 1 - k
      upper.rotation.set(giant ? -0.12 : armor ? -0.64 - swing * 0.22 : -0.3 - swing * 1.1,
        0.16 * s, s * (giant ? 0.33 + k * 0.61 : 0.38 - 0.17 * swing))
      lower.rotation.x = giant ? -0.33 : armor ? -0.78 : -1.76 + swing * 1.51
      fist.rotation.z = 0.1 * s
      thigh.rotation.set(-0.19 - s * k * 0.29, 0.05 * s, s * 0.17)
      knee.rotation.x = 0.36 + s * k * 0.17
    }
    hip.position.y = 0.94 - 0.046 * k + 0.011 * Math.sin(t * 9)
  }
  root.userData.pose(0, 0)
  return root
}
