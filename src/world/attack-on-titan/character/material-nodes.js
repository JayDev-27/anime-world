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
