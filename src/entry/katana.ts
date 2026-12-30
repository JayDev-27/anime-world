import * as T from 'three/webgpu'
import {
  attribute,
  Fn,
  mix,
  normalView,
  positionLocal,
  positionViewDirection,
  sin,
  smoothstep,
  uniform,
  uv,
  vec3,
} from 'three/tsl'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const length = 2.48
const bow = 0.12 * length
const tau = 2 * Math.PI
const brass = 0xb57838
const highlight = 0xffd692
const lacquer = 0x191c2b

// Hold the kissaki in the earth. The hilt continues the last tangent of the
// blade, so the wrap and the guard stay square to one another at every scale.
export function katana() {
  const root = new T.Group()
  const time = uniform(0)
  const sweep = uniform(0)
  const steel = new T.MeshBasicNodeMaterial({ side: T.DoubleSide })
  const blade = new T.PlaneGeometry(1, 1, 6, 72)
  const points = blade.getAttribute('position')
  const coords = blade.getAttribute('uv')
  const bevels = [0, 0.056, 0.25, 0.31, 0.72, 0.965, 1]
  const ridges = [0, 0.012, 0.024, 0.024, 0.014, 0.003, 0]
  const spine = (t: number) => t * (1 - t) * bow
  const breadth = (t: number) => 0.144 * (0.73 + t * 0.27) * Math.min(1, Math.sqrt(t * 11))
  for (let i = 0; i < points.count; i++) {
    const t = coords.getY(i)
    const u = bevels[i % 7]
    points.setXYZ(i, spine(t) + (u - 0.5) * breadth(t), length * t, ridges[i % 7])
    coords.setX(i, u)
  }
  blade.computeVertexNormals()
  // Distinct polished bevels, lengthwise grain and irregular hardened edge.
  // Sample the sky colours analytically so the very thin edge survives MSAA.
  steel.colorNode = Fn(() => {
    const u = uv().x,
      v = uv().y
    const light = v.add(u.mul(0.076)).add(sin(time.mul(0.73)).mul(0.041))
    const sky = mix(vec3(0.07, 0.16, 0.25), vec3(0.62, 0.84, 1.08), smoothstep(0.12, 0.9, light))
    const cloud = sin(light.mul(13))
      .mul(0.11)
      .add(sin(light.mul(37)).mul(0.045))
    const grain = sin(u.mul(117).add(sin(v.mul(15)))).mul(0.026)
    const hamon = u.add(sin(v.mul(67)).mul(0.047)).add(sin(v.mul(153)).mul(0.019))
    const shinogi = smoothstep(0.24, 0.275, u)
    const ridge = mix(vec3(0.025, 0.049, 0.092), sky.mul(0.28), smoothstep(0.06, 0.22, u))
    const flat = sky.mul(u.mul(-0.75).add(1.2)).add(cloud).add(grain)
    const edge = vec3(1.64, 1.77, 1.94).add(vec3(1.2, 0.72, 0.22).mul(light.pow(4)))
    const temper = smoothstep(0.72, 0.815, hamon)
    const band = light.sub(sweep).abs()
    const shine = smoothstep(0.0, 0.083, band).oneMinus()
    return mix(ridge, flat, shinogi)
      .add(
        smoothstep(0.052, 0.085, u)
          .oneMinus()
          .mul(vec3(0.68, 0.83, 1)),
      )
      .add(temper.mul(vec3(0.22, 0.36, 0.52)))
      .add(edge.mul(smoothstep(0.89, 0.96, u)))
      .add(shine.mul(vec3(1.64, 1.46, 1.27)))
  })()
  root.add(new T.Mesh(blade, steel))

  const grip = new T.Group()
  grip.position.y = length
  grip.rotation.z = Math.atan(bow / length)
  root.add(grip)
  // All stationary fittings share two draws, including the individual turns
  // of the cord. Keep the highlights on the bevels instead of the broad faces.
  const fittings: T.BufferGeometry[] = []
  const textiles: T.BufferGeometry[] = []
  function finish(g: T.BufferGeometry, tint: number, soft = false) {
    const part = g.index ? g.toNonIndexed() : g
    if (part !== g) g.dispose()
    part.deleteAttribute('uv')
    const n = part.getAttribute('position').count
    const rgb = new Float32Array(n * 3)
    const color = new T.Color(tint)
    for (let i = 0; i < n; i++) color.toArray(rgb, i * 3)
    part.setAttribute('color', new T.BufferAttribute(rgb, 3))
    if (soft) textiles.push(part)
    else fittings.push(part)
  }
  function ferrule(y: number, rx: number, depth: number, tint: number, soft = false) {
    const part = new T.CylinderGeometry(rx, rx, depth, 32).scale(1, 1, 0.71)
    finish(part.translate(0, y, 0), tint, soft)
  }
  ferrule(-0.073, 0.087, 0.135, brass)
  ferrule(-0.131, 0.088, 0.016, highlight)
  ferrule(-0.052, 0.088, 0.008, lacquer)
  ferrule(-0.009, 0.123, 0.022, highlight)

  const guard = new T.Shape()
  guard.absarc(0, 0, 0.222, 0, tau, false)
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * tau) / 4
    const slot = new T.Path()
    slot.absellipse(0.153 * Math.cos(a), 0.153 * Math.sin(a), 0.03, 0.066, 0, tau, true, a)
    guard.holes.push(slot)
  }
  const iron = new T.ExtrudeGeometry(guard, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 2,
    curveSegments: 20,
  })
  finish(iron.rotateX(-Math.PI / 2).scale(1, 1, 0.88), lacquer)
  for (const y of [0, 0.035])
    for (const r of [0.109, 0.205, 0.222])
      finish(
        new T.TorusGeometry(r, r === 0.222 ? 0.008 : 0.005, 6, 60)
          .rotateX(Math.PI / 2)
          .scale(1, 1, 0.88)
          .translate(0, y, 0),
        r === 0.205 ? brass : highlight,
      )
  ferrule(0.051, 0.12, 0.022, highlight)
  ferrule(0.084, 0.093, 0.052, lacquer)
  ferrule(0.109, 0.094, 0.014, brass)
  ferrule(0.575, 0.076, 0.916, 0xf5dbac, true)

  // Put the diamonds on the broad visible face. As the two counter-wound
  // strips cross each quarter turn, they take turns passing over the other.
  const face = 0.53
  for (const sign of [-1, 1])
    for (const half of [0, Math.PI]) {
      const strip = new T.PlaneGeometry(1, 1, 6, 280)
      const a = strip.getAttribute('position')
      for (let i = 0; i < a.count; i++) {
        const p = Math.floor(i / 7) / 280
        const u = (i % 7) / 3 - 1
        const turn = sign * (p * tau * 5.5) + half
        // The braid pinches on the flats and spreads as it rounds each edge.
        const angle = turn - 0.395 * Math.sin(2 * turn) + face
        const radius = 0.086 + 0.007 * (1 - u ** 2) + sign * 0.005 * Math.cos(2 * turn)
        const twist = 0.019 * u * (1 + 0.52 * Math.sin(turn) ** 2)
        a.setXYZ(
          i,
          radius * Math.sin(angle),
          0.118 + 0.91 * p + twist,
          radius * 0.76 * Math.cos(angle),
        )
      }
      strip.computeVertexNormals()
      finish(strip, sign > 0 ? 0x101928 : 0x273750, true)
    }
  for (const y of [0.242, 0.904]) {
    finish(
      new T.OctahedronGeometry(0.017)
        .scale(1.38, 0.84, 0.56)
        .rotateY(face)
        .translate(0.079 * Math.sin(face), y, 0.06 * Math.cos(face)),
      highlight,
    )
  }
  ferrule(1.027, 0.094, 0.021, brass)
  ferrule(1.055, 0.097, 0.049, lacquer)
  ferrule(1.084, 0.094, 0.014, highlight)
  finish(new T.TorusGeometry(0.044, 0.011, 8, 32).translate(0.05, 1.103, 0), brass)

  for (const parts of [fittings, textiles]) {
    const metal = parts === fittings
    const material = new T.MeshStandardNodeMaterial({
      vertexColors: true,
      roughness: metal ? 0.29 : 0.78,
      metalness: metal ? 0.34 : 0.025,
      side: T.DoubleSide,
    })
    // The horizon lies behind the grip. Pick up its light on the turned
    // edges of the fittings and a much softer glancing sheen on the silk.
    const pigment = attribute('color', 'vec3')
    const edge = normalView
      .dot(positionViewDirection)
      .abs()
      .oneMinus()
      .pow(metal ? 2.4 : 3.2)
    const warmth = smoothstep(-0.62, 0.92, normalView.x.add(normalView.y.mul(0.3)))
    material.emissiveNode = pigment.mul(metal ? 0.17 : 0.115).add(
      vec3(1, 0.58, 0.26)
        .mul(edge)
        .mul(warmth)
        .mul(metal ? 0.76 : 0.18),
    )
    grip.add(new T.Mesh(mergeGeometries(parts), material))
    for (const part of parts) part.dispose()
  }
  for (const mesh of [root.children[0], ...grip.children]) mesh.castShadow = true
  root.rotation.set(-0.135, -0.15, 0.237, 'ZXY')

  // Silk is pinned to the eyelet. Displacement and twist both start at zero
  // there, with the trailing edge lagging the gust along each hem.
  const knot = new T.Mesh(
    new T.TorusGeometry(0.031, 0.023, 9, 18),
    new T.MeshLambertMaterial({ color: 0xa42230 }),
  )
  knot.position.set(0.076, 1.119, 0.012)
  grip.add(knot)
  for (const side of [1, -1]) {
    const ribbon = new T.PlaneGeometry(1, 1, 52, 6)
    const a = ribbon.getAttribute('position')
    const tex = ribbon.getAttribute('uv')
    for (let i = 0; i < a.count; i++) {
      const t = tex.getX(i),
        u = tex.getY(i) - 0.5
      const fall = side === 1 ? 0.73 : 1.18
      const d = side === 1 ? 1.12 : 0.79
      a.setXYZ(
        i,
        (d - Math.abs(u) * 0.092 * t ** 9) * t,
        -fall * (0.6 * t + 0.4 * Math.sqrt(t)) + 0.094 * u * (0.42 + 0.58 * Math.sin(t * 2)),
        0.15 * side * t + 0.035 * u,
      )
    }
    const cloth = new T.MeshBasicNodeMaterial({ side: T.DoubleSide })
    const t = uv().x
    const phase = time
      .mul(2.45)
      .sub(t.mul(7))
      .add(side * 0.48)
    const gust = sin(phase)
      .mul(0.112)
      .add(sin(phase.mul(1.6)).mul(0.027))
      .mul(t)
    const y = uv().y.sub(0.5)
    cloth.positionNode = positionLocal.add(
      vec3(
        gust.mul(0.45),
        gust.add(sin(phase.mul(1.1)).mul(t).mul(y).mul(0.051)),
        sin(phase.add(1.1)).mul(t).mul(0.16),
      ),
    )
    const silk = mix(
      vec3(0.16, 0.006, 0.012),
      vec3(1.02, 0.073, 0.067),
      sin(phase.add(y)).mul(0.5).add(0.5),
    )
    const trim = smoothstep(0.388, 0.49, y.abs()).add(smoothstep(0.968, 0.977, t))
    cloth.colorNode = mix(silk, vec3(1.35, 0.61, 0.23), trim.clamp().mul(0.8))
    const tail = new T.Mesh(ribbon, cloth)
    tail.position.copy(knot.position)
    grip.add(tail)
  }

  // The edge catches one slow moving reflection. No burst on reduced flashes.
  const flare = new T.MeshBasicNodeMaterial({
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    fog: false,
  })
  const p = positionLocal.xy.abs()
  const rays = p.x
    .mul(-8)
    .sub(p.y.mul(194))
    .exp()
    .add(p.y.mul(-12).sub(p.x.mul(167)).exp())
  flare.colorNode = vec3(1.14, 0.93, 0.68).mul(rays.add(p.length().mul(-22).exp().mul(0.77)))
  const spark = new T.Mesh(new T.PlaneGeometry(1.18, 0.8), flare)
  spark.rotation.z = -0.45
  root.add(spark)

  function animate(seconds: number, flashes: boolean) {
    time.value = seconds
    const t = ((seconds + 0.92) % 8.6) / 2.26
    const v = 1.22 - t * 1.4
    sweep.value = flashes ? v + 0.076 + 0.041 * Math.sin(seconds * 0.73) : -1
    spark.visible = flashes && v > 0.09 && v < 0.91
    if (spark.visible) {
      spark.position.set(spine(v) + breadth(v) * 0.48, v * length, 0.021)
      flare.opacity = Math.sin(((v - 0.09) / 0.82) * Math.PI) ** 2
    }
  }
  animate(0, false)
  return { root, animate }
}
