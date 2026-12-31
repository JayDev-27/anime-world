import { CatmullRomCurve3, Vector3 } from 'three'
import { mix, tau, tone } from '../../../shared/cast/sculpt.js'

const roots = [[-42, 1117, -84], [42, 1117, -84], [-42, 1040, -84], [42, 1040, -84]]
const ember = 0xff3449
const claw = [
  [[0, 0, 0, 43], [268, 58, -267, 82], [516, 317, -329, 71], [580, 591, -243, 56],
    [504, 820, -102, 34], [378, 895, 103, 1]],
  [[0, 0, 0, 41], [186, -141, -322, 78], [464, -316, -382, 64], [665, -321, -244, 43],
    [718, -209, 11, 24], [676, 28, 148, 1]],
]
const coil = [
  [[0, 0, 0, 34], [196, 106, -217, 48], [450, 400, -269, 38], [663, 457, -108, 32],
    [717, 317, 85, 19], [592, 213, 218, 1]],
  [[0, 0, 0, 32], [233, -85, -295, 46], [472, -322, -257, 37], [641, -382, -36, 30],
    [718, -299, 169, 17], [685, -152, 316, 1]],
]

function rig(paths) {
  const tipsOfArms = roots.map((_, i) => {
    const [x, y, z] = paths[i >> 1].at(-1)
    return [i % 2 ? x / 1000 : -x / 1000, y / 1000, z / 1000]
  })
  return { anchors: roots, tipsOfArms, emissive: { [ember]: 0.43 } }
}
export const kanekiRig = rig(claw)
export const rizeRig = rig(coil)

// Carry the same cross section around each bend. Ridges turn with the
// muscle, so the dark grooves and fine red fissures also read from behind.
export function rinkaku(extensions, slender = false) {
  for (const [i, p] of extensions.entries()) {
    const side = i % 2 ? 1 : -1
    const points = (slender ? coil : claw)[i >> 1]
    const path = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(side * x, y, z)))
    const segments = 60, sides = 24
    const { normals, binormals } = path.computeFrenetFrames(segments, false)
    const first = p.start()
    for (let j = 0; j <= segments; j++) {
      const t = j / segments
      const u = path.getUtoTmapping(t) * (points.length - 1)
      const k = Math.min(Math.floor(u), points.length - 2)
      const radius = points[k][3] + (points[k + 1][3] - points[k][3]) * (u - k)
      const center = path.getPointAt(t)
      const base = mix(slender ? 0x560f32 : 0x340e24, slender ? 0xd02051 : 0xa61033, t)
      for (let b = 0; b < sides; b++) {
        const a = tau * b / sides
        const angle = a + side * (t * 1.87 + 0.18 * Math.sin(12 * t))
        const ridge = Math.cos(a * 6)
        const rib = Math.sin(89 * t + 2.7 * Math.cos(a * 2))
        const r = radius * (1 + ridge * 0.066 + rib * (slender ? 0.027 : 0.068))
        const v = center.clone().addScaledVector(normals[j], Math.cos(angle) * r)
          .addScaledVector(binormals[j], Math.sin(angle) * r * 0.79)
        const vein = b % 12 === 2 || (b % 12 === 10 && rib > 0.12)
        const shade = vein ? ember : tone(base, 0.88 + ridge * 0.33 + rib * 0.22)
        p.vertex(v.x, v.y, v.z, shade, 0.65)
      }
    }
    p.link(first, sides, segments + 1)
  }
}

export function ripple({ attachments }, { time, stride, phase, air, impact }) {
  for (const [i, b] of attachments.entries()) {
    const side = i % 2 ? 1 : -1
    const wave = 2.05 * time + i * 0.91
    b.rotation.set(Math.sin(wave) * 0.074 - stride * 0.34 - air * 0.18,
      side * (0.085 * Math.cos(wave) + stride * 0.21 - impact * 0.14),
      side * (0.066 * Math.sin(wave - 1) + 0.068 * stride * Math.sin(tau * phase) + air * 0.08))
  }
}
