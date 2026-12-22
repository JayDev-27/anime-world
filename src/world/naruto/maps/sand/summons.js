import * as T from 'three'
import { kit } from './kit.js'
const night = 0x1d2a44,
  gold = 0xf3ab47,
  ice = 0x6afaff,
  clay = 0xaf5331
function group(parent, build) {
  const node = new T.Group(),
    k = kit(node)
  build(k)
  k.finish()
  node.traverse((o) => (o.castShadow = false))
  parent.add(node)
  return node
}
export function summons(root, ceiling = () => Infinity) {
  const bounds = new T.Box3()
  const hawk = group(root, ({ ball, box }) => {
    ball(night, 0, 0, 0, 1.34, 1.18, 3.48)
    ball(0xffebbe, 0, 0.32, -1.5, 1.14, 1.03, 1.3)
    box(gold, 0, 0.24, -2.23, 0.53, 0.42, 0.65, 0, 0.38)
    for (const s of [-1, 1]) {
      ball(ice, 0.39 * s, 0.46, -1.9, 0.25, 0.21, 0.24)
      for (let i = 0; i < 4; i++)
        box(
          i % 2 ? ice : night,
          s * (0.12 + i * 0.21),
          0,
          1.91,
          0.28,
          0.12,
          2.9 - i * 0.33,
          s * i * 0.13,
        )
    }
  })
  const wings = [-1, 1].map((s) =>
    group(hawk, ({ box, ball }) => {
      ball(night, s * 1.54, 0, 0, 3.5, 0.58, 1.88)
      for (let i = 0; i < 13; i++) {
        const x = s * (0.57 + i * 0.38)
        box(
          i % 2 ? 0x266c94 : 0x27365c,
          x,
          0.14,
          i * 0.073,
          0.52,
          0.16,
          2.41 + i * 0.085,
          s * (-0.11 - i * 0.047),
        )
        box(
          i % 3 ? ice : gold,
          x,
          0.22,
          i * 0.073 - 0.73,
          0.51,
          0.061,
          0.23,
          s * (-0.11 - i * 0.047),
        )
        box(
          ice,
          x,
          0.216,
          i * 0.073 - 0.36,
          0.48,
          0.046,
          0.083,
          s * (-0.11 - i * 0.047),
        )
      }
    }),
  )
  const titan = group(root, ({ post, box, ball }) => {
    for (let i = 0; i < 7; i++) {
      const w = 3.32 + i * 0.33
      post(i % 2 ? clay : 0x70342a, 0, i * 0.82, 0, w, 0.98, w * 0.82)
      post(gold, 0, i * 0.82 + 0.38, 0, w + 0.11, 0.12, w * 0.82 + 0.1)
    }
    ball(0x683328, 0, 6, 0, 3.65, 3.56, 3.22)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        box(
          i === 1 ? gold : clay,
          s * (1.3 - i * 0.14),
          5.6 + i * 0.55,
          1,
          1.12,
          0.6,
          1,
          0,
          0,
          s * 0.27,
        )
      box(0xffef8f, s * 0.6, 6.44, 1.62, 0.98, 0.26, 0.3, 0, 0, s * 0.24)
      box(gold, s * 1.51, 7.83, 0, 0.55, 2.29, 0.69, 0, 0, -s * 0.4)
      for (let i = 0; i < 3; i++)
        box(
          0x663025,
          s * (0.63 + i * 0.57),
          4,
          0.84,
          0.48,
          2.32,
          2,
          0,
          0,
          -s * 0.44,
        )
    }
    box(gold, 0, 6.2, 1.73, 0.28, 1.84, 0.39)
  })
  const fists = [-1, 1].map((s) =>
    group(titan, ({ post, box, ball }) => {
      ball(clay, 0, 0, 0, 3, 3, 3)
      post(0x662c26, 0, -2.1, 0, 2.09, 4.32, 2.15)
      for (let j = 0; j < 4; j++)
        post(gold, 0, -1.2 - j * 0.81, 0, 2.45, 0.29, 2.51)
      box(clay, 0, -5, 0.52, 2.53, 2.51, 2.81)
      for (let i = 0; i < 4; i++)
        box(0xe38545, -0.93 + i * 0.62, -5.89, 1.24, 0.57, 1.02, 1.58)
      box(gold, s * -1.27, -5.2, 1.21, 0.71, 1.45, 1.4)
    }),
  )
  return (shot) => {
    hawk.visible = shot?.index === 2
    titan.visible = shot?.index === 3
    if (!hawk.visible && !titan.visible) return
    const { x, z, age, power, from, yaw } = shot
    const t = Math.min(1, age / power.delay),
      fade = T.MathUtils.clamp(1 - (age - power.delay) / 0.86, 0, 1)
    const size = Math.min(1, t * 4, fade * 2)
    if (hawk.visible) {
      hawk.position.lerpVectors(from, shot.end, t)
      const arc = 1.55 * Math.sin(t * Math.PI)
      hawk.position.x += arc * Math.cos(yaw)
      hawk.position.z -= arc * Math.sin(yaw)
      const floor = shot.end.y - 1.15
      const cover = ceiling(hawk.position.x, hawk.position.z, 4)
      const goal = T.MathUtils.smoothstep(cover - floor, 3.4, 8)
      const elapsed = age - (shot.lastPose ?? 0)
      shot.lastPose = age
      const glide = (shot.glide = T.MathUtils.lerp(
        shot.glide ?? goal,
        goal,
        1 - Math.exp(-6 * elapsed),
      ))
      hawk.position.y =
        floor +
        2.13 +
        Math.sin(t * Math.PI) * (0.61 + 2.45 * glide) +
        (1 - fade) * 5
      hawk.rotation.set(
        (0.14 + 0.49 * glide) * Math.cos(Math.PI * t),
        yaw - 0.32 * Math.cos(t * Math.PI),
        (0.05 + 0.31 * glide) * Math.sin(age * 6),
        'YXZ',
      )
      const close = 1 - T.MathUtils.smoothstep(shot.d, 2.6, 6)
      hawk.scale.setScalar(size * (0.8 - 0.29 * close))
      hawk.position.y += 0.36 * close
      wings.forEach((w, i) => {
        w.rotation.z =
          (i ? 1 : -1) *
          (0.09 + 0.16 * glide + (0.12 + 0.46 * glide) * Math.sin(age * 12))
        w.rotation.y = (i ? 1 : -1) * (-0.26 * (1 - glide))
      })
      // Measure the posed wing assembly including all rotated primaries.
      // Fit the vertical span before clamping the pivot into the free interval.
      hawk.updateMatrixWorld(true)
      bounds.setFromObject(hawk)
      const above = bounds.max.y - hawk.position.y,
        below = hawk.position.y - bounds.min.y
      const radius = Math.max(
        bounds.max.x - hawk.position.x,
        hawk.position.x - bounds.min.x,
        bounds.max.z - hawk.position.z,
        hawk.position.z - bounds.min.z,
      )
      // Find the widest pose that fits. A nearby shop sign can occupy
      // the outer edge of the full span without blocking the center lane.
      let fit = 1,
        low = 0,
        high = 1,
        roof = Infinity
      for (let i = 0; i < 8; i++) {
        const limit =
          ceiling(hawk.position.x, hawk.position.z, radius * fit) - 0.14
        if (limit - floor >= 1.97 + (above + below) * fit) {
          roof = limit
          low = fit
          if (fit === 1) break
        } else high = fit
        fit = (low + high) * 0.5
      }
      hawk.scale.multiplyScalar(low)
      hawk.position.y = T.MathUtils.clamp(
        hawk.position.y,
        floor + 1.97 + below * low,
        roof - above * low,
      )
      hawk.visible = low > 0
    } else {
      // Keep the construct on the near side of a struck wall. At close
      // range, offset its stance so the traveler can see the impact.
      const step = shot.building
        ? Math.max(1.65, Math.min(2.85, shot.d - 5))
        : -3
      const flank = shot.building ? Math.max(2.55, 4 - shot.d * 0.25) : 0
      titan.position.set(
        x + Math.sin(yaw) * step - Math.cos(yaw) * flank,
        shot.end.y - 1 - 9 * (1 - size),
        z + Math.cos(yaw) * step + Math.sin(yaw) * flank,
      )
      titan.rotation.y = yaw + 0.4
      titan.scale.setScalar(Math.min(1, Math.max(0.66, shot.d / 14)))
      fists.forEach((f, i) => {
        f.position.set(i ? 2.86 : -2.86, 5.13, 0)
        f.rotation.x = -2.72 + T.MathUtils.smoothstep(t, 0.62, 1) * 2.42
        f.rotation.z = i ? 0.17 : -0.17
      })
    }
  }
}
