import * as N from 'three/tsl'
import { hairLight } from '../../../shared/cast/hair-light.js'
import { unlitSurface } from '../../../render/materials.js'

// aura.js
export function auraLight(m) {
  const facet = N.varyingProperty('vec3')
  const placeVertex = N.Fn(() => {
    facet.assign(N.modelNormalMatrix.mul(N.normalGeometry))

    return N.positionLocal
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const edge = N.float(N.pow(N.sub(1, N.abs(N.normalize(facet).z)), 2)).toVar()
    outgoingLight.mulAssign(N.add(0.44, edge.mul(1.74)))
    diffuseColor.a.mulAssign(N.add(0.49, edge.mul(1.23)))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.outputNode = reflectLight()
  return m
}

// courier.js
export function thread(m) {
  const threadUv = N.varyingProperty('vec2')
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const placeVertex = N.Fn(() => {
    threadUv.assign(N.uv())

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const p = N.vec2(threadUv.mul(N.vec2(92, 128))).toVar()
    const fade = N.float(N.sub(1, N.smoothstep(0.18, 0.6, N.length(N.fwidth(p))))).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.97, fade.mul(0.073).mul(N.cos(N.mul(6.283, p.x)).add(N.cos(N.mul(6.283, p.y))))),
    )

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const rim = N.float(
      N.pow(N.sub(1.0, N.abs(N.dot(N.normalView, N.normalize(N.positionView.negate())))), 3),
    ).toVar()
    const key = N.vec3(N.normalize(N.vec3(-0.72, 0.48, 0.45))).toVar()
    outgoingLight.addAssign(
      N.mul(0.4, diffuseColor.rgb)
        .mul(N.max(N.dot(key, N.normalView), 0))
        .add(
          rim.mul(N.vec3(0.088, 0.115, 0.137)).mul(N.max(0.15, N.dot(key.negate(), N.normalView))),
        ),
    )

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}

// residents.js
export function crowdFade(m) {
  const fade = N.attribute('fade', 'float')
  const vFade = N.varyingProperty('float')

  const placeVertex = N.Fn(() => {
    vFade.assign(fade)

    return N.positionLocal
  })

  const ditherAt = N.Fn(([p]) => {
    return N.fract(N.mul(52.9829189, N.fract(N.dot(p, N.vec2(0.06711056, 0.00583715)))))
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()

    N.If(vFade.lessThan(0.999).and(ditherAt(N.screenCoordinate.xy).greaterThanEqual(vFade)), () => {
      N.Discard()
    })

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// sculpt.js
export function clothLight(m, u) {
  const altitude = N.varyingProperty('float')
  const garmentPoint = N.varyingProperty('vec3')
  const moisture = N.reference('value', u.moisture.value?.isColor ? 'color' : 'vec3', u.moisture)
  const chakra = N.reference('value', 'float', u.chakra)
  const placeVertex = N.Fn(() => {
    garmentPoint.assign(N.positionGeometry)
    altitude.assign(N.modelWorldMatrix.mul(N.vec4(N.positionGeometry, 1)).y)

    return N.positionLocal
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const V = N.vec3(N.normalize(N.positionView.negate())).toVar()
    const key = N.float(N.dot(N.normalView, N.normalize(N.vec3(-0.36, 0.66, 0.85)))).toVar()
    const rim = N.float(N.pow(N.sub(1, N.max(0, N.dot(N.normalView, V))), 3)).toVar()
    const ramp = N.float(
      N.add(0.62, N.mul(0.18, N.smoothstep(-0.17, -0.1, key))).add(
        N.mul(0.21, N.smoothstep(0.35, 0.5, key)),
      ),
    ).toVar()
    const ambient = N.float(
      N.clamp(
        N.dot(outgoingLight, N.vec3(0.27, 0.65, 0.08)).div(
          N.dot(diffuseColor.rgb, N.vec3(0.27, 0.65, 0.08)).add(0.001),
        ),
        0.1,
        1,
      ),
    ).toVar()
    outgoingLight.assign(
      N.mul(0.32, outgoingLight).add(
        diffuseColor.rgb.mul(ramp).mul(N.add(0.46, N.mul(0.3, ambient))),
      ),
    )
    outgoingLight.addAssign(
      rim.mul(N.vec3(0.072, 0.085, 0.105)).mul(N.add(0.24, N.mul(0.76, N.max(0, N.normalView.y)))),
    )
    const edge = N.float(N.abs(N.dot(N.normalView, V))).toVar()
    outgoingLight.mulAssign(N.add(0.49, N.mul(0.51, N.smoothstep(0.015, 0.175, edge))))
    const thread = N.vec2(
      garmentPoint.xy.add(garmentPoint.zz.mul(N.vec2(0.58, -0.69))).mul(310),
    ).toVar()
    const weave = N.float(N.sub(1, N.smoothstep(0.22, 0.6, N.length(N.fwidth(thread))))).toVar()
    outgoingLight.mulAssign(
      N.add(
        1,
        weave
          .mul(0.047)
          .mul(N.cos(thread.x.mul(6.283)))
          .mul(N.sin(thread.y.mul(6.283))),
      ),
    )

    if (u.hair) {
      // Zero marks the rest of the costume. Live values map to the same
      // negative U interval as the hand-built cuts.
      const comb = N.attribute('comb', 'vec2')
      const uv = N.vec2(comb.x.add(0.995).negate(), comb.y)
      outgoingLight.assign(hairLight(outgoingLight, diffuseColor.rgb, key, uv))
    }
    N.If(moisture.y.greaterThan(0.001), () => {
      const fibre = N.vec2(garmentPoint.xy.add(garmentPoint.zz.mul(N.vec2(0.31, 0.59)))).toVar()
      const edgeWet = N.float(
        moisture.x
          .add(N.mul(0.02, N.sin(fibre.x.mul(87))))
          .add(N.mul(0.009, N.sin(fibre.x.mul(153)))),
      ).toVar()
      const wet = N.float(
        moisture.y.mul(N.sub(1, N.smoothstep(edgeWet.sub(0.16), edgeWet.add(0.04), altitude))),
      ).toVar()
      const drop = N.vec2(
        N.fract(fibre.mul(N.vec2(97, 34)).add(N.vec2(0, moisture.z))).sub(0.5),
      ).toVar()
      const beads = N.float(N.sub(1, N.smoothstep(0.025, 0.135, N.length(drop))).mul(weave)).toVar()
      const sheen = N.float(
        N.pow(N.max(0, N.dot(N.normalView, N.normalize(V.add(N.vec3(0.17, 0.79, 0.53))))), 24),
      ).toVar()
      outgoingLight.mulAssign(N.sub(1, wet.mul(N.vec3(0.58, 0.5, 0.42))))
      outgoingLight.addAssign(
        wet.mul(N.vec3(0.39, 0.59, 0.72)).mul(N.mul(0.71, sheen).add(N.mul(0.27, rim)).add(beads)),
      )
    })

    N.If(chakra.greaterThan(0.5), () => {
      const c = N.vec3(diffuseColor.rgb).toVar()
      const ink = N.float(N.sub(1, N.smoothstep(0.03, 0.122, N.max(c.r, N.max(c.g, c.b))))).toVar()
      ink.assign(N.max(ink, N.sub(1, N.smoothstep(0.026, 0.086, c.g.add(N.mul(0.12, c.r))))))
      const fire = N.vec3(
        N.mix(
          N.vec3(1.34, 0.29, 0.012),
          N.vec3(1.52, 0.865, 0.152),
          N.smoothstep(0.02, 0.68, edge),
        ),
      ).toVar()
      const radiance = N.vec3(fire.mul(N.add(0.74, N.mul(0.34, key))).add(N.mul(0.11, c))).toVar()

      N.If(c.r.greaterThan(0.85).and(c.b.greaterThan(0.19)), () => {
        radiance.assign(N.mix(outgoingLight, radiance, 0.45))
      })

      outgoingLight.assign(N.mix(radiance, N.vec3(0.047, 0.012, 0.004), ink))
    })

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.outputNode = reflectLight()
  return m
}

// siege-fx.js
export function strikeFlare(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const st = N.varyingProperty('vec2')
  const tint = N.reference('value', u.tint.value?.isColor ? 'color' : 'vec3', u.tint)
  const strength = N.reference('value', 'float', u.strength)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    st.assign(N.uv().mul(2).sub(1))
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(N.positionGeometry, 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const light = N.float(N.pow(N.max(0, N.sub(1, N.dot(st, st))), 3)).toVar()
    gl_FragColor.assign(N.vec4(tint, light.mul(strength)))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}
