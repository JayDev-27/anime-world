import { commons, hasSteps, steps } from './steps.js'
import { skyline } from './quarters.js'
import { roofShapes, vault } from './roofs.js'
import { west } from './west.js'
import { hall } from './districts.js'
import { plaster, flags } from './finish.js'
import * as T from 'three'
import { kit } from '../sea/kit.js'
import { houses } from './route.js'
const timber = 0x643b31,
  red = 0xb74833,
  cream = 0xffdfa0,
  teal = 0x237576,
  dark = 0x283442
const pi = Math.PI
function cliffs(k) {
  const { origin, box, post, rand, pick } = k
  function stack(x, z, yaw, height) {
    origin(x, 0, z, yaw)
    for (let i = 0; i < 6; i++) {
      const h = height * (0.26 + 0.8 * rand())
      const dx = rand() * 12 - 6
      const c = pick([0xc8885e, 0xbf7951, 0xe2a06a])
      k.part(
        'post',
        c,
        dx,
        h / 2,
        6 + rand(),
        3 + rand() * 5,
        h,
        7,
        0,
        -0.04,
        rand() * 0.08 - 0.04,
      )
      k.ball(c, dx, h, 5, 6, 5, 7)
      k.ball(c, dx, 0, 8, 4, rand() * 5, 5)
    }
    let y = 0
    while (y < height) {
      const h = 3 + rand() * 6
      const c = pick([0xbf7951, 0xd7945c, 0xe3a76c, 0xc8885e])
      const d = 16 + rand() * 3 - y * 0.07
      box(c, 0, y + h / 2, 0, 14 + rand() * 4, h + 0.25, d, rand() * 0.09)
      post(c, 0, y + h / 2, 2, 13, h + 0.5, d * 0.8)
      box(0xad684b, 0, y, 0, 16, 0.28, d + 0.35)
      y += h
    }
  }
  for (const s of [-1, 1]) {
    for (let z = 57; z < 165; z += 11)
      stack(s * 16, z, (-s * pi) / 2, 43 + rand() * 26)
    for (let z = -81; z <= 57; z += 11)
      stack(s * 69, z, (-s * pi) / 2, 42 + rand() * 30)
    for (let x = 16; x < 72; x += 11) stack(s * x, 62, pi, 42 + rand() * 17)
    for (let x = 0; x < 76; x += 11)
      if (s > 0 || x) stack(s * x, -84, 0, 46 + rand() * 24)
  }
  origin()
  for (let i = 0; i < 100; i++) {
    const x = (rand() - 0.5) * 420,
      z = 167 + rand() * 140
    if (Math.abs(x) > 68 || z > 220)
      k.ball(0xeec388, x, -1, z, 60, 6 + rand() * 21, 40)
  }
}
function house(k, a, contents) {
  const { origin, post, box, part, pick } = k
  const { x, z, r, h, dome, side } = a,
    d = r * 2
  const stone = pick([0xe7ab72, 0xf1cf97, 0xf0bc85, 0xd99967]),
    trim = a.venue?.color ?? pick([red, teal, timber])
  origin(x, 0, z)
  if (a.venue) {
    hall(k, a, contents)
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
      part('post', cream, 0, y, r - 0.07, 1.62, 0.31, 1.62, 0, pi / 2)
      part('post', dark, 0, y, r + 0.09, 1.23, 0.04, 1.23, 0, pi / 2)
      box(timber, 0, y, r + 0.13, 0.09, 1.23, 0.08)
      box(timber, 0, y - 0.6, r + 0.19, 1.55, 0.12, 0.45)
    }
    if (!a.venue && i % 3 === 0)
      post(trim, 1.35, (h - 0.35) / 2, r - 0.12, 0.2, h - 0.35, 0.2)
  }
  origin(x, 0, z, (-side * pi) / 2)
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
    box(timber, 0, 2.94, r + 0.88, 4.53, 0.2, 2.35)
    for (const j of [-2, -1, 0, 1, 2])
      box(trim, j * 0.93, 3.1, r + 0.88, 0.16, 0.19, 2.56)
  } else
    for (let i = -3; i <= 3; i++) {
      box(i % 2 ? cream : trim, i * 0.68, 3, r + 0.95, 0.69, 0.1, 2.6, 0, 0.19)
      box(i % 2 ? cream : trim, i * 0.68, 2.6, r + 2.22, 0.69, 0.37, 0.1)
    }
  for (const i of [-1, 1]) post(timber, 2.29 * i, 1.4, r + 2.1, 0.11, 2.8, 0.11)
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
function residence(k) {
  const { origin, post, box, part, sign } = k
  origin(0, 0, -49)
  post(0xd78750, 0, 8, 0, 26, 6, 26)
  part('rotunda', 0xe7a463, 0, 17, 0, 32, 22, 32)
  for (const [y, d] of [
    [5, 27],
    [11, 29],
    [13, 31],
    [21, 31],
    [25, 24],
    [27, 18],
    [29, 13],
  ]) {
    part('shell', red, 0, y, 0, d, 0.86, d)
    part('shell', cream, 0, y + 0.52, 0, d + 0.35, 0.25, d + 0.35)
  }
  part('shell', 0xd59760, 0, 27, 0, 12.86, 4, 12.86)
  for (let i = 0; i < 32; i++) {
    origin(0, 0, -49, (i * pi) / 16)
    if (i) box(0xe5aa71, 0, 2.5, 12.5, 2.54, 5, 1)
    for (const [y, r] of [
      [8, 13],
      [17, 16],
      [23, 13.5],
    ]) {
      part('post', cream, 0, y, r - 0.25, 2, 0.75, 2, 0, pi / 2)
      part('post', dark, 0, y, r + 0.15, 1.6, 0.14, 1.6, 0, pi / 2)
    }
    if (i % 4 === 0) post(timber, 0, 3, 11.8, 0.45, 6, 0.45)
  }
  origin()
  sign('風', 0, 17, -32.5, 6, 6, 0, '#aa3926')
  sign('風影', 0, 4, -35.7, 3.4, 1.1, 0, '#873325')
  box(0xe7b879, 0, 0.01, -49, 13, 0.02, 17)
  box(red, 0, 0.04, -45, 2.2, 0.04, 15)
  box(timber, 0, 0.6, -50, 5, 1.2, 1.4)
  sign('風の国', 0, 3, -60.4, 4, 2)
  for (const s of [-1, 1]) {
    box(timber, s * 5, 1.9, -56, 4, 3.8, 1)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 14; i++)
        box(
          k.pick([cream, red, teal]),
          s * 5 + i * 0.26 - 1.7,
          0.54 + j * 0.88,
          -55.46,
          0.21,
          0.76,
          0.3,
        )
  }
}
export function build(scene) {
  const k = kit(scene, 713, undefined, null, false, 40, roofShapes())
  k.box(0xecc18b, 0, -0.5, 0, 800, 1, 800)
  cliffs(k)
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
  const interiors = new T.Group()
  scene.add(interiors)
  const contents = kit(interiors, 840, undefined, null, false, 16)
  for (const a of houses) {
    house(k, a, contents)
    if (hasSteps(a)) steps(k, a)
  }
  residence(k)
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
  const wind = new T.Points(
    dust,
    new T.PointsMaterial({ size: 0.048, color: 0xffefbe }),
  )
  scene.add(wind)
  west(k, scene)
  contents.finish()
  for (const m of interiors.children) {
    m.castShadow = false
    m.computeBoundingBox()
  }
  const flutter = flags(scene, k)
  const refine = k.finish(true)
  const lamps = plaster(scene)
  return (camera, storm = 0, night = 0) => {
    interiors.visible = camera.position.y < 6
    if (interiors.visible)
      for (const m of interiors.children)
        m.visible = m.boundingBox.distanceToPoint(camera.position) < 24
    lamps.value = night * night
    flutter(performance.now(), storm)
    wind.material.size = 0.048 + storm * 0.13
    wind.position.x = Math.sin(performance.now() * 0.0005) * 10
    refine(camera)
  }
}
