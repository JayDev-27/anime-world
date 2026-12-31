import * as T from 'three'
import { arenaSword } from './arena-sword.js'
import { perform, performer } from '../character/ensemble.js'
import { femaleTitan } from '../../attack-on-titan/character/annie.js'
import { wayfarer } from '../character/wayfarer.js'
import { travelerSlot } from '../../../shared/realm-gate.js'
import { ease } from '../../attack-on-titan/character/titan-motion.js'

export function arena(root, region, follow, borrowed) {
  const boss = region === 5
  const base = boss ? 76 : 16
  root.position.z = base
  function companion(id) {
    const model = follow.companion(id)
    borrowed.push(model.actor)
    return model
  }
  const friend = companion('naruto')
  const cast = boss
    ? [friend, performer('Annie')]
    : [friend, companion('sakura'), companion('kakashi')]
  // The traveler as the player dressed them.
  const player = wayfarer(travelerSlot(), true)
  borrowed.push(player.actor)
  const wield = arenaSword(root, player, travelerSlot())
  const enemies = boss ? [] : [performer('Demon'), performer('Demon')]
  const giant = new T.Group()
  root.add(giant)
  const pose = boss ? femaleTitan(giant) : null
  const wrist = giant.getObjectByName('striking-fist')
  const shade = new T.MeshBasicMaterial({
    color: 0x2c202b,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  })
  const disc = new T.CircleGeometry(0.42, 32)
  const all = [...cast, player, ...enemies]
  const shadows = all.map((m) => {
    const shadow = new T.Mesh(disc, shade)
    shadow.rotation.x = -Math.PI / 2
    root.add(shadow, m.actor)
    return shadow
  })
  function effect(geometry, color, opacity = 1) {
    const o = new T.Mesh(
      geometry,
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    root.add(o)
    return o
  }
  // The marked lane fills from the attacker outward. The blow lands when it is full.
  const lane = new T.Group()
  root.add(lane)
  const strip = (color, opacity, x, z, w, d, y = 0) => {
    const part = effect(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), color, opacity)
    part.position.set(x, y, z)
    lane.add(part)
    return part
  }
  const reach = 5.1
  strip(0xff5a36, 0.13, 0, 0, 2.38, reach)
  const fill = strip(0xff3a1c, 0.3, 0, 0, 2.38, reach, 0.004)
  const edge = strip(0xffe2a8, 0.85, 0, 0, 2.38, 0.045, 0.008)
  for (const s of [-1, 1]) {
    strip(0xff8a5c, 0.8, s * 1.17, 0, 0.035, reach, 0.006)
    strip(0xff8a5c, 0.8, 0, (s * reach) / 2, 2.38, 0.035, 0.006)
  }
  const target = effect(new T.TorusGeometry(0.61, 0.026, 8, 48), 0xffde65)
  const orb = effect(new T.IcosahedronGeometry(0.32, 2), 0x7beaff)
  const halo = effect(new T.TorusGeometry(0.48, 0.025, 8, 42), 0xaffcff)
  const beacon = effect(new T.TorusGeometry(0.53, 0.052, 10, 64), 0xffc33b)
  const motes = Array.from({ length: 26 }, (_, i) =>
    effect(new T.IcosahedronGeometry(0.08, 0), i % 2 ? 0xffcf69 : 0xffefe4, 0.9),
  )
  const light = new T.PointLight(0xffd995, 9, 10)
  root.add(light)
  let track = 0, focus = 0, depth = 4.45, press = 0, facing = Math.PI
  const update = (t, state) => {
    const { beat, age, dt, speaker, camera, z, battle } = state
    const s = battle?.state
    const intro = boss && (beat.id === 'pursuit' || (beat.id.startsWith('titan-') && beat.line < 3))
    const emerging = beat.id === 'titan-3'
    const collapse = emerging ? ease(age / 1.36) : 0
    all.forEach((m) => (m.actor.visible = false))
    for (const o of [lane, orb, halo, target, beacon]) o.visible = false
    const pan = Math.max(0, 1.38 / camera.aspect - 1)
    const aim = (x, y, d, tx, ty, tz) => {
      camera.position.set(x, y, d + base)
      camera.lookAt(tx, ty, tz + base)
    }
    if (!s) wield(null)
    const phase = s?.cycle ?? 0
    const swing = ease((phase - 0.91) / 0.64) - ease((phase - 3.78) / 0.42)
    if (boss) {
      pose(t, 1, swing, phase)
      giant.visible = !!s || intro || (emerging && collapse < 1)
      giant.scale.setScalar(1 - 0.98 * collapse)
      track += ((s?.mark ?? 0) - track) * (1 - Math.exp(-dt * 6))
      giant.position.set(track + 0.49, 0, 1.65 - 11.65 * giant.scale.z)
    }
    light.position.set(0, 3, 4)
    beacon.visible = beat.scene === 6
    beacon.position.set(0, 2.78 + 0.07 * Math.cos(2 * t), -5)
    beacon.rotation.y = 0.6 * Math.sin(t * 1.6)
    motes.forEach((o, i) => {
      const burst = state.flashes!==false && s?.flash > 0
      const rising = emerging || intro || beacon.visible
      o.visible = burst || rising
      if (!o.visible) return
      const u = burst ? 1 - s.flash / 0.23 : (t * 0.35 + i * 0.183) % 1
      const r = burst ? u * 1.8 : 1.1 + u * 2
      o.position.set(
        (s?.enemyX ?? 0) + Math.sin(i * 5.2) * r,
        (burst ? 1.47 : 0) + u * (burst ? 1 : 5),
        (burst ? s.enemyZ : -1) + Math.cos(i * 5.2) * r,
      )
      o.scale.setScalar(Math.sin(Math.PI * u) * (emerging ? 3 : 0.69))
    })
    if (s) {
      const p = player
      p.actor.visible = true
      p.actor.position.set(s.x, 0, s.z)
      const yaw = Math.atan2(s.enemyX - s.x, s.enemyZ - s.z)
      const delta = yaw - facing
      facing += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 22))
      p.actor.rotation.y = facing
      p.animate(dt, s.speed, false)
      wield(s, dt, state.flashes !== false)
      const rush = Math.sin((s.ally / 0.52) * Math.PI)
      friend.actor.visible = true
      // Naruto approaches the target's outside shoulder. Never attack through
      // the traveler or keep facing an old target as the Titan changes lanes.
      const gap = Math.max(0, 1.26 - Math.hypot(s.x + 2.24, s.z - 3.58))
      const flank = s.enemyX - 0.89 - Math.max(0, 0.9 - Math.abs(s.x - s.enemyX + 0.9))
      const home = -2.24 - gap
      friend.actor.position.set(home + rush * (flank - home), rush * 0.24, 3.58 + rush * (s.enemyZ - 3.37))
      friend.actor.rotation.y = Math.atan2(s.enemyX - friend.actor.position.x, s.enemyZ - friend.actor.position.z)
      friend.animate(dt, rush * 5, false)
      friend.rig.limbs[0].arm.rotation.x -= 1.73 * rush
      friend.rig.limbs[1].arm.rotation.x += 0.92 * rush
      friend.rig.body.rotation.x += rush * 0.44
      enemies.forEach((enemy, i) => {
        const fallen = i >= s.wave && s.fallen
        if (i >= s.wave && !fallen) return
        const current = i === s.wave - 1
        const dash = current ? Math.sin(Math.PI * ease((phase - 1.05) / 1.04)) : 0
        enemy.actor.visible = true
        enemy.actor.position.set(
          fallen ? fallen.x - fallen.age * 1.66 : current ? s.enemyX : 1.67,
          fallen ? -Math.max(0, fallen.age - 0.29) * 5 : 0,
          fallen ? fallen.z - fallen.age : current ? s.enemyZ : -0.51,
        )
        enemy.actor.rotation.y = Math.atan2(
          s.x - enemy.actor.position.x,
          s.z - enemy.actor.position.z,
        )
        const down = fallen ? ease(fallen.age / 0.34) : current && s.finish ? ease(1 - s.finish / 0.38) : 0
        enemy.actor.rotation.z = -down * 1.45
        enemy.animate(dt, current && s.fallen ? 5 : dash * 4, false)
        enemy.rig.body.rotation.x += 0.31 + dash * 0.49 - s.flash * 2
        enemy.face(t, false, 0, { open: 0.43, tension: 1 })
        enemy.rig.limbs[1].arm.rotation.x -= 1.61 * dash
      })
      lane.visible = !s.finish && phase < 1.55
      lane.position.set(s.mark, 0.122, 4.08)
      const full = Math.min(1, phase / 1.55)
      fill.scale.z = Math.max(0.001, full)
      fill.position.z = (reach * (full - 1)) / 2
      fill.material.opacity = 0.24 + 0.22 * full
      edge.position.z = reach * (full - 0.5)
      target.visible = boss && battle.weak()
      if (target.visible) {
        wrist.getWorldPosition(target.position)
        root.worldToLocal(target.position)
        target.position.z += 0.3
      }
      target.scale.setScalar(1 + 0.08 * Math.sin(t * 8))
      orb.visible = halo.visible = s.art > 0
      const energy = ease((0.59 - s.art) / 0.35)
      orb.position.set(
        s.x + energy * (s.enemyX - s.x),
        1.26 + energy * (boss ? 0.78 : 0.19),
        s.z + (s.enemyZ - s.z) * energy,
      )
      halo.position.copy(orb.position)
      halo.rotation.set(t * 7, t * 3, t)
      light.color.setHex(s.art ? 0x63e9ff : 0xffbf75)
      light.intensity = 6 + (state.flashes===false ? s.art * 8 : s.art * 34 + s.flash * 160)
      const glide = 1 - Math.exp(-8 * dt)
      focus += ((s.x * 0.61 + s.enemyX * 0.39) - focus) * glide
      depth += (s.z - depth) * glide
      press += ((state.reduced ? 0 : s.flash * 1.2) - press) * (1 - Math.exp(-dt * 17))
      // A lateral offset separates silhouettes. Keep the boots above the
      // tutorial and the wrist below the health meter, even in portrait.
      const wide = Math.min(1, camera.aspect / 1.2)
      const shoulder = (boss ? 2.38 : 2.54) * wide
      aim(
        focus + shoulder,
        (boss ? 3.26 : 2.46) + 0.06 * (depth - 3.5),
        (boss ? 14.62 : 8.82) + pan * 4.6 + (depth - 3.4) * (boss ? 0.26 : 0.54) - press,
        focus - 0.12,
        boss ? 3.05 - 0.48 * swing : 1.09,
        2.34,
      )
    } else if (intro) {
      const walk = beat.id === 'pursuit'
      friend.actor.visible = true
      friend.actor.position.set(-1.35, 0, walk ? z - base - 3 : 4.9)
      friend.actor.rotation.y = speaker === 'Naruto' ? 0.64 : Math.PI
      friend.animate(dt, walk && state.walking ? 4.6 : 0, false)
      perform(friend, t, state)
      aim(0, 2.16, (walk ? z - base + 3 : 11) + pan * 6, 0, 3.87, 0)
    } else {
      const close = speaker === 'Annie' && (!emerging || age > 1.5)
      const wide = beat.scene === 6
      const shots = boss ? [-1.05, 0.4] : [0, -1.12, 1.12]
      cast.forEach((m, i) => {
        m.actor.visible = true
        m.actor.scale.setScalar(m.size)
        m.actor.position.set(shots[i], 0, i === 1 && boss ? 1.73 : 1.29)
        m.actor.rotation.y = -shots[i] * 0.46
        m.animate(dt, 0, false)
        perform(m, t, state, i)
        if (i === 1 && emerging) {
          m.actor.scale.setScalar(m.size * ease(age / 0.96))
        }
      })
      const x = shots[cast.findIndex((m) => m.name === speaker)] ?? 0
      if (wide) aim(0.6, 1.57, 5.24 + pan * 3, 0, 1.39, 0.55)
      else if (close) aim(0.24, 1.51, 2.87 + pan, 0.4, 1.38, 1.73)
      else aim(x * 0.81, 1.55, (emerging ? 6.4 : 3.72) + pan * 2, x, 1.34, 1.28)
    }
    all.forEach(({ actor }, i) => {
      const o = shadows[i]
      o.visible = actor.visible
      o.position.set(actor.position.x, 0.022, actor.position.z)
    })
  }
  update.dispose = player.dispose
  return update
}
