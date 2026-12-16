import { femaleTitan } from './annie.js'
import * as T from 'three'
import { resident } from '../leaf/cast/resident.js'
import { clamp, random } from '../leaf/route.js'

const unit = (t) => clamp(t, 0, 1)
function ramp(t) {
  const u = unit(t)
  return u * u * (3 - 2 * u)
}
export const strike = 1.05,
  crash = 1.78,
  end = 3.55
// Time is local to the player's jump. Hold contact briefly to make the
// direction change legible, then follow a ballistic arc into the wall.
export function actionAt(t) {
  const launch = unit((t - 0.17) / (strike - 0.17))
  const fly = unit((t - strike - 0.11) / (crash - strike - 0.11))
  const fall = unit((t - crash) / 0.84)
  return {
    launch,
    fly,
    fall,
    x: -1.75 + launch * 1.75 + fly * 3.07 - fall * 0.38,
    y: 1.07 * launch + 1.61 * launch * (1 - launch) + fly * (1.7 - 1.29 * fly) - 2.23 * fall * fall,
    z: 14.65 - 2.91 * launch + 0.53 * fly,
    swing: ramp((t - 0.44) / 0.61) - ramp((t - 1.31) / 1.14),
  }
}

export function rescue(root, mesh, box, stone) {
  const rng = random(307)
  const rock = (c, x, y, z, w, h, d, parent) => mesh(stone, c, x, y, z, w, h, d, parent)
  const group = (x, y, z, parent = root) => {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  const poseTitan = femaleTitan(root)
  const victim = resident(1, { coat: 0x2c9e98, belt: 0xffb349, hair: 0x632836, skin: 0xffc198 })
  const double = resident(3, { coat: 0x191a22, belt: 0x333443, hair: 0x231933, skin: 0xeabc9b })
  root.add(victim.actor, double.actor)
  const contact = new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2)
  const umbra = new T.MeshBasicMaterial({
    color: 0x210f18,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  })
  const shade = mesh(contact, umbra, 0, 0.055, 0, 0.41, 1, 0.32)
  mesh(contact, umbra, 1.18, 0.055, 12.6, 0.51, 1, 0.43)
  mesh(contact, umbra, -1, 0.055, 7.4, 2.33, 1, 1.49)
  const wall = group(3.55, 0, 12.25)
  for (const s of [-1, 1]) box(0x442528, 0, 1.95, 1.98 * s, 0.32, 3.9, 0.23, wall)
  box(0x552d21, 0, 3.94, 0, 0.41, 0.25, 4.28, wall)
  const chunks = []
  for (let j = 0; j < 9; j++)
    for (let i = -4; i <= 4; i++) {
      const z = i * 0.42,
        y = 0.21 + j * 0.42
      const o = box(
        j < 2 ? 0x65515a : rng() < 0.5 ? 0xc58b60 : 0xdbab78,
        0,
        y,
        z,
        0.26,
        0.415,
        0.417,
        wall,
      )
      const d = Math.hypot(y - 2.36, z)
      if (d < 1.32 + rng() * 0.43)
        chunks.push({
          o,
          y,
          z,
          dx: (rng() - 0.35) * 3,
          dy: rng() * 3,
          dz: z * 1.41,
          spin: rng() * 8 - 4,
        })
    }
  const dust = new T.MeshBasicMaterial({
    color: 0xc09478,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const clouds = Array.from({ length: 16 }, () => ({
    o: rock(dust, 0, 0, 0, 1, 1, 1),
    v: rng(),
    a: rng() * 6.28,
  }))
  const lamp = new T.PointLight(0xffd5ae, 24, 8)
  lamp.position.set(0, 3.4, 14.8)
  root.add(lamp)
  const warm = lamp.color.clone()
  const flare = new T.Color(0xffb357)
  return (time, { beat, age, impact: t }) => {
    const pose = actionAt(t)
    const { launch, fly, fall, swing } = pose
    const rise = beat.id === 'wake' ? 0 : beat.id === 'investigate' ? ramp(age / 1.6) : 1
    poseTitan(time, rise, swing)
    victim.pose({ x: 1.18, z: 12.6, yaw: -2.49 }, time, 0, 0.96)
    const duck = ramp(t / 0.98)
    victim.rig.hip.position.y = 0.91 - 0.43 * duck
    victim.rig.body.rotation.x = 0.17 + duck * 0.73
    victim.rig.head.rotation.x = -0.61 + 0.85 * duck
    for (const l of victim.rig.limbs) {
      l.arm.rotation.x = -1.12 - duck * 0.35
      l.elbow.rotation.x = -1.49
      l.thigh.rotation.x = -duck * 1.1
      l.shin.rotation.x = 2.12 * duck
    }
    const wide = beat.id === 'leap'
    double.actor.visible = shade.visible = wide
    if (wide) {
      double.pose({ x: pose.x, z: pose.z, yaw: 2.64 + fly * 1.53 }, time, 0, 1)
      const rig = double.rig
      rig.hip.position.y = 0.95 - 0.17 * Math.sin(Math.PI * unit(t / 0.31))
      rig.hip.rotation.set(fall * 1.28, 0, fall * 0.68)
      rig.body.rotation.x = 0.28 - 0.61 * fly
      double.actor.position.y = pose.y
      shade.position.set(pose.x, 0.054, pose.z)
      for (const l of rig.limbs) {
        l.arm.rotation.set(-0.58 - 0.84 * launch, -0.18 * l.s, l.s * (0.36 + launch * 0.77))
        l.elbow.rotation.x = -0.46 - 0.63 * fly
        l.thigh.rotation.x = (l.s * 0.91 - 0.36) * launch * (1 - fall) - 0.4 * fall
        l.shin.rotation.x = launch * (0.85 - 0.32 * l.s) * (1 - 0.7 * fall)
      }
    }
    const dt = Math.max(0, t - crash)
    for (const { o, y, z, dx, dy, dz, spin } of chunks) {
      const life = Math.min(dt, (dy + Math.sqrt(dy * dy + 21 * (y - 0.22))) / 10.5)
      o.position.set(dx * life, Math.max(0.22, y + dy * life - 5.25 * life * life), z + dz * life)
      o.rotation.set(spin * life, life * 4, -spin * life)
    }
    dust.opacity = 0.31 * ramp(dt * 11) * (1 - ramp(dt * 0.93))
    for (const { o, v, a } of clouds) {
      o.visible = dt > 0 && dt < 1.1
      o.position.set(3.45 - v * dt * 2.8, 2.28 + Math.sin(a) * dt * 2, 12.25 + Math.cos(a) * dt * 3)
      o.scale.setScalar(0.1 + dt * (0.56 + v))
    }
    const flash = Math.max(0, 1 - Math.min(Math.abs(t - strike), Math.abs(t - crash)) * 6)
    lamp.position.set(flash, 3.4 - 0.85 * flash, 14.8 - 1.92 * flash)
    lamp.intensity = 24 + 92 * flash
    lamp.color.copy(warm).lerp(flare, flash)
  }
}
