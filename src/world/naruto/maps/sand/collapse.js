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
    eye.xy+=position.xy*instanceMatrix[0][0];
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
  for (const o of [rubble, dust]) {
    o.count = 0
    o.frustumCulled = false
    scene.add(o)
  }
  const color = new T.Color()
  function breakWall(a, x, z) {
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
    active.push({ a, shards, side: x < a.x ? 1 : -1, t: 0 })
    return true
  }
  function update(dt, x, z) {
    if (!active.length) {
      rubble.count = dust.count = 0
      return
    }
    if (active.every((b) => b.t > 4.6 && b.t + dt < 32)) {
      for (const b of active) b.t += dt
      return
    }
    dust.count = rubble.count = 0
    for (let j = active.length - 1; j >= 0; j--) {
      const b = active[j],
        { a, shards } = b
      const age = (b.t += dt)
      if (age - dt < 1.46) damage.sink(a, age, b.side)
      if (age >= 1.46 && age - dt < 1.46) damage.settled()
      if (age >= 32 && Math.hypot(x - a.x, z - a.z) > a.r + 14) {
        damage.toggle(a.id, false)
        active.splice(j, 1)
        continue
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
        if (i % 5 === 0 && t < 3.3) {
          pose.matrix.makeScale(1 + t * 3.75, 0.52 * (1 - t / 3.3), 1)
          pose.matrix.setPosition(
            a.x + q.dx * (q.r + t * 2) + t,
            t * 1.1 + 0.4,
            a.z + q.dz * (q.r + t * 2),
          )
          dust.setMatrixAt(dust.count++, pose.matrix)
        }
      }
    }
    if (rubble.count) {
      rubble.instanceMatrix.needsUpdate =
        rubble.instanceColor.needsUpdate = true
    }
    if (dust.count) dust.instanceMatrix.needsUpdate = true
  }
  return { breakWall, update, active }
}
