import {softParticles} from '../../../../render/materials.js'
import { escarpment, currents } from './horizon.js'
import { geology } from './geology.js'
import { capital } from './capital.js'
import { roomStream } from './stream.js'
import { commons, hasSteps, steps } from './steps.js'
import { skyline } from './quarters.js'
import { roofShapes, vault } from './roofs.js'
import { west } from './west.js'
import { hall } from './districts.js'
import { plaster, flags } from './finish.js'
import * as T from 'three'
import { kit } from './kit.js'
import { city, avenues, dome, plazaRadius } from './basin.js'
import { archive } from './precincts.js'
const timber = 0x643b31,
  red = 0xb74833,
  cream = 0xffdfa0,
  teal = 0x237576,
  dark = 0x283442
const pi = Math.PI
function house(k, a) {
  const { origin, post, box, part, pick } = k
  const { x, z, r, h, dome, side } = a,
    d = r * 2
  const stone = pick([0xe2ae78, 0xeac393, 0xe6b880, 0xc89265]),
    trim = a.venue?.color ?? pick([red, teal, timber])
  origin(x, 0, z)
  if (a.venue) {
    hall(k, a)
    origin(x, 0, z)
    part('shell', stone, 0, (h + 3.57) / 2, 0, d, h - 3.83, d)
  } else part('shell', stone, 0, (h - 0.13) / 2, 0, d, h - 0.13, d)
  for (const y of a.venue ? [4, h - 1, h] : [0.35, h - 1, h]) {
    part(
      'shell',
      y === h - 1 ? trim : cream,
      0,
      y - 0.14,
      0,
      d + 0.45,
      0.28,
      d + 0.45,
    )
    part('shell', timber, 0, y - 0.31, 0, d + 0.18, 0.08, d + 0.18)
  }
  if (dome) {
    vault(k, a, stone, trim)
  } else {
    for (let n = 0; n < 16; n++) {
      const angle = (n * pi) / 8
      origin(x, 0, z, angle)
      if (
        n % 4 !== 0 &&
        !(
          hasSteps(a) &&
          Math.sin(angle) * a.side > 0.4 &&
          Math.cos(angle) > 0.45
        )
      )
        box(stone, 0, h + 0.33, r - 0.14, 2 * r * Math.tan(pi / 16), 0.66, 0.25)
    }
    origin(x, 0, z)
    if (!skyline(k, a, stone, trim)) {
      if (z % 2) {
        post(teal, -2, h + 1, -1, 2, 2, 2)
        for (const y of [0.2, 1.75, 2])
          post(timber, -2, h + y, -1, 2.1, 0.12, 2.1)
      } else {
        for (const i of [-1, 1])
          for (const j of [-1, 1])
            post(timber, -2 + i * 1.3, h + 1.15, j * 1.5, 0.105, 2.3, 0.105)
        box(trim, -2, h + 2.3, 0, 3.2, 0.14, 3.6, 0, 0.06)
      }
    }
    post(trim, 2, h + 0.8, 1, 0.6, 2, 0.6)
    post(timber, 2, h + 1.8, 1, 0.85, 0.25, 0.85)
  }
  for (let i = 0; i < 12; i++) {
    origin(x, 0, z, (i * pi) / 6)
    for (let y = a.venue ? 5.2 : 2.2; y < h - 1; y += 3) {
      if (i % 3 === 1 && y > 3 && z % 2) {
        box(timber, 0, y - 0.73, r + 0.32, 2.4, 0.16, 1.2)
        for (let j = -3; j <= 3; j++)
          box(trim, j * 0.34, y - 0.28, r + 0.85, 0.09, 0.88, 0.1)
        box(timber, 0, y + 0.16, r + 0.85, 2.4, 0.12, 0.15)
      }
      if (a.venue?.lot === 1 || a.venue?.role === 'Captain') {
        for (const j of [-1, 0, 1]) {
          box(cream, j * 0.48, y, r, 0.48, 1.88, 0.23)
          box(dark, j * 0.48, y, r + 0.13, 0.29, 1.54, 0.08)
        }
        box(trim, 0, y + 0.92, r + 0.1, 1.86, 0.2, 0.53)
        continue
      }
      if (a.venue?.lot === 2 && i % 2 === 0) {
        box(trim, 0, y, r, 1.9, 1.6, 0.24)
        for (const j of [-1, 1]) {
          box(dark, j * 0.4, y, r + 0.14, 0.69, 1.28, 0.1)
          box(timber, j * 1.06, y, r + 0.18, 0.38, 1.61, 0.13, 0, 0, j * 0.03)
        }
        continue
      }
      part('reveal', cream, 0, y, r - 0.16, 1.84, 1.84, 0.51)
      part('post', dark, 0, y, r + 0.09, 1.23, 0.04, 1.23, 0, pi / 2)
      box(timber, 0, y, r + 0.13, 0.09, 1.23, 0.08)
      box(timber, 0, y - 0.6, r + 0.19, 1.55, 0.12, 0.45)
    }
    if (!a.venue && i % 3 === 0)
      post(trim, 1.35, (h - 0.35) / 2, r - 0.12, 0.2, h - 0.35, 0.2)
  }
  origin(x, 0, z, (-side * pi) / 2)
  part('arch', cream, 0, 2.72, r + 0.25, 3.32, 1.52, 4.5)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const size = 0.48 + j * 0.13
      k.ball(
        j === 1 ? teal : stone,
        s * 2.75,
        size * 0.45,
        r - 0.07 + j * 0.57,
        size,
        size,
        size,
      )
      post(
        timber,
        s * 2.75,
        size * 0.87,
        r - 0.07 + j * 0.57,
        size * 0.57,
        0.09,
        size * 0.57,
      )
    }
  }
  if (a.venue?.lot === 2 || a.venue?.lot === 1) {
    box(timber, 0, 3.53, r + 0.88, 4.53, 0.2, 2.35)
    for (const j of [-2, -1, 0, 1, 2])
      box(trim, j * 0.93, 3.69, r + 0.88, 0.16, 0.19, 2.56)
  } else
    for (let i = -3; i <= 3; i++) {
      box(
        i % 2 ? cream : trim,
        i * 0.68,
        3.6,
        r + 0.95,
        0.69,
        0.1,
        2.6,
        0,
        0.19,
      )
      box(i % 2 ? cream : trim, i * 0.68, 3.2, r + 2.22, 0.69, 0.37, 0.1)
    }
  for (const i of [-1, 1])
    post(timber, 2.29 * i, 1.68, r + 2.1, 0.11, 3.36, 0.11)
  if (Math.abs(x) < 16 && Math.abs(z) < 18) {
    box(timber, 0, 0.48, r + 1.7, 4, 0.95, 0.88)
    for (let i = -2; i <= 2; i++) {
      box(cream, i * 0.76, 1, r + 1.7, 0.7, 0.18, 0.74)
      for (let j = 0; j < 9; j++)
        k.ball(
          i % 2 ? red : 0x98a044,
          i * 0.76 + ((j % 3) - 1) * 0.21,
          1.15,
          r + 1.5 + Math.floor(j / 3) * 0.2,
          0.22,
          0.24,
          0.22,
        )
    }
  }
}
function records(k) {
  const { origin, box, post, part, sign } = k
  const { x, z } = archive
  origin(x, 0, z)
  part('shell', cream, 0, 5.13, 0, 26, 0.28, 26)
  part('shell', teal, 0, 5.44, 0, 27, 0.37, 27)
  post(0xce8957, 0, 6, 0, 18, 1, 18)
  post(cream, 0, 6.61, 0, 18.6, 0.28, 18.6)
  for (let i = 1; i < 32; i++) {
    origin(x, 0, z, (i * pi) / 16)
    box(0xe5aa71, 0, 2.5, 12.5, 2.57, 5, 1)
    if (i % 2 === 0) box(timber, 0, 2.5, 13, 1.06, 2.4, 0.24)
    if (i % 4 === 0) post(timber, 0, 2.5, 11.8, 0.4, 5, 0.4)
  }
  origin(x, 0, z)
  sign('Records Office', 0, 4.25, 13.34, 6.1, 1.2)
  box(0xe7b879, 0, 0.01, 0, 13, 0.02, 17)
  box(red, 0, 0.04, 4, 2.2, 0.04, 15)
  box(timber, 0, 0.6, -1, 5, 1.2, 1.4)
  sign('風の国', 0, 3, -11.4, 4, 2)
  for (const s of [-1, 1]) {
    box(timber, s * 5, 1.9, -7, 4, 3.8, 1)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 14; i++)
        box(
          k.pick([cream, red, teal]),
          s * 5 + i * 0.26 - 1.7,
          0.54 + j * 0.88,
          -6.46,
          0.21,
          0.76,
          0.3,
        )
  }
  origin()
}
export function build(scene, damage) {
  const k = kit(scene, 713, undefined, 40, roofShapes())
  const groundTiles = geology(scene)
  escarpment(scene, k)
  const air = currents(scene, damage?.broken)
  const refineCapital = capital(scene, damage)
  k.origin(0, 0, 180)
  for (let i = 1; i <= 5; i++) {
    const x = i * 7
    k.post(timber, x, 1.8, 185, 0.13, 3.6, 0.13)
    k.box(red, x + 0.8, 3.1, 185, 1.6, 0.84, 0.08)
    for (let j = 0; j < 4; j++)
      k.ball(0xb97547, x + j * 0.31, 0.15, 185, 0.65, 0.4, 0.64)
  }
  for (const s of [-1, 1]) {
    k.box(cream, 39 + s * 1.5, 1.9, 182, 0.18, 5, 6, 0, 0, s * 0.59)
    k.post(timber, 39, 1.95, 182, 0.2, 3.9, 0.2)
  }
  commons(k)
  const interiors = roomStream(scene, damage)
  for (const a of city) {
    if (!a.venue) continue
    k.site(a, damage?.bind)
    house(k, a)
    if (hasSteps(a)) steps(k, a)
  }
  k.site(null, damage?.bind)
  for (const road of avenues) {
    k.origin(dome.x, 0, dome.z, road.angle)
    const d = plazaRadius + 9
    k.post(timber, -8, 1.26, d, 0.18, 2.52, 0.18)
    k.box(timber, -8, 2.38, d, 2.85, 0.77, 0.18)
    k.sign(road.name + ' Avenue', -8, 2.38, d + 0.11, 2.78, 0.67)
    k.sign('Central Plaza', -8, 2.38, d - 0.11, 2.78, 0.67, Math.PI)
  }
  k.origin()
  records(k)
  // Twin inspection halls frame the canyon mouth without closing the view north.
  for (const side of [-1, 1]) {
    const x = side * 10
    k.post(0xc68452, x, 6.1, 53, 9, 12.2, 9)
    for (const y of [1, 6, 11, 12.3])
      k.post(y === 11 ? red : cream, x, y, 53, 9.65, 0.52, 9.65)
    for (let i = 0; i < 12; i++) {
      k.origin(x, 0, 53, (i * pi) / 6)
      k.box(dark, 0, 9.4, 4.43, 0.8, 1.67, 0.19)
      k.box(cream, 0, 12.88, 4.26, 1.31, 1, 0.49)
    }
    k.origin()
    k.box(timber, side * 6.9, 1.66, 48.75, 3.6, 3.32, 2.3)
    k.box(red, side * 6.9, 3.44, 48.75, 4, 0.26, 2.86)
    k.box(cream, side * 6.9, 1.81, 47.55, 2.97, 1.35, 0.11)
    k.sign(side < 0 ? 'Entry' : 'Cargo', side * 6.9, 2.5, 50, 3, 0.81)
  }

  for (const side of [-1, 1]) {
    k.box(timber, side * 4.6, 4, 52, 0.7, 8, 0.8)
    k.box(red, side * 4.6, 7, 52, 2, 7, 0.12)
    for (let i = 0; i < 1500; i++) {
      const z = k.rand() * 205 - 31
      k.part(
        'pebble',
        k.pick([0xcb945e, 0xffdfa3]),
        side * (2.6 + k.rand() * 2),
        0,
        z,
        0.04 + k.rand() * 0.25,
        0.055,
        0.12,
      )
    }
  }
  k.box(timber, 0, 8, 52, 12, 0.8, 1)
  k.sign('砂隠れの里', 0, 8, 52.6, 5, 1.4, 0, '#813424')
  const dust = new T.BufferGeometry()
  dust.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from(
        { length: 4500 },
        (_, i) => k.rand() * [100, 9, 245][i % 3] - [50, 0, 52][i % 3],
      ),
      3,
    ),
  )
  const wind = softParticles(
    dust,
    { size: 0.048, color: 0xffefbe },
  )
  scene.add(wind)
  k.origin(0, 0, 180)
  west(k, scene)
  k.origin()
  const flutter = flags(scene, k)
  const refine = k.finish(true)
  const lamps = plaster(scene)
  return (camera, storm = 0, night = 0) => {
    refineCapital(camera)
    interiors.update(camera.position)
    lamps.value = night * night
    const t = performance.now()
    groundTiles(camera)
    air(t * 0.001, storm)
    flutter(t, storm)
    wind.material.size = 0.048 + storm * 0.13
    wind.position.set(
      camera.position.x + Math.sin(t * 0.0005) * 10,
      0,
      camera.position.z - 65,
    )
    refine(camera)
  }
}
