import { pace } from './pace.js'
import * as T from 'three/webgpu'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import {
  attribute,
  cos,
  Fn,
  pass,
  toneMapping,
  mix,
  positionGeometry,
  positionLocal,
  positionWorld,
  sin,
  smoothstep,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { lookout } from './lookout.ts'
import type { travelerAvatar } from '../shared/traveler.js'
import { cypress, ivySprig, swifts, watchtower } from './headland.ts'
import { device } from '../render/device.ts'
import { meadowLight } from '../render/air.js'
import { random } from '../shared/math.js'
import { fbm, noise, surface } from '../shared/surface.js'

// A remote sea passage. Everything in the title tableau is real geometry except
// the clouds and sun, integrated along the view direction by the sky material.
export async function meadow(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  steady: () => boolean,
) {
  const renderer = await device(canvas)
  if (signal.aborted) {
    renderer.dispose()
    return
  }
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(46, 1, 0.08, 650)
  camera.position.set(0, 3.65, 8)
  camera.lookAt(0, 3.32, 0)
  const rng = random(31290)
  const time = uniform(0)
  const clouds = surface('sky')
  const sun = new T.DirectionalLight(0xfff1c4, 2.55)
  sun.position.set(-6, 10, -3)
  sun.target.position.set(0, 1.7, 1.1)
  renderer.shadowMap.enabled = true
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 0.5, far: 25 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.003
  sun.shadow.bias = -0.00018
  sun.shadow.radius = 2
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  scene.add(sun.target, sun, new T.HemisphereLight(0xfff9ff, 0x8f96d2, 1.98))
  scene.fog = new T.FogExp2(0xacdcff, 0.0086)
  function mesh(g: T.BufferGeometry, m: T.Material, group: T.Object3D = scene) {
    const object = new T.Mesh(g, m)
    group.add(object)
    return object
  }
  const sky = new T.MeshBasicNodeMaterial({ side: T.BackSide, depthWrite: false, fog: false })
  sky.colorNode = Fn(() => {
    const d = positionGeometry.normalize()
    const h = d.y.max(0)
    const base = mix(vec3(0.52, 0.92, 1.26), vec3(0.009, 0.14, 0.62), h.mul(-10).exp().oneMinus())
    const p = d.xz
      .div(h.add(0.125))
      .mul(0.115)
      .add(vec2(time.mul(0.0014), 0.04))
    const field = texture(clouds, p).r
    const whorl = texture(clouds, p.mul(2.7).add(time.mul(0.0005))).r
    const form = field
      .add(whorl.mul(0.24))
      .add(texture(clouds, p.mul(11)).r.mul(0.085))
      .add(d.x.abs().mul(0.085))
      .sub(smoothstep(0.08, 0.34, h).mul(0.09))
    const occlusion = texture(clouds, p.add(vec2(0.014, 0.003))).r
    const edge = field
      .sub(occlusion)
      .mul(3.85)
      .add(form.mul(0.6))
      .add(whorl.sub(0.5).mul(0.38))
      .clamp()
    const cloud = mix(
      vec3(0.32, 0.53, 0.91),
      vec3(1.38, 1.3, 1.24),
      smoothstep(0.1, 0.74, edge),
    ).add(smoothstep(0.72, 0.82, form).mul(0.17))
    // Billowing banks around the shoulders of the title. Different flow
    // speeds keep the rippled silver lining separate from the high cloud.
    const view = d.xy.div(d.z.negate().max(0.2))
    const coast = view.x.abs()
    const drift = view.mul(vec2(0.76, 1.1)).add(vec2(time.mul(0.0017), 0.263))
    const body = texture(clouds, drift).r
    const curl = texture(clouds, drift.mul(3.8).add(vec2(0.4, time.mul(0.0021)))).r
    const foam = texture(clouds, drift.mul(13.9)).r
    const rim = body.sub(texture(clouds, drift.add(vec2(-0.015, 0.028))).r)
    const stack = body
      .add(curl.mul(0.42))
      .add(foam.mul(0.19))
      .add(smoothstep(0.22, 0.78, coast).mul(0.23))
      .sub(view.y.mul(0.47))
    const front = smoothstep(0.928, 0.99, stack)
      .mul(smoothstep(0.013, 0.073, view.y))
      .mul(smoothstep(0.12, 0.43, coast).mul(0.69).add(0.31))
    const billow = mix(
      vec3(0.38, 0.62, 0.91),
      vec3(1.26, 1.31, 1.31),
      smoothstep(-0.06, 0.16, rim.add(curl.sub(0.4).mul(0.18))),
    ).add(vec3(0.39, 0.35, 0.27).mul(smoothstep(0.961, 1.012, stack).oneMinus()))
    const light = d.dot(vec3(-0.49, 0.32, -1).normalize()).max(0)
    const gap = smoothstep(0.06, 0.45, coast).mul(0.74).add(0.26)
    return mix(
      mix(
        base,
        cloud,
        smoothstep(0.686, 0.737, form)
          .mul(smoothstep(0.01, 0.078, h))
          .mul(gap),
      ),
      billow,
      front,
    ).add(vec3(1, 0.88, 0.65).mul(light.pow(32).mul(0.28).add(light.pow(700).mul(0.88))))
  })()
  mesh(new T.SphereGeometry(460, 48, 32), sky)
  // Each low cape has its own grassy crown, broken stone face and surf.
  const capes = [
    [-21, -29, 14, 9, 5.9],
    [27, -43, 23, 10, 6.1],
    [-8, -58, 15, 8, 4.1],
    [49, -76, 36, 8, 6.2],
    [-47, -88, 31, 12, 5.2],
  ]
  const sea = new T.MeshBasicNodeMaterial()
  sea.colorNode = Fn(() => {
    const p = positionWorld.xz
    const chop = texture(clouds, p.mul(vec2(0.016, 0.18)).add(time.mul(0.017))).r
    const layer = texture(clouds, p.mul(vec2(0.032, 0.057)).sub(vec2(time.mul(0.008), 0))).r
    const glint = smoothstep(0.698, 0.776, chop.add(layer.sub(0.38).mul(0.14)))
      .add(smoothstep(0.62, 0.78, chop).mul(0.18))
      .mul(smoothstep(46, 92, p.y.negate()).oneMinus())
      .mul(smoothstep(0, 23, p.x.negate()).add(0.4))
    const shallows = vec3(0).toVar()
    for (const [x, z, w, d] of capes) {
      const radius = p.sub(vec2(x, z)).div(vec2(w, d)).length().add(layer.sub(0.5).mul(0.23))
      const beach = smoothstep(0.91, 1.3, radius).oneMinus()
      const foam = smoothstep(0, 0.07, radius.sub(0.92).sub(chop.mul(0.091)).abs()).oneMinus()
      shallows.addAssign(beach.mul(vec3(0.012, 0.36, 0.17)).add(vec3(0.63, 0.84, 0.75).mul(foam)))
    }
    return mix(vec3(0.017, 0.45, 0.67), vec3(0.024, 0.19, 0.49), smoothstep(10, 90, p.y.negate()))
      .add(shallows)
      .mul(layer.mul(0.32).add(0.86))
      .add(vec3(0.54, 0.89, 0.99).mul(glint))
  })()
  const water = mesh(new T.PlaneGeometry(800, 800), sea)
  water.rotation.x = -Math.PI / 2
  water.position.y = -5
  const ground = new T.MeshLambertNodeMaterial({ vertexColors: true, side: T.DoubleSide })
  const slopeUV = positionWorld.xz.add(positionWorld.y.mul(vec2(0.31, -0.32)))
  const wash = texture(clouds, slopeUV.mul(0.052)).r
  const fleck = texture(clouds, slopeUV.mul(0.32)).r
  ground.colorNode = vec3(0.68, 0.76, 0.89)
    .add(smoothstep(0.32, 0.58, wash).mul(vec3(0.36, 0.32, 0.15)))
    .add(fleck.mul(0.34))
  const rock = new T.MeshLambertNodeMaterial({ vertexColors: true, flatShading: true })
  const stoneUV = positionWorld.xy.add(positionWorld.z.mul(0.36))
  const fissure = texture(clouds, stoneUV.mul(vec2(0.16, 0.05))).r
  const stain = texture(clouds, stoneUV.mul(0.64)).r
  rock.colorNode = mix(
    vec3(0.64, 0.71, 0.8),
    vec3(1.13, 1.12, 0.96),
    smoothstep(0.26, 0.72, fissure),
  ).mul(stain.mul(0.58).add(0.69))
  const color = new T.Color()
  // Shoreline terraces and stacked mountain ridges open towards the centre.
  function terrain(
    w: number,
    depth: number,
    sx: number,
    sz: number,
    height: (x: number, z: number) => number,
    paint: (x: number, y: number, z: number, slope: number) => T.Color,
  ) {
    const g = new T.PlaneGeometry(w, depth, sx, sz).rotateX(-Math.PI / 2)
    const pos = g.getAttribute('position')
    for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)))
    g.computeVertexNormals()
    const normals = g.getAttribute('normal')
    const colors = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++)
      paint(pos.getX(i), pos.getY(i), pos.getZ(i), normals.getY(i)).toArray(colors, i * 3)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    return mesh(g, ground)
  }
  for (let i = 0; i < 4; i++) {
    const z0 = -24 - 25 * i
    const side = i % 2 ? 1 : -1
    const mountain = terrain(
      246,
      32,
      360,
      54,
      (x, z) => {
        const ridge = Math.max(0, 1 - Math.abs(z) * 0.071)
        const fall = T.MathUtils.smoothstep(Math.abs(x - 6 * side), 8 + i * 6, 42 + i * 10)
        const cliffs = fbm(x * 0.105 + i * 44, z * 0.088)
        return (
          -8 + ridge ** 0.64 * (2.1 + fall * (6 + i * 3 + cliffs * (16 + 5 * i))) + 1.43 * cliffs
        )
      },
      (x, y, z, slope) => {
        const sunny = noise(x * 0.23, z * 0.19) + 0.23 * fbm(x * 0.7, z * 0.9)
        return color
          .setHex(slope < 0.55 ? 0x536382 : 0x24755c)
          .lerp(new T.Color(slope < 0.55 ? 0xa9ab8c : 0xb3d844), sunny * 0.72)
          .multiplyScalar(0.8 + 0.3 * noise(x, z))
      },
    )
    mountain.position.z = z0
  }
  const headlandTint = new T.Color()
  const crown = (x: number, z: number, w: number, d: number, rise: number, offset: number) => {
    const radius = Math.hypot(x / w, z / d)
    const ledge = radius + 0.22 * (fbm((x + offset) * 0.45, z * 0.26) - 0.5)
    const coast = T.MathUtils.smoothstep(ledge, 0.68, 1.03)
    return (
      -6.3 +
      (1 - coast) * (rise + 2.5 * fbm(x * 0.16, z * 0.25) + 0.55 * noise(x * 0.61, z * 0.57)) +
      Math.sin(ledge * 34) * 0.18 * coast
    )
  }
  for (const [x, z, w, d, h] of capes) {
    const shore = terrain(
      2.38 * w,
      2.38 * d,
      145,
      81,
      (u, v) => crown(u, v, w, d, h, z),
      (u, y, v, slope) => {
        const seam = Math.sin(y * 6 + noise(u * 0.58, v * 0.36) * 2.1)
        const speckle = 0.19 + 0.65 * fbm(u * 0.41, v * 0.57) + 0.095 * seam
        const top = slope > 0.7 && y > -4.2
        return color
          .setHex(top ? 0x26735a : 0x354366)
          .lerp(headlandTint.setHex(top ? 0xcad749 : 0xc7bd9e), speckle)
          .multiplyScalar(0.85 + 0.28 * noise(u, v))
      },
    )
    shore.position.set(x, 0, z)
  }
  // A narrow stream follows the cap, breaks over the lip and fans out
  // on the sea. The UVs run with the falling water rather than world Y.
  const cascade = new T.MeshBasicNodeMaterial({ side: T.DoubleSide })
  cascade.colorNode = Fn(() => {
    const flow = uv()
    const ribbon = texture(clouds, flow.mul(vec2(1.32, 0.43)).add(vec2(0, time.mul(-0.43)))).r
    const wave = texture(clouds, flow.mul(vec2(3.91, 0.17)).sub(vec2(0, time.mul(0.34)))).r
    const edge = smoothstep(0.29, 0.5, flow.x.sub(0.5).abs())
    const froth = smoothstep(0.69, 0.84, flow.y).mul(smoothstep(0.89, 1, flow.y).oneMinus())
    const streak = smoothstep(0.46, 0.77, ribbon.mul(0.76).add(wave.mul(0.32)))
    return mix(
      vec3(0.09, 0.51, 0.67),
      vec3(1.24, 1.45, 1.46),
      streak.add(froth.mul(0.64)).add(edge.mul(0.27)).clamp(),
    )
  })()
  for (const [width, at] of [
    [0.68, 11.72],
    [0.14, 13.16],
  ]) {
    const segments = 24,
      steps = 84
    const g = new T.PlaneGeometry(2, 1, segments, steps)
    const position = g.getAttribute('position'),
      coords = g.getAttribute('uv')
    for (let i = 0; i < position.count; i++) {
      const t = Math.floor(i / (segments + 1)) / steps,
        u = (i % (segments + 1)) / segments
      const sheet = Math.sin(t * 5.8) * 0.17
      const x = at + sheet + (2 * u - 1) * width * (0.7 + 0.36 * t + 2.2 * t ** 9)
      const z = -43.5 + t * 10.15
      const y = Math.max(-4.965 + u * 0.016, crown(x - 27, z + 43, 23, 10, 6.1, -43) + 0.29)
      position.setXYZ(i, x, y, z)
      coords.setXY(i, u, t)
    }
    mesh(g, cascade)
  }
  // Broken, ivy-capped arch. Each stone has a distinct keystone profile.
  const ruin = new T.Group()
  scene.add(ruin)
  const stones: T.BufferGeometry[] = []
  function stone(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll: number,
    tint: number,
  ) {
    const g = new T.BoxGeometry(w, h, d, 2, 2, 2)
    const a = g.getAttribute('position')
    const rgb = new Float32Array(a.count * 3)
    for (let i = 0; i < a.count; i++) {
      const n = noise(a.getX(i) * 2 + x, a.getY(i) + y + a.getZ(i))
      a.setXYZ(i, a.getX(i) + 0.15 * n, a.getY(i) + 0.18 * n, a.getZ(i) + 0.26 * n)
      color
        .setHex(tint)
        .multiplyScalar(0.68 + 0.48 * n)
        .toArray(rgb, i * 3)
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    g.rotateZ(roll).translate(x, y, z)
    stones.push(g)
  }
  for (const sign of [-1, 1])
    for (let i = 0; i < 9; i++) {
      stone(
        sign * (6.95 + 0.07 * (9 - i)),
        i * 1.12 - 5,
        0,
        2.55 - 0.06 * i,
        1.13,
        3.25,
        sign * 0.022,
        i === 8 ? 0x65737c : 0x95a3a1,
      )
    }
  for (let i = 0; i < 21; i++) {
    const a = (Math.PI * (i + 0.5)) / 21,
      x = 6.97 * Math.cos(a),
      y = 4.5 + 6.97 * Math.sin(a)
    stone(x, y, 0, 1.19, 1.98 + rng() * 0.47, 3.1 + rng() * 0.22, a - Math.PI / 2, 0xa5a69c)
    if (i > 3 && i < 17) stone(x, y + 1, 0, 1.55, 0.43, 3.45, a - Math.PI / 2, 0x759f40)
  }
  mesh(mergeGeometries(stones), rock, ruin)
  stones.forEach((g) => g.dispose())
  ruin.position.set(-16, 0, -26)
  ruin.rotation.y = 0.42
  const verge = (x: number, z: number) =>
    1.6 +
    0.26 * Math.sin(x * 1.38 + z * 0.57) +
    0.25 * fbm(x, z) -
    0.058 * (z - 1) ** 2 -
    Math.max(0, 2.26 - Math.abs(x - 0.3)) ** 2 * 0.85 -
    0.22 * Math.max(0, -z)
  const bank = terrain(24, 14, 192, 112, verge, (x, y, z) =>
    color.setHex(0x245540).lerp(new T.Color(0x98bd38), fbm(x, z)),
  )
  const positions: number[] = [],
    colors: number[] = [],
    bend: number[] = [],
    indices: number[] = []
  const bloomColors = [0xfff7d2, 0xefecff, 0xffb336, 0xb1acff, 0xf9d6fa]
  function vertex(x: number, y: number, z: number, c: T.Color, s: number) {
    positions.push(x, y, z)
    colors.push(c.r, c.g, c.b)
    bend.push(s)
  }
  // Curved blades are grouped into clumps with a shared root shadow.
  const bottom = new T.Color(),
    top = new T.Color()
  for (let i = 0; i < 13700; i++) {
    const x = rng() * 17 - 8.5,
      z = rng() * 8.45 - 4.3
    if (Math.abs(x) > (8 - z) * 1.21) continue
    const light = fbm(x * 0.89, z * 0.8)
    const size = 0.105 + 0.37 * light
    const flower = light > 0.37 && rng() > 0.94
    for (let j = 0; j < 4; j++) {
      const xx = x + rng() * 0.16,
        zz = z + rng() * 0.17,
        y = verge(xx, zz) - 0.04
      const h = size * (0.47 + rng() * 0.78)
      const w = h * (0.031 + 0.056 * rng()),
        dx = h * (rng() - 0.74)
      const a = positions.length / 3
      bottom.setHex(0x103528).multiplyScalar(0.32 + light)
      top
        .setHex(0x2c852a)
        .lerp(new T.Color(0xdbfa63), Math.min(1, light * 1.32 + rng() * 0.3))
        .multiplyScalar(0.62 + rng() * 0.51)
      vertex(xx - w, y, zz, bottom, 0)
      vertex(xx + w, y, zz, bottom, 0)
      bottom.lerp(top, 0.57)
      vertex(xx + dx * 0.34 - w * 0.7, y + h * 0.57, zz, bottom, h * 0.24)
      vertex(xx + dx * 0.34 + w * 0.7, y + h * 0.57, zz, bottom, h * 0.24)
      vertex(xx + dx, y + h, zz, top, h)
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a + 2, a + 3, a + 4)
      if (flower && j === 0) {
        const center = xx + dx,
          yy = y + h,
          r = 0.026 + rng() * 0.044
        top.setHex(bloomColors[Math.floor(5 * rng())]).multiplyScalar(1.43)
        for (let k = 0; k < 5; k++) {
          const b = positions.length / 3,
            t = k * 1.256 + xx,
            u = r * Math.cos(t),
            v = r * Math.sin(t)
          vertex(center, yy, zz, color.setHex(0xfdae35), h)
          vertex(center + u - v * 0.58, yy + v + u * 0.58, zz - 0.015, top, h)
          vertex(center + u + v * 0.58, yy + v - u * 0.58, zz - 0.015, top, h)
          indices.push(b, b + 2, b + 1)
        }
      }
    }
  }
  const grass = new T.BufferGeometry()
  grass.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  grass.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  grass.setAttribute('bend', new T.Float32BufferAttribute(bend, 1))
  grass.setIndex(indices)
  const normals = new Float32Array(positions.length)
  for (let i = 0; i < positions.length; i += 3) {
    normals[i] = Math.sin(positions[i] * 16) * 0.23
    normals[i + 1] = 0.94
    normals[i + 2] = 0.36
  }
  grass.setAttribute('normal', new T.BufferAttribute(normals, 3))
  const meadow = new T.MeshLambertNodeMaterial({ vertexColors: true, side: T.DoubleSide })
  const phase = positionGeometry.x.mul(1.9).add(positionGeometry.z.mul(0.87)).add(time.mul(1.54))
  meadow.positionNode = positionLocal.add(
    vec3(sin(phase).mul(0.26), cos(phase).mul(0.038), 0.02).mul(attribute('bend', 'float')),
  )
  const gust = sin(positionWorld.x.mul(1.3).add(positionWorld.z.mul(2.1)).add(time.mul(1.65)))
  const dapples = texture(clouds, positionWorld.xz.mul(0.19).add(vec2(time.mul(0.019), 0))).r
  const sheen = smoothstep(0.34, 0.71, dapples.add(gust.mul(0.17)))
  meadow.colorNode = mix(vec3(0.53, 0.71, 0.9), vec3(1.28, 1.1, 0.83), sheen)
  const blades = mesh(grass, meadow)
  bank.receiveShadow = blades.receiveShadow = true
  // Broken ribbons of cypress follow the slopes, leaving the bay readable.
  const trees = new T.InstancedMesh(
    cypress(),
    new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }),
    5400,
  )
  const dummy = new T.Object3D()
  for (let i = 0; i < 1800; i++) {
    const side = i % 2 ? 1 : -1
    const x = side * ((side > 0 ? 9.05 : 7.24) + rng() * 33)
    const z = -12 - rng() * 11
    const rise = (Math.abs(x) - 6) * 0.41
    const hill = -4 + rise + fbm(x * 0.22, z * 0.28) * 3
    const size = 0.35 + rng() ** 2 * 1.68
    for (let j = 0; j < 3; j++) {
      dummy.position.set(x, hill - 0.55 + j * size * 0.32, z)
      dummy.rotation.y = 10 * rng()
      dummy.scale.set(size * (0.63 - 0.13 * j), size * (1.45 - 0.2 * j), size * 0.63)
      dummy.updateMatrix()
      trees.setMatrixAt(i * 3 + j, dummy.matrix)
      trees.setColorAt(
        i * 3 + j,
        color.setHex(0x165059).lerp(new T.Color(0x80b348), 0.14 * j + 0.47 * rng()),
      )
    }
  }
  scene.add(trees)
  const foothill = terrain(
    90,
    18,
    164,
    42,
    (x, z) => -5.6 + (Math.abs(x) - 6) * 0.41 + fbm(x * 0.22, (z - 17) * 0.28) * 3.2,
    (x, y, z) => color.setHex(0x214e5c).lerp(new T.Color(0x62a347), noise(x * 0.28, z * 0.32)),
  )
  foothill.position.z = -17
  const ivy = new T.InstancedMesh(
    ivySprig(),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    1300,
  )
  ruin.add(ivy)
  for (let i = 0; i < 670; i++) {
    const a = 0.54 + 1.94 * rng(),
      span = 7.93 + rng() * 0.38
    const trail = i % 3 === 0 ? 0.55 * rng() : 0
    dummy.position.set(span * Math.cos(a), 4.64 + Math.sin(a) * span - trail, 1 + rng() * 0.98)
    dummy.scale.set(0.31 + 0.45 * rng(), 0.23 + 0.33 * rng(), 0.4)
    dummy.rotation.z = a
    dummy.updateMatrix()
    ivy.setMatrixAt(i, dummy.matrix)
    ivy.setColorAt(i, color.setHex(0x245142).lerp(new T.Color(0xb7cf46), rng() * 0.83))
  }
  // Keep the hanging tendrils joined to the arch all the way to their tips.
  let leaf = 670
  for (let vine = 0; vine < 47; vine++) {
    const a = 0.64 + 1.9 * rng()
    const count = Math.floor(4 + 16 * rng() ** 2)
    const x = 7.86 * Math.cos(a),
      y = 4.66 + 7.86 * Math.sin(a),
      z = 1.77 + rng() * 0.12
    for (let i = 0; i < count && leaf < ivy.instanceMatrix.count; i++) {
      const t = i / count,
        scale = 0.165 * (1.1 - t * 0.7)
      dummy.position.set(x + 0.075 * Math.sin(vine + i * 0.28) + 0.036 * (i % 2), y - i * 0.14, z)
      dummy.scale.set(scale * 1.45, 0.24 - 0.1 * t, 0.21)
      dummy.rotation.set(0.18, rng(), (i % 2 ? 1 : -1) * 0.55)
      dummy.updateMatrix()
      ivy.setMatrixAt(leaf, dummy.matrix)
      ivy.setColorAt(
        leaf++,
        color.setHex(0x1c5441).lerp(new T.Color(0xacc836), rng() * (0.8 - 0.4 * t)),
      )
    }
  }
  ivy.count = leaf
  const tower = watchtower()
  scene.add(tower)
  tower.position.set(15.6, 1.9, -23)
  const islet = terrain(
    11,
    9,
    50,
    42,
    (x, z) => -1.06 - Math.max(0, Math.hypot(x, z) - 2) ** 1.6 + 0.59 * fbm(x, z),
    (x, y, z, slope) =>
      color
        .setHex(slope > 0.59 ? 0x4e9345 : 0x475464)
        .lerp(new T.Color(slope > 0.59 ? 0xb5d957 : 0x9d9171), fbm(x, z)),
  )
  tower.add(islet)
  const blade = relic()
  scene.add(blade)
  blade.traverse((o) => {
    if (o instanceof T.Mesh && !o.material.transparent) o.castShadow = true
  })
  const traveler = lookout(scene, signal)
  const fly = swifts(scene)
  fly(0)
  const canvasPass = pass(scene, camera, { samples: 4 })
  const daylight = canvasPass.getTextureNode('output')
  const glow = bloom(daylight, 0.21, 0.45, 1.11)
  const sunlight = meadowLight(canvasPass, camera, sun)
  const pipeline = new T.RenderPipeline(
    renderer,
    toneMapping(T.NeutralToneMapping, 1, sunlight.add(glow.rgb)),
  )
  // Let the landmark move inwards on narrow screens, keeping the menu clear.
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    traveler.position(camera.aspect, verge)
    const x = -Math.min(3.95, camera.aspect * 1.5)
    const spread = Math.min(1, camera.aspect / 1.05)
    bank.scale.x = blades.scale.x = spread
    blade.position.set(x, verge(x / spread, 1.32) - 0.25, 1.32)
    sun.shadow.needsUpdate = true
    blade.scale.setScalar(Math.min(0.96, 0.2 + camera.aspect * 0.5))
    ruin.position.x = -Math.min(19, 8.45 * camera.aspect)
    ruin.scale.setScalar(Math.min(1, 0.58 + 0.38 * camera.aspect))
    tower.position.x = Math.min(22, 9.48 * camera.aspect)
    tower.position.y = -3.2 + (tower.position.x - 6) * 0.41
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(innerWidth, innerHeight, false)
    pipeline.render()
  }
  const timer = new T.Timer()
  timer.connect(document)
  let frame = 0
  const due = pace()
  function draw(t: number) {
    timer.update(t)
    if (
      !document.hidden &&
      !steady() &&
      !document.querySelector('#opening[open]') &&
      due(t, !document.querySelector('#launch.ready'))
    ) {
      time.value = timer.getElapsed()
      fly(timer.getElapsed())
      traveler.animate(timer.getElapsed())
      pipeline.render()
    }
    frame = requestAnimationFrame(draw)
  }
  function stop() {
    cancelAnimationFrame(frame)
    timer.dispose()
    traveler.dispose()
    scene.traverse((child) => {
      if (child instanceof T.InstancedMesh) child.dispose()
      if (child instanceof T.Mesh) {
        child.geometry.dispose()
        child.material.dispose()
      }
    })
    pipeline.dispose()
    canvasPass.dispose()
    glow.dispose()
    clouds.dispose()
    renderer.dispose()
  }
  if (signal.aborted) return stop()
  signal.addEventListener('abort', stop, { once: true })
  window.addEventListener('resize', resize, { signal })
  resize()
  frame = requestAnimationFrame(draw)
  return (slot: string, create: typeof travelerAvatar) => {
    if (signal.aborted) return
    traveler.show(slot, create, time.value)
    sun.shadow.needsUpdate = true
    pipeline.render()
  }
}

function relic() {
  const root = new T.Group()
  const plate = (points: number[][], base: number, z: number, thickness = 0.032) => {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
    const g = new T.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelSegments: 1,
      bevelSize: 0.009,
      bevelThickness: 0.014,
    })
    const core = base === 0xb3ffff
    const m = new T.Mesh(
      g,
      new T.MeshLambertMaterial({
        color: base,
        emissive: core ? 0x86efff : base === 0xffc173 ? 0x603206 : 0x000000,
        emissiveIntensity: core ? 4.9 : 0.62,
      }),
    )
    m.position.z = z
    root.add(m)
  }
  const dark = 0x373453,
    gold = 0xffc173,
    edge = 0xe2faff
  plate(
    [
      [0, -0.12],
      [-0.17, 0.33],
      [-0.216, 1.91],
      [0, 2.28],
      [0.216, 1.91],
      [0.17, 0.33],
    ],
    dark,
    0,
    0.08,
  )
  for (const sign of [-1, 1]) {
    plate(
      [
        [0, 0],
        [sign * 0.149, 0.33],
        [sign * 0.191, 1.9],
        [0, 2.175],
      ],
      sign < 0 ? edge : 0x8a97cd,
      0.09,
    )
    plate(
      [
        [0, 1.66],
        [sign * 0.19, 2.08],
        [sign * 0.48, 2.29],
        [sign * 0.62, 2.26],
        [sign * 0.4, 1.974],
        [sign * 0.19, 1.92],
      ],
      dark,
      0.19,
    )
    plate(
      [
        [sign * 0.09, 1.91],
        [sign * 0.22, 2.065],
        [sign * 0.59, 2.27],
        [sign * 0.34, 1.994],
      ],
      gold,
      0.238,
    )
  }
  plate(
    [
      [-0.035, 0.48],
      [-0.09, 1.96],
      [0, 2.13],
      [0.09, 1.96],
      [0.035, 0.48],
      [0, 0.2],
    ],
    0x504e8f,
    0.132,
  )
  plate(
    [
      [0, 0.38],
      [-0.028, 1.88],
      [0, 2.03],
      [0.028, 1.88],
    ],
    0xb3ffff,
    0.173,
  )
  plate(
    [
      [-0.059, 2.1],
      [-0.068, 2.97],
      [0.068, 2.97],
      [0.059, 2.1],
    ],
    dark,
    0,
    0.13,
  )
  for (let i = 0; i < 8; i++)
    plate(
      [
        [-0.07, 2.19 + 0.1 * i],
        [0.07, 2.23 + 0.1 * i],
        [0.07, 2.25 + 0.1 * i],
        [-0.07, 2.21 + 0.1 * i],
      ],
      gold,
      0.14,
      0.004,
    )
  for (const [y, r] of [
    [2.08, 0.217],
    [2.08, 0.292],
    [3, 0.135],
  ]) {
    const torus = new T.Mesh(
      new T.TorusGeometry(r, r * 0.14, 8, 64),
      new T.MeshLambertMaterial({ color: gold, emissive: 0x945012 }),
    )
    torus.position.set(0, y, 0.319)
    root.add(torus)
    const gem = new T.Mesh(
      new T.OctahedronGeometry(0.117),
      new T.MeshLambertMaterial({ color: 0xa291ff, emissive: 0x674aff, emissiveIntensity: 3.1 }),
    )
    gem.position.set(0, y, 0.333)
    gem.scale.set(0.8, 1.5, 0.8)
    root.add(gem)
  }
  for (const sign of [-1, 1]) {
    const orbit = new T.Mesh(
      new T.TorusGeometry(0.417, 0.0095, 8, 80),
      new T.MeshBasicMaterial({
        color: new T.Color(1.58, 2.88, 4.1),
        transparent: true,
        opacity: 0.88,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    orbit.position.set(0, 2.08 + sign * 0.058, 0.19)
    orbit.rotation.set(1.32, 0.18, sign * 0.4, 'ZXY')
    orbit.scale.y = 0.79
    root.add(orbit)
  }
  root.rotation.set(0, 0.26, 0.161)
  return root
}
