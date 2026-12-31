import * as T from 'three/webgpu'
import { autumnCrowns, pairCrowns } from './autumn.js'
import { terrain, coastVertex, islands } from './coast.js'
import { islets } from './islets.js'
import { caustics } from './water.js'
import * as N from 'three/tsl'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { random } from '../../../shared/terrain-math.js'
import { foliage, grain } from '../../black-clover/maps/surface-nodes.js'
import { Plant, pine, palm } from '../../black-clover/maps/trees.js'
import { headlands, woods, palms, bridges, plots, halls, towers, half, exits } from './plan.js'

const roads = [0, -84, 102]
export function drawMap(ctx) {
  function rect(c, x, z, w, d) {
    ctx.fillStyle = c
    ctx.fillRect(x - w / 2, z - d / 2, w, d)
  }
  rect('#5796ac', 0, 0, 4000, 4000)
  for (let z = -216; z < 204; z += 4)
    for (let x = -222; x < 222; x += 4) {
      const h = terrain(x, z)
      if (h >= -0.43) rect(h > 2 ? '#475f39' : h < 0 ? '#e8c584' : '#73835a', x, z, 4, 4)
    }
  for (const [x, z, w] of islands) rect('#56713d', x, z, w * 0.8, w * 0.38)
  rect('#e2d4ac', -60, 114, 5, 36)
  rect('#a97952', -178, 54, 12, 8)
  rect('#676678', 101, -10, 98, 240)
  rect('#637882', -86, -77, 80, 66)
  rect('#5796ac', 45, 0, 14, 300)
  rect('#e8c584', 0, 97, 292, 5)
  for (const z of bridges) rect('#dfc6a1', 0, z, 290, 7)
  for (const x of roads) rect('#dfc6a1', x, -15, 6, 200)
  for (const [x, z] of woods) rect('#435e42', x, z, 3, 3)
  for (const p of plots) rect('#543d3a', p.x, p.z, 10, 8)
  for (const [x, z, w, d] of halls) rect('#993f30', x, z, w, d)
  for (const { x, z, w, d } of towers) rect('#363a50', x, z, w, d)
  rect('#bcc2bc', 102, -10, 27, 8)
  rect('#bcc2bc', 102, -6, 6, 2)
  rect('#ffd466', 92, -14, 5, 4)
  for (const streetExit of exits)
    rect('#ffd466', streetExit.x, streetExit.z, streetExit.w, streetExit.d)
  rect('#c78246', 0, -15, 2.7, 1.2)
}
export function chart(canvas) {
  const g = canvas.getContext('2d')
  g.save()
  g.translate(canvas.width / 2, canvas.height / 2)
  g.scale(canvas.width / (2 * half), canvas.height / (2 * half))
  drawMap(g)
  g.restore()
}
function ground(clock, wet = false) {
  const m = new T.MeshStandardNodeMaterial()
  const v = N.positionWorld.xz,
    x = v.x,
    z = v.y
  const cloud = (k) => N.texture(grain(), v.div(256 * k)).r
  const fleck = cloud(0.035).sub(0.5)
  const near = (a, b, w) => N.smoothstep(w - 0.15, w + 0.15, N.abs(a.sub(b))).oneMinus()
  const road = [
    ...roads.map((i) => near(x, i, 3.2)),
    ...bridges.map((i) => near(z, i, 3.7)),
  ].reduce((a, b) => N.max(a, b))
  const yard = near(x, 0, 38)
    .mul(near(z, 12, 15))
    .mul(0.28)
  const grass = N.mix(N.color(0x59743b), N.color(0xb1b65d), cloud(2.8))
  const dirt = N.mix(N.color(0xa48b6d), N.color(0xd8bb8e), cloud(0.6))
  const city = N.max(N.step(52, x), near(x, -84, 36).mul(N.step(38, z.negate())))
  const surface = N.mix(
    N.mix(grass, dirt, N.max(road, yard)),
    N.mix(N.color(0x595668), N.color(0x373747), road),
    city,
  )
  m.colorNode = N.mix(surface, N.color(0xf6d2a0), N.smoothstep(85, 96, z))
    .mul(fleck.mul(0.36).add(0.96))
    .mul(cloud(0.27).mul(0.14).add(0.94))
  if (wet) {
    const rim = N.max(x.abs().sub(146), z.negate().sub(140))
    const outer = N.smoothstep(0, 7, rim)
    const coast = N.mix(N.color(0xe0c793), grass, N.smoothstep(-0.36, 1.8, N.positionWorld.y))
    const river = N.smoothstep(6.8, 7.1, x.sub(45).abs()).oneMinus()
    const shore = N.mix(m.colorNode, coast.mul(fleck.mul(0.41).add(0.95)), outer)
    m.colorNode = N.mix(
      shore,
      N.mix(N.color(0x50716a), N.color(0xc2ad86), cloud(0.14)),
      river.mul(N.smoothstep(-0.01, 0.23, N.positionWorld.y.negate())),
    )
    m.emissiveNode = caustics(N.reference('value', 'float', clock)).mul(N.vec3(0.64, 1, 0.89))
  }
  m.roughnessNode = city
    .mul(-0.38)
    .add(0.94)
    .sub(N.smoothstep(97, 100, z).mul(0.43))
  return m
}
function sky(scene) {
  const mat = new T.MeshBasicNodeMaterial({ side: T.BackSide, fog: false, depthWrite: false })
  const d = N.normalize(N.positionWorld.sub(N.cameraPosition)),
    v = d.xz.div(d.y.max(0.025))
  const cloud = (k) => N.texture(grain(), v.mul(k)).r
  const banks = N.smoothstep(
    0.46,
    0.73,
    cloud(0.014).mul(0.52).add(cloud(0.065).mul(0.32)).add(cloud(0.18).mul(0.16)),
  )
  const blue = N.mix(N.color(0xffd6b2), N.color(0x345caa), N.smoothstep(0.04, 0.63, d.y))
  mat.colorNode = N.mix(blue, N.color(0xffebd4), banks.mul(0.78)).add(
    N.pow(N.dot(d, N.normalize(N.vec3(-0.52, 0.32, -1))).max(0), 90).mul(N.vec3(1.55, 0.78, 0.27)),
  )
  const sky = new T.Mesh(new T.SphereGeometry(900, 48, 30), mat)
  // Opaque buildings first, so hidden portions of sky and ground fail
  // the depth test before sampling noise or evaluating direct light.
  sky.renderOrder = 10
  scene.add(sky)
  return sky
}
export function landscape(scene, clock) {
  const horizon = sky(scene)
  const land = ground(clock),
    tideline = ground(clock, true)
  const markings = []
  const stripe = new T.MeshStandardMaterial({ color: 0xe5dfc9 })
  function plane(x, y, z, w, d, material, angle = 0) {
    const geometry = new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2)
    if (material === stripe) {
      markings.push(geometry.rotateY(angle).translate(x, y, z))
      return
    }
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.rotation.y = angle
    mesh.renderOrder = 2
    mesh.receiveShadow = true
    scene.add(mesh)
  }
  // The level apron around the stair is deliberately split around
  // its opening. Outside it, both movement and rendering use coastVertex.
  plane(-54, 0, -22, 184, 236, land)
  plane(70.75, 0, -22, 37.5, 236, land)
  plane(120.25, 0, -22, 51.5, 236, land)
  plane(92, 0, 41.5, 5, 109, land)
  plane(92, 0, -79, 5, 122, land)
  function patch(x0, x1, z0, z1, step) {
    const g = new T.PlaneGeometry(x1 - x0, z1 - z0, (x1 - x0) / step, (z1 - z0) / step).rotateX(
      -Math.PI / 2,
    )
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + (x0 + x1) / 2,
        z = p.getZ(i) + (z0 + z1) / 2
      p.setXYZ(i, x, coastVertex(x, z), z)
    }
    g.computeVertexNormals()
    const mesh = new T.Mesh(g, tideline)
    mesh.receiveShadow = true
    mesh.renderOrder = 2
    scene.add(mesh)
  }
  patch(-222, -146, -216, 128, 2)
  patch(146, 222, -216, 128, 2)
  patch(-146, 38, -216, -140, 2)
  patch(52, 146, -216, -140, 2)
  patch(-146, 38, 96, 128, 2)
  patch(52, 146, 96, 128, 2)
  patch(38, 52, -216, 128, 1)
  islets(scene)
  for (const s of [-1, 1]) {
    {
      const x = 102,
        z = 12
      for (let i = -5; i <= 5; i++) {
        plane(x + i * 1.1, 0.023, z + s * 10, 0.56, 5, stripe)
        plane(x + s * 10, 0.023, z + i * 1.1, 5, 0.56, stripe)
      }
    }
    for (const z of bridges) plane(73, 0.018, z + 3.1 * s, 37, 0.1, stripe)
  }
  for (let i = -7; i <= 7; i++)
    plane(102 + i * 1.36, 0.035, 12 + i * 1.36, 0.81, 4.6, stripe, -Math.PI / 4)
  for (const s of [-1, 1]) {
    for (const x of [-84, 102]) {
      for (let i = 0; i < 7; i++) plane(x + s * 4, 0.013, -42 - i * 4, 0.115, 1.7, stripe)
    }
    for (let i = 0; i < 7; i++) plane(102 + s * 11, 0.014, 63 + i * 1.74, 5, 0.08, stripe)
  }
  const crossing = new T.Mesh(mergeGeometries(markings), stripe)
  crossing.receiveShadow = true
  scene.add(crossing)
  for (const part of markings) part.dispose()
  const rng = random(601)
  const leaves = foliage(clock)
  function plant(geometry, list, distant) {
    // Bound each grove separately. A camera facing Shibuya should not
    // submit every pine and every moving flower behind the traveler.
    const chunks = new Map()
    for (const [x, z, s, y = 0] of list) {
      const cell = Math.floor(x / 54) * 100 + Math.floor(z / 54)
      if (!chunks.has(cell)) chunks.set(cell, [])
      const m = new T.Matrix4()
        .makeRotationY(rng() * 6)
        .scale(new T.Vector3(s, s, s))
        .setPosition(x, y, z)
      chunks.get(cell).push(m)
    }
    function batch(shape, chunk) {
      const grove = new T.InstancedMesh(shape, leaves, chunk.length)
      chunk.forEach((m, i) => grove.setMatrixAt(i, m))
      grove.computeBoundingSphere()
      grove.boundingSphere.radius += 0.42
      grove.castShadow = grove.receiveShadow = true
      scene.add(grove)
      return grove
    }
    for (const chunk of chunks.values()) {
      const grove = batch(geometry, chunk)
      if (distant) pairCrowns(grove, batch(distant, chunk), chunk)
    }
  }
  const [sprays, clusters] = autumnCrowns()
  plant(sprays, woods.filter((_, i) => i % 4 === 0), clusters)
  plant(
    pine(61, 2),
    woods.filter((_, i) => i % 4 !== 0),
  )
  plant(palm(10, 2), palms)
  plant(pine(13, 2), headlands)
  // Tufts and late-summer blossoms along the paths. One shared clump per patch.
  const sprig = new Plant(),
    up = new T.Vector3(0, 1, 0)
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      u = rng() * 0.92,
      v = rng() * 0.64,
      h = 0.11 + rng() * 0.32
    const dx = 0.046 * Math.sin(a),
      dz = 0.046 * Math.cos(a)
    const tip = new T.Vector3(u - dz * 2, h, v + dx * 2)
    sprig.tri(
      new T.Vector3(u - dx, 0, v - dz),
      new T.Vector3(u + dx, 0, v + dz),
      tip,
      up,
      new T.Color(i % 3 ? 0x71883b : 0xa1b04e),
      [0, 0, 0.18],
    )
    if (i % 7 === 0)
      sprig.tri(
        tip.clone().add(new T.Vector3(-0.065, 0, 0)),
        tip.clone().add(new T.Vector3(0.065, 0, 0)),
        tip.clone().add(new T.Vector3(0, 0.085, 0.026)),
        up,
        new T.Color(i % 2 ? 0xffbd59 : 0xffecdb),
        0.18,
      )
  }
  const grass = []
  for (const [x, z] of woods)
    for (let i = 0; i < 5; i++) grass.push([x + rng() * 3 - 1.5, z + rng() * 3 - 1.5, 0.72 + rng()])
  for (const s of [-1, 1]) {
    for (let i = 0; i < 146; i++) {
      const z = rng() * 126 - 82
      if (bridges.some((b) => Math.abs(b - z) < 4.4)) continue
      for (const x of [-84, 0]) {
        if ((x === 0 && z < 6 && z > -5) || (x === -84 && z < -7)) continue
        grass.push([x + s * (4.25 + rng() * 3), z, 0.6 + rng() * 0.74])
      }
    }
    for (let i = 0; i < 48; i++)
      grass.push([s * (3.8 + rng() * 28), 12 + s * (4.6 + rng() * 1.8), 0.53 + rng() * 0.56])
  }
  for (const [x, z] of headlands) {
    for (let j = 0; j < 3; j++) {
      const a = x + rng() * 4 - 2,
        b = z + rng() * 4 - 2
      grass.push([a, b, 0.7 + rng(), terrain(a, b) - 0.03])
    }
  }
  plant(sprig.build(), grass)
  return horizon
}
