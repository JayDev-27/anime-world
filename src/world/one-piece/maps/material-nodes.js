import * as N from 'three/tsl'
import { matrixOf, tintOf, unlitSurface } from '../../../render/materials.js'

// bark.js
export function fissures(m) {
  const barkUV = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    barkUV.assign(N.uv())

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const t = N.float(barkUV.x.mul(6.2831853)).toVar()
    const v = N.float(barkUV.y).toVar()
    const twist = N.float(
      t
        .add(N.mul(0.041, N.sin(N.mul(5, t).add(v.mul(3.1)))))
        .add(N.mul(0.022, N.sin(v.mul(8).sub(t.mul(6))))),
    ).toVar()
    const ridge = N.float(
      N.sin(twist.mul(19).add(N.mul(0.54, N.sin(N.mul(36, twist).add(v.mul(5)))))),
    ).toVar()
    const line = N.float(
      N.sin(
        N.mul(41, twist)
          .add(N.sin(t.mul(11).add(v.mul(2))))
          .add(N.mul(0.32, N.sin(N.mul(17, v)))),
      ),
    ).toVar()
    const fleck = N.float(
      N.fract(
        N.sin(N.dot(N.floor(barkUV.mul(N.vec2(187, 53))), N.vec2(12.78, 25.22))).mul(43458.2),
      ),
    ).toVar()
    const grain = N.float(
      N.add(0.91, N.mul(0.19, ridge))
        .add(N.mul(0.09, line))
        .add(N.mul(0.13, fleck))
        .sub(N.mul(0.26, N.smoothstep(0.77, 0.97, ridge.negate()))),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.mix(grain, 1, N.smoothstep(0.03, 0.2, N.fwidth(t))))

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// caravel.js
export function sail(m, u) {
  const cloth = N.varyingProperty('vec2')
  const breeze = N.reference('value', 'float', u.breeze)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    cloth.assign(N.uv())
    transformed.z.addAssign(
      N.sin(N.uv().y.mul(3.14159))
        .mul(0.084)
        .mul(N.sin(breeze.mul(2.1).add(N.positionGeometry.y.mul(1.7)).add(N.positionGeometry.x))),
    )

    return N.positionLocal.add(transformed).sub(N.positionGeometry)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const q = N.vec2(cloth.sub(0.5)).toVar()
    const hem = N.vec2(N.abs(q)).toVar()
    const seam = N.float(N.smoothstep(0.47, 0.5, N.abs(N.fract(cloth.x.mul(16)).sub(0.5)))).toVar()
    const linen = N.vec3(
      N.vec3(1, 0.89, 0.69).mul(
        N.sub(0.98, N.mul(0.18, seam)).add(N.mul(0.016, N.sin(q.x.mul(940)))),
      ),
    ).toVar()
    const rim = N.float(N.max(hem.x, hem.y)).toVar()

    N.If(rim.greaterThan(0.449), () => {
      linen.assign(N.vec3(0.015, 0.19, 0.21))
    })

    N.If(N.abs(rim.sub(0.437)).lessThan(0.005), () => {
      linen.assign(N.vec3(0.74, 0.32, 0.03))
    })

    q.x.mulAssign(1.55)
    const r = N.float(N.length(q)).toVar()
    const ray = N.float(N.pow(N.abs(N.cos(N.mul(4, N.atan(q.y, q.x)))), 10)).toVar()

    N.If(
      N.abs(r.sub(0.215))
        .lessThan(0.014)
        .or(r.lessThan(N.add(0.105, N.mul(0.23, ray)))),
      () => {
        linen.assign(N.vec3(0.84, 0.37, 0.046))
      },
    )

    N.If(r.lessThan(0.069), () => {
      linen.assign(N.vec3(0.015, 0.19, 0.21))
    })

    diffuseColor.rgb.mulAssign(linen)

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// exhaust.js
export function exhaust(options) {
  const m = unlitSurface(options)

  const localMatrix = matrixOf()
  const uvPuff = N.varyingProperty('vec2')
  const age = N.varyingProperty('float')
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    age.assign(N.referenceAttribute('instanceColor', 'vec3').r)
    uvPuff.assign(N.positionGeometry.xy)
    const centre = N.vec4(N.modelViewMatrix.mul(localMatrix[3])).toVar()
    centre.xy.addAssign(N.positionGeometry.xy.mul(localMatrix[0][0]))
    gl_Position.assign(N.cameraProjectionMatrix.mul(centre))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const p = N.vec2(uvPuff).toVar()
    const edge = N.float(
      N.length(p)
        .add(
          N.mul(0.083, N.sin(N.mul(11, p.x).add(age.mul(9)))).mul(
            N.sin(N.mul(8, p.y).sub(age.mul(14))),
          ),
        )
        .add(N.mul(0.046, N.cos(N.mul(20, p.y).add(age.mul(8)))).mul(N.cos(p.x.mul(22)))),
    ).toVar()
    const veil = N.float(
      N.sub(1, N.smoothstep(0.22, 1, edge)).mul(N.sub(1, N.smoothstep(0.42, 1, age))),
    ).toVar()
    const col = N.vec3(
      N.mix(
        N.vec3(0.11, 0.15, 0.18),
        N.vec3(0.91, 0.955, 1),
        N.smoothstep(-0.13, 0.76, age.add(N.mul(0.13, p.y))),
      ),
    ).toVar()
    gl_FragColor.assign(N.vec4(col, veil.mul(0.58)))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// line.js
export function railSpray(options) {
  const m = unlitSurface(options)
  const localMatrix = matrixOf()
  const quad = N.varyingProperty('vec2')
  const age = N.varyingProperty('float')
  m.vertexNode = N.Fn(() => {
    age.assign(N.referenceAttribute('instanceColor', 'vec3').r)
    quad.assign(N.positionGeometry.xy)
    const centre = N.vec4(N.modelViewMatrix.mul(localMatrix[3])).toVar()
    centre.xy.addAssign(N.positionGeometry.xy.mul(localMatrix[0][0]))
    return N.cameraProjectionMatrix.mul(centre)
  })()
  m.fragmentNode = N.Fn(() => {
    const ragged = N.sin(quad.x.mul(9).add(age.mul(13)))
      .mul(N.sin(quad.y.mul(8).sub(age.mul(7))))
      .mul(0.14)
    const veil = N.smoothstep(0.1, 1, quad.length().add(ragged)).oneMinus()
    const life = N.smoothstep(0, 0.12, age).mul(N.smoothstep(0.35, 1, age).oneMinus())
    return N.vec4(N.mix(N.vec3(0.95, 1, 1), N.vec3(0.7, 0.9, 0.96), age), veil.mul(life).mul(0.62))
  })()
  return m
}

// facade.js
export function shutters(m) {
  const localMatrix = matrixOf()
  const style = N.varyingProperty('float')
  const vMapUv = N.varyingProperty('vec2')
  const mapped = N.texture(m.map, vMapUv).mul(N.materialReference('color', 'color'))
  const placeVertex = N.Fn(() => {
    style.assign(N.fract(N.sin(N.dot(localMatrix[3].xz, N.vec2(73.2, 2.86))).mul(398.4)))
    vMapUv.assign(
      N.uv().mul(
        N.max(
          N.vec2(1),
          N.floor(
            N.vec2(
              N.length(localMatrix[0].xyz)
                .div(N.add(2.55, style.mul(0.89)))
                .add(0.5),
              N.length(localMatrix[1].xyz).div(3.45).add(0.5),
            ),
          ),
        ),
      ),
    )

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(mapped).toVar()
    const cell = N.vec2(N.fract(vMapUv)).toVar()
    const trim = N.float(
      N.step(0.268, N.abs(cell.x.sub(0.5)))
        .mul(N.step(N.abs(cell.x.sub(0.5)), 0.45))
        .mul(N.step(diffuseColor.g, 0.43))
        .mul(N.step(0.205, cell.y))
        .mul(N.step(cell.y, 0.67)),
    ).toVar()
    const pigment = N.vec3(diffuseColor.rgb).toVar()
    const shutters = N.vec3(
      N.select(
        style.lessThan(0.28),
        N.vec3(2.6, 0.61, 0.39),
        N.select(style.lessThan(0.64), N.vec3(0.74, 0.96, 0.9), N.vec3(0.45, 0.88, 1.43)),
      ),
    ).toVar()
    pigment.mulAssign(N.mix(N.vec3(1), shutters, trim))
    const glass = N.float(
      N.step(N.abs(cell.x.sub(0.5)), 0.215)
        .mul(N.step(0.23, cell.y))
        .mul(N.step(cell.y, 0.69)),
    ).toVar()
    const sunshine = N.float(
      N.fract(N.sin(N.dot(N.floor(vMapUv), N.vec2(73, 7.2)).add(style.mul(58))).mul(342)),
    ).toVar()

    N.If(sunshine.greaterThan(0.79), () => {
      pigment.addAssign(glass.mul(N.vec3(0.13, 0.071, 0.011)))
    })

    diffuseColor.rgb.assign(
      pigment.mul(N.mix(N.vec3(1), N.instanceColor.rgb, N.smoothstep(0.51, 0.92, pigment.g))),
    )

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// fanlights.js
export function leadedGlass(m) {
  const localMatrix = matrixOf()
  const panel = N.varyingProperty('vec2')
  const location = N.varyingProperty('vec3')
  const tintSignal = tintOf()
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    panel.assign(N.uv())
    location.assign(N.modelWorldMatrix.mul(localMatrix).mul(N.vec4(transformed, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor.mul(N.vec4(tintSignal, 1))).toVar()
    const q = N.vec2(panel.sub(N.vec2(0.5, 0.686)).mul(N.vec2(1.48, 2.32))).toVar()
    const edge = N.float(N.length(N.vec2(q.x, N.max(0, q.y)))).toVar()

    N.If(edge.greaterThan(0.737), () => {
      N.Discard()
    })

    const aa = N.float(N.clamp(N.fwidth(q.x).add(N.fwidth(q.y)), 0.004, 0.055)).toVar()
    const ray = N.vec3(N.normalize(N.cameraPosition.sub(location))).toVar()
    const gleam = N.float(N.sin(q.x.mul(5).sub(q.y.mul(3)).add(ray.x.add(ray.z).mul(3)))).toVar()
    const glass = N.vec3(
      N.mix(
        N.vec3(0.012, 0.039, 0.079),
        N.vec3(0.106, 0.345, 0.517),
        N.smoothstep(-1.32, 0.54, q.y.add(N.mul(0.16, gleam))),
      ),
    ).toVar()
    glass.addAssign(N.vec3(0.17, 0.21, 0.23).mul(N.smoothstep(0.8, 1, gleam)))
    glass.addAssign(diffuseColor.rgb.mul(N.sub(1, N.smoothstep(-0.97, -0.16, q.y))))
    const lead = N.float(N.min(N.abs(q.x), N.abs(q.y))).toVar()

    N.If(q.y.greaterThan(0), () => {
      lead.assign(N.min(lead, N.abs(q.y.sub(N.abs(q.x))).mul(0.707)))
    }).Else(() => {
      lead.assign(N.min(lead, N.abs(N.abs(q.y.add(0.51)).sub(0.51))))
    })

    const ivory = N.vec3(0.98, 0.866, 0.641).toVar()
    glass.assign(N.mix(glass, ivory, N.sub(1, N.smoothstep(0.014, N.add(0.014, aa), lead))))
    glass.assign(N.mix(glass, N.vec3(0.06, 0.079, 0.093), N.smoothstep(0.528, 0.55, edge)))
    const cuts = N.float(N.abs(N.fract(N.atan(N.max(0.001, q.y), q.x).mul(3.5)).sub(0.5))).toVar()
    const shade = N.float(
      N.select(q.y.greaterThan(0.01), N.smoothstep(0.02, 0.083, cuts), 1),
    ).toVar()
    diffuseColor.rgb.assign(
      N.mix(glass, ivory.mul(N.add(0.65, N.mul(0.35, shade))), N.smoothstep(0.595, 0.617, edge)),
    )

    return diffuseColor.div(N.vec4(N.max(tintSignal, N.vec3(0.0001)), 1))
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// hull.js
export function hullPlanks(m) {
  const plank = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    plank.assign(N.uv())

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const fibre = N.float(
      plank.y
        .mul(435)
        .add(N.mul(2.1, N.sin(plank.y.mul(38).add(plank.x.mul(8)))))
        .add(N.mul(0.65, N.sin(plank.x.mul(24)))),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.996, N.mul(0.081, N.sin(fibre))).add(N.mul(0.044, N.cos(fibre.mul(2.17)))),
    )

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// justice.js
export function waterfall(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const st = N.varyingProperty('vec2')
  const time = N.reference('value', 'float', u.time)
  const grain = N.texture(u.grain.value)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    st.assign(N.uv())
    const p = N.vec3(N.positionGeometry).toVar()
    const a = N.float(N.uv().x.mul(6.283185)).toVar()
    const drop = N.float(N.sub(1, N.uv().y)).toVar()
    const v = N.float(N.sub(1, drop.mul(drop))).toVar()
    st.y.assign(v)
    const crest = N.float(N.exp(drop.negate().mul(14))).toVar()
    const r = N.float(N.add(137, v.mul(12.25)).add(N.mul(4.25, crest))).toVar()
    p.xz.assign(N.normalize(p.xz).mul(r))
    p.y.assign(
      N.mul(114, v)
        .sub(57)
        .add(
          crest.mul(
            N.add(0.16, N.mul(0.115, N.sin(N.mul(73, a).add(time.mul(3))))).add(
              N.mul(0.08, N.sin(N.mul(138, a).sub(time.mul(2)))),
            ),
          ),
        ),
    )
    p.xz.mulAssign(
      N.add(
        1,
        N.mul(0.005, N.sin(a.mul(45).add(time).add(v.mul(23))))
          .add(N.mul(0.007, N.sin(a.mul(98).sub(v.mul(8)).add(time.mul(2)))))
          .mul(N.sub(1, v)),
      ),
    )
    gl_Position.assign(N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(p, 1)))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const v = N.float(st.y).toVar()
    const phase = N.float(N.sqrt(N.sub(1.014, v))).toVar()
    const a = N.float(st.x.mul(6.2831853)).toVar()
    const t = N.float(time.mul(0.196)).toVar()
    const roll = N.float(grain.sample(N.vec2(st.x.mul(8), v.mul(0.42).add(t.mul(0.126)))).r).toVar()
    const u = N.float(
      st.x
        .add(N.mul(0.00042, N.sin(N.mul(41, a).add(v.mul(7)).add(roll.mul(2)))))
        .add(N.mul(0.00013, N.sin(N.mul(169, a).add(N.mul(5, v))))),
    ).toVar()
    const drift = N.float(t.sub(phase)).toVar()
    const channel = N.float(grain.sample(N.vec2(u.mul(22), drift.mul(0.18))).r).toVar()
    const silk = N.float(grain.sample(N.vec2(u.mul(101), drift.mul(0.39))).r).toVar()
    const jet = N.float(
      grain.sample(N.vec2(u.mul(189), drift.mul(0.78).sub(N.mul(0.024, channel)))).r,
    ).toVar()
    const bubbles = N.float(
      grain.sample(N.vec2(st.x.mul(72), drift.mul(4.1).add(silk.mul(0.036)))).r,
    ).toVar()
    const ridges = N.float(
      N.smoothstep(0.23, 0.74, N.mul(0.42, roll).add(N.mul(0.58, channel))),
    ).toVar()
    const streak = N.float(
      N.smoothstep(0.48, 0.78, N.mul(0.41, channel).add(N.mul(0.37, silk)).add(N.mul(0.22, jet))),
    ).toVar()
    const threads = N.float(
      N.smoothstep(0.55, 0.77, jet).mul(N.add(0.29, N.mul(0.71, silk))),
    ).toVar()
    const froth = N.float(
      grain.sample(N.vec2(u.mul(43), drift.mul(1.76).add(N.mul(0.061, jet)))).r,
    ).toVar()
    const rim = N.float(
      N.smoothstep(
        0.96,
        1.01,
        v
          .add(N.mul(0.029, bubbles.sub(0.5)))
          .add(N.mul(0.019, silk))
          .add(N.mul(0.064, froth.sub(0.5))),
      ),
    ).toVar()
    const ribbon = N.float(
      N.smoothstep(0.47, 0.8, N.mul(0.33, jet).add(N.mul(0.36, silk)).add(N.mul(0.31, froth))),
    ).toVar()
    const crest = N.float(N.smoothstep(0.9, 1, v.add(N.mul(0.054, bubbles.sub(0.48))))).toVar()
    const c = N.vec3(
      N.mix(N.vec3(0.003, 0.038, 0.216), N.vec3(0.009, 0.215, 0.598), ridges),
    ).toVar()
    c.addAssign(N.vec3(0.016, 0.094, 0.19).mul(silk))
    c.addAssign(
      N.vec3(0.22, 0.41, 0.53)
        .mul(ribbon)
        .mul(N.add(0.23, N.mul(0.77, bubbles))),
    )
    c.assign(N.mix(c, N.vec3(0.25, 0.705, 0.96), N.mul(0.31, crest).add(N.mul(0.24, jet))))
    c.assign(
      N.mix(
        c,
        N.vec3(0.75, 0.947, 1),
        N.clamp(N.mul(0.73, streak).mul(N.add(0.41, bubbles)).add(N.mul(0.68, threads)), 0, 0.97),
      ),
    )
    c.assign(N.mix(c, N.vec3(0.93, 0.983, 1), N.min(1, rim.add(N.mul(0.36, crest).mul(bubbles)))))
    const fog = N.float(
      N.sub(
        1,
        N.smoothstep(
          0.04,
          0.71,
          v.add(N.mul(0.27, roll.sub(0.56))).add(N.mul(0.121, bubbles.sub(0.5))),
        ),
      ),
    ).toVar()
    c.assign(N.mix(c, N.vec3(0.58, 0.838, 1), fog.mul(0.96)))
    gl_FragColor.assign(N.vec4(c, 1))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function whiteWater(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const st = N.varyingProperty('vec2')
  const grain = N.texture(u.grain.value)
  const time = N.reference('value', 'float', u.time)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    st.assign(N.uv())
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(N.positionGeometry, 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const p = N.vec2(st.sub(0.5)).toVar()
    const mist = N.float(grain.sample(p.mul(2.7).add(time.mul(0.019))).r).toVar()
    const wisp = N.float(grain.sample(p.mul(8).sub(time.mul(0.034)).add(mist.mul(0.38))).r).toVar()
    const depth = N.float(
      N.smoothstep(0.24, 0.59, N.length(p).add(mist.mul(0.2)).add(wisp.mul(0.14))),
    ).toVar()
    gl_FragColor.assign(N.vec4(N.mix(N.vec3(0.018, 0.12, 0.31), N.vec3(0.65, 0.89, 1), depth), 1))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function foam(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const st = N.varyingProperty('vec2')
  const time = N.reference('value', 'float', u.time)
  const offset = N.reference('value', 'float', u.offset)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    st.assign(N.uv())
    const p = N.vec3(N.positionGeometry).toVar()
    p.z.addAssign(
      N.uv()
        .x.mul(0.64)
        .mul(N.sin(N.uv().x.mul(8).sub(time.mul(4)).add(offset).add(N.uv().y))),
    )
    p.y.addAssign(
      N.uv()
        .x.mul(0.25)
        .mul(N.cos(N.uv().x.mul(6).sub(time.mul(3)).add(offset))),
    )
    gl_Position.assign(N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(p, 1)))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const p = N.vec2(st.sub(0.5).mul(N.vec2(1.84, 1))).toVar()
    const a = N.float(N.abs(N.length(p).sub(0.227))).toVar()
    const crest = N.float(
      N.min(a, N.min(N.abs(p.x), N.abs(p.y)).add(N.step(0.33, N.length(p)))),
    ).toVar()
    const c = N.vec3(
      N.mix(
        N.vec3(0.96, 0.95, 0.89),
        N.vec3(0.025, 0.14, 0.23),
        N.sub(1, N.smoothstep(0.02, 0.03, crest)),
      ),
    ).toVar()
    gl_FragColor.assign(N.vec4(c, 1))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// kit.js
export function distantCrown(m, u) {
  const localMatrix = matrixOf()
  const blade = N.attribute('blade', 'vec3')
  const petal = N.varyingProperty('vec3')
  const leafSpace = N.varyingProperty('vec3')
  const wind = N.reference('value', 'float', u.wind)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    petal.assign(blade)
    leafSpace.assign(N.positionGeometry)
    const world = N.vec3(localMatrix[3].xyz).toVar()
    const gust = N.float(wind.mul(1.74).add(world.x.mul(0.62)).add(world.z.mul(0.41))).toVar()
    transformed.x.addAssign(
      N.mul(0.022, N.sin(gust.add(N.positionGeometry.z))).mul(N.max(N.positionGeometry.y, 0)),
    )

    N.If(blade.z.greaterThan(0.5), () => {
      const flutter = N.float(
        N.sin(gust.mul(2.8).add(N.positionGeometry.z.mul(14)).add(N.positionGeometry.y.mul(28))),
      ).toVar()
      transformed.y.addAssign(N.mul(0.017, flutter).mul(blade.y))
      transformed.z.addAssign(N.mul(0.021, flutter).mul(blade.y))
    })

    transformed.z.addAssign(
      N.mul(0.014, N.cos(gust.mul(1.28).add(N.positionGeometry.x.mul(3)))).mul(
        N.max(N.positionGeometry.y, 0),
      ),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const f = N.vec2(
      N.vec2(
        leafSpace.x.add(N.mul(0.65, leafSpace.z)),
        leafSpace.y.sub(N.mul(0.53, leafSpace.z)),
      ).mul(12),
    ).toVar()
    f.x.addAssign(N.mul(0.51, N.floor(f.y)))
    const oval = N.vec2(N.fract(f).sub(0.5)).toVar()
    const tone = N.float(N.fract(N.sin(N.dot(N.floor(f), N.vec2(51.4, 17.7))).mul(1433))).toVar()
    const lobe = N.float(
      N.sub(1, N.smoothstep(0.08, 0.28, N.dot(oval, oval).add(N.mul(0.82, oval.x).mul(oval.y)))),
    ).toVar()
    const scale = N.float(N.sub(1, N.smoothstep(0.17, 0.68, N.fwidth(f.y)))).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.96, scale.mul(N.mul(0.26, tone.sub(0.5)).add(N.mul(0.45, lobe.sub(0.49))))),
    )

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function leafWindPort(m, u) {
  const localMatrix = matrixOf()
  const blade = N.attribute('blade', 'vec3')
  const petal = N.varyingProperty('vec3')
  const leafSpace = N.varyingProperty('vec3')
  const wind = N.reference('value', 'float', u.wind)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    petal.assign(blade)
    leafSpace.assign(N.positionGeometry)
    const world = N.vec3(localMatrix[3].xyz).toVar()
    const gust = N.float(wind.mul(1.74).add(world.x.mul(0.62)).add(world.z.mul(0.41))).toVar()
    transformed.x.addAssign(
      N.mul(0.022, N.sin(gust.add(N.positionGeometry.z))).mul(N.max(N.positionGeometry.y, 0)),
    )

    N.If(blade.z.greaterThan(0.5), () => {
      const flutter = N.float(
        N.sin(gust.mul(2.8).add(N.positionGeometry.z.mul(14)).add(N.positionGeometry.y.mul(28))),
      ).toVar()
      transformed.y.addAssign(N.mul(0.017, flutter).mul(blade.y))
      transformed.z.addAssign(N.mul(0.021, flutter).mul(blade.y))
    })

    transformed.z.addAssign(
      N.mul(0.014, N.cos(gust.mul(1.28).add(N.positionGeometry.x.mul(3)))).mul(
        N.max(N.positionGeometry.y, 0),
      ),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()

    N.If(petal.z.greaterThan(0.5), () => {
      const width = N.float(N.pow(N.max(0, N.sin(petal.y.mul(3.14159))), 0.62)).toVar()
      const curl = N.float(N.sin(petal.y.mul(47))).toVar()

      N.If(N.abs(petal.x).greaterThan(width.mul(N.add(0.947, N.mul(0.053, curl)))), () => {
        N.Discard()
      })

      const vein = N.float(
        N.abs(N.fract(petal.y.sub(N.mul(0.21, N.abs(petal.x))).mul(5)).sub(0.5)),
      ).toVar()
      diffuseColor.rgb.mulAssign(
        N.vec3(N.add(0.96, N.mul(0.29, petal.y)), N.add(1, N.mul(0.18, petal.y)), 0.95).add(
          N.mul(0.19, N.sub(1, N.smoothstep(0.02, 0.086, vein))),
        ),
      )
      diffuseColor.rgb.mulAssign(
        N.add(1.26, N.mul(0.28, N.sub(1, N.smoothstep(0.0, 0.086, N.abs(petal.x))))),
      )
    }).Else(() => {
      const f = N.vec2(
        N.vec2(
          leafSpace.x.add(N.mul(0.65, leafSpace.z)),
          leafSpace.y.sub(N.mul(0.53, leafSpace.z)),
        ).mul(12),
      ).toVar()
      f.x.addAssign(N.mul(0.51, N.floor(f.y)))
      const oval = N.vec2(N.fract(f).sub(0.5)).toVar()
      const tone = N.float(N.fract(N.sin(N.dot(N.floor(f), N.vec2(51.4, 17.7))).mul(1433))).toVar()
      const lobe = N.float(
        N.sub(1, N.smoothstep(0.08, 0.28, N.dot(oval, oval).add(N.mul(0.82, oval.x).mul(oval.y)))),
      ).toVar()
      const scale = N.float(N.sub(1, N.smoothstep(0.17, 0.68, N.fwidth(f.y)))).toVar()
      diffuseColor.rgb.mulAssign(
        N.add(0.96, scale.mul(N.mul(0.26, tone.sub(0.5)).add(N.mul(0.45, lobe.sub(0.49))))),
      )
    })

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function leafWindGarden(m, u) {
  const localMatrix = matrixOf()
  const blade = N.attribute('blade', 'vec3')
  const petal = N.varyingProperty('vec3')
  const leafSpace = N.varyingProperty('vec3')
  const wind = N.reference('value', 'float', u.wind)

  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    petal.assign(blade)
    leafSpace.assign(N.positionGeometry)
    const world = N.vec3(localMatrix[3].xyz).toVar()
    const gust = N.float(wind.mul(1.74).add(world.x.mul(0.62)).add(world.z.mul(0.41))).toVar()
    transformed.x.addAssign(
      N.mul(0.022, N.sin(gust.add(N.positionGeometry.z))).mul(N.max(N.positionGeometry.y, 0)),
    )

    N.If(blade.z.greaterThan(0.5), () => {
      const flutter = N.float(
        N.sin(gust.mul(2.8).add(N.positionGeometry.z.mul(14)).add(N.positionGeometry.y.mul(28))),
      ).toVar()
      transformed.y.addAssign(N.mul(0.017, flutter).mul(blade.y))
      transformed.z.addAssign(N.mul(0.021, flutter).mul(blade.y))
    })

    transformed.z.addAssign(
      N.mul(0.014, N.cos(gust.mul(1.28).add(N.positionGeometry.x.mul(3)))).mul(
        N.max(N.positionGeometry.y, 0),
      ),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()

    N.If(N.positionView.negate().z.lessThan(3.4), () => {
      const radius = N.float(N.length(N.positionView.negate().xy)).toVar()
      const cut = N.float(
        N.smoothstep(0.5, 1.08, radius).add(N.smoothstep(2.15, 3.4, N.positionView.negate().z)),
      ).toVar()

      N.If(
        cut.lessThan(
          N.fract(N.dot(N.floor(N.screenCoordinate.xy), N.vec2(0.25, 0.6875))).add(0.001),
        ),
        () => {
          N.Discard()
        },
      )
    })

    N.If(petal.z.greaterThan(0.5), () => {
      const width = N.float(N.pow(N.max(0, N.sin(petal.y.mul(3.14159))), 0.62)).toVar()
      const curl = N.float(N.sin(petal.y.mul(47))).toVar()

      N.If(N.abs(petal.x).greaterThan(width.mul(N.add(0.947, N.mul(0.053, curl)))), () => {
        N.Discard()
      })

      const vein = N.float(
        N.abs(N.fract(petal.y.sub(N.mul(0.21, N.abs(petal.x))).mul(5)).sub(0.5)),
      ).toVar()
      diffuseColor.rgb.mulAssign(
        N.vec3(N.add(0.96, N.mul(0.29, petal.y)), N.add(1, N.mul(0.18, petal.y)), 0.95).add(
          N.mul(0.19, N.sub(1, N.smoothstep(0.02, 0.086, vein))),
        ),
      )
      diffuseColor.rgb.mulAssign(
        N.add(1.26, N.mul(0.28, N.sub(1, N.smoothstep(0.0, 0.086, N.abs(petal.x))))),
      )
    }).Else(() => {
      const f = N.vec2(
        N.vec2(
          leafSpace.x.add(N.mul(0.65, leafSpace.z)),
          leafSpace.y.sub(N.mul(0.53, leafSpace.z)),
        ).mul(12),
      ).toVar()
      f.x.addAssign(N.mul(0.51, N.floor(f.y)))
      const oval = N.vec2(N.fract(f).sub(0.5)).toVar()
      const tone = N.float(N.fract(N.sin(N.dot(N.floor(f), N.vec2(51.4, 17.7))).mul(1433))).toVar()
      const lobe = N.float(
        N.sub(1, N.smoothstep(0.08, 0.28, N.dot(oval, oval).add(N.mul(0.82, oval.x).mul(oval.y)))),
      ).toVar()
      const scale = N.float(N.sub(1, N.smoothstep(0.17, 0.68, N.fwidth(f.y)))).toVar()
      diffuseColor.rgb.mulAssign(
        N.add(0.96, scale.mul(N.mul(0.26, tone.sub(0.5)).add(N.mul(0.45, lobe.sub(0.49))))),
      )
    })

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function facadePort(m) {
  const localMatrix = matrixOf()
  const surfacePoint = N.varyingProperty('vec3')
  const tintSignal = tintOf()
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    surfacePoint.assign(N.modelWorldMatrix.mul(localMatrix).mul(N.vec4(transformed, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor.mul(N.vec4(tintSignal, 1))).toVar()
    const p = N.vec3(surfacePoint).toVar()
    const q = N.vec2(p.xz.add(N.vec2(0.36, 0.95).mul(p.y))).toVar()
    const grit = N.float(
      N.fract(N.sin(N.dot(N.floor(q.mul(72)), N.vec2(12.9898, 78.233))).mul(43758.5453)),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.add(0.955, N.mul(0.09, grit)))
    const slopeNormal = N.vec3(N.abs(N.normalize(N.cross(N.dFdx(p), N.dFdy(p))))).toVar()
    const fade = N.float(N.sub(1, N.smoothstep(60, 150, N.distance(p, N.cameraPosition)))).toVar()

    N.If(
      slopeNormal.y
        .greaterThan(0.35)
        .and(slopeNormal.y.lessThan(0.965))
        .and(diffuseColor.r.greaterThan(diffuseColor.g.mul(1.6))),
      () => {
        const tile = N.vec2(N.vec2(p.x.add(p.z).mul(3.7), p.y.mul(5))).toVar()
        diffuseColor.rgb.mulAssign(
          N.add(
            1,
            fade.mul(
              N.mul(0.14, N.cos(N.mul(6.283, tile.x))).sub(
                N.mul(0.27, N.smoothstep(0.85, 1, N.fract(tile.y))),
              ),
            ),
          ),
        )
      },
    )

    N.If(
      slopeNormal.y
        .lessThan(0.02)
        .and(diffuseColor.r.greaterThan(0.52))
        .and(diffuseColor.b.greaterThan(0.27)),
      () => {
        const st = N.vec2(N.vec2(p.x.add(p.z).mul(0.82), p.y.mul(1.68))).toVar()
        st.x.addAssign(N.mul(0.5, N.mod(N.floor(st.y), 2)))
        diffuseColor.rgb.mulAssign(
          N.sub(
            1,
            fade.mul(
              N.mul(
                0.15,
                N.smoothstep(
                  0.46,
                  0.499,
                  N.max(N.abs(N.fract(st.x).sub(0.5)), N.abs(N.fract(st.y).sub(0.5))),
                ),
              ).add(N.mul(0.07, N.fract(N.sin(N.dot(N.floor(st), N.vec2(11, 29))).mul(4512)))),
            ),
          ),
        )
      },
    )

    N.If(
      p.x
        .greaterThan(600)
        .and(slopeNormal.y.greaterThan(0.999))
        .and(N.abs(p.y.sub(2.54)).lessThan(0.022))
        .and(diffuseColor.g.greaterThan(diffuseColor.r.mul(1.45))),
      () => {
        const turf = N.float(
          N.sin(p.x.mul(0.97).add(p.z.mul(0.55))).add(N.cos(N.mul(1.6, p.z).sub(N.mul(0.38, p.x)))),
        ).toVar()
        const grass = N.float(
          N.sin(q.x.mul(48).add(N.cos(q.y.mul(14)))).mul(N.sin(q.y.mul(24).add(q.x.mul(11)))),
        ).toVar()
        diffuseColor.rgb.mulAssign(
          N.vec3(0.99, 0.92, 0.86)
            .add(N.mul(0.104, turf))
            .add(fade.mul(N.mul(0.16, grass).add(N.mul(0.2, grit.sub(0.5))))),
        )
      },
    )

    N.If(
      slopeNormal.y
        .greaterThan(0.999)
        .and(N.abs(p.y.sub(2.54)).lessThan(0.002).or(p.y.greaterThanEqual(21.95))),
      () => {
        const t = N.vec2(q.mul(N.vec2(0.94, 1.8))).toVar()
        t.x.addAssign(N.mul(0.5, N.mod(N.floor(t.y), 2)))
        const uv = N.vec2(N.abs(N.fract(t).sub(0.5))).toVar()
        const seam = N.float(N.smoothstep(0.465, 0.5, N.max(uv.x, uv.y))).toVar()
        const stain = N.float(
          N.fract(N.sin(N.dot(N.floor(t), N.vec2(7.13, 28.1))).mul(4231)),
        ).toVar()
        diffuseColor.rgb.mulAssign(
          N.add(1, fade.mul(N.float(-0.13).add(stain.mul(0.18)).sub(N.mul(0.38, seam)))),
        )
      },
    )

    diffuseColor.rgb.mulAssign(N.add(0.54, N.mul(0.46, N.smoothstep(0.0, 2.35, p.y))))

    return diffuseColor.div(N.vec4(N.max(tintSignal, N.vec3(0.0001)), 1))
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function facadeShop(m, u) {
  const localMatrix = matrixOf()
  const surfacePoint = N.varyingProperty('vec3')
  const roomLight = N.reference('value', 'vec4', u.roomLight)
  const tintSignal = tintOf()
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    surfacePoint.assign(N.modelWorldMatrix.mul(localMatrix).mul(N.vec4(transformed, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor.mul(N.vec4(tintSignal, 1))).toVar()
    const p = N.vec3(surfacePoint).toVar()
    const q = N.vec2(p.xz.add(N.vec2(0.36, 0.95).mul(p.y))).toVar()
    const grit = N.float(
      N.fract(N.sin(N.dot(N.floor(q.mul(72)), N.vec2(12.9898, 78.233))).mul(43758.5453)),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.add(0.955, N.mul(0.09, grit)))
    const slopeNormal = N.vec3(N.abs(N.normalize(N.cross(N.dFdx(p), N.dFdy(p))))).toVar()
    const fade = N.float(N.sub(1, N.smoothstep(60, 150, N.distance(p, N.cameraPosition)))).toVar()

    N.If(
      slopeNormal.y
        .greaterThan(0.35)
        .and(slopeNormal.y.lessThan(0.965))
        .and(diffuseColor.r.greaterThan(diffuseColor.g.mul(1.6))),
      () => {
        const tile = N.vec2(N.vec2(p.x.add(p.z).mul(3.7), p.y.mul(5))).toVar()
        diffuseColor.rgb.mulAssign(
          N.add(
            1,
            fade.mul(
              N.mul(0.14, N.cos(N.mul(6.283, tile.x))).sub(
                N.mul(0.27, N.smoothstep(0.85, 1, N.fract(tile.y))),
              ),
            ),
          ),
        )
      },
    )

    N.If(
      slopeNormal.y
        .lessThan(0.02)
        .and(diffuseColor.r.greaterThan(0.52))
        .and(diffuseColor.b.greaterThan(0.27)),
      () => {
        const st = N.vec2(N.vec2(p.x.add(p.z).mul(0.82), p.y.mul(1.68))).toVar()
        st.x.addAssign(N.mul(0.5, N.mod(N.floor(st.y), 2)))
        diffuseColor.rgb.mulAssign(
          N.sub(
            1,
            fade.mul(
              N.mul(
                0.15,
                N.smoothstep(
                  0.46,
                  0.499,
                  N.max(N.abs(N.fract(st.x).sub(0.5)), N.abs(N.fract(st.y).sub(0.5))),
                ),
              ).add(N.mul(0.07, N.fract(N.sin(N.dot(N.floor(st), N.vec2(11, 29))).mul(4512)))),
            ),
          ),
        )
      },
    )

    N.If(
      p.x
        .greaterThan(600)
        .and(slopeNormal.y.greaterThan(0.999))
        .and(N.abs(p.y.sub(2.54)).lessThan(0.022))
        .and(diffuseColor.g.greaterThan(diffuseColor.r.mul(1.45))),
      () => {
        const turf = N.float(
          N.sin(p.x.mul(0.97).add(p.z.mul(0.55))).add(N.cos(N.mul(1.6, p.z).sub(N.mul(0.38, p.x)))),
        ).toVar()
        const grass = N.float(
          N.sin(q.x.mul(48).add(N.cos(q.y.mul(14)))).mul(N.sin(q.y.mul(24).add(q.x.mul(11)))),
        ).toVar()
        diffuseColor.rgb.mulAssign(
          N.vec3(0.99, 0.92, 0.86)
            .add(N.mul(0.104, turf))
            .add(fade.mul(N.mul(0.16, grass).add(N.mul(0.2, grit.sub(0.5))))),
        )
      },
    )

    N.If(
      slopeNormal.y
        .greaterThan(0.999)
        .and(N.abs(p.y.sub(2.54)).lessThan(0.002).or(p.y.greaterThanEqual(21.95))),
      () => {
        const t = N.vec2(q.mul(N.vec2(0.94, 1.8))).toVar()
        t.x.addAssign(N.mul(0.5, N.mod(N.floor(t.y), 2)))
        const uv = N.vec2(N.abs(N.fract(t).sub(0.5))).toVar()
        const seam = N.float(N.smoothstep(0.465, 0.5, N.max(uv.x, uv.y))).toVar()
        const stain = N.float(
          N.fract(N.sin(N.dot(N.floor(t), N.vec2(7.13, 28.1))).mul(4231)),
        ).toVar()
        diffuseColor.rgb.mulAssign(
          N.add(1, fade.mul(N.float(-0.13).add(stain.mul(0.18)).sub(N.mul(0.38, seam)))),
        )
      },
    )

    diffuseColor.rgb.mulAssign(N.add(0.54, N.mul(0.46, N.smoothstep(0.0, 2.35, p.y))))
    const gap = N.float(roomLight.y.mul(1.6).div(roomLight.z)).toVar()
    const dx = N.float(roomLight.x.sub(p.x)).toVar()
    const pane = N.vec2(
      N.vec2(p.z.sub(N.mul(0.354, dx)), p.y.add(N.mul(0.455, dx)).sub(2.38)),
    ).toVar()
    pane.x.assign(
      N.fract(pane.x.div(gap).add(N.mul(0.5, roomLight.z)))
        .sub(0.5)
        .mul(gap),
    )
    const border = N.vec2(
      N.sub(1, N.smoothstep(N.vec2(0.542, 0.929), N.vec2(0.732, 1.132), N.abs(pane))).mul(
        N.smoothstep(N.vec2(0.01), N.vec2(0.088), N.abs(pane)),
      ),
    ).toVar()
    const sun = N.float(
      border.x
        .mul(border.y)
        .mul(N.sub(1, N.smoothstep(0.43, 0.52, N.abs(p.z.sub(N.mul(0.354, dx))).div(roomLight.y))))
        .mul(roomLight.w),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.vec3(0.946, 0.905, 0.912).add(sun.mul(N.vec3(0.87, 0.667, 0.443))))

    N.If(p.y.lessThan(0.035), () => {
      const grain = N.float(
        N.sin(
          p.x
            .mul(194)
            .add(N.mul(0.7, N.sin(p.z.mul(2.8))))
            .add(N.mul(3, N.sin(p.x.mul(19).add(p.z.mul(0.6))))),
        ),
      ).toVar()
      diffuseColor.rgb.mulAssign(N.add(1, N.mul(0.058, grain)))
    })

    return diffuseColor.div(N.vec4(N.max(tintSignal, N.vec3(0.0001)), 1))
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function facadeGarden(m) {
  const localMatrix = matrixOf()
  const surfacePoint = N.varyingProperty('vec3')
  const tintSignal = tintOf()
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    surfacePoint.assign(N.modelWorldMatrix.mul(localMatrix).mul(N.vec4(transformed, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor.mul(N.vec4(tintSignal, 1))).toVar()
    const p = N.vec3(surfacePoint).toVar()
    const q = N.vec2(p.xz.add(N.vec2(0.36, 0.95).mul(p.y))).toVar()
    const grit = N.float(
      N.fract(N.sin(N.dot(N.floor(q.mul(72)), N.vec2(12.9898, 78.233))).mul(43758.5453)),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.add(0.955, N.mul(0.09, grit)))
    const slopeNormal = N.vec3(N.abs(N.normalize(N.cross(N.dFdx(p), N.dFdy(p))))).toVar()
    const fade = N.float(N.sub(1, N.smoothstep(60, 150, N.distance(p, N.cameraPosition)))).toVar()

    N.If(
      slopeNormal.y
        .greaterThan(0.35)
        .and(slopeNormal.y.lessThan(0.965))
        .and(diffuseColor.r.greaterThan(diffuseColor.g.mul(1.6))),
      () => {
        const tile = N.vec2(N.vec2(p.x.add(p.z).mul(3.7), p.y.mul(5))).toVar()
        diffuseColor.rgb.mulAssign(
          N.add(
            1,
            fade.mul(
              N.mul(0.14, N.cos(N.mul(6.283, tile.x))).sub(
                N.mul(0.27, N.smoothstep(0.85, 1, N.fract(tile.y))),
              ),
            ),
          ),
        )
      },
    )

    N.If(
      slopeNormal.y
        .lessThan(0.02)
        .and(diffuseColor.r.greaterThan(0.52))
        .and(diffuseColor.b.greaterThan(0.27)),
      () => {
        const st = N.vec2(N.vec2(p.x.add(p.z).mul(0.82), p.y.mul(1.68))).toVar()
        st.x.addAssign(N.mul(0.5, N.mod(N.floor(st.y), 2)))
        diffuseColor.rgb.mulAssign(
          N.sub(
            1,
            fade.mul(
              N.mul(
                0.15,
                N.smoothstep(
                  0.46,
                  0.499,
                  N.max(N.abs(N.fract(st.x).sub(0.5)), N.abs(N.fract(st.y).sub(0.5))),
                ),
              ).add(N.mul(0.07, N.fract(N.sin(N.dot(N.floor(st), N.vec2(11, 29))).mul(4512)))),
            ),
          ),
        )
      },
    )

    N.If(
      p.x
        .greaterThan(600)
        .and(slopeNormal.y.greaterThan(0.999))
        .and(N.abs(p.y.sub(2.54)).lessThan(0.022))
        .and(diffuseColor.g.greaterThan(diffuseColor.r.mul(1.45))),
      () => {
        const turf = N.float(
          N.sin(p.x.mul(0.97).add(p.z.mul(0.55))).add(N.cos(N.mul(1.6, p.z).sub(N.mul(0.38, p.x)))),
        ).toVar()
        const grass = N.float(
          N.sin(q.x.mul(48).add(N.cos(q.y.mul(14)))).mul(N.sin(q.y.mul(24).add(q.x.mul(11)))),
        ).toVar()
        diffuseColor.rgb.mulAssign(
          N.vec3(0.99, 0.92, 0.86)
            .add(N.mul(0.104, turf))
            .add(fade.mul(N.mul(0.16, grass).add(N.mul(0.2, grit.sub(0.5))))),
        )
      },
    )

    N.If(
      N.abs(p.x.sub(760))
        .lessThan(16)
        .and(p.z.lessThan(-50))
        .and(p.z.greaterThan(-133))
        .and(p.y.lessThan(6.55))
        .and(diffuseColor.r.greaterThan(0.102))
        .and(diffuseColor.r.lessThan(0.46))
        .and(diffuseColor.g.lessThan(0.136)),
      () => {
        const grain = N.float(
          p.z.mul(48).add(N.mul(2.7, N.sin(p.y.mul(2.1).add(N.mul(0.7, N.cos(p.z.mul(9))))))),
        ).toVar()
        diffuseColor.rgb.mulAssign(
          N.add(
            1,
            N.mul(0.071, N.sin(grain))
              .add(N.mul(0.043, N.cos(grain.mul(2.7))))
              .mul(N.sub(1, N.smoothstep(5, 22, N.distance(p, N.cameraPosition)))),
          ),
        )
      },
    )

    N.If(
      slopeNormal.y
        .lessThan(0.04)
        .and(diffuseColor.g.greaterThan(diffuseColor.r.mul(2)))
        .and(diffuseColor.g.greaterThan(diffuseColor.b.mul(1.28))),
      () => {
        const panel = N.vec2(N.vec2(p.x.add(p.z), p.y)).toVar()
        const cut = N.vec2(N.vec2(panel.x.add(panel.y), panel.y.sub(panel.x)).mul(4.6)).toVar()
        const fleck = N.float(
          N.fract(N.sin(N.dot(N.floor(cut), N.vec2(7.39, 29.74))).mul(4392)),
        ).toVar()
        const seam = N.float(
          N.max(N.abs(N.fract(cut.x).sub(0.5)), N.abs(N.fract(cut.y).sub(0.5))),
        ).toVar()
        const wash = N.float(
          N.sin(panel.x.mul(3.7).add(N.mul(0.7, N.sin(panel.y.mul(4.1))))).mul(
            N.sin(panel.y.mul(2.3).add(N.cos(panel.x.mul(3.7)))),
          ),
        ).toVar()
        diffuseColor.rgb.mulAssign(
          N.add(1, N.mul(0.155, wash)).add(
            N.mul(0.53, fleck.sub(0.5))
              .sub(N.mul(0.28, N.smoothstep(0.44, 0.5, seam)))
              .mul(N.sub(1, N.smoothstep(9, 34, N.distance(p, N.cameraPosition)))),
          ),
        )
      },
    )

    const quay = N.vec2(N.vec2(N.abs(p.x.sub(760)), p.z)).toVar()
    const woodDeck = N.bool(
      N.abs(p.y.sub(2.54))
        .lessThan(0.002)
        .and(
          quay.x
            .greaterThanEqual(16)
            .and(quay.x.lessThanEqual(48))
            .and(N.abs(p.z.sub(56)).lessThan(4))
            .or(
              N.abs(quay.x.sub(29)).lessThan(3).and(p.z.greaterThanEqual(27)).and(p.z.lessThan(72)),
            ),
        ),
    ).toVar()

    N.If(woodDeck.and(slopeNormal.y.greaterThan(0.999)), () => {
      const board = N.vec2(N.select(N.abs(p.z.sub(56)).lessThan(4), quay.yx, quay)).toVar()
      const grain = N.float(
        board.y
          .mul(176)
          .add(N.mul(2.9, N.sin(board.x.mul(2.2).add(N.mul(0.4, N.cos(board.y.mul(41)))))))
          .add(N.mul(1.3, N.sin(board.x.mul(6)))),
      ).toVar()
      const ink = N.float(
        N.mul(0.095, N.sin(grain))
          .add(N.mul(0.061, N.cos(grain.mul(1.9))))
          .add(N.mul(0.068, N.sin(grain.mul(0.37)))),
      ).toVar()
      diffuseColor.rgb.mulAssign(
        N.add(1, ink.mul(N.sub(1, N.smoothstep(0.4, 3.7, N.fwidth(grain))))),
      )
    }).ElseIf(
      slopeNormal.y.greaterThan(0.999).and(
        N.abs(p.y.sub(2.54))
          .lessThan(0.002)
          .or(p.y.greaterThanEqual(21.95))
          .or(N.abs(p.y.sub(7.22)).lessThan(0.002))
          .or(N.abs(p.y.sub(2.555)).lessThan(0.001)),
      ),
      () => {
        const t = N.vec2(q.mul(N.vec2(0.94, 1.8))).toVar()
        t.x.addAssign(N.mul(0.5, N.mod(N.floor(t.y), 2)))
        const uv = N.vec2(N.abs(N.fract(t).sub(0.5))).toVar()
        const seam = N.float(N.smoothstep(0.465, 0.5, N.max(uv.x, uv.y))).toVar()
        const stain = N.float(
          N.fract(N.sin(N.dot(N.floor(t), N.vec2(7.13, 28.1))).mul(4231)),
        ).toVar()
        diffuseColor.rgb.mulAssign(
          N.add(1, fade.mul(N.float(-0.13).add(stain.mul(0.18)).sub(N.mul(0.38, seam)))),
        )
      },
    )

    diffuseColor.rgb.mulAssign(N.add(0.54, N.mul(0.46, N.smoothstep(0.0, 2.35, p.y))))

    return diffuseColor.div(N.vec4(N.max(tintSignal, N.vec3(0.0001)), 1))
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// planting.js
export function vineWind(m, u) {
  const localMatrix = matrixOf()
  const wind = N.reference('value', 'float', u.wind)
  const leafNormal = N.property('vec3')
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const root = N.vec3(N.modelWorldMatrix.mul(localMatrix[3]).xyz).toVar()
    const gust = N.float(N.sin(root.x.mul(0.83).add(root.z.mul(0.57)).add(wind.mul(2.47)))).toVar()
    const fade = N.float(N.sub(1, N.smoothstep(16, 26, N.distance(N.cameraPosition, root)))).toVar()
    transformed.x.addAssign(transformed.y.mul(transformed.y).mul(N.add(0.58, N.mul(0.43, gust))))
    transformed.z.addAssign(
      N.mul(0.16, transformed.y).mul(N.sin(wind.mul(2.65).add(root.z.mul(2)))),
    )
    transformed.mulAssign(fade)

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    leafNormal.assign(N.normalize(N.mat3(N.cameraViewMatrix).mul(N.vec3(0.03, 1, 0.09))))

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.normalNode = leafNormal
  m.colorNode = paintSurface()
  return m
}

// rooms.js
export function floorShadow(options) {
  const m = unlitSurface(options)

  const localMatrix = matrixOf()
  const local = N.varyingProperty('vec2')
  const size = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    size.assign(N.vec2(N.length(localMatrix[0].xyz), N.length(localMatrix[1].xyz)))
    local.assign(N.uv().sub(0.5).mul(size))
    gl_Position.assign(
      N.cameraProjectionMatrix
        .mul(N.modelViewMatrix)
        .mul(localMatrix)
        .mul(N.vec4(N.positionGeometry, 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const q = N.vec2(N.abs(local).sub(size.mul(0.5)).add(0.505)).toVar()
    const d = N.float(N.length(N.max(q, 0)).add(N.min(N.max(q.x, q.y), 0))).toVar()
    const shade = N.float(
      N.mul(0.34, N.sub(1, N.smoothstep(-0.13, 0.44, d))).add(
        N.mul(0.19, N.sub(1, N.smoothstep(-0.06, 0.116, d))),
      ),
    ).toVar()
    gl_FragColor.assign(N.vec4(0.031, 0.011, 0.027, shade))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function boilerSteam(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const v = N.varyingProperty('vec2')
  const t = N.reference('value', 'float', u.t)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    v.assign(N.uv())
    const p = N.vec3(N.positionGeometry).toVar()
    p.x.addAssign(
      N.uv()
        .y.mul(0.096)
        .mul(N.sin(N.uv().y.mul(6.3).sub(t.mul(2.3)))),
    )
    p.z.addAssign(
      N.uv()
        .y.mul(0.063)
        .mul(N.cos(N.uv().y.mul(7.2).sub(t.mul(1.7)))),
    )
    gl_Position.assign(N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(p, 1)))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const a = N.float(
      N.add(
        0.05,
        N.mul(
          0.037,
          N.sin(
            N.mul(10, v.y)
              .sub(N.mul(3, t))
              .add(N.sin(v.x.mul(12.566))),
          ),
        ),
      ),
    ).toVar()
    gl_FragColor.assign(N.vec4(0.89, 0.93, 1, a.mul(N.sub(1, N.smoothstep(0.05, 1, v.y)))))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// splash.js
export function droplets(options) {
  const m = unlitSurface(options)
  const u = m.uniforms

  const strength = N.varyingProperty('float')
  const swimmer = N.reference('value', 'vec4', u.swimmer)
  const time = N.reference('value', 'float', u.time)
  const scale = N.reference('value', 'float', u.scale)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const gl_PointSize = N.float(1).toVar()
    const id = N.float(N.float(N.instanceIndex)).toVar()
    const f = N.float(N.fract(N.mul(0.75487766, id))).toVar()
    const a = N.float(id.mul(2.39996)).toVar()
    const v = N.float(N.fract(id.mul(0.419643))).toVar()
    const impact = N.bool(id.lessThan(118)).toVar()
    const t = N.float(N.select(impact, swimmer.w, N.fract(time.mul(2.5).add(v)).mul(0.4))).toVar()
    const life = N.float(
      N.select(impact, N.add(0.29, N.mul(0.43, f)), N.add(0.22, N.mul(0.15, f))),
    ).toVar()
    const radius = N.float(
      N.select(impact, N.add(0.13, t.mul(N.add(1.25, N.mul(2, v)))), N.add(0.29, N.mul(0.78, t))),
    ).toVar()
    const h = N.float(N.max(0, t.mul(life.sub(t))).mul(N.select(impact, 8, 7))).toVar()
    const p = N.vec3(
      N.vec3(swimmer.x.add(N.sin(a).mul(radius)), h.add(0.05), swimmer.y.add(N.cos(a).mul(radius))),
    ).toVar()
    const eye = N.vec4(N.modelViewMatrix.mul(N.vec4(p, 1))).toVar()
    gl_Position.assign(N.cameraProjectionMatrix.mul(eye))
    gl_PointSize.assign(
      N.clamp(N.add(0.018, N.mul(0.031, v)).mul(scale).div(N.max(0.1, eye.z.negate())), 1, 22),
    )
    strength.assign(
      N.sub(1, N.smoothstep(life.mul(0.5), life, t))
        .mul(N.select(impact, 1, swimmer.z))
        .mul(N.smoothstep(0, 0.047, swimmer.w)),
    )
    gl_Position.xy.addAssign(
      N.positionGeometry.xy.mul(gl_PointSize).mul(gl_Position.w).div(N.screenSize),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const d = N.float(N.length(N.uv().sub(0.5))).toVar()
    gl_FragColor.assign(N.vec4(0.87, 0.98, 1, strength.mul(N.sub(1, N.smoothstep(0.26, 0.5, d)))))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// spray.js
export function spray(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const splash = N.attribute('splash', 'vec4')
  const brightness = N.varyingProperty('float')
  const time = N.reference('value', 'float', u.time)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const arc = N.float(splash.z).toVar()
    const seconds = N.float(N.fract(splash.y.add(time.mul(0.424))).mul(2.36)).toVar()
    const radial = N.vec2(N.vec2(N.sin(splash.x), N.cos(splash.x))).toVar()
    const lift = N.float(N.add(1.4, arc.mul(4.2))).toVar()
    const y = N.float(N.add(0.23, seconds.mul(lift.sub(N.mul(4.9, seconds))))).toVar()
    const speed = N.float(lift.sub(N.mul(9.8, seconds))).toVar()
    const radius = N.float(N.sub(150.9, N.add(3.1, arc.mul(2.6)).mul(seconds))).toVar()
    const center = N.vec3(N.vec3(radial.x.mul(radius), y, radial.y.mul(radius))).toVar()
    const scale = N.float(
      N.add(0.014, N.mul(0.058, splash.w))
        .mul(N.smoothstep(0.0, 0.23, seconds))
        .mul(N.sub(1, N.smoothstep(1.61, 2.36, seconds))),
    ).toVar()
    const size = N.vec3(N.vec3(1, N.add(1, N.abs(speed).mul(0.32)), 1)).toVar()
    const p = N.vec3(center.add(N.positionGeometry.mul(scale).mul(size))).toVar()
    p.xz.subAssign(radial.mul(N.positionGeometry.y).mul(scale).mul(N.sign(speed)).mul(1.4))
    brightness.assign(N.add(0.76, N.mul(0.24, splash.w)))
    gl_Position.assign(N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(p, 1)))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    gl_FragColor.assign(N.vec4(N.vec3(0.83, 0.96, 1).mul(brightness), 1))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// water.js
export function ocean(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const projected = N.varyingProperty('vec4')
  const point = N.varyingProperty('vec3')
  const time = N.reference('value', 'float', u.time)
  const textureMatrix = N.reference('value', 'mat4', u.textureMatrix)
  const tDiffuse = N.texture(u.tDiffuse.value)
  const grain = N.texture(u.grain.value)
  const railWake = N.reference('value', u.railWake.value?.isColor ? 'color' : 'vec3', u.railWake)
  const shipWake = N.reference('value', 'vec4', u.shipWake)
  const wakes = N.uniformArray(u.wakes.value, 'vec4')
  const swimmer = N.reference('value', 'vec4', u.swimmer)
  const moored = N.uniformArray(u.moorings.value, 'vec4')
  const trailCount = u.trail.value.length
  const trail = N.uniformArray(u.trail.value, 'vec4')
  const sunDirection = N.reference('value', 'vec3', u.sunDirection)
  const strokeAxis = N.reference('value', 'vec2', u.strokeAxis)
  const sunlight = N.reference('value', 'float', u.sunlight)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    point.assign(N.modelWorldMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz)
    const p = N.vec2(point.xz).toVar()
    const outside = N.float(
      N.smoothstep(264, 310, N.length(p.sub(N.vec2(0, -248)))).mul(
        N.smoothstep(100, 160, N.max(N.abs(p.x), p.y)),
      ),
    ).toVar()
    const swell = N.float(
      N.mul(0.21, N.sin(p.y.mul(0.19).add(time.mul(1.32)))).add(
        N.mul(0.084, N.sin(p.x.mul(0.23).sub(p.y.mul(0.12)).sub(time.mul(1.57)))),
      ),
    ).toVar()
    point.y.addAssign(outside.mul(swell))
    projected.assign(textureMatrix.mul(N.vec4(N.positionGeometry.xy, point.y, 1)))
    gl_Position.assign(N.cameraProjectionMatrix.mul(N.cameraViewMatrix).mul(N.vec4(point, 1)))

    return gl_Position
  })

  const foot = N.Fn(([point, centre, extent]) => {
    return N.length(N.max(N.abs(point.sub(centre)).sub(extent), N.vec2(0)))
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const p = N.vec2(point.xz).toVar()
    const brink = N.float(N.length(p.sub(N.vec2(760, -128)))).toVar()
    const d = N.float(N.distance(N.cameraPosition, point)).toVar()
    const horizon = N.vec3(
      N.mix(N.vec3(0.035, 0.085, 0.19), N.vec3(0.56, 0.82, 0.97), sunlight),
    ).toVar()
    const view = N.vec3(N.normalize(N.cameraPosition.sub(point))).toVar()
    const a = N.float(grain.sample(p.mul(N.vec2(0.025, 0.092)).add(time.mul(0.014))).r).toVar()
    const b = N.float(grain.sample(p.yx.mul(N.vec2(0.051, 0.024)).sub(time.mul(0.017))).r).toVar()
    const fine = N.float(N.sub(1, N.smoothstep(24, 92, d))).toVar()
    const detail = N.float(
      N.sub(1, N.smoothstep(0.05, 0.48, N.max(N.fwidth(p.x), N.fwidth(p.y)))),
    ).toVar()
    // All frequencies are in metres. Fade the short waves before they alias at
    // grazing angles. The two long components differentiate the vertex swell.
    const offshore = N.smoothstep(100, 178, N.max(N.abs(p.x), p.y)).toVar()
    const waves = N.vec2(N.dot(p, N.vec2(0.84, -0.54)), N.dot(p, N.vec2(0.54, 0.84))).toVar()
    const longSlope = N.vec2(
      N.cos(p.x.mul(0.23).sub(p.y.mul(0.12)).sub(time.mul(1.57))).mul(0.01932),
      N.cos(p.y.mul(0.19).add(time.mul(1.32))).mul(0.0399),
    ).toVar()
    longSlope.y.subAssign(longSlope.x.mul(0.12 / 0.23))
    const slope = N.cos(
      waves
        .mul(N.vec2(1.31, 2.17))
        .add(time.mul(N.vec2(-1.67, 2.13)))
        .add(N.vec2(a, b).mul(3.2)),
    ).toVar()
    const phase = N.sin(waves.y.mul(4.1).add(a.mul(4.5)).add(time.mul(2.43)))
      .mul(detail)
      .toVar()
    const capillary = N.sin(
      waves.yx
        .mul(N.vec2(12.4, 7.4))
        .add(slope.mul(2.3))
        .add(time.mul(N.vec2(4.13, -3.15))),
    )
      .mul(detail)
      .toVar()
    const lace = grain
      .sample(
        waves.mul(N.vec2(0.165, 0.41)).add(N.vec2(a.mul(0.083), b.mul(0.047).add(time.mul(0.094)))),
      )
      .r.toVar()
    const swirl = N.sin(waves.y.mul(14).add(waves.x.mul(2.4)).add(lace.mul(7)).add(time.mul(4.5)))
      .mul(detail)
      .toVar()
    const micro = grain
      .sample(
        waves
          .mul(N.vec2(0.41, 1.16))
          .add(slope.mul(0.04))
          .add(time.mul(N.vec2(-0.019, 0.132))),
      )
      .r.sub(0.5)
      .mul(detail)
      .toVar()
    // Short wind streaks run across the longer swell. Gate their frequency
    // by projected width so small features dissolve before the skyline.
    const stipple = grain
      .sample(
        waves
          .mul(N.vec2(1.72, 2.54))
          .add(time.mul(N.vec2(-0.035, 0.26)))
          .add(slope.mul(0.085)),
      )
      .r.sub(0.5)
      .mul(detail)
      .toVar()
    const hairs = N.sin(
      waves.y
        .mul(48)
        .add(waves.x.mul(6))
        .add(time.mul(8.6))
        .add(micro.mul(8))
        .add(phase.mul(2))
        .add(stipple.mul(3.4)),
    )
      .mul(N.oneMinus(N.smoothstep(0.012, 0.064, N.fwidth(waves.y))))
      .toVar()
    const shift = N.vec2(
      a.sub(b).mul(0.58).add(slope.x.mul(0.145)).add(capillary.x.mul(0.067)).add(micro.mul(0.24)),
      b
        .sub(0.5)
        .mul(0.56)
        .add(slope.y.mul(0.19))
        .add(phase.mul(0.116))
        .add(swirl.mul(0.075))
        .add(micro.mul(0.49))
        .add(hairs.mul(0.059)),
    ).toVar()
    const tilt = N.vec2(N.dot(shift, N.vec2(0.84, 0.54)), N.dot(shift, N.vec2(-0.54, 0.84)))
      .mul(N.mix(0.38, 0.55, offshore))
      .mul(N.mix(0.32, 1, detail))
      .sub(longSlope.mul(offshore))
      .toVar()
    const normal = N.normalize(N.vec3(tilt.x, 1, tilt.y)).toVar()
    const grazing = N.oneMinus(N.clamp(N.dot(view, normal), 0, 1)).toVar()
    // Project the *change* in reflected ray to camera axes. Vertical
    // reflections retain a long silhouette with thin crosswind interruptions.
    const reflected = N.reflect(view.negate(), normal).toVar()
    const delta = reflected.sub(N.vec3(view.x.negate(), view.y, view.z.negate())).toVar()
    const bend = N.cameraViewMatrix.mul(N.vec4(delta, 0)).xy.toVar()
    const uv = projected.xy.div(projected.w).toVar()
    const flow = bend
      .mul(N.vec2(0.046, -0.103))
      .mul(N.mix(0.46, 1, fine))
      .clamp(-0.059, 0.059)
      .toVar()
    const distorted = uv.add(flow).clamp(0.001, 0.999).toVar()
    const reflection = tDiffuse.sample(distorted).rgb.toVar()
    const sheen = N.smoothstep(0.26, 0.74, lace.add(micro)).mul(0.29).mul(fine)
    reflection.assign(
      N.mix(reflection, tDiffuse.sample(uv.add(flow.mul(0.37)).clamp(0.001, 0.999)).rgb, sheen),
    )
    const bank = N.float(
      N.min(N.abs(N.abs(p.x).sub(10)), N.abs(N.abs(N.abs(p.x).sub(60)).sub(7))),
    ).toVar()
    const shore = N.float(
      N.min(
        bank.add(N.max(0, N.abs(p.y.sub(37)).sub(39))),
        N.abs(p.y.sub(93)).add(N.max(0, N.abs(p.x).sub(112))),
      ),
    ).toVar()
    const local = N.vec2(N.vec2(N.abs(p.x.sub(760)), p.y)).toVar()
    const coast = N.float(100).toVar()
    // Timber decks stand clear of the water. They shade it, but make no shore.
    const decks = N.float(100).toVar()

    N.If(local.x.lessThan(84).and(p.y.greaterThan(12)).and(p.y.lessThan(124)), () => {
      coast.assign(foot(local, N.vec2(0, 82.5), N.vec2(31, 10.5)))
      coast.assign(N.min(coast, foot(local, N.vec2(0, 49.5), N.vec2(17, 22.5))))
      coast.assign(N.min(coast, foot(local, N.vec2(0, 23.5), N.vec2(37, 3.5))))
      decks.assign(foot(local, N.vec2(29, 49.5), N.vec2(3, 22.5)))
      decks.assign(N.min(decks, foot(local, N.vec2(32, 56), N.vec2(16, 4))))
    }).ElseIf(p.y.lessThan(-260).and(local.x.lessThan(90)), () => {
      coast.assign(N.max(0, N.length(local.sub(N.vec2(0, -347)).mul(N.vec2(0.747, 1))).sub(35.5)))
      decks.assign(foot(local, N.vec2(0, -287.51), N.vec2(7, 31)))
    })

    // Omit the south arc covered by the city quays.
    const portRadius = N.length(p.sub(N.vec2(0, -248))).toVar()
    const outerWall = N.abs(portRadius.sub(248))
      .add(N.max(0, N.min(p.y.add(28), N.sub(112, N.abs(p.x)))))
      .toVar()
    shore.assign(N.min(shore, N.min(coast, outerWall)))
    const shallows = N.float(
      N.sub(1, N.smoothstep(0.0, 7, shore.add(N.mul(1.9, a.sub(b))))),
    ).toVar()
    const ripple = N.float(
      grain.sample(p.mul(N.vec2(0.057, 0.165)).add(shift.mul(0.05)).sub(time.mul(0.024))).r,
    ).toVar()
    const band = N.float(N.mul(0.42, a).add(N.mul(0.25, b)).add(N.mul(0.33, ripple))).toVar()
    const light = N.float(N.smoothstep(0.25, 0.78, band)).toVar()
    const color = N.mix(N.vec3(0.002, 0.052, 0.115), N.vec3(0.008, 0.24, 0.277), light).toVar()
    color.assign(
      N.mix(color, N.vec3(0.019, 0.51, 0.434), shallows.mul(0.7).add(phase.mul(0.043)).clamp(0, 1)),
    )
    const facing = N.float(N.clamp(view.y, 0, 1)).toVar()
    const caustic = N.float(
      N.sub(1, N.smoothstep(0.018, 0.048, N.abs(a.add(ripple).sub(1).add(N.mul(0.09, phase))))),
    ).toVar()
    const bottom = N.vec2(
      p.add(view.xz.mul(N.add(0.46, N.mul(1.43, facing)))).add(shift.mul(0.14)),
    ).toVar()
    const rays = N.vec2(
      N.vec2(
        N.sin(bottom.x.mul(3.1).add(time.mul(0.74)).add(swirl.mul(0.09))),
        N.cos(bottom.y.mul(3.6).sub(time.mul(0.53))),
      ),
    ).toVar()
    const interference = N.float(
      grain.sample(bottom.mul(0.12).add(rays.mul(0.053)).add(time.mul(0.013))).r,
    ).toVar()
    const web = N.float(
      N.sub(1, N.smoothstep(0.006, 0.039, N.abs(interference.add(N.mul(0.37, ripple)).sub(0.69)))),
    ).toVar()
    color.addAssign(
      N.vec3(0.16, 0.31, 0.29)
        .mul(facing)
        .mul(N.add(0.14, N.mul(0.86, shallows)))
        .mul(N.mul(0.59, caustic).add(N.mul(0.74, web))),
    )
    const caul = N.float(brink.sub(150)).toVar()
    color.assign(
      N.mix(color, N.vec3(0.014, 0.476, 0.619), N.mul(0.72, N.sub(1, N.smoothstep(1, 35, caul)))),
    )
    color.addAssign(
      N.vec3(0.02, 0.11, 0.154)
        .mul(N.smoothstep(0.14, 0.81, N.sin(caul.mul(1.7).add(time.mul(4)).add(a.mul(8)))))
        .mul(N.sub(1, N.smoothstep(2, 23, caul))),
    )
    const quay = N.oneMinus(N.smoothstep(7.7, 9.2, N.abs(p.y.sub(85)))).mul(
      N.oneMinus(N.smoothstep(64, 66, N.abs(p.x))),
    )
    // The three bridge spans end here. Do not repeat their shadows offshore.
    const span = N.min(N.abs(p.y.sub(5)), N.min(N.abs(p.y.sub(38)), N.abs(p.y.sub(69))))
    const arches = N.oneMinus(N.smoothstep(2.35, 4.9, span))
      .mul(N.oneMinus(N.smoothstep(70, 76, p.y)))
      .mul(N.oneMinus(N.smoothstep(67, 70, N.abs(p.x))))
    const shade = N.max(quay.mul(0.79), arches.mul(0.58)).toVar()
    const day = N.mix(0.16, 1, sunlight).toVar()
    color.mulAssign(day.mul(N.oneMinus(shade)))
    const fresnel = N.add(0.135, N.mul(0.59, N.pow(grazing, 3.7))).toVar()
    const swell = N.float(
      grain.sample(waves.mul(N.vec2(0.011, 0.027)).add(time.mul(N.vec2(0.009, -0.018)))).r,
    ).toVar()
    const rolling = N.float(
      N.smoothstep(0.26, 0.72, N.mul(0.5, swell).add(N.mul(0.31, band)).add(N.mul(0.19, a))),
    ).toVar()
    const ocean = N.mix(N.vec3(0.001, 0.026, 0.09), N.vec3(0.005, 0.156, 0.216), rolling).toVar()
    color.assign(N.mix(color, ocean.mul(day), offshore.mul(N.smoothstep(1.7, 23, caul))))
    const reef = N.float(
      N.sub(1, N.smoothstep(0.35, 15, N.min(coast, decks).add(N.mul(2.3, ripple.sub(0.5))))),
    ).toVar()
    const lagoon = N.vec3(
      N.mix(
        N.vec3(0.004, 0.195, 0.39),
        N.vec3(0.023, 0.67, 0.635),
        N.add(0.31, N.mul(0.63, rolling)),
      ),
    ).toVar()
    color.assign(N.mix(color, lagoon.mul(N.mix(0.24, 1, sunlight)), reef.mul(0.91)))
    color.addAssign(
      reef
        .mul(facing)
        .mul(sunlight)
        .mul(N.mul(0.56, web).add(N.mul(0.22, caustic)))
        .mul(N.vec3(0.25, 0.44, 0.37)),
    )
    const shelf = N.oneMinus(N.smoothstep(0.04, 1.85, shore)).toVar()
    color.mulAssign(N.oneMinus(shelf.mul(0.45)))
    color.mulAssign(N.mix(0.4, 1, N.smoothstep(0, 1.1, decks.add(micro.mul(0.3)))))
    color.addAssign(
      sunlight
        .mul(N.vec3(0.032, 0.19, 0.16))
        .mul(web)
        .mul(caustic)
        .mul(fine)
        .mul(shallows),
    )
    const mirrorWeight = fresnel.mul(N.oneMinus(offshore.mul(0.33))).mul(N.mix(0.72, 1, detail))
    color.assign(N.mix(color, reflection.mul(N.vec3(0.77, 0.91, 0.93)), mirrorWeight))
    const facets = N.smoothstep(
      0.56,
      0.87,
      band.mul(0.47).add(lace.mul(0.35)).add(N.abs(slope.y).mul(0.18)),
    )
    const direct = sunlight.mul(N.oneMinus(shade)).toVar()
    color.addAssign(N.vec3(0.009, 0.067, 0.069).mul(facets).mul(direct))
    const alignment = N.max(0, N.dot(reflected, sunDirection)).toVar()
    const glow = N.pow(alignment, 66).mul(0.36).add(N.pow(alignment, 520).mul(3.9)).toVar()
    const bubbles = N.smoothstep(0.34, 0.66, lace.add(micro.mul(0.62)).add(swirl.mul(0.08))).toVar()
    const cells = N.smoothstep(0.23, 0.62, lace.add(micro).add(hairs.mul(0.15))).toVar()
    const foam = N.oneMinus(
      N.smoothstep(0.045, 0.47, shore.add(phase.mul(0.16)).add(micro.mul(0.27))),
    )
      .mul(bubbles)
      .toVar()
    // A narrow persistent contact rim remains under the intermittent foam.
    foam.addAssign(N.oneMinus(N.smoothstep(0.02, 0.151, shore)).mul(0.39))

    N.If(
      p.y.lessThan(78).and(p.y.greaterThan(-2)).and(N.abs(p.x).lessThan(69)).and(d.lessThan(125)),
      () => {
        // Use the actual launch transforms and parabolic half-beam from city.js.
        N.If(N.abs(p.x).lessThan(10), () => {
          N.Loop(u.moorings.value.length, ({ i }) => {
            const boat = moored.element(i).toVar()
            const offset = p.sub(boat.xy).toVar()
            const length = N.abs(N.dot(offset, boat.wz)).toVar()
            const beam = N.abs(N.dot(offset, N.vec2(boat.z, boat.w.negate()))).toVar()
            const edge = beam.add(length.mul(length).mul(0.09255)).sub(1.15).toVar()
            color.mulAssign(N.mix(0.48, 1, N.smoothstep(-0.08, 0.52, edge)))
            foam.addAssign(
              N.oneMinus(N.smoothstep(0.016, 0.174, N.abs(edge.add(micro.mul(0.22)))))
                .mul(cells)
                .mul(0.57),
            )
          })
        })
        N.Loop(u.wakes.value.length, ({ i }) => {
          const w = N.vec3(wakes.element(i).xyz).toVar()
          const tail = N.float(w.y.sub(p.y).mul(N.sign(w.z)).add(1.82)).toVar()
          const width = N.float(N.add(0.31, N.mul(0.32, tail))).toVar()
          const v = N.float(N.abs(p.x.sub(w.x)).sub(width).add(shift.x.mul(0.53))).toVar()
          const ribbon = N.oneMinus(N.smoothstep(0.025, 0.18, N.abs(v))).toVar()
          const stern = N.smoothstep(0, 0.65, tail)
            .mul(N.oneMinus(N.smoothstep(3, 10, tail)))
            .mul(N.abs(w.z))
          const hull = N.length(N.vec2(p.x.sub(w.x).div(0.75), p.y.sub(w.y).div(2.26)))
          const edge = N.oneMinus(N.smoothstep(0.93, 1.25, hull))
          color.mulAssign(N.oneMinus(edge.mul(0.38)))
          foam.addAssign(
            stern.mul(
              ribbon
                .mul(0.35)
                .add(N.oneMinus(N.smoothstep(0.08, 0.51, N.abs(v.add(0.27)))).mul(bubbles)),
            ),
          )
          foam.addAssign(
            N.oneMinus(N.smoothstep(0.025, 0.12, N.abs(hull.sub(0.99))))
              .mul(bubbles)
              .mul(0.68),
          )
        })
      },
    )

    N.If(swimmer.w.greaterThanEqual(0).and(d.lessThan(15)), () => {
      const offset = p.sub(swimmer.xy).toVar()
      const distance = N.length(offset).toVar()
      const ahead = N.dot(offset, strokeAxis).toVar()
      const across = N.abs(N.dot(offset, N.vec2(strokeAxis.y, strokeAxis.x.negate()))).toVar()
      const chop = swirl.mul(0.03).add(micro.mul(0.18)).add(hairs.mul(0.019)).toVar()
      N.Loop(trailCount, ({ i }) => {
        const stroke = trail.element(i).toVar()
        const age = time.sub(stroke.z).toVar()
        const reach = N.length(p.sub(stroke.xy)).add(chop).toVar()
        const edge = N.abs(reach.sub(age.mul(0.96).add(0.19))).toVar()
        const fade = N.oneMinus(N.smoothstep(0.04, 1.13, age))
          .mul(stroke.w)
          .toVar()
        const ring = N.oneMinus(N.smoothstep(0.012, 0.091, edge))
        foam.addAssign(fade.mul(ring).mul(bubbles).mul(cells).mul(0.68))
        color.addAssign(
          fade
            .mul(N.vec3(0.014, 0.068, 0.072))
            .mul(N.oneMinus(N.smoothstep(0.06, 0.16, edge)))
            .mul(day),
        )
      })
      const impact = N.abs(distance.sub(swimmer.w.mul(2.1)).add(chop))
      foam.addAssign(
        N.oneMinus(N.smoothstep(0.01, 0.21, impact))
          .mul(bubbles)
          .mul(N.oneMinus(N.smoothstep(0.52, 1.59, swimmer.w))),
      )
      const bow = N.abs(across.add(ahead.mul(0.32)).sub(0.43).add(chop))
      const wash = N.smoothstep(-2.5, -0.42, ahead)
        .mul(N.oneMinus(N.smoothstep(0.26, 0.74, ahead)))
        .mul(swimmer.z)
      const froth = N.oneMinus(N.smoothstep(0.01, 0.24, bow)).mul(wash)
      foam.addAssign(froth.mul(bubbles).mul(cells).mul(0.78))
      color.addAssign(N.vec3(0.027, 0.16, 0.14).mul(froth).mul(day))
    })

    N.If(coast.lessThan(5), () => {
      const pulse = N.float(
        coast
          .add(N.mul(0.14, N.sin(N.mul(2.3, time).add(N.mul(4, a)))))
          .add(N.mul(0.39, lace.sub(0.5))),
      ).toVar()
      const surge = N.float(
        N.add(
          0.5,
          N.mul(0.5, N.sin(N.mul(7.2, pulse).sub(N.mul(3.2, time)).add(N.mul(3, ripple)))),
        ),
      ).toVar()
      const wash = N.float(
        N.sub(1, N.smoothstep(0.08, 1.45, pulse)).mul(N.add(0.24, N.mul(0.67, surge))),
      ).toVar()
      foam.addAssign(
        wash
          .mul(N.smoothstep(0.27, 0.64, lace))
          .add(N.mul(0.58, N.sub(1, N.smoothstep(0.13, 0.5, pulse)))),
      )
      color.addAssign(N.vec3(0.07, 0.19, 0.2).mul(sunlight).mul(surge).mul(reef).mul(lace))
    })

    N.If(shipWake.z.greaterThan(0.001), () => {
      // Work in the ship's own frame so the wake turns with her.
      const away = p.sub(shipWake.xy).toVar()
      const beam = away.x.mul(N.cos(shipWake.w)).sub(away.y.mul(N.sin(shipWake.w))).toVar()
      const hullZ = away.x.mul(N.sin(shipWake.w)).add(away.y.mul(N.cos(shipWake.w))).toVar()
      const aft = N.float(hullZ.add(7)).toVar()
      const reach = N.float(
        N.abs(beam).sub(1.1).sub(N.mul(0.312, aft)).add(shift.x.mul(0.42)),
      ).toVar()
      const froth = N.oneMinus(N.smoothstep(0.074, 1.36, N.abs(reach))).toVar()
      // Pressure line at the hull follows the taper of the waterline.
      const hullEdge = N.abs(beam).add(hullZ.mul(hullZ).mul(0.03)).sub(3.12)
      const contact = N.oneMinus(N.smoothstep(0.04, 0.41, N.abs(hullEdge.add(micro.mul(0.53)))))
      foam.addAssign(contact.mul(cells).mul(shipWake.z))
      const wash = N.smoothstep(0.2, 4, aft)
        .mul(N.oneMinus(N.smoothstep(11, 46, aft)))
        .mul(shipWake.z)
      const churn = N.oneMinus(N.smoothstep(-0.6, 0.18, reach)).mul(N.smoothstep(7, 14, aft))
      const curl = N.sin(reach.mul(5.7).add(time.mul(3.4)).add(phase)).mul(0.15)
      foam.addAssign(
        wash
          .mul(froth.add(churn.mul(0.34)))
          .mul(N.smoothstep(0.29, 0.65, lace.add(curl).add(micro).add(stipple.mul(0.63)))),
      )
      color.addAssign(
        N.vec3(0.045, 0.21, 0.18)
          .mul(day)
          .mul(wash)
          .mul(froth.add(churn.mul(0.42))),
      )
    })

    N.If(railWake.z.greaterThan(0.005).and(N.abs(p.y.sub(96)).lessThan(24)), () => {
      const tail = N.float(N.sub(11, p.x.sub(railWake.x).mul(railWake.y))).toVar()
      const outboard = N.float(N.abs(p.y.sub(96)).add(N.mul(0.48, shift.x))).toVar()
      const edge = N.float(outboard.sub(1.5).sub(N.mul(0.165, tail))).toVar()
      const crest = N.float(
        N.sub(1, N.smoothstep(0.08, 1.17, N.abs(edge.add(N.mul(0.56, lace.sub(0.5)))))),
      ).toVar()
      const streaks = N.float(
        N.smoothstep(
          0.46,
          0.81,
          ripple.add(N.mul(0.16, N.sin(edge.mul(6).add(phase.mul(3)).add(time.mul(3))))),
        ),
      ).toVar()
      const churn = N.float(
        N.sub(1, N.smoothstep(2, 4.3, outboard)).mul(N.smoothstep(0.26, 0.67, lace)),
      ).toVar()
      const fade = N.float(
        N.smoothstep(-1, 3, tail)
          .mul(N.sub(1, N.smoothstep(39, 114, tail)))
          .mul(railWake.z),
      ).toVar()
      foam.addAssign(
        fade.mul(
          churn
            .add(crest.mul(N.smoothstep(0.16, 0.68, lace)))
            .add(N.mul(0.57, streaks).mul(N.sub(1, N.smoothstep(-2, 0.12, edge)))),
        ),
      )
      color.addAssign(
        N.vec3(0.02, 0.18, 0.19)
          .mul(fade)
          .mul(N.sub(1, N.smoothstep(0, 1.25, edge))),
      )
    })

    const swellLine = grain
      .sample(
        waves
          .mul(N.vec2(0.037, 0.163))
          .add(time.mul(N.vec2(-0.007, 0.046)))
          .add(slope.mul(0.016)),
      )
      .r.toVar()
    const crest = N.smoothstep(0.68, 0.846, swellLine.add(slope.y.mul(0.048))).mul(
      N.smoothstep(0.38, 0.75, rolling),
    )
    foam.addAssign(crest.mul(0.56).mul(offshore).mul(bubbles))
    // Sparse bright flecks ride the wind crests. Reserve the brightest HDR
    // values for the sun path instead of turning broad wave faces white.
    const sparkle = N.smoothstep(
      0.73,
      0.91,
      lace.add(micro.mul(0.44)).add(swirl.mul(0.074)).add(hairs.mul(0.16)).add(stipple.mul(0.87)),
    )
    const glitter = N.smoothstep(
      0.71,
      0.91,
      capillary.y.mul(0.54).add(phase.mul(0.32)).add(slope.y.mul(0.29)),
    )
    color.addAssign(
      N.vec3(1, 0.94, 0.79).mul(direct).mul(detail).mul(sparkle).mul(glitter).mul(1.17),
    )

    const lip = N.float(
      N.sub(
        1,
        N.smoothstep(151.7, 156.8, brink.sub(N.mul(3, lace)).sub(N.mul(1.65, swellLine))),
      ).mul(N.add(0.85, N.mul(0.4, N.sin(caul.mul(2).add(time.mul(4)).add(swirl))))),
    ).toVar()
    const wash = N.float(
      N.abs(
        shore
          .sub(0.23)
          .sub(N.mul(0.17, N.sin(time.mul(1.59).add(p.x).add(p.y))))
          .sub(N.mul(0.38, lace)),
      ),
    ).toVar()
    foam.addAssign(N.sub(1, N.smoothstep(0.014, 0.115, wash)).mul(N.smoothstep(0.32, 0.64, ripple)))
    const spindrift = foam
      .mul(N.oneMinus(N.smoothstep(82, 225, d)))
      .add(lip)
      .clamp(0, 1)
    const white = N.vec3(0.71, 0.95, 0.94)
      .mul(N.mix(0.18, 1, sunlight))
      .mul(N.oneMinus(shade.mul(0.63)))
    color.assign(N.mix(color, white, spindrift))
    color.addAssign(
      N.vec3(1, 0.88, 0.66)
        .mul(glow)
        .mul(direct)
        .mul(N.mix(0.27, 1, detail)),
    )
    const haze = N.smoothstep(225, 725, d).mul(N.smoothstep(175, 540, brink))
    color.assign(N.mix(color, horizon, haze))

    const opacity = N.float(
      N.select(
        swimmer.w.greaterThanEqual(0),
        N.mix(
          0.67,
          1,
          N.smoothstep(
            0.27,
            1.22,
            N.length(p.sub(swimmer.xy).add(strokeAxis.mul(swimmer.z).mul(0.38))).add(
              micro.mul(0.21),
            ),
          ),
        ),
        1,
      ),
    ).toVar()
    gl_FragColor.assign(N.vec4(color, opacity))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function cascade(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const profile = N.attribute('profile', 'vec3')
  const v = N.varyingProperty('vec3')
  const p = N.varyingProperty('vec3')
  const t = N.varyingProperty('vec2')
  const time = N.reference('value', 'float', u.time)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    v.assign(profile)
    t.assign(N.uv())
    p.assign(N.positionGeometry)
    const wave = N.float(
      N.sin(
        N.uv()
          .x.mul(3.1)
          .add(N.sin(N.uv().y.mul(1.6).sub(time.mul(4)))),
      ).add(N.sin(N.uv().x.mul(6.4).add(time.mul(3)).sub(N.uv().y))),
    ).toVar()
    p.y.addAssign(wave.mul(N.add(0.056, N.mul(0.102, profile.z))))
    p.xz.addAssign(profile.z.mul(0.083).mul(wave))
    gl_Position.assign(N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(p, 1)))

    return gl_Position
  })

  const hash = N.Fn(([q]) => {
    const a = N.vec3(N.fract(q.xyx.mul(N.vec3(0.1031, 0.103, 0.0973)))).toVar()
    a.addAssign(N.dot(a, a.yzx.add(33.33)))

    return N.fract(a.x.add(a.y).mul(a.z))
  })

  const noise = N.Fn(([q]) => {
    const a = N.vec2(N.floor(q)).toVar(),
      b = N.vec2(N.fract(q)).toVar()
    b.assign(b.mul(b).mul(N.sub(3, N.mul(2, b))))

    return N.mix(
      N.mix(hash(a), hash(a.add(N.vec2(1, 0))), b.x),
      N.mix(hash(a.add(N.vec2(0, 1))), hash(a.add(1)), b.x),
      b.y,
    )
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const q = N.vec2(N.vec2(t.x, t.y.sub(time.mul(9)))).toVar()
    const n = N.float(noise(q.mul(N.vec2(1.5, 0.24)))).toVar()
    const rip = N.float(noise(q.mul(N.vec2(5, 0.94)).add(n.mul(0.85)))).toVar()
    const lace = N.float(noise(q.mul(N.vec2(13, 2.2)).add(rip.mul(1.65)))).toVar()
    const dist = N.float(N.distance(N.cameraPosition, p)).toVar()
    const scale = N.float(N.sub(1, N.smoothstep(25, 180, dist))).toVar()
    const f = N.float(
      n.mul(0.41).add(rip.mul(0.22)).add(lace.mul(0.14)).add(0.16).add(scale.mul(0.07).mul(rip)),
    ).toVar()
    f.assign(N.mix(0.46, f, N.add(0.62, N.mul(0.38, scale))))
    const c = N.vec3(
      N.mix(N.vec3(0.008, 0.22, 0.53), N.vec3(0.24, 0.83, 1), N.smoothstep(0.18, 0.75, f)),
    ).toVar()
    const edge = N.float(N.smoothstep(0.86, 1, v.x.add(N.mul(0.18, f.sub(0.45))))).toVar()
    const foam = N.float(
      v.z.mul(
        N.smoothstep(0.82, 1.02, v.y.add(N.mul(0.16, rip.sub(0.4))))
          .add(1)
          .sub(N.smoothstep(0, 0.11, v.y.add(N.mul(0.07, n.sub(0.6))))),
      ),
    ).toVar()
    const streak = N.float(
      N.smoothstep(0.63, 0.8, f).add(
        N.mul(0.24, N.smoothstep(0.74, 0.85, lace))
          .mul(rip)
          .mul(scale),
      ),
    ).toVar()
    c.assign(N.mix(c, N.vec3(0.9, 1, 1), N.clamp(streak.add(N.mul(0.86, edge)).add(foam), 0, 1)))
    c.assign(N.mix(c, N.vec3(0.53, 0.78, 0.98), N.smoothstep(290, 920, dist)))
    // Airborne sheets tear into strands towards the rim and the landing.
    const torn = N.float(
      v.x.add(lace.sub(0.5).mul(0.55)).add(n.sub(0.5).mul(0.5)).add(v.y.mul(0.16)),
    ).toVar()
    const strand = N.mix(1, N.smoothstep(0.26, 0.52, f), v.y.mul(0.62))
    const cover = N.sub(1, N.smoothstep(0.62, 1.02, torn)).mul(strand).mul(0.95)
    gl_FragColor.assign(N.vec4(c, N.mix(1, cover, v.z)))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function fallSpray(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const velocity = N.attribute('velocity', 'vec3')
  const particleCenter = N.attribute('particleCenter', 'vec3')
  const opacity = N.varyingProperty('float')
  const time = N.reference('value', 'float', u.time)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const gl_PointSize = N.float(1).toVar()
    const t = N.float(
      N.fract(velocity.x.add(time.mul(N.sub(1.26, N.mul(0.24, velocity.y))))),
    ).toVar()
    const p = N.vec3(particleCenter).toVar()
    p.y.addAssign(N.mul(4, t).mul(N.sub(1, t)).mul(velocity.y))
    p.xz.addAssign(
      N.vec2(N.sin(velocity.x.mul(99)), N.cos(velocity.x.mul(99)))
        .mul(t)
        .mul(1.35),
    )
    const eye = N.vec4(N.modelViewMatrix.mul(N.vec4(p, 1))).toVar()
    gl_Position.assign(N.cameraProjectionMatrix.mul(eye))
    gl_PointSize.assign(
      N.clamp(
        N.add(0.08, velocity.z).mul(N.add(1, t)).mul(760).div(N.max(0.1, eye.z.negate())),
        1,
        96,
      ),
    )
    opacity.assign(N.sub(1, t.mul(t)).mul(0.89))
    gl_Position.xy.addAssign(
      N.positionGeometry.xy.mul(gl_PointSize).mul(gl_Position.w).div(N.screenSize),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const d = N.float(N.distance(N.uv(), N.vec2(0.5))).toVar()
    gl_FragColor.assign(N.vec4(0.91, 1, 1, opacity.mul(N.sub(1, N.smoothstep(0.11, 0.5, d)))))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}
