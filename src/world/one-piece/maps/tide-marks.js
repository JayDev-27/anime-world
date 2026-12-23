import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { random } from '../../../shared/math.js'
import { clearOfBridges, crossings } from './route.js'

// One metre is one scene unit. Project the grain across both faces of a
// corner so a tide line turns around the pier without a UV seam.
function wetStone() {
  const material = new T.MeshLambertNodeMaterial()
  material.colorNode = N.Fn(() => {
    const p = N.positionWorld
    const face = N.attribute('finish', 'vec4')
    const st = N.vec2(p.z.add(p.x.mul(0.91)), p.y)
    const patch = N.mx_noise_float(st.mul(N.vec2(0.86, 1.83))).toVar()
    const rind = N.mx_noise_float(st.mul(N.vec2(5.4, 8.9))).toVar()
    const streak = N.mx_noise_float(st.mul(N.vec2(14, 1.58))).toVar()
    const close = N.oneMinus(N.smoothstep(0.012, 0.043, N.length(N.fwidth(st))))
    const pores = N.mx_noise_float(st.mul(64)).mul(close).toVar()
    const rough = patch.mul(0.21).add(rind.mul(0.15)).add(pores.mul(0.2)).toVar()
    const height = p.y.add(patch.mul(0.27)).add(rind.mul(0.085)).add(pores.mul(0.06)).toVar()
    const wet = N.oneMinus(N.smoothstep(0.28, 0.82, height.add(streak.mul(0.25))))
    const bloom = N.smoothstep(-0.22, 0.32, rind.add(patch.mul(0.83)).add(pores.mul(0.6)))
    const algae = N.oneMinus(N.smoothstep(0.11, 0.48, height)).mul(N.mix(0.54, 1, bloom))
    const tide = N.mix(N.vec3(0.014, 0.061, 0.054), N.vec3(0.15, 0.23, 0.063), bloom)
    const stone = face.rgb.mul(N.add(1, rough).add(streak.mul(0.061))).toVar()
    stone.mulAssign(N.mix(N.vec3(1), N.vec3(0.32, 0.41, 0.46), wet))
    stone.assign(N.mix(stone, tide.mul(N.add(0.78, rough)), algae))
    const crust = N.oneMinus(N.smoothstep(0.009, 0.069, N.abs(height.sub(0.52))))
    stone.addAssign(N.vec3(0.18, 0.155, 0.101).mul(crust).mul(bloom).mul(0.71))
    // Downward streaks and dimmer joints under the coping and arch.
    stone.mulAssign(N.mix(0.79, 1, N.smoothstep(-0.64, -0.23, streak.add(rough))))
    const span = N.min(N.abs(p.z.sub(5)), N.min(N.abs(p.z.sub(38)), N.abs(p.z.sub(69))))
    const shelter = N.mix(0.68, 1, N.smoothstep(2.68, 4.4, span))
    const submerged = N.mix(N.vec3(0.38, 0.72, 0.64), N.vec3(1), N.smoothstep(-0.24, 0.16, p.y))
    return N.mix(face.rgb, stone, face.w).mul(shelter).mul(submerged)
  })()
  return material
}

// The veneer and fittings use one static indexed buffer. The perimeter
// loops run counterclockwise as seen from the canal.
function masonry(rng) {
  const vertices = [],
    finish = [],
    indices = []
  const tint = new T.Color()
  function vertex(x, y, z, color, value, porous = 1) {
    vertices.push(x, y, z)
    tint.setHex(color)
    finish.push(tint.r * value, tint.g * value, tint.b * value, porous)
    return vertices.length / 3 - 1
  }
  function connect(start, count) {
    for (let i = 0; i < count; i++) {
      const a = start + i,
        b = start + ((i + 1) % count)
      indices.push(a, b, b + count, a, b + count, a + count)
    }
  }
  function block(x, y, z, nx, nz, width, height, depth, color, bevel = 0.024, porous = 1) {
    const u = width / 2,
      v = height / 2
    const corners = Array.from({ length: 4 }, () => bevel * (0.5 + 1.64 * rng()))
    const start = vertices.length / 3
    for (const front of [false, true]) {
      const a = u - (front ? bevel : 0),
        b = v - (front ? bevel : 0)
      const [l, r, s, t] = corners
      for (const [across, up] of [
        [-a + l, -b],
        [a - r, -b],
        [a, -b + r],
        [a, b - s],
        [a - s, b],
        [-a + t, b],
        [-a, b - t],
        [-a, -b + l],
      ]) {
        const d = front ? depth : 0
        vertex(
          x + across * nz + nx * d,
          y + up,
          z - across * nx + nz * d,
          color,
          front ? 1 : 0.43,
          porous,
        )
      }
    }
    connect(start, 8)
    for (let i = 1; i < 7; i++) indices.push(start + 8, start + 8 + i, start + 9 + i)
  }
  // Raised rims around the existing timber piles. The largest collar is
  // inside the bridge foot clearance of |x| >= 8.985.
  function collar(x, z, y, height, color, porous) {
    const start = vertices.length / 3
    for (const [dy, r, shade] of [
      [0, 0.201, 0.52],
      [0.009, 0.214, 1],
      [height - 0.009, 0.214, 1],
      [height, 0.201, 1.24],
    ]) {
      for (let j = 0; j < 20; j++) {
        const a = (j * Math.PI) / 10
        vertex(x + r * Math.sin(a), y + dy, z + r * Math.cos(a), color, shade, porous)
      }
    }
    for (let j = 0; j < 3; j++) connect(start + j * 20, 20)
  }
  function mesh() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('finish', new T.Float32BufferAttribute(finish, 4))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    const wall = new T.Mesh(geometry, wetStone())
    wall.name = 'Grand Canal · salt-worn masonry'
    wall.receiveShadow = true
    return wall
  }
  return { block, collar, mesh }
}

// Fluted limestone cups with a chalk lip and a recessed, dark interior.
// The same little shell can grow in a seam or attach to a timber.
function shellShape() {
  const position = [],
    color = [],
    indices = []
  for (const [radius, depth, tone] of [
    [1, -0.13, 0.42],
    [0.61, 0.62, 0.94],
    [0.38, 0.67, 1.15],
    [0.29, 0.19, 0.085],
  ]) {
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? radius : radius * 0.82,
        a = (i * Math.PI) / 4
      position.push(Math.cos(a) * r, Math.sin(a) * r, depth)
      color.push(tone, tone, tone)
      const j = position.length / 3 - 1,
        k = i === 7 ? j - 7 : j + 1
      if (j >= 8) indices.push(j - 8, k - 8, k, j - 8, k, j)
    }
  }
  for (let i = 1; i < 7; i++) indices.push(24, 24 + i, 25 + i)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function tideMarks(parent) {
  const rng = random(57207)
  const { block, collar, mesh } = masonry(rng)
  const deposits = []
  function colony(x, y, z, nx, nz, count) {
    for (let i = 0; i < count; i++) {
      const a = i * 2.4,
        r = 0.058 * Math.sqrt(i)
      const u = Math.cos(a) * r,
        v = Math.sin(a) * r * 0.67
      const size = 0.019 + rng() * 0.024
      deposits.push({ x: x + nz * u, y: y + v, z: z - nx * u, yaw: Math.atan2(nx, nz), size })
    }
  }
  const limestone = [0xcbb493, 0xd5b692, 0xb9a68d, 0xe3c59e, 0xdac6a9]
  for (const side of [-1, 1]) {
    const nx = -side
    // Follow the half-course offset and changing backing thickness in city().
    for (let row = 0; row < 5; row++) {
      for (let j = 0; j < 50; j++) {
        const z = -1 + j * 1.56 + 0.78 * (row % 2)
        const bottom = row === 0 ? -0.32 : 0.053 + row * 0.476
        const top = Math.min(2.18, 0.507 + row * 0.476)
        const face = 10 - (0.08 + 0.01 * (j % 3))
        const depth = 0.044 + rng() * 0.021
        block(
          side * (face + 0.009),
          (top + bottom) / 2,
          z,
          nx,
          0,
          1.538,
          top - bottom,
          depth,
          limestone[Math.floor(rng() * limestone.length)],
          0.018 + rng() * 0.014,
        )
        if (!row && rng() < 0.47 && z > 0 && z < 76) {
          colony(
            side * (face + 0.009 - depth),
            0.12 + rng() * 0.21,
            z + 0.72 * rng() - 0.36,
            nx,
            0,
            4 + Math.floor(rng() * 6),
          )
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      const z = 2 + i * 10
      block(side * 9.78, 0.51, z, nx, 0, 0.81, 1.53, 0.056, 0xab8e71)
      block(side * 9.78, 1.683, z, nx, 0, 0.81, 0.788, 0.053, 0xb7a188)
      // A blackened backplate behind the existing bronze mooring eye.
      block(side * 9.736, 1.706, z, nx, 0, 0.398, 0.49, 0.028, 0x355051, 0.017, 0)
      for (const u of [-1, 1])
        for (const v of [-1, 1])
          block(
            side * 9.71,
            1.706 + v * 0.187,
            z + u * 0.139,
            nx,
            0,
            0.048,
            0.048,
            0.022,
            0xc19554,
            0.006,
            0,
          )
      colony(side * 9.724, 0.14 + rng() * 0.13, z - 0.15, nx, 0, 8)
    }
    for (let j = 0; j < 65; j += 6) {
      const z = -1.3 + j * 1.21,
        x = side * 9.2
      if (!clearOfBridges(z)) continue
      collar(x, z, -0.21, 0.68, 0x70412f, 1)
      collar(x, z, 0.45, 0.094, 0x263d41, 0)
      collar(x, z, 0.542, 0.032, 0xb88748, 0)
      if (j % 12 === 0)
        for (let i = 0; i < 4; i++) collar(x, z, 1.13 + 0.041 * i, 0.041, 0xb79362, 0)
    }
    for (const z of crossings)
      for (const direction of [-1, 1]) {
        const center = z + direction * 2.99
        // Keep the cutwater behind the original 0.99 m moulding. Dress its
        // end faces with separate courses and let the pale stringers show.
        for (let j = 0; j < 5; j++) {
          const bottom = j === 0 ? -0.22 : 0.44 + (j - 1) * 0.43,
            top = 0.36 + j * 0.43
          const y = (top + bottom) / 2
          block(side * 8.997, y, center, nx, 0, 0.855, top - bottom, 0.01, 0xb38c6b, 0.013)
          for (const sign of [-1, 1]) {
            const face = center + sign * 0.422
            block(side * 9.48, y, face, 0, sign, 0.976, top - bottom, 0.049, 0xc8a47e, 0.02)
            if (!j) colony(side * 9.38, 0.124, face + sign * 0.049, 0, sign, 8)
          }
        }
      }
  }
  const wall = mesh()
  const shells = new T.InstancedMesh(
    shellShape(),
    new T.MeshLambertNodeMaterial({ vertexColors: true }),
    deposits.length,
  )
  const transform = new T.Object3D(),
    tone = new T.Color()
  deposits.forEach(({ x, y, z, yaw, size }, i) => {
    transform.position.set(x, y, z)
    transform.rotation.set(0, yaw, rng() * Math.PI, 'YXZ')
    transform.scale.set(size, size * (0.71 + rng() * 0.41), size)
    transform.updateMatrix()
    shells.setMatrixAt(i, transform.matrix)
    shells.setColorAt(i, tone.setHex(i % 4 === 0 ? 0x647772 : i % 3 === 0 ? 0xe4cd9f : 0xada587))
  })
  shells.name = 'Grand Canal · barnacles'
  shells.receiveShadow = true
  parent.add(wall, shells)
  return (camera, mirror = false) => {
    const range = wall.geometry.boundingBox.distanceToPoint(camera.position)
    wall.visible = range < (mirror ? 34 : 85)
    shells.visible = !mirror && range < 20
  }
}
