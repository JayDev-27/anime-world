import * as T from 'three'
import { kit, cream, brick, gold, iron, pi } from './kit.js'

// Both rods share the wheel crank angle, with quartering across the axle.
export function traction(group, tools) {
  const { box, ball, post, beam, sign } = tools
  const axle = []
  for (const s of [-1, 1]) {
    const rotor = new T.Group(),
      metal = kit(rotor)
    group.add(rotor)
    const rod = new T.Group(),
      link = kit(rod)
    group.add(rod)
    rod.position.z = s * 2.02
    link.box(0x97492b, 0, 0, 0, 6.19, 0.176, 0.103)
    link.box(gold, 0, 0.035, s * 0.057, 6.16, 0.065, 0.021)
    for (const u of [-3, -1, 1, 3]) {
      link.post(gold, u, 0, 0, 0.32, 0.18, 0.32, 0, pi / 2)
      link.post(iron, u, 0, s * 0.096, 0.19, 0.08, 0.19, 0, pi / 2)
    }
    link.finish()
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4
      metal.box(brick, 0.418 * Math.cos(a), 0.418 * Math.sin(a), 0, 0.78, 0.126, 0.057, 0, 0, a)
      metal.box(
        0x653428,
        0.88 * Math.cos(a),
        0.88 * Math.sin(a),
        -s * 0.38,
        0.12,
        0.23,
        0.68,
        0,
        0,
        a,
      )
    }
    metal.post(gold, 0, 0, 0, 0.421, 0.14, 0.421, 0, pi / 2)
    metal.finish()
    for (const u of [3, 5, 7, 9]) {
      const wheel = u === 3 ? rotor : rotor.clone()
      if (wheel !== rotor) group.add(wheel)
      wheel.position.set(u, 1.9, s * 1.865)
      axle.push({ wheel, s, rod })
    }
    // Driver's cab, copper whistle pipe and sprung couplers.
    for (const at of [-1, 0, 1]) {
      const z = s * 2.084
      post(gold, at, 5.18, z, 0.82, 0.094, 0.82, 0, pi / 2)
      post(0x254355, at, 5.18, z + s * 0.018, 0.697, 0.116, 0.697, 0, pi / 2)
      box(0x345a67, at, 4.81, z, 0.686, 0.83, 0.079)
      box(cream, at, 4.98, z + s * 0.052, 0.71, 0.043, 0.064)
    }
    sign('PUFFING TOM', 0, 3.212, s * 1.913, 3.29, 0.58, s > 0 ? 0 : pi, '#112938', '#eeb96d')
    beam(gold, [8.1, 2.77, s * 1.76], [8.1, 4.74, s * 1.76], 0.084)
    beam(gold, [8.1, 4.74, s * 1.76], [6.31, 4.74, s * 1.76], 0.084)
    for (const u of [-2.4, -13.6, -24.6]) {
      box(iron, u, 2.21, s * 0.68, 1.23, 0.23, 0.28)
      for (let j = -2; j <= 2; j++)
        post(gold, u + j * 0.117, 2.22, s * 0.68, 0.39, 0.066, 0.39, 0, 0, pi / 2)
    }
    for (let i = 0; i <= 7; i++) {
      const a = (i * pi) / 8
      ball(gold, 10.86, 3.74 + 0.86 * Math.sin(a), s * 0.86 * Math.cos(a), 0.092, 0.096, 0.096)
    }
  }
  tools.part('glass', 0xfff0ad, 11.17, 5.12, 0, 0.37, 0.19, 0.37, 0, 0, pi / 2)
  return (distance) => {
    for (const { wheel, s, rod } of axle) {
      const a = -distance / 0.88 + (s * pi) / 4
      wheel.rotation.z = a
      rod.position.x = 6 + 0.48 * Math.cos(a)
      rod.position.y = 1.9 + 0.48 * Math.sin(a)
    }
  }
}
