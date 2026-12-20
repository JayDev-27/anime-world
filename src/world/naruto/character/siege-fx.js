import * as T from 'three'
import { guardian } from './guardian.js'
import { random } from '../maps/route.js'
import { target } from './duel.js'

const tau = 2 * Math.PI
const glow = (color, opacity = 1) =>
  new T.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
  })
function add(parent, geometry, material) {
  const mesh = new T.Mesh(geometry, material)
  parent.add(mesh)
  return mesh
}
function particles(root, dust) {
  const count = dust ? 36 : 96
  const mat = dust
    ? new T.MeshLambertMaterial({
        color: 0xb8a18a,
        transparent: true,
        depthWrite: false,
        flatShading: true,
      })
    : glow(0xffffff)
  const batch = new T.InstancedMesh(
    dust ? new T.DodecahedronGeometry(1, 0) : new T.OctahedronGeometry(),
    mat,
    count,
  )
  root.add(batch)
  batch.frustumCulled = false
  batch.visible = false
  const obj = new T.Object3D()
  const rng = random(810)
  const seeds = Array.from({ length: count }, () => [
    rng() * tau,
    1.6 + 6 * rng(),
    rng() * 8,
    rng(),
  ])
  let age = 5
  return (dt, e) => {
    if (e) {
      age = 0
      batch.position.set(e.x, 0.17, e.z)
      if (!dust) mat.color.set(e.color)
    }
    age += dt
    const u = age / (dust ? 1.82 : 0.65)
    batch.visible = u < 1
    if (u >= 1) return
    mat.opacity = (1 - u) * (dust ? 0.52 : 1)
    seeds.forEach(([a, v, h, k], i) => {
      const r = dust ? 1 + v * Math.sqrt(u) * 0.69 : v * age
      obj.position.set(
        Math.cos(a) * r,
        dust ? 0.23 + u * h * 0.43 : Math.max(0.03, h * age - 6 * age * age),
        Math.sin(a) * r,
      )
      obj.rotation.set(0, -a, 0)
      if (dust) obj.scale.setScalar((0.45 + k) * (1 + u))
      else obj.scale.set(0.34 * (1 - u), 0.031 + k * 0.04, 0.027)
      obj.updateMatrix()
      batch.setMatrixAt(i, obj.matrix)
    })
    batch.instanceMatrix.needsUpdate = true
  }
}
// World-space tapered ribbons. Bolt branches follow a jittered centre line,
// wind and fire wrap around the hand-to-target vector.
function strands(root, mat) {
  const p = new T.BufferAttribute(new Float32Array(8 * 33 * 6), 3).setUsage(T.DynamicDrawUsage),
    idx = []
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 32; i++) {
      const k = j * 66 + i * 2
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', p)
  geo.setIndex(idx)
  const m = add(root, geo, mat)
  m.frustumCulled = false
  const axis = new T.Vector3(),
    right = new T.Vector3(),
    up = new T.Vector3(),
    v = new T.Vector3()
  return (a, b, t, bolt, size) => {
    m.visible = !!a
    if (!a) return
    axis.subVectors(b, a).normalize()
    right.set(0, 1, 0)
    if (Math.abs(axis.y) > 0.92) right.set(1, 0, 0)
    right.cross(axis).normalize()
    up.crossVectors(axis, right)
    for (let j = 0; j < 8; j++)
      for (let i = 0; i <= 32; i++) {
        const u = i / 32,
          k = 66 * j + i * 2
        const angle = t * 16 + j * 2.4 - u * 10
        const envelope = Math.sin(Math.PI * u)
        const w = (bolt ? (j === 0 ? 0.078 : 0.023) : 0.082) * (0.6 + u) * envelope
        v.lerpVectors(a, b, u)
        if (bolt) {
          // Shared low-frequency bends, independent fractures along each fork.
          const phase = Math.floor(t * 16) * 2.73
          const spread = j === 0 ? 0 : 0.19 + j * 0.041
          const bend = Math.sin(i * 0.42 + phase) * 0.32 + Math.sin(i * 2.49 + phase) * 0.12
          const side = Math.cos(i * 0.34 + phase) * 0.27 + Math.cos(i * 2.77 + phase) * 0.1
          const branch = (Math.sin(i * 0.19 + j) + 0.39 * Math.sin(i * 2.1 + phase + j)) * spread
          v.addScaledVector(right, size * envelope * (bend + branch * Math.cos(j * 2.4)))
          v.addScaledVector(up, size * envelope * (side + branch * Math.sin(j * 2.4)))
        } else {
          const r = size * envelope * (0.46 + 0.068 * j)
          v.addScaledVector(right, Math.cos(angle) * r).addScaledVector(up, Math.sin(angle) * r)
        }
        for (let l = 0; l < 2; l++) {
          const d = l ? w : -w
          p.setXYZ(
            k + l,
            v.x + d * (right.x + up.x),
            v.y + d * (right.y + up.y),
            v.z + d * (right.z + up.z),
          )
        }
      }
    p.needsUpdate = true
  }
}

export function battleFX(root) {
  const beetle = guardian(root, false),
    kite = guardian(root, true)
  const spark = particles(root, false),
    enemy = particles(root, false),
    dust = [particles(root, true), particles(root, true)]
  const sphere = new T.SphereGeometry(1, 24, 16)
  const orb = new T.Group()
  root.add(orb)
  const plasma = glow(0xffffff),
    aura = glow(0xffffff, 0.17)
  add(orb, sphere, glow(0xfff8dd)).scale.setScalar(0.48)
  add(orb, sphere, aura)
  const torus = new T.TorusGeometry(1, 0.027, 6, 48, 5.4)
  const arcs = Array.from({ length: 9 }, () => add(orb, torus, plasma))
  const ribbon = strands(root, plasma)
  const barrier = add(root, sphere, glow(0x5ccaff, 0.1))
  const halo = add(root, torus, glow(0x8fffff, 0.7))
  const fire = add(root, torus, glow(0xff4812))
  const hazard = add(root, new T.RingGeometry(0.93, 1, 64), glow(0xff2d12))
  const fill = add(
    root,
    new T.CircleGeometry(1, 64),
    new T.MeshBasicMaterial({
      color: 0xff2314,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  )
  const ring = add(root, new T.RingGeometry(0.95, 1, 64), glow(0xffc869))
  const shock = add(root, new T.RingGeometry(0.96, 1, 64), glow(0xffffff))
  for (const o of [ring, hazard, fill, shock]) o.rotation.x = -Math.PI / 2
  const cloud = new T.Group()
  root.add(cloud)
  const smoke = new T.MeshLambertMaterial({ color: 0x4a4161, flatShading: true })
  for (let i = 0; i < 15; i++) {
    const m = add(cloud, new T.IcosahedronGeometry(1, 1), smoke)
    m.position.set(Math.cos(i * 2.4) * i * 0.23, Math.sin(i) * 0.46, Math.sin(i * 2.4) * i * 0.23)
    m.scale.set(1.92, 1.1 + Math.sin(i) * 0.37, 1.8)
  }
  const cloudArc = add(cloud, torus, glow(0xbf98ff))
  cloudArc.rotation.x = 1.55
  cloudArc.scale.setScalar(3.5)
  cloudArc.position.y = -1
  const hand = new T.Vector3(),
    end = new T.Vector3(),
    source = new T.Vector3()
  // An animated contact pool keeps the impact legible even over a held backdrop.
  const pool = add(
    root,
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color() }, strength: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 st;
      void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st; uniform vec3 tint;uniform float strength;
      void main(){float light=pow(max(0.,1.-dot(st,st)),3.);
      gl_FragColor=vec4(tint,light*strength);}`,
    }),
  )
  pool.rotation.x = -Math.PI / 2
  const light = new T.PointLight(0xff8833, 0, 10)
  root.add(light)
  const red = glow(0xff3010)
  const wrath = strands(root, red)
  const forks = [strands(root, plasma), strands(root, plasma)]
  const centre = new T.Vector3(),
    destination = new T.Vector3()
  const scorch = add(root, new T.RingGeometry(0.81, 1, 64), glow(0xff4411))
  scorch.rotation.x = -Math.PI / 2
  const pillars = Array.from({ length: 13 }, () =>
    add(
      root,
      new T.ConeGeometry(0.4, 1, 6),
      new T.MeshStandardMaterial({ color: 0x59332a, flatShading: true }),
    ),
  )
  let burst = 3,
    smash = 3
  let session
  return (s, actor, dt) => {
    if (session !== s) {
      session = s
      burst = smash = 3
      spark(3)
      enemy(3)
      dust.forEach((f) => f(3))
    }
    const c = s.cast,
      w = s.warning,
      t = s.time,
      mark = target(s)
    barrier.visible = halo.visible = s.shield > 0
    barrier.position.set(s.player.x, 1 + s.player.y, s.player.z)
    barrier.scale.set(1.12, 1.34, 1.12)
    halo.position.copy(barrier.position)
    halo.rotation.set(1.57, 0.18, t * 3)
    fire.visible = s.scorch > 0 && !s.result
    fire.position.set(s.boss.x, 1 + 0.72 * Math.sin(t * 7), s.boss.z)
    fire.rotation.set(1.57, 0.23, t * 12)
    const hit = s.events.find((e) => e.kind === 'impact'),
      strike = s.events.find((e) => e.kind === 'enemy')
    const rubble = s.events.filter((e) => e.kind === 'collapse')
    if (strike) strike.color = 0xff4825
    spark(dt, hit)
    enemy(dt, strike)
    dust.forEach((f, i) => f(dt, rubble[i]))
    ring.position.set(mark.x, 0.065, mark.z)
    ring.scale.setScalar((mark === s.boss ? 1.22 : 2.95) + 0.09 * Math.sin(t * 5))
    ring.visible = !s.result
    hazard.visible = fill.visible = !!w
    if (w) {
      hazard.position.set(w.x, 0.075, w.z)
      fill.position.copy(hazard.position)
      hazard.scale.setScalar(w.radius)
      fill.scale.setScalar(w.radius * (1 - w.life / w.total))
    }
    if (strike) {
      smash = 0
      source.set(strike.x, 0.1, strike.z)
    }
    smash += dt
    scorch.visible = smash < 0.53
    scorch.position.copy(source)
    scorch.scale.setScalar(0.36 + smash * 7)
    scorch.material.opacity = 1 - smash / 0.53
    forks.forEach((f, i) => {
      const ward = s.wards[i]
      const live = (c?.charged || c?.skill.trait === 'chain') && c.age > c.skill.delay
      f(
        live ? centre.set(s.boss.x, 1.6, s.boss.z) : null,
        destination.set(ward.x, 3, ward.z),
        t,
        true,
        1.2,
      )
    })
    wrath(smash < 0.31 ? end.set(s.boss.x, 2, s.boss.z) : null, source, t, true, 0.67)
    burst += dt
    if (hit) {
      burst = 0
      shock.position.set(hit.x, 0.095, hit.z)
      shock.material.color.set(hit.color)
      shock.userData.earth = hit.trait === 'quake' || hit.i === 3
      shock.userData.size = hit.charged ? 12 : hit.i === 3 ? 10 : 6
    }
    shock.visible = burst < 0.68
    shock.scale.setScalar(shock.userData.size * Math.sqrt(burst + 0.01) || 1)
    shock.material.opacity = 1 - burst / 0.68
    pillars.forEach((m, i) => {
      m.visible = !!shock.userData.earth && burst < 0.76
      if (!m.visible) return
      const a = i * 2.4
      m.position.copy(shock.position)
      m.position.x += Math.cos(a) * 2.6
      m.position.z += Math.sin(a) * 2.6
      m.scale.y = (2.5 + Math.sin(i)) * Math.sin((Math.PI * burst) / 0.76)
      m.rotation.set(Math.sin(a) * 0.65, 0, -Math.cos(a) * 0.65)
    })
    cloud.visible = s.cloud > 0
    cloud.position.set(s.boss.x, 6.4, s.boss.z)
    cloud.scale.setScalar(Math.min(1, s.cloud * 2))
    cloud.rotation.y = t * 0.37
    const summon = c?.i === 3 ? c : null
    beetle(summon?.skill.name === 'Scarab' ? summon : null)
    kite(summon?.skill.name === 'Kite' ? summon : null)
    orb.visible = !!c && !c.landed
    light.intensity = burst < 0.41 ? 75 * (1 - burst / 0.41) : 0
    pool.visible = orb.visible || light.intensity > 0
    const floorGlow = (pos, color, strength, width) => {
      pool.position.set(pos.x, 0.045, pos.z)
      pool.scale.setScalar(width)
      pool.material.uniforms.tint.value.copy(color)
      pool.material.uniforms.strength.value = strength
    }
    if (!orb.visible) {
      ribbon(null)
      if (light.intensity) {
        light.position.copy(shock.position)
        light.position.y = 1.8
        floorGlow(light.position, shock.material.color, light.intensity * 0.009, 7 + burst * 10)
      }
      return
    }
    const bolt = c.i === 2 || ['chain', 'arc'].includes(c.skill.trait)
    const u = T.MathUtils.clamp((c.age - c.skill.delay) / c.skill.flight, 0, 1)
    const charge = Math.min(1, c.age / c.skill.delay)
    const elbow = actor.rig.limbs.find((l) => l.s < 0).elbow
    hand.set(0, -0.46, 0)
    root.worldToLocal(elbow.localToWorld(hand))
    if (!c.start || u === 0) c.start = hand.clone()
    hand.copy(c.start)
    end.set(c.aim.x, c.aim === s.boss ? 1.3 : 2.6, c.aim.z)
    if (bolt && u > 0) {
      hand.copy(end)
      hand.y = 9
    }
    orb.position.lerpVectors(hand, end, u)
    orb.position.y += Math.sin(Math.PI * u) * (summon ? 4 : bolt ? 0 : 1.4)
    orb.scale.setScalar(charge * (summon ? 0.38 : c.i === 1 ? 0.98 : 0.62) * (1 + u * 0.45))
    light.position.copy(orb.position)
    light.color.set(c.skill.color)
    light.intensity = charge * 16
    floorGlow(light.position, light.color, (0.37 * charge) / Math.max(1, orb.position.y * 0.6), 5.8)
    plasma.color.copy(light.color)
    aura.color.copy(light.color)
    arcs.forEach((m, i) => m.rotation.set(i + t * 5, i * 2.1, t * 11 + i))
    ribbon(u > 0 ? hand : null, bolt ? end : orb.position, t, bolt, c.charged ? 1.85 : 0.74)
  }
}
