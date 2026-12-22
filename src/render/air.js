import * as N from 'three/tsl'
import { Matrix3, Matrix4 } from 'three/webgpu'

// March from the near plane to the first opaque surface, testing visibility
// in the sun's own orthographic shadow map. The orthographic transform is
// affine, so a ray needs just two matrix multiplies regardless of sample count.
export function sunbeams(map, { depth, meters, turn, fov, eye, sun }, cinematic) {
  const matrix = N.uniform(new Matrix4())
  const energy = N.uniform(0)
  const taps = cinematic ? 36 : 18
  const scale = cinematic ? 0.5 : 0.25
  const march = N.Fn(() => {
    const uv = N.uv()
    const ndc = uv.mul(2).sub(1).mul(N.vec2(1, -1))
    const offset = turn.mul(N.vec3(ndc.mul(fov), -1)).toVar()
    const ray = offset.normalize().toVar()
    const surface = meters(depth.sample(uv).x).toVar()
    const reach = surface.mul(offset.length()).min(55).toVar()
    const start = matrix.mul(N.vec4(eye, 1)).xyz.toVar()
    const step = matrix.mul(N.vec4(ray.mul(reach.div(taps)), 0)).xyz.toVar()
    // Static interleaved sampling. No accumulation or previous-frame motion.
    const jitter = N.screenCoordinate.xy
      .dot(N.vec2(0.06711056, 0.00583715))
      .fract()
      .mul(52.982)
      .fract()
    const point = start.add(step.mul(jitter)).toVar()
    const sum = N.float(0).toVar()
    N.Loop(taps, ({ i }) => {
      // LightShadow.matrix already maps z to [0,1] on both backends. TSL
      // expects top-left texture coordinates, matching ShadowNode.
      const visibility = N.texture(map, N.vec2(point.x, point.y.oneMinus())).compare(
        point.z.sub(0.00005),
      )
      const box = point.sub(0.5).abs()
      const border = N.max(N.max(box.x, box.y), box.z)
      const weight = N.smoothstep(0.46, 0.5, border).oneMinus()
      const traveled = reach.mul(N.float(i).add(jitter)).div(taps)
      const height = eye.y.add(traveled.mul(ray.y)).max(0)
      const density = traveled.mul(-0.023).sub(height.mul(0.016)).exp()
      sum.addAssign(visibility.mul(weight).mul(density))
      point.addAssign(step)
    })
    const alignment = ray.dot(sun).mul(0.5).add(0.5)
    const phase = alignment.pow(4).mul(0.0072).add(0.00172)
    const shaft = sum.mul(reach.div(taps)).mul(energy).mul(phase)
    return N.vec4(shaft, surface.min(500), 0, 1)
  })
  const field = N.rtt(march(), null, null, { resolutionScale: scale, depthBuffer: false })
  return { matrix, energy, field, scale }
}

// Small cross-bilateral resolve. A bright gap in a tree must not bleed over
// a nearby actor, roof, or lintel.
export function scatter(field, d, size) {
  const pixel = N.vec2(0.68 / field.scale).div(size)
  const total = N.float(0).toVar()
  const weight = N.float(0.0001).toVar()
  for (const [x, y] of [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    const s = field.field.sample(N.uv().add(pixel.mul(N.vec2(x, y))))
    const error = s.g.sub(d.min(500)).abs()
    const w = N.smoothstep(0.3, 2.4, error.div(d.mul(0.065).add(0.15))).oneMinus()
    total.addAssign(s.r.mul(w))
    weight.addAssign(w)
  }
  return total.div(weight)
}

// Reconstruct the front normal from camera-relative positions, so nearby
// folds and painted timber can catch skylight without another G-buffer.
// Reject a quad spanning a depth break. The silhouette pass handles it.
export function reflectedLight(offset, d, sun, warm, color, night, rain) {
  const p = offset.mul(d).toVar()
  const cross = p.dFdx().cross(p.dFdy()).toVar()
  const n = cross.div(cross.length().max(1e-12))
  const front = offset.normalize().negate()
  const normal = n.dot(front).lessThan(0).select(n.negate(), n).toVar()
  const facing = normal.dot(front).clamp()
  const rim = facing.oneMinus().pow(2)
  const sky = N.smoothstep(-0.26, 0.87, normal.y)
  const side = normal.dot(sun).clamp()
  const bounce = N.vec3(0.019, 0.031, 0.056).mul(sky.mul(0.83).add(0.17))
  const light = warm.mul(side.mul(0.033).add(rim.mul(side.mul(0.091).add(0.017))))
  const open = N.smoothstep(0.018, 0.21, N.luminance(color)).oneMinus()
  const range = N.smoothstep(6.5, 15, d).oneMinus()
  const stable = N.smoothstep(0.007, 0.027, d.fwidth().div(d.max(0.4))).oneMinus()
  const energy = night.mul(-0.72).add(1).mul(rain.mul(-0.42).add(1))
  return bounce.add(light).mul(open).mul(stable).mul(range).mul(energy)
}

// A sky-facing edge on the near side of a depth break picks up the sky
// colour. Thin interior surface detail and coplanar strokes stay unchanged.
export function skyEdge(depth, size, meters, d, sun, turn, color) {
  const sunView = N.transpose(turn).mul(sun)
  const radius = N.float(3.4).div(d.max(1).sqrt()).add(1.1)
  const pixel = N.vec2(radius).mul(size.y.div(1080)).div(size)
  const sample = (x, y) => {
    const other = meters(depth.sample(N.uv().add(pixel.mul(N.vec2(x, y)))).x)
    const gap = other.sub(d).div(d.max(1))
    return N.smoothstep(0.08, 0.32, gap)
  }
  const left = sample(-1, -0.16),
    right = sample(1, -0.16),
    up = sample(0, -1)
  const edge = left
    .mul(N.sub(0.46, sunView.x.mul(0.35)))
    .add(right.mul(sunView.x.mul(0.35).add(0.46)))
    .add(up.mul(0.7))
    .min(1)
  const local = N.smoothstep(7, 18, d)
    .oneMinus()
    .mul(N.smoothstep(0.05, 0.45, N.luminance(color)).oneMinus())
  return N.vec3(0.075, 0.097, 0.152).mul(edge.mul(local))
}

// The opening shares the same reflected skylight as gameplay. Its lens
// rotates only at setup. The aspect follows the real pass size on rotation.
export function meadowLight(pass, camera, light) {
  camera.updateMatrixWorld()
  const color = pass.getTextureNode('output').rgb
  const depth = pass.getTextureNode('depth')
  const sun = N.uniform(light.position.clone().sub(light.target.position).normalize())
  const turn = N.uniform(new Matrix3().setFromMatrix4(camera.matrixWorld))
  const warm = N.uniform(light.color)
  const { near, far } = camera
  const meters = (v) => N.float(near * far).div(N.float(far).sub(v.mul(far - near)))
  const slope = Math.tan((camera.fov * Math.PI) / 360)
  return N.Fn(() => {
    const d = pass.getViewZNode().negate().toVar()
    const size = N.screenSize
    const plane = N.uv()
      .mul(2)
      .sub(1)
      .mul(N.vec2(size.x.div(size.y), -1))
      .mul(slope)
    const ray = turn.mul(N.vec3(plane, -1))
    const rim = skyEdge(depth, size, meters, d, sun, turn, color)
    const bounce = reflectedLight(ray, d, sun, warm, color, N.float(0), N.float(0))
    return color.add(rim.mul(0.86)).add(bounce.mul(1.35))
  })()
}

// Project visible world positions into the traveling depth pass. A receiver
// separated from the caster gets a wider penumbra. Keep the sky and distant
// scenery out of the small shadow frustum.
export function travelingShade(shadow, shadowMap, shafts, strength, point) {
  const amount = N.float(0).toVar()
  const matrix = N.uniform(shadow.transform)
  const p = matrix.mul(N.vec4(point, 1)).xyz.toVar()
  const volume = p.sub(0.5).abs()
  const extent = N.max(N.max(volume.x, volume.y), volume.z)
  N.If(strength.greaterThan(0).and(extent.lessThan(0.5)), () => {
    const r = N.smoothstep(0.43, 0.62, p.z).mul(0.013).add(0.0033)
    const taps = N.float(0).toVar()
    const test = (x, y) => {
      const coords = p.xy.add(N.vec2(x, y).mul(r))
      return N.texture(shadow.depth, coords).compare(p.z.sub(0.002))
    }
    for (const [x, y] of [
      [0, 0],
      [-0.91, 0.32],
      [0.91, -0.32],
      [0.32, 0.91],
      [-0.32, -0.91],
    ]) {
      taps.addAssign(test(x, y))
    }
    let sunlit = N.float(0.86)
    if (shafts) {
      const world = shafts.matrix.mul(N.vec4(point, 1))
      sunlit = N.texture(shadowMap, N.vec2(world.x, world.y.oneMinus())).compare(
        world.z.sub(0.00022),
      )
    }
    const edge = N.smoothstep(0.42, 0.5, extent).oneMinus()
    amount.assign(taps.mul(0.2).oneMinus().mul(edge).mul(strength).mul(sunlit.mul(0.53).add(0.12)))
  })
  return N.vec3(1).sub(N.vec3(1, 0.92, 0.76).mul(amount))
}
