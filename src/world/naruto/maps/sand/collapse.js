import * as T from 'three'
import { random } from '../route.js'
import { seed } from './streetDetail/engine.js'
import { vulnerable } from './damage.js'

export function collapses(scene, damage) {
  const active = []
  const pose = new T.Object3D()
  const rubble = new T.InstancedMesh(
    new T.DodecahedronGeometry(),
    new T.MeshLambertMaterial({ flatShading: true }),
    900,
  )
  const pieces = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshLambertMaterial(),
    6 * 36,
  )
  const waves = new T.InstancedMesh(
    new T.RingGeometry(0.956, 1, 64),
    new T.MeshBasicMaterial({
      color: 0xffc983,
      transparent: true,
      depthWrite: false,
      opacity: 0.44,
      side: T.DoubleSide,
    }),
    6,
  )
  const dust = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 p; varying float a;
  void main(){
    p=uv-.5;
    a=instanceMatrix[1][1];
    vec4 eye=modelViewMatrix*instanceMatrix[3];
    // Dissolve near-camera dust before a single billboard covers the viewport.
    float size=instanceMatrix[0][0];
    float visibility=smoothstep(.12,.76,-eye.z/size);
    a*=visibility;
    eye.xy+=position.xy*size*sqrt(visibility);
    gl_Position=projectionMatrix*eye;
  }`,
      fragmentShader: `varying vec2 p; varying float a;
  void main(){
    float d=length(p)+.035*sin(p.x*18.+sin(p.y*22.))+.025*cos(p.y*27.);
    gl_FragColor=vec4(.75,.47,.25,a*(1.-smoothstep(.01,.49,d)));
    #include <colorspace_fragment>
  }`,
    }),
    180,
  )
  for (const o of [rubble, dust, pieces, waves]) {
    o.count = 0
    o.frustumCulled = false
    scene.add(o)
  }
  const color = new T.Color()
  function breakWall(a, x, z, hx = x, hz = z) {
    if (
      !vulnerable(a) ||
      active.length >= 6 ||
      Math.hypot(x - a.x, z - a.z) < a.r + 0.5 ||
      !damage.toggle(a.id, true)
    )
      return false
    const rng = random(seed(a.id))
    const shards = Array.from({ length: 150 }, (_, i) => {
      const az = i * 2.4,
        r = a.r * (0.67 + rng() * 0.34)
      return {
        dx: Math.sin(az),
        dz: Math.cos(az),
        r,
        delay: rng() * 0.62,
        up: 2 + rng() * 7,
        h: rng() * a.h,
        s: 0.12 + rng() * 0.61,
        speed: rng() * 4.7,
        c: [0xbe7e54, 0xf1c48a, 0x84462b, 0xde9768, 0x703627][i % 5],
      }
    })
    const normal = new T.Vector2(hx - a.x, hz - a.z)
    if (!normal.lengthSq()) normal.set(x - a.x, z - a.z)
    normal.normalize()
    const bricks = Array.from({ length: 36 }, (_, i) => {
      const angle =
        Math.atan2(normal.x, normal.y) + (((i % 9) - 4) * 0.94) / a.r
      return {
        angle,
        dx: Math.sin(angle),
        dz: Math.cos(angle),
        height: 1.1 + Math.floor(i / 9) * 1.07,
        spin: (rng() - 0.5) * 9,
        speed: 2 + rng() * 5,
        up: 2 + rng() * 5,
        delay: rng() * 0.12,
        wood: i % 9 === 0,
      }
    })
    active.push({
      a,
      shards,
      bricks,
      normal: { x: normal.x, z: normal.y },
      t: 0,
    })
    damage.sink(a, 0, active.at(-1).normal)
    return true
  }
  function update(dt, x, z) {
    if (!active.length) {
      pieces.count = waves.count = rubble.count = dust.count = 0
      return
    }
    if (active.every((b) => b.t > 4.6 && b.t + dt < 32)) {
      for (const b of active) b.t += dt
      return
    }
    pieces.count = waves.count = dust.count = rubble.count = 0
    for (let j = active.length - 1; j >= 0; j--) {
      const b = active[j],
        { a, shards } = b
      const age = (b.t += dt)
      if (age - dt < 1.82) damage.sink(a, age, b.normal)
      if (age >= 1.82 && age - dt < 1.82) damage.settled()
      if (age >= 32 && Math.hypot(x - a.x, z - a.z) > a.r + 14) {
        damage.toggle(a.id, false)
        active.splice(j, 1)
        continue
      }
      // Wooden ties and facing stones leave the near wall first. The
      // heavier roof produces a second compression wave on landing.
      for (const q of b.bricks) {
        const t = age - q.delay
        if (t < 0) continue
        const land = (q.up + Math.sqrt(q.up * q.up + 38 * q.height)) / 19
        const f = Math.min(land, t),
          r = a.r + q.speed * f
        const drop = T.MathUtils.smoothstep(t, land, land + 0.31)
        const lift =
          Math.max(0, q.height + q.up * f - 9.5 * f * f) +
          0.21 * Math.sin(drop * Math.PI)
        pose.position.set(a.x + r * q.dx, 0.145 + lift, a.z + r * q.dz)
        pose.rotation.set(
          f * q.spin * (1 - drop),
          q.angle + q.spin * f,
          0.66 * q.spin * f * (1 - drop),
        )
        pose.scale.set(q.wood ? 2.44 : 0.78, q.wood ? 0.17 : 0.36, 0.29)
        pose.updateMatrix()
        pieces.setColorAt(
          pieces.count,
          color.setHex(q.wood ? 0x633325 : 0xd69561),
        )
        pieces.setMatrixAt(pieces.count++, pose.matrix)
      }
      if (age > 0.94 && age < 1.73) {
        const t = (age - 0.94) / 0.79
        pose.rotation.set(-Math.PI / 2, 0, 0)
        pose.scale.setScalar(a.r * (0.74 + t))
        pose.position.set(a.x, 0.08, a.z)
        pose.updateMatrix()
        waves.setMatrixAt(waves.count++, pose.matrix)
      }
      for (let i = 0; i < shards.length; i++) {
        const q = shards[i],
          t = age - q.delay
        if (t < 0) continue
        const land = (q.up + Math.sqrt(q.up * q.up + 42 * q.h)) / 21
        const fall = Math.min(t, land),
          bounce = Math.max(0, t - land)
        const h =
          Math.max(0, q.h + q.up * fall - 10.5 * fall * fall) +
          Math.max(0, bounce * (3.4 - 9 * bounce))
        const radius = q.r + q.speed * fall
        const size = q.s * (0.45 + 0.55 * Math.min(1, h))
        pose.position.set(
          a.x + q.dx * radius,
          h + size * 0.22,
          a.z + q.dz * radius,
        )
        pose.rotation.set(fall * 5, i + fall * 3, 0.45 * Math.sin(i) + fall * 2)
        pose.scale.set(size * 1.63, size * 0.72, size)
        pose.updateMatrix()
        rubble.setColorAt(rubble.count, color.setHex(q.c))
        rubble.setMatrixAt(rubble.count++, pose.matrix)
        const cloud = t - (i % 2 ? 0.78 : 0)
        if (i % 5 === 0 && cloud >= 0 && cloud < 3.1) {
          pose.matrix.makeScale(1 + cloud * 4.42, 0.61 * (1 - cloud / 3.1), 1)
          pose.matrix.setPosition(
            a.x + q.dx * (a.r + cloud * 2) + t,
            cloud * 1.46 + 0.4,
            a.z + q.dz * (a.r + cloud * 2),
          )
          dust.setMatrixAt(dust.count++, pose.matrix)
        }
      }
    }
    if (waves.count) waves.instanceMatrix.needsUpdate = true
    if (pieces.count)
      pieces.instanceMatrix.needsUpdate =
        pieces.instanceColor.needsUpdate = true
    if (rubble.count) {
      rubble.instanceMatrix.needsUpdate =
        rubble.instanceColor.needsUpdate = true
    }
    if (dust.count) dust.instanceMatrix.needsUpdate = true
  }
  return { breakWall, update, active }
}
