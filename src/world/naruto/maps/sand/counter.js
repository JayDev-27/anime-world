import * as T from 'three'
import { techniques } from './raid.js'

// Each caster uses one shared pool. All poses below are local to the line
// from the caster to the locked target, with +Z facing the target.
export function counter(root, limit) {
  const body = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 1),
    new T.MeshLambertMaterial({ flatShading: true }),
    limit * 96,
  )
  const fire = new T.InstancedMesh(
    new T.OctahedronGeometry(0.5),
    new T.MeshBasicMaterial(),
    limit * 48,
  )
  const contact = new T.InstancedMesh(
    new T.CircleGeometry(0.5, 24),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.33,
      color: 0x421c17,
      depthWrite: false,
    }),
    limit,
  )
  contact.frustumCulled = false
  root.add(body, fire, contact)
  const frame = new T.Object3D(),
    pose = new T.Object3D(),
    color = new T.Color()
  const gold = 0xffad3b,
    ember = 0xff5426,
    ink = 0x271b32,
    red = 0x9d3124,
    jade = 0x16828b,
    ice = 0x80ffff
  for (const m of [body, fire]) m.frustumCulled = false
  function part(m, c, x, y, z, w, h, d, rx = 0, rz = 0, ry = 0) {
    pose.position.set(x, y, z)
    pose.scale.set(w, h, d)
    pose.rotation.set(rx, ry, rz, 'YXZ')
    pose.updateMatrix()
    m.setMatrixAt(m.count, pose.matrix.premultiply(frame.matrix))
    m.setColorAt(m.count++, color.setHex(c))
  }
  function draw(e) {
    const kind = techniques.indexOf(e.cast)
    if (kind < 0 || (!e.wind && !e.burst)) return
    const t = 1 - e.wind / e.cast.duration
    const fade = e.wind ? 1 : e.burst / 0.46
    const power = T.MathUtils.smoothstep(t, 0, 0.24) * fade
    const distance = Math.hypot(e.tx - e.x, e.tz - e.z)
    const rush = T.MathUtils.smoothstep(t, 0.56, 1)
    const run = Math.max(0, distance - 4.7) + Math.min(distance, 3.45) * rush
    const f = kind ? run / Math.max(0.01, distance) : 0
    const size = Math.min(1, 0.52 + distance * 0.085) * power
    frame.position.set(
      e.x + (e.tx - e.x) * f,
      e.y + (e.ty - e.y) * f,
      e.z + (e.tz - e.z) * f,
    )
    frame.rotation.y = e.yaw
    frame.scale.setScalar(kind ? size : 1)
    frame.updateMatrix()
    if (kind) {
      pose.position.set(0, 0.056, 0)
      pose.scale.set(kind === 1 ? 4.2 : 2.3, kind === 1 ? 3.2 : 1.8, 1)
      pose.rotation.set(-Math.PI / 2, 0, 0)
      pose.updateMatrix()
      contact.setMatrixAt(
        contact.count++,
        pose.matrix.premultiply(frame.matrix),
      )
    }
    if (kind === 0) {
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4 + 6 * t
        const u = T.MathUtils.smoothstep(t, 0.24 + i * 0.019, 0.96)
        const r = (1 - u) * 1.3
        const x = Math.sin(a) * r,
          y = 1.48 + Math.cos(a) * r + 0.69 * Math.sin(u * Math.PI) - u * 0.54
        const z = 0.45 + (distance - 0.45) * u
        part(
          body,
          i % 2 ? 0xa64823 : 0xe48334,
          x,
          y,
          z,
          0.32 * power,
          0.32 * power,
          0.79 * power,
        )
        part(
          fire,
          gold,
          x,
          y,
          z - 0.47,
          0.19 * power,
          0.19 * power,
          1.13 * power,
        )
      }
    } else if (kind === 1) {
      part(body, ink, 0, 0.89, 0, 2.43, 1.35, 2.91)
      for (let i = 0; i < 5; i++) {
        const w = 2.33 - 0.22 * i
        part(
          body,
          i % 2 ? 0x762338 : red,
          0,
          1.18 - i * 0.06,
          0.42 - i * 0.41,
          w,
          0.97,
          0.98,
        )
        part(
          body,
          gold,
          0,
          1.45 - i * 0.06,
          0.57 - i * 0.41,
          w * 0.81,
          0.37,
          0.17,
        )
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const z = 0.71 - i * 0.59,
            step = 0.14 * Math.sin(i * 3 + t * 25) * s
          part(
            body,
            red,
            s * 1.38,
            0.91 + step,
            z,
            1.66,
            0.27,
            0.4,
            0,
            s * 0.35,
          )
          part(
            body,
            ink,
            s * 2.19,
            0.59 + step,
            z,
            0.29,
            1.54,
            0.36,
            0,
            -s * 0.52,
          )
          part(body, gold, s * 1.91, 1.09 + step, z, 0.35, 0.35, 0.35)
        }
        part(body, red, s * 1.36, 1.04, 1.31, 0.96, 1.05, 1.62, 0, 0, s * 0.33)
        for (const q of [-1, 1])
          part(
            body,
            q === 1 ? red : ink,
            s * (1.35 + q * 0.36),
            1.16,
            2.16,
            0.53,
            0.76,
            1.61,
            0,
            0,
            s * q * (0.5 - rush * 0.8),
          )
        for (let i = 0; i < 3; i++)
          part(
            fire,
            0xffdd71,
            s * (0.27 + i * 0.19),
            1.17 - i * 0.079,
            1.23 - i * 0.09,
            0.24,
            0.21,
            0.21,
          )
      }
      let y = 0.98,
        z = -1.38
      for (let i = 0; i < 11; i++) {
        const a = -0.53 + i * 0.28 + rush * 1.01
        y += Math.cos(a) * 0.46
        z += Math.sin(a) * 0.46
        const w = 0.86 - 0.037 * i
        part(body, i % 2 ? ink : red, 0, y, z, w, 0.76, w, a)
        part(body, gold, 0, y, z, w + 0.05, 0.18, w + 0.05, a)
      }
      part(fire, ember, 0, y - 0.45, z + 0.24, 0.51, 1.64, 0.54, -0.52)
    } else {
      for (let i = 0; i < 21; i++) {
        const a = i / 20
        const w = 1.06 - 0.45 * a
        part(
          body,
          i % 2 ? jade : ink,
          Math.sin(a * 6.28) * (0.89 - 0.57 * a),
          0.21 + a * (3.38 - rush * 2),
          -Math.sin(a * 3) * 0.84,
          w,
          0.61,
          w,
        )
      }
      const y = 3.55 - rush * 2
      for (const s of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const w = 1.38 - i * 0.11
          part(
            body,
            i % 3 ? jade : gold,
            s * w * 0.54,
            y - 0.17 * i,
            -0.34,
            w,
            0.39,
            0.39,
            0,
            0.22 * s,
          )
        }
        part(body, ink, s * 0.7, y - 0.41, -0.12, 0.63, 0.79, 0.14)
        part(fire, ice, s * 0.7, y - 0.41, 0, 0.32, 0.51, 0.09)
      }
      part(body, ink, 0, y, 0.43, 1.49, 0.92, 1.82)
      part(body, jade, 0, y - 0.48, 0.48, 1.17, 0.32, 1.41, rush * 0.43)
      for (const s of [-1, 1]) {
        part(fire, ice, s * 0.4, y + 0.11, 1.17, 0.39, 0.18, 0.21, 0, s * 0.28)
        part(fire, 0xfff0cf, s * 0.37, y - 0.4, 1.11, 0.14, 0.69, 0.14, -0.15)
      }
    }
    frame.position.set(e.tx, e.ty + 0.06, e.tz)
    frame.scale.setScalar(1)
    frame.updateMatrix()
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12 + t * 3
      const r = e.cast.radius * (e.wind ? 1 - t * 0.94 : 1 - fade)
      part(
        fire,
        kind === 2 ? ice : gold,
        r * Math.sin(a),
        e.wind ? 0.09 : (1 - fade) * ((i % 4) + 1),
        r * Math.cos(a),
        0.095 * fade,
        e.wind ? 0.15 : 1.5 * fade,
        0.34 * fade,
        0,
        0,
        a + Math.PI / 2,
      )
    }
  }
  return {
    begin() {
      body.count = fire.count = contact.count = 0
    },
    draw,
    finish() {
      // Most encounters have a single caster. Upload just the live prefix.
      for (const m of [body, fire, contact]) {
        if (!m.count) continue
        for (const attr of [m.instanceMatrix, m.instanceColor]) {
          if (!attr) continue
          attr.clearUpdateRanges()
          attr.addUpdateRange(0, m.count * attr.itemSize)
          attr.needsUpdate = true
        }
      }
    },
  }
}
