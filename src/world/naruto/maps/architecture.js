import * as T from 'three'
import { color, geometry, tau } from './build.js'

const roofs = [
  0x3e6571, 0x366463, 0xb5472a, 0xe39137, 0xb85032, 0x465d71, 0x628883, 0xbd7037, 0x486773,
]
const walls = [0xffebc7, 0xffefda, 0xe3b991, 0xfbe1b1, 0xd3dedc, 0xeeb476, 0xd8cdb3]
const timber = 0x69402c
const eave = 0x593325
const iron = 0x43505a
const glass = 0x33404a

// A flared hip or round roof with a raised outer lip. Duplicate square
// corners so that light breaks sharply along the four hips.
const profile = [
  [0.5, 0],
  [0.44, 0.09],
  [0.37, 0.42],
  [0.3, 1],
]
export function roofSeam(beam, tint, x, y, z, dx, dz, h, width) {
  let last
  for (const [radius, lift] of profile) {
    const point = [x + 2 * radius * dx, y + h * lift + 0.022, z + 2 * radius * dz]
    if (last) beam(tint, last, point, width, 'metal')
    last = point
  }
}
function canopy(round) {
  const n = round ? 32 : 4
  const p = [],
    uv = [],
    idx = []
  for (let i = 0; i < n; i++) {
    const start = p.length / 3
    for (const [r, y] of profile) {
      for (let j = i; j <= i + 1; j++) {
        const a = (tau * j) / n + (round ? 0 : Math.PI / 4)
        const R = round ? r : r * Math.SQRT2
        p.push(R * Math.sin(a), y, R * Math.cos(a))
        uv.push(round ? (3.14 * j) / n : j - i, y * 1.25)
      }
    }
    for (let k = start; k < start + 6; k += 2) idx.push(k, k + 1, k + 3, k, k + 3, k + 2)
  }
  return geometry(p, idx, uv)
}

export function architecture(b) {
  const { rng, pick, box, drum, beam, part, shapes } = b
  shapes.round = canopy(true)
  shapes.hip = canopy(false)
  const inks = new Map()
  function paint(
    text,
    x,
    y,
    z,
    width,
    height,
    yaw = 0,
    ink = '#312420',
    back = '#ffe6b0',
    circle = false,
    cloth = false,
  ) {
    const key = text + ink + back + circle + cloth
    if (!inks.has(key)) {
      const c = document.createElement('canvas')
      const vertical = height > width * 1.2
      c.width = vertical ? 160 : 160 * text.length
      c.height = vertical ? 160 * text.length : 160
      const pen = c.getContext('2d')
      pen.fillStyle = back
      if (circle) {
        pen.beginPath()
        pen.arc(80, 80, 80, 0, tau)
        pen.fill()
        pen.lineWidth = 6
        pen.strokeStyle = ink
        pen.stroke()
      } else pen.fillRect(0, 0, c.width, c.height)
      pen.fillStyle = ink
      pen.font = 'bold 128px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
      pen.textBaseline = 'middle'
      pen.textAlign = 'center'
      Array.from(text).forEach((v, i) =>
        pen.fillText(v, 80 + (vertical ? 0 : 160 * i), 85 + (vertical ? 160 * i : 0)),
      )
      // Fine wear breaks up flat painted lettering without using image assets.
      for (let i = 0; i < 2100; i++) {
        pen.fillStyle = i % 3 ? '#39220e16' : '#fffdde19'
        const u = (i * 137.362) % c.width,
          v = (i * 67.411) % c.height
        if (!circle || Math.hypot(u - 80, v - 80) < 78) pen.fillRect(u, v, 1, 1 + (i % 4))
      }
      const map = new T.CanvasTexture(c)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 8
      inks.set(key, new T.MeshLambertMaterial({ map, alphaTest: 0.5 }))
    }
    const material = inks.get(key)
    const panel = new T.PlaneGeometry(width, height, cloth ? 16 : 1, cloth ? 7 : 1)
    if (cloth) {
      const positions = panel.getAttribute('position')
      for (let i = 0; i < positions.count; i++) {
        const u = positions.getX(i),
          v = 0.5 - positions.getY(i) / height
        positions.setZ(i, (0.019 + 0.026 * v) * Math.cos(u * 16 + z) + v * 0.059)
        positions.setY(i, positions.getY(i) - v * 0.027 * Math.cos(4 * u))
      }
      panel.computeVertexNormals()
      material.side = T.DoubleSide
      material.onBeforeCompile = (shader) => {
        shader.uniforms.clock = b.mat.breeze
        shader.vertexShader =
          'uniform float clock;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
           transformed.z+=pow(1.-uv.y,2.)*.056*sin(clock*2.3+modelMatrix[3].z+uv.x*.8);
        `,
          )
      }
    }
    const sign = b.mesh(panel, material, false)
    sign.position.set(x, y, z)
    sign.rotation.y = yaw
    return sign
  }
  function tank(x, y, z, r) {
    drum(0x9ba8a6, x, y + r, z, r, 2 * r, 'metal')
    for (const v of [0.08, 1.5, 1.97]) drum(iron, x, y + v * r, z, r * 1.04, 0.086)
    drum(0xc8c9b4, x, y + 2 * r, z, r * 0.86, 0.16, 'metal')
    drum(iron, x, y + 2 * r + 0.13, z, r * 0.37, 0.14, 'metal')
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8
      part(
        'pipe',
        'metal',
        0x6d7975,
        x + r * Math.cos(a),
        y + r,
        z + r * Math.sin(a),
        0.048,
        1.94 * r,
        0.048,
      )
    }
    beam(iron, [x + r + 0.15, y - 0.6, z], [x + r + 0.15, y + r * 1.6, z], 0.13)
    beam(iron, [x + r + 0.15, y + 1.6 * r, z], [x, y + 1.6 * r, z], 0.13)
  }
  function lantern(x, y, z, s) {
    part('ball', 'paper', 0xff7235, x, y, z, 0.43 * s, 0.65 * s, 0.43 * s)
    for (const i of [-1, 1]) {
      part('pipe', 'plain', 0x38231c, x, y + 0.302 * i * s, z, 0.24 * s, 0.095 * s, 0.24 * s)
      for (const j of [0.09, 0.2]) {
        const d = 0.45 * Math.sqrt(1 - (j / 0.325) ** 2)
        part('drum', 'plain', 0xad391d, x, y + j * i * s, z, d * s, 0.014 * s, d * s)
      }
    }
    beam(0x63251f, [x, y - s * 0.34, z], [x, y - 0.48 * s, z], 0.042 * s)
  }
  function drumRoof(x, y, z, r, h, tint, close) {
    part('round', 'tile', tint, x, y, z, r * 2, h, r * 2)
    drum(eave, x, y - 0.14, z, r, 0.27, 'wood')
    drum(color(tint, 0.7), x, y - 0.01, z, r + 0.045, 0.11)
    if (close) {
      drum(0xffbe65, x, y - 0.09, z, r + 0.05, 0.037)
      for (let i = 0; i < 48; i++) {
        const a = (tau * i) / 48,
          dx = Math.sin(a),
          dz = Math.cos(a)
        roofSeam(beam, color(tint, 1.15), x, y, z, r * dx, r * dz, h, 0.085)
        box(timber, x + (r - 0.55) * dx, y - 0.31, z + (r - 0.55) * dz, 0.18, 0.22, 0.94, 'wood', a)
      }
    }
  }
  function civic() {
    const x = 0,
      z = -66
    drum(0x847661, 0, 0.5, z, 19, 1, 'rock')
    for (let i = 0; i < 6; i++)
      box(0xa59582, 0, 0.09 + i * 0.16, -44 - i * 0.56, 16 - i * 0.42, 0.18, 1, 'rock')
    for (const side of [-1, 1]) {
      const X = side * 18
      box(0xecd2aa, X, 6, z, 16, 12, 17, 'plaster')
      for (const y of [6, 12]) {
        part('hip', 'tile', 0xb84b29, X, y, z, 19, 3.1, 19)
        box(eave, X, y - 0.22, z, 19, 0.44, 19)
        for (let k = -3; k <= 3; k++) box(glass, X + k * 2, y - 2, -57.43, 1.18, 1.84, 0.22)
      }
      tank(X, 14.4, z, 1.6)
    }
    for (const [y, r, h] of [
      [0, 15, 11],
      [11, 12.7, 9],
      [20, 9.8, 6.7],
      [26.7, 5.6, 3.4],
    ]) {
      if (y === 0) {
        const cut = Math.asin(4.06 / r)
        const shell = new T.CylinderGeometry(r, r, h, 58, 1, true, cut, tau - 2 * cut)
        const paint = b.mat.plaster.clone()
        paint.color.setHex(0xc7472d)
        b.mesh(shell, paint).position.set(0, h / 2, z)
        box(0xc7472d, 0, 8.75, -51.34, 8.23, 4.56, 0.61, 'plaster')
        box(0x906d4e, 0, 0.52, -48.8, 14, 1.012, 4.8, 'rock')
      } else drum(0xc7472d, x, y + h / 2, z, r, h, 'plaster')
      drum(0xf3d7aa, x, y + h - 0.95, z, r + 0.07, 1.47)
      drum(0x703022, x, y + h - 1.84, z, r + 0.13, 0.24)
      const count = Math.ceil(r * 2.5)
      for (let i = 0; i < count; i++) {
        const a = (tau * i) / count,
          dx = Math.sin(a),
          dz = Math.cos(a)
        if (y !== 0 || Math.abs(dx) > 0.28 || dz < 0)
          box(0x663120, (r + 0.1) * dx, y + h / 2, z + (r + 0.1) * dz, 0.19, h, 0.2, 'wood', a)
        box(glass, (r + 0.16) * dx, y + h - 1.04, z + (r + 0.16) * dz, 1.28, 0.89, 0.16, 'plain', a)
        box(
          0xdc9853,
          (r + 0.26) * dx,
          y + h - 1.04,
          z + (r + 0.26) * dz,
          0.064,
          0.9,
          0.14,
          'plain',
          a,
        )
      }
      drumRoof(x, y + h, z, r + 2.05, r * 0.25 + 1, y === 11 ? 0xe69b35 : 0xc94221, true)
    }
    for (const side of [-1, 1]) {
      for (const x of [4.45, 6.5]) {
        drum(0xb2301c, x * side, 4, -49, 0.42, 7.1, 'wood')
        drum(0x45484a, x * side, 1.35, -49, 0.56, 0.8)
      }
      lantern(side * 5.5, 6.3, -48, 2.6)
    }
    for (let j = -14; j <= 14; j++) {
      box(0x773325, j * 0.54, 7.15, -49, 0.19, 0.25, 3.82, 'wood')
      if (j % 2 === 0) box(0xffce75, j * 0.54, 7.14, -47.07, 0.16, 0.21, 0.04)
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const az = side * (0.42 + j * 0.153)
        box(
          0x793623,
          Math.sin(az) * 15.1,
          4.98,
          z + Math.cos(az) * 15.1,
          1.65,
          3.8,
          0.22,
          'wood',
          az,
        )
        box(
          0xe3ae63,
          Math.sin(az) * 15.24,
          5.17,
          z + Math.cos(az) * 15.24,
          1.43,
          3.16,
          0.17,
          'plaster',
          az,
        )
        for (const d of [-0.037, 0, 0.037]) {
          box(
            0x793623,
            Math.sin(az + d) * 15.34,
            5.17,
            z + Math.cos(az + d) * 15.34,
            0.136,
            3.16,
            0.17,
            'wood',
            az,
          )
        }
      }
    }
    box(eave, 0, 7.5, -50, 16, 0.52, 6)
    part('hip', 'tile', 0x425663, 0, 7.74, -50, 16, 2.4, 6)
    part('drum', 'metal', 0x673321, 0, 19.6, -51.04, 9.6, 2.84, 9.6, 0, Math.PI / 2)
    // A bolted metal rim stands proud of the painted enamel.
    part('drum', 'metal', 0xb69b74, 0, 19.6, -49.63, 9.94, 0.21, 9.94, 0, Math.PI / 2)
    paint('火', 0, 19.6, -49.51, 9.04, 9.04, 0, '#2e211e', '#d55b41', true)
    for (let j = 0; j < 40; j++) {
      const a = (tau * j) / 40
      part(
        'ball',
        'metal',
        0x534537,
        4.73 * Math.sin(a),
        19.6 + 4.73 * Math.cos(a),
        -49.49,
        0.177,
        0.177,
        0.145,
      )
    }
    // Additional overlapping terracotta rolls on the two largest drums.
    for (const [y, r, h] of [
      [11, 17.05, 4.75],
      [20, 14.75, 4.175],
    ]) {
      for (let i = 0; i < 144; i++) {
        if (i % 3 === 0) continue
        const a = (i * tau) / 144
        roofSeam(
          beam,
          [0xbb532c, 0xd8713b, 0x994528, 0xbf6438][i % 4],
          0,
          y,
          z,
          r * Math.sin(a),
          r * Math.cos(a),
          h,
          0.153,
        )
      }
    }
    drum(0xdd943b, 0, 32, z, 1.8, 1.15, 'metal')
    for (const side of [-1, 1]) {
      const X = side * 6.3
      for (const k of [0, 1]) {
        const px = X + side * k * 2.11,
          pz = z - 1.6 + k * 5.4,
          top = 34 - 3.7 * k
        drum(0xb1a496, px, top - 5, pz, 0.67, 10, 'metal')
        for (let h = 0; h < 9; h += 2) drum(iron, px, top - h, pz, 0.71, 0.102, 'metal')
        drum(0x352e29, px, top + 0.1, pz, 0.6, 0.18)
        drum(iron, px, top + 0.24, pz, 0.801, 0.152, 'metal')
      }
    }
  }
  function district({ x, z, round, height, w }) {
    const close = Math.abs(x) < 68 || height > 12
    const h = height,
      r = w / 2
    const roof = pick(roofs),
      wall = pick(walls)
    const layers = close ? 3 : 2
    if (round) {
      for (let j = 0; j < layers; j++) {
        const R = r * (1 - j * 0.13),
          H = h / layers,
          y = j * H
        drum(wall, x, y + H * 0.5, z, R, H, 'plaster')
        drumRoof(x, y + H, z, R + 0.76, 1.3 + r * 0.23, roof, false)
        drum(eave, x, y + H - 0.43, z, R + 0.06, 0.43)
        for (let k = 0; k < (close ? 13 : 8); k++) {
          const a = (tau * k) / (close ? 13 : 8),
            dx = Math.sin(a),
            dz = Math.cos(a)
          box(glass, x + dx * R, y + H - 0.99, z + dz * R, 0.85, 1.14, 0.15, 'plain', a)
          if (close) {
            box(timber, x + dx * R, y + H - 1.61, z + dz * R, 1.07, 0.14, 0.4, 'plain', a)
            box(
              0xd4b78f,
              x + dx * (R + 0.086),
              y + H - 1,
              z + dz * (R + 0.086),
              0.059,
              1.17,
              0.062,
              'plain',
              a,
            )
            box(
              0x916448,
              x + dx * (R + 0.086),
              y + H - 1.16,
              z + dz * (R + 0.086),
              0.89,
              0.053,
              0.062,
              'plain',
              a,
            )
          }
        }
      }
      drum(wall, x, h + 1.03, z, r * 0.53, 2.22, 'plaster')
      drum(iron, x, h + 2.2, z, r * 0.56, 0.19)
      if (close) {
        for (let i = 0; i < 20; i++) {
          const a = (tau * i) / 20,
            dx = Math.sin(a),
            dz = Math.cos(a)
          const X = x + dx * r * 0.53,
            Z = z + dz * r * 0.53
          box(iron, X, h + 2.58, Z, 0.039, 0.84, 0.039)
          for (const y of [2.58, 2.94]) box(iron, X, h + y, Z, 0.17 * r, 0.046, 0.045, 'plain', a)
          if (i % 2 === 0) {
            box(glass, X, h + 1.8, Z, 0.62, 0.53, 0.18, 'plain', a)
            box(0xca9863, X + 0.105 * dx, h + 1.8, Z + 0.105 * dz, 0.047, 0.51, 0.08, 'plain', a)
          }
        }
        for (let j = 0; j < layers; j++) {
          const R = r * (1 - j * 0.13),
            H = h / layers
          for (let i = 0; i < 32; i++) {
            const a = (tau * i) / 32,
              dx = Math.sin(a),
              dz = Math.cos(a)
            const y = H * (j + 1),
              L = R + 0.77
            roofSeam(beam, color(roof, 0.78), x, y, z, dx * L, dz * L, 1.3 + r * 0.23, 0.056)
            box(
              timber,
              x + dx * (L - 0.31),
              y - 0.3,
              z + dz * (L - 0.31),
              0.11,
              0.151,
              0.58,
              'wood',
              a,
            )
          }
        }
      }
    } else {
      box(wall, x, h / 2, z, r * 2, h, r * 1.85, 'plaster')
      box(eave, x, h - 0.24, z, r * 2 + 0.98, 0.53, r * 1.85 + 1.1)
      part('hip', 'tile', roof, x, h, z, r * 2 + 1.3, r * 0.54, r * 1.85 + 1.35)
      box(color(roof, 0.84), x, h + r * 0.54, z, r * 1.27, 0.26, r * 1.21, 'tile')
      for (const sign of [-1, 1]) {
        for (let j = -1; j <= 1; j++) {
          box(glass, x + r * 0.56 * j, h - 1.67, z - sign * r * 0.927, 1.27, 1.38, 0.13)
          box(glass, x + sign * r, h - 1.49, z + j * r * 0.56, 0.16, 1.22, 1.34)
          box(timber, x + sign * r, h - 2.2, z + j * r * 0.56, 0.39, 0.157, 1.57)
          box(timber, x + sign * (r + 0.11), h - 1.48, z + j * r * 0.56, 0.05, 1.19, 0.078)
          box(timber, x + r * 0.56 * j, h - 1.68, z - sign * (r * 0.927 + 0.107), 0.078, 1.35, 0.06)
        }
        box(timber, x + sign * r, 1.7, z, 0.204, 3.5, r * 1.871, 'wood')
        box(wall, x + sign * (r + 0.116), 2.16, z, 0.09, 1.7, r * 1.76, 'plaster')
        for (let j = -3; j <= 3; j++)
          box(eave, x + sign * (r + 0.175), 2, z + j * r * 0.262, 0.154, 3.95, 0.15, 'wood')
      }
      if (close) {
        for (const dx of [-1, 1])
          for (const dz of [-1, 1]) {
            box(eave, x + dx * r, h * 0.5, z + dz * r * 0.926, 0.15, h, 0.15, 'wood')
            roofSeam(
              beam,
              color(roof, 0.67),
              x,
              h,
              z,
              dx * (r + 0.65),
              dz * (r * 0.925 + 0.675),
              r * 0.54,
              0.14,
            )
          }
        for (let i = -6; i <= 6; i++)
          box(timber, x + i * r * 0.17, h - 0.53, z + r * 0.925, 0.17, 0.23, 0.9, 'wood')
      }
      {
        for (let y = h - 1.49; y > 3.5; y -= 2.76) {
          box(eave, x, y - 0.91, z, r * 2 + 0.3, 0.18, r * 1.85 + 0.31)
          for (let k = -1; k <= 1; k++) {
            if (y < h - 2) box(glass, x + k * r * 0.58, y, z + r * 0.93, 1.28, 1.28, 0.14)
            if (close) {
              if (y < h - 2 && y > 4.8)
                box(glass, x - Math.sign(x) * r, y, z + k * r * 0.56, 0.16, 1.25, 1.32)
              box(timber, x + k * r * 0.58, y - 0.68, z + r * 0.93, 1.7, 0.16, 0.54)
              for (const u of [-0.45, 0, 0.45])
                box(0xaf8155, x + k * r * 0.58 + u, y, z + r * 0.93 + 0.09, 0.065, 1.25, 0.059)
            }
          }
        }
      }
    }
    if (rng() > 0.56) tank(x + 0.71, h + (round ? 2.3 : r * 0.54), z, 0.6 + rng() * 0.64)
    if (rng() > 0.35)
      for (let k = 0; k < 2; k++) {
        const X = x + k * 0.54 - 1,
          H = h + 3 + rng() * 2
        part('pipe', 'metal', iron, X, H - 2, z - 0.9, 0.35, 4, 0.35)
        part('pipe', 'plain', 0x292735, X, H, z - 0.9, 0.49, 0.22, 0.49)
      }
  }
  for (let j = -20; j <= 20; j++) {
    if (!j) continue
    box(0xc69b73, j * 14, 4.1, 54, 14, 8.2, 1, 'plaster')
    box(0x454643, j * 14, 8.27, 54, 14, 0.5, 1.3)
  }

  civic()
  return { lantern, paint, tank, district, drumRoof }
}

export function gate(b, { paint, lantern }) {
  const { box, part, beam } = b
  const red = 0xb83e24
  for (const side of [-1, 1]) {
    const x = side * 7.2
    box(red, x, 5.5, 54, 1.86, 11, 2.5, 'wood')
    for (let i = 0; i < 6; i++) {
      box(0x72412a, x, 9.54 + i * 0.24, 54, 2.4 + i * 0.43, 0.18, 2.97 + i * 0.38, 'wood')
    }
    for (let i = 0; i < 12; i++) {
      const X = side * (8.6 + i * 0.75)
      box(0x9e6a43, X, 4, 54.52, 0.17, 8.08, 0.14, 'wood')
      box(0x655d52, X, 1, 54.67, 0.74, 2, 0.31, 'rock')
    }
    box(iron, x, 1, 54, 2.18, 2, 2.79, 'rock')
    for (const y of [2, 8.6, 10.7]) box(iron, x, y, 54, 2.04, 0.32, 2.66, 'metal')
    beam(eave, [x, 8, 54], [x * 0.58, 10.6, 54], 0.45, 'wood')
    lantern(x, 8.1, 55.9, 2.32)
    lantern(x, 8.1, 52, 2.32)
  }
  box(red, 0, 10.65, 54, 20, 1.66, 2.5, 'wood')
  box(eave, 0, 11.6, 54, 22, 0.48, 5.6, 'wood')
  part('hip', 'tile', 0x356360, 0, 11.83, 54, 22, 2.8, 5.65)
  box(0x2a504d, 0, 14.6, 54, 13.27, 0.2, 3.47)
  for (let j = -20; j <= 20; j++) box(timber, j * 0.51, 11.31, 54, 0.2, 0.24, 5.42, 'wood')
  for (const sign of [-1, 1]) {
    box(iron, 0, 10.45, 54 + sign * 1.36, 5, 1.84, 0.28)
    paint(
      '木ノ葉',
      0,
      10.45,
      54 + sign * 1.51,
      4.6,
      1.55,
      sign === 1 ? 0 : Math.PI,
      '#ffe1a3',
      '#49362a',
    )
  }
}
