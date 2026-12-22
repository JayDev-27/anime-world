import { MeshStandardNodeMaterial } from 'three/webgpu'
import * as N from 'three/tsl'
import { unlitSurface } from '../render/materials.js'

// Project onto a camera-centred dome, using the far depth as in Three's
// SkyMesh. Distant peaks and objects beyond the old 800 m dome stay in front.
export function daylightSky(options, light, climate = 'mild') {
  const m = unlitSurface(options)
  const { clock, cover, clouds, dusk, night } = m.uniforms
  const value = (u) => N.reference('value', 'float', u)
  const shade = value(dusk),
    overcast = value(cover),
    dark = value(night),
    time = value(clock)
  const field = N.texture(clouds.value)
  const sun = light
    ? N.reference('position', 'vec3', light)
        .sub(N.reference('position', 'vec3', light.target))
        .normalize()
    : N.vec3(-0.55, 0.67, 0.5).normalize()
  const arid = climate === 'arid'
  const skyRay = N.varyingProperty('vec3')
  m.vertexNode = N.Fn(() => {
    skyRay.assign(N.positionGeometry)
    const ray = N.cameraViewMatrix.mul(N.vec4(N.positionGeometry, 0))
    const clip = N.cameraProjectionMatrix.mul(ray).toVar()
    clip.z.assign(clip.w)
    return clip
  })()
  m.fragmentNode = N.Fn(() => {
    const d = skyRay.normalize().toVar()
    const h = d.y.max(0)
    const top = N.mix(
      arid ? N.vec3(0.046, 0.29, 0.64) : N.vec3(0.014, 0.16, 0.54),
      N.vec3(0.048, 0.067, 0.21),
      shade,
    )
    const horizon = N.mix(
      arid ? N.vec3(0.99, 0.79, 0.51) : N.vec3(0.58, 0.85, 1.1),
      N.vec3(1.22, 0.46, 0.21),
      shade,
    )
    const sky = N.mix(
      horizon,
      top,
      h
        .mul(arid ? -5.4 : -7.5)
        .exp()
        .oneMinus(),
    )
    const p = d.xz
      .div(h.add(0.081))
      .mul(0.158)
      .add(N.vec2(time.mul(0.00074), -0.02))
      .add(N.vec2(0.041, -0.016).mul(overcast))
    const base = field.sample(p).r
    const curl = field.sample(p.mul(3.17).add(N.vec2(0, time.mul(-0.00042)))).r
    const wisps = field.sample(p.mul(10.3).add(N.vec2(0.002, -0.001).mul(time))).r
    const body = base
      .add(curl.mul(0.27))
      .add(wisps.mul(0.11))
      .add(overcast.mul(0.2))
      .sub(arid ? 0.107 : 0)
    const shadow = field.sample(p.add(sun.xz.mul(0.033))).r
    const lining = base.sub(shadow).mul(3.87).add(curl.sub(0.5).mul(0.45)).add(body.mul(0.57))
    const relief = N.smoothstep(0.045, 0.72, lining)
    const billow = N.mix(N.vec3(0.38, 0.53, 0.8), N.vec3(1.36, 1.34, 1.26), relief)
      .add(N.smoothstep(0.72, 0.81, body).oneMinus().mul(0.15))
      .mul(N.mix(N.vec3(1), N.vec3(1, 0.46, 0.29), shade))
    const cloud = N.smoothstep(0.712, 0.789, body).mul(N.smoothstep(0.02, 0.153, h))
    const storm = arid
      ? N.vec3(0.64, 0.37, 0.16)
      : N.mix(N.vec3(0.18, 0.24, 0.34), N.vec3(0.68, 0.74, 0.81), relief)
    const day = N.mix(N.mix(sky, billow, cloud), storm, overcast.mul(arid ? 0.99 : 0.76))
    const deep = N.mix(
      N.vec3(0.061, 0.088, 0.21),
      N.vec3(0.005, 0.009, 0.047),
      h.mul(-5.1).exp().oneMinus(),
    )
    const moonlit = N.mix(deep, deep.add(N.vec3(0.042, 0.061, 0.116)), cloud)
    // A stereographic grid keeps each fixed point of light continuous as
    // the player turns. Filter subpixel stars with the footprint of the lens.
    const starUV = d.xz.div(h.add(1)).mul(212)
    const cell = starUV.floor()
    const seed = cell.dot(N.vec2(18.89, 78.23)).sin().mul(49371.42).fract()
    const dist = starUV.fract().sub(0.5).length()
    const width = starUV.fwidth().length().clamp(0.04, 0.47)
    const stars = N.smoothstep(0.072, width.add(0.08), dist)
      .oneMinus()
      .mul(N.smoothstep(0.938, 0.998, seed))
      .mul(N.smoothstep(0.035, 0.3, h))
      .mul(N.float(0.09).div(width).min(1))
      .mul(0.84)
    const light = d.dot(sun).clamp()
    const disk = N.smoothstep(0.99968, 0.999796, light)
    const glare = light
      .pow(15)
      .mul(0.28)
      .add(light.pow(140).mul(0.29))
      .add(light.pow(1536).mul(0.78))
      .add(disk.mul(6.8))
    const amber = N.mix(N.vec3(1, 0.85, 0.58), N.vec3(1, 0.41, 0.15), shade)
    const tint = N.mix(amber, N.vec3(0.31, 0.51, 1).mul(0.43), dark)
    const open = cloud.mul(0.9).oneMinus().mul(overcast.mul(0.97).oneMinus())
    const lightThrough = tint.mul(glare).add(stars.mul(dark)).mul(open)
    return N.vec4(N.mix(day, moonlit, dark).add(lightThrough), 1)
  })()
  return m
}

// realm-arch.js
export function veinedStone(m) {
  const rock = N.varyingProperty('vec3')
  const placeVertex = N.Fn(() => {
    rock.assign(N.positionGeometry)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const vein = N.float(
      N.sin(
        rock.y
          .mul(51)
          .add(N.sin(rock.x.mul(18).add(rock.z.mul(29))).mul(1.4))
          .add(rock.x.mul(10)),
      ),
    ).toVar()
    const dust = N.float(
      N.fract(
        N.mul(52.982, N.fract(N.dot(N.floor(rock.mul(130)), N.vec3(0.06711, 0.00583, 0.1295)))),
      ),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.94, vein.mul(0.076)).add(
        N.sub(0.5, dust)
          .mul(0.25)
          .mul(N.sub(1, N.smoothstep(0.003, 0.023, N.length(N.fwidth(rock))))),
      ),
    )

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function portalVeil(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const p = N.varyingProperty('vec2')
  const tint = N.reference('value', u.tint.value?.isColor ? 'color' : 'vec3', u.tint)
  const ink = N.reference('value', u.ink.value?.isColor ? 'color' : 'vec3', u.ink)
  const rim = N.reference('value', u.rim.value?.isColor ? 'color' : 'vec3', u.rim)
  const time = N.reference('value', 'float', u.time)
  const sea = N.reference('value', 'float', u.sea)
  const parallax = N.reference('value', 'vec2', u.parallax)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    p.assign(N.positionGeometry.xy.div(2.34))
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(N.positionGeometry, 1)),
    )

    return gl_Position
  })

  const hash = N.Fn(([p]) => {
    const q = N.vec3(N.fract(p.xyx.mul(N.vec3(0.1031, 0.11369, 0.13787)))).toVar()
    q.addAssign(N.dot(q, q.yzx.add(19.19)))

    return N.fract(q.x.add(q.y).mul(q.z))
  })

  const noise = N.Fn(([p]) => {
    const i = N.vec2(N.floor(p)).toVar(),
      f = N.vec2(N.fract(p)).toVar()
    f.assign(f.mul(f).mul(N.sub(3, N.mul(2, f))))

    return N.mix(
      N.mix(hash(i), hash(i.add(N.vec2(1, 0))), f.x),
      N.mix(hash(i.add(N.vec2(0, 1))), hash(i.add(1)), f.x),
      f.y,
    )
  })

  const cloud = N.Fn(([q]) => {
    const m = N.mat2(N.mat2(1.68, 1.14, -1.14, 1.68)).toVar()

    return noise(q)
      .mul(0.55)
      .add(noise(m.mul(q)).mul(0.27))
      .add(noise(m.mul(m).mul(q)).mul(0.14))
      .add(noise(m.mul(m).mul(m).mul(q)).mul(0.07))
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const r = N.float(N.length(p)).toVar(),
      a = N.float(N.atan(p.y, p.x)).toVar()
    const q = N.vec2(p.add(N.mul(0.16, parallax).mul(N.sub(1, r.mul(r))))).toVar()
    const drift = N.float(time.mul(0.075)).toVar(),
      wave = N.float(N.sin(a.mul(5).sub(r.mul(9)).add(time)).mul(0.012)).toVar()
    const curl = N.vec2(
      N.vec2(N.cos(a.add(r.mul(2.5)).sub(drift)), N.sin(a.add(r.mul(2.5)).sub(drift))),
    ).toVar()
    const wisps = N.float(
      cloud(curl.mul(N.add(1.7, r.mul(2))).add(N.vec2(r.mul(3).sub(drift), drift))),
    ).toVar()
    const haze = N.float(
      cloud(q.mul(N.vec2(2, 4)).add(N.vec2(drift.negate(), N.mul(0.17, wisps)))),
    ).toVar()
    const y = N.float(q.y.add(0.16)).toVar()
    const sky = N.vec3(
      N.mix(ink.mul(0.16), tint, N.smoothstep(0.0, 1.1, N.sub(1, N.abs(y))).mul(0.82)),
    ).toVar()
    sky.addAssign(N.vec3(0.92, 0.63, 0.36).mul(N.pow(N.max(0, N.sub(1, N.abs(y))), 7)))
    sky.addAssign(tint.mul(0.7).mul(N.smoothstep(0.46, 0.77, haze)))
    const moon = N.float(N.length(q.sub(N.vec2(0.16, 0.18)))).toVar()
    sky.addAssign(
      N.vec3(1, 0.89, 0.56).mul(
        N.div(0.034, moon.add(0.024))
          .add(1)
          .sub(N.smoothstep(0.124, 0.127, moon)),
      ),
    )

    N.Loop({ start: 0, end: 3, name: 'j' }, ({ j }) => {
      const layer = N.float(N.float(j)).toVar()
      const x = N.float(q.x.add(layer.mul(parallax.x).mul(0.035))).toVar()
      const peak = N.float(
        cloud(N.vec2(x.mul(5).add(layer.mul(12)), 8))
          .mul(0.26)
          .add(N.mul(0.26, N.abs(x)))
          .sub(0.12)
          .sub(layer.mul(0.08)),
      ).toVar()
      const ridge = N.float(
        peak.add(
          N.sub(1, sea)
            .mul(0.23)
            .mul(N.add(0.5, N.mul(0.5, N.sin(x.mul(8).add(layer))))),
        ),
      ).toVar()
      sky.assign(
        N.mix(
          sky,
          N.mix(ink, tint, N.sub(0.32, layer.mul(0.13))).mul(N.sub(0.82, N.mul(0.15, layer))),
          N.sub(1, N.smoothstep(ridge.sub(0.004), ridge.add(0.004), y)),
        ),
      )
    })

    N.If(y.lessThan(0).and(sea.greaterThan(0.5)), () => {
      const glitter = N.float(noise(N.vec2(q.x.mul(9), y.mul(137).add(time.mul(1.2))))).toVar()
      sky.assign(
        N.mix(ink.mul(0.38), tint.mul(0.8), N.exp(y.mul(4)).mul(0.84).add(glitter.mul(0.15))),
      )
      sky.addAssign(
        N.vec3(1, 0.84, 0.45)
          .mul(N.smoothstep(0.52, 0.87, glitter))
          .mul(N.exp(N.abs(q.x.sub(0.16)).negate().mul(7))),
      )
    })

    const d = N.float(N.abs(r.sub(0.94).add(wave.mul(wisps.add(0.3))))).toVar()
    const arcs = N.float(
      N.div(0.013, N.add(0.007, d)).add(N.div(0.003, N.add(0.002, N.abs(d.sub(0.045))))),
    ).toVar()
    const veil = N.float(N.smoothstep(0.25, 1, r)).toVar()
    const color = N.vec3(
      N.mix(sky, ink.mul(0.24).add(tint.mul(wisps).mul(wisps).mul(1.5)), veil),
    ).toVar()
    color.addAssign(
      rim.mul(arcs.add(N.pow(wisps, 4).mul(veil).mul(2))).add(tint.mul(N.pow(r, 9)).mul(0.45)),
    )
    gl_FragColor.assign(N.vec4(color, 1))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function sparkFalloff(m) {
  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    diffuseColor.a.mulAssign(N.sub(1, N.smoothstep(0.08, 0.5, N.length(N.uv().sub(0.5)))))

    return diffuseColor
  })
  m.colorNode = paintSurface()
  return m
}

// tailor.js
export function weave(m) {
  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const light = N.float(
      N.dot(N.normalize(N.normalView), N.normalize(N.vec3(-0.36, 0.66, 0.75))),
    ).toVar()
    const edge = N.float(
      N.abs(N.dot(N.normalize(N.normalView), N.normalize(N.positionView.negate()))),
    ).toVar()
    const band = N.float(N.smoothstep(0.18, 0.24, light)).toVar()
    const tint = N.vec3(N.mix(N.vec3(0.56, 0.48, 0.57), N.vec3(1.07, 1.025, 0.99), band)).toVar()
    tint.addAssign(N.mul(0.088, N.smoothstep(0.79, 0.84, light)))
    outgoingLight.assign(N.mix(diffuseColor.rgb.mul(tint), outgoingLight, 0.24))
    outgoingLight.mulAssign(N.mix(0.48, 1, N.smoothstep(0.05, 0.19, edge)))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.outputNode = reflectLight()
  return m
}

// Trim shapes in the garment's bind space: x side, y height (0 hem to 1
// collar), z arm weight, w outward seam. Edges stay sharp at any distance.
const trims = {
  top: {
    sleeves: (g, edge) => edge(g.z, 0.5),
    band: (g, edge) => edge(g.y, 0.52).mul(edge(g.y, 0.66).oneMinus()).mul(edge(g.z, 0.55).oneMinus()),
    split: (g, edge) => edge(g.x, 0),
    hem: (g, edge) => edge(g.y, 0.27).oneMinus().mul(edge(g.z, 0.5).oneMinus()),
    stripes: (g, edge) =>
      edge(g.y.mul(44).sin(), 0.1)
        .mul(edge(g.y, 0.74).oneMinus())
        .mul(edge(g.z, 0.5).oneMinus()),
  },
  bottom: {
    side: (g, edge) => edge(g.w, 0.8),
    cuff: (g, edge) => edge(g.y, 0.13).oneMinus(),
    split: (g, edge) => edge(g.x, 0),
  },
}
export function garmentTrim(source, role, design, cloth, accent) {
  const m = new MeshStandardNodeMaterial()
  m.vertexColors = true
  m.roughness = source.roughness
  m.metalness = source.metalness
  m.side = source.side
  const guide = N.varying(N.attribute('guide', 'vec4'))
  const edge = (value, at) => {
    const soft = value.fwidth().mul(0.75).max(0.0005)
    return value.smoothstep(N.float(at).sub(soft), N.float(at).add(soft))
  }
  const amount = trims[role][design](guide, edge)
  m.colorNode = N.materialColor.mul(
    N.mix(N.vec3(cloth.r, cloth.g, cloth.b), N.vec3(accent.r, accent.g, accent.b), amount),
  )
  return m
}
