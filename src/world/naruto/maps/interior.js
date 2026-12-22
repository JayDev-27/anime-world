import * as T from 'three'
import { workshop, tau } from './build.js'
import { random } from './route.js'

// One room is resident at a time. Primitives and surface maps are the same
// objects as outdoors. Only the room's instance buffers are disposable.
export function room(shared, a, attached = false) {
  const scene = attached ? new T.Group() : new T.Scene(),
    b = workshop(scene, shared)
  const { part, box, drum } = b
  const seed = [...a.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 91)
  const rng = random(seed)
  const wood = 0x995e37,
    dark = 0x522f24,
    red = 0xb13125,
    straw = 0xe7cd94,
    paper = 0xffefcf
  const { kind } = a
  const large = ['academy', 'tower', 'hospital', 'estate', 'police', 'exam'].includes(kind)
  const w = large ? 8 : 4.7,
    d = large ? 6.7 : 4.8,
    h = large ? 5.4 : 3.95
  const obstacles = [],
    owned = []
  // Brushwork belongs to this room. Keep the underlying plaster, wood,
  // and cloth visible in the gaps between the characters.
  function lettering(lines, x, y, z, width, height, tint = '#fff2ce') {
    const canvas = document.createElement('canvas')
    const aspect = width / height
    canvas.height = Math.min(1024, Math.ceil(1024 / aspect))
    canvas.width = Math.ceil(canvas.height * aspect)
    const pen = canvas.getContext('2d')
    const lineHeight = canvas.height / lines.length
    pen.fillStyle = tint
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.font =
      'bold ' + Math.floor(lineHeight * 0.8) + 'px "Hiragino Mincho ProN", "Yu Mincho", serif'
    lines.forEach((text, i) =>
      pen.fillText(text, canvas.width / 2, lineHeight * (i + 0.54), canvas.width * 0.94),
    )
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const material = new T.MeshStandardMaterial({ map, transparent: true, depthWrite: false })
    const plane = new T.PlaneGeometry(width, height)
    owned.push(map, material, plane)
    b.mesh(plane, material, false).position.set(x, y, z)
  }
  function scroll(text, x, z, tint = straw) {
    surface(x, 2.14, z, 0.96, 2.73, 0.13, tint, 'plaster')
    for (const y of [0.81, 3.49])
      part('pipe', 'wood', dark, x, y, z + 0.05, 0.083, 1.14, 0.083, 0, 0, Math.PI / 2)
    lettering([...text], x, 2.17, z + 0.073, 0.78, 2.21, '#36241c')
    box(red, x + 0.28, 1.19, z + 0.08, 0.125, 0.125, 0.015)
  }
  function stop(x, z, width, depth) {
    obstacles.push({ x, z, rx: width / 2 + 0.28, rz: depth / 2 + 0.28 })
  }
  function surface(x, y, z, width, height, depth, tint = wood, material = 'wood') {
    box(tint, x, y, z, width, height, depth, material)
  }
  function table(x, z, width = 2.4, depth = 1.1, height = 0.82) {
    surface(x, height, z, width, 0.13, depth)
    for (const s of [-1, 1])
      for (const k of [-1, 1])
        surface(
          x + s * (width / 2 - 0.14),
          height * 0.5,
          z + k * (depth / 2 - 0.12),
          0.11,
          height,
          0.11,
          dark,
        )
    stop(x, z, width, depth)
  }
  function seat(x, z, t = red) {
    drum(dark, x, 0.23, z, 0.102, 0.45, 'wood')
    drum(t, x, 0.47, z, 0.316, 0.14, 'plaster')
    stop(x, z, 0.5, 0.5)
  }
  function shelf(x, z, width, books = true) {
    for (const s of [-1, 1]) surface(x + (s * width) / 2, 1.49, z, 0.096, 3, 0.58, dark)
    for (let i = 0; i < 5; i++) {
      surface(x, 0.31 + i * 0.63, z, width, 0.082, 0.58, dark)
      if (i === 4) break
      const count = books ? Math.floor(width * 6) : Math.floor(width * 3)
      for (let j = 0; j < count; j++) {
        const X = x - width / 2 + (width * (j + 0.5)) / count
        const tint = [0x8c5a36, 0x2b544c, 0xc8a06a, 0xb43221, 0x47536b, paper][
          Math.floor(rng() * 6)
        ]
        const size = 0.28 + rng() * 0.25,
          y = 0.354 + i * 0.63
        if (books) {
          box(tint, X, y + size / 2, z, 0.134, size, 0.39)
          box(straw, X, y + 0.11, z + 0.203, 0.129, 0.025, 0.016)
        } else {
          drum(tint, X, y + size * 0.4, z, 0.114, size * 0.8)
          drum(cream(), X, y + size * 0.82, z, 0.08, 0.04)
          drum(dark, X, y + size * 0.91, z, 0.064, 0.061)
        }
      }
    }
    stop(x, z, width, 0.68)
  }
  function cream() {
    return rng() > 0.5 ? paper : straw
  }
  function plant(x, z, size = 1) {
    drum(0xb45a39, x, 0.31, z, 0.39, 0.6, 'plaster')
    drum(dark, x, 0.61, z, 0.419, 0.073)
    part('bush', 'leaf', 0x629744, x, 0.64, z, 0.68 * size, 1.15 * size, 0.68 * size)
    stop(x, z, 0.79, 0.79)
  }
  function bowl(x, y, z) {
    drum(0x47332c, x, y + 0.013, z, 0.287, 0.024, 'wood')
    for (let j = 0; j < 11; j++)
      drum(j === 9 ? red : paper, x, y + 0.035 + 0.016 * j, z, 0.104 + Math.sqrt(j) * 0.041, 0.021)
    drum(0xb86621, x, y + 0.202, z, 0.211, 0.014)
    for (let j = 0; j < 7; j++) {
      const t = j * 0.435
      for (let k = 0; k < 7; k++)
        part(
          'ball',
          'plain',
          0xf6ce7c,
          x + 0.139 * Math.cos(t) + k * 0.012 - 0.04,
          y + 0.215,
          z + 0.105 * Math.sin(t),
          0.021,
          0.019,
          0.059,
          1.56 - t,
        )
    }
    for (let j = 0; j < 13; j++)
      drum(0x588b32, x + rng() * 0.149 - 0.075, y + 0.222, z + rng() * 0.096 - 0.077, 0.014, 0.019)
    for (const dx of [-0.1, 0.1]) {
      drum(paper, x + dx, y + 0.214, z - 0.07, 0.056, 0.025)
      drum(0xf4950a, x + dx, y + 0.23, z - 0.07, 0.034, 0.009)
      box(0x213a27, x + dx, y + 0.285, z - 0.148, 0.073, 0.15, 0.006, 'plain', dx * 3, -0.47)
    }
    for (const s of [-1, 1])
      b.beam(wood, [x + 0.06, y + 0.2, z], [x + 0.24, y + 0.51, z + s * 0.066], 0.017)
  }
  if (!attached) {
    const lamp = new T.PointLight(0xffd69d, large ? 73 : 43, 15, 1.7)
    lamp.position.set(0, h - 0.98, 0)
    scene.add(lamp, new T.HemisphereLight(0xfff5de, 0xcf945f, 1.57))
    const windowLight = new T.DirectionalLight(0xffe0ba, 1.27)
    windowLight.position.set(3, 4, 2)
    scene.add(windowLight)
    scene.background = new T.Color(0x331e17)
  } else {
    for (const side of [-1, 1]) {
      surface(side * 6, h / 2, d, 4, h, 0.21, straw, 'plaster')
      surface(side * 4, h / 2, d - 0.1, 0.18, h, 0.3, dark)
      surface(side * 6, 0.36, d - 0.14, 4, 0.3, 0.21, dark)
    }
    surface(0, h - 0.2, d, 8, 0.4, 0.25, dark)
  }
  surface(0, -0.095, 0, 2 * w, 0.18, 2 * d, 0xc1935d)
  surface(0, h, 0, 2 * w, 0.21, 2 * d, dark)
  for (let x = -w + 1; x < w; x += 1.4) surface(x, h - 0.16, 0, 0.135, 0.24, 2 * d, wood)
  for (const side of [-1, 1]) {
    if (!attached || side < 0)
      surface(0, h / 2, side * d, w * 2, h, 0.21, kind === 'hospital' ? 0xe0eee9 : straw, 'plaster')
    surface(w * side, h / 2, 0, 0.21, h, d * 2, paper, 'plaster')
    for (const y of [0.32, h - 0.47]) {
      if (!attached || side < 0) surface(0, y, side * (d - 0.14), w * 2, 0.36, 0.16, dark)
      surface(side * (w - 0.14), y, 0, 0.16, 0.36, d * 2, dark)
    }
    for (let z = -d + 0.21; z <= d; z += 2.1)
      surface(side * (w - 0.17), h * 0.5, z, 0.22, h, 0.15, dark)
    for (let j = -2; j <= 2; j++) {
      if (!attached) surface(j * 1.68, h / 2, d - 0.14, 0.11, h, 0.19, dark)
      surface(j * 1.69, 1.85, -d + 0.14, 0.13, 3.73, 0.2, dark)
    }
    for (let j = -1; j <= 1; j++) {
      const X = side * (w - 0.19),
        z = 2.07 * j
      surface(X, 2.07, z, 0.18, 2.05, 1.93, 0xeebf78, 'window')
      for (let k = -2; k <= 2; k++) {
        surface(X - side * 0.119, 2.07, z + k * 0.382, 0.06, 2.11, 0.058, dark)
        surface(X - side * 0.113, 2.07 + k * 0.43, z, 0.09, 0.047, 2.09, dark)
      }
    }
    if (!attached) {
      surface(side * 0.61, 1.51, d - 0.19, 1.195, 3, 0.21, wood)
      surface(side * 0.094, 1.36, d - 0.32, 0.09, 0.38, 0.066, 0xe6ba69, 'metal')
      surface(side * 0.61, 2.12, d - 0.31, 1, 1.11, 0.05, 0xd6b97c, 'window')
      for (let j = -1; j <= 1; j++)
        surface(side * 0.61 + j * 0.32, 2.12, d - 0.36, 0.05, 1.11, 0.04, dark)
    }
    plant(side * (w - 0.91), d - 0.92, 0.93)
    for (let j = -1; j <= 1; j++) {
      const X = side * (w * 0.49),
        Z = j * d * 0.53
      surface(X, h - 0.47, Z, 0.033, 0.99, 0.033, dark)
      part('ball', 'paper', 0xffb940, X, h - 1.14, Z, 0.54, 0.77, 0.54)
      for (const k of [-1, 1]) drum(dark, X, h - 1.14 + k * 0.342, Z, 0.136, 0.08)
    }
  }
  surface(0, 0.018, 0.22, w * 1.37, 0.044, d * 1.12, 0xbb985e, 'plaster')
  for (let k = -2; k <= 2; k++) surface(k * w * 0.32, 0.042, 0.22, 0.038, 0.012, d * 1.12, 0x596240)
  if (kind === 'exam') {
    for (const side of [-1, 1]) {
      const X = side * 5.97
      surface(X, 3.03, 0, 3.83, 0.26, 12.9, dark)
      surface(side * 4.18, 4.07, 0, 0.1, 0.15, 12.91, red)
      for (let i = -14; i <= 14; i++)
        surface(side * 4.18, 3.62, i * 0.444, 0.063, 0.91, 0.071, dark)
      for (let j = -1; j <= 1; j++) {
        drum(red, X, 1.56, j * 4.3, 0.29, 3.04, 'wood')
        drum(dark, X, 0.29, j * 4.3, 0.39, 0.44)
        stop(X, j * 4.3, 0.78, 0.78)
      }
      scroll(side === 1 ? '地の書' : '天の書', side * 2.4, -6.13)
      table(side * 2.65, -3.66, 2.88, 1.2, 1.07)
      for (let j = -3; j <= 3; j++) {
        part(
          'drum',
          'plain',
          side === 1 ? 0x443a39 : paper,
          side * 2.65 + 0.334 * j,
          1.28,
          -3.7,
          0.23,
          0.76,
          0.23,
          0,
          Math.PI / 2,
        )
        part(
          'drum',
          'metal',
          0xb3905b,
          side * 2.65 + 0.334 * j,
          1.28,
          -3.7,
          0.239,
          0.09,
          0.239,
          0,
          Math.PI / 2,
        )
      }
    }
    surface(0, 2.5, -6.29, 3.58, 4.85, 0.22, 0x654130)
    surface(0, 2.59, -6.13, 3.17, 4.37, 0.11, 0xede2be, 'plaster')
    lettering(['第', '二', '試', '験'], 0, 2.55, -6.06, 1.21, 3.34, '#312a20')
    for (let j = 0; j < 40; j++)
      box(
        0x624232,
        Math.sin((j * tau) / 40) * 2.6,
        0.071,
        Math.cos((j * tau) / 40) * 2.6,
        0.43,
        0.029,
        0.085,
        'wood',
        (j * tau) / 40,
      )
  } else if (kind === 'dojo') {
    for (let i = -2; i <= 2; i++) {
      surface(i * 1.41, 1.95, -4.5, 1.02, 3.15, 0.12, red, 'plaster')
      for (let j = 0; j < 3; j++) surface(i * 1.41, 1.49 + j * 0.6, -4.4, 0.38, 0.33, 0.08, cream())
    }
    for (let k = 0; k < 16; k++)
      box(
        dark,
        Math.cos((k * Math.PI) / 8) * 2.45,
        0.072,
        Math.sin((k * Math.PI) / 8) * 2.45,
        0.965,
        0.034,
        0.076,
        'wood',
        Math.PI / 2 - (k * Math.PI) / 8,
      )
  } else if (kind === 'aviary') {
    for (let j = -2; j <= 2; j++) {
      const x = j * 1.48
      for (let i = 0; i < 3; i++) {
        surface(x, 0.84 + i * 0.91, -3.84, 1.42, 0.9, 1.1, dark)
        surface(x, 0.84 + i * 0.91, -3.19, 1.33, 0.83, 0.22, wood)
        part(
          'drum',
          'plain',
          0x241e1c,
          x,
          0.96 + i * 0.91,
          -3.064,
          0.43,
          0.068,
          0.43,
          0,
          Math.PI / 2,
        )
        surface(x, 0.56 + i * 0.91, -2.94, 0.12, 0.09, 0.57)
      }
      stop(x, -3.56, 1.5, 1.67)
    }
    table(0, -0.5, 3)
    for (let j = -3; j <= 3; j++)
      part('pipe', 'plain', paper, j * 0.27, 0.96, -0.51, 0.137, 0.39, 0.137, 0, 1.57)
  } else if (kind === 'academy') {
    surface(0, 2.3, -d + 0.29, 10, 3.21, 0.19, dark)
    surface(0, 2.3, -d + 0.41, 9.73, 2.97, 0.15, 0x234c43, 'plaster')
    lettering(
      [
        '忍者学校　　基礎演習',
        '第一班　　変化の術　・　分身の術',
        '第二班　　体術　・　チャクラの制御',
        '第三班　　野外演習　　集合　八時',
      ],
      -1.43,
      2.32,
      -d + 0.497,
      5.99,
      2.45,
      '#f5edcf',
    )
    for (let k = 0; k < 5; k++) {
      const t = k * Math.PI * 0.4
      const x = (i) => 3.1 + Math.sin(i) * 1.19,
        y = (i) => 2.22 + Math.cos(i) * 1.13
      lettering(['火風雷土水'[k]], x(t), y(t), -d + 0.502, 0.45, 0.43, '#f8d88d')
      b.beam(
        0xe1deb5,
        [x(t) * 0.82 + 0.558, 2.22 + 0.91 * Math.cos(t), -d + 0.51],
        [x(t + 2.513) * 0.82 + 0.558, 2.22 + 0.91 * Math.cos(t + 2.513), -d + 0.51],
        0.02,
      )
    }
    surface(0, 0.73, -d + 0.62, 10.16, 0.085, 0.42, dark)
    for (let j = 0; j < 5; j++) box(cream(), 3.3 + j * 0.16, 0.8, -d + 0.68, 0.13, 0.034, 0.032)
    scroll('努力', -6.2, -d + 0.26)
    scroll('友情', 6.2, -d + 0.26)
    table(0, -4.65, 2.91, 1.25, 1.1)
    for (const x of [-4.8, -1.68, 1.68, 4.8])
      for (const z of [-1.76, 0.39, 2.51]) {
        table(x, z, 2.52, 0.84)
        for (const s of [-1, 1]) {
          seat(x + s * 0.6, z + 0.68, wood)
          box(straw, x + s * 0.6, 0.909, z, 0.49, 0.063, 0.32)
        }
      }
  } else if (kind === 'hospital') {
    for (const side of [-1, 1])
      for (const z of [-4, 0.1, 3.92]) {
        const x = side * 5.16
        table(x, z, 4.29, 2.01, 0.62)
        box(paper, x, 0.97, z, 4.13, 0.57, 1.97)
        box(0x91c9ca, x - side * 0.81, 1.28, z, 2.63, 0.18, 1.99)
        box(0xfffcf0, x + side * 1.4, 1.34, z, 0.97, 0.23, 1.59)
        box(0x539792, x + side * 2.15, 1.05, z, 0.16, 1.59, 2.18)
      }
    for (const side of [-1, 1])
      for (const z of [-2, 2]) {
        b.beam(0x819697, [side * 2.65, 3.05, z], [side * 7.4, 3.05, z], 0.07, 'metal')
        for (let j = 0; j < 26; j++) {
          const x = side * (7.33 - j * 0.134)
          box(
            j % 2 ? 0xc5ebde : 0x93cfc4,
            x,
            1.77,
            z,
            0.18,
            2.39,
            0.061,
            'plaster',
            j % 2 ? 0.63 : -0.63,
          )
          if (j % 2 === 0) drum(dark, x, 3, z, 0.025, 0.136, 'metal')
        }
        stop(side * 5.62, z, 3.69, 0.14)
      }
    shelf(0, -5.93, 4.3, false)
    surface(0, 3.54, -d + 0.25, 5.1, 0.95, 0.1, 0x387975, 'plaster')
    lettering(['木ノ葉病院　病室'], 0, 3.54, -d + 0.31, 4.82, 0.76)
    for (const side of [-1, 1]) {
      table(side * 2.52, -4.75, 0.69, 0.72, 0.81)
      drum(0x8ac0b6, side * 2.52, 0.99, -4.75, 0.142, 0.24)
    }
  } else if (['office', 'police', 'tower', 'library'].includes(kind)) {
    for (const s of [-1, 1]) shelf(s * (w - 0.57) * 0.61, -d + 0.59, w * 0.62)
    table(0, -d * 0.4, w * 0.83, 1.71, 1.08)
    seat(0, -d * 0.4 - 1.21)
    for (let i = 0; i < 15; i++) {
      const x = (rng() - 0.5) * w * 0.61
      part(
        'pipe',
        'plain',
        cream(),
        x,
        1.26,
        -d * 0.4 + rng() * 0.82 - 0.41,
        0.168,
        0.59,
        0.168,
        0,
        1.57,
      )
    }
    if (kind === 'tower') {
      box(0x922e21, 0, 2.64, -d + 0.32, 3.83, 3.98, 0.13, 'wood')
      scroll('火の意志', 0, -d + 0.47)
      for (const s of [-1, 1]) {
        for (let j = 0; j < 8; j++)
          box(
            cream(),
            s * 2.48,
            1.18 + j * 0.058,
            -d * 0.4,
            0.86,
            0.051,
            0.61,
            'plain',
            rng() * 0.16,
          )
        drum(0x2c312e, s * 2.01, 1.28, -d * 0.4 + 0.52, 0.1, 0.25)
        for (let j = 0; j < 5; j++)
          b.beam(
            wood,
            [s * 2.01, 1.32, -d * 0.4 + 0.52],
            [s * 2.01 + rng() * 0.18 - 0.09, 1.63 + rng() * 0.1, -d * 0.4 + 0.6],
            0.018,
          )
      }
      for (const s of [-1, 1]) plant(s * 6, -3, 1.8)
    }
  } else if (['home', 'estate', 'inn', 'apartment'].includes(kind)) {
    for (const s of [-1, 1]) {
      box(s === 1 ? 0xc7472a : 0x43616c, s * 2.42, 0.24, -d + 0.1, 1.64, 4, 0.18)
      box(straw, s * 2.42, 1.53, -d + 0.23, 1.41, 2.17, 0.06)
    }
    box(paper, -2.56, 0.23, -1.66, 2.03, 0.36, 3.69)
    box(0x375871, -2.56, 0.51, -1.14, 2.09, 0.29, 2.77, 'plaster')
    box(cream(), -2.56, 0.55, -3.04, 1.38, 0.3, 0.74)
    stop(-2.56, -1.66, 2.1, 3.8)
    shelf(2.31, -d + 0.72, 2.65)
    table(1, 0.76, 2.21, 1.41, 0.42)
    bowl(1, 0.49, 0.77)
    for (const s of [-1, 1]) box(0xa8462d, 1, 0.133, 0.76 + s * 1.16, 0.91, 0.15, 0.73, 'plaster')
    if (kind === 'apartment') {
      scroll('一楽', -0.37, -d + 0.31)
      surface(3.85, 1, 1.72, 1.09, 1.93, 2.49, 0x829ea3, 'metal')
      stop(3.85, 1.72, 1.09, 2.49)
      for (let j = 0; j < 6; j++) {
        const x = 3.71 + (j % 2) * 0.356,
          z = 1.11 + Math.floor(j / 2) * 0.41
        drum(paper, x, 2.11, z, 0.126, 0.28)
        drum(0xd86026, x, 2.12, z, 0.129, 0.129)
        drum(dark, x, 2.25, z, 0.149, 0.023)
      }
    }
  } else if (kind === 'baths') {
    for (const side of [-1, 1]) {
      box(0x80766a, side * 2.59, 0.42, -0.57, 3.16, 0.89, 5.29, 'rock')
      box(0x398d98, side * 2.59, 0.87, -0.57, 2.81, 0.07, 4.98, 'metal')
      stop(side * 2.59, -0.57, 3.16, 5.29)
      for (let j = 0; j < 5; j++) drum(wood, side * 2.61, 0.24, 2.59 + j * 0.24, 0.27, 0.41, 'wood')
    }
  } else if (kind === 'shrine') {
    table(0, -2.11, 4.83, 1.42, 1.18)
    for (let i = -2; i <= 2; i++) {
      drum(0xe8ba56, i, 1.57, -2, 0.13, 0.67, 'metal')
      part('ball', 'paper', 0xffc25e, i, 1.98, -2, 0.145, 0.23, 0.145)
    }
    box(red, 0, 2.17, -4.56, 3.21, 3.5, 0.21, 'wood')
    drum(0xca9347, 0, 0.53, 0.95, 0.72, 0.88, 'metal')
    stop(0, 0.95, 1.5, 1.5)
  } else {
    const food = ['ramen', 'cafe', 'grill'].includes(kind)
    shelf(-2.2, -d + 0.64, 3.76, !food)
    shelf(2.2, -d + 0.64, 3.76, false)
    table(0, -0.98, 6.18, 1.23, 1)
    for (let j = -2; j <= 2; j++) {
      const x = j * 1.2
      if (food) {
        seat(x, 0.25)
        if (kind === 'grill') {
          drum(dark, x, 1.086, -0.98, 0.51, 0.044, 'metal')
          for (let k = -3; k <= 3; k++) box(0xd69052, x + k * 0.112, 1.12, -0.98, 0.04, 0.04, 0.67)
        } else bowl(x, 1.06, -0.98)
      } else if (kind === 'flowers') {
        plant(x, -1, 0.86)
        for (let k = 0; k < 11; k++)
          part(
            'ball',
            'plain',
            [red, 0xff9ca7, straw][k % 3],
            x + rng() * 0.6 - 0.3,
            1.46 + rng() * 0.39,
            -1 + rng() * 0.61 - 0.31,
            0.22,
            0.226,
            0.19,
          )
      } else drum(0xd99a42, x, 1.26, -0.95, 0.295, 0.41, 'wood')
    }
    if (kind === 'ramen') {
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.98
        box(red, x, h - 0.69, -1.61, 0.952, 1.21, 0.08, 'plaster')
        lettering(['一楽　ラーメン'[i + 3]], x, h - 0.73, -1.553, 0.83, 0.86)
        drum(dark, x, 1.32, -2.81, 0.38, 0.61, 'metal')
        drum(0x8b8273, x, 1.66, -2.81, 0.39, 0.07, 'metal')
        drum(dark, x, 1.74, -2.81, 0.067, 0.116)
        box(straw, x, 2.17, -2.88, 0.61, 0.76, 0.035)
        lettering(
          [['味噌', '塩', '醤油', '一楽', '焼豚', '玉子', '大盛'][i + 3], 600 + 50 * i + '円'],
          x,
          2.17,
          -2.851,
          0.57,
          0.61,
          '#5c2e24',
        )
      }
      table(0, -2.81, 7.48, 1.17, 1)
      for (const s of [-1, 1]) {
        drum(red, s * 2.96, 1.21, -1.24, 0.087, 0.26)
        drum(dark, s * 2.96, 1.38, -1.24, 0.064, 0.073)
        drum(wood, s * 2.73, 1.23, -1.24, 0.11, 0.31)
        for (let j = 0; j < 11; j++)
          b.beam(
            straw,
            [s * 2.73, 1.23, -1.24],
            [s * 2.73 + rng() * 0.2 - 0.1, 1.51 + rng() * 0.08, -1.21 + rng() * 0.11 - 0.08],
            0.016,
          )
      }
    }
  }
  b.finish()
  return {
    scene,
    spawn: [0, d - 1.25],
    free: (x, z) =>
      Math.abs(x) < w - 0.61 &&
      Math.abs(z) < d - 0.69 &&
      !obstacles.some((o) => Math.abs(x - o.x) < o.rx && Math.abs(z - o.z) < o.rz),
    dispose() {
      for (const item of owned) item.dispose()
      scene.traverse((obj) => {
        if (obj.isInstancedMesh) obj.dispose()
      })
      scene.clear()
    },
  }
}
