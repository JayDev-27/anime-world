import * as T from 'three/webgpu'
import { doorOf, roomOf } from './crown.js'
import { banner, fountain, gold, lancet, pale, portal, shell } from './parts.js'
import * as plan from './plan.js'

// The cathedral of Nean and the palace of the Golden Dawn.
const { PI, sin, cos } = Math
const both = [-1, 1]
export function nean(k) {
  k.at(270, 24, -330, 0, () => fountain(k, 4))
  const r = roomOf('cathedral')
  k.at(270, 24, -372, 0, () => {
    const wall = 0xefe8d8,
      red = 0xb8452f
    const door = doorOf(r, 11.3)
    shell(k, 'ashlar', wall, 14.8, 27, -3, 16, door, { z: -1.3, trim: pale })
    k.gable('tile', red, 0, 16, -1.3, 27, 14.8, 8, {
      yaw: PI / 2,
      wall,
      wallSkin: 'ashlar',
      eave: 0.6,
    })
    for (const s of both) {
      k.box('ashlar', wall, s * 9.4, -3, -1.3, 4, 12, 27)
      k.gable('tile', red, s * 9.4, 9, -1.3, 27, 4.2, 1.8, {
        yaw: PI / 2,
        wall,
        wallSkin: 'ashlar',
      })
      for (let i = 0; i < 6; i++)
        k.at(s * 11.4, 0, -12 + i * 4.2, (s * PI) / 2, () => lancet(k, 0, 1.8, 0, 1.3, 5))
      for (let i = 0; i < 6; i++)
        k.at(s * 7.4, 0, -12 + i * 4.2, (s * PI) / 2, () => lancet(k, 0, 11.2, 0, 1.2, 3.4))
      // Twin towers under red spires.
      k.at(s * 7.4, 0, 15.4, 0, () => {
        k.box('ashlar', wall, 0, -3, 0, 6.4, 26, 6.4)
        for (const h of [8, 15, 22.4]) k.box('ashlar', pale, 0, h, 0, 7, 0.6, 7)
        for (const a of [0, 1, 2, 3])
          k.at(0, 0, 0, (a * PI) / 2, () => {
            lancet(k, 0, 1.6, 3.2, 1.4, 5)
            lancet(k, 0, 9.4, 3.2, 1.6, 4.8)
            for (const e of both) lancet(k, e * 1.4, 16.2, 3.2, 1.3, 5.2)
            k.lathe(
              'ashlar',
              pale,
              2.9,
              23,
              2.9,
              [
                [0.5, 0],
                [0.4, 1],
                [0, 3.6],
              ],
              6,
            )
          })
        k.lathe(
          'tile',
          red,
          0,
          23,
          0,
          [
            [4.4, 0],
            [3.2, 2.4],
            [1.6, 11],
            [0, 21],
          ],
          8,
        )
        k.lathe(
          'metal',
          gold,
          0,
          43.6,
          0,
          [
            [0.1, 0],
            [0.1, 2],
          ],
          6,
        )
        k.box('metal', gold, 0, 44.7, 0, 1.1, 0.14, 0.14)
      })
    }
    // The front between them.
    shell(k, 'ashlar', wall, 9, 1.8, -3, 14, doorOf(r, 12.2), { porch: true, z: 13.1, trim: pale })
    k.gable('tile', red, 0, 14, 13, 2.4, 9, 6, { yaw: PI / 2, wall, wallSkin: 'ashlar' })
    portal(k, 14, door[0], door[1])
    k.at(0, 10, 14.05, 0, () => {
      k.shape('glass', 0x4a6d92, new T.CylinderGeometry(1.9, 1.9, 0.1, 32).rotateX(PI / 2), 0, 0, 0)
      k.shape('ashlar', pale, new T.TorusGeometry(1.95, 0.17, 7, 34), 0, 0, 0.06)
      for (let i = 0; i < 8; i++)
        k.at(0, 0, 0.1, 0, () => k.box('ashlar', pale, 0, 0, 0, 0.1, 1.9, 0.1), 0, (i * PI) / 4)
    })
  })
}
/** Pale steps rising behind a domed forecourt. */
export function dawn(k) {
  const { x, y, z } = plan.palace
  const r = roomOf('dawn')
  const cream = 0xf6ecdd,
    rose = 0xe3c4b0
  const dome = (q, tone = gold, skin = 'metal') => {
    const p = []
    for (let i = 0; i <= 10; i++)
      p.push([
        q * cos((i / 10) * PI * 0.5) * (1 + 0.13 * sin((i / 10) * PI)),
        q * 1.12 * sin((i / 10) * PI * 0.5),
      ])
    return (u, h, w) => {
      k.lathe(skin, tone, u, h, w, p, 24)
      k.lathe(
        'metal',
        gold,
        u,
        h + q * 1.1,
        w,
        [
          [0.12, 0],
          [0.06, q * 0.5],
          [0.2, q * 0.56],
          [0, q * 0.8],
        ],
        8,
      )
    }
  }
  // The frame faces east, where the forecourt opens.
  k.at(x, y, z, plan.palace.yaw, () => {
    let h = -4
    for (let f = 0; f < 6; f++) {
      const w = 34 - f * 5,
        tall = f ? 8 : 16
      const foot = f ? h : 0
      if (f) k.box('ashlar', f % 2 ? rose : cream, 0, h, 0, w, tall, w)
      else shell(k, 'ashlar', cream, w, w, h, h + tall, doorOf(r, 13.5), { trim: rose })
      k.box('ashlar', cream, 0, h + tall - 0.9, 0, w + 1.2, 0.9, w + 1.2)
      k.box('metal', gold, 0, h + tall - 1.1, 0, w + 0.7, 0.22, w + 0.7)
      for (const a of [0, 1, 2, 3])
        k.at(0, 0, 0, (a * PI) / 2, () => {
          const n = Math.round(w / 4.2)
          for (let i = 0; i < n; i++) {
            const u = ((i + 0.5) / n - 0.5) * (w - 1.4)
            if (!f && !a && Math.abs(u) < 3.4) continue
            lancet(k, u, foot + 1.5, w / 2, 1.6, f ? tall - 3 : 8.6, cream)
          }
          for (let i = 0; i <= n; i++) {
            const u = (i / n - 0.5) * (w - 1)
            if (!f && !a && Math.abs(u) < 2.4) continue
            const high = h + tall - foot
            k.lathe(
              'ashlar',
              cream,
              u,
              foot,
              w / 2 + 0.3,
              [
                [0.46, -1],
                [0.42, 0.1],
                [0.32, 0.4],
                [0.28, high - 1.6],
                [0.44, high - 1],
              ],
              10,
            )
          }
        })
      h += tall
      if (f < 5)
        for (const a of both)
          for (const b of both) dome(1.25)(a * (w / 2 - 1.2), h, b * (w / 2 - 1.2))
    }
    k.lathe(
      'ashlar',
      cream,
      0,
      h,
      0,
      [
        [3.6, 0],
        [3.6, 3.4],
        [4.1, 3.6],
        [4.1, 4],
      ],
      28,
    )
    dome(4)(0, h + 4, 0)
    const door = doorOf(r, 0)
    portal(k, 17, door[0], door[1])
    k.shape('metal', gold, new T.CylinderGeometry(1, 1, 0.14, 26).rotateX(PI / 2), 0, 8.4, 17.12)
    for (let i = 0; i < 16; i++)
      k.shape(
        'metal',
        gold,
        new T.ConeGeometry(0.16, i % 2 ? 0.8 : 1.3, 4),
        sin((i * PI) / 8) * 1.7,
        8.4 + cos((i * PI) / 8) * 1.7,
        17.1,
        [1, 1, 0.3],
        [0, 0, (-i * PI) / 8],
      )
    // The walled forecourt with domed corners.
    k.at(0, 0, 33, 0, () => {
      for (const s of both) {
        k.box('ashlar', cream, s * 19, -4, 0, 1.4, 9, 34)
        k.box('ashlar', rose, s * 19, 5, 0, 2, 0.6, 34.6)
        k.crenels('ashlar', cream, s * 19, 5.6, 0, 34, 1, { yaw: PI / 2 })
        for (let i = 0; i < 7; i++)
          k.at(s * 19, 0, (i - 3) * 4.6, (-s * PI) / 2, () =>
            lancet(k, 0, 0.8, 0.7, 1.7, 3.6, rose),
          )
        for (const e of [-17, 17]) {
          k.lathe(
            'ashlar',
            cream,
            s * 19,
            0,
            e,
            [
              [2.9, -4],
              [2.7, 0.8],
              [2.6, 8.6],
              [3.1, 9],
              [3.1, 9.8],
            ],
            24,
          )
          dome(2.8)(s * 19, 9.8, e)
        }
        k.box('ashlar', cream, s * 12.6, -4, 17, 10, 9, 1.4)
        k.crenels('ashlar', cream, s * 12.6, 5, 17, 10, 1)
        k.lathe(
          'ashlar',
          cream,
          s * 7,
          0,
          17,
          [
            [1.6, -4],
            [1.4, 0.8],
            [1.3, 8],
            [1.7, 8.4],
            [1.7, 9],
          ],
          20,
        )
        dome(1.5)(s * 7, 9, 17)
        for (let i = 0; i < 3; i++) {
          const w = -8 + i * 8
          k.lathe(
            'ashlar',
            rose,
            s * 10,
            0,
            w,
            [
              [0.7, 0],
              [0.5, 0.4],
              [0.75, 0.9],
              [0.62, 1],
              [0, 1],
            ],
            14,
          )
          k.shape('cloth', 0x3a6a2c, new T.IcosahedronGeometry(0.95, 2), s * 10, 1.8, w)
        }
        banner(k, s * 10.4, 0.4, 17.75, 2, 4.6, 0xd9ae3a)
      }
      fountain(k, 2.6)
    })
  })
}
