import * as T from 'three/webgpu'
import {
  abs,
  atan,
  attribute,
  cameraPosition,
  cameraWorldMatrix,
  cos,
  cross,
  float,
  floor,
  fract,
  hash,
  mix,
  mx_noise_float,
  mx_worley_noise_vec2,
  normalWorld,
  normalize,
  positionGeometry,
  positionLocal,
  positionWorld,
  pow as power,
  sin,
  smoothstep,
  time,
  uniform,
  uv,
  vec3,
  vec4,
} from 'three/tsl'

// Every attack is made of these surfaces. One material serves any number of
// objects: each object carries its own numbers in `userData.fx`, so nothing
// compiles while a fight is running.
export const gain = uniform(1)
const own = (key) => uniform(0).onObjectUpdate(({ object }) => object.userData.fx[key])
const ownColor = (key) =>
  uniform(new T.Color()).onObjectUpdate(({ object }, self) => {
    self.value.copy(object.userData.fx[key])
  })
export const defaults = () => ({
  k: 0,
  alpha: 1,
  size: 1,
  spread: 1,
  rise: 0,
  drop: 0,
  inward: 0,
  len: 1,
  wide: 0.05,
  sway: 0.3,
  fan: 0,
  seed: 0,
  hollow: 0,
  spin: 4,
  hot: 0.5,
  core: 0,
  tone: new T.Color(1, 1, 1),
  edge: new T.Color(1, 1, 1),
})

function lit(additive = true) {
  const m = new T.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: additive ? T.AdditiveBlending : T.NormalBlending,
    toneMapped: false,
  })
  m.fog = false
  return m
}
const inv = (n) => float(1).sub(n)
// With several samples per pixel, uv runs a little past its edge. A power of
// that negative sliver is not a number, and the bloom spreads it over the screen.
const pow = (n, e) => power(n.max(0), e)
const facing = () => abs(normalWorld.dot(normalize(cameraPosition.sub(positionWorld))))
const axis = (x, y, z) => cameraWorldMatrix.mul(vec4(x, y, z, 0)).xyz
const bill = (at, size) =>
  at
    .add(axis(1, 0, 0).mul(positionGeometry.x.mul(size)))
    .add(axis(0, 1, 0).mul(positionGeometry.y.mul(size)))
// Particles leave fast and then hang.
const ease = (n) => inv(pow(inv(n), 2.6))
const ball = (seed) => {
  const turn = seed.x.mul(6.2832),
    y = seed.y.mul(2).sub(1),
    flat = inv(y.mul(y)).max(0).sqrt()
  return vec3(cos(turn).mul(flat), y, sin(turn).mul(flat))
}

function glow() {
  const m = lit()
  const r = uv().sub(0.5).length().mul(2)
  const soft = pow(inv(smoothstep(0, 1, r)), 2.2)
  m.colorNode = mix(ownColor('tone'), vec3(1), soft.mul(own('hot'))).mul(1.6)
  m.opacityNode = soft.mul(own('alpha')).mul(gain)
  return m
}
// A dark volume needs ordinary alpha compositing. An additive particle
// cannot occlude the sunlit street behind an absorbing spell.
function eclipse() {
  const m = lit(false)
  m.side = T.FrontSide
  const p = positionGeometry.normalize()
  const rim = pow(inv(facing()), 2.6)
  const texture = mx_noise_float(p.mul(3.7).add(vec3(0, own('k').mul(2), own('seed'))))
  const swirl = atan(p.y, p.x).mul(7).add(p.z.mul(12)).add(texture.mul(2.4)).add(own('k').mul(own('spin')))
  const lines = pow(cos(swirl).mul(0.5).add(0.5), 7)
  const band = rim.mul(1.56).add(lines.mul(0.13).mul(rim.add(0.35)))
  m.colorNode = mix(ownColor('edge'), ownColor('tone').mul(1.8), band.min(1))
  m.opacityNode = own('alpha').mul(lines.mul(0.11).add(0.85))
  return m
}
// A large charged sphere needs its own silhouette over a midday sky.
// Vary the density along two winding bands and shade the limb before glow.
function plasma() {
  const m = lit(false)
  m.side = T.FrontSide
  const p = positionGeometry.normalize()
  const t = own('k').mul(own('spin'))
  const cloud = mx_noise_float(p.mul(4.3).add(vec3(t.mul(0.53), 0, t.negate())))
  const phase = atan(p.z, p.x).mul(4).add(cloud.mul(1.54)).sub(t)
  const current = pow(sin(phase.add(p.y.mul(11))).mul(0.5).add(0.5), 7)
  const streak = pow(cos(phase.sub(p.y.mul(14)).add(t.mul(1.4))).mul(0.5).add(0.5), 15)
  const rim = pow(inv(facing()), 3)
  const center = facing().mul(facing())
  const wisps = current.mul(0.52).add(streak.mul(0.38)).add(center.mul(0.73))
  const base = ownColor('tone').mul(cloud.mul(0.36).add(0.72))
  const core = ownColor('edge').mul(gain.mul(0.57).add(0.64))
  m.colorNode = mix(base, core, wisps.min(1)).add(ownColor('tone').mul(rim).mul(1.7))
  m.opacityNode = own('alpha').mul(smoothstep(0.03, 0.17, facing()))
  return m
}
// View the inside of the sphere. The far hemisphere eclipses distant scenery
// while the depth buffer keeps the caster, nearby people and props in front.
function expanse() {
  const m = lit(false)
  m.side = T.BackSide
  const p = positionGeometry.normalize()
  const k = own('k')
  const d = p.xy.length()
  const azimuth = atan(p.y, p.x)
  const bend = cos(azimuth.mul(3).add(k.mul(4))).mul(0.047)
  const lane = d.add(bend).add(p.y.mul(0.13))
  const light = abs(lane.sub(0.41)).mul(10).oneMinus().max(0)
  const cloud = mx_noise_float(p.mul(3.1).add(vec3(k, 0, k.mul(-2))))
  const ring = abs(sin(lane.mul(29).sub(cloud.mul(4)).sub(k.mul(9))))
  const lobe = pow(ring, 9).mul(0.35).add(0.17).mul(smoothstep(0.26, 0.46, d))
  const dust = sin(azimuth.mul(124).add(cloud.mul(8))).mul(0.33).add(0.65)
  const gas = light.mul(light).add(lobe.mul(dust).mul(cloud.mul(0.63).add(0.5)))
  const sky = uv().mul(150).add(vec3(k.mul(2), 0, 0).xy)
  const key = floor(sky)
  const seed = hash(key.x.add(key.y.mul(193)))
  const star = smoothstep(0.87, 1, seed).mul(inv(smoothstep(0, 0.21, fract(sky).sub(0.5).length())))
  const event = smoothstep(0.28, 0.335, lane)
  const glow = ownColor('tone').mul(gas.mul(2.21)).add(star.mul(1.93))
  m.colorNode = ownColor('edge').add(glow.mul(event).mul(gain))
  m.opacityNode = own('alpha')
  return m
}

function orb() {
  const m = lit()
  const k = own('k')
  const p = positionGeometry.normalize()
  const twist = atan(p.z, p.x)
    .add(p.y.mul(3.4))
    .add(time.mul(own('spin')))
  const lines = pow(sin(twist.mul(5)).mul(0.5).add(0.5), 5).add(
    pow(
      sin(twist.mul(-3).add(p.y.mul(9)))
        .mul(0.5)
        .add(0.5),
      7,
    ),
  )
  const rim = pow(inv(facing()), 2)
  const cloud = mx_noise_float(p.mul(3).add(vec3(0, time.mul(1.7), k)))
    .mul(0.5)
    .add(0.5)
  const core = pow(facing(), 2.4).mul(inv(own('hollow')))
  m.colorNode = mix(
    ownColor('tone'),
    ownColor('edge'),
    lines.mul(0.7).add(core.mul(own('hot'))),
  ).mul(1.7)
  m.opacityNode = rim
    .mul(0.85)
    .add(lines.mul(0.42).mul(cloud.add(0.4)))
    .add(core.mul(0.8))
    .mul(own('alpha'))
    .mul(gain)
    .min(1)
  return m
}
// A wave that runs over the ground.
function ring() {
  const m = lit()
  const r = uv().sub(0.5).length().mul(2)
  const k = own('k')
  const grain = mx_noise_float(vec3(uv().mul(14), k.mul(2))).mul(0.06)
  const wave = r.add(grain).sub(k.mul(0.9))
  const band = smoothstep(-0.2, 0, wave).mul(inv(smoothstep(0, 0.05, wave)))
  m.colorNode = mix(ownColor('tone'), vec3(1), pow(band, 3).mul(0.7)).mul(1.5)
  m.opacityNode = band
    .add(inv(smoothstep(0, 0.75, r)).mul(0.2))
    .mul(pow(inv(k), 1.3))
    .mul(own('alpha'))
    .mul(gain)
  return m
}
// A blade's trail, drawn along uv.x with the cutting edge at uv.y = 1.
function slash() {
  const m = lit()
  // Seen edge-on, uv runs far past the trail. Unclamped, the ninth power below
  // turned that into a brightness the bloom painted magenta.
  const { x: along, y: across } = uv().clamp(0, 1)
  const k = own('k')
  const head = k.mul(1.7)
  const tail = smoothstep(head.sub(0.75), head, along).mul(
    inv(smoothstep(head, head.add(0.02), along)),
  )
  const streaks = mx_noise_float(vec3(across.mul(22), along.mul(2), own('seed')))
    .mul(0.5)
    .add(0.6)
  const edge = pow(across, 2.6)
  const ends = smoothstep(0, 0.1, along).mul(inv(smoothstep(0.93, 1, along)))
  m.colorNode = mix(ownColor('tone'), vec3(1), pow(across, 9).mul(0.9)).mul(1.8)
  m.opacityNode = edge.mul(streaks).mul(tail).mul(ends).mul(own('alpha')).mul(gain).min(1)
  return m
}
// A travelling cut keeps its whole edge. Unlike a short melee trail it
// must retain a clear silhouette over the sky until the impact frame.
function waveBlade() {
  const m = lit(false)
  const p = uv().clamp(0, 1)
  const t = own('k')
  const streak = mx_noise_float(vec3(p.x.mul(5), p.y.mul(12).sub(t.mul(6)), own('seed')))
  const line = smoothstep(0.78, 0.92, p.y)
  const edge = smoothstep(0.94, 0.99, p.y)
  const trail = smoothstep(0.07, 0.64, p.y.add(streak.mul(0.37)))
  const core = mix(ownColor('tone').mul(0.33), ownColor('tone'), p.y.add(streak.mul(0.23)).clamp(0, 1))
  const lip = mix(ownColor('edge').mul(gain.add(0.71)), ownColor('tone'), edge)
  m.colorNode = mix(core, lip, line)
  const ends = smoothstep(0, 0.1, p.x).mul(inv(smoothstep(0.9, 1, p.x)))
  m.opacityNode = trail.mul(ends).mul(own('alpha')).mul(p.y.mul(0.6).add(0.4))
  return m
}
// Jagged lightning. `fan` 0 runs along +z, 1 bursts out in every direction.
function bolt() {
  const m = lit()
  const seed = attribute('seed', 'vec3')
  const beat = floor(time.mul(22).add(seed.x.mul(7)))
  const u = positionGeometry.x,
    len = own('len')
  const joints = 9
  const at = (i, salt) =>
    hash(i.add(seed.y.mul(97)).add(beat.mul(13.7)).add(salt).add(own('seed').mul(31))).sub(0.5)
  const kink = (salt) => {
    const i = floor(u.mul(joints))
    return mix(at(i, salt), at(i.add(1), salt), fract(u.mul(joints)))
  }
  const way = normalize(
    mix(vec3(0, 0, 1), ball(vec3(fract(seed.x.add(beat.mul(0.377))), seed.y, 0)), own('fan')),
  )
  const a = normalize(cross(way, vec3(0.31, 0.9, 0.2))),
    b = cross(way, a)
  const pinned = sin(u.mul(Math.PI)).max(0).pow(0.6)
  const free = mix(pinned, u, own('fan'))
  const reach = len.mul(mix(float(1), seed.z.mul(0.7).add(0.3), own('fan')))
  const side = mix(a, b, smoothstep(0.49, 0.51, fract(seed.x.mul(5))))
  m.positionNode = way
    .mul(u.mul(reach))
    .add(a.mul(kink(3).mul(own('sway')).mul(free).mul(2)))
    .add(b.mul(kink(11).mul(own('sway')).mul(free).mul(2)))
    .add(side.mul(positionGeometry.y.mul(own('wide')).mul(inv(u.mul(0.55)))))
  const middle = pow(inv(abs(uv().y.sub(0.5)).mul(2)), 1.4)
  m.colorNode = mix(ownColor('tone'), vec3(1), pow(middle, 2)).mul(2.1)
  m.opacityNode = middle
    .mul(smoothstep(0.28, 0.42, hash(beat.add(seed.z.mul(71)))))
    .mul(own('alpha'))
    .mul(gain)
  return m
}
function burst() {
  const m = lit()
  const seed = attribute('seed', 'vec3')
  const k = own('k')
  const loop = fract(k.mul(1.6).add(seed.z))
  const out = mix(ease(k).mul(seed.z.mul(0.75).add(0.25)), inv(loop), own('inward'))
  const turn = own('inward').mul(loop).mul(3)
  const d = ball(vec3(fract(seed.x.add(turn.mul(0.16))), seed.y, 0))
  const at = d
    .mul(out.mul(own('spread')))
    .add(vec3(0, own('rise').mul(ease(k)).sub(own('drop').mul(k).mul(k)), 0))
  const size = own('size')
    .mul(seed.z.mul(0.9).add(0.35))
    .mul(mix(inv(k), sin(loop.mul(Math.PI)), own('inward')))
  // Outgoing sparks begin on a single pixel. Ramp in the size as
  // they separate so the first few frames retain the silhouette.
  const spacing = mix(smoothstep(0, 0.15, k).mul(0.87).add(0.13), float(1), own('inward'))
  m.positionNode = bill(at, size.mul(spacing))
  const r = uv().sub(0.5).length().mul(2)
  const spot = pow(inv(smoothstep(0, 1, r)), 1.8)
  m.colorNode = mix(ownColor('tone'), vec3(1), spot.mul(0.75)).mul(1.8)
  m.opacityNode = spot.mul(own('alpha')).mul(gain).mul(spacing)
  return m
}
// Rising fire. The dark version covers what is behind it.
function flame(dark) {
  const m = lit(!dark)
  const seed = attribute('seed', 'vec3')
  const life = fract(time.mul(seed.y.mul(0.5).add(0.85)).add(seed.x))
  const turn = seed.x.mul(39),
    r = seed.z
      .sqrt()
      .mul(own('spread'))
      .mul(inv(life.mul(0.45)))
  const size = own('size')
    .mul(seed.y.mul(0.6).add(0.7))
    .mul(sin(life.mul(0.86).add(0.14).mul(Math.PI)))
  const at = vec3(
    cos(turn).mul(r),
    life.mul(own('rise')).mul(seed.y.mul(0.6).add(0.5)).add(size.mul(0.3)),
    sin(turn).mul(r),
  )
  m.positionNode = bill(at, size)
  const p = uv().sub(0.5).mul(2)
  const torn = mx_noise_float(
    vec3(p.x.mul(1.7), p.y.mul(1.2).sub(time.mul(2.6)), seed.x.mul(40)),
  ).mul(0.62)
  const body = inv(smoothstep(0.25, 0.95, p.length().add(torn)))
  const heat = body.mul(inv(life.mul(0.8)))
  m.colorNode = dark
    ? // Black to the edge, with only a thin violet rim to read against the night.
      mix(ownColor('tone').mul(0.9), vec3(0.006, 0.002, 0.012), smoothstep(0.03, 0.24, heat))
    : mix(ownColor('tone'), ownColor('edge'), pow(heat, 1.5)).mul(1.7)
  m.opacityNode = body
    .mul(inv(pow(life, 3)))
    .mul(own('alpha'))
    .mul(dark ? 0.96 : 0.62)
  return m
}
function column() {
  const m = lit()
  const up = uv().y
  const streak = mx_noise_float(vec3(uv().x.mul(26), up.mul(1.4).sub(time.mul(3)), own('seed')))
    .mul(0.5)
    .add(0.5)
  m.colorNode = mix(ownColor('tone'), vec3(1), streak.mul(own('hot'))).mul(1.6)
  m.opacityNode = pow(inv(up), 1.5).mul(streak.add(0.25)).mul(own('alpha')).mul(gain)
  return m
}
// Broken ground, with light in the cracks while it is fresh.
function crack() {
  const m = lit(false)
  const p = uv().sub(0.5).mul(2)
  const r = p.length()
  const cell = mx_worley_noise_vec2(vec3(p.mul(3.1), own('seed')))
  const line = inv(smoothstep(0.015, 0.1, cell.y.sub(cell.x)))
  const reach = own('k')
  const inside = inv(smoothstep(reach.mul(0.55), reach, r.add(cell.x.mul(0.22))))
  m.colorNode = mix(vec3(0.035, 0.026, 0.024), ownColor('tone').mul(2.2), own('hot'))
  m.opacityNode = line
    .mul(0.95)
    .add(inv(smoothstep(0, 0.45, r)).mul(0.4))
    .mul(inside)
    .mul(own('alpha'))
  m.polygonOffset = true
  m.polygonOffsetFactor = -3
  m.polygonOffsetUnits = -3
  return m
}
// Kamui: space folding into one point.
function swirl() {
  const m = lit(false)
  const p = uv().sub(0.5).mul(2)
  const r = p.length()
  const turn = atan(p.y, p.x)
    .add(own('k').mul(7).div(r.add(0.16)))
    .sub(time.mul(5))
  const arms = sin(turn.mul(3)).mul(0.5).add(0.5)
  const rim = smoothstep(0.55, 0.9, arms)
  m.colorNode = mix(vec3(0.006, 0.006, 0.02), ownColor('tone').mul(1.5), rim.mul(inv(r)).mul(1.5))
  m.opacityNode = inv(smoothstep(0.45, 1, r.add(arms.mul(0.25))))
    .mul(own('alpha'))
    .mul(0.97)
  return m
}
// A body that swims along its own length: water, lightning or spirit light.
function serpent(additive) {
  const m = lit(additive)
  const u = attribute('along', 'float')
  const len = own('len')
  const phase = u.mul(7.5).sub(time.mul(7))
  const loose = smoothstep(0, 0.25, inv(u)).mul(own('sway'))
  const center = vec3(sin(phase).mul(loose), cos(phase.mul(0.8)).mul(loose).mul(0.75), u.mul(len))
  const grown = smoothstep(0, 0.12, own('k').sub(inv(u)).add(0.12))
  m.positionNode = center.add(positionGeometry.mul(own('size')).mul(grown))
  const scales = pow(
    sin(u.mul(170).add(uv().x.mul(38)))
      .mul(0.5)
      .add(0.5),
    2,
  )
  const foam = mx_noise_float(vec3(uv().x.mul(9), u.mul(30).sub(time.mul(4)), 0))
    .mul(0.5)
    .add(0.5)
  const rim = pow(inv(facing()), 1.6)
  m.colorNode = mix(
    ownColor('tone'),
    ownColor('edge'),
    rim.mul(0.75).add(scales.mul(0.3)).add(pow(foam, 3).mul(0.7)).min(1),
  ).mul(additive ? 1.5 : 1.05)
  m.opacityNode = (additive ? rim.mul(0.7).add(scales.mul(0.35)).add(0.18) : rim.mul(0.2).add(0.8))
    .mul(own('alpha'))
    .min(1)
  if (!additive) m.depthWrite = true
  return m
}
function flock() {
  const m = new T.MeshBasicNodeMaterial({ side: T.DoubleSide, transparent: true })
  const seed = attribute('seed', 'vec3')
  const k = own('k')
  const go = smoothstep(0, 1, k.mul(1.5).sub(seed.x.mul(0.5)))
  const turn = seed.y.mul(6.283).add(k.mul(seed.z.mul(5).add(4)))
  const wide = own('spread')
    .mul(seed.z.mul(0.8).add(0.3))
    .mul(sin(go.mul(Math.PI)).mul(0.8).add(own('inward')).add(0.12))
  const at = vec3(
    cos(turn).mul(wide),
    sin(turn).mul(wide).mul(0.6).add(own('rise').mul(k)),
    go.mul(own('len')),
  )
  const flap = sin(time.mul(26).add(seed.x.mul(50))).mul(0.75)
  const wing = abs(positionGeometry.x)
  const p = vec3(
    positionGeometry.x.mul(cos(flap)),
    positionGeometry.y.add(wing.mul(sin(flap))),
    positionGeometry.z,
  )
  const lean = turn.mul(own('inward'))
  const size = own('size').mul(seed.z.mul(0.5).add(0.7))
  m.positionNode = at.add(
    vec3(
      p.x.mul(cos(lean)).add(p.z.mul(sin(lean))),
      p.y,
      p.z.mul(cos(lean)).sub(p.x.mul(sin(lean))),
    ).mul(size),
  )
  m.colorNode = mix(
    vec3(0.012, 0.008, 0.018),
    ownColor('tone'),
    smoothstep(0.75, 1, wing).mul(0.35),
  )
  m.opacityNode = own('alpha')
  return m
}
// Tumbling pieces that the light of the realm falls on.
function chips() {
  const m = new T.MeshLambertNodeMaterial({ side: T.DoubleSide, transparent: true })
  const seed = attribute('seed', 'vec3')
  const k = own('k')
  const turn = seed.x.mul(6.2832)
  const out = ease(k).mul(own('spread')).mul(seed.z.mul(0.8).add(0.2))
  const up = own('rise').mul(seed.y.mul(0.8).add(0.35)).mul(k).sub(own('drop').mul(k).mul(k))
  const flutter = sin(k.mul(11).add(seed.y.mul(20))).mul(own('sway'))
  const at = vec3(cos(turn).mul(out).add(flutter), up.max(0.03), sin(turn).mul(out).sub(flutter))
  const spin = k.mul(own('spin')).mul(seed.y.add(0.4)).add(seed.x.mul(20))
  const around = normalize(vec3(seed.x.sub(0.5), 0.4, seed.y.sub(0.5)))
  const p = positionGeometry
  const turned = p
    .mul(cos(spin))
    .add(cross(around, p).mul(sin(spin)))
    .add(around.mul(around.dot(p)).mul(inv(cos(spin))))
  const size = own('size')
    .mul(seed.z.mul(0.9).add(0.4))
    .mul(inv(smoothstep(0.75, 1, k)))
  m.positionNode = at.add(turned.mul(size))
  m.colorNode = mix(ownColor('tone'), ownColor('edge'), seed.y)
  m.emissiveNode = ownColor('tone').mul(own('hot'))
  m.opacityNode = own('alpha')
  return m
}
// Swarms must flow as a ribbon even when the origin moves. One seeded
// geometry carries hundreds of separately tumbling slivers in local +Z.
function streamers() {
  const m = lit(false)
  const seed = attribute('seed', 'vec3')
  const t = own('k')
  const u = fract(seed.x.add(t.mul(1.51)))
  const phase = seed.z.mul(6.2832).add(t.mul(own('spin'))).add(u.mul(5))
  const arc = sin(u.mul(Math.PI)).max(0)
  const radius = seed.y.mul(0.57).add(0.16).mul(own('spread')).mul(arc.add(0.17))
  const x = cos(phase).mul(radius).add(sin(u.mul(6.2832)).mul(own('sway')))
  const y = sin(phase).mul(radius).add(arc.mul(own('rise')))
  const z = u.mul(own('len'))
  const turn = seed.x.mul(5.8).add(seed.z.mul(7.4)).add(t.mul(29))
  const p = positionGeometry
  const axis = normalize(vec3(seed.x, 0.28, seed.z.sub(0.8)))
  const chip = p.mul(cos(turn)).add(cross(axis, p).mul(sin(turn)))
    .add(axis.mul(axis.dot(p)).mul(inv(cos(turn))))
  m.positionNode = vec3(x, y, z).add(chip.mul(own('size')).mul(seed.y.mul(0.72).add(0.63)))
  const sparkle = pow(sin(turn).mul(0.5).add(0.5), 17).mul(gain)
  m.colorNode = mix(ownColor('tone'), ownColor('edge'), seed.z).mul(sparkle.add(0.83))
  m.opacityNode = own('alpha').mul(smoothstep(0, 0.27, arc))
  return m
}

function crystal() {
  const m = new T.MeshLambertNodeMaterial({ transparent: true, flatShading: true })
  const grow = own('k')
  m.positionNode = positionLocal.mul(vec3(grow.mul(0.4).add(0.6), grow, grow.mul(0.4).add(0.6)))
  const rim = pow(inv(facing()), 1.5)
  const vein = pow(
    mx_noise_float(positionWorld.mul(vec3(5, 1.6, 5)))
      .mul(0.5)
      .add(0.5),
    3,
  )
  m.colorNode = mix(ownColor('tone'), vec3(1), vein.mul(0.6))
  m.emissiveNode = ownColor('tone').mul(rim.mul(1.1).add(0.22))
  m.opacityNode = rim.mul(0.35).add(0.62).mul(own('alpha'))
  return m
}
// Solid spirit light: blades, wings and armour.
function spirit() {
  const m = lit(false)
  const rim = pow(inv(facing()), 1.3)
  const drift = mx_noise_float(positionWorld.mul(2.6).sub(vec3(0, time.mul(2.4), 0)))
    .mul(0.5)
    .add(0.5)
  m.colorNode = mix(ownColor('tone'), ownColor('edge'), rim.mul(0.7).add(pow(drift, 3))).mul(1.35)
  m.opacityNode = rim.mul(0.5).add(drift.mul(0.4)).add(0.2).mul(own('alpha')).min(1)
  return m
}
function rock() {
  const m = new T.MeshLambertNodeMaterial({ flatShading: true })
  const cell = mx_worley_noise_vec2(positionGeometry.mul(2.4))
  const seam = inv(smoothstep(0.02, 0.16, cell.y.sub(cell.x)))
  // Without heat it is plain stone in its own tone.
  m.colorNode = mix(
    ownColor('tone').mul(inv(seam.mul(0.55))),
    vec3(0.13, 0.085, 0.07),
    own('hot').min(1),
  )
  m.emissiveNode = mix(ownColor('tone'), vec3(1, 0.85, 0.4), seam.mul(0.5)).mul(
    seam.mul(2.4).add(0.12).mul(own('hot')),
  )
  return m
}
// The black disc in front of its own light.
function corona() {
  const m = lit(false)
  const p = uv().sub(0.5).mul(2)
  const r = p.length()
  const rays = mx_noise_float(vec3(atan(p.y, p.x).mul(2.6), r.mul(1.2).sub(time.mul(0.9)), 3))
    .mul(0.5)
    .add(0.5)
  const disc = inv(smoothstep(0.385, 0.4, r))
  const light = pow(inv(smoothstep(0.36, 1, r)), 2.2).mul(rays.mul(1.1).add(0.35))
  m.colorNode = mix(mix(ownColor('tone'), vec3(1), light.mul(0.5)).mul(1.9), vec3(0.004), disc)
  m.opacityNode = disc.add(light).min(1).mul(own('alpha'))
  return m
}

const seeded = (geometry, count) => {
  const g = new T.InstancedBufferGeometry().copy(geometry)
  g.instanceCount = count
  // The same seeds on every visit keep captures comparable.
  const seeds = Float32Array.from({ length: count * 3 }, (_, i) => {
    const n = Math.sin(i * 127.1 + 311.7) * 43758.5453
    return n - Math.floor(n)
  })
  g.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 3))
  return g
}
const card = () => new T.PlaneGeometry(1, 1)
const flat = () => new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)

function arc(span, inner = 0.42) {
  const p = [],
    t = [],
    index = []
  for (let i = 0; i <= 48; i++) {
    const u = i / 48,
      a = (u - 0.5) * span
    // The trail is widest in the middle of the swing.
    const near = 1 - (1 - inner) * Math.sin(Math.PI * u) ** 0.7
    for (const [r, v] of [
      [near, 0],
      [1, 1],
    ]) {
      p.push(Math.sin(a) * r, 0, Math.cos(a) * r)
      t.push(u, v)
    }
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(t, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
function strand() {
  const p = [],
    t = [],
    index = []
  for (let i = 0; i <= 27; i++) {
    p.push(i / 27, -1, 0, i / 27, 1, 0)
    t.push(i / 27, 0, i / 27, 1)
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(t, 2))
  g.setIndex(index)
  return g
}
// Join plain shapes into one mesh.
export function weld(list) {
  const p = [],
    n = [],
    t = [],
    index = []
  for (const g of list) {
    const base = p.length / 3
    p.push(...g.attributes.position.array)
    n.push(...g.attributes.normal.array)
    t.push(...g.attributes.uv.array)
    if (g.index) for (const i of g.index.array) index.push(base + i)
    else for (let i = 0; i < g.attributes.position.count; i++) index.push(base + i)
    g.dispose()
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(t, 2))
  g.setIndex(index)
  return g
}
const horn = (r, h, bend) => {
  const g = new T.ConeGeometry(r, h, 8, 5).translate(0, h / 2, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - bend * (p.getY(i) / h) ** 2)
  g.computeVertexNormals()
  return g
}
function dragon() {
  // Body along z from the tail at 0 to the neck at 1, then the head.
  const body = new T.CylinderGeometry(1, 1, 1, 16, 90, true)
    .rotateX(Math.PI / 2)
    .translate(0, 0, 0.5)
  const q = body.attributes.position
  const along = []
  for (let i = 0; i < q.count; i++) {
    const u = q.getZ(i)
    const r = 0.07 + 0.93 * Math.min(1, u * 2.3) ** 0.8 * (1 - 0.22 * u)
    // A row of fins along the back.
    const fin = q.getY(i) > 0.9 ? 1 + 0.45 * Math.abs(Math.sin(u * 70)) : 1
    q.setXYZ(i, q.getX(i) * r, q.getY(i) * r * fin, 0)
    along.push(u)
  }
  body.computeVertexNormals()
  const parts = [
    new T.SphereGeometry(1, 18, 12).scale(0.95, 0.82, 1.25).translate(0, 0.1, 0.5),
    new T.SphereGeometry(1, 14, 10).scale(0.62, 0.36, 1.25).translate(0, 0.2, 1.75),
    new T.SphereGeometry(1, 14, 10).scale(0.5, 0.22, 1.1).rotateX(0.42).translate(0, -0.55, 1.45),
  ]
  for (const s of [-1, 1]) {
    parts.push(
      horn(0.2, 1.7, 0.9)
        .rotateX(-0.9)
        .rotateZ(-s * 0.32)
        .translate(s * 0.45, 0.7, 0.2),
      horn(0.24, 1.2, 0.5)
        .rotateX(-1.5)
        .rotateZ(-s * 0.9)
        .translate(s * 0.8, 0, 0.1),
      horn(0.2, 1, 0.5)
        .rotateX(-1.6)
        .rotateZ(-s * 1.2)
        .translate(s * 0.7, -0.4, 0.3),
      horn(0.06, 2.4, 1.4)
        .rotateX(0.5)
        .rotateZ(-s * 1.2)
        .translate(s * 0.42, 0.2, 2.6),
      new T.SphereGeometry(0.2, 10, 8).translate(s * 0.5, 0.62, 1.05),
    )
    for (let i = 0; i < 3; i++)
      parts.push(
        horn(0.07, 0.32, 0)
          .rotateX(Math.PI)
          .translate(s * (0.42 - i * 0.1), 0.02, 1.7 + i * 0.4),
      )
  }
  const g = weld([body, ...parts])
  while (along.length < g.attributes.position.count) along.push(1)
  g.setAttribute('along', new T.Float32BufferAttribute(along, 1))
  return g
}
function bird(detail = 6) {
  // Wings lie along x, from -1 to 1. The beak points down +z.
  const p = [],
    t = [],
    index = []
  for (const s of [-1, 1])
    for (let i = 0; i <= detail; i++) {
      const u = i / detail
      const k = p.length / 3
      const lead = 0.24 - 0.42 * u * u,
        back = lead - 0.52 * (1 - u) ** 0.6 - 0.12 * (i % 2)
      p.push(s * u, 0, lead, s * u, 0, back)
      t.push(u, 0, u, 1)
      if (i) index.push(k - 2, k - 1, k, k - 1, k + 1, k)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(t, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  const list = [
    g,
    new T.SphereGeometry(1, 8, 6).scale(0.1, 0.1, 0.36),
    new T.SphereGeometry(1, 8, 6).scale(0.09, 0.09, 0.12).translate(0, 0.05, 0.36),
    new T.ConeGeometry(0.04, 0.17, 6).rotateX(Math.PI / 2).translate(0, 0.04, 0.53),
    new T.ConeGeometry(0.17, 0.42, 4)
      .scale(1, 1, 0.14)
      .rotateX(Math.PI / 2)
      .translate(0, 0, -0.44),
  ]
  return weld(list)
}
function petal() {
  const g = new T.CircleGeometry(0.5, 7).scale(0.62, 1, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.35 * p.getY(i) ** 2 - 0.4 * p.getX(i) ** 2)
  g.computeVertexNormals()
  return g
}
const spike = () => {
  const g = weld([
    new T.CylinderGeometry(0.34, 0.42, 0.7, 6).translate(0, 0.35, 0),
    new T.ConeGeometry(0.34, 0.42, 6).translate(0, 0.91, 0),
  ])
  return g
}
function boulder() {
  const g = new T.IcosahedronGeometry(1, 3)
  const p = g.attributes.position
  const v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = Math.sin(v.x * 4.1 + 1) * Math.sin(v.y * 3.7 + 2) * Math.sin(v.z * 4.6)
    v.multiplyScalar(1 + 0.2 * n + 0.08 * Math.sin(v.x * 11) * Math.sin(v.z * 9))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

// kind: [geometry, material]
// A continuous swept cord. Its two attachment points remain fixed while a
// traveling wave tightens along the span. A flat section gives a fabric strip.
// Tapered biological lashes with a ridged edge. The root and the target
// stay fixed, while the bend travels from the shoulder towards the tip.
function tendril() {
  const m = lit(false)
  m.side = T.FrontSide
  const t = positionGeometry.z
  const p = positionGeometry.xy
  const angle = atan(p.y, p.x)
  const roll = own('seed').add(t.mul(own('spin'))).sub(own('k').mul(4))
  const spine = t.mul(66).add(roll).sin()
  const rib = cos(angle.mul(5).add(t.mul(17)))
  const radial = pow(t.oneMinus(), 0.47).mul(spine.mul(0.081).add(rib.mul(0.13)).add(0.98))
  const envelope = sin(t.mul(Math.PI)).max(0)
  const curl = envelope.mul(own('sway'))
  m.positionNode = vec3(
    p.x.mul(own('wide')).mul(radial).add(cos(roll).mul(curl)),
    p.y.mul(own('size')).mul(radial).add(sin(roll).mul(curl)).add(own('rise').mul(envelope)),
    t.mul(own('len')),
  )
  const veins = smoothstep(0.5, 0.97, rib).mul(spine.mul(0.23).add(0.56))
  const shine = veins.add(t.mul(0.24)).add(pow(inv(facing()), 3).mul(0.39))
  m.colorNode = mix(ownColor('edge'), ownColor('tone'), shine.min(1)).mul(1.32)
  m.opacityNode = own('alpha')
  return m
}
function tether() {
  const m = lit(false)
  const t = positionGeometry.z
  const phase = t.mul(own('spin')).add(own('seed')).sub(own('k').mul(5))
  const swell = sin(t.mul(Math.PI)).max(0)
  const envelope = swell.mul(own('sway'))
  const angle = t.mul(own('fan')).add(own('seed'))
  const ray = own('core')
  // Give a moving beam a rounded nose independent of its world length.
  // The energy bands travel down the axis, unlike the bound ends of cloth.
  const length = own('len').max(0.01)
  const cap = own('wide').mul(1.53).div(length).clamp(0.073, 0.38)
  const nose = t.oneMinus().div(cap).clamp(0, 1)
  const flow = sin(t.mul(32).sub(own('k').mul(38)).add(positionGeometry.x.mul(2)))
  const end = inv(nose.oneMinus().pow(2)).max(0.0001).sqrt()
  const girth = mix(float(1), end.mul(flow.mul(0.043).add(0.95)), ray)
  const x = positionGeometry.x.mul(own('wide')).mul(girth)
  const y = positionGeometry.y.mul(own('size')).mul(girth)
  m.positionNode = vec3(
    cos(phase).mul(envelope).add(x.mul(cos(angle))).sub(y.mul(sin(angle))),
    sin(phase).mul(envelope).add(y.mul(cos(angle))).add(x.mul(sin(angle))).add(swell.mul(own('rise'))),
    t.mul(own('len')),
  )
  const strip = smoothstep(0.46, 0.99, abs(positionGeometry.x))
  const light = sin(phase.mul(2)).mul(0.1).add(0.13)
  const energy = flow.mul(0.11).add(inv(nose).mul(0.57))
  const fresnel = pow(inv(facing()), 1.3)
  const lip = mix(strip, fresnel, ray).mul(0.87).add(light)
  m.colorNode = mix(ownColor('tone'), ownColor('edge'), lip.min(1))
    .mul(own('hot').add(0.74).add(energy.mul(ray)))
  m.opacityNode = own('alpha').mul(mix(float(1), gain, ray))
  return m
}

// Layered polar geometry drawn analytically on one plane. The inner spokes
// and rotating marks can be resolved up close without a texture atlas.
// Seven hexagons share one material. Alternate cells in offset columns
// appear on successive beats, giving the shield a readable assembly order.
function honeycomb() {
  const m = lit()
  const p = uv().sub(0.5).mul(4.6)
  const x = p.x, y = p.y
  const grid = (v, w) => {
    const a = abs(v.sub(floor(v.add(0.5)))).mul(3)
    const b = abs(w.sub(floor(w.add(0.5)))).mul(1.73205)
    return b.max(a.mul(0.866025).add(b.mul(0.5)))
  }
  const a = x.div(3), b = y.div(1.73205)
  const d = grid(a, b).min(grid(a.add(0.5), b.add(0.5)))
  const line = smoothstep(0.786, 0.846, d)
  const inner = inv(smoothstep(0.015, 0.065, abs(d.sub(0.68))))
  const light = line.add(inner.mul(0.37)).add(0.115)
  const grow = smoothstep(0, 0.29, own('k')).mul(3.1).sub(p.length())
  m.colorNode = mix(ownColor('tone'), ownColor('edge'), line.mul(0.9)).mul(1.56)
  m.opacityNode = smoothstep(0.04, 0.48, grow).mul(light).mul(own('alpha')).mul(gain)
    .mul(inv(smoothstep(2, 2.29, p.length())))
  return m
}
function sigil() {
  const m = lit()
  const p = uv().sub(0.5).mul(2)
  const r = p.length()
  const angle = atan(p.y, p.x).add(own('seed'))
  const spin = own('k').mul(own('spin'))
  const band = (x, span) => inv(smoothstep(span, span * 1.75, abs(x)))
  const arcs = band(r.sub(0.91), 0.009).add(band(r.sub(0.83), 0.013))
  const notches = smoothstep(0.38, 0.67, cos(angle.mul(42).sub(spin)))
  const glyphs = band(r.sub(0.87), 0.023).mul(notches)
  const spokes = angle.add(spin.mul(0.18)).mul(own('fan'))
  const blade = r.sub(abs(cos(spokes)).mul(0.43).add(0.34))
  const star = band(blade, 0.014).add(band(r.sub(0.31), 0.018))
  const inner = band(r.sub(0.69), 0.01).mul(smoothstep(0.18, 0.43, cos(spokes.add(spin))))
  const intensity = arcs.add(glyphs).add(star).add(inner).min(1)
  m.colorNode = mix(ownColor('tone'), ownColor('edge'), star.mul(0.55)).mul(1.74)
  m.opacityNode = intensity.mul(own('alpha')).mul(gain)
  return m
}

const recipes = {
  tether: [() => new T.CylinderGeometry(1, 1, 1, 10, 40, false).rotateX(Math.PI / 2).translate(0, 0, 0.5), tether],
  // Six tight turns need a denser longitudinal grid than a straight line.
  helix: [() => new T.CylinderGeometry(1, 1, 1, 10, 144, false).rotateX(Math.PI / 2).translate(0, 0, 0.5), 'tether'],
  tendril: ['tether', tendril],
  sigil: [flat, sigil],
  cells: [flat, honeycomb],
  glow: [card, glow],
  orb: [() => new T.SphereGeometry(1, 40, 26), orb],
  eclipse: ['orb', eclipse],
  expanse: ['orb', expanse],
  plasma: ['orb', plasma],
  ring: [flat, ring],
  slash: [() => arc(3.9), slash],
  waveBlade: [() => arc(2.67, 0.38), waveBlade],
  bolt: [() => seeded(strand(), 7), bolt],
  arcs: [() => seeded(strand(), 22), 'bolt'],
  burst: [() => seeded(card(), 60), burst],
  flame: [() => seeded(card(), 46), () => flame(false)],
  blackflame: [() => seeded(card(), 60), () => flame(true)],
  column: [() => new T.CylinderGeometry(1, 1, 1, 36, 1, true).translate(0, 0.5, 0), column],
  crack: [flat, crack],
  swirl: [card, swirl],
  water: [dragon, () => serpent(false)],
  storm: ['water', () => serpent(true)],
  crows: [() => seeded(bird(4), 34), flock],
  petals: [() => seeded(petal(), 90), chips],
  streamers: [() => seeded(petal(), 261), streamers],
  rubble: [() => seeded(new T.IcosahedronGeometry(0.5, 0), 40), 'petals'],
  shards: [() => seeded(new T.OctahedronGeometry(0.5).scale(0.4, 1.3, 0.4), 40), 'petals'],
  crystal: [spike, crystal],
  spirit: [() => bird(12), spirit],
  rock: [boulder, rock],
  corona: [card, corona],
}
export const kinds = Object.keys(recipes)
const geometries = {},
  materials = {}
const geometryOf = (kind) => {
  const make = recipes[kind][0]
  return typeof make === 'string' ? geometryOf(make) : (geometries[kind] ??= make())
}
const materialOf = (kind) => {
  const make = recipes[kind][1]
  return typeof make === 'string' ? materialOf(make) : (materials[kind] ??= make())
}
export function piece(kind, geometry = geometryOf(kind)) {
  const mesh = new T.Mesh(geometry, materialOf(kind))
  mesh.userData.fx = defaults()
  mesh.userData.kind = kind
  mesh.frustumCulled = false
  mesh.renderOrder = materialOf(kind).transparent ? 9 : 0
  return mesh
}
// Shaders belong to the realm's renderer. The next realm builds its own.
export function forget() {
  for (const set of [geometries, materials])
    for (const key of Object.keys(set)) {
      set[key].dispose()
      delete set[key]
    }
}
