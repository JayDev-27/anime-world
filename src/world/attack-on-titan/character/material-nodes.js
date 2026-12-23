import * as N from 'three/tsl'
// annie.js
export function surfaceBands(m) {
  const objectPoint = N.varyingProperty('vec3')
  const placeVertex = N.Fn(() => {
    objectPoint.assign(N.positionGeometry)

    return N.positionLocal
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const V = N.vec3(N.normalize(N.positionView.negate())).toVar()
    const edge = N.float(N.clamp(N.sub(1, N.abs(N.dot(N.normalView, V))), 0, 1)).toVar()
    const light = N.float(N.dot(N.normalView, N.normalize(N.vec3(-0.48, 0.54, 0.67)))).toVar()
    const u = N.float(
      objectPoint.x
        .add(N.mul(0.43, objectPoint.z))
        .add(N.mul(0.015, N.sin(N.mul(8, objectPoint.y)))),
    ).toVar()
    const sine = N.float(N.sin(u.mul(165)).mul(N.sin(u.mul(39)))).toVar()
    const fibre = N.float(
      N.smoothstep(0.1, 0.32, diffuseColor.r.sub(diffuseColor.g)).mul(
        N.sub(1, N.smoothstep(0.08, 0.27, diffuseColor.g)),
      ),
    ).toVar()
    const key = N.vec3(
      diffuseColor.rgb.mul(
        N.add(0.32, N.mul(0.51, N.smoothstep(-0.31, 0.44, light))).add(
          N.mul(0.11, N.smoothstep(0.53, 0.62, light)),
        ),
      ),
    ).toVar()
    outgoingLight.assign(
      N.mul(0.26, outgoingLight)
        .add(N.mul(0.78, key))
        .mul(
          N.add(
            1,
            N.mul(0.26, sine)
              .mul(fibre)
              .mul(N.sub(1, N.smoothstep(0.008, 0.036, N.fwidth(u)))),
          ),
        ),
    )
    outgoingLight.addAssign(
      N.vec3(1, 0.31, 0.051)
        .mul(N.pow(edge, 3))
        .mul(
          N.add(
            0.14,
            N.mul(
              0.76,
              N.smoothstep(-0.4, 0.92, N.normalView.y.add(N.mul(0.73, N.abs(N.normalView.x)))),
            ),
          ),
        ),
    )
    outgoingLight.mulAssign(N.sub(1, N.mul(0.53, N.smoothstep(0.89, 1, edge))))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.outputNode = reflectLight()
  return m
}

// titan-body.js
// Wet muscle: each fibre is a small ridge that bends the light, tendons catch
// a softer shine, and the burning street warms the edges.
export function muscleLight(m) {
  const fibre = N.attribute('fibre', 'vec2')
  m.outputNode = N.Fn(() => {
    const albedo = N.vec3(N.diffuseColor.rgb).toVar()
    const lit = N.vec3(N.output.rgb).toVar()
    const V = N.vec3(N.normalize(N.positionView.negate())).toVar()
    const u = N.float(fibre.x.mul(6.283)).toVar()
    // Ridges fade before they become smaller than a pixel.
    const fine = N.sub(1, N.smoothstep(0.5, 2.2, N.fwidth(u).mul(2.7)))
    const broad = N.sub(1, N.smoothstep(0.7, 2.6, N.fwidth(u)))
    const ridge = N.float(
      N.sin(u)
        .mul(0.62)
        .mul(broad)
        .add(N.sin(u.mul(2.7).add(N.sin(u.mul(0.37)).mul(2))).mul(0.38).mul(fine)),
    ).toVar()
    const strength = N.float(N.clamp(fibre.y, 0, 1)).toVar()
    const height = ridge.mul(strength).mul(0.011)
    const px = N.vec3(N.dFdx(N.positionView)).toVar()
    const py = N.vec3(N.dFdy(N.positionView)).toVar()
    const base = N.vec3(N.normalize(N.normalView)).toVar()
    const r1 = N.vec3(N.cross(py, base)).toVar()
    const r2 = N.vec3(N.cross(base, px)).toVar()
    const det = N.float(N.dot(px, r1)).toVar()
    const slope = N.vec3(
      r1.mul(N.dFdx(height)).add(r2.mul(N.dFdy(height))).mul(N.sign(det)),
    ).toVar()
    const normal = N.vec3(
      N.normalize(base.mul(N.abs(det).add(0.0000001)).sub(slope.mul(0.85))),
    ).toVar()
    const sun = N.vec3(N.normalize(N.vec3(-0.48, 0.54, 0.67))).toVar()
    const light = N.dot(normal, sun)
    const key = albedo.mul(
      N.add(0.3, N.mul(0.56, N.smoothstep(-0.34, 0.5, light))).add(
        N.mul(0.12, N.smoothstep(0.52, 0.64, light)),
      ),
    )
    const color = N.vec3(lit.mul(0.3).add(key.mul(0.82))).toVar()
    color.mulAssign(N.add(1, ridge.mul(strength).mul(0.2)))
    const shine = N.pow(N.max(0, N.dot(normal, N.normalize(sun.add(V)))), 38)
    const level = N.smoothstep(0, 0.5, N.dot(lit, N.vec3(0.333)))
    color.addAssign(N.vec3(1, 0.79, 0.66).mul(shine).mul(N.add(0.1, level.mul(0.3))))
    const edge = N.float(N.clamp(N.sub(1, N.abs(N.dot(base, V))), 0, 1)).toVar()
    color.addAssign(
      N.vec3(1, 0.31, 0.06)
        .mul(N.pow(edge, 3))
        .mul(N.add(0.1, N.mul(0.5, N.smoothstep(-0.4, 0.92, base.y.add(N.abs(base.x).mul(0.7)))))),
    )
    color.mulAssign(N.sub(1, N.mul(0.4, N.smoothstep(0.9, 1, edge))))
    return N.vec4(color, N.diffuseColor.a)
  })()
  return m
}
