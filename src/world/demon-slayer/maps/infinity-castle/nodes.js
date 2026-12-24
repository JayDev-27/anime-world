import * as T from 'three/webgpu'
import * as N from 'three/tsl'

// The castle's surfaces: lit paper, oiled boards, tatami, dark water and the
// glow of far rooms. Everything is computed, nothing is a picture.
const now = (clock) => N.reference('value', 'float', clock)

/** A dark line every `period` metres that blends to its mean when too fine. */
const bars = (x, period, half) => {
  const d = N.abs(N.fract(x.div(period)).sub(0.5))
    .oneMinus()
    .sub(0.5)
    .mul(period)
  const w = N.fwidth(x).max(0.0005)
  const line = N.smoothstep(half - 0, N.float(half).add(w), d).oneMinus()
  return N.mix(line, N.float((half * 2) / period), N.smoothstep(period * 0.25, period * 0.7, w))
}

/**
 * Shoji: washi over a lattice of thin ribs inside a dark frame. `dim` is the
 * sheet's size in metres, so ribs keep one spacing on every wall and lantern.
 */
export function paper() {
  const m = new T.MeshBasicNodeMaterial()
  const dim = N.varying(N.attribute('dim', 'vec2'))
  const q = N.positionGeometry.xy.add(0.5).mul(dim)
  const w = N.fwidth(q.x).max(N.fwidth(q.y)).max(0.0005)
  const edge = N.min(N.min(q.x, dim.x.sub(q.x)), N.min(q.y, dim.y.sub(q.y)))
  const frame = N.smoothstep(0.045, N.float(0.045).add(w), edge)
  const rib = N.max(bars(q.x.add(0.13), 0.26, 0.009), bars(q.y.add(0.2), 0.4, 0.009))
  const fibre = N.mx_noise_float(q.mul(N.vec2(9, 3)))
    .mul(0.09)
    .add(N.mx_noise_float(q.mul(41)).mul(0.05))
  // Light pools low in the sheet, where the lamp behind it stands.
  const c = N.positionGeometry.xy.sub(N.vec2(0, -0.12))
  const heart = N.exp(N.dot(c, c).mul(-3.2)).mul(0.7).add(0.42)
  // No two sheets burn alike: some of the lamps behind them are nearly out.
  const cell = N.floor(N.positionWorld.div(N.vec3(2.6, 3.1, 2.6)))
  const tone = N.fract(N.dot(cell, N.vec3(0.31, 0.57, 0.73)))
    .mul(0.62)
    .add(0.6)
  const lattice = rib.mul(0.86).oneMinus().mul(frame.mul(0.95).add(0.05))
  m.colorNode = N.vec4(N.vec3(heart.add(fibre).mul(lattice).mul(tone)), 1)
  return m
}

/**
 * The faces of a floating lantern: a dark box with a lit rim and narrow
 * windows, which is what tells it apart from a sheet of paper.
 */
export function slots() {
  const m = new T.MeshBasicNodeMaterial()
  const q = N.positionGeometry.xy.add(0.5)
  const c = N.abs(q.sub(0.5))
  const w = N.fwidth(q.x).add(N.fwidth(q.y)).max(0.001)
  const box = (x, y) => N.smoothstep(w.negate(), w, N.min(x, y))
  const rim = box(N.float(0.47).sub(c.x), N.float(0.47).sub(c.y)).sub(
    box(N.float(0.4).sub(c.x), N.float(0.4).sub(c.y)),
  )
  const bars = N.smoothstep(0.32, 0.22, N.abs(N.fract(q.x.mul(5)).sub(0.5)))
  const open = N.mix(bars, N.float(0.55), N.smoothstep(0.05, 0.12, w))
  const lit = box(N.float(0.3).sub(c.x), N.float(0.18).sub(c.y)).mul(open)
  m.colorNode = N.vec4(N.vec3(lit.mul(1.9).add(rim.mul(0.5)).add(0.05)), 1)
  return m
}

/** Soft points and shafts of light in the air, one instanced sprite each. */
export function halos(list) {
  const at = new Float32Array(list.length * 3),
    size = new Float32Array(list.length * 2),
    hue = new Float32Array(list.length * 3),
    color = new T.Color()
  for (const [i, h] of list.entries()) {
    at.set([h.x, h.y, h.z], i * 3)
    size.set([h.w, h.h ?? h.w], i * 2)
    color.set(h.tone).multiplyScalar(h.power)
    hue.set([color.r, color.g, color.b], i * 3)
  }
  const m = new T.SpriteNodeMaterial({ transparent: true, depthWrite: false, fog: false })
  m.blending = T.AdditiveBlending
  m.positionNode = N.instancedBufferAttribute(new T.InstancedBufferAttribute(at, 3))
  m.scaleNode = N.instancedBufferAttribute(new T.InstancedBufferAttribute(size, 2))
  const tint = N.varying(N.instancedBufferAttribute(new T.InstancedBufferAttribute(hue, 3)))
  const d = N.uv().sub(0.5).mul(2)
  const soft = N.exp(N.dot(d, d).mul(-4.5)).sub(0.011).max(0)
  // Air thins the far ones, and none is drawn as a disc against the lens.
  const far = N.positionView.z.negate()
  const fade = N.smoothstep(1, 7, far).mul(N.exp(far.mul(-0.006)))
  m.colorNode = N.vec4(tint.mul(soft).mul(fade), 1)
  const sprite = new T.Sprite(m)
  sprite.count = list.length
  sprite.frustumCulled = false
  return sprite
}

/** Soft light from the nearest lamps, so wood near a lantern glows with it. */
export function glow(list) {
  const lamps = N.uniformArray(list, 'vec4')
  return N.Fn(() => {
    const w = N.positionWorld
    const sum = N.float(0).toVar()
    N.Loop(list.length, ({ i }) => {
      const lamp = lamps.element(i)
      const d = lamp.xyz.sub(w).toVar()
      const far = N.dot(d, d)
      const face = N.dot(N.normalWorld, d.normalize()).mul(0.6).add(0.4).max(0)
      sum.addAssign(N.float(1).div(far.mul(0.16).add(1)).mul(face).mul(lamp.w))
    })
    return N.vec3(1, 0.55, 0.22).mul(sum.min(2.2)).mul(0.62)
  })()
}

/**
 * Tatami: woven rush mats of 1.8 by 0.9 metres with dark cloth borders, laid in
 * alternating pairs. `uv` comes from the world, so mats line up across decks.
 */
export function tatami(list, pools) {
  const m = new T.MeshStandardNodeMaterial({ roughness: 0.86 })
  const p = N.positionWorld.xz
  const cell = N.floor(p.div(1.8))
  const turned = N.step(0.5, N.fract(cell.x.add(cell.y).mul(0.5)))
  const f = N.fract(p.div(1.8)).mul(1.8)
  const u = N.mix(f.x, f.y, turned),
    v = N.mix(f.y, f.x, turned)
  const w = N.fwidth(p.x).add(N.fwidth(p.y)).max(0.0005)
  const seam = N.min(
    N.abs(N.fract(v.div(0.9).add(0.5)).sub(0.5)).mul(0.9),
    N.min(u, N.float(1.8).sub(u)),
  )
  const border = N.smoothstep(0.028, N.float(0.028).add(w), seam).oneMinus()
  const near = N.smoothstep(0.05, 0.008, w)
  const rush = N.sin(u.mul(420)).mul(0.07).mul(near)
  const warp = bars(v, 0.075, 0.004).mul(0.16)
  const age = N.mx_noise_float(p.mul(1.7))
    .mul(0.1)
    .add(N.mx_noise_float(p.mul(0.23)).mul(0.16))
  const straw = N.color(0x7c5a30)
    .mul(rush.sub(warp).add(age).add(0.95))
    .mul(turned.mul(0.12).oneMinus())
  m.colorNode = N.vec4(N.mix(straw, N.color(0x1b1512), border), 1)
  // Each matted room has its own great lamp somewhere overhead.
  let pool = N.float(0)
  for (const [x, z, reach, power] of pools) {
    const d = p.sub(N.vec2(x, z))
    pool = pool.add(N.exp(N.dot(d, d).div(-reach * reach)).mul(power))
  }
  m.emissiveNode = N.diffuseColor.rgb.mul(
    glow(list)
      .mul(0.6)
      .add(N.vec3(1, 0.58, 0.25).mul(pool)),
  )
  return m
}

/**
 * Doma's Lotus Temple dual-tone shader: fiery crimson-gold uplighting across
 * vermilion pillars & lower walls, contrasted against icy moonlight cyan-blue
 * sheen along the sweeping dark tiled pagoda roofs (matching anime frames).
 */
export function lacquered() {
  const m = new T.MeshLambertNodeMaterial()
  const paint = N.attribute('color', 'vec3').toVar()
  const n = N.normalWorld
  const up = n.y.clamp(0, 1)
  const down = n.y.negate().clamp(0, 1)
  const luma = N.dot(paint, N.vec3(0.299, 0.587, 0.114))
  // Dark cool roof tiles catch crisp icy moonlight cyan; red/warm wood catches blazing crimson-amber uplight.
  const isRoof = N.smoothstep(0.11, 0.03, luma).mul(N.smoothstep(0.18, 0.72, up))
  const isRed = N.smoothstep(0.06, 0.22, paint.r.sub(paint.b))
  const rim = N.dot(N.normalView, N.positionViewDirection).abs().oneMinus().max(0.001).pow(2.4)
  const warmGlow = paint.mul(N.vec3(1.42, 0.36, 0.14)).mul(down.mul(0.65).add(0.38)).mul(isRed)
  const cyanRim = N.vec3(0.26, 0.82, 1.0).mul(isRoof).mul(rim.mul(0.88).add(up.mul(0.34)).add(0.08))
  const baseLift = paint.mul(0.32)
  m.colorNode = N.vec4(paint, 1)
  m.emissiveNode = baseLift.add(warmGlow).add(cyanRim)
  return m
}

/** Translucent glacial ice-lotus crystal & glowing mandala shader for Doma's sanctum. */
export function crystal() {
  const m = new T.MeshStandardNodeMaterial({
    roughness: 0.14,
    metalness: 0.18,
    transparent: true,
    opacity: 0.86,
  })
  const n = N.dot(N.normalView, N.positionViewDirection).abs()
  const fresnel = n.oneMinus().max(0.001).pow(2.1)
  const shimmer = N.mx_noise_float(N.positionWorld.mul(3.2)).mul(0.18).add(0.92)
  const core = N.mix(N.color(0x2899cc), N.color(0xc8f8ff), fresnel.mul(0.75).add(0.2))
  m.colorNode = N.vec4(core.mul(shimmer), 0.88)
  m.emissiveNode = N.color(0x4fdcff)
    .mul(fresnel.mul(1.25).add(0.32))
    .add(N.color(0xebfaff).mul(fresnel.max(0.001).pow(3.6).mul(0.9)))
  return m
}

/** Glowing icy-cyan lotus mandala core behind Doma's throne. */
export function mandala(clock) {
  const m = new T.MeshBasicNodeMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.94 })
  const t = now(clock)
  const p = N.uv().sub(0.5).mul(2)
  const r = N.length(p)
  const a = N.atan(p.y, p.x)
  const petalWave = N.abs(N.sin(a.mul(6).add(t.mul(0.12)))).mul(0.14)
  const ring1 = N.smoothstep(0.055, 0.0, N.abs(r.sub(0.72).sub(petalWave.mul(0.4))))
  const ring2 = N.smoothstep(0.045, 0.0, N.abs(r.sub(0.42).add(petalWave.mul(0.35))))
  const rays = N.smoothstep(0.86, 0.99, N.cos(a.mul(12))).mul(N.smoothstep(0.12, 0.9, r))
  const coreGlow = N.exp(r.mul(r).mul(-2.4))
  const frost = N.color(0x0b3650)
    .add(N.color(0x27b8e8).mul(coreGlow.mul(0.85)))
    .add(N.color(0x9eefff).mul(ring1.add(ring2).mul(0.85).add(rays.mul(0.45))))
    .add(N.color(0xfff0b8).mul(coreGlow.mul(0.42).mul(N.smoothstep(0.5, 0.0, r))))
  const edgeFade = N.float(1).sub(N.smoothstep(0.9, 1.0, r))
  m.colorNode = N.vec4(frost.mul(1.08), edgeFade)
  return m
}

/** Organic dark jade lily pads with subtle moonlit veining that sit naturally in emerald water. */
export function lilyPad() {
  const m = new T.MeshBasicNodeMaterial()
  const paint = N.attribute('color', 'vec3')
  const p = N.uv().sub(0.5).mul(2)
  const r = N.length(p)
  const a = N.atan(p.y, p.x)
  const vein = N.abs(N.sin(a.mul(9))).pow(8).mul(0.16)
  const rim = N.smoothstep(0.8, 0.98, r).mul(0.22)
  const c = paint
    .mul(N.float(0.56).add(vein).add(rim.mul(0.35)))
    .add(N.color(0x137a76).mul(rim))
  m.colorNode = N.vec4(c, 1)
  return m
}

/** A petal that pales to luminous white at its heart and flushes rose-pink at the tip. */
export function petal() {
  const m = new T.MeshBasicNodeMaterial({ side: T.DoubleSide })
  const v = N.uv().y
  const c = N.mix(N.color(0xfff6f0), N.color(0xf27da8), N.smoothstep(0.2, 1, v))
  const vein = N.sin(N.uv().x.mul(44)).mul(0.05).add(0.95)
  const face = N.abs(N.normalWorld.y).mul(0.55).add(0.48)
  m.colorNode = N.vec4(c.mul(vein).mul(v.mul(0.32).add(0.68)).mul(face).mul(1.12), 1)
  return m
}

/**
 * Bioluminescent emerald-turquoise lotus pond with TRUE HDR planar reflection
 * of Doma's twin 4-tier pagoda temple, blazing crimson staircase, shimenawa gate,
 * floating pink lotus blossoms, lanterns, bridge pilings, and cyan sky mist.
 */
export function pond(clock, refl) {
  const m = new T.MeshBasicNodeMaterial({ fog: true })
  const t = now(clock)
  const toMirror = N.reference('value', 'mat4', refl.toMirror)
  const mirroring = N.reference('value', 'float', refl.mirroring)
  const mirrorMap = N.texture(refl.mirrorMap.value)
  const projected = N.varyingProperty('vec4')

  m.vertexNode = N.Fn(() => {
    const p = N.modelWorldMatrix.mul(N.vec4(N.positionGeometry, 1))
    projected.assign(toMirror.mul(p))
    return N.cameraProjectionMatrix.mul(N.cameraViewMatrix).mul(p)
  })()

  // Fast analytic rotated silk-glass temple pond swells + fine capillary shimmer (avoids 9x 3D noise evals).
  const pondGrad = N.Fn(([xz, clk]) => {
    const a1 = xz.x.mul(0.62).add(xz.y.mul(0.48)).add(clk.mul(0.42))
    const a2 = xz.x.mul(-0.95).add(xz.y.mul(0.84)).add(clk.mul(0.68))
    const a3 = xz.x.mul(1.85).sub(xz.y.mul(1.42)).sub(clk.mul(0.95))
    const a4 = xz.x.mul(3.15).add(xz.y.mul(2.45)).add(clk.mul(1.35))
    const gx = N.cos(a1).mul(0.24).sub(N.cos(a2).mul(0.18)).add(N.cos(a3).mul(0.12)).add(N.cos(a4).mul(0.06))
    const gz = N.cos(a1).mul(0.19).add(N.cos(a2).mul(0.16)).sub(N.cos(a3).mul(0.09)).add(N.cos(a4).mul(0.05))
    return N.vec2(gx, gz)
  })

  m.colorNode = N.Fn(() => {
    const p = N.positionWorld.xz
    const eye = N.normalize(N.cameraPosition.sub(N.positionWorld))
    const dist = N.length(N.cameraPosition.sub(N.positionWorld))

    const rippleFade = N.float(1).sub(N.smoothstep(24, 150, dist)).mul(0.55).add(0.45)
    const grad = pondGrad(p, t).mul(0.088).mul(rippleFade)
    const nrm = N.normalize(N.vec3(grad.x.negate(), 1.0, grad.y.negate())).toVar()
    const ndv = N.clamp(N.dot(eye, nrm), 0, 1)
    // Rich lacquer-glass Fresnel (strong mirror reflection across the lotus basin toward the temple).
    const fres = N.float(0.08).add(N.float(0.92).mul(N.pow(N.float(1).sub(ndv), 3.2))).clamp(0, 1).toVar()

    // Subsurface bioluminescent emerald-turquoise depth glow beneath lily pads & pilings (2 fast noise taps).
    const swell = N.mx_noise_float(N.vec2(p.mul(0.22).add(N.vec2(t.mul(0.08), t.mul(0.05))))).toVar()
    const fine = N.mx_noise_float(N.vec2(p.mul(0.78).sub(N.vec2(t.mul(0.14), t.mul(0.1))))).toVar()
    const abyss = N.color(0x010e15)
    const deepTeal = N.color(0x044b52)
    const emerald = N.color(0x11c2a9)
    const aqua = N.color(0x32f5dc)
    const poolMask = N.smoothstep(-0.24, 0.46, swell.mul(0.68).add(fine.mul(0.32)))
    const bioGlow = N.smoothstep(0.14, 0.68, fine.mul(0.68).add(swell.mul(0.32))).mul(poolMask)
    const glint = N.smoothstep(0.52, 0.86, fine).mul(poolMask)
    const waterBody = N.mix(abyss, deepTeal, poolMask.mul(0.9)).toVar()
    waterBody.addAssign(emerald.mul(bioGlow.mul(0.82)))
    waterBody.addAssign(aqua.mul(glint.mul(0.34)))

    // Soft glowing turquoise caustic collar hugging the bridge pilings & temple foundation edge.
    const nearBridge = N.exp(N.pow(N.max(0, N.abs(p.y.sub(6)).sub(5.1)), 2).div(-5.5)).mul(
      N.smoothstep(-146, -138, p.x).mul(N.float(1).sub(N.smoothstep(-102, -92, p.x))),
    )
    const nearTemple = N.exp(N.pow(p.x.add(143).div(9.5), 2).negate())
    waterBody.addAssign(
      N.color(0x0d9d9c).mul(nearBridge.mul(0.24).add(nearTemple.mul(0.28))).mul(fine.mul(0.35).add(0.65)),
    )

    // Crisp 5-tap HDR planar reflection of Doma's real twin-tower palace, staircase & lotuses!
    const distScale = N.mix(N.float(0.036), N.float(0.016), N.smoothstep(18, 120, dist))
    const stBase = N.vec2(0.5).add(N.vec2(0.5).mul(projected.xy).div(N.max(0.001, projected.w)))
    const st = stBase.add(nrm.xz.mul(distScale)).toVar()
    const tap = N.float(0.0012).add(N.float(0.0016).mul(N.smoothstep(0.02, 0.25, N.length(nrm.xz))))
    const sampleUV = (uv) => N.vec2(N.clamp(uv.x, 0.002, 0.998), N.sub(1.0, N.clamp(uv.y, 0.002, 0.998)))
    const refl = mirrorMap
      .sample(sampleUV(st))
      .rgb.mul(0.48)
      .add(mirrorMap.sample(sampleUV(st.add(N.vec2(tap, 0)))).rgb.mul(0.13))
      .add(mirrorMap.sample(sampleUV(st.sub(N.vec2(tap, 0)))).rgb.mul(0.13))
      .add(mirrorMap.sample(sampleUV(st.add(N.vec2(0, tap)))).rgb.mul(0.13))
      .add(mirrorMap.sample(sampleUV(st.sub(N.vec2(0, tap)))).rgb.mul(0.13))
      .toVar()
    const valid = N.smoothstep(0.0, 0.04, N.min(N.min(st.x, st.y), N.min(N.sub(1, st.x), N.sub(1, st.y))))
      .mul(mirroring)

    // Keep fallback subtle glowing stair reflection strictly for pixels off-screen or before first pass.
    const zOff = p.y.sub(6)
    const run = p.x.add(144)
    const reach = N.smoothstep(-6, 4, run).mul(N.exp(run.max(0).div(-48)))
    const fallback = waterBody
      .add(N.vec3(1.15, 0.4, 0.08).mul(N.exp(zOff.mul(zOff).div(-28))).mul(reach).mul(0.55))

    const realRefl = N.mix(fallback, refl, valid)
    // Preserve vivid emerald bioluminescent glow beneath the crisp crimson/gold palace reflection.
    const reflBlend = N.clamp(fres.mul(0.76).add(0.18), 0.18, 0.80)
    const col = N.mix(waterBody, realRefl, reflBlend)
      .add(emerald.mul(bioGlow.mul(0.36)))
      .add(aqua.mul(glint.mul(0.22)))
      .toVar()

    // Crisp warm lantern specular sparkles from Doma's glowing crimson stair across gentle ripples.
    const stairDir = N.normalize(N.vec3(-148, 12, 6).sub(N.positionWorld))
    const halfStair = N.normalize(eye.add(stairDir))
    const spec = N.pow(N.max(0, N.dot(nrm, halfStair)), 160.0).mul(1.25)
    col.addAssign(N.vec3(1.0, 0.62, 0.24).mul(spec).mul(reach.mul(0.75).add(0.15)))

    return N.vec4(col, 1)
  })()
  return m
}

/**
 * Oiled boards that mirror the lamps. Every near lamp draws a long soft streak
 * toward the eye, broken up by the grain, as it does on a real polished floor.
 * `list` holds x, y, z and strength per lamp.
 */
export function polish(list) {
  const m = new T.MeshStandardNodeMaterial({ roughness: 0.5 })
  const lampsNear = N.uniformArray(list, 'vec4')
  const w = N.positionWorld
  // Grain runs along the plank. `uv` is in metres.
  const g = N.uv()
  const fine = N.smoothstep(24, 5, N.positionView.length())
  const grain = N.mx_noise_float(N.vec2(g.x.mul(0.9), g.y.mul(26))).mul(fine)
  const broad = N.mx_noise_float(N.vec2(g.x.mul(0.35), g.y.mul(3.4)))
  m.colorNode = N.vec4(
    N.attribute('color', 'vec3').mul(grain.mul(0.3).add(broad.mul(0.22)).add(0.9)),
    1,
  )
  const bounce = N.diffuseColor.rgb.mul(glow(list.slice(0, 6)))
  const streaks = N.Fn(() => {
    const ray = w.sub(N.cameraPosition).toVar()
    const flat = N.length(ray.xz).max(0.001).toVar()
    const way = ray.xz.div(flat).toVar()
    const climb = ray.y.negate().max(0.02).div(flat).toVar()
    const sum = N.float(0).toVar()
    N.Loop(list.length, ({ i }) => {
      const lamp = lampsNear.element(i)
      const d = lamp.xyz.sub(w).toVar()
      const along = N.dot(d.xz, way).toVar()
      const side = d.x.mul(way.y).sub(d.z.mul(way.x)).add(grain.mul(0.34))
      const miss = d.y.sub(along.mul(climb))
      const streak = N.exp(side.mul(side).mul(-7)).mul(N.exp(miss.mul(miss).mul(-0.55)))
      sum.addAssign(streak.mul(N.step(0, along)).mul(lamp.w))
    })
    // Low angles mirror more.
    const shine = N.float(1)
      .sub(climb.div(N.sqrt(climb.mul(climb).add(1))))
      .pow(2)
    const top = N.step(0.9, N.normalWorld.y)
    return N.vec3(1, 0.62, 0.27).mul(sum.min(1.1)).mul(shine.mul(0.8).add(0.02)).mul(top)
  })()
  m.emissiveNode = streaks.add(bounce)
  return m
}

/** Far halls. Their own screens light the galleries, so nothing is lit twice. */
export function hall() {
  const m = new T.MeshLambertNodeMaterial()
  const paint = N.attribute('color', 'vec3')
  // Floors catch the most light and the undersides almost none.
  const up = N.normalWorld.y.mul(0.5).add(0.5)
  m.colorNode = N.vec4(paint, 1)
  m.emissiveNode = paint.mul(N.vec3(0.5, 0.27, 0.13)).mul(up.mul(up).mul(1.5).add(0.45))
  return m
}

/** The dark on all sides: brown black with lamp haze, and no horizon. */
export function mist(night, tide) {
  const m = new T.MeshBasicNodeMaterial({ side: T.BackSide, depthWrite: false, fog: false })
  const n = N.reference('value', 'float', night)
  const d = N.normalize(N.positionLocal)
  const h = d.y
  const smoke = N.mx_noise_float(d.mul(N.vec3(4, 9, 4)))
    .mul(0.5)
    .add(0.5)
  const level = N.smoothstep(0.8, 0, N.abs(h.add(0.06)))
  const west = N.smoothstep(0.05, -0.82, d.x)
    .mul(N.smoothstep(0.65, -0.05, h))
    .mul(N.reference('value', 'float', tide))
  const horizonBand = N.smoothstep(0.24, -0.04, N.abs(h.sub(0.04)))
  const day = N.color(0x030205)
    .add(N.color(0x3a1c0c).mul(level).mul(smoke).mul(0.1))
    .add(N.color(0x0c6378).mul(west).mul(horizonBand.mul(1.25).add(0.35)).mul(smoke.mul(0.38).add(0.65)))
    .add(N.color(0x16a8c0).mul(west).mul(horizonBand.pow(2.4)).mul(0.55))
    .toVar()
  m.colorNode = N.vec4(N.mix(day, day.mul(0.6), n), 1)
  return m
}
