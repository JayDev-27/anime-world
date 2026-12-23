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
