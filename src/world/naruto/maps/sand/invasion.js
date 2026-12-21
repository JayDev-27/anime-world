import { counter } from './counter.js'
import { relief } from './basin.js'
import { flare } from './flare.js'
import * as T from 'three'
import { patrols, powers, patrolStep, impact, aim } from './raid.js'
import { kit } from './kit.js'
import { uniforms } from './crowd.js'
import { summons } from './summons.js'
import { collapses } from './collapse.js'
import { vulnerable } from './damage.js'

function invader() {
  const body = new T.Group()
  const { box, post, ball, finish } = kit(body)
  const coat = 0x41233b,
    cloth = 0xb53b36,
    boots = 0x231d2d
  post(coat, 0, 0.95, 0, 0.54, 0.85, 0.42)
  post(cloth, 0, 0.75, 0, 0.61, 0.32, 0.48)
  post(boots, 0, 0.89, 0, 0.59, 0.14, 0.47)
  ball(boots, 0, 1.58, -0.035, 0.57, 0.64, 0.54)
  ball(0xb88868, 0, 1.56, 0.09, 0.44, 0.47, 0.37)
  post(coat, 0, 1.43, 0, 0.55, 0.28, 0.56)
  post(cloth, 0, 1.74, 0, 0.59, 0.1, 0.56)
  box(0xbd9758, 0, 0.9, 0.25, 0.16, 0.1, 0.055)
  for (const s of [-1, 1]) {
    box(0x2a1f23, 0.094 * s, 1.642, 0.245, 0.14, 0.05, 0.03, 0, 0, 0.22 * s)
    box(0xffba5f, 0.094 * s, 1.63, 0.263, 0.068, 0.026, 0.013)
    box(cloth, 0.14 * s, 1.22, 0.19, 0.1, 0.45, 0.09, 0, 0, s * 0.37)
    post(boots, s * 0.15, 0.35, 0, 0.21, 0.72, 0.21)
    box(boots, s * 0.15, 0.077, 0.056, 0.225, 0.16, 0.36)
    ball(coat, s * 0.324, 1, 0.01, 0.246, 0.75, 0.27)
    ball(boots, s * 0.33, 0.65, 0.04, 0.176, 0.24, 0.2)
    for (let i = 0; i < 3; i++) {
      post(0xa87550, s * 0.32, 0.75 + i * 0.075, 0.224, 0.039, 0.25)
      post(0xd4b389, s * 0.15, 0.2 + i * 0.063, 0.222, 0.04, 0.22)
    }
    box(cloth, s * 0.13, 1.23, -0.35, 0.18, 1.06, 0.069, 0, 0.4, s * 0.15)
  }
  finish()
  return body
}
export function invasion(scene, hero, world, damage, notify, camera, ceiling) {
  const root = new T.Group()
  scene.add(root)
  const units = patrols(),
    army = uniforms(invader(), units.length)
  root.add(army)
  const pose = new T.Object3D(),
    color = new T.Color()
  const markers = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshBasicMaterial(),
    units.length,
  )
  const warns = new T.InstancedMesh(
    new T.RingGeometry(1.49, 1.6, 40),
    new T.MeshBasicMaterial({ color: 0xff351e, side: T.DoubleSide }),
    units.length,
  )
  for (const mesh of [markers, warns]) {
    mesh.frustumCulled = false
    root.add(mesh)
  }
  const enemyFX = counter(root, units.length)
  const collapse = collapses(scene, damage),
    summon = summons(root, ceiling)
  const orb = new T.Mesh(
    new T.IcosahedronGeometry(0.43, 2),
    new T.MeshBasicMaterial(),
  )
  const shock = new T.Mesh(
    new T.TorusGeometry(1, 0.035, 6, 64),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  )
  shock.rotation.x = -Math.PI / 2
  root.add(orb, shock)
  const sparks = flare(root)
  const bar = document.createElement('aside')
  bar.className = 'sand-field'
  bar.innerHTML =
    '<strong></strong><span><kbd>B</kbd> Guard</span>' +
    powers
      .map(
        (a, i) =>
          '<button><kbd>' +
          (i + 1) +
          '</kbd> ' +
          a.name +
          ' <span></span></button>',
      )
      .join('') +
    '<small></small>'
  document.body.append(bar)
  const buttons = [...bar.querySelectorAll('button')]
  const ready = [0, 0, 0, 0]
  let hp = 100,
    shot = null,
    now = 0,
    player,
    regen = 0
  function cast(index) {
    if (
      !player?.open ||
      !powers[index] ||
      ready[index] > 0 ||
      (shot && !shot.hit)
    )
      return
    const { x, y, z, yaw } = player,
      power = powers[index]
    const target = aim(x, y, z, yaw, power.range, units, damage.broken)
    const end = new T.Vector3(
      target.x,
      (target.enemy?.y ?? (target.building ? 0 : relief(target.x, target.z))) +
        1.15,
      target.z,
    )
    const from = new T.Vector3(x, y + 1.14, z)
    shot = { ...target, index, power, from, end, yaw, age: 0, hit: false }
    ready[index] = power.cool
  }
  buttons.forEach((b, i) => (b.onclick = () => cast(i)))
  const rest = camera.fov
  function lens(fov) {
    if (camera.fov === fov) return
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  function pause() {
    lens(rest)
    bar.hidden = true
    root.visible = false
    player = null
    shot = null
  }
  function tick(dt, p) {
    const { x, y, z, guard } = p
    player = p
    root.visible = true
    now += dt

    enemyFX.begin()
    let warning
    army.count = markers.count = warns.count = 0
    let nearest = Infinity
    for (const e of units) {
      if (e.hp && (Math.abs(e.x - x) > 90 || Math.abs(e.z - z) > 90)) continue
      const harm = patrolStep(e, dt, p, world)
      enemyFX.draw(e)
      if (e.wind && (!warning || warning.wind > e.wind)) warning = e
      if (harm) {
        hp = Math.max(0, hp - harm)
        regen = 6
        notify(
          guard ? 'Blocked · ' + harm : 'Hit · ' + harm + '   Hold B to guard',
        )
      }
      if (!e.hp || Math.abs(e.x - x) > 90 || Math.abs(e.z - z) > 90) continue
      const d = Math.hypot(e.x - x, e.z - z)
      if (d < nearest) {
        nearest = d
      }
      pose.position.set(e.x, e.y, e.z)
      pose.rotation.set(e.stun > 0 ? -0.53 : 0, e.yaw, 0)
      pose.scale.setScalar(1)
      pose.updateMatrix()
      army.geometry.attributes.motion.setXY(
        army.count,
        e.move ? 0.52 * Math.sin(now * 10 + e.id) : 0,
        e.wind ? 1.82 - (0.93 * e.wind) / e.cast.duration : 0,
      )
      army.setMatrixAt(army.count++, pose.matrix)
      if (d < 32) {
        pose.position.y += 2.19 + 0.07 * Math.sin(now * 4)
        pose.scale.set(0.148, 0.24, 0.148)
        pose.updateMatrix()
        markers.setColorAt(
          markers.count,
          color.setHex(e.wind ? 0xffc442 : 0xff3423),
        )
        markers.setMatrixAt(markers.count++, pose.matrix)
      }
      if (e.wind) {
        pose.position.set(e.tx, e.ty + 0.06, e.tz)
        pose.rotation.set(-Math.PI / 2, 0, 0)
        pose.scale.setScalar(e.cast.radius / 1.6)
        pose.updateMatrix()
        warns.setMatrixAt(warns.count++, pose.matrix)
      }
    }
    enemyFX.finish()
    for (const mesh of [army, warns, markers])
      if (mesh.count) mesh.instanceMatrix.needsUpdate = true
    if (markers.count) markers.instanceColor.needsUpdate = true
    army.geometry.attributes.motion.needsUpdate = true
    regen -= dt
    if (regen < 0 && nearest > 15) hp = Math.min(100, hp + dt * 6)
    if (hp <= 0) {
      hp = 100
      pause()
      return true
    }
    orb.visible = shock.visible = false
    if (shot) {
      const { power, index, from, end } = shot
      const t = Math.min(1, (shot.age += dt) / power.delay)
      if (!shot.hit) {
        if (hero.actor.visible) {
          hero.actor.rotation.y = shot.yaw + Math.PI
          const arm = hero.rig.limbs[1]
          arm.arm.rotation.x -= 1.36 * Math.min(1, t * 5)
          arm.elbow.rotation.x -= 0.31
          if (t < 0.28)
            from.copy(arm.elbow.localToWorld(new T.Vector3(0, -0.31, 0)))
        }
        if (shot.enemy && shot.enemy.hp) {
          shot.x = end.x = shot.enemy.x
          shot.z = end.z = shot.enemy.z
        }
        orb.visible = true
        orb.position.lerpVectors(from, end, t)
        orb.position.y += Math.sin(t * Math.PI) * (index === 1 ? 6 : 0.51)
        orb.material.color.setHex(power.color)
        orb.scale.setScalar(index === 1 ? 2.83 : index === 0 ? 0.91 : 0.52)
        if (t >= 1) {
          shot.hit = true
          const r = impact(shot, units, damage, collapse, p)
          if (r.walls || r.kills)
            notify(
              power.name +
                ' · ' +
                r.kills +
                ' defeated · ' +
                r.walls +
                ' collapsed',
            )
          else if (shot.building && !vulnerable(shot.building))
            notify('Protected structure')
        }
      }
      if (shot.hit) {
        const u = Math.min(1, (shot.age - power.delay) / 0.86)
        shock.visible = true
        shock.position.set(end.x, end.y - 1.02, end.z)
        shock.material.opacity = 1 - u
        shock.material.color.setHex(power.color)
        shock.scale.setScalar(0.1 + power.radius * Math.sqrt(u))
        if (u >= 1) shot = null
      }
    }
    if (shot?.index >= 2 && hero.actor.visible) {
      const pulse = Math.sin((Math.PI * shot.age) / (shot.power.delay + 0.86))
      // Slide to the open side of a street, checking every step against the walls.
      const offset = 2.85 * pulse * pulse
      const dx = -Math.cos(p.yaw),
        dz = Math.sin(p.yaw)
      const origin = camera.position
      let shift = 0
      for (let d = 0.12; d <= offset; d += 0.12) {
        const u = origin.x + dx * d,
          v = origin.z + dz * d
        if (world.blocked(u, v, y) || world.sample(u, v, y) > y + 0.45) break
        shift = d
      }
      origin.x += dx * shift
      origin.z += dz * shift
      camera.rotateY(-Math.atan2(shift, 9))
      lens(rest + 22 * pulse * pulse)
      camera.rotateX(pulse * pulse * (shot.index === 3 ? 0.5 : 0.34))
      if (shot.hit) {
        const t = shot.age - shot.power.delay
        camera.rotateZ(0.034 * Math.sin(t * 41) * Math.exp(-t * 6))
      }
    } else lens(rest)
    if (hero.actor.visible) {
      let recoil = 0,
        tilt = 0
      for (const { a, t } of collapse.active) {
        if (t > 1.94) continue
        const range = Math.hypot(a.x - x, a.z - z)
        const facing =
          -((a.x - x) * Math.sin(p.yaw) + (a.z - z) * Math.cos(p.yaw)) /
          Math.max(0.01, range)
        const strength =
          Math.max(0, facing) * Math.min(1, 24 / Math.max(1, range))
        tilt = Math.max(
          tilt,
          strength * 0.19 * Math.sin((Math.PI * t) / 1.94) ** 2,
        )
        if (t > 0.94)
          recoil +=
            strength * Math.sin((t - 0.94) * 39) * Math.exp(-5 * (t - 0.94))
      }
      camera.rotateX(tilt + recoil * 0.021)
      camera.rotateZ(recoil * 0.012)
    }
    sparks(shot, orb)
    summon(shot)
    bar.hidden = p.hide || !p.open
    function label(el, text) {
      if (el.textContent !== text) el.textContent = text
    }
    label(bar.firstChild, (guard ? 'GUARD ' : 'HP ') + Math.ceil(hp))
    const target = aim(x, y, z, p.yaw, 55, units, damage.broken)
    const a = target.building
    label(
      bar.lastChild,
      warning
        ? warning.cast.name + ' · ' + warning.wind.toFixed(1) + 's · Dodge or B'
        : target.enemy
          ? 'Raider · ' + target.enemy.hp + ' HP'
          : a
            ? (vulnerable(a) ? 'Target · ' : 'Protected · ') +
              (a.name ?? a.venue.name)
            : nearest < 18
              ? 'Raider nearby · ' + Math.ceil(nearest) + ' m'
              : '',
    )
    buttons.forEach((b, i) => {
      ready[i] = Math.max(0, ready[i] - dt)
      b.disabled = ready[i] > 0 || !!(shot && !shot.hit)
      label(b.lastChild, ready[i] > 0 ? Math.ceil(ready[i]) + 's' : '')
    })
    return false
  }
  return { tick, cast, pause, units, collapse }
}
