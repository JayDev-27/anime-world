import { cream, gold, iron, pi } from './kit.js'
import { keelhouse } from './keelhouse-plot.js'

// Keelhouse: an original shipbreaker's home on the west quay. A salvaged hull
// is turned over for the roof, and the yard crane still lifts recovered timber.
export function buildKeelhouse(k, directory) {
  const { origin, box, post, ball, beam, part, sign, frame } = k
  const plum = 0x5b3a57,
    teal = 0x2c7a7b,
    timber = 0x8a5a3a,
    pale = 0xc79a68
  // Local +z looks east along the quay.
  origin(keelhouse.x, 2.54, keelhouse.z, pi / 2)
  box(0xa89a88, 0, 0.3, 0, 10.8, 0.7, 12.2)
  for (let i = 0; i < 12; i++) {
    const y = 0.82 + i * 0.35
    for (const s of [-1, 1]) box(i % 3 ? timber : pale, s * 5.1, y, 0, 0.24, 0.33, 11.4)
    for (const s of [-1, 1]) box(i % 3 ? pale : timber, 0, y, s * 5.72, 10.3, 0.33, 0.24)
  }
  for (const x of [-5.1, 5.1])
    for (const z of [-5.7, 0, 5.7]) post(plum, x, 2.7, z, 0.46, 4.8, 0.46)

  // A closed deck under the hull keeps daylight out of the seams.
  box(plum, 0, 5.03, 0, 10.9, 0.22, 12.4)
  // Upturned hull: narrowing clinker courses, raised ribs and a proud keel.
  const step = 0.5,
    da = pi / 14
  for (let j = -14; j <= 14; j++) {
    const v = j / 14,
      z = j * step
    const span = 6.3 * (1 - 0.72 * Math.abs(v) ** 2.6)
    const rise = 3.5 * (1 - 0.3 * v * v)
    for (let i = 0; i < 7; i++) {
      const a = (i + 0.5) * da
      const segLen = Math.hypot(span * Math.sin(a), rise * Math.cos(a)) * da
      const course = (i + j) % 5 === 0 ? pale : i % 2 ? plum : 0x6c4865
      const lap = (i % 2) * 0.048
      for (const s of [-1, 1]) {
        const nx = s * rise * Math.cos(a),
          ny = span * Math.sin(a)
        const nLen = Math.hypot(nx, ny) || 1
        const rz = Math.atan2(s * span * Math.sin(a), rise * Math.cos(a))
        box(
          course,
          s * span * Math.cos(a) + (nx / nLen) * lap,
          5.05 + rise * Math.sin(a) + (ny / nLen) * lap,
          z,
          0.18,
          segLen * 1.12,
          step - 0.012,
          0,
          0,
          rz,
        )
      }
    }
    box(timber, 0, 5.24 + rise, z, 0.36, 0.5, step - 0.012)
    if (j < 14) {
      // Raised ribs between slices seal seams without coplanar overlap.
      const vm = (j + 0.5) / 14,
        zm = (j + 0.5) * step
      const spanM = 6.3 * (1 - 0.72 * Math.abs(vm) ** 2.6)
      const riseM = 3.5 * (1 - 0.3 * vm * vm)
      const rib = (j + 14) % 4 === 0 ? gold : 0x3b2740
      for (let i = 0; i < 7; i++) {
        const a = (i + 0.5) * da
        const segLen = Math.hypot(spanM * Math.sin(a), riseM * Math.cos(a)) * da
        for (const s of [-1, 1]) {
          const rz = Math.atan2(s * spanM * Math.sin(a), riseM * Math.cos(a))
          box(
            rib,
            s * spanM * Math.cos(a),
            5.05 + riseM * Math.sin(a),
            zm,
            0.32,
            segLen,
            0.075,
            0,
            0,
            rz,
          )
        }
      }
    }
    if (j % 7 === 0)
      for (const s of [-1, 1]) ball(gold, s * span * 0.99, 5.12, z, 0.3, 0.3, 0.3)
  }
  beam(timber, [0, 8, 6.9], [0, 9.6, 8.5], 0.36)
  ball(gold, 0, 9.7, 8.6, 0.5, 0.5, 0.5)

  // Front: double doors, portholes, a porch and mismatched ship lanterns.
  for (const s of [-1, 1]) {
    box(teal, s * 0.72, 1.98, 5.94, 1.36, 2.72, 0.16)
    box(gold, s * 0.72, 2.5, 6.04, 0.96, 0.09, 0.06)
    ball(gold, s * 0.2, 1.86, 6.06, 0.11, 0.11, 0.11)
    post(gold, s * 3.2, 2.7, 5.92, 1.52, 0.2, 1.52, 0, pi / 2)
    post(0x274b5c, s * 3.2, 2.7, 6.0, 1.2, 0.2, 1.2, 0, pi / 2)
    box(gold, s * 3.2, 2.7, 6.13, 1.16, 0.06, 0.05)
    post(plum, s * 2.05, 1.95, 7.1, 0.2, 3, 0.2)
    part('glass', 0xffd27d, s * 2.05, 3.05, 7.42, 0.36, 0.48, 0.36)
    part('cone', iron, s * 2.05, 3.42, 7.42, 0.5, 0.26, 0.5)
  }
  for (let i = -5; i <= 5; i++)
    box(i % 2 ? teal : cream, i * 0.42, 3.52, 6.86, 0.42, 0.1, 1.72, 0, 0.2)
  for (let i = 0; i < 3; i++) box(0xb8a892, 0, 0.12 + i * 0.16, 7.5 - i * 0.32, 3.3, 0.18, 0.5)
  sign('KEELHOUSE', 0, 4.3, 5.98, 4.4, 0.78, 0, '#3b2740', '#ffd999')
  directory.register(frame(), 1, 1, undefined, 7.7)
  directory.doors.at(-1).face = {
    out: -1.56,
    rise: 0.62,
    size: { w: 2.72, h: 2.66, paint: teal, trim: 0x3b2740 },
  }

  // Yard crane over the seaward side, with a slung timber load.
  post(iron, -4.2, 7.2, -4.4, 0.52, 9.4, 0.52)
  beam(gold, [-4.2, 11.6, -4.4], [-8.9, 13.1, -4.4], 0.32)
  beam(iron, [-4.2, 8.6, -4.4], [-7.6, 12.6, -4.4], 0.2)
  post(iron, -8.7, 10.9, -4.4, 0.06, 4.2, 0.06)
  for (let i = 0; i < 4; i++) box(i % 2 ? pale : timber, -8.7, 8.4 + i * 0.24, -4.4, 0.5, 0.22, 3.1)
  // Salvage stacked against the wall, clear of the doors and porthole.
  for (let i = 0; i < 5; i++)
    post(i % 2 ? pale : timber, 4.65, 0.78 + i * 0.27, 6.15, 0.26, 1.1, 0.26, 0, 0, pi / 2)
  origin()
}
