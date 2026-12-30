import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { familiar } from '../../../shared/combat/familiar.js'
import { doctorHead } from './doctor.js'

const tan = 0xd38a4c, hair = 0x99522c, hoof = 0x41242a, bone = 0x96552d
const fabric = 0xa42824, yellow = 0xf8bb31, cream = 0xfdecc7

// Follow the silhouette of the supplied horn study. The whole fan is a
// single antler with continuous branches, a rounded crown and a brass brace.
function crown(p, s, h) {
  const curve = (points) => points.map(([x, y, z, r]) => [s * x, h + y, z, r])
  p.tube(bone, curve([[282, 142, -21, 63], [614, 225, 0, 92], [867, 252, 35, 115],
    [1221, 319, 189, 111], [1583, 461, 354, 82], [1691, 611, 436, 18]]), 1, 16)
  for (let i = 0; i < 4; i++) {
    const x = 642 + i * 264, z = 32 + i * i * 33, y = 228 + i * i * 19
    const peak = y + 291 + 90 * Math.sin(i * 2.7)
    p.tube(bone, curve([[x, y, z, 69], [x - 43, y + 137, z - 54, 62],
      [x - 94, peak, z - 56, 37], [x + 12, peak + 84, z + 9, 11]]), 1, 13)
  }
  if (s > 0) for (const dx of [-24, 22])
    p.tube(0xc69756, curve([[471 + dx, 189, -11, 91], [496 + dx, 195, -9, 93]]), 1, 14)
}

export const horns = familiar((joint, part) => {
  const plate = joint()
  for (const s of sides) crown(part(plate), s, 0)
  return (wind, hit) => plate.rotation.set(0.23 + hit * 0.56 - wind * 0.36, 0, 0)
}, 0x201108)

export const fluff = familiar((joint, part) => {
  const root = joint(), p = part(root)
  p.ball(tan, [0, 0, 0], [1037, 937, 1017], null, 28)
  for (let j = 0; j < 12; j++) {
    const lat = (j / 11 - 0.5) * 2.71
    const r = Math.cos(lat), y = Math.sin(lat), n = Math.round(31 * r)
    for (let k = 0; k < n; k++) {
      const a = tau * (k + j * 0.51) / n, x = Math.sin(a) * r, z = Math.cos(a) * r
      const lean = r * 64 * Math.cos(k * 1.7 + j * 3.4)
      const length = 1215 + 63 * Math.cos(4.87 * k + j * 0.86)
      p.tress(tone(j > 7 ? tan : 0xe4a562, 0.96 + 0.11 * Math.cos(j * 3.91 + k * 0.87)),
        [[x * 878, y * 871, z * 878, 193, 151],
          [x * 1063, y * 1009, z * 1063, 181, 154],
          [x * length + lean * z, y * length - 123, z * length - lean * x, 0.51, 0.52]],
      [Math.cos(a), 0, -Math.sin(a)], 6)
    }
  }
  const head = joint(root, 0, 423, 1057)
  doctorHead(part(head), false)
  return (age, brace) => {
    head.rotation.x = 0.24 * brace + 0.07 * Math.cos(age * 9)
    head.position.z = 1.057 - brace * 0.081
    head.scale.setScalar(0.94)
    root.rotation.z = Math.sin(age * 7) * 0.06
  }
}, 0x22160e)

// A temporary, fully dressed growth form. Both front hooves and the head
// have their own pivots. The legs stay planted during the smash.
export const heavy = familiar((joint, part) => {
  const base = joint(), torso = joint(base, 0, 1840, 0), arms = []
  const t = part(torso), lower = part(base)
  lower.loft(fabric, [[1487, 473, 359], [1778, 602, 471], [2034, 573, 451]], 26)
  lower.loop(0x674833, [0, 1987, 0], 578, 453, 51, 'xz')
  lower.box(yellow, [0, 1974, 467], [264, 203, 51], 23)
  const shape = [[-74, 549, 418], [468, 598, 513], [1064, 866, 552],
    [1641, 1187, 707], [1873, 1217, 661], [2156, 562, 447], [2262, 423, 377]]
  for (let i = 0; i < 24; i++) {
    const start = t.start()
    for (const [h, rx, rz] of shape) for (let j = 0; j <= 3; j++) {
      const a = tau * (i + j / 3) / 24
      t.vertex(rx * Math.sin(a), h, rz * Math.cos(a), i % 2 ? yellow : cream)
    }
    t.link(start, 4, shape.length, false, false)
  }
  t.box(0x2b4884, [0, 1141, -587], [1231, 1200, 382], 107)
  for (const s of sides) {
    lower.loft(fabric, [[918, 327, 349, 467 * s], [1078, 386, 386, 441 * s],
      [1566, 334, 354, s * 332], [1741, 277, 328, 286 * s]], 16)
    lower.tube(hair, [[457 * s, 1124, 0, 257], [541 * s, 678, -132, 174], [563 * s, 177, 9, 138]])
    for (const j of sides) lower.loft(hoof, [[0, 124, 346, 574 * s + j * 113, 88],
      [86, 128, 335, 574 * s + j * 113, 101], [227, 89, 181, 563 * s + j * 82, 41]], 13)
    const shoulder = joint(torso, s * 1142, 1748, 0), elbow = joint(shoulder, s * 149, -1163, 0)
    const arm = part(shoulder), fore = part(elbow)
    arm.ball(hair, [0, 0, 0], [539, 563, 553], null, 20)
    arm.tube(tan, [[0, 0, 0, 456], [79 * s, -571, 0, 442], [s * 149, -1163, 0, 313]], 1, 18)
    fore.loft(hair, [[-1758, 411, 411], [-1237, 524, 524], [-751, 544, 528], [-142, 414, 421], [161, 263, 261]], 21)
    for (let i = 0; i < 15; i++) {
      const a = tau * i / 15, x = Math.sin(a), z = Math.cos(a)
      fore.tress(tone(hair, 1.17 + 0.17 * Math.cos(a * 6)),
        [[327 * x, -201, 327 * z, 151, 151], [509 * x, -792, 509 * z, 183, 139],
          [477 * x, -1342 - 126 * Math.cos(5 * a), 477 * z, 27, 21]],
      [z, 0, -x], 8)
    }
    for (const j of sides)
      fore.loft(hoof, [[-2229, 182, 437, j * 198, 99], [-1985, 221, 489, j * 213, 24],
        [-1631, 191, 421, j * 173]], 16)
    arms.push({ shoulder, elbow, s })
  }
  const neck = joint(torso, 0, 2156, 277)
  doctorHead(part(neck), false)
  for (const s of sides) crown(part(neck), s, 0)
  return (age, lift, slam, size) => {
    torso.rotation.x = 0.067 - 0.22 * lift + 0.95 * slam
    neck.rotation.x = -0.78 * torso.rotation.x
    neck.scale.setScalar(1.19)
    for (const { s, shoulder, elbow } of arms) {
      shoulder.rotation.set(-0.27 - 2.27 * lift - 1.4 * slam, -s * 0.14,
        s * (0.37 + 0.08 * (1 - slam) * Math.cos(age * 5.83) - 0.21 * slam))
      elbow.rotation.x = -0.23 - 0.76 * lift + 0.17 * slam
    }
    base.scale.setScalar(size)
  }
}, 0x1a0d07)
