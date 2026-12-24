import { sunbeams, scatter, reflectedLight, skyEdge, travelingShade } from './air.js'
import * as N from 'three/tsl'
import * as T from 'three/webgpu'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js'
import { motionBlur } from 'three/addons/tsl/display/MotionBlur.js'
import { lut3D } from 'three/addons/tsl/display/Lut3DNode.js'
import { fxaa } from 'three/addons/tsl/display/FXAANode.js'
import { cubeSize } from './grade.ts'

function interleavedNoise() {
  return N.screenCoordinate.xy.dot(N.vec2(0.06711, 0.005837)).fract().mul(52.982).fract()
}

function contacts(depth, size, meters) {
  // Use opposite pairs so an inclined surface does not occlude itself. Keep
  // the original nine pairs near the lens and reject depth discontinuities.
  const gather = N.Fn(() => {
    const st = N.uv()
    const distance = meters(depth.sample(st).x).toVar()
    const factor = N.float(1).toVar()
    N.If(distance.lessThan(145), () => {
      const noise = interleavedNoise()
      const phase = noise.mul(Math.PI)
      const direction = N.vec2(phase.cos(), phase.sin()).toVar()
      const pairs = distance.lessThan(14).select(9, distance.lessThan(47).select(6, 4)).toVar()
      const ao = N.float(0).toVar()
      N.Loop({ start: N.int(0), end: N.int(pairs), type: 'int', condition: '<' }, ({ i }) => {
        const t = N.float(i).add(noise).div(pairs)
        const radius = t.mul(t).mul(0.75).add(0.03).add(distance.mul(0.017).min(1.8).mul(t))
        const offset = direction
          .mul(size.y.mul(radius).mul(0.55).div(distance).clamp(1, 46))
          .div(size)
        const shadow = (uv) => {
          const dz = distance.sub(meters(depth.sample(uv).x)).div(radius)
          return dz
            .mul(6)
            .clamp(-1, 1)
            .mul(N.smoothstep(0.25, 1.6, dz.abs()).oneMinus())
        }
        ao.addAssign(
          shadow(st.add(offset))
            .add(shadow(st.sub(offset)))
            .sub(0.08)
            .max(0),
        )
        direction.assign(N.mat2(0.362, 0.932, -0.932, 0.362).mul(direction))
      })
      factor.assign(
        ao
          .mul(0.576)
          .div(pairs)
          .mul(N.smoothstep(40, 145, distance).oneMinus())
          .min(0.54)
          .oneMinus(),
      )
    })
    return N.vec4(factor, distance, 0, 1)
  })
  return N.rtt(gather(), null, null, { resolutionScale: 0.5, depthBuffer: false })
}

function valleyInk(color, depth, frame, size, night, rain, dark) {
  // The line sits on the near side. Texture, weave and grain inside a surface
  // must stay unoutlined even when seen at close range.
  const st = N.uv()
  const px = size.y.div(880).max(1).div(size)
  const near = depth.x.oneMinus()
  let far = near
  let diffuse = N.vec3(0),
    scatter = N.vec3(0)
  for (const [x, y] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ]) {
    const du = px.mul(N.vec2(x, y))
    far = N.min(far, depth.sample(st.add(du)).x.oneMinus())
    const glow = frame.sample(st.add(du.mul(0.72))).rgb
    diffuse = diffuse.add(glow)
    scatter = scatter.add(glow.mul(N.smoothstep(0.66, 0.99, N.max(glow.r, glow.b))))
  }
  const edge = N.smoothstep(0.085, 0.42, near.sub(far).div(near.max(0.0001))).mul(
    N.smoothstep(0.00032, 0.002, near),
  )
  const paint = N.mix(color, diffuse.mul(0.25), edge.mul(0.21).add(0.28))
  // Under a roof with no sky, shadows must not cool toward blue.
  const bias = N.mix(
    N.mix(N.vec3(0.81, 0.89, 1.16), N.vec3(1, 0.95, 0.9), dark),
    N.vec3(1.11, 1.045, 0.96),
    N.smoothstep(0.14, 0.25, N.luminance(paint)),
  )
  return N.mix(
    paint.mul(bias).add(scatter.mul(night.mul(0.017).add(0.018))),
    N.mix(N.vec3(0.013, 0.008, 0.029), N.vec3(0.014, 0.006, 0.003), dark),
    edge.mul(N.sub(0.58, rain.mul(0.16))),
  )
}

export function optics(target, cube, tone, valley, quality, sunlight, shadow) {
  const size = N.uniform(new T.Vector2(1, 1))
  const nearFar = N.uniform(new T.Vector2(0.1, 1000))
  const turn = N.uniform(new T.Matrix3())
  const projection = N.uniform(new T.Matrix4())
  const eye = N.uniform(new T.Vector3())
  const sun = N.uniform(new T.Vector3(-0.6, 0.6, 0.5))
  const warm = N.uniform(new T.Color(0xffe7cd))
  const haze = N.uniform(new T.Color(0xb6cfde))
  const fov = N.uniform(new T.Vector2())
  const fog = N.uniform(0),
    night = N.uniform(0),
    rain = N.uniform(0)
  const grain = N.uniform(0),
    corners = N.uniform(0),
    clock = N.uniform(0),
    focus = N.uniform(5)
  const strength = N.uniform(0)
  // 1 inside a sunless place, where the usual shadow lift would grey the dark.
  const dark = N.uniform(0)
  const exposure = N.uniform(1),
    sharpen = N.uniform(0)
  const frame = N.texture(target.texture, N.uv())
  const depth = N.texture(target.depthTexture, N.uv())
  const meters = (value) =>
    nearFar.x.mul(nearFar.y).div(nearFar.y.sub(value.mul(nearFar.y.sub(nearFar.x))))
  const d = meters(depth.x)
  const shafts = sunlight
    ? sunbeams(sunlight, { depth, meters, turn, fov, eye, sun }, quality.cinematic)
    : null
  const contact = quality.occlusion ? contacts(depth, size, meters) : null
  const halo = quality.bloom > 0 ? bloom(frame, 0.12, 0.54, 0.92) : null
  const lens = quality.depthOfField ? dof(frame, d.negate(), focus, 28, 0.65) : null
  const filterEdges = quality.samples === 2 || quality.samples === 8
  const st = N.uv()
  const ndc = st.mul(2).sub(1).mul(N.vec2(1, -1))
  const sharp = N.Fn(() => {
    const color = N.vec3(frame.rgb).toVar()
    if (lens) color.assign(N.mix(color, lens.rgb, N.smoothstep(5, 24, d).mul(0.74)))
    if (quality.motionBlur) {
      // Reproject against the previous lens. A short symmetric shutter avoids
      // temporal history, and the center of the frame remains sharp for aiming.
      const prior = projection.mul(N.vec4(ndc, depth.x, 1))
      const offset = ndc.sub(prior.xy.div(prior.w.max(0.001))).mul(N.vec2(0.5, -0.5))
      const shutter = offset
        .clamp(-0.017, 0.017)
        .mul(N.smoothstep(0.04, 0.9, ndc.length()))
        .mul(0.48)
      const blur = motionBlur(frame, shutter, N.int(7))
      color.assign(N.mix(color, blur.rgb, N.smoothstep(0.0002, 0.003, shutter.length()).mul(0.54)))
    }
    if (valley) color.assign(valleyInk(color, depth, frame, size, night, rain, dark))
    if (quality.sharpen > 0) {
      const step = N.vec2(1).div(size)
      const dx = N.vec2(step.x, 0),
        dy = N.vec2(0, step.y)
      const n = frame
        .sample(st.add(dx))
        .rgb.add(frame.sample(st.sub(dx)).rgb)
        .add(frame.sample(st.add(dy)).rgb)
        .add(frame.sample(st.sub(dy)).rgb)
      const edge = frame.rgb.sub(n.mul(0.25)).clamp(-0.08, 0.08)
      color.assign(color.add(edge.mul(sharpen).mul(1.6)).max(0))
    }
    if (contact) {
      const weight = N.smoothstep(0.012, 0.08, d.sub(contact.g).abs().div(d.max(0.001))).oneMinus()
      color.mulAssign(N.mix(1, contact.r, weight))
      const rim = skyEdge(depth, size, meters, d, sun, turn, color)
      color.addAssign(rim.mul(night.mul(-0.51).add(1)).mul(dark.oneMinus()))
    }
    const offset = turn.mul(N.vec3(ndc.mul(fov), -1))
    // No sky, so no blue light from above on the boards.
    color.addAssign(reflectedLight(offset, d, sun, warm, color, night, rain).mul(dark.oneMinus()))
    const surface = eye.add(offset.mul(d))
    color.mulAssign(travelingShade(shadow, sunlight, shafts, strength, surface))
    if (quality.haze) {
      const ray = offset.normalize()
      const far = depth.x.greaterThan(0.99999).select(900, d)
      const dy = ray.y.abs().lessThan(0.001).select(0.001, ray.y).mul(0.0115)
      const extinction = dy.mul(far).negate().exp().oneMinus().div(dy)
      const amount = eye.y
        .max(0)
        .mul(-0.0115)
        .exp()
        .mul(fog)
        .mul(extinction)
        .mul(N.smoothstep(40, 170, far))
        .clamp(0, 0.42)
      const toward = ray.dot(sun).max(0).pow(6)
      const air = N.mix(haze, warm, toward.mul(0.5).add(0.25))
      color.assign(N.mix(color, air, amount))
    }
    if (shafts) {
      const lit = scatter(shafts, d, size).mul(rain.mul(-0.66).add(1))
      color.assign(color.mul(lit.mul(-0.72).add(1)).add(warm.mul(lit)))
    }
    if (halo) color.addAssign(halo.rgb)
    // Keep fine distinctions in ink, hair and dark cloth through Neutral’s toe.
    const bounce = N.smoothstep(0, 0.24, N.luminance(color)).oneMinus()
    const lift = bounce.mul(dark.oneMinus())
    return N.vec4(color.max(0).mul(lift.mul(0.24).add(1)).add(lift.mul(0.029)), 1)
  })
  const mapped = N.toneMapping(tone, exposure, sharp())
  // The grade cools shadows for daylight; lamplit dark keeps most of its own.
  const look = lut3D(mapped, N.texture3D(cube), cubeSize, dark.mul(-0.75).add(1))
  const vignetted = N.Fn(() => {
    const r2 = ndc.dot(ndc)
    const vignette = r2.mul(0.09).add(r2.mul(r2).mul(0.026)).mul(corners).oneMinus()
    return N.vec4(look.rgb.mul(vignette).clamp(), 1)
  })
  // Three's FXAANode expects display-referred sRGB edges. Encode once,
  // after HDR and grading. Finish with grain so it never drives edge detection.
  const encoded = N.workingToColorSpace(vignetted(), T.SRGBColorSpace)
  const ldr = filterEdges ? N.rtt(encoded, null, null, { depthBuffer: false }) : null
  const filtered = ldr ? fxaa(ldr) : encoded
  const finish = N.Fn(() => {
    const seed = N.screenCoordinate.xy.add(N.vec2(37, 91).mul(clock.fract()))
    const noise = seed.dot(N.vec2(12.9898, 78.233)).sin().mul(43758.5453).fract().sub(0.5)
    const luminance = N.luminance(filtered.rgb)
    const texture = noise
      .mul(grain)
      .mul(0.008)
      .mul(N.smoothstep(0, 0.28, luminance))
      .mul(luminance.mul(0.6).oneMinus())
    return N.vec4(filtered.rgb.add(texture).add(interleavedNoise().sub(0.5).mul(0.0028)).clamp(), 1)
  })
  return {
    node: finish(),
    size,
    nearFar,
    turn,
    projection,
    eye,
    sun,
    warm,
    haze,
    fov,
    fog,
    night,
    rain,
    grain,
    corners,
    clock,
    focus,
    exposure,
    sharpen,
    halo,
    shafts,
    strength,
    dark,
    dispose() {
      ldr?.dispose()
      shafts?.field.dispose()
      contact?.dispose()
      halo?.dispose()
      lens?.dispose()
    },
  }
}
