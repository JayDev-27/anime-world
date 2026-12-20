import * as T from 'three'
import { studio, tau } from '../world/naruto/character/sculpt.js'

// A single rigid batch for each relic, plus the luminous tracer.
export function relic(id) {
  const group = new T.Group()
  const { add, bake, ball, seam, lock } = studio()
  const gold = 0xffc359,
    metal = 0x743d20,
    dark = 0x182036,
    jade = 0x4adebf
  const mission = ['forest-road', 'memorial', 'river'].includes(id)
  const box = (c, w, h, d, x, y, z) => add(group, c, new T.BoxGeometry(w, h, d).translate(x, y, z))
  const jewel = (c, x, y, z, r) =>
    add(group, c, new T.OctahedronGeometry(r).scale(0.72, 1, 0.67).translate(x, y, z))
  if (id === 'forest-road') {
    add(group, metal, new T.TorusGeometry(0.319, 0.043, 12, 80))
    for (const side of [-1, 1]) {
      add(group, gold, new T.TorusGeometry(0.319, 0.016, 10, 80).translate(0, 0, side * 0.042))
      for (let j = 0; j < 40; j++) {
        const a = (j * tau) / 40
        const x = Math.sin(a),
          y = Math.cos(a)
        if (j % 4) ball(group, 0xffeb9e, 0.319 * x, 0.319 * y, 0.047 * side, 0.008, 0.008, 0.008)
        else {
          ball(group, gold, 0.319 * x, 0.319 * y, 0.04 * side, 0.04, 0.04, 0.023)
          jewel(j === 0 ? jade : 0xb63c20, 0.319 * x, 0.319 * y, 0.066 * side, 0.025)
        }
      }
    }
    jewel(gold, 0, 0.331, 0, 0.132)
    jewel(jade, 0, 0.331, 0.048, 0.099)
  } else if (mission) {
    for (let j = 0; j < 7; j++) {
      const x = Math.cos((j * tau) / 7),
        y = Math.sin((j * tau) / 7)
      lock(
        group,
        j % 2 ? 0xffedb9 : gold,
        [0, 0, 0],
        [x * 0.21, y * 0.21, 0.12],
        [x * 0.29, y * 0.29, 0],
        0.047,
        0.026,
        [y, -x, 0],
      )
    }
    jewel(0xfffeee, 0, 0, 0.082, 0.081)
  } else if (id === 'field') {
    box(0x7b3929, 0.48, 0.3, 0.21, 0, 0, 0)
    box(0xb86137, 0.51, 0.109, 0.24, 0, 0.116, 0)
    for (const x of [-0.166, 0.166]) box(metal, 0.046, 0.344, 0.252, x, 0.006, 0)
    for (const side of [-1, 1]) {
      box(jade, 0.19, 0.045, 0.012, 0, -0.012, 0.129 * side)
      box(jade, 0.045, 0.184, 0.013, 0, -0.012, 0.129 * side)
    }
    seam(
      group,
      metal,
      [
        [-0.096, 0.15, 0],
        [0, 0.24, 0],
        [0.096, 0.15, 0],
      ],
      0.021,
    )
  } else if (id === 'clan') {
    add(group, 0xe7cb91, new T.CylinderGeometry(0.091, 0.091, 0.48, 24))
    for (const y of [-0.25, -0.21, 0.21, 0.25])
      add(group, metal, new T.CylinderGeometry(0.106, 0.106, 0.034, 24).translate(0, y, 0))
    for (let i = -2; i <= 2; i++)
      add(
        group,
        0xb23c29,
        new T.TorusGeometry(0.094, 0.011, 6, 24).rotateX(Math.PI / 2).translate(0, i * 0.021, 0),
      )
    jewel(gold, 0, 0, 0.12, 0.051)
  } else if (id === 'cemetery') {
    for (const side of [-1, 1])
      for (let j = 0; j < 7; j++)
        lock(
          group,
          j % 2 ? dark : 0x484a76,
          [0, -0.06, 0],
          [side * 0.21, 0.14 - j * 0.041, 0.08],
          [side * (0.38 - 0.027 * j), 0.26 - 0.062 * j, 0],
          0.041,
          0.023,
          [0, 1, 0],
        )
    jewel(jade, 0, 0, 0.01, 0.12)
  } else {
    box(dark, 0.285, 0.412, 0.047, 0, 0, 0)
    box(0xffdf9f, 0.24, 0.364, 0.05, 0, 0, 0)
    for (let i = 0; i < 7; i++)
      box(metal, 0.16 - (i % 3) * 0.021, 0.009, 0.055, 0, 0.11 - i * 0.028, 0)
    jewel(0x963522, 0.06, -0.113, 0.042, 0.052)
  }
  bake()
  const arc = new T.Mesh(
    new T.TorusGeometry(0.452, 0.005, 6, 60, 5.11),
    new T.MeshBasicMaterial({ color: mission ? 0xffed93 : 0x5bffec }),
  )
  group.add(arc)
  group.userData.arc = arc
  return group
}
