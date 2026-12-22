import * as N from 'three/tsl'
// artisans.js
export function floorOcclusion(m) {
  const radial = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    radial.assign(N.uv().sub(0.5))

    return N.positionLocal
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    diffuseColor.a.mulAssign(N.sub(1, N.smoothstep(0.06, 0.5, N.length(radial))))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.outputNode = reflectLight()
  return m
}

// corps.js
export function uniformShading(m) {
  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    const edge = N.float(
      N.sub(1, N.abs(N.dot(N.normalView, N.normalize(N.positionView.negate())))),
    ).toVar()
    const facing = N.float(
      N.dot(N.normalView, N.mat3(N.cameraViewMatrix).mul(N.normalize(N.vec3(-0.65, 0.7, 0.5)))),
    ).toVar()
    const band = N.float(N.smoothstep(-0.14, -0.06, facing)).toVar()
    const tint = N.vec3(N.mix(N.vec3(0.76, 0.74, 0.95), N.vec3(1.08, 1.03, 0.98), band)).toVar()
    outgoingLight.assign(
      outgoingLight.mul(tint).add(diffuseColor.rgb.mul(N.add(0.12, N.mul(0.19, band)))),
    )
    outgoingLight.addAssign(
      N.smoothstep(0.6, 0.93, edge)
        .mul(N.add(0.015, N.mul(0.084, band)))
        .mul(N.vec3(1, 0.83, 0.69)),
    )
    outgoingLight.mulAssign(N.sub(1, N.mul(0.54, N.smoothstep(0.84, 0.98, edge))))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.outputNode = reflectLight()
  return m
}

// swordsman.js
export function groundContact(m) {
  const st = N.varyingProperty('vec2')
  const placeVertex = N.Fn(() => {
    st.assign(N.uv().sub(0.5))

    return N.positionLocal
  })

  const reflectLight = N.Fn(() => {
    const diffuseColor = N.vec4(N.diffuseColor).toVar()
    const outgoingLight = N.vec3(N.output.rgb).toVar()
    diffuseColor.a.mulAssign(N.sub(1, N.smoothstep(0.09, 0.5, N.length(st))))

    return N.vec4(outgoingLight, diffuseColor.a)
  })
  m.positionNode = placeVertex()
  m.outputNode = reflectLight()
  return m
}
