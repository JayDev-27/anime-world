import * as N from 'three/tsl'
import { matrixOf, tintOf, unlitSurface } from '../../../../render/materials.js'

// chase.js
export function groundShadow(options) {
  const m = unlitSurface(options)

  const p = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    p.assign(N.uv().sub(0.5))
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(N.positionGeometry, 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    gl_FragColor.assign(
      N.vec4(0.16, 0.08, 0.05, N.mul(0.5, N.sub(1, N.smoothstep(0.03, 0.5, N.length(p))))),
    )

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// collapse.js
export function dust(options) {
  const m = unlitSurface(options)

  const localMatrix = matrixOf()
  const p = N.varyingProperty('vec2')
  const a = N.varyingProperty('float')
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    p.assign(N.uv().sub(0.5))
    a.assign(localMatrix[1][1])
    const eye = N.vec4(N.modelViewMatrix.mul(localMatrix[3])).toVar()
    const size = N.float(localMatrix[0][0]).toVar()
    const visibility = N.float(N.smoothstep(0.12, 0.76, eye.z.negate().div(size))).toVar()
    a.mulAssign(visibility)
    eye.xy.addAssign(N.positionGeometry.xy.mul(size).mul(N.sqrt(visibility)))
    gl_Position.assign(N.cameraProjectionMatrix.mul(eye))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const d = N.float(
      N.length(p)
        .add(N.mul(0.035, N.sin(p.x.mul(18).add(N.sin(p.y.mul(22))))))
        .add(N.mul(0.025, N.cos(p.y.mul(27)))),
    ).toVar()
    gl_FragColor.assign(N.vec4(0.75, 0.47, 0.25, a.mul(N.sub(1, N.smoothstep(0.01, 0.49, d)))))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// crowd.js
export function pedestrian(m) {
  const joint = N.attribute('joint', 'float')
  const motion = N.attribute('motion', 'vec2')
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()

    N.If(joint.greaterThan(2.5), () => {
      const turn = N.float(motion.x.mul(0.13).add(N.min(1, motion.y).mul(0.105))).toVar()
      transformed.xz.assign(
        N.mat2(N.cos(turn), N.sin(turn), N.sin(turn).negate(), N.cos(turn)).mul(transformed.xz),
      )
      transformed.y.addAssign(N.mul(0.009, motion.x))
    }).ElseIf(N.abs(joint).greaterThan(0.5), () => {
      const sleeve = N.bool(N.abs(joint).greaterThan(1.5)).toVar()

      N.If(motion.y.lessThan(0).and(sleeve.not()), () => {
        const leg = N.float(N.sub(0.66, transformed.y)).toVar()
        transformed.y.assign(N.sub(0.66, N.max(0, leg.sub(0.32))))
        transformed.z.addAssign(N.min(0.32, leg))
      }).Else(() => {
        const pivot = N.float(N.select(sleeve, 1.23, 0.66)).toVar()
        const lift = N.float(motion.y).toVar()

        N.If(lift.greaterThan(2), () => {
          lift.assign(N.select(joint.greaterThan(0), lift.sub(3), 0.14))
        })

        const angle = N.float(
          N.sign(joint)
            .mul(motion.x)
            .mul(N.select(sleeve, -0.57, 1))
            .sub(N.select(sleeve, lift, 0)),
        ).toVar()
        const c = N.float(N.cos(angle)).toVar(),
          s = N.float(N.sin(angle)).toVar()
        transformed.yz.assign(
          N.mat2(c, s, s.negate(), c)
            .mul(transformed.yz.sub(N.vec2(pivot, 0)))
            .add(N.vec2(pivot, 0)),
        )
      })
    })

    return N.positionLocal.add(transformed).sub(N.positionGeometry)
  })
  m.positionNode = placeVertex()
  return m
}

// finish.js
export function mineralPlaster(m, u) {
  const localMatrix = matrixOf()
  const sandPoint = N.varyingProperty('vec3')
  const litPane = N.varyingProperty('float')
  const lamps = N.reference('value', 'float', u.lamps)
  const sandNoise = N.texture(u.sandNoise.value)
  const sharedpane = N.property('float')
  const sharednearWall = N.property('float')
  const tintSignal = tintOf()
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    litPane.assign(N.step(0.26, N.fract(N.dot(localMatrix[3].xyz, N.vec3(0.331, 0.537, 0.125)))))
    sandPoint.assign(N.modelWorldMatrix.mul(localMatrix).mul(N.vec4(transformed, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor.mul(N.vec4(tintSignal, 1))).toVar()
    const pane = N.float(
      N.sub(1, N.step(0.002, N.distance(diffuseColor.rgb, N.vec3(0.02122, 0.03434, 0.05448)))),
    ).toVar()
    pane.assign(
      N.max(
        pane,
        N.sub(1, N.step(0.002, N.distance(diffuseColor.rgb, N.vec3(0.0331, 0.06125, 0.09759)))),
      ),
    )
    const sandUV = N.vec2(sandPoint.xz.add(sandPoint.y.mul(N.vec2(0.63, -1)))).toVar()
    const grain = N.float(sandNoise.sample(sandUV.mul(0.23)).r).toVar()
    const patchValue = N.float(sandNoise.sample(sandUV.mul(0.007)).r).toVar()
    const ripple = N.float(
      N.sin(sandUV.y.mul(19).add(sandUV.x.mul(3)).add(patchValue.mul(9))),
    ).toVar()
    const low = N.float(N.sub(1, N.smoothstep(0.1, 1.6, sandPoint.y))).toVar()
    const nearWall = N.float(
      N.sub(1, N.smoothstep(18, 95, N.length(N.cameraPosition.sub(sandPoint)))),
    ).toVar()
    const stain = N.float(
      sandNoise.sample(N.vec2(sandPoint.x.add(sandPoint.z).mul(0.036), sandPoint.y.mul(0.004))).r,
    ).toVar()
    const repair = N.float(N.smoothstep(0.61, 0.64, patchValue)).toVar()
    const timber = N.float(
      N.sub(1, N.smoothstep(0.11, 0.22, diffuseColor.g)).mul(
        N.step(diffuseColor.b, diffuseColor.r),
      ),
    ).toVar()
    const fissure = N.float(
      N.sub(1, N.smoothstep(0.003, 0.014, N.abs(stain.sub(0.43)))).mul(
        N.smoothstep(0.55, 0.74, patchValue),
      ),
    ).toVar()
    const clay = N.float(N.smoothstep(0.24, 0.48, diffuseColor.r).mul(N.sub(1, pane))).toVar()
    const course = N.float(sandPoint.y.mul(2.3).add(N.mul(0.036, patchValue.sub(0.5)))).toVar()
    const brick = N.vec2(
      N.fract(
        N.vec2(
          sandPoint.x
            .add(sandPoint.z)
            .mul(1.1)
            .add(N.mul(0.5, N.mod(N.floor(course), 2)))
            .add(N.mul(0.05, stain)),
          course,
        ),
      ),
    ).toVar()
    const mortar = N.float(
      N.sub(
        1,
        N.smoothstep(
          0.012,
          0.06,
          N.min(N.abs(brick.x.sub(0.5)), N.min(brick.y, N.sub(1, brick.y))),
        ),
      ),
    ).toVar()
    const exposed = N.float(clay.mul(nearWall).mul(N.smoothstep(0.58, 0.82, patchValue))).toVar()
    diffuseColor.rgb.mulAssign(
      N.sub(1, N.mul(0.23, fissure).mul(nearWall))
        .sub(N.mul(0.21, mortar).mul(exposed))
        .sub(N.mul(0.1, low).mul(stain)),
    )
    diffuseColor.rgb.addAssign(
      N.vec3(0.18, 0.1, 0.045)
        .mul(pane)
        .mul(nearWall)
        .mul(N.pow(N.max(0, N.sin(sandPoint.y.mul(4).add(sandPoint.x))), 10)),
    )
    const beds = N.float(
      N.sub(
        1,
        N.smoothstep(
          0.012,
          0.04,
          N.abs(N.fract(sandPoint.y.mul(0.75).add(stain.mul(0.035))).sub(0.5)),
        ),
      ),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.84, N.mul(0.13, grain))
        .add(N.mul(0.14, patchValue))
        .add(N.mul(0.055, repair))
        .add(low.mul(N.mul(0.025, ripple).sub(0.2)))
        .add(
          nearWall.mul(
            N.mul(0.09, stain.sub(0.5)).sub(N.mul(0.075, beds)).add(timber.mul(0.08).mul(ripple)),
          ),
        ),
    )
    sharedpane.assign(pane)
    sharednearWall.assign(nearWall)

    return diffuseColor.div(N.vec4(N.max(tintSignal, N.vec3(0.0001)), 1))
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const edgeInk = N.float(
      N.sub(
        1,
        N.smoothstep(0.025, 0.18, N.abs(N.dot(N.normalView, N.normalize(N.positionView.negate())))),
      ),
    ).toVar()
    const band = N.float(
      N.smoothstep(
        0.38,
        0.48,
        N.dot(N.normalView, N.normalize(N.mat3(N.cameraViewMatrix).mul(N.vec3(0.89, 1, 0.59)))),
      ),
    ).toVar()
    outgoingLight.mulAssign(
      N.mix(N.vec3(0.83, 0.87, 0.98), N.vec3(1.03, 1, 0.97), band).mul(
        N.sub(1, N.mul(0.23, edgeInk).mul(sharednearWall)),
      ),
    )
    outgoingLight.addAssign(N.vec3(1, 0.49, 0.14).mul(lamps).mul(sharedpane).mul(litPane))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}

// gusts.js
export function sandCloud(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const particleCenter = N.attribute('particleCenter', 'vec3')
  const alpha = N.varyingProperty('float')
  const flow = N.reference('value', 'float', u.flow)
  const density = N.reference('value', 'float', u.density)
  const height = N.reference('value', 'float', u.height)
  const haze = N.reference('value', u.haze.value?.isColor ? 'color' : 'vec3', u.haze)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const gl_PointSize = N.float(1).toVar()
    const p = N.vec3(particleCenter.mul(N.vec3(38, 9, 38))).toVar()
    p.x.addAssign(flow.mul(N.add(0.8, N.mul(0.6, particleCenter.y))))
    p.z.addAssign(N.mul(1.2, N.sin(flow.mul(0.33).add(particleCenter.x.mul(23)))))
    p.xz.assign(N.mod(p.xz.sub(N.cameraPosition.xz).add(19), 38).sub(19))
    const curl = N.float(
      N.sin(p.z.mul(0.51).add(flow.mul(0.41)).add(N.cameraPosition.z.mul(0.51))),
    ).toVar()
    const dist = N.float(N.length(p.xz)).toVar()
    p.y.assign(
      particleCenter.y.mul(particleCenter.y).mul(8).add(0.16).add(curl.mul(curl).mul(0.95)),
    )
    p.xz.addAssign(N.cameraPosition.xz)
    const mv = N.vec4(N.cameraViewMatrix.mul(N.vec4(p, 1))).toVar()
    gl_Position.assign(N.cameraProjectionMatrix.mul(mv))
    const plume = N.float(N.step(0.94, particleCenter.z)).toVar()
    gl_PointSize.assign(
      N.clamp(height.mul(N.mix(0.017, 0.52, plume)).div(N.max(1, mv.z.negate())), 1, 170),
    )
    alpha.assign(
      density
        .mul(N.sub(1, N.smoothstep(13, 18, dist)))
        .mul(N.smoothstep(1, 3, dist))
        .mul(N.mix(0.72, 0.15, plume)),
    )
    gl_Position.xy.addAssign(
      N.positionGeometry.xy.mul(gl_PointSize).mul(gl_Position.w).div(N.screenSize),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const p = N.vec2(N.uv().sub(0.5)).toVar()
    p.y.mulAssign(2.7)
    gl_FragColor.assign(
      N.vec4(haze.mul(1.34), N.sub(1, N.smoothstep(0.04, 0.49, N.length(p))).mul(alpha)),
    )

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// horizon.js
export function desertSky(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const altitude = N.varyingProperty('float')
  const ray = N.varyingProperty('vec3')
  const zenith = N.reference('value', u.zenith.value?.isColor ? 'color' : 'vec3', u.zenith)
  const haze = N.reference('value', u.haze.value?.isColor ? 'color' : 'vec3', u.haze)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    ray.assign(N.positionGeometry.div(2400))
    altitude.assign(ray.y)
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.vec4(N.mat3(N.cameraViewMatrix).mul(N.positionGeometry), 1)),
    )
    gl_Position.z.assign(gl_Position.w)

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const f = N.float(N.smoothstep(-0.07, 0.42, altitude)).toVar()
    gl_FragColor.assign(
      N.vec4(
        N.mix(N.mix(zenith, haze, 0.78), zenith, f).mul(N.sub(1, N.mul(0.24, N.max(0, altitude)))),
        1,
      ),
    )
    const skyUV = N.vec2(ray.xz.div(N.max(0.07, altitude))).toVar()
    const w = N.float(
      N.sin(skyUV.x.mul(3).add(N.sin(skyUV.y.mul(3))))
        .add(N.mul(0.46, N.sin(skyUV.y.mul(7).add(skyUV.x.mul(1.4)))))
        .add(N.mul(0.22, N.sin(skyUV.y.mul(17).add(skyUV.x.mul(7))))),
    ).toVar()
    const clouds = N.float(
      N.smoothstep(0.78, 1.17, w).mul(N.smoothstep(0.09, 0.34, altitude)),
    ).toVar()
    gl_FragColor.rgb.assign(N.mix(gl_FragColor.rgb, haze, clouds.mul(0.44)))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function smokeEdge(m) {
  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    diffuseColor.a.mulAssign(N.sub(1, N.smoothstep(0.07, 0.5, N.length(N.uv().sub(0.5)))))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.outputNode = reflectLight()
  return m
}

// kit.js
export function palm(m, u) {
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

export function masonry(m) {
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

// oasis.js
export function pool(m, u) {
  const rippleTime = N.reference('value', 'float', u.rippleTime)
  const waterNormal = N.property('vec3')
  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const poolNormal = N.vec3(N.normalView).toVar()
    const p = N.vec2(N.uv().mul(2).sub(1)).toVar()
    const t = N.float(rippleTime).toVar()
    const d = N.float(N.length(p.sub(N.vec2(0.0, -0.1)))).toVar()
    const waves = N.vec2(
      N.vec2(
        N.sin(
          p.y
            .mul(37)
            .add(t.mul(2))
            .add(N.sin(p.x.mul(18))),
        ),
        N.cos(p.x.mul(22).add(t.mul(1.3)).add(p.y.mul(12))),
      ),
    ).toVar()
    waves.addAssign(
      p
        .div(N.max(0.01, d))
        .mul(N.cos(N.mul(51, d).sub(t.mul(6))))
        .mul(N.exp(N.float(-2.2).mul(d))),
    )
    poolNormal.assign(
      N.normalize(
        poolNormal.add(
          N.mat3(N.cameraViewMatrix).mul(
            N.vec3(N.mul(0.084, waves.x), 0, N.float(-0.084).mul(waves.y)),
          ),
        ),
      ),
    )
    const rim = N.float(N.smoothstep(0.57, 1, N.length(p))).toVar()
    const sky = N.float(
      N.pow(N.sub(1, N.max(0, N.dot(poolNormal, N.normalize(N.positionView.negate())))), 3),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.sub(1, rim.mul(0.72)))
    diffuseColor.rgb.addAssign(
      N.vec3(0.38, 0.72, 0.85)
        .mul(sky)
        .add(
          N.vec3(0.027, 0.14, 0.13).mul(
            N.pow(N.add(0.5, N.mul(0.5, N.sin(N.mul(39, d).sub(t.mul(3)).add(waves.x)))), 8),
          ),
        ),
    )
    waterNormal.assign(poolNormal)

    return diffuseColor
  })
  m.normalNode = waterNormal
  m.colorNode = paintSurface()
  return m
}

// strata.js
export function strata(m, u) {
  const stone = N.varyingProperty('vec3')
  const beds = N.texture(u.beds.value)
  const placeVertex = N.Fn(() => {
    stone.assign(N.positionGeometry)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const uv = N.vec2(N.vec2(stone.x.mul(0.71).add(stone.z), stone.y)).toVar()
    const warp = N.float(beds.sample(uv.mul(0.00021)).r).toVar()
    const ledge = N.float(
      stone.y
        .add(N.mul(1.39, warp))
        .add(N.mul(0.36, N.sin(uv.x.mul(0.18).add(stone.y.mul(0.08)))))
        .add(N.mul(0.55, N.sin(uv.x.mul(0.08)))),
    ).toVar()
    const vein = N.float(beds.sample(N.vec2(uv.x.mul(0.0025), ledge.mul(0.00076))).r).toVar()
    const cleft = N.float(
      N.sub(1, N.smoothstep(0.005, N.add(0.05, N.fwidth(vein)), N.abs(vein.sub(0.39)))).mul(
        N.smoothstep(0.37, 0.74, warp),
      ),
    ).toVar()
    const grain = N.float(beds.sample(uv.mul(N.vec2(0.047, 0.084))).r).toVar()
    const layer = N.float(beds.sample(N.vec2(uv.x.mul(0.00049), ledge.mul(0.015))).r).toVar()
    const seam = N.float(N.abs(N.fract(ledge.mul(0.65)).sub(0.5))).toVar()
    const joint = N.float(
      N.sub(1, N.smoothstep(0.008, N.add(0.043, N.fwidth(ledge)), seam)).mul(
        N.sub(1, N.smoothstep(0.04, 0.31, N.fwidth(ledge))),
      ),
    ).toVar()
    const rust = N.float(beds.sample(uv.mul(N.vec2(0.003, 0.00039))).r).toVar()
    diffuseColor.rgb.mulAssign(N.mix(N.vec3(0.79, 0.58, 0.5), N.vec3(1.15, 1.05, 0.91), warp))
    diffuseColor.rgb.mulAssign(
      N.add(0.74, N.mul(0.24, layer))
        .add(N.mul(0.16, rust))
        .add(N.mul(0.14, grain))
        .sub(N.mul(0.18, joint))
        .sub(N.mul(0.31, cleft)),
    )
    diffuseColor.rgb.assign(
      N.mix(
        diffuseColor.rgb,
        N.vec3(0.67, 0.4, 0.22),
        N.mul(0.52, N.sub(1, N.smoothstep(0, 4, stone.y))),
      ),
    )

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// surface.js
export function pavementGround(m, u) {
  const atGround = N.varyingProperty('vec2')
  const contacts = N.texture(u.contacts.value)
  const grit = N.texture(u.grit.value)
  const sharedshade = N.property('float')
  const placeVertex = N.Fn(() => {
    atGround.assign(N.positionGeometry.xz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const p = N.vec2(atGround).toVar()
    const shade = N.float(contacts.sample(p.sub(N.vec2(0, -500)).div(1280).add(0.5)).r).toVar()
    const dune = N.float(grit.sample(p.mul(0.0019)).r).toVar()
    const fleck = N.float(grit.sample(p.mul(0.135)).r).toVar()
    const fade = N.float(
      N.sub(1, N.smoothstep(12, 80, N.length(p.sub(N.cameraPosition.xz)))),
    ).toVar()
    const laneUV = N.vec2(N.vec2(p.x.mul(1.12), p.y.mul(1.65))).toVar()
    laneUV.x.addAssign(N.mul(0.5, N.mod(N.floor(laneUV.y), 2)))
    const grout = N.vec2(N.abs(N.fract(laneUV.add(N.mul(0.029, dune.sub(0.5)))).sub(0.5))).toVar()
    const flagstone = N.float(N.smoothstep(0.455, 0.498, N.max(grout.x, grout.y))).toVar()
    const paving = N.float(
      N.sub(1, N.smoothstep(4.9, 5.35, N.abs(p.x)))
        .mul(N.smoothstep(-48, -41, p.y))
        .mul(N.sub(1, N.smoothstep(45, 50, p.y))),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(
        1,
        paving
          .mul(fade)
          .mul(N.sub(0.1, N.mul(0.19, flagstone)).sub(N.mul(0.095, N.step(0.86, dune)))),
      ),
    )
    const ripples = N.float(N.sin(p.x.mul(7).add(p.y.mul(13)).add(dune.mul(10))).mul(0.026)).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.87, N.mul(0.19, dune)).add(fade.mul(N.mul(0.11, fleck.sub(0.5)).add(ripples))),
    )
    sharedshade.assign(shade)

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    outgoingLight.mulAssign(N.mix(N.vec3(1), N.vec3(0.35, 0.41, 0.54), sharedshade))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}

export function pavementLane(m, u) {
  const atGround = N.varyingProperty('vec2')
  const contacts = N.texture(u.contacts.value)
  const grit = N.texture(u.grit.value)
  const sharedshade = N.property('float')
  const placeVertex = N.Fn(() => {
    atGround.assign(N.positionGeometry.xz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const p = N.vec2(atGround).toVar()
    const shade = N.float(contacts.sample(p.sub(N.vec2(0, -500)).div(1280).add(0.5)).r).toVar()
    const dune = N.float(grit.sample(p.mul(0.0019)).r).toVar()
    const fleck = N.float(grit.sample(p.mul(0.135)).r).toVar()
    const fade = N.float(
      N.sub(1, N.smoothstep(12, 80, N.length(p.sub(N.cameraPosition.xz)))),
    ).toVar()
    const laneUV = N.vec2(N.vec2(p.x.mul(1.12), p.y.mul(1.65))).toVar()
    laneUV.x.addAssign(N.mul(0.5, N.mod(N.floor(laneUV.y), 2)))
    const grout = N.vec2(N.abs(N.fract(laneUV.add(N.mul(0.029, dune.sub(0.5)))).sub(0.5))).toVar()
    const flagstone = N.float(N.smoothstep(0.455, 0.498, N.max(grout.x, grout.y))).toVar()
    const paving = N.float(
      N.sub(1, N.smoothstep(4.9, 5.35, N.abs(p.x)))
        .mul(N.smoothstep(-48, -41, p.y))
        .mul(N.sub(1, N.smoothstep(45, 50, p.y))),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(
        1,
        paving
          .mul(fade)
          .mul(N.sub(0.1, N.mul(0.19, flagstone)).sub(N.mul(0.095, N.step(0.86, dune)))),
      ),
    )
    const ripples = N.float(N.sin(p.x.mul(7).add(p.y.mul(13)).add(dune.mul(10))).mul(0.026)).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.87, N.mul(0.19, dune)).add(fade.mul(N.mul(0.11, fleck.sub(0.5)).add(ripples))),
    )
    const radial = N.vec2(p.sub(N.vec2(0, -500))).toVar()
    const angle = N.float(N.atan(radial.x, radial.y)).toVar()
    const course = N.float(N.length(radial)).toVar()
    const bearing = N.float(angle.sub(N.floor(angle.div(0.785398).add(0.5)).mul(0.785398))).toVar()
    const road = N.vec2(N.vec2(N.sin(bearing), N.cos(bearing)).mul(course)).toVar()
    const shoulder = N.float(
      N.smoothstep(5.65, 7.05, N.abs(road.x)).mul(N.smoothstep(53, 56, course)),
    ).toVar()
    const square = N.float(N.sub(1, N.smoothstep(48, 54, course))).toVar()
    const slab = N.vec2(N.mix(road, radial, square).add(N.mul(0.045, N.vec2(dune, fleck)))).toVar()
    slab.x.mulAssign(0.82)
    slab.y.assign(slab.y.mul(1.43).add(N.floor(slab.x).mul(0.5)))
    const edge = N.vec2(N.min(N.fract(slab), N.sub(1, N.fract(slab)))).toVar()
    const joint = N.float(N.sub(1, N.smoothstep(0.005, 0.034, N.min(edge.x, edge.y)))).toVar()
    const swept = N.float(N.smoothstep(0.46, 0.77, dune.add(N.mul(0.13, fleck)))).toVar()
    const wear = N.float(fade.mul(N.max(shoulder, square))).toVar()
    diffuseColor.rgb.mulAssign(N.sub(1, N.mul(0.25, joint).mul(wear).mul(N.sub(1, swept))))
    diffuseColor.rgb.assign(
      N.mix(
        diffuseColor.rgb,
        N.vec3(0.76, 0.493, 0.262),
        fade.mul(swept).mul(N.add(0.13, N.mul(0.61, shoulder))),
      ),
    )
    const ring = N.float(N.abs(course.sub(40))).toVar()
    diffuseColor.rgb.mulAssign(
      N.sub(1, N.mul(0.23, fade).mul(N.sub(1, N.smoothstep(0.07, 0.16, ring)))),
    )
    const track = N.float(
      N.abs(N.sin(angle.sub(N.floor(angle.div(0.785398).add(0.5)).mul(0.785398)))).mul(
        N.length(radial),
      ),
    ).toVar()
    const stepIndex = N.float(N.floor(N.length(radial).mul(1.5))).toVar()
    const foot = N.vec2(
      N.vec2(
        track
          .sub(3.35)
          .sub(N.mul(0.32, N.sin(stepIndex.mul(0.24))))
          .sub(N.mul(0.11, N.cos(N.mul(3.14159, stepIndex))))
          .mul(17),
        N.fract(N.length(radial).mul(1.5)).sub(0.5).mul(5),
      ),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.sub(
        1,
        N.mul(0.105, fade)
          .mul(N.sub(1, N.smoothstep(0.68, 1, N.length(foot))))
          .mul(N.smoothstep(0.5, 0.86, dune)),
      ),
    )
    diffuseColor.rgb.mulAssign(
      N.sub(
        1,
        N.mul(0.14, fade)
          .mul(N.sub(1, N.smoothstep(0.035, 0.12, N.abs(track.sub(1.13)))))
          .mul(N.smoothstep(54, 64, N.length(radial))),
      ),
    )
    sharedshade.assign(shade)

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    outgoingLight.mulAssign(N.mix(N.vec3(1), N.vec3(0.35, 0.41, 0.54), sharedshade))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}
