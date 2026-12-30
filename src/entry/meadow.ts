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
import { horizon } from './horizon.ts'
import { katana } from './katana.ts'
import { lookout } from './lookout.ts'
import type { travelerAvatar } from '../shared/traveler.js'
import { archInlay, cypress, floweringBough, ivySprig, swifts, watchtower } from './headland.ts'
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
  const sunAcross = uniform(-0.415)
  const clouds = surface('sky')
  const sun = new T.DirectionalLight(0xffca80, 3.05)
  sun.position.set(-5.2, 6.1, -8.4)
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
  scene.add(sun.target, sun, new T.HemisphereLight(0xc8d9ff, 0x7a5375, 1.21))
  scene.fog = new T.FogExp2(0xc6a4b5, 0.0103)
  function mesh(g: T.BufferGeometry, m: T.Material, group: T.Object3D = scene) {
    const object = new T.Mesh(g, m)
    group.add(object)
    return object
  }
  const sky = new T.MeshBasicNodeMaterial({ side: T.BackSide, depthWrite: false, fog: false })
  sky.colorNode = Fn(() => {
    const d = positionGeometry.normalize()
    const h = d.y.max(0)
    const view = d.xy.div(d.z.negate().max(0.2))
    const distance = view.sub(vec2(sunAcross, 0.091)).length()
    const facing = distance.mul(-2.15).exp()
    const height = h.add(facing.mul(-0.052))
    const haze = mix(vec3(1.5, 0.48, 0.22), vec3(0.27, 0.23, 0.38), smoothstep(0, 0.15, height))
    const zenith = mix(
      vec3(0.036, 0.094, 0.226),
      vec3(0.005, 0.016, 0.061),
      smoothstep(0.15, 0.39, h),
    )
    const base = mix(haze, zenith, smoothstep(0.058, 0.285, height))

    // Wisps and storm fronts travel on two different wind layers. Light
    // spills around a bank's lower lip before the sky deepens overhead.
    const high = view.mul(vec2(0.39, 1.46)).add(vec2(time.mul(-0.0011), 0.27))
    const veil = texture(clouds, high).r.add(texture(clouds, high.mul(3.9)).r.mul(0.19))
    const form = view.mul(vec2(0.62, 1.18)).add(vec2(time.mul(-0.0016), 0.28))
    const bank = texture(clouds, form).r
    const curl = texture(clouds, form.mul(3.7).add(vec2(0.4, time.mul(0.002)))).r
    const mist = texture(clouds, form.mul(14.6)).r
    const gradient = bank.sub(texture(clouds, form.add(vec2(-0.0048, 0.013))).r)
    const stack = bank
      .add(curl.mul(0.38))
      .add(mist.mul(0.16))
      .add(smoothstep(0.13, 0.72, view.x.abs()).mul(0.14))
      .sub(view.y.mul(0.55))
    const mask = smoothstep(0.827, 0.928, stack).mul(smoothstep(-0.02, 0.048, view.y))
    const shadow = mix(
      vec3(0.19, 0.088, 0.14),
      vec3(0.042, 0.056, 0.118),
      smoothstep(0.06, 0.29, h),
    )
    const amber = mix(vec3(0.93, 0.26, 0.13), vec3(2.3, 1.21, 0.41), facing)
    const rims = smoothstep(0.86, 1.04, stack)
      .oneMinus()
      .add(gradient.mul(3.5))
      .add(curl.sub(0.5).mul(0.32))
      .clamp()
    const sunward = smoothstep(0.012, 0.28, height).oneMinus().mul(0.91).add(0.09)
    const cloud = mix(shadow, amber, rims.mul(sunward))
    const wisp = smoothstep(0.54, 0.92, veil).mul(sunward).mul(0.58)
    const glow = distance.mul(-8).exp().mul(1.34).add(distance.mul(-23).exp().mul(1.8))
    const sunDisk = smoothstep(0.025, 0.028, distance).oneMinus().mul(4.8)
    return mix(base.add(amber.mul(wisp)), cloud, mask)
      .add(vec3(1, 0.5, 0.17).mul(glow))
      .add(vec3(1, 0.9, 0.65).mul(sunDisk))
  })()
  mesh(new T.SphereGeometry(460, 48, 32), sky)
  scene.add(horizon())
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
    const chop = texture(clouds, p.mul(vec2(0.053, 0.32)).add(time.mul(0.017))).r
    const layer = texture(clouds, p.mul(vec2(0.088, 0.11)).sub(vec2(time.mul(0.008), 0))).r
    const glint = smoothstep(0.649, 0.778, chop.add(layer.sub(0.38).mul(0.14)))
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
    return mix(
      vec3(0.007, 0.137, 0.201),
      vec3(0.237, 0.127, 0.232),
      smoothstep(10, 90, p.y.negate()),
    )
      .add(shallows.mul(0.53))
      .mul(layer.mul(0.32).add(0.86))
      .add(vec3(0.8, 0.6, 0.47).mul(glint))
      .add(
        vec3(0.37, 0.54, 0.68).mul(
          smoothstep(0.56, 0.79, chop).mul(p.sub(vec2(12, -34)).length().mul(-0.19).exp()),
        ),
      )
      .add(
        vec3(1.22, 0.44, 0.16).mul(
          p.x
            .div(p.y.negate().add(8))
            .add(0.28)
            .add(chop.sub(0.5).mul(0.63))
            .abs()
            .mul(-10)
            .exp()
            .mul(layer.mul(1.7)),
        ),
      )
  })()
  const water = mesh(new T.PlaneGeometry(800, 800), sea)
  water.rotation.x = -Math.PI / 2
  water.position.y = -5
  const ground = new T.MeshLambertNodeMaterial({ vertexColors: true, side: T.DoubleSide })
  const slopeUV = positionWorld.xz.add(positionWorld.y.mul(vec2(0.087, -0.52)))
  const wash = texture(clouds, slopeUV.mul(0.052)).r
  const fleck = texture(clouds, slopeUV.mul(0.32)).r
  ground.colorNode = vec3(0.68, 0.76, 0.89)
    .add(smoothstep(0.32, 0.58, wash).mul(vec3(0.36, 0.32, 0.15)))
    .add(fleck.mul(0.34))
  const sediment = texture(clouds, slopeUV.mul(vec2(0.44, 1.71))).r
  const fracture = texture(clouds, slopeUV.mul(vec2(0.25, 0.08))).r
  ground.colorNode = ground.colorNode.mul(
    sediment
      .mul(0.39)
      .add(0.61)
      .add(smoothstep(0.43, 0.59, fracture).mul(0.21)),
  )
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
        // A saddle in the western ridge opens a sightline through the gate.
        const azimuth = -x / (8 - z - z0)
        const saddle =
          T.MathUtils.smoothstep(azimuth, 0.315, 0.49) *
          (1 - T.MathUtils.smoothstep(azimuth, 0.57, 0.81))
        return (
          -8 +
          ridge ** 0.64 * (2.1 + fall * (1 - 0.68 * saddle) * (6 + i * 3 + cliffs * (16 + 5 * i))) +
          1.43 * cliffs
        )
      },
      (x, y, z, slope) => {
        const sunny = noise(x * 0.23, z * 0.19) + 0.23 * fbm(x * 0.7, z * 0.9)
        return color
          .setHex(slope < 0.55 ? 0x38457b : 0x1f5265)
          .lerp(new T.Color(slope < 0.55 ? 0x887997 : 0x8daa88), sunny * 0.72)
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
          .setHex(top ? 0x194354 : 0x2a3859)
          .lerp(headlandTint.setHex(top ? 0x96aa64 : 0x997f7c), speckle)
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
    const streak = smoothstep(0.3, 0.75, ribbon.mul(0.76).add(wave.mul(0.32)))
    return mix(
      vec3(0.01, 0.057, 0.137),
      vec3(0.56, 0.76, 0.95),
      streak.mul(0.81).add(froth.mul(0.43)).add(edge.mul(0.15)).clamp(),
    )
  })()
  for (const [width, at] of [
    [0.68, 11.72],
    [0.17, 13.16],
    [0.055, 12.66],
    [0.041, 10.91],
  ]) {
    const segments = 24,
      steps = 84
    const g = new T.PlaneGeometry(2, 1, segments, steps)
    const position = g.getAttribute('position'),
      coords = g.getAttribute('uv')
    for (let i = 0; i < position.count; i++) {
      const t = Math.floor(i / (segments + 1)) / steps,
        u = (i % (segments + 1)) / segments
      const sheet = Math.sin(t * 5.8) * 0.17 + (noise(t * 26, at + u) - 0.5) * 0.1
      const x = at + sheet + (2 * u - 1) * width * (0.7 + 0.36 * t + 2.2 * t ** 9)
      const z = -43.5 + t * 10.15 + Math.sin(32 * u) * 0.033
      const y = Math.max(-4.965 + u * 0.016, crown(x - 27, z + 43, 23, 10, 6.1, -43) + 0.17)
      position.setXYZ(i, x, y, z)
      coords.setXY(i, u, t)
    }
    mesh(g, cascade)
  }
  // Mist and broken highlights soften the join from sheet to sea. Use
  // world-space ripples so the spray stays fixed to the impact point.
  const spray = new T.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const plume = uv().sub(vec2(0.5, 0.16)).mul(vec2(1.97, 1.33))
  const vapor = texture(
    clouds,
    uv()
      .mul(0.69)
      .sub(vec2(time.mul(0.022), time.mul(0.15))),
  ).r
  spray.colorNode = vec3(0.69, 0.85, 1.1).mul(vapor.mul(0.52).add(0.61))
  spray.opacityNode = smoothstep(0.04, 0.91, plume.length().sub(vapor.sub(0.5).mul(0.53)))
    .oneMinus()
    .mul(smoothstep(0.02, 0.19, uv().y))
    .mul(0.7)
  mesh(new T.PlaneGeometry(6.9, 3.72), spray).position.set(11.76, -3.65, -33.67)
  // Broken, ivy-capped arch. Each stone has a distinct keystone profile.
  const ruin = new T.Group()
  scene.add(ruin)
  ruin.add(archInlay())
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
    for (let i = -5; i < 9; i++) {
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
    color.setHex(0x193945).lerp(new T.Color(0x628445), fbm(x, z)),
  )
  const positions: number[] = [],
    colors: number[] = [],
    bend: number[] = [],
    indices: number[] = []
  const bloomColors = [0xfffaee, 0xfff1d5, 0xfba13a, 0xc6baff, 0xffb9bc]
  const blossom = random(5183)
  const straw = new T.Color(0xbad978)
  const pollen = new T.Color(0xffb020).multiplyScalar(1.65)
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
    const flower = light > 0.37 && rng() > 0.929
    for (let j = 0; j < 4; j++) {
      const xx = x + rng() * 0.16,
        zz = z + rng() * 0.17,
        y = verge(xx, zz) - 0.04
      const h = size * (0.47 + rng() * 0.78) + (flower && j === 0 ? 0.058 : 0)
      const w = h * (0.017 + 0.042 * rng()),
        dx = h * (rng() - 0.57 - 0.19 * Math.sin(2 * x + z))
      const a = positions.length / 3
      bottom.setHex(0x0b282f).multiplyScalar(0.32 + light)
      top
        .setHex(0x187054)
        .lerp(straw, Math.min(1, light * 1.32 + rng() * 0.3))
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
          yy = y + h
        const r = 0.022 + blossom() * 0.032
        const lean = 0.38 + 0.5 * blossom()
        const turn = blossom() - 0.5
        const petals = blossom() > 0.58 ? 5 : 8
        top.setHex(bloomColors[Math.floor(5 * blossom())]).multiplyScalar(2.38)
        const core = positions.length / 3
        vertex(center, yy + 0.005, zz + 0.008, pollen, h)
        for (let k = 0; k < petals; k++) {
          const b = positions.length / 3,
            t = (k * Math.PI * 2) / petals + xx
          const u = r * Math.cos(t),
            v = r * Math.sin(t)
          const across = 2.35 / petals,
            tip = 0.84 + blossom() * 0.24
          for (let j = 0; j < 6; j++) {
            const a = j === 0 ? 0.24 : j === 5 ? tip : j === 1 || j === 2 ? 0.6 : tip * 0.9
            const width =
              (j === 0 || j === 5 ? 0 : j % 2 ? -1 : 1) * (j < 3 ? across : across * 0.73)
            const x1 = u * a + v * width,
              y1 = v * a - u * width
            vertex(
              center + x1,
              yy + y1 * lean + r * a * 0.18,
              zz - y1 * (1 - lean) + x1 * turn + width * width * r,
              j === 0 ? pollen : top,
              h,
            )
          }
          indices.push(
            b,
            b + 1,
            b + 2,
            b + 1,
            b + 3,
            b + 2,
            b + 2,
            b + 3,
            b + 4,
            b + 3,
            b + 5,
            b + 4,
          )
          indices.push(core, b, core + 1 + ((k + 1) % petals) * 6)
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
  meadow.colorNode = mix(vec3(0.3, 0.57, 0.77), vec3(1.62, 1.07, 0.81), sheen)
  // Thin petals scatter the last light even when their face points away.
  const pigment = attribute('color', 'vec3')
  meadow.emissiveNode = pigment.mul(smoothstep(0.82, 1.86, pigment.r.max(pigment.b))).mul(0.23)
  const blades = mesh(grass, meadow)
  bank.receiveShadow = blades.receiveShadow = true
  // Broken ribbons of cypress follow the slopes, leaving the bay readable.
  const foothillHeight = (x: number, z: number) =>
    -5.6 + (Math.abs(x) - 6) * 0.41 + fbm(x * 0.22, z * 0.28) * 3.2
  const foothill = terrain(
    90,
    18,
    164,
    42,
    (x, z) => foothillHeight(x, z - 17),
    (x, y, z) => color.setHex(0x123744).lerp(new T.Color(0x536c5a), noise(x * 0.28, z * 0.32)),
  )
  foothill.position.z = -17
  const forest = random(22944)
  const trees = new T.InstancedMesh(
    cypress(),
    new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }),
    1470,
  )
  const dummy = new T.Object3D()
  const newGrowth = new T.Color(0x578377)
  let planted = 0
  for (let i = 0; i < trees.count; i++) {
    const side = i % 2 ? 1 : -1
    const far = i >= 1080
    let x, y, z, size
    if (far) {
      const [cx, cz, w, d, h] = capes[i % 3]
      x = cx + (forest() - 0.5) * w * 1.46
      z = cz + (forest() - 0.58) * d
      y = crown(x - cx, z - cz, w, d, h, cz)
      if (y < -1.22 || (Math.abs(x - 12) < 1.8 && z > -47)) continue
      size = 0.35 + forest() * 1.83
    } else {
      x = side * ((side > 0 ? 8.92 : 7.54) + forest() * 21)
      z = -11 - forest() * 14
      y = foothillHeight(x, z)
      size = 1.38 + forest() ** 2 * 3.23
    }
    dummy.position.set(x, y - 0.21, z)
    dummy.rotation.set((forest() - 0.5) * 0.18, 10 * forest(), (forest() - 0.5) * 0.14)
    const radius = size * (0.38 + forest() * 0.29)
    dummy.scale.set(radius, size, radius)
    dummy.updateMatrix()
    trees.setMatrixAt(planted, dummy.matrix)
    trees.setColorAt(planted++, color.setHex(0x082335).lerp(newGrowth, 0.1 + forest() * 0.7))
  }
  trees.count = planted
  scene.add(trees)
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
  const bough = new T.MeshBasicNodeMaterial({ vertexColors: true, side: T.DoubleSide })
  const wind = time.mul(1.28).add(positionGeometry.x.mul(2.67))
  bough.positionNode = positionLocal.add(
    vec3(cos(wind).mul(-0.016), sin(wind).mul(0.029), sin(wind.mul(0.62)).mul(0.02)).mul(
      positionGeometry.x.abs(),
    ),
  )
  const blossoms = mesh(floweringBough(), bough)
  const { root: blade, animate: glint } = katana()
  scene.add(blade)
  const traveler = lookout(scene, signal, clouds)
  const fly = swifts(scene)
  fly(0)
  const canvasPass = pass(scene, camera, { samples: 4 })
  const daylight = canvasPass.getTextureNode('output')
  const glow = bloom(daylight, 0.24, 0.5, 1.03)
  const sunlight = meadowLight(canvasPass, camera, sun)
  const pipeline = new T.RenderPipeline(
    renderer,
    toneMapping(T.NeutralToneMapping, 1, sunlight.add(glow.rgb)),
  )
  // Let the landmark move inwards on narrow screens, keeping the menu clear.
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    // Frame the setting sun through the portal on phones and wide displays.
    sunAcross.value = -Math.min(0.598, camera.aspect * 0.24)
    traveler.position(camera.aspect, verge)
    blossoms.position.set(2.445 * camera.aspect, 5.69, 2.4)
    blossoms.scale.setScalar(Math.min(1.12, camera.aspect * 0.57))
    const x = -Math.min(4.12, camera.aspect * 1.55)
    const spread = Math.min(1, camera.aspect / 1.05)
    bank.scale.x = blades.scale.x = spread
    blade.position.set(x, verge(x / spread, 1.32) - 0.25, 1.32)
    sun.shadow.needsUpdate = true
    blade.scale.setScalar(Math.min(0.96, 0.32 + camera.aspect * 0.4))
    const format = T.MathUtils.smoothstep(camera.aspect, 0.48, 1.86)
    ruin.position.x = -Math.min(24.6, 9.56 * camera.aspect + 1.12 * (1 - format))
    ruin.scale.setScalar(Math.min(1, 0.565 + 0.271 * camera.aspect))
    ruin.scale.x *= 0.79 + 0.08 * format
    tower.position.x = Math.min(22, 9.48 * camera.aspect)
    tower.position.y = -3.2 + (tower.position.x - 6) * 0.41
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(innerWidth, innerHeight, false)
    pipeline.render()
  }
  // Translate the lens a few centimetres without turning it. The sky stays
  // still and the nearer silk and blossom tips move more than the far shore.
  const target = new T.Vector2()
  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || steady()) return
      target.set(
        (event.clientX / innerWidth - 0.5) * 0.13,
        (0.5 - event.clientY / innerHeight) * 0.06,
      )
    },
    { signal },
  )
  const timer = new T.Timer()
  timer.connect(document)
  let frame = 0
  const due = pace()
  let moving = false
  function draw(t: number) {
    timer.update(t)
    if (!document.hidden && !document.querySelector('#opening[open]')) {
      if (steady()) {
        if (moving) {
          camera.position.set(0, 3.65, 8)
          glint(time.value, false)
          pipeline.render()
          moving = false
        }
      } else if (due(t, !document.querySelector('#launch.ready'))) {
        // Freeze the scene clock during the film. Replaying it must not
        // advance the wind, birds and traveler by fifty seconds at once.
        const dt = Math.min(timer.getDelta(), 0.05)
        time.value += dt
        const k = 1 - Math.exp(-dt * 3.6)
        camera.position.x += (target.x - camera.position.x) * k
        camera.position.y += (3.65 + target.y - camera.position.y) * k
        glint(time.value, !document.body.classList.contains('quiet-lights'))
        fly(time.value)
        traveler.animate(time.value)
        pipeline.render()
        moving = true
      }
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
