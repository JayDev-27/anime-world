import * as N from 'three/tsl'
import { matrixOf, unlitSurface } from '../../../render/materials.js'

// architecture.js
export function grainWood(m) {
  const localMatrix = matrixOf()
  const grain = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    const size = N.vec3(
      N.vec3(
        N.length(localMatrix[0].xyz),
        N.length(localMatrix[1].xyz),
        N.length(localMatrix[2].xyz),
      ),
    ).toVar()
    const surface = N.vec2(
      N.select(
        N.abs(N.normalGeometry.x).greaterThan(0.5),
        size.zy,
        N.select(N.abs(N.normalGeometry.y).greaterThan(0.5), size.xz, size.xy),
      ),
    ).toVar()
    grain.assign(N.uv().mul(surface))

    N.If(surface.y.greaterThan(surface.x), () => {
      grain.assign(grain.yx)
    })

    grain.x.addAssign(N.floor(N.fract(N.dot(localMatrix[3].xz, N.vec2(0.71, 0.29))).mul(13)))

    return N.positionLocal
  })

  const timberHash = N.Fn(([p]) => {
    const v = N.vec3(N.fract(p.xyx.mul(N.vec3(0.1031, 0.103, 0.0973)))).toVar()
    v.addAssign(N.dot(v, v.yzx.add(33.33)))

    return N.fract(v.x.add(v.y).mul(v.z))
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const q = N.vec2(grain).toVar()
    const visible = N.float(N.sub(1, N.smoothstep(0.015, 0.15, N.length(N.fwidth(q))))).toVar()
    const dust = N.float(timberHash(N.floor(q.mul(118))).sub(0.5)).toVar()
    const ring = N.float(
      q.y
        .mul(215)
        .add(N.mul(4, N.sin(N.mul(7, q.y).add(N.mul(1.6, q.x)))))
        .add(N.mul(0.8, N.sin(N.mul(4, q.x).add(N.mul(33, q.y))))),
    ).toVar()
    const streaks = N.float(
      N.sin(ring)
        .mul(0.067)
        .add(N.mul(0.08, N.sin(ring.mul(0.22))))
        .add(N.mul(0.13, timberHash(N.vec2(0, N.floor(ring))).sub(0.5))),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.add(1, visible.mul(streaks.add(N.mul(0.13, dust)))))

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function grainTile(m, u) {
  const localMatrix = matrixOf()
  const grain = N.varyingProperty('vec2')
  const roofWeather = N.reference('value', 'vec2', u.roofWeather)
  const placeVertex = N.Fn(() => {
    const size = N.vec3(
      N.vec3(
        N.length(localMatrix[0].xyz),
        N.length(localMatrix[1].xyz),
        N.length(localMatrix[2].xyz),
      ),
    ).toVar()
    const surface = N.vec2(
      N.select(
        N.abs(N.normalGeometry.x).greaterThan(0.5),
        size.zy,
        N.select(N.abs(N.normalGeometry.y).greaterThan(0.5), size.xz, size.xy),
      ),
    ).toVar()
    grain.assign(N.uv().mul(surface))
    grain.x.addAssign(N.floor(N.fract(N.dot(localMatrix[3].xz, N.vec2(0.71, 0.29))).mul(13)))

    return N.positionLocal
  })

  const timberHash = N.Fn(([p]) => {
    const v = N.vec3(N.fract(p.xyx.mul(N.vec3(0.1031, 0.103, 0.0973)))).toVar()
    v.addAssign(N.dot(v, v.yzx.add(33.33)))

    return N.fract(v.x.add(v.y).mul(v.z))
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const q = N.vec2(grain).toVar()
    const visible = N.float(N.sub(1, N.smoothstep(0.015, 0.15, N.length(N.fwidth(q))))).toVar()
    const dust = N.float(timberHash(N.floor(q.mul(118))).sub(0.5)).toVar()
    q.mulAssign(N.vec2(4, 4.6))
    const tile = N.vec2(N.fract(q)).toVar()
    const seam = N.float(
      N.smoothstep(0.0, 0.065, tile.y).mul(N.smoothstep(0.0, 0.06, tile.x)),
    ).toVar()
    const roll = N.float(N.sin(tile.x.mul(6.28318))).toVar()
    const shade = N.float(
      N.add(0.79, N.mul(0.19, seam))
        .add(N.mul(0.22, roll))
        .add(N.mul(0.17, timberHash(N.floor(q)).sub(0.5)))
        .add(N.mul(0.19, N.pow(tile.y, 6))),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.mix(0.97, shade.add(N.mul(0.06, dust)), visible))

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const glancing = N.float(
      N.pow(N.sub(1, N.abs(N.dot(N.normalize(N.positionView.negate()), N.normalView))), 3),
    ).toVar()
    const crest = N.float(N.add(0.54, N.mul(0.46, N.cos(grain.x.mul(25.13))))).toVar()
    const highlight = N.float(
      glancing.mul(N.add(0.3, N.mul(0.7, crest))).mul(N.add(0.085, roofWeather.y.mul(0.14))),
    ).toVar()
    outgoingLight.mulAssign(N.sub(1, N.mul(0.23, roofWeather.y)))
    outgoingLight.addAssign(
      N.mix(N.vec3(0.62, 0.81, 1), N.vec3(0.24, 0.48, 1), roofWeather.x).mul(highlight),
    )

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}

export function wallPlaster(m) {
  const localMatrix = matrixOf()
  const wallUV = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    wallUV.assign(
      N.vec2(
        N.positionGeometry.y.add(0.5).mul(N.length(localMatrix[1].xyz)),
        N.abs(N.normalGeometry.z),
      ),
    )

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const edge = N.float(N.mod(wallUV.x, 3.2)).toVar()
    const shade = N.float(
      N.sub(1, N.smoothstep(1.94, 3.08, edge).mul(N.add(0.24, N.mul(0.23, wallUV.y)))),
    ).toVar()
    diffuseColor.rgb.mulAssign(shade.mul(N.mix(0.62, 1, N.smoothstep(0.2, 0.91, wallUV.x))))

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function litScreens(m, u) {
  const localMatrix = matrixOf()
  const screenUV = N.varyingProperty('vec3')
  const lampTime = N.reference('value', 'float', u.lampTime)
  const lampColor = N.property('vec3')
  const emission = N.materialEmissive
  const placeVertex = N.Fn(() => {
    const seed = N.float(
      N.dot(N.vec2(localMatrix[3].y, N.length(localMatrix[0].xyz)), N.vec2(5.43, 3.71)),
    ).toVar()

    N.If(N.abs(N.length(localMatrix[1].xyz).sub(1.559)).greaterThan(0.001), () => {
      seed.addAssign(N.dot(localMatrix[3].xz, N.vec2(0.73, 0.37)))
    })

    screenUV.assign(N.vec3(N.uv(), N.fract(N.sin(seed).mul(417.73))))

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const totalEmissiveRadiance = N.vec3(emission).toVar()
    const sheet = N.vec2(screenUV.xy).toVar()
    const seed = N.float(screenUV.z).toVar()
    const center = N.vec2(sheet.sub(N.vec2(N.add(0.26, N.mul(0.48, seed)), 0.43))).toVar()
    const glow = N.float(N.exp(N.float(-4.8).mul(N.dot(center, center)))).toVar()
    const edge = N.float(
      N.smoothstep(
        0,
        0.09,
        N.min(N.min(sheet.x, N.sub(1, sheet.x)), N.min(sheet.y, N.sub(1, sheet.y))),
      ),
    ).toVar()
    const thread = N.vec2(N.floor(sheet.mul(N.vec2(58, 312)))).toVar()
    const fiber = N.float(
      N.fract(N.dot(N.fract(thread.mul(0.1031)), thread.yx.add(31.17))).sub(0.5),
    ).toVar()
    const pulp = N.float(
      N.add(
        1,
        N.mul(0.14, fiber).mul(N.sub(1, N.smoothstep(0.002, 0.016, N.length(N.fwidth(sheet))))),
      ),
    ).toVar()
    diffuseColor.rgb.mulAssign(pulp.mul(N.add(0.81, N.mul(0.19, edge))))
    totalEmissiveRadiance.mulAssign(
      N.mix(N.vec3(0.48, 0.31, 0.24), N.vec3(1.3, 1.27, 1.48), seed)
        .mul(
          N.add(0.43, N.mul(0.68, glow))
            .add(N.mul(0.09, edge))
            .add(N.mul(0.024, N.sin(lampTime.mul(4).add(seed.mul(30))))),
        )
        .mul(pulp),
    )
    lampColor.assign(totalEmissiveRadiance)

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.emissiveNode = lampColor
  m.colorNode = paintSurface()
  return m
}

// forest.js
export function canopyWind(m, u) {
  const localMatrix = matrixOf()
  const growth = N.attribute('growth', 'vec3')
  const edgeFade = N.varyingProperty('float')
  const upperCrown = N.varyingProperty('float')
  const flower = N.varyingProperty('float')
  const forestTime = N.reference('value', 'float', u.forestTime)
  const forestDusk = N.reference('value', 'float', u.forestDusk)
  const lampColor = N.property('vec3')
  const emission = N.materialEmissive
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)

  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const stem = N.vec3(localMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz).toVar()
    const breeze = N.vec2(0.96, 0.28).toVar()
    const localWind = N.vec2(
      N.vec2(N.dot(localMatrix[0].xz, breeze), N.dot(localMatrix[2].xz, breeze)),
    ).toVar()
    const shape = N.float(N.sin(N.dot(localMatrix[3].xz, N.vec2(0.73, 1.7)))).toVar()
    transformed.xz.mulAssign(
      N.add(
        1,
        N.mul(0.21, shape)
          .mul(N.smoothstep(1.8, 6, N.positionGeometry.y))
          .mul(N.sub(1, N.smoothstep(8, 14, N.positionGeometry.y))),
      ),
    )
    transformed.x.addAssign(shape.mul(0.46).mul(N.smoothstep(2, 14, N.positionGeometry.y)))
    const wave = N.float(
      N.sin(N.dot(localMatrix[3].xz, N.vec2(0.16, 0.07)).sub(forestTime.mul(1.48))),
    ).toVar()
    const ripple = N.float(
      N.sin(N.dot(stem.xz, N.vec2(1.31, 0.94)).add(stem.y.mul(0.65)).sub(forestTime.mul(3.74))),
    ).toVar()
    const flex = N.float(N.smoothstep(0.9, 14, N.positionGeometry.y)).toVar()
    transformed.xz.addAssign(
      localWind.mul(
        flex
          .mul(0.18)
          .mul(wave)
          .add(growth.x.mul(N.mul(0.052, wave).add(N.mul(0.029, ripple)))),
      ),
    )
    // Break up repeated crests, using the same world-space seed in every LOD.
    const height = N.smoothstep(3, 14, N.positionGeometry.y)
    const sweep = N.sin(N.dot(localMatrix[3].xz, N.vec2(0.31, -0.62)))
    transformed.z.addAssign(height.mul(sweep).mul(0.82))
    transformed.y.addAssign(height.mul(sweep).mul(1.18))
    upperCrown.assign(height)
    flower.assign(growth.y)
    edgeFade.assign(growth.z)

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const totalEmissiveRadiance = N.vec3(emission).toVar()
    const gap = N.float(N.length(N.positionView.negate().xy.mul(N.vec2(1, 0.69)))).toVar()
    const fade = N.float(
      N.max(N.smoothstep(0.34, 1.5, gap), N.smoothstep(3.9, 5.1, N.positionView.negate().z)),
    ).toVar()
    fade.mulAssign(N.smoothstep(0.46, 1.52, N.positionView.negate().z))

    N.If(
      fade
        .lessThan(1)
        .and(
          N.fract(
            N.mul(52.982, N.fract(N.dot(N.screenCoordinate.xy, N.vec2(0.06711, 0.00584)))),
          ).greaterThanEqual(fade),
        ),
      () => {
        N.Discard()
      },
    )

    const fleck = N.float(map.sample(N.uv()).r).toVar()

    N.If(
      fleck.lessThan(edgeFade.mul(N.sub(1.0, N.smoothstep(26, 90, N.positionView.negate().z)))),
      () => {
        N.Discard()
      },
    )

    const grain = N.float(map.sample(N.uv().mul(N.vec2(4.7, 1.85))).r).toVar()
    const barkDetail = N.float(N.sub(1, N.smoothstep(0.003, 0.029, N.fwidth(N.uv().x)))).toVar()

    N.If(edgeFade.lessThan(-0.5), () => {
      const groove = N.float(
        N.uv()
          .x.mul(31)
          .add(N.mul(1.54, N.sin(N.uv().y.mul(26).add(N.mul(4, grain)))))
          .add(N.mul(3.1, fleck)),
      ).toVar()
      const scar = N.float(N.smoothstep(0.67, 0.94, N.sin(groove))).toVar()
      const moss = N.float(
        N.smoothstep(0.68, 0.95, N.mul(0.56, grain).add(N.mul(0.44, fleck))),
      ).toVar()
      diffuseColor.rgb.mulAssign(
        N.mix(
          N.vec3(1),
          N.vec3(N.add(0.91, N.mul(0.23, N.sin(groove.mul(2)))).sub(N.mul(0.35, scar))).add(
            moss.mul(N.vec3(0.02, 0.32, 0.06)),
          ),
          barkDetail,
        ),
      )
    })

    const sunlit = N.float(N.smoothstep(0.74, 0.91, fleck.mul(0.77).add(grain.mul(0.23)))).toVar()
    diffuseColor.rgb.mulAssign(N.mix(0.78, 1.23, grain))
    diffuseColor.rgb.mulAssign(
      N.add(0.69, N.mul(0.32, sunlit))
        .add(N.mul(0.14, fleck))
        .mul(N.mix(N.vec3(0.72, 0.89, 1.12), N.vec3(1.17, 1.09, 0.89), sunlit)),
    )
    const highLight = upperCrown.mul(N.oneMinus(forestDusk)).mul(N.oneMinus(flower))
    diffuseColor.rgb.mulAssign(N.mix(N.vec3(1), N.vec3(1.31, 1.17, 1.04), highLight))
    const glint = N.float(
      N.pow(
        N.sub(1, N.abs(N.dot(N.normalize(N.positionView.negate()), N.normalize(N.normalView)))),
        3,
      ),
    ).toVar()
    diffuseColor.rgb.addAssign(N.vec3(0.13, 0.19, 0.11).mul(glint).mul(sunlit))
    totalEmissiveRadiance.addAssign(
      flower.mul(N.vec3(0.52, 0.23, 0.95)).mul(N.add(0.18, N.mul(0.64, forestDusk))),
    )
    lampColor.assign(totalEmissiveRadiance)

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.emissiveNode = lampColor
  m.colorNode = paintSurface()
  return m
}

// interiors.js
export function timber(m) {
  const localMatrix = matrixOf()
  const roomPos = N.varyingProperty('vec3')
  const placeVertex = N.Fn(() => {
    roomPos.assign(localMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const v = N.float(
      roomPos.z
        .add(roomPos.y)
        .add(N.mul(0.012, N.sin(roomPos.x.mul(5).add(N.sin(roomPos.x.mul(2)))))),
    ).toVar()
    const grain = N.float(
      N.sin(N.mul(93, v).add(N.mul(4, N.sin(v.mul(33)))))
        .mul(0.046)
        .add(N.mul(0.047, N.sin(N.mul(28, v))))
        .add(N.mul(0.023, N.sin(N.mul(250, v)))),
    ).toVar()
    const weave = N.float(N.sin(roomPos.x.mul(220)).mul(N.sin(roomPos.z.mul(85)))).toVar()
    diffuseColor.rgb.mulAssign(N.add(1, grain).add(weave.mul(0.085)))

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function paper(m) {
  const sheet = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    sheet.assign(N.uv())

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const cell = N.vec2(N.floor(sheet.mul(N.vec2(104, 370)))).toVar()
    const fibers = N.float(
      N.fract(N.dot(N.fract(cell.mul(0.1031)), cell.yx.add(33.719))).sub(0.5),
    ).toVar()
    const edge = N.float(
      N.smoothstep(
        0,
        0.12,
        N.min(N.min(sheet.x, N.sub(1, sheet.x)), N.min(sheet.y, N.sub(1, sheet.y))),
      ),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.69, N.mul(0.19, edge)).add(N.mul(0.12, sheet.y)).add(N.mul(0.067, fibers)),
    )

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// landmarks.js
export function polishedWood(m, u) {
  const localMatrix = matrixOf()
  const sitePos = N.varyingProperty('vec3')
  const lanternLight = N.reference('value', 'float', u.lanternLight)
  const placeVertex = N.Fn(() => {
    sitePos.assign(localMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const p = N.vec3(sitePos).toVar()
    const band = N.float(
      p.y
        .add(N.mul(0.078, N.sin(N.dot(p.xz, N.vec2(2.7, 1.35)))))
        .add(N.mul(0.017, N.sin(N.mul(11, p.x).add(N.mul(7, p.z))))),
    ).toVar()
    const seam = N.float(N.abs(N.fract(N.mul(3.71, band)).sub(0.5))).toVar()
    const patina = N.float(
      N.add(0.91, N.mul(0.16, N.smoothstep(0.02, 0.08, seam))).add(
        N.mul(0.066, N.sin(N.mul(97, band).add(N.sin(p.x.mul(27))))),
      ),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.mix(1, patina, N.sub(1, N.smoothstep(0.004, 0.03, N.fwidth(band)))),
    )

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()

    N.If(
      sitePos.z
        .lessThan(-115)
        .and(sitePos.z.greaterThan(-125))
        .and(sitePos.x.greaterThan(-11))
        .and(sitePos.x.lessThan(56)),
      () => {
        const offset = N.float(
          N.select(sitePos.x.lessThan(-2), sitePos.x.add(7), N.mod(sitePos.x.add(1), 8).sub(4)),
        ).toVar()
        const delta = N.vec2(N.vec2(offset, N.abs(sitePos.z.add(120)).sub(1.89))).toVar()
        outgoingLight.addAssign(
          lanternLight
            .mul(N.vec3(0.84, 0.35, 0.07))
            .mul(N.exp(N.float(-0.39).mul(N.dot(delta, delta))))
            .mul(
              N.add(
                0.23,
                N.mul(0.17, N.abs(N.dot(N.normalView, N.normalize(N.positionView.negate())))),
              ),
            ),
        )
      },
    )

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}

export function halos(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const localMatrix = matrixOf()
  const p = N.varyingProperty('vec2')
  const dusk = N.reference('value', 'float', u.dusk)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    p.assign(N.uv().sub(0.5))
    const eye = N.vec4(N.cameraViewMatrix.mul(localMatrix[3])).toVar()
    eye.xyz.addAssign(N.vec3(N.positionGeometry.xy.mul(localMatrix[0].x), 0.21))
    gl_Position.assign(N.cameraProjectionMatrix.mul(eye))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const glow = N.float(N.pow(N.max(0, N.sub(1, N.length(p).mul(2))), 3)).toVar()
    gl_FragColor.assign(N.vec4(1, 0.38, 0.09, glow.mul(N.add(0.13, N.mul(0.55, dusk)))))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// landscape.js
export function mountainGround(m, u) {
  const shadeField = N.texture(m.aoMap)
  // The field encodes canopy extent as well as contact. Apply the response once.
  m.aoNode = N.float(1)
  const land = N.varyingProperty('vec3')
  const nLand = N.varyingProperty('vec3')
  const wetClock = N.reference('value', 'float', u.wetClock)
  const rain = N.reference('value', 'float', u.rain)
  const dusk = N.reference('value', 'float', u.dusk)
  const lampRow = N.uniformArray(u.lampRow.value, 'float')
  const sharedgrain = N.property('float')
  const sharedfilm = N.property('float')
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)
  const placeVertex = N.Fn(() => {
    land.assign(N.positionGeometry)
    nLand.assign(N.normalGeometry)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const soil = N.vec3(map.sample(N.uv()).rgb).toVar()
    const grain = N.float(map.sample(N.uv().mul(2.72)).r).toVar()
    const stain = N.float(map.sample(N.uv().mul(0.38)).r).toVar()
    diffuseColor.rgb.mulAssign(
      N.clamp(
        soil
          .mul(1.72)
          .sub(0.68)
          .add(N.mul(0.75, grain.sub(0.89)))
          .add(N.mul(0.88, stain.sub(0.89))),
        0.45,
        1.24,
      ),
    )
    const wet = N.float(
      rain
        .mul(N.sub(1, N.smoothstep(108, 128, land.z)))
        .mul(N.sub(1, N.smoothstep(70, 80, land.y))),
    ).toVar()
    const lane = N.float(
      N.sub(1, N.smoothstep(3.5, 4.7, N.abs(land.x))).mul(
        N.sub(1, N.smoothstep(45, 50, N.abs(land.z))),
      ),
    ).toVar()
    const film = N.float(
      wet.mul(lane).mul(N.smoothstep(0.82, 0.96, stain.mul(0.65).add(grain.mul(0.35)))),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.sub(1, N.mul(0.22, wet)).sub(N.mul(0.15, film)))
    const wind = N.vec2(land.xz.mul(0.086).add(N.vec2(wetClock.mul(0.019), 0.0))).toVar()
    const canopy = N.float(map.sample(wind).r.add(N.mul(0.33, map.sample(wind.mul(3.2)).r))).toVar()
    const lightPatch = N.float(
      N.smoothstep(1.14, 1.25, canopy).mul(N.sub(1, rain)).mul(N.sub(1, dusk)),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.mix(N.vec3(0.89, 0.94, 1.04), N.vec3(1.26, 1.15, 0.99), lightPatch),
    )
    const shadeUV = land.xz.sub(N.vec2(0, u.coverOrigin)).div(u.coverScale).add(0.5)
    const cover = N.oneMinus(shadeField.sample(shadeUV).r).toVar()
    const foot = N.smoothstep(0.46, 0.98, cover)
    const day = N.oneMinus(rain).mul(N.oneMinus(dusk))
    const openings = N.smoothstep(1.15, 1.23, canopy.add(grain.sub(0.89).mul(0.36)))
    const scattered = N.mix(N.vec3(0.68, 0.81, 0.94), N.vec3(1.43, 1.26, 1.02), openings)
    const patches = N.mix(N.vec3(1), scattered, day.mul(cover.mul(2).clamp()))
    diffuseColor.rgb.mulAssign(patches.mul(N.oneMinus(foot.mul(0.46))))
    const crest = N.float(
      N.smoothstep(28, 74, land.y.add(N.mul(7, N.sin(N.dot(land.xz, N.vec2(0.23, 0.18)))))),
    ).toVar()
    const facing = N.float(
      N.dot(N.normalize(nLand), N.normalize(N.vec3(-0.69, 0.78, 0.49))),
    ).toVar()
    const steep = N.float(N.sub(1, N.smoothstep(0.23, 0.91, nLand.y))).toVar()

    N.If(N.abs(land.x.sub(31)).lessThan(11), () => {
      const distanceToStream = N.float(
        N.abs(
          land.x
            .sub(31)
            .sub(N.mul(3, N.sin(N.mul(0.08, land.z))))
            .sub(N.mul(1.2, N.sin(N.mul(0.19, land.z)))),
        ),
      ).toVar()
      const height = N.float(land.y.sub(N.mul(32, N.smoothstep(50, 147, land.z))).add(0.44)).toVar()
      const damp = N.float(
        N.sub(1, N.smoothstep(0.03, 0.48, height.add(grain).sub(0.88))).mul(
          N.sub(1, N.smoothstep(4.6, 5.8, distanceToStream)),
        ),
      ).toVar()
      diffuseColor.rgb.assign(
        N.mix(
          diffuseColor.rgb,
          N.vec3(0.062, 0.086, 0.089).mul(N.add(0.62, N.mul(0.79, grain))),
          damp.mul(0.82),
        ),
      )
    })

    N.If(steep.greaterThan(0.001), () => {
      const crossSlope = N.vec2(
        N.vec2(land.x.mul(0.82).add(land.z.mul(0.56)), land.z.mul(0.82).sub(land.x.mul(0.56))),
      ).toVar()
      const face = N.vec2(
        N.vec2(crossSlope.x.add(N.mul(0.21, crossSlope.y)), land.y.add(N.mul(0.16, crossSlope.y))),
      ).toVar()
      const strata = N.float(map.sample(face.mul(N.vec2(0.051, 0.122))).r).toVar()
      const veins = N.float(
        map.sample(N.vec2(crossSlope.y, land.y).mul(N.vec2(0.127, 0.066))).r,
      ).toVar()
      const stratum = N.float(
        face.y
          .mul(0.82)
          .add(N.sin(face.x.mul(0.59)).mul(0.37))
          .add(strata.sub(0.9).mul(1.4)),
      ).toVar()
      const plate = N.float(
        crossSlope.x
          .mul(0.26)
          .add(land.y.mul(0.073))
          .add(N.mul(0.09, N.sin(crossSlope.y.mul(0.66))))
          .add(veins.sub(0.9).mul(0.59)),
      ).toVar()
      const split = N.float(N.abs(N.fract(plate).sub(0.5))).toVar()
      const joint = N.float(N.abs(N.fract(stratum).sub(0.5))).toVar()
      const crack = N.float(N.min(split.mul(2.5), joint)).toVar()
      const shade = N.float(N.add(0.49, N.mul(0.51, N.smoothstep(0.008, 0.086, crack)))).toVar()
      const rim = N.float(
        N.mul(0.22, N.smoothstep(0.08, 0.15, crack)).mul(N.sub(1, N.smoothstep(0.15, 0.29, crack))),
      ).toVar()
      const warmth = N.float(
        N.add(
          0.5,
          N.mul(0.5, N.sin(land.y.mul(0.44).add(crossSlope.x.mul(0.26)).add(N.mul(3, stain)))),
        ),
      ).toVar()
      const stone = N.vec3(
        N.mix(N.vec3(0.216, 0.185, 0.178), N.vec3(0.64, 0.46, 0.32), warmth),
      ).toVar()
      const tint = N.float(
        N.add(0.78, N.mul(0.2, N.fract(plate)))
          .add(N.mul(0.24, N.fract(stratum)))
          .add(N.mul(0.07, N.sin(crossSlope.y.mul(3)))),
      ).toVar()
      const lichen = N.float(
        N.smoothstep(
          0.94,
          1.13,
          N.mul(0.54, veins)
            .add(N.mul(0.46, strata))
            .add(N.mul(0.3, nLand.y.sub(0.47))),
        ),
      ).toVar()
      const minerals = N.vec3(N.mix(stone.mul(tint), N.vec3(0.17, 0.266, 0.062), lichen)).toVar()
      const rock = N.vec3(
        minerals.mul(N.max(0.36, N.add(1, N.mul(2.46, strata.sub(0.91))))).mul(shade.add(rim)),
      ).toVar()
      const flutes = N.float(
        N.sin(
          crossSlope.x
            .mul(0.74)
            .add(crossSlope.y.mul(0.18))
            .add(N.mul(0.83, N.sin(land.y.mul(0.32))))
            .add(N.mul(23, veins.sub(0.89))),
        ),
      ).toVar()
      const blockLight = N.float(
        N.add(0.69, N.mul(0.34, N.smoothstep(-0.21, 0.16, flutes))).add(
          N.mul(0.26, N.smoothstep(0.57, 0.94, flutes)),
        ),
      ).toVar()
      rock.mulAssign(
        blockLight.mul(
          N.mix(
            N.vec3(0.62, 0.72, 1.14),
            N.vec3(1.1, 1.04, 0.92),
            N.smoothstep(-0.26, 0.19, nLand.x),
          ),
        ),
      )
      const ledge = N.float(
        N.smoothstep(0.48, 0.72, nLand.y.add(N.mul(0.13, flutes))).mul(
          N.smoothstep(41, 71, land.y.add(N.mul(5, flutes))),
        ),
      ).toVar()
      const mossVeil = N.float(
        N.smoothstep(
          0.36,
          0.67,
          nLand.y.add(N.mul(0.12, flutes)).add(N.mul(0.5, strata.sub(0.9))),
        ).mul(N.sub(1, N.smoothstep(18, 58, land.y))),
      ).toVar()
      rock.assign(
        N.mix(
          rock,
          N.vec3(0.095, 0.17, 0.066).mul(N.add(0.81, N.mul(0.42, lightPatch))),
          mossVeil.mul(0.72),
        ),
      )
      rock.assign(N.mix(rock, N.vec3(0.73, 0.85, 1), ledge))
      diffuseColor.rgb.assign(N.mix(diffuseColor.rgb, rock, steep.mul(0.94)))
    })

    N.If(crest.greaterThan(0.0), () => {
      const snowline = N.float(
        land.y
          .add(N.mul(9, N.sin(land.x.mul(0.18).add(N.mul(0.42, N.sin(land.z.mul(0.62)))))))
          .add(N.mul(39, stain.sub(0.88))),
      ).toVar()
      const seam = N.float(
        N.sin(
          N.mul(0.47, land.x)
            .add(N.mul(0.26, land.z))
            .add(N.mul(0.11, land.y))
            .add(N.mul(1.2, N.sin(land.z.mul(0.12).add(land.y.mul(0.06))))),
        ),
      ).toVar()
      const gully = N.float(
        N.smoothstep(
          0.48,
          0.95,
          seam.add(N.mul(0.18, N.sin(land.x.mul(1.15).add(land.z.mul(0.7))))),
        ),
      ).toVar()
      const frost = N.float(
        N.smoothstep(68, 82, snowline.add(N.mul(9, gully))).mul(
          N.smoothstep(0.18, 0.66, nLand.y.add(N.mul(0.18, gully))),
        ),
      ).toVar()
      diffuseColor.rgb.mulAssign(N.sub(1, N.mul(0.22, steep).mul(N.sub(1, gully)).mul(crest)))
      diffuseColor.rgb.assign(N.mix(diffuseColor.rgb, N.vec3(0.84, 0.92, 1), frost))
      const split = N.vec3(
        N.mix(N.vec3(0.58, 0.73, 1.15), N.vec3(1.24, 1.08, 0.92), N.smoothstep(0.19, 0.32, facing)),
      ).toVar()
      diffuseColor.rgb.mulAssign(N.mix(N.vec3(1), split, crest.mul(N.sub(1, N.mul(0.65, rain)))))
      diffuseColor.rgb.addAssign(
        N.vec3(0.18, 0.105, 0.052)
          .mul(crest)
          .mul(N.smoothstep(0.7, 0.87, facing))
          .mul(lightPatch),
      )
    })

    sharedgrain.assign(grain)
    sharedfilm.assign(film)

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()

    N.If(
      land.z
        .lessThan(-123)
        .and(land.z.greaterThan(-192))
        .and(N.abs(land.x.sub(48)).lessThan(6)),
      () => {
        const lightOffset = N.vec2(
          N.vec2(N.abs(land.x.sub(48)).sub(2.46), N.mod(land.z.add(130.4), 6.8).sub(3.4)),
        ).toVar()
        const pool = N.float(N.exp(N.float(-0.79).mul(N.dot(lightOffset, lightOffset)))).toVar()
        outgoingLight.addAssign(
          N.vec3(0.53, 0.215, 0.067)
            .mul(pool)
            .mul(dusk)
            .mul(
              N.add(0.68, N.mul(0.36, sharedgrain)).add(N.mul(0.074, N.sin(N.mul(7, wetClock)))),
            ),
        )
      },
    )

    const farRidge = N.float(N.smoothstep(42, 131, N.length(N.cameraPosition.sub(land)))).toVar()
    const veil = N.float(
      N.exp(
        N.float(-0.009).mul(
          N.pow(
            N.abs(land.y.sub(21).sub(N.mul(4, N.sin(land.x.mul(0.085).add(wetClock.mul(0.06)))))),
            2,
          ),
        ),
      ),
    ).toVar()
    outgoingLight.assign(
      N.mix(
        outgoingLight,
        N.mix(N.vec3(0.59, 0.79, 1), N.vec3(0.094, 0.123, 0.26), dusk),
        farRidge.mul(N.add(0.1, N.mul(0.46, veil))),
      ),
    )

    N.If(sharedfilm.greaterThan(0.001), () => {
      const ray = N.vec3(land.sub(N.cameraPosition)).toVar()
      const reflection = N.vec2(
        land.xz.add(ray.xz.mul(1.3).div(N.max(0.35, ray.y.negate()))),
      ).toVar()
      const cell = N.vec2(land.xz.mul(2.8)).toVar()
      const age = N.float(
        N.fract(
          wetClock
            .mul(1.87)
            .add(N.fract(N.sin(N.dot(N.floor(cell), N.vec2(34.23, 73.77))).mul(213.7))),
        ),
      ).toVar()
      const wave = N.float(N.length(N.fract(cell).sub(0.5)).sub(age.mul(0.43))).toVar()
      const splash = N.float(
        N.sub(1, N.smoothstep(0.0, 0.044, N.abs(wave)))
          .mul(N.sub(1, age))
          .mul(N.smoothstep(0.07, 0.26, age)),
      ).toVar()
      splash.mulAssign(N.sub(1, N.smoothstep(4, 14, N.length(ray))))
      reflection.x.addAssign(sharedgrain.sub(0.89).mul(1.7).add(N.mul(0.16, splash)))
      outgoingLight.addAssign(sharedfilm.mul(splash).mul(N.vec3(0.09, 0.116, 0.158)))
      const dx = N.float(N.abs(reflection.x).sub(3.88)).toVar()
      const glow = N.float(0).toVar()

      N.Loop(u.lampRow.value.length, ({ i }) => {
        const dz = N.float(reflection.y.sub(lampRow.element(i)).mul(0.42)).toVar()
        glow.addAssign(N.div(1, N.add(1, N.mul(16, dx).mul(dx)).add(N.mul(5, dz).mul(dz))))
      })

      const rim = N.float(N.pow(N.sub(1, N.clamp(N.normalize(ray).y.negate(), 0, 1)), 3)).toVar()
      outgoingLight.addAssign(
        sharedfilm.mul(
          N.vec3(0.13, 0.18, 0.23)
            .mul(rim)
            .mul(N.sub(1, N.mul(0.62, dusk)))
            .add(
              N.vec3(1, 0.42, 0.12)
                .mul(glow)
                .mul(N.add(0.09, N.mul(0.72, dusk))),
            ),
        ),
      )
    })

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.roughnessNode = N.mix(N.materialRoughness, 0.27, sharedfilm)
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}

export function wetPaving(m, u) {
  const localMatrix = matrixOf()
  const land = N.varyingProperty('vec3')
  const wetClock = N.reference('value', 'float', u.wetClock)
  const rain = N.reference('value', 'float', u.rain)
  const dusk = N.reference('value', 'float', u.dusk)
  const lampRow = N.uniformArray(u.lampRow.value, 'float')
  const sharedgrain = N.property('float')
  const sharedfilm = N.property('float')
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)
  const placeVertex = N.Fn(() => {
    land.assign(localMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const grain = N.float(map.sample(land.xz.mul(0.42)).r).toVar()
    const veins = N.float(map.sample(land.xz.mul(0.12)).r).toVar()
    const film = N.float(
      rain.mul(N.sub(1, N.smoothstep(108, 128, land.z))).mul(N.smoothstep(0.76, 0.96, veins)),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.clamp(
        N.add(1, N.mul(1.85, grain.sub(0.89))).add(N.mul(1.34, veins.sub(0.89))),
        0.46,
        1.3,
      ).mul(N.sub(1, N.mul(0.34, film))),
    )
    sharedgrain.assign(grain)
    sharedfilm.assign(film)

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()

    N.If(
      land.z
        .lessThan(-123)
        .and(land.z.greaterThan(-192))
        .and(N.abs(land.x.sub(48)).lessThan(6)),
      () => {
        const lightOffset = N.vec2(
          N.vec2(N.abs(land.x.sub(48)).sub(2.46), N.mod(land.z.add(130.4), 6.8).sub(3.4)),
        ).toVar()
        const pool = N.float(N.exp(N.float(-0.79).mul(N.dot(lightOffset, lightOffset)))).toVar()
        outgoingLight.addAssign(
          N.vec3(0.53, 0.215, 0.067)
            .mul(pool)
            .mul(dusk)
            .mul(
              N.add(0.68, N.mul(0.36, sharedgrain)).add(N.mul(0.074, N.sin(N.mul(7, wetClock)))),
            ),
        )
      },
    )

    const farRidge = N.float(N.smoothstep(42, 131, N.length(N.cameraPosition.sub(land)))).toVar()
    const veil = N.float(
      N.exp(
        N.float(-0.009).mul(
          N.pow(
            N.abs(land.y.sub(21).sub(N.mul(4, N.sin(land.x.mul(0.085).add(wetClock.mul(0.06)))))),
            2,
          ),
        ),
      ),
    ).toVar()
    outgoingLight.assign(
      N.mix(
        outgoingLight,
        N.mix(N.vec3(0.59, 0.79, 1), N.vec3(0.094, 0.123, 0.26), dusk),
        farRidge.mul(N.add(0.1, N.mul(0.46, veil))),
      ),
    )

    N.If(sharedfilm.greaterThan(0.001), () => {
      const ray = N.vec3(land.sub(N.cameraPosition)).toVar()
      const reflection = N.vec2(
        land.xz.add(ray.xz.mul(1.3).div(N.max(0.35, ray.y.negate()))),
      ).toVar()
      const cell = N.vec2(land.xz.mul(2.8)).toVar()
      const age = N.float(
        N.fract(
          wetClock
            .mul(1.87)
            .add(N.fract(N.sin(N.dot(N.floor(cell), N.vec2(34.23, 73.77))).mul(213.7))),
        ),
      ).toVar()
      const wave = N.float(N.length(N.fract(cell).sub(0.5)).sub(age.mul(0.43))).toVar()
      const splash = N.float(
        N.sub(1, N.smoothstep(0.0, 0.044, N.abs(wave)))
          .mul(N.sub(1, age))
          .mul(N.smoothstep(0.07, 0.26, age)),
      ).toVar()
      splash.mulAssign(N.sub(1, N.smoothstep(4, 14, N.length(ray))))
      reflection.x.addAssign(sharedgrain.sub(0.89).mul(1.7).add(N.mul(0.16, splash)))
      outgoingLight.addAssign(sharedfilm.mul(splash).mul(N.vec3(0.09, 0.116, 0.158)))
      const dx = N.float(N.abs(reflection.x).sub(3.88)).toVar()
      const glow = N.float(0).toVar()

      N.Loop(u.lampRow.value.length, ({ i }) => {
        const dz = N.float(reflection.y.sub(lampRow.element(i)).mul(0.42)).toVar()
        glow.addAssign(N.div(1, N.add(1, N.mul(16, dx).mul(dx)).add(N.mul(5, dz).mul(dz))))
      })

      const rim = N.float(N.pow(N.sub(1, N.clamp(N.normalize(ray).y.negate(), 0, 1)), 3)).toVar()
      outgoingLight.addAssign(
        sharedfilm.mul(
          N.vec3(0.13, 0.18, 0.23)
            .mul(rim)
            .mul(N.sub(1, N.mul(0.62, dusk)))
            .add(
              N.vec3(1, 0.42, 0.12)
                .mul(glow)
                .mul(N.add(0.09, N.mul(0.72, dusk))),
            ),
        ),
      )
    })

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.roughnessNode = N.mix(N.materialRoughness, 0.27, sharedfilm)
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}

export function cliffRock(m, u) {
  const localMatrix = matrixOf()
  const cliff = N.varyingProperty('vec3')
  const rain = N.reference('value', 'float', u.rain)
  const sharedwet = N.property('float')
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)
  const placeVertex = N.Fn(() => {
    cliff.assign(localMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const uv = N.vec2(
      N.vec2(cliff.x.add(cliff.z.mul(0.78)), cliff.y.sub(N.mul(0.14, cliff.x))),
    ).toVar()
    const layer = N.float(map.sample(uv.mul(0.023)).r).toVar()
    const strata = N.float(map.sample(uv.mul(N.vec2(0.075, 0.158))).r).toVar()
    const grit = N.float(map.sample(uv.mul(0.3)).r).toVar()
    const moss = N.float(
      N.smoothstep(
        0.91,
        1.04,
        layer
          .mul(0.48)
          .add(strata.mul(0.52))
          .add(N.mul(0.07, N.sin(uv.y.mul(0.81).add(uv.x.mul(0.3))))),
      ),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.clamp(
        N.mix(
          0.32,
          1.6,
          N.mul(6, grit.mul(0.18).add(layer.mul(0.46)).add(strata.mul(0.36)).sub(0.81)),
        ),
        0.35,
        1.75,
      ),
    )
    diffuseColor.rgb.assign(
      N.mix(diffuseColor.rgb, N.vec3(0.109, 0.163, 0.052).mul(grit), moss.mul(0.83)),
    )
    const wet = N.float(
      rain
        .mul(N.sub(1, N.smoothstep(108, 128, cliff.z)))
        .mul(N.sub(1, N.smoothstep(70, 80, cliff.y))),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.sub(1, N.mul(0.27, wet)))
    sharedwet.assign(wet)

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.roughnessNode = N.mix(N.materialRoughness, 0.31, sharedwet)
  m.colorNode = paintSurface()
  return m
}

export function mountainRunoff(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const pos = N.varyingProperty('vec3')
  const projected = N.varyingProperty('vec4')
  const time = N.reference('value', 'float', u.time)
  const night = N.reference('value', 'float', u.night)
  const storm = N.reference('value', 'float', u.storm)
  const wake = N.reference('value', u.wake.value?.isColor ? 'color' : 'vec3', u.wake)
  const toMirror = N.reference('value', 'mat4', u.toMirror)
  const mirroring = N.reference('value', 'float', u.mirroring)
  const mirrorLevel = N.reference('value', 'float', u.mirrorLevel)
  const mirrorMap = N.texture(u.mirrorMap.value)

  const placeVertex = N.Fn(() => {
    const p = N.vec4(N.modelWorldMatrix.mul(N.vec4(N.positionGeometry, 1))).toVar()
    pos.assign(p.xyz)
    projected.assign(toMirror.mul(p))
    return N.cameraProjectionMatrix.mul(N.cameraViewMatrix).mul(p)
  })

  // Fast analytic rotated multi-octave wave field + derivatives (avoids 9x 3D noise evals per pixel).
  const waveGrad = N.Fn(([xz, t, isPool]) => {
    const flow = N.mix(N.vec2(0.06, 0.85), N.vec2(0.05, 0.12), isPool)
    const q1 = xz.mul(0.88).add(flow.mul(t))
    const q2 = N.vec2(xz.x.mul(1.62).sub(xz.y.mul(1.18)), xz.x.mul(1.18).add(xz.y.mul(1.62))).sub(flow.mul(t.mul(0.68)))
    const q3 = N.vec2(xz.x.mul(2.85).add(xz.y.mul(1.94)), xz.x.mul(-1.94).add(xz.y.mul(2.85))).add(flow.mul(t.mul(1.12)))
    const q4 = N.vec2(xz.x.mul(4.9).sub(xz.y.mul(3.1)), xz.x.mul(3.1).add(xz.y.mul(4.9))).add(flow.mul(t.mul(1.55)))
    const p1 = q1.x.mul(1.4).add(q1.y.mul(2.1)).add(t.mul(0.9))
    const p2 = q2.x.mul(1.9).sub(q2.y.mul(1.6)).add(t.mul(1.3))
    const p3 = q3.x.mul(2.2).add(q3.y.mul(1.7)).sub(t.mul(1.7))
    const p4 = q4.x.mul(1.5).sub(q4.y.mul(2.3)).add(t.mul(2.2))
    const gx = N.cos(p1).mul(0.28).add(N.cos(p2).mul(0.22)).add(N.cos(p3).mul(0.14)).add(N.cos(p4).mul(0.08))
    const gz = N.cos(p1).mul(0.42).sub(N.cos(p2).mul(0.19)).add(N.cos(p3).mul(0.11)).sub(N.cos(p4).mul(0.12))
    const h = N.sin(p1).mul(0.28).add(N.sin(p2).mul(0.2)).add(N.sin(p3).mul(0.12))
    return N.vec3(gx, gz, h)
  })

  const paintSurface = N.Fn(() => {
    const p = N.vec2(pos.xz).toVar()
    const t = N.float(time).toVar()
    const eye = N.vec3(N.normalize(N.cameraPosition.sub(pos))).toVar()
    const dist = N.length(N.cameraPosition.sub(pos)).toVar()

    const isPool = N.smoothstep(
      0.04,
      0.0,
      N.length(p.sub(N.vec2(49, -39)).div(N.vec2(7.6, 5.4))).sub(1.0),
    ).toVar()
    const shore = N.float(
      N.abs(
        p.x
          .sub(31)
          .sub(N.mul(3, N.sin(p.y.mul(0.08))))
          .sub(N.mul(1.2, N.sin(p.y.mul(0.19)))),
      ),
    ).toVar()
    const poolDist = N.length(p.sub(N.vec2(49, -39)).div(N.vec2(6.0, 4.0)))
    const edge = N.float(N.mix(shore.mul(0.24), poolDist, isPool)).toVar()
    const deep = N.float(N.float(1).sub(N.smoothstep(0.18, 0.96, edge))).toVar()

    // Fast analytic multi-octave rotated wave normal + subtle organic breakup.
    const wg = waveGrad(p, t, isPool).toVar()
    const organic = N.mx_noise_float(N.vec2(p.mul(1.3).add(N.vec2(0, t.mul(0.45)))))
    const hC = wg.z.add(organic.mul(0.25)).toVar()
    const chopScale = N.mix(N.float(0.16), N.float(0.075), isPool).mul(N.add(1.0, storm.mul(0.45)))
    const grad = wg.xy.add(N.vec2(organic.mul(0.18), organic.negate().mul(0.12))).mul(chopScale).toVar()

    // Interactive swimming wake ripples that physically bend reflected bridges & trees.
    const rel = p.sub(wake.xy)
    const radius = N.length(rel).toVar()
    const wakeEnv = N.exp(N.float(-0.92).mul(radius)).mul(wake.z).toVar()
    const wakeWave = N.cos(radius.mul(15.5).sub(t.mul(7.2))).mul(wakeEnv)
    const wakeRing = N.sin(radius.mul(15.5).sub(t.mul(7.2))).mul(wakeEnv)
    const wakeDir = rel.div(N.max(0.04, radius))
    grad.addAssign(wakeDir.mul(wakeWave.mul(0.32)))

    // Dynamic raindrop impact rings during storms.
    const cell = N.vec2(p.mul(1.85)).toVar()
    const cellId = N.floor(cell)
    const age = N.fract(
      t.mul(1.55).add(N.fract(N.sin(N.dot(cellId, N.vec2(41.7, 71.3))).mul(2737.5))),
    ).toVar()
    const localCell = N.fract(cell).sub(0.5)
    const cellDist = N.length(localCell)
    const rainMask = N.float(1)
      .sub(N.smoothstep(0.0, 0.06, N.abs(cellDist.sub(age.mul(0.42)))))
      .mul(N.float(1).sub(age))
      .mul(storm)
      .toVar()
    grad.addAssign(localCell.div(N.max(0.04, cellDist)).mul(rainMask.mul(0.28)))

    // Soften high-frequency normals with distance to avoid sparkling aliasing.
    const normFade = N.float(1).sub(N.smoothstep(28, 125, dist)).mul(0.58).add(0.42)
    const nrm = N.normalize(N.vec3(grad.x.negate().mul(normFade), 1.0, grad.y.negate().mul(normFade))).toVar()
    const ndv = N.clamp(N.dot(eye, nrm), 0, 1)
    // Physical Schlick Fresnel (water F0 = 0.02), slightly enriched for anime clarity.
    const fres = N.float(0.04).add(N.float(0.96).mul(N.pow(N.float(1).sub(ndv), 4.0))).clamp(0, 1).toVar()

    // Crisp 5-tap HDR planar reflection with organic wave distortion.
    const distScale = N.mix(N.float(0.036), N.float(0.018), isPool).mul(N.mix(1.0, 0.42, N.smoothstep(18, 95, dist)))
    const stBase = N.vec2(0.5).add(N.vec2(0.5).mul(projected.xy).div(N.max(0.001, projected.w)))
    const st = stBase.add(nrm.xz.mul(distScale)).toVar()
    const tapOff = N.float(0.0014).add(N.float(0.0018).mul(N.smoothstep(0.05, 0.45, N.length(nrm.xz))))
    const sampleUV = (uv) => N.vec2(N.clamp(uv.x, 0.002, 0.998), N.sub(1.0, N.clamp(uv.y, 0.002, 0.998)))
    const reflCenter = mirrorMap.sample(sampleUV(st)).rgb
    const reflBlur = reflCenter
      .mul(0.44)
      .add(mirrorMap.sample(sampleUV(st.add(N.vec2(tapOff, 0)))).rgb.mul(0.14))
      .add(mirrorMap.sample(sampleUV(st.sub(N.vec2(tapOff, 0)))).rgb.mul(0.14))
      .add(mirrorMap.sample(sampleUV(st.add(N.vec2(0, tapOff)))).rgb.mul(0.14))
      .add(mirrorMap.sample(sampleUV(st.sub(N.vec2(0, tapOff)))).rgb.mul(0.14))

    // Gate planar reflection strictly to the active flat water plane (river y=-0.44 or pool y=-0.36).
    const flatPlane = N.smoothstep(0.045, 0.0, N.abs(pos.y.sub(mirrorLevel)))
    const riverFlat = N.mix(N.float(1).sub(N.smoothstep(45, 53, p.y)), N.float(1), isPool)
    const edgeValid = N.smoothstep(0.0, 0.045, N.min(N.min(st.x, st.y), N.min(N.sub(1, st.x), N.sub(1, st.y))))
    const planarWeight = edgeValid.mul(mirroring).mul(flatPlane).mul(riverFlat).toVar()

    // Fallback sky/canopy reflection for upstream mountain slope or off-screen edge pixels.
    const reflDir = N.reflect(eye.negate(), nrm).toVar()
    const canopy = N.smoothstep(
      0.14,
      0.42,
      reflDir.y.add(N.mx_noise_float(reflDir.mul(5.0)).mul(0.16)),
    )
    const skyDay = N.mix(N.vec3(0.035, 0.145, 0.135), N.vec3(0.42, 0.68, 0.84), canopy)
    const skyNight = N.mix(N.vec3(0.01, 0.02, 0.05), N.vec3(0.08, 0.14, 0.28), canopy)
    const fallbackRefl = N.mix(skyDay, skyNight, night)
    const envRefl = N.mix(fallbackRefl, reflBlur, planarWeight).toVar()

    // Fast crisp 2-octave riverbed pebbles & Voronoi-like refracted caustics near shallow banks.
    const bedUV = p.mul(3.8).add(nrm.xz.mul(0.45))
    const bedNoise = N.sin(bedUV.x.mul(2.7).add(N.sin(bedUV.y.mul(2.1)))).mul(0.5).add(0.5)
    const bedDetail = N.cos(bedUV.y.mul(5.2).sub(bedUV.x.mul(3.4))).mul(0.5).add(0.5)
    const shoal = N.smoothstep(0.45, 0.95, edge).mul(N.float(1).sub(N.smoothstep(0.05, 0.28, N.fwidth(bedUV.y))))
    const cA = N.sin(p.x.mul(3.1).add(N.sin(p.y.mul(2.4).add(t.mul(0.95))).mul(1.8)).add(nrm.xz.x.mul(2.2)))
    const cB = N.cos(p.y.mul(3.4).add(N.sin(p.x.mul(2.7).sub(t.mul(0.75))).mul(1.6)).add(nrm.xz.y.mul(2.2)))
    const caustic = N.pow(N.clamp(N.float(1).sub(N.abs(cA.add(cB)).mul(0.82)), 0, 1), 3.4)

    // Beer-Lambert mountain jade-teal water absorption (warmer turquoise in hot spring!).
    const shallowCol = N.mix(N.vec3(0.08, 0.37, 0.32), N.vec3(0.11, 0.44, 0.46), isPool)
    const deepCol = N.mix(N.vec3(0.014, 0.115, 0.145), N.vec3(0.025, 0.17, 0.21), isPool)
    const waterBody = N.mix(shallowCol, deepCol, deep).toVar()
    waterBody.addAssign(
      shoal
        .mul(
          N.vec3(0.10, 0.085, 0.062).mul(bedNoise.mul(0.6).add(bedDetail.mul(0.4)))
            .add(N.vec3(0.16, 0.38, 0.34).mul(caustic.mul(0.76))),
        )
        .mul(N.float(1).sub(storm.mul(0.65)))
        .mul(N.float(1).sub(night.mul(0.76))),
    )
    waterBody.mulAssign(N.mix(N.vec3(1), N.vec3(0.22, 0.28, 0.46), night))

    // Blend subsurface water body with crisp real planar reflection via Schlick Fresnel.
    const reflectAmt = N.clamp(N.mix(N.float(0.18), N.float(0.90), fres).add(isPool.mul(0.16)), 0.16, 0.94)
    const col = N.mix(waterBody, envRefl, reflectAmt).toVar()

    // Dual-lobe solar/lunar specular sheen & sparkling water glints.
    const lightDir = N.normalize(N.mix(N.vec3(-0.69, 0.78, 0.49), N.vec3(-0.45, 0.56, -0.68), night))
    const halfVec = N.normalize(eye.add(lightDir))
    const ndh = N.max(0, N.dot(nrm, halfVec))
    const specTight = N.pow(ndh, 240.0).mul(2.4)
    const specBroad = N.pow(ndh, 28.0).mul(0.22)
    const specCol = N.mix(N.vec3(1.0, 0.91, 0.72), N.vec3(0.68, 0.82, 1.0), night)
    col.addAssign(specCol.mul(specTight.add(specBroad)).mul(N.float(1).sub(storm.mul(0.78))))

    // Organic lacy shore foam broken up by wave & noise + wake ring crests.
    const foamNoise = organic.mul(0.5).add(0.5)
    const foamMask = N.smoothstep(0.84, 1.02, edge).mul(N.smoothstep(0.34, 0.78, foamNoise.add(hC.mul(0.22))))
    const wakeCrest = N.smoothstep(0.35, 0.96, wakeRing).mul(N.smoothstep(0.1, 0.65, wakeEnv))
    const foamCol = N.mix(N.vec3(0.76, 0.92, 0.93), N.vec3(0.26, 0.36, 0.50), night)
    col.addAssign(foamCol.mul(foamMask.mul(0.38).add(wakeCrest.mul(0.52)).add(rainMask.mul(0.24))))

    // Depth-based smooth transparency so shore pebbles & player's submerged body read cleanly.
    const alpha = N.clamp(
      N.mix(N.float(0.52), N.float(0.95), deep.mul(0.65).add(fres.mul(0.55))).add(foamMask.mul(0.25)),
      0.46,
      0.98,
    )
    return N.vec4(col, alpha)
  })

  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// orchard.js
export function petalWind(m, u) {
  const localMatrix = matrixOf()
  const bend = N.attribute('bend', 'float')
  const bloomUV = N.attribute('bloomUV', 'vec2')
  const blossom = N.varyingProperty('vec2')
  const woodPos = N.varyingProperty('vec3')
  const petal = N.varyingProperty('float')
  const clock = N.reference('value', 'float', u.clock)
  const gust = N.reference('value', 'float', u.gust)

  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const p = N.vec3(localMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz).toVar()
    petal.assign(bend)
    woodPos.assign(p)
    blossom.assign(bloomUV)
    const blade = N.float(N.step(0, bend).mul(N.sub(1, N.step(0.8, bend)))).toVar()
    const flex = N.float(N.mix(N.smoothstep(0.65, 4.1, N.positionGeometry.y), bend, blade)).toVar()
    const wave = N.float(N.sin(N.mul(0.54, p.x).add(N.mul(0.19, p.z)).sub(clock.mul(1.76)))).toVar()
    const flutter = N.float(
      N.sin(clock.mul(4.17).add(p.y.mul(2.4)).sub(p.z.mul(1.7))).mul(N.max(0, bend)),
    ).toVar()
    const curl = N.float(
      N.smoothstep(0.832, 0.86, bend).mul(N.sin(clock.mul(4.8).add(N.dot(p.xz, N.vec2(3.6, 2.1))))),
    ).toVar()
    transformed.y.addAssign(curl.mul(N.add(0.009, N.mul(0.018, gust))))
    const sway = N.float(
      flex.mul(N.add(0.066, N.mul(0.068, gust))).mul(N.add(0.32, wave).add(N.mul(0.24, flutter))),
    ).toVar()
    const move = N.vec2(
      N.vec2(sway, N.mul(0.29, sway).add(N.mul(0.019, flex).mul(N.cos(p.z.mul(1.4).add(clock))))),
    ).toVar()
    const axis = N.vec2(localMatrix[0].xz).toVar()
    transformed.xz.addAssign(
      N.vec2(N.dot(axis, move), N.dot(localMatrix[2].xz, move)).div(N.dot(axis, axis)),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const gap = N.float(N.length(N.positionView.negate().xy.mul(N.vec2(1, 0.78)))).toVar()
    const fade = N.float(
      N.smoothstep(0.66, 1.89, N.positionView.negate().z).mul(
        N.max(N.smoothstep(0.55, 1.38, gap), N.smoothstep(3.6, 5, N.positionView.negate().z)),
      ),
    ).toVar()

    N.If(
      fade
        .lessThan(1)
        .and(
          N.fract(
            N.mul(52.982, N.fract(N.dot(N.screenCoordinate.xy, N.vec2(0.06711, 0.00584)))),
          ).greaterThanEqual(fade),
        ),
      () => {
        N.Discard()
      },
    )

    N.If(petal.lessThan(0), () => {
      const ridge = N.float(
        N.dot(woodPos.xz, N.vec2(37, 51)).add(N.sin(N.mul(13, woodPos.y).add(woodPos.z.mul(17)))),
      ).toVar()
      const knot = N.float(
        N.sin(N.mul(94, woodPos.y).add(N.mul(2, N.sin(ridge.mul(0.35))))),
      ).toVar()
      diffuseColor.rgb.mulAssign(
        N.add(0.83, N.mul(0.12, N.sin(ridge)))
          .add(N.mul(0.12, N.cos(N.mul(3.4, ridge))))
          .add(N.mul(0.19, N.smoothstep(0.68, 0.88, knot))),
      )
    })

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const rim = N.float(
      N.sub(1, N.abs(N.dot(N.normalize(N.positionView.negate()), N.normalView))),
    ).toVar()
    const flower = N.float(N.step(0.8, petal)).toVar()
    const heart = N.float(flower.mul(N.sub(1, N.smoothstep(0.83, 0.841, petal)))).toVar()
    const sheen = N.vec3(N.mix(N.vec3(1), N.vec3(1, 0.71, 0.64), flower)).toVar()
    const crown = N.float(
      N.smoothstep(
        0.23,
        0.89,
        N.dot(N.normalView, N.mat3(N.cameraViewMatrix).mul(N.normalize(N.vec3(-0.69, 0.78, 0.49)))),
      ),
    ).toVar()
    const tips = N.float(N.smoothstep(0.852, 0.86, petal)).toVar()
    outgoingLight.addAssign(
      diffuseColor.rgb
        .mul(tips)
        .mul(N.add(0.14, N.mul(0.21, crown)))
        .mul(N.vec3(1, 0.74, 0.62)),
    )
    outgoingLight.addAssign(
      diffuseColor.rgb.mul(N.max(0, petal)).mul(N.add(0.08, N.mul(0.24, rim).mul(rim).mul(sheen))),
    )
    outgoingLight.assign(
      N.mix(
        outgoingLight,
        N.vec3(1, 0.52, 0.13).mul(N.add(0.2, N.dot(outgoingLight, N.vec3(0.33)))),
        heart.mul(0.68),
      ),
    )
    const detail = N.float(
      N.sub(1, N.smoothstep(0.035, 0.14, N.fwidth(blossom.x).add(N.fwidth(blossom.y)))),
    ).toVar()

    N.If(flower.mul(detail).greaterThan(0.01), () => {
      const radius = N.float(N.length(blossom)).toVar()
      const angle = N.float(N.atan(blossom.y, blossom.x.add(0.00001))).toVar()
      const vein = N.float(
        N.cos(N.mul(15, angle).add(N.mul(0.7, N.sin(N.mul(5, angle).add(radius))))),
      ).toVar()
      const dust = N.float(
        N.length(
          N.vec2(
            radius
              .sub(0.25)
              .sub(N.mul(0.043, N.cos(N.mul(5, angle))))
              .mul(8),
            N.sin(N.mul(5, angle)),
          ),
        ),
      ).toVar()
      outgoingLight.mulAssign(
        N.add(
          1,
          N.mul(0.084, detail)
            .mul(vein)
            .mul(N.sub(1, N.smoothstep(0.33, 0.88, radius))),
        ),
      )
      outgoingLight.addAssign(
        N.vec3(0.98, 0.61, 0.14)
          .mul(detail)
          .mul(N.sub(1, N.smoothstep(0.21, 0.51, dust))),
      )
    })

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  m.outputNode = reflectLight()
  return m
}

// shrine.js
export function stoneGrain(m) {
  const localMatrix = matrixOf()
  const localStone = N.varyingProperty('vec3')
  const placeVertex = N.Fn(() => {
    localStone.assign(localMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const seam = N.float(
      N.sin(N.dot(localStone, N.vec3(17, 99, 7)).add(N.mul(2, N.sin(N.mul(21, localStone.z))))),
    ).toVar()
    const grit = N.float(
      N.fract(N.sin(N.dot(N.floor(localStone.mul(93)), N.vec3(33, 11, 67))).mul(587.21)),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.add(0.95, N.mul(0.056, seam)).add(N.mul(0.154, grit.sub(0.5))))

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function shrineGlow(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const localMatrix = matrixOf()
  const xy = N.varyingProperty('vec2')
  const brightness = N.reference('value', 'float', u.brightness)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    xy.assign(N.uv().sub(0.5))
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
    const a = N.float(N.max(0, N.sub(1, N.mul(2, N.length(xy))))).toVar()
    gl_FragColor.assign(N.vec4(1, 0.41, 0.095, a.mul(a).mul(brightness)))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// stairs.js
export function cedar(m) {
  const localMatrix = matrixOf()
  const cedarPos = N.varyingProperty('vec3')
  const placeVertex = N.Fn(() => {
    cedarPos.assign(localMatrix.mul(N.vec4(N.positionGeometry, 1)).xyz)

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const band = N.float(
      cedarPos.x
        .add(cedarPos.y)
        .add(N.mul(0.01, N.sin(N.mul(5, cedarPos.z).add(N.mul(3, cedarPos.y))))),
    ).toVar()
    const lines = N.float(
      N.sin(N.mul(113, band).add(N.mul(3, N.sin(N.mul(14, band))))).add(
        N.mul(0.43, N.sin(N.mul(181, band))),
      ),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(1, N.mul(0.078, lines).mul(N.sub(1, N.smoothstep(0.003, 0.024, N.fwidth(band))))),
    )

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// threshold.js
export function doorView(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const viewMap = N.texture(u.viewMap.value)

  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(N.positionGeometry, 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    gl_FragColor.assign(viewMap.sample(N.screenUV))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// training.js
export function trainingArc(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const p = N.varyingProperty('vec2')
  const clock = N.reference('value', 'float', u.clock)
  const dusk = N.reference('value', 'float', u.dusk)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    p.assign(N.uv())
    const v = N.vec3(N.positionGeometry).toVar()
    v.z.addAssign(
      N.mul(0.29, N.sin(N.mul(12, N.uv().x)))
        .add(N.mul(0.12, N.sin(N.mul(47, N.uv().x).add(clock))))
        .add(N.mul(1.2, N.sub(1, N.uv().y.mul(N.uv().y)))),
    )
    v.x.mulAssign(N.add(1, N.mul(0.26, N.sub(1, N.uv().y))))
    gl_Position.assign(N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(v, 1)))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const t = N.float(N.sqrt(N.max(0.01, N.sub(1.1, p.y))).sub(clock.mul(0.48))).toVar()
    const u = N.float(
      p.x
        .add(N.mul(0.021, N.sin(N.mul(10, p.y))))
        .add(N.mul(0.009, N.sin(N.mul(19, t).add(N.mul(11, p.x))))),
    ).toVar()
    const folds = N.float(
      N.sin(N.mul(35, u).add(N.mul(2, N.sin(N.mul(8, t)))))
        .add(N.sin(N.mul(112, u).add(t.mul(5))))
        .add(N.mul(0.49, N.sin(N.mul(229, u).sub(N.mul(11, t))))),
    ).toVar()
    const glints = N.float(
      N.sin(N.mul(191, u).sub(N.mul(27, t))).mul(N.sin(N.mul(128, u).add(N.mul(33, t)))),
    ).toVar()
    const white = N.float(N.smoothstep(0.34, 1, folds.add(N.mul(0.62, glints)))).toVar()
    const mist = N.float(N.sub(1, N.smoothstep(0.01, 0.25, p.y))).toVar()
    const edge = N.float(
      N.smoothstep(0.0, 0.19, N.min(p.x, N.sub(1, p.x)).add(N.mul(0.036, folds))),
    ).toVar()
    const c = N.vec3(
      N.mix(
        N.vec3(0.053, 0.31, 0.42),
        N.vec3(0.72, 0.96, 1),
        N.add(0.17, N.mul(0.64, white)).add(N.mul(0.19, mist)),
      ),
    ).toVar()
    c.addAssign(N.vec3(0.08, 0.16, 0.18).mul(N.smoothstep(0.73, 0.95, glints)))
    gl_FragColor.assign(
      N.vec4(
        c.mul(N.mix(N.vec3(1), N.vec3(0.18, 0.29, 0.58), dusk)),
        edge.mul(N.add(0.68, N.mul(0.17, white)).add(N.mul(0.12, mist))),
      ),
    )

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function trainingImpact(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const p = N.varyingProperty('vec2')
  const clock = N.reference('value', 'float', u.clock)
  const dusk = N.reference('value', 'float', u.dusk)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    p.assign(N.uv())
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(N.vec4(N.positionGeometry, 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const r = N.float(N.length(p.sub(0.5))).toVar()
    const waves = N.float(
      N.sin(
        N.mul(89, r)
          .sub(clock.mul(4))
          .add(N.mul(2, N.sin(N.mul(26, p.x).add(clock))))
          .add(N.sin(p.y.mul(58))),
      ),
    ).toVar()
    const froth = N.float(
      N.smoothstep(0.71, 1, waves)
        .mul(N.add(0.6, N.mul(0.4, N.sin(p.y.mul(83).add(clock)))))
        .add(N.mul(0.32, N.smoothstep(0.36, 0.49, r))),
    ).toVar()
    gl_FragColor.assign(
      N.vec4(
        N.mix(N.vec3(0.045, 0.34, 0.36), N.vec3(0.75, 0.98, 1), froth).mul(
          N.sub(1, N.mul(0.73, dusk)),
        ),
        0.89,
      ),
    )

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// verge.js
export function grassWind(m, u) {
  const bend = N.attribute('bend', 'float')
  const wind = N.reference('value', 'vec2', u.wind)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const gust = N.float(
      N.sin(wind.x.mul(2.3).add(N.positionGeometry.z.mul(1.8)).add(N.positionGeometry.x.mul(0.6))),
    ).toVar()
    transformed.x.addAssign(bend.mul(N.add(0.08, N.mul(0.18, wind.y))).mul(gust))
    transformed.z.addAssign(bend.mul(0.053).mul(N.cos(N.mul(3, wind.x).sub(N.positionGeometry.x))))

    return N.positionLocal.add(transformed).sub(N.positionGeometry)
  })
  m.positionNode = placeVertex()
  return m
}

// weather.js
export function precipitationRain(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const drop = N.attribute('drop', 'vec4')
  const opacity = N.varyingProperty('float')
  const night = N.reference('value', 'float', u.night)
  const storm = N.reference('value', 'float', u.storm)
  const winter = N.reference('value', 'float', u.winter)
  const time = N.reference('value', 'float', u.time)
  const roof = N.texture(u.roof.value)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const size = N.vec3(34, 21, 34).toVar()
    const t = N.float(time).toVar()
    const depth = N.float(N.add(0.64, N.mul(0.7, drop.w))).toVar()
    const p = N.vec3(drop.xyz.mul(size)).toVar()
    const piece = N.vec3(N.positionGeometry).toVar()
    p.addAssign(N.vec3(2.71, -17, 0.71).mul(t).mul(depth))
    piece.mulAssign(N.vec3(0.011, 0.157, 0.011).mul(depth))
    piece.xz.subAssign(piece.y.mul(N.vec2(0.159, 0.042)))
    opacity.assign(N.sub(1, winter).mul(storm).mul(0.51))
    const local = N.vec3(
      N.mod(p.sub(N.cameraPosition).add(size.mul(0.5)), size).sub(size.mul(0.5)),
    ).toVar()
    const world = N.vec3(local.add(N.cameraPosition)).toVar()
    const uv = N.vec2(world.xz.add(N.vec2(128, 256)).div(N.vec2(256, 512))).toVar()

    N.If(N.all(N.greaterThanEqual(uv, N.vec2(0))).and(N.all(N.lessThan(uv, N.vec2(1)))), () => {
      const top = N.float(roof.sample(uv).r.mul(255)).toVar()

      N.If(top.greaterThan(0.5).and(world.y.lessThan(top)), () => {
        opacity.assign(0)
      })
    })

    opacity.mulAssign(N.sub(1, N.smoothstep(11, 17, N.length(local.xz))))
    opacity.mulAssign(N.sub(1, N.smoothstep(8, 10.5, N.abs(local.y))))
    opacity.mulAssign(N.smoothstep(0.82, 2.1, N.length(local)))
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.cameraViewMatrix).mul(N.vec4(world.add(piece), 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    gl_FragColor.assign(
      N.vec4(N.mix(N.vec3(0.9, 0.95, 1), N.vec3(0.42, 0.516, 0.78), night), opacity),
    )

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function precipitationSnow(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const drop = N.attribute('drop', 'vec4')
  const opacity = N.varyingProperty('float')
  const night = N.reference('value', 'float', u.night)
  const storm = N.reference('value', 'float', u.storm)
  const winter = N.reference('value', 'float', u.winter)
  const time = N.reference('value', 'float', u.time)
  const roof = N.texture(u.roof.value)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const size = N.vec3(34, 21, 34).toVar()
    const t = N.float(time).toVar()
    const depth = N.float(N.add(0.64, N.mul(0.7, drop.w))).toVar()
    const p = N.vec3(drop.xyz.mul(size)).toVar()
    const piece = N.vec3(N.positionGeometry).toVar()
    p.addAssign(
      N.vec3(
        N.add(0.38, storm.mul(0.91))
          .mul(t)
          .add(N.sin(t.mul(1.23).add(drop.x.mul(91))).mul(0.61)),
        t.negate().mul(N.add(0.87, drop.w.mul(0.92))),
        N.mul(0.37, t).add(N.cos(t.mul(0.89).add(drop.y.mul(71))).mul(0.73)),
      ),
    )
    piece.mulAssign(N.mul(0.019, depth))
    opacity.assign(winter.mul(N.add(0.56, N.mul(0.36, storm))))
    const local = N.vec3(
      N.mod(p.sub(N.cameraPosition).add(size.mul(0.5)), size).sub(size.mul(0.5)),
    ).toVar()
    const world = N.vec3(local.add(N.cameraPosition)).toVar()
    const uv = N.vec2(world.xz.add(N.vec2(128, 256)).div(N.vec2(256, 512))).toVar()

    N.If(N.all(N.greaterThanEqual(uv, N.vec2(0))).and(N.all(N.lessThan(uv, N.vec2(1)))), () => {
      const top = N.float(roof.sample(uv).r.mul(255)).toVar()

      N.If(top.greaterThan(0.5).and(world.y.lessThan(top)), () => {
        opacity.assign(0)
      })
    })

    opacity.mulAssign(N.sub(1, N.smoothstep(11, 17, N.length(local.xz))))
    opacity.mulAssign(N.sub(1, N.smoothstep(8, 10.5, N.abs(local.y))))
    opacity.mulAssign(N.smoothstep(0.82, 2.1, N.length(local)))
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.cameraViewMatrix).mul(N.vec4(world.add(piece), 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    gl_FragColor.assign(
      N.vec4(N.mix(N.vec3(0.9, 0.95, 1), N.vec3(0.42, 0.516, 0.78), night), opacity),
    )

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function mountainSky(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const ray = N.varyingProperty('vec3')
  const night = N.reference('value', 'float', u.night)
  const time = N.reference('value', 'float', u.time)
  const storm = N.reference('value', 'float', u.storm)
  const winter = N.reference('value', 'float', u.winter)
  const lattice = N.texture(u.lattice.value)
  const haze = N.reference('value', u.haze.value?.isColor ? 'color' : 'vec3', u.haze)
  const solar = N.reference('value', u.solar.value?.isColor ? 'color' : 'vec3', u.solar)
  const lunar = N.reference('value', u.lunar.value?.isColor ? 'color' : 'vec3', u.lunar)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    ray.assign(N.positionGeometry)
    const clip = N.vec4(
      N.cameraProjectionMatrix.mul(N.vec4(N.mat3(N.cameraViewMatrix).mul(N.positionGeometry), 1)),
    ).toVar()
    gl_Position.assign(clip.xyww)

    return gl_Position
  })

  const noise = N.Fn(([p]) => {
    const f = N.vec2(N.fract(p)).toVar()

    return lattice.sample(
      N.floor(p)
        .add(f.mul(f).mul(N.sub(3, N.mul(2, f))))
        .add(0.5)
        .div(256),
    ).r
  })

  const bank = N.Fn(([p_immutable]) => {
    const p = N.vec2(p_immutable).toVar()
    const m = N.mat2(N.mat2(1.61, -1.29, 1.29, 1.61)).toVar()
    const a = N.float(N.mul(0.48, noise(p))).toVar()
    p.assign(m.mul(p))
    a.addAssign(N.mul(0.264, noise(p)))
    p.assign(m.mul(p))
    a.addAssign(N.mul(0.149, noise(p)))
    p.assign(m.mul(p))
    a.addAssign(N.mul(0.072, noise(p)))
    p.assign(m.mul(p))

    return a.add(N.mul(0.035, noise(p)))
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const r = N.vec3(N.normalize(ray)).toVar()
    const h = N.float(N.max(0.001, r.y)).toVar()
    const sunset = N.float(N.sin(night.mul(3.14159))).toVar()
    const sun = N.float(N.max(0, N.dot(r, solar))).toVar(),
      moon = N.float(N.max(0, N.dot(r, lunar))).toVar()
    const horizon = N.vec3(N.mix(haze, N.vec3(1, 0.4, 0.16), sunset.mul(0.74))).toVar()
    const zenith = N.vec3(
      N.mix(N.vec3(0.009, 0.207, 0.642), N.vec3(0.005, 0.008, 0.046), night),
    ).toVar()
    const c = N.vec3(N.mix(horizon, zenith, N.sub(1, N.exp(N.float(-4.8).mul(h))))).toVar()
    const high = N.vec2(r.xz.div(h.add(0.16))).toVar()
    const silk = N.float(
      bank(
        high
          .mul(N.vec2(0.84, 5.7))
          .add(N.vec2(time.mul(0.008), 0))
          .add(N.sin(high.x.mul(2)).mul(0.19)),
      ),
    ).toVar()
    c.assign(
      N.mix(
        c,
        N.mix(N.vec3(0.97, 0.81, 0.68), N.vec3(0.34, 0.41, 0.64), night),
        N.smoothstep(0.52, 0.83, silk)
          .mul(N.smoothstep(0.06, 0.4, h))
          .mul(0.38)
          .mul(N.sub(1, storm)),
      ),
    )
    c.addAssign(
      N.pow(sun, 16)
        .mul(N.vec3(0.93, 0.57, 0.27))
        .mul(N.sub(1, night)),
    )
    c.addAssign(
      N.vec3(0.39, 0.6, 1)
        .mul(night)
        .mul(N.mul(0.093, N.pow(moon, 28)).add(N.mul(0.22, N.pow(moon, 300)))),
    )
    const st = N.vec2(r.xz.div(h.add(0.33)).mul(176)).toVar()
    const pixel = N.vec2(N.fract(st).sub(0.5)).toVar()
    const stars = N.float(
      N.smoothstep(0.991, 1, noise(N.floor(st))).mul(
        N.sub(1, N.smoothstep(0.02, 0.19, N.length(pixel))),
      ),
    ).toVar()
    c.addAssign(
      stars
        .mul(night)
        .mul(N.smoothstep(0.14, 0.56, h))
        .mul(N.add(0.63, N.mul(0.29, N.cos(time.mul(1.9).add(st.x))))),
    )
    c.addAssign(
      N.vec3(1, 0.83, 0.58)
        .mul(N.sub(1, night))
        .mul(
          N.smoothstep(0.99946, 0.99959, sun)
            .mul(1.63)
            .add(N.mul(0.78, N.pow(sun, 460))),
        ),
    )
    const maria = N.float(
      noise(r.xy.mul(99))
        .mul(0.21)
        .add(noise(r.xy.mul(241)).mul(0.12)),
    ).toVar()
    c.assign(
      N.mix(c, N.vec3(0.96, 1, 1.12).sub(maria), N.smoothstep(0.99902, 0.99916, moon).mul(night)),
    )
    const overcast = N.float(N.max(storm, winter.mul(0.51))).toVar()
    const advect = N.vec2(N.vec2(0.024, 0.005).mul(time)).toVar()
    const p = N.vec2(
      r.xz.div(h.add(0.102)).mul(3.12).add(N.cameraPosition.xz.mul(0.004)).sub(advect),
    ).toVar()
    const volume = N.float(bank(p).add(overcast.mul(0.225))).toVar()
    const towardLight = N.float(bank(p.add(N.mix(solar.xz, lunar.xz, night).mul(0.143)))).toVar()
    const edge = N.float(
      N.clamp(volume.sub(overcast.mul(0.225)).sub(towardLight).mul(4), -0.32, 0.43),
    ).toVar()
    const wisps = N.float(
      noise(p.mul(N.vec2(1, 5)).sub(advect)).mul(noise(p.mul(0.61).sub(advect))),
    ).toVar()
    c.assign(
      N.mix(
        c,
        N.mix(N.vec3(1), N.vec3(0.22, 0.205, 0.33), night),
        N.mul(0.26, N.smoothstep(0.36, 0.77, wisps)),
      ),
    )
    const shadow = N.vec3(
      N.mix(N.vec3(0.31, 0.418, 0.569), N.vec3(0.026, 0.029, 0.091), night),
    ).toVar()
    const bright = N.vec3(
      N.mix(N.vec3(1.03, 0.998, 0.953), N.vec3(0.156, 0.167, 0.259), night),
    ).toVar()
    bright.addAssign(N.vec3(0.3, -0.18, -0.3).mul(sunset))
    const light = N.float(
      N.clamp(volume.sub(0.37).mul(1.67).add(edge).add(N.mul(0.12, r.y)), 0, 1),
    ).toVar()
    const paint = N.float(
      N.mul(0.65, light)
        .add(N.mul(0.22, N.smoothstep(0.44, 0.51, light)))
        .add(N.mul(0.13, N.smoothstep(0.7, 0.74, light))),
    ).toVar()
    const clouds = N.vec3(N.mix(shadow, bright, paint)).toVar()
    clouds.addAssign(
      N.vec3(0.26, 0.21, 0.14)
        .mul(N.smoothstep(0.21, 0.36, edge))
        .mul(N.sub(1, night)),
    )
    const rim = N.float(N.sub(1, N.smoothstep(0.54, 0.632, volume))).toVar()
    clouds.addAssign(
      rim
        .mul(N.pow(N.max(sun.mul(N.sub(1, night)), moon.mul(night)), 7))
        .mul(bright)
        .mul(0.48),
    )
    const alpha = N.float(N.smoothstep(0.492, 0.57, volume)).toVar()
    c.assign(
      N.mix(
        c,
        clouds,
        alpha
          .mul(N.smoothstep(0.015, 0.18, h))
          .mul(N.sub(1, N.mul(0.82, N.smoothstep(0.9972, 0.9995, sun)).mul(N.sub(1, night)))),
      ),
    )
    const front = N.vec3(
      N.mix(N.vec3(0.158, 0.209, 0.277), N.vec3(0.022, 0.029, 0.067), night),
    ).toVar()
    c.assign(N.mix(c, front.mul(N.add(0.6, volume)), overcast.mul(0.85)))
    c.assign(N.mix(haze, c, N.smoothstep(-0.02, 0.21, r.y)))
    gl_FragColor.assign(N.vec4(c, 1))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function wetGlints(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const localMatrix = matrixOf()
  const facing = N.varyingProperty('float')
  const night = N.reference('value', 'float', u.night)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const center = N.vec4(
      N.modelViewMatrix.mul(localMatrix).mul(N.vec4(N.positionGeometry, 1)),
    ).toVar()
    facing.assign(
      N.max(
        0,
        N.dot(
          N.normalize(N.modelNormalMatrix.mul(N.normalGeometry)),
          N.normalize(center.xyz.negate()),
        ),
      ),
    )
    gl_Position.assign(N.cameraProjectionMatrix.mul(center))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    gl_FragColor.assign(
      N.vec4(
        N.mix(N.vec3(0.68, 0.889, 0.938), N.vec3(0.252, 0.32, 0.47), night),
        N.mul(0.11, facing).mul(facing),
      ),
    )

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function mist(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const localMatrix = matrixOf()
  const p = N.varyingProperty('vec2')
  const phase = N.varyingProperty('float')
  const distanceFade = N.varyingProperty('float')
  const time = N.reference('value', 'float', u.time)
  const night = N.reference('value', 'float', u.night)
  const storm = N.reference('value', 'float', u.storm)
  const lattice = N.texture(u.lattice.value)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    p.assign(N.uv())
    phase.assign(localMatrix[3].x)
    const eye = N.vec4(N.cameraViewMatrix.mul(localMatrix[3])).toVar()
    distanceFade.assign(
      N.smoothstep(22, 54, eye.z.negate()).mul(N.sub(1, N.smoothstep(135, 248, eye.z.negate()))),
    )
    eye.xy.addAssign(N.positionGeometry.xy.mul(N.vec2(localMatrix[0].x, localMatrix[1].y)))
    eye.x.addAssign(N.sin(time.mul(0.047).add(phase)).mul(5))
    gl_Position.assign(N.cameraProjectionMatrix.mul(eye))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const uv = N.vec2(p.mul(N.vec2(0.26, 0.042)).add(N.vec2(phase, time.mul(0.002)))).toVar()
    const d = N.float(
      lattice.sample(uv.mul(0.19)).r.mul(0.65).add(lattice.sample(uv).r.mul(0.35)),
    ).toVar()
    const feather = N.float(N.sub(1, N.smoothstep(0.0, 0.51, N.length(p.sub(0.5))))).toVar()
    const a = N.float(
      feather
        .mul(distanceFade)
        .mul(N.smoothstep(0.22, 0.76, d))
        .mul(N.add(0.33, N.mul(0.19, storm))),
    ).toVar()
    gl_FragColor.assign(N.vec4(N.mix(N.vec3(0.69, 0.88, 1), N.vec3(0.18, 0.21, 0.45), night), a))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}
