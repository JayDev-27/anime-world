import * as N from 'three/tsl'
import { matrixOf } from '../../../../../render/materials.js'

// render.js
export function clothWind(m, u) {
  const localMatrix = matrixOf()
  const clock = N.reference('value', 'float', u.clock)
  const wind = N.reference('value', 'float', u.wind)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const wave = N.float(
      N.sin(clock.add(N.positionGeometry.x.mul(4.0)).add(localMatrix[3].x)),
    ).toVar()
    transformed.z.addAssign(wind.mul(wave).mul(N.pow(N.sub(0.5, N.positionGeometry.y), 2.0)))

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })
  m.positionNode = placeVertex()
  return m
}

export function falloff(m) {
  const radial = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    radial.assign(N.positionGeometry.xy)

    return N.positionLocal
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    diffuseColor.a.mulAssign(N.pow(N.max(0, N.sub(1, N.mul(4, N.dot(radial, radial)))), 2))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.outputNode = reflectLight()
  return m
}

export function canopyMotion(m, u) {
  const localMatrix = matrixOf()
  const clock = N.reference('value', 'float', u.clock)
  const wind = N.reference('value', 'float', u.wind)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    transformed.x.addAssign(
      wind
        .mul(N.add(0.08, N.mul(0.23, N.positionGeometry.y)))
        .mul(N.sin(clock.mul(1.2).add(localMatrix[3].x).add(N.mul(4, N.positionGeometry.y)))),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })
  m.positionNode = placeVertex()
  return m
}

export function sproutMotion(m, u) {
  const localMatrix = matrixOf()
  const clock = N.reference('value', 'float', u.clock)
  const wind = N.reference('value', 'float', u.wind)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    transformed.x.addAssign(
      wind.mul(N.sin(clock.add(localMatrix[3].x))).mul(N.add(0.5, N.positionGeometry.y)),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })
  m.positionNode = placeVertex()
  return m
}

export function jointMotion(m, u) {
  const localMatrix = matrixOf()
  const clock = N.reference('value', 'float', u.clock)

  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const theta = N.float(N.sin(clock.add(localMatrix[3].x)).mul(0.65)).toVar()
    const c = N.float(N.cos(theta)).toVar(),
      s = N.float(N.sin(theta)).toVar()
    const pivot = N.vec2(0.5, 0).toVar()
    const size = N.vec2(N.vec2(N.length(localMatrix[1].xyz), N.length(localMatrix[2].xyz))).toVar()
    transformed.yz.assign(
      N.mat2(c, s, s.negate(), c)
        .mul(N.positionGeometry.yz.sub(pivot).mul(size))
        .div(size)
        .add(pivot),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })
  m.positionNode = placeVertex()
  return m
}

export function tagMotion(m, u) {
  const localMatrix = matrixOf()
  const clock = N.reference('value', 'float', u.clock)
  const wind = N.reference('value', 'float', u.wind)
  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const theta = N.float(N.sin(clock.add(localMatrix[3].x)).mul(wind)).toVar()
    const c = N.float(N.cos(theta)).toVar(),
      s = N.float(N.sin(theta)).toVar()
    const pivot = N.vec2(0.5, 0).toVar()
    const size = N.vec2(N.vec2(N.length(localMatrix[1].xyz), N.length(localMatrix[2].xyz))).toVar()
    transformed.yz.assign(
      N.mat2(c, s, s.negate(), c)
        .mul(N.positionGeometry.yz.sub(pivot).mul(size))
        .div(size)
        .add(pivot),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })
  m.positionNode = placeVertex()
  return m
}

export function wingMotion(m, u) {
  const localMatrix = matrixOf()
  const clock = N.reference('value', 'float', u.clock)

  const placeVertex = N.Fn(() => {
    const transformed = N.vec3(N.positionGeometry).toVar()
    const t = N.float(clock.mul(0.18)).toVar()
    const flap = N.float(N.mul(0.6, N.sin(clock.mul(4).add(localMatrix[3].x)))).toVar()
    const side = N.float(N.sign(localMatrix[2].x)).toVar()
    const p = N.vec3(
      N.vec3(N.mul(8, N.cos(t)), N.mul(0.76, N.sin(N.mul(2, t))), N.mul(8, N.sin(t))),
    ).toVar()
    const span = N.float(N.positionGeometry.x.add(0.5).mul(0.43)).toVar()
    p.addAssign(N.vec3(N.cos(t), 0, N.sin(t)).mul(side).mul(span).mul(N.cos(flap)))
    p.y.addAssign(span.mul(N.sin(flap)).add(N.positionGeometry.y.mul(0.05)))
    p.addAssign(N.vec3(N.sin(t).negate(), 0, N.cos(t)).mul(N.positionGeometry.z).mul(0.18))
    transformed.assign(
      N.vec3(side.negate().mul(p.z).div(0.43), p.y.div(0.05), side.mul(p.x).div(0.18)),
    )

    return N.positionLocal.add(localMatrix.mul(N.vec4(transformed.sub(N.positionGeometry), 0)).xyz)
  })
  m.positionNode = placeVertex()
  return m
}
