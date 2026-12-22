import * as N from 'three/tsl'
import * as T from 'three/webgpu'

// The event ring contains only spawn data. Both backends evaluate exactly the
// same ballistic arcs from simulation time. A WebGPU work item owns one
// particle. The WebGL 2 path evaluates the same function at the quad vertices.
export function contactMesh(renderer, bursts, dynamics, colors, shapes, perEvent) {
  const count = bursts.length * perEvent
  const origin = N.uniformArray(bursts, 'vec4')
  const impulse = N.uniformArray(dynamics, 'vec4')
  const palette = N.uniformArray(colors, 'vec4')
  const shape = N.uniformArray(shapes, 'vec4')
  const now = N.uniform(0)

  function state(index) {
    const group = index.div(N.uint(perEvent))
    const at = origin.element(group)
    const data = impulse.element(group)
    const style = shape.element(group)
    const seed = N.float(index).add(at.w.mul(51.7))
    const random = (f) => seed.mul(f).sin().mul(2391.48).fract()
    const angle = random(7.23).mul(Math.PI * 2)
    const spread = random(3.58)
    const lift = random(1.91)
    const age = now.sub(at.w).max(0)
    const life = data.w.mul(lift.mul(0.46).add(0.54))
    const phase = age.div(life.max(0.001)).clamp()
    const t = age.min(life)
    const wind = N.vec2(angle.cos(), angle.sin()).mul(data.x).mul(spread.mul(0.76).add(0.24))
    const curl = N.vec2(t.mul(4).add(angle).sin(), angle.cos()).mul(t).mul(style.w)
    const dxz = wind.mul(t).div(t.mul(style.z).add(1)).add(curl)
    const vy = data.y.mul(lift.mul(0.64).add(0.36))
    const rise = t.mul(vy.sub(data.z.mul(t).mul(0.5)))
    const drop = rise.max(0).add(rise.min(0).abs().mul(0.09).min(0.04))
    const p = at.xyz.add(N.vec3(dxz.x, drop, dxz.y))
    const width = style.x.mul(random(0.37).mul(0.57).add(0.43))
    const smoke = style.z.greaterThan(1)
    const radius = width.mul(smoke.select(phase.mul(1.5).add(0.5), phase.oneMinus().sqrt()))
    const alpha = phase
      .oneMinus()
      .mul(N.smoothstep(0, 0.035, phase))
      .mul(palette.element(group).w)
    const tint = palette.element(group).rgb.mul(spread.mul(0.42).add(0.76))
    return {
      location: N.vec4(p, radius),
      motion: N.vec4(wind.x, vy.sub(data.z.mul(t)), wind.y, style.y),
      color: N.vec4(tint, alpha),
    }
  }

  const compute = renderer.backend.isWebGPUBackend === true
  const storage = compute ? Array.from({ length: 3 }, () => N.instancedArray(count, 'vec4')) : []
  const kernel = compute
    ? N.Fn(() => {
        const particle = state(N.instanceIndex)
        storage[0].element(N.instanceIndex).assign(particle.location)
        storage[1].element(N.instanceIndex).assign(particle.motion)
        storage[2].element(N.instanceIndex).assign(particle.color)
      })()
        .compute(count)
        .setName('Surface reactions')
    : null
  const attributes = storage.map((buffer) => buffer.toAttribute())
  const ink = N.varyingProperty('vec4')
  const material = new T.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false })
  material.vertexNode = N.Fn(() => {
    const particle = compute
      ? { location: attributes[0], motion: attributes[1], color: attributes[2] }
      : state(N.instanceIndex)
    ink.assign(particle.color)
    const eye = N.cameraViewMatrix.mul(N.vec4(particle.location.xyz, 1))
    const travel = N.cameraViewMatrix.mul(N.vec4(particle.motion.xyz, 0))
    const axis = travel.xy.add(N.vec2(0.0001, 0.0002)).normalize()
    const along = N.positionGeometry.y.mul(particle.motion.w)
    const across = N.vec2(axis.y, axis.x.negate()).mul(N.positionGeometry.x)
    const extent = across.add(axis.mul(along)).mul(particle.location.w)
    return N.cameraProjectionMatrix.mul(eye.add(N.vec4(extent, 0, 0)))
  })()
  material.fragmentNode = N.Fn(() => {
    const p = N.uv().mul(2).sub(1)
    const radial = N.dot(p, p)
    const falloff = N.smoothstep(0.01, 1, radial).oneMinus()
    const luminous = N.max(ink.r, ink.b).greaterThan(1.4)
    const core = luminous.select(falloff.pow(3).mul(2.1).add(0.42), N.float(1))
    return N.vec4(ink.rgb.mul(core), ink.a.mul(falloff))
  })()
  const geometry = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2, 2))
  geometry.instanceCount = count
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Surface reactions'
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  // Submit one empty batch during loading to warm both render and compute pipelines.
  mesh.visible = true
  return {
    mesh,
    dispatch(time) {
      now.value = time
      if (kernel) renderer.compute(kernel)
    },
    dispose() {
      mesh.removeFromParent()
      material.dispose()
      geometry.dispose()
      kernel?.dispose()
      for (const buffer of storage) buffer.value.dispose?.()
    },
  }
}
