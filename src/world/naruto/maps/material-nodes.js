import * as N from 'three/tsl'
import { matrixOf, unlitSurface } from '../../../render/materials.js'

// architecture.js
export function awningWind(m, u) {
  const clock = N.reference('value', 'float', u.clock)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    transformed.z.addAssign(
      N.pow(N.sub(1, N.uv().y), 2)
        .mul(0.056)
        .mul(N.sin(clock.mul(2.3).add(N.modelWorldMatrix[3].z).add(N.uv().x.mul(0.8)))),
    )

    return N.positionLocal.add(transformed).sub(N.positionGeometry)
  })
  m.positionNode = placeVertex()
  return m
}

// ash.js
export function flame(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const localMatrix = matrixOf()
  const height = N.varyingProperty('float')
  const phase = N.varyingProperty('float')
  const clock = N.reference('value', 'float', u.clock)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const h = N.float(N.positionGeometry.y.add(0.5)).toVar()
    height.assign(h)
    phase.assign(localMatrix[3].x.mul(37).add(localMatrix[3].z))
    const t = N.float(clock.mul(6.2).add(phase)).toVar()
    const p = N.vec3(N.positionGeometry).toVar()
    p.y.assign(h.mul(N.add(0.87, N.mul(0.16, N.sin(t))).add(N.mul(0.17, N.sin(t.mul(1.92))))))
    p.x.addAssign(
      h.mul(
        N.mul(0.43, N.sin(t.sub(N.mul(5, h))))
          .add(N.mul(0.44, N.sin(t.mul(0.83).sub(h.mul(10)))))
          .add(0.34),
      ),
    )
    p.z.addAssign(h.mul(0.46).mul(N.cos(t.mul(0.63).sub(N.mul(6, h)))))
    gl_Position.assign(
      N.cameraProjectionMatrix.mul(N.modelViewMatrix).mul(localMatrix).mul(N.vec4(p, 1)),
    )

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const heat = N.float(
      N.sub(
        1,
        N.smoothstep(
          0.08,
          0.94,
          height.add(N.mul(0.071, N.sin(phase.add(height.mul(20)).sub(clock.mul(9))))),
        ),
      ),
    ).toVar()
    const c = N.vec3(
      N.mix(N.vec3(1, 0.039, 0.004), N.vec3(1.35, 0.39, 0.021), heat.mul(heat)),
    ).toVar()
    c.addAssign(N.vec3(0.07, 0.4, 0.18).mul(N.smoothstep(0.72, 1, heat)))
    gl_FragColor.assign(N.vec4(c, heat.mul(0.54)))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

export function smoke(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const localMatrix = matrixOf()
  const tint = N.attribute('tint', 'vec4')
  const ink = N.varyingProperty('vec4')
  const surface = N.varyingProperty('vec3')
  const clock = N.reference('value', 'float', u.clock)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    surface.assign(N.positionGeometry)
    const t = N.float(clock.add(N.float(N.instanceIndex))).toVar()
    const p = N.vec3(
      N.positionGeometry.mul(
        N.add(
          1,
          N.mul(0.122, N.sin(N.positionGeometry.y.mul(7).add(t))).mul(
            N.cos(N.positionGeometry.z.mul(4).add(t)),
          ),
        ),
      ),
    ).toVar()
    const eye = N.vec4(N.modelViewMatrix.mul(localMatrix).mul(N.vec4(p, 1))).toVar()
    const n = N.vec3(
      N.normalize(N.mat3(N.modelViewMatrix.mul(localMatrix)).mul(N.positionGeometry)),
    ).toVar()
    const facing = N.float(N.clamp(N.dot(N.normalize(eye.xyz.negate()), n), 0, 1)).toVar()
    ink.assign(N.vec4(tint.rgb.mul(N.add(0.81, N.mul(0.24, n.y))), tint.a.mul(facing).mul(facing)))
    gl_Position.assign(N.cameraProjectionMatrix.mul(eye))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const n = N.float(
      N.sin(surface.x.mul(8).add(clock))
        .mul(N.cos(surface.y.mul(9).sub(clock)))
        .mul(N.sin(surface.z.mul(5.4))),
    ).toVar()
    gl_FragColor.assign(N.vec4(ink.rgb, ink.a.mul(N.add(0.79, N.mul(0.42, n)))))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// fracture.js
export function shards(m, u) {
  const origin = N.attribute('origin', 'vec3')
  const velocity = N.attribute('velocity', 'vec3')
  const spin = N.attribute('spin', 'vec2')
  const stoneUV = N.varyingProperty('vec2')
  const elapsed = N.reference('value', 'float', u.elapsed)
  const placeVertex = N.Fn(() => {
    const age = N.float(N.max(0, elapsed.sub(spin.y))).toVar()
    const speed = N.float(
      N.sqrt(velocity.y.mul(velocity.y).add(N.mul(19.62, N.max(0.0, origin.y.sub(0.115))))),
    ).toVar()
    const land = N.float(velocity.y.add(speed).div(9.81)).toVar()
    const fall = N.float(N.min(land, age)).toVar()
    const bounce = N.float(N.clamp(age.sub(land), 0, speed.mul(0.043))).toVar()
    const life = N.float(fall.add(bounce.mul(0.48))).toVar()
    const angle = N.float(spin.x.mul(life)).toVar()
    const axis = N.vec3(N.normalize(N.vec3(0.7, spin.x.mul(0.24), 0.64))).toVar()
    const cs = N.float(N.cos(angle)).toVar(),
      sn = N.float(N.sin(angle)).toVar()
    const skew = N.mat3(
      N.mat3(0, axis.z, axis.y.negate(), axis.z.negate(), 0, axis.x, axis.y, axis.x.negate(), 0),
    ).toVar()
    const rot = N.mat3(N.mat3(1).add(sn.mul(skew)).add(N.sub(1, cs).mul(skew).mul(skew))).toVar()
    N.normalLocal.assign(rot.mul(N.normalGeometry))
    stoneUV.assign(N.positionGeometry.yz)
    const transformed = N.vec3(origin.add(rot.mul(N.positionGeometry.sub(origin)))).toVar()
    transformed.xz.addAssign(velocity.xz.mul(life))
    transformed.y.addAssign(
      velocity.y
        .sub(N.mul(4.905, fall))
        .mul(fall)
        .add(N.mul(0.211, speed).sub(N.mul(4.905, bounce)).mul(bounce)),
    )

    return N.positionLocal.add(transformed).sub(N.positionGeometry)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    const fleck = N.float(
      N.fract(N.sin(N.dot(N.floor(stoneUV.mul(184)), N.vec2(13.21, 43.81))).mul(3549)),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.add(0.88, N.mul(0.18, fleck)))

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// frontages.js
export function linen(m, u) {
  const localMatrix = matrixOf()
  const breeze = N.reference('value', 'float', u.breeze)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    transformed.z.addAssign(
      N.uv()
        .y.mul(N.uv().y)
        .mul(0.17)
        .mul(N.sin(N.uv().x.mul(3).add(localMatrix[3].x.mul(2)).add(breeze.mul(2)).sub(N.uv().y))),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    diffuseColor.rgb.mulAssign(
      N.sub(1, N.mul(0.29, N.step(0.92, N.uv().y))).sub(N.mul(0.19, N.step(0.965, N.uv().y))),
    )

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

// landscape.js
export function rockGrain(m) {
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)
  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const mineral = N.vec3(map.sample(N.uv()).rgb).toVar()
    const seam = N.float(
      N.abs(
        N.sin(
          N.mul(6.9, N.uv().x)
            .add(N.sin(N.uv().y.mul(3.2)))
            .add(N.mul(0.27, mineral.r)),
        ),
      ),
    ).toVar()
    const shadow = N.float(
      N.sub(1, N.smoothstep(0.023, 0.095, seam)).mul(N.smoothstep(0.34, 0.61, mineral.r)),
    ).toVar()
    diffuseColor.rgb.mulAssign(N.add(0.71, N.mul(0.41, mineral)).mul(N.sub(1, N.mul(0.41, shadow))))

    return diffuseColor
  })
  m.colorNode = paintSurface()
  return m
}

// monument.js
export function faceGrain(m) {
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)
  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    diffuseColor.rgb.mulAssign(N.add(0.76, N.mul(0.235, map.sample(N.uv()).rgb)))

    return diffuseColor
  })
  m.colorNode = paintSurface()
  return m
}

// outskirts.js
export function roadsideBark(m) {
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)
  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const bUv = N.vec2(N.uv()).toVar()
    const grain = N.float(map.sample(bUv.mul(N.vec2(1.7, 0.86))).g).toVar()
    const scale = N.float(map.sample(bUv.mul(N.vec2(4.6, 2.1))).r).toVar()
    const crease = N.float(
      N.abs(
        N.sin(
          N.mul(63, bUv.x)
            .add(N.mul(3, N.sin(N.mul(2.3, bUv.y).add(N.mul(17, bUv.x)))))
            .add(N.mul(3, scale)),
        ),
      ),
    ).toVar()
    const stripe = N.float(
      N.sin(
        N.mul(41, bUv.x)
          .add(N.mul(4, N.sin(bUv.y.mul(3.4).add(N.mul(2, bUv.x)))))
          .add(N.mul(3, grain)),
      ),
    ).toVar()
    const groove = N.float(
      N.smoothstep(0.61, 0.94, stripe).mul(N.smoothstep(0.07, 0.61, grain)),
    ).toVar()
    diffuseColor.rgb.mulAssign(
      N.vec3(
        N.add(0.5, N.mul(0.65, grain))
          .add(N.mul(0.42, scale))
          .sub(N.mul(0.29, groove))
          .sub(N.mul(0.33, N.sub(1, N.smoothstep(0.021, 0.16, crease)))),
      ),
    )
    diffuseColor.rgb.assign(
      N.mix(
        diffuseColor.rgb,
        diffuseColor.rgb.mul(N.vec3(0.62, 1.13, 0.7)),
        N.sub(1, N.smoothstep(0.11, 0.61, bUv.y.sub(grain.mul(0.32)))),
      ),
    )

    return diffuseColor
  })
  m.colorNode = paintSurface()
  return m
}

// ramen.js
export function steam(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const localMatrix = matrixOf()
  const fog = N.varyingProperty('float')
  const time = N.reference('value', 'float', u.time)
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    const offset = N.float(localMatrix[3].z.mul(43.8)).toVar()
    const p = N.float(N.uv().y).toVar()
    const t = N.float(time.mul(2.27).sub(N.mul(7.4, p)).add(offset)).toVar()
    const v = N.vec3(N.positionGeometry).toVar()
    v.x.addAssign(
      p.mul(
        N.mul(0.082, N.sin(t))
          .add(N.mul(0.044, N.cos(t.mul(1.58))))
          .add(N.mul(0.085, p)),
      ),
    )
    v.z.addAssign(p.mul(0.093).mul(N.sin(t.mul(0.86))))
    const mv = N.vec4(N.modelViewMatrix.mul(localMatrix).mul(N.vec4(v, 1))).toVar()
    const view = N.float(
      N.abs(N.dot(N.modelNormalMatrix.mul(N.normalGeometry), N.normalize(mv.xyz))),
    ).toVar()
    fog.assign(
      N.mul(0.18, N.pow(view, 2))
        .mul(N.smoothstep(0, 0.16, p))
        .mul(N.sub(1, N.smoothstep(0.23, 1, p)))
        .mul(N.add(0.76, N.mul(0.24, N.sin(t)))),
    )
    gl_Position.assign(N.cameraProjectionMatrix.mul(mv))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    gl_FragColor.assign(N.vec4(1, 0.92, 0.83, fog))

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// surfaces.js
export function bark(m) {
  const localMatrix = matrixOf()
  const barkWorld = N.varyingProperty('vec3')
  const barkNormal = N.varyingProperty('vec3')
  const barkLocal = N.varyingProperty('vec2')
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const barkMatrix = N.mat4(N.modelWorldMatrix).toVar()
    barkMatrix.assign(N.modelWorldMatrix.mul(localMatrix))
    barkWorld.assign(barkMatrix.mul(N.vec4(transformed, 1)).xyz)
    barkNormal.assign(N.normalize(N.mat3(barkMatrix).mul(N.normalGeometry)))
    barkLocal.assign(
      N.vec2(N.atan(N.positionGeometry.z, N.positionGeometry.x.add(1e-4)), N.positionGeometry.y),
    )

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const barkUv = N.vec2(N.vec2(barkLocal.x.mul(0.16), barkWorld.y.mul(0.21))).toVar()
    const grain = N.float(map.sample(barkUv).r).toVar()
    const wander = N.float(
      map.sample(N.vec2(barkLocal.x.mul(0.05), barkWorld.y.mul(0.04))).r,
    ).toVar()
    const around = N.float(
      barkLocal.x.mul(1.75).add(wander.mul(2.2)).add(barkWorld.y.mul(0.08)),
    ).toVar()
    const column = N.float(N.floor(around)).toVar()
    const split = N.float(N.abs(N.fract(around).sub(0.5)).mul(2)).toVar()
    const width = N.float(
      N.add(0.12, N.mul(0.18, N.fract(N.sin(column.mul(91.7)).mul(437.5)))),
    ).toVar()
    const furrow = N.float(N.smoothstep(N.sub(1, width), 1, split)).toVar()
    const band = N.float(
      N.fract(
        barkWorld.y
          .mul(N.add(1.1, N.mul(0.5, N.fract(column.mul(0.37)))))
          .add(column.mul(0.61))
          .add(wander),
      ),
    ).toVar()
    const crack = N.float(N.sub(1, N.smoothstep(0.0, 0.06, band)).mul(N.sub(1, furrow))).toVar()
    const plate = N.float(map.sample(barkUv.mul(N.vec2(3, 2)).add(wander)).r).toVar()
    diffuseColor.rgb.mulAssign(
      N.add(0.66, N.mul(0.62, grain))
        .mul(N.sub(1, N.mul(0.68, furrow)))
        .mul(N.sub(1, N.mul(0.45, crack)))
        .mul(N.add(0.86, N.mul(0.3, plate)))
        .mul(N.add(1, N.mul(0.18, N.sub(1, split)))),
    )
    const bn = N.vec3(N.normalize(barkNormal)).toVar()
    const moss = N.float(
      N.smoothstep(
        0.3,
        0.9,
        N.max(bn.z.negate(), 0)
          .mul(0.7)
          .add(N.max(bn.y, 0).mul(0.7))
          .add(N.sub(0.2, barkLocal.y).mul(0.6)),
      ).mul(N.smoothstep(0.3, 0.65, plate.add(furrow.mul(0.3)))),
    ).toVar()
    diffuseColor.rgb.assign(
      N.mix(
        diffuseColor.rgb,
        N.vec3(0.23, 0.31, 0.11).mul(N.add(0.7, N.mul(0.5, grain))),
        moss.mul(0.6),
      ),
    )
    diffuseColor.rgb.mulAssign(N.add(0.78, N.mul(0.22, N.smoothstep(-0.5, -0.25, barkLocal.y))))

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function leafWind(m, u, cut = true, core = true) {
  const localMatrix = matrixOf()
  const blade = N.attribute('blade', 'vec3')
  const vBlade = N.varyingProperty('vec3')
  const leafWorld = N.positionWorld
  const leafTint = N.varyingProperty('vec3')
  const leafDepth = N.varyingProperty('float')
  const breeze = N.reference('value', 'float', u.breeze)
  const cover = N.reference('value', 'float', u.cover)
  const sunDir = N.reference('value', u.sunDir.value?.isColor ? 'color' : 'vec3', u.sunDir)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    if (cut || core) vBlade.assign(blade)
    const root = N.vec3(0).toVar()
    root.assign(localMatrix[3].xyz)
    const phase = N.float(root.x.mul(0.37).add(root.z.mul(0.23))).toVar()
    const gust = N.float(
      N.add(0.65, N.mul(0.35, N.sin(breeze.mul(0.31).add(phase.mul(0.2))))).mul(
        N.add(1, cover.mul(0.8)),
      ),
    ).toVar()
    const tip = N.float(N.max(N.positionGeometry.y, 0)).toVar()
    transformed.x.addAssign(
      N.sin(breeze.mul(1.1).add(phase).add(N.positionGeometry.y.mul(3)))
        .mul(0.014)
        .add(N.sin(breeze.mul(2.7).add(phase.mul(1.7))).mul(0.005))
        .mul(tip)
        .mul(gust),
    )
    transformed.z.addAssign(
      N.cos(breeze.mul(0.83).add(phase.mul(1.3)).add(N.positionGeometry.y.mul(2)))
        .mul(0.009)
        .mul(tip)
        .mul(gust),
    )
    const flutter = N.float(
      N.sin(breeze.mul(7.3).add(N.dot(N.positionGeometry, N.vec3(41, 23, 37)))),
    ).toVar()
    transformed.addAssign(N.normalGeometry.mul(flutter).mul(0.0045).mul(tip))
    const h = N.float(
      N.fract(N.sin(N.dot(root.xz, N.vec2(12.9898, 78.233))).mul(43758.5453)),
    ).toVar()
    leafTint.assign(N.mix(N.vec3(1.07, 1.02, 0.84), N.vec3(0.9, 1.02, 1.07), h))
    const exposure = N.float(
      N.smoothstep(
        -0.57,
        0.81,
        N.positionGeometry.y.add(
          N.mul(0.21, N.sin(N.dot(N.positionGeometry, N.vec3(7, 4, 8)).add(phase))),
        ),
      ),
    ).toVar()
    leafTint.mulAssign(N.mix(N.vec3(0.67, 0.79, 0.97), N.vec3(1.27, 1.12, 0.86), exposure))
    leafDepth.assign(
      N.smoothstep(
        0.05,
        0.62,
        N.length(N.positionGeometry.xz).mul(0.9).add(N.positionGeometry.y.mul(0.38)),
      ),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })

  const bladeOutline = N.Fn(([v_immutable]) => {
    const v = N.float(v_immutable).toVar()
    v.assign(N.clamp(v, 0, 1))
    const w = N.float(
      N.pow(N.max(N.sin(N.mul(3.14159, N.pow(v, 0.82))), 0), 0.7).mul(
        N.sub(1, N.mul(0.2, v).mul(v)),
      ),
    ).toVar()

    return w.mul(
      N.sub(1, N.mul(0.045, N.pow(N.abs(N.sin(v.mul(44))), 2)).mul(N.smoothstep(0.12, 0.3, v))),
    )
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(N.materialColor).toVar()
    diffuseColor.rgb.mulAssign(leafTint.mul(N.add(0.72, N.mul(0.28, leafDepth))))

    // Take the derivative of the signed coordinate before branching. Using
    // abs(x) would fold a quad across the midrib, spuriously reducing the
    // filter width on a subpixel leaf as draw order and helper lanes change.
    const aa = cut ? N.fwidth(vBlade.x).max(0.001).toVar() : null
    if (cut)
      N.If(vBlade.z.greaterThan(0.5), () => {
        const lv = N.float(N.clamp(vBlade.y, 0, 1)).toVar(),
          lu = N.float(N.abs(vBlade.x)).toVar()
        const shape = N.float(bladeOutline(lv)).toVar()
        const coverage = N.float(N.clamp(shape.sub(lu).div(aa).add(0.5), 0, 1)).toVar()

        N.If(coverage.lessThan(0.03), () => {
          N.Discard()
        })

        diffuseColor.a.assign(coverage)
        const mid = N.float(N.sub(1, N.smoothstep(0.0, N.add(0.045, aa), lu))).toVar()
        const rib = N.float(N.abs(N.fract(lv.sub(lu.mul(0.6)).mul(6.5).add(0.25)).sub(0.5))).toVar()
        const vein = N.float(
          N.sub(1, N.smoothstep(0.015, N.add(0.05, aa), rib))
            .mul(N.smoothstep(0.06, 0.16, lu))
            .mul(N.sub(1, N.smoothstep(shape.mul(0.7), shape.mul(0.95).add(1e-5), lu))),
        ).toVar()
        const rim = N.float(N.smoothstep(shape.sub(0.16), shape, lu)).toVar()
        diffuseColor.rgb.mulAssign(N.add(0.84, N.mul(0.24, lv)))
        diffuseColor.rgb.assign(
          N.mix(
            diffuseColor.rgb,
            diffuseColor.rgb.mul(N.vec3(1.3, 1.28, 0.8)).add(0.015),
            mid.mul(0.72).add(vein.mul(0.3)),
          ),
        )
        diffuseColor.rgb.mulAssign(N.sub(1, N.mul(0.18, rim)))
      })
    if (core)
      N.If(vBlade.z.lessThan(-0.5), () => {
        const cellP = N.vec3(leafWorld.mul(7)).toVar()
        const cell = N.vec3(N.floor(cellP)).toVar()
        const pick = N.float(
          N.fract(N.sin(N.dot(cell, N.vec3(12.99, 78.23, 37.72))).mul(43758.55)),
        ).toVar()
        const f = N.vec3(
          N.fract(cellP)
            .sub(0.5)
            .sub(
              N.fract(pick.mul(N.vec3(7.13, 3.71, 5.37)))
                .sub(0.5)
                .mul(0.5),
            ),
        ).toVar()
        const ang = N.float(pick.mul(6.283)).toVar()
        const r = N.vec2(
          N.mat2(N.cos(ang), N.sin(ang).negate(), N.sin(ang), N.cos(ang)).mul(
            f.xz.add(f.y.mul(0.4)),
          ),
        ).toVar()
        const blade = N.float(
          N.sub(1, N.smoothstep(0.12, 0.36, N.length(r.mul(N.vec2(1, 2.1))))),
        ).toVar()
        diffuseColor.rgb.mulAssign(N.add(0.42, N.mul(0.5, blade)).add(N.mul(0.22, pick)))
      })

    return diffuseColor
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const toLeaf = N.vec3(N.normalize(leafWorld.sub(N.cameraPosition))).toVar()
    const through = N.float(N.pow(N.max(N.dot(toLeaf, sunDir), 0), 5)).toVar()
    const rimLight = N.float(
      N.pow(N.sub(1, N.abs(N.dot(N.normalView, N.normalize(N.positionView.negate())))).max(0), 3),
    ).toVar()
    outgoingLight.addAssign(
      diffuseColor.rgb.mul(N.vec3(1, 0.92, 0.62)).mul(
        through
          .mul(0.85)
          .mul(N.add(0.4, N.mul(0.6, leafDepth)))
          .add(rimLight.mul(0.1)),
      ),
    )

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  if (cut)
    m.maskShadowNode = blade.z
      .lessThanEqual(0.5)
      .or(bladeOutline(blade.y).greaterThanEqual(blade.x.abs()))
  m.outputNode = reflectLight()
  return m
}

// water.js
export function river(options) {
  const m = unlitSurface(options)
  const u = m.uniforms
  const world = N.varyingProperty('vec3')
  const channel = N.varyingProperty('vec2')
  const projected = N.varyingProperty('vec4')
  const clock = N.reference('value', 'float', u.clock)
  const toMirror = N.reference('value', 'mat4', u.toMirror)
  const mirroring = N.reference('value', 'float', u.mirroring)
  const grain = N.texture(u.grain.value)
  const mirrorMap = N.texture(u.mirrorMap.value)
  const sunlight = N.reference('value', u.sunlight.value?.isColor ? 'color' : 'vec3', u.sunlight)
  const rings = N.uniformArray(u.rings.value, 'vec4')
  const placeVertex = N.Fn(() => {
    const gl_Position = N.vec4(0).toVar()
    world.assign(N.positionGeometry)
    channel.assign(N.uv())
    projected.assign(toMirror.mul(N.vec4(world, 1)))
    const a = N.float(N.dot(world.xz, N.vec2(1.5, 3.5)).add(clock.mul(2.2))).toVar()
    const b = N.float(N.dot(world.xz, N.vec2(3.8, -0.75)).add(clock.mul(1.5))).toVar()
    world.y.addAssign(
      N.mul(0.027, N.sin(a))
        .add(N.mul(0.018, N.cos(b)))
        .add(N.mul(0.009, N.sin(N.mul(2, a).add(b)))),
    )
    gl_Position.assign(N.cameraProjectionMatrix.mul(N.cameraViewMatrix).mul(N.vec4(world, 1)))

    return gl_Position
  })

  const paintSurface = N.Fn(() => {
    const gl_FragColor = N.vec4(0).toVar()
    const p = N.vec2(world.xz).toVar()
    const flow = N.vec2(N.mix(N.vec2(0.16, 0.91), N.vec2(0.96, 0.12), channel.y).mul(clock)).toVar()
    const n = N.float(grain.sample(p.mul(0.09).add(flow.mul(0.036))).g).toVar()
    const m = N.float(grain.sample(p.mul(0.164).sub(flow.mul(0.021))).r).toVar()
    const h = N.float(channel.x).toVar()
    const V = N.vec3(N.normalize(N.cameraPosition.sub(world))).toVar()
    const a = N.float(N.dot(p, N.vec2(1.5, 3.5)).add(clock.mul(2.2))).toVar()
    const b = N.float(N.dot(p, N.vec2(3.8, -0.75)).add(clock.mul(1.5))).toVar()
    const slopeNormal = N.vec2(
      N.vec2(
        N.mul(0.045, N.cos(a)).sub(N.mul(0.07, N.sin(b))),
        N.mul(0.093, N.cos(a)).add(N.mul(0.018, N.sin(b))),
      ),
    ).toVar()
    slopeNormal.addAssign(
      N.mul(0.068, N.cos(N.mul(2, a).add(b))).add(N.vec2(n.sub(0.46), m.sub(0.48)).mul(0.26)),
    )
    slopeNormal.mulAssign(0.66)
    const crest = N.float(0).toVar()

    N.Loop(8, ({ i }) => {
      const r = N.vec4(rings.element(i)).toVar()
      const age = N.float(clock.sub(r.z)).toVar()

      N.If(age.lessThan(0).or(age.greaterThan(1.88)).or(r.w.lessThanEqual(0)), () => {
        N.Continue()
      })

      const d = N.vec2(p.sub(r.xy)).toVar()
      const dist = N.float(N.length(d)).toVar()
      const delta = N.float(
        dist
          .sub(age.mul(1.52))
          .add(
            N.min(age.mul(2), 1).mul(
              N.mul(0.18, N.sin(a.add(N.mul(2, m)))).add(N.mul(0.12, N.cos(b.add(N.mul(3, n))))),
            ),
          ),
      ).toVar()
      const mask = N.float(
        N.exp(N.float(-13).mul(delta).mul(delta))
          .mul(r.w)
          .mul(N.sub(1, N.smoothstep(0.05, 1.88, age))),
      ).toVar()
      const wave = N.float(N.sin(delta.mul(31).add(N.mul(2, m)))).toVar()
      slopeNormal.addAssign(d.div(N.max(0.01, dist)).mul(wave).mul(mask).mul(0.28))
      crest.addAssign(
        N.smoothstep(0.38, 0.98, wave)
          .mul(mask)
          .mul(N.smoothstep(0.25, 0.88, n.add(N.mul(0.32, N.sin(N.mul(3, a).add(N.mul(5, b))))))),
      )
    })

    const normal = N.vec3(
      N.normalize(N.vec3(slopeNormal.x.negate(), 1, slopeNormal.y.negate())),
    ).toVar()
    const fresnel = N.float(N.pow(N.sub(1, N.clamp(N.dot(V, normal), 0, 1)), 3)).toVar()
    const st = N.vec2(
      N.add(0.5, N.mul(0.5, projected.xy).div(N.max(0.001, projected.w))).add(
        slopeNormal.mul(N.vec2(0.06, 0.107)),
      ),
    ).toVar()
    const valid = N.float(
      N.smoothstep(0.0, 0.04, N.min(N.min(st.x, st.y), N.min(N.sub(1, st.x), N.sub(1, st.y)))),
    ).toVar()
    const reflected = N.vec3(
      N.mix(
        N.vec3(0.34, 0.6, 0.74).mul(sunlight),
        mirrorMap.sample(N.vec2(st.x, N.sub(1, st.y))).rgb,
        valid.mul(mirroring),
      ),
    ).toVar()
    const ripple = N.float(
      N.sin(
        p.x
          .mul(7)
          .add(N.sin(p.y.mul(3.7).add(clock)))
          .add(N.mul(4, n)),
      ).add(
        N.cos(
          p.y
            .mul(6)
            .add(N.sin(p.x.mul(4).sub(clock)))
            .add(N.mul(3, m)),
        ),
      ),
    ).toVar()
    const caustic = N.float(N.smoothstep(0.78, 1, N.sub(1, N.abs(ripple)))).toVar()
    const deep = N.float(N.smoothstep(0.03, 1.32, h)).toVar()
    const water = N.vec3(N.mix(N.vec3(0.08, 0.39, 0.29), N.vec3(0.004, 0.137, 0.174), deep)).toVar()
    water.mulAssign(N.add(0.69, N.mul(0.75, n)).add(N.mul(0.15, m)))
    water.addAssign(N.vec3(0.35, 0.62, 0.48).mul(caustic).mul(0.23).mul(N.sub(1, deep)))
    const glitter = N.float(
      N.pow(
        N.max(0, N.dot(N.reflect(V.negate(), normal), N.normalize(N.vec3(-0.82, 0.37, -0.63)))),
        128,
      ),
    ).toVar()
    const foam = N.float(
      N.sub(
        1,
        N.smoothstep(
          0.0,
          0.105,
          N.abs(
            h
              .sub(0.065)
              .add(n.mul(0.08))
              .sub(N.mul(0.047, N.sin(a))),
          ),
        ),
      ),
    ).toVar()
    const c = N.vec3(
      N.mix(water.mul(sunlight), reflected, N.add(0.23, N.mul(0.74, fresnel))),
    ).toVar()
    c.addAssign(
      N.vec3(0.79, 1, 1).mul(
        N.mul(0.52, crest)
          .add(N.mul(0.13, foam))
          .add(N.mul(0.18, N.smoothstep(1.81, 2, ripple))),
      ),
    )
    c.addAssign(sunlight.mul(glitter).mul(2.5))
    gl_FragColor.assign(
      N.vec4(
        c,
        N.clamp(
          N.add(0.4, N.mul(0.55, deep)).add(fresnel).add(N.mul(0.4, crest)).add(N.mul(0.21, foam)),
          0.4,
          1,
        ),
      ),
    )

    return gl_FragColor
  })
  m.vertexNode = placeVertex()
  m.fragmentNode = paintSurface()
  return m
}

// woodland.js
export function wire(m) {
  const grid = N.varyingProperty('vec2')
  const sector = N.varyingProperty('float')
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const placeVertex = N.Fn(() => {
    sector.assign(N.add(0.053, N.uv().x.mul(6.1771853)).mul(7.0028175))
    grid.assign(N.uv().mul(N.vec2(1960, 19)))

    return N.positionLocal
  })

  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()

    N.If(N.abs(N.fract(sector.add(0.5)).sub(0.5)).lessThan(0.172), () => {
      N.Discard()
    })

    const q = N.vec2(N.vec2(grid.x.add(grid.y), grid.x.sub(grid.y))).toVar()
    const a = N.vec2(N.abs(N.fract(q).sub(0.5)).div(N.max(N.fwidth(q), N.vec2(0.001)))).toVar()
    const thickness = N.float(N.min(a.x, a.y)).toVar()

    N.If(thickness.greaterThan(N.min(1.2, N.div(0.035, N.max(N.fwidth(q.x), 0.002)))), () => {
      N.Discard()
    })

    return diffuseColor
  })
  m.positionNode = placeVertex()
  m.colorNode = paintSurface()
  return m
}

export function forestBark(m) {
  const basePaint = N.vec4(N.materialReference('color', 'color'), 1)
  const map = N.texture(m.map)
  const paintSurface = N.Fn(() => {
    const diffuseColor = N.vec4(basePaint).toVar()
    const grain = N.float(map.sample(N.uv()).r).toVar()
    const plate = N.float(
      map.sample(
        N.uv()
          .mul(N.vec2(3, 2))
          .add(N.vec2(0, grain.mul(0.04))),
      ).r,
    ).toVar()
    const ridge = N.float(N.smoothstep(0.18, 0.66, grain.mul(0.75).add(plate.mul(0.25)))).toVar()
    diffuseColor.rgb.mulAssign(N.mix(0.39, 1.64, ridge).mul(N.add(0.66, N.mul(0.63, plate))))
    const colony = N.float(map.sample(N.uv().yx.mul(N.vec2(2, 5)).add(plate.mul(0.12))).r).toVar()
    const moss = N.float(
      N.smoothstep(0.42, 0.79, colony.add(N.mul(0.21, plate)).sub(N.mul(0.38, N.uv().y))),
    ).toVar()
    diffuseColor.rgb.assign(
      N.mix(diffuseColor.rgb, N.vec3(0.22, 0.31, 0.09).mul(N.add(0.45, plate)), moss.mul(0.73)),
    )

    return diffuseColor
  })
  m.colorNode = paintSurface()
  return m
}
