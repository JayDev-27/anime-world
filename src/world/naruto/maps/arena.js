import * as T from 'three'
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
  let track = 0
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
    const phase = s?.cycle ?? 0
    const swing = ease((phase - 0.91) / 0.64) - ease((phase - 3.78) / 0.42)
    if (boss) {
      pose(t, 1, swing, Math.min(phase, 1.8))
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
        (s?.mark ?? 0) + Math.sin(i * 5.2) * r,
        (burst ? 1.47 : 0) + u * (burst ? 1 : 5),
        (burst ? 1.8 : -1) + Math.cos(i * 5.2) * r,
      )
      o.scale.setScalar(Math.sin(Math.PI * u) * (emerging ? 3 : 0.69))
    })
    if (s) {
      const p = player
      p.actor.visible = true
      p.actor.position.set(s.x, 0, s.z)
      p.actor.rotation.y = Math.PI + Math.atan2(s.x - (boss ? s.mark : 0), s.z - 1.65)
      p.animate(dt, s.speed, false)
      const roll = Math.sin((Math.PI * s.dodge) / 0.71),
        attack = Math.sin((Math.PI * s.hit) / (s.art ? 0.59 : 0.29))
      const guard = +!!s.block
      p.rig.body.rotation.z += roll * 0.68
      p.rig.body.rotation.x += roll * 0.49 + attack * 0.33
      p.rig.hip.position.y -= roll * 0.16
      for (const l of p.rig.limbs) {
        const punch = s.art || l.s === (s.combo % 2 ? 1 : -1) ? attack : 0
        l.arm.rotation.x -= 1.52 * punch + 0.81 * guard
        l.elbow.rotation.x -= 1.03 * guard + 0.42 * punch
      }
      const rush = Math.sin((s.ally / 0.52) * Math.PI)
      friend.actor.visible = true
      const offset = Math.max(0, 1 - Math.hypot(s.x + 1.82, s.z - 3.8))
      friend.actor.position.set(-1.82 + rush * 0.94 - offset * 0.68, 0, 3.8 - rush * 1.85)
      friend.actor.rotation.y = 2.42
      friend.animate(dt, rush * 5, false)
      friend.rig.limbs[0].arm.rotation.x -= 1.73 * rush
      friend.rig.body.rotation.x += rush * 0.44
      enemies.forEach((enemy, i) => {
        if (i >= s.wave) return
        const current = i === s.wave - 1
        const dash = current ? Math.sin(Math.PI * ease((phase - 1.05) / 1.04)) : 0
        enemy.actor.visible = true
        enemy.actor.position.set(
          current ? dash * s.mark : 1.67,
          0,
          current ? 1.65 + dash * (s.z - 2.25) : -0.51,
        )
        enemy.actor.rotation.y = Math.atan2(
          s.x - enemy.actor.position.x,
          s.z - enemy.actor.position.z,
        )
        enemy.animate(dt, dash * 4, false)
        enemy.rig.body.rotation.x += 0.31 + dash * 0.49 - s.flash * 2
        enemy.face(t, false, 0, { open: 0.43, tension: 1 })
        enemy.rig.limbs[1].arm.rotation.x -= 1.61 * dash
      })
      lane.visible = phase < 1.55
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
        s.x + energy * ((boss ? s.mark : 0) - s.x),
        1.26 + energy * (boss ? 0.78 : 0.19),
        s.z + (1.65 - s.z) * energy,
      )
      halo.position.copy(orb.position)
      halo.rotation.set(t * 7, t * 3, t)
      light.color.setHex(s.art ? 0x63e9ff : 0xffbf75)
      light.intensity = 6 + (state.flashes===false ? s.art * 8 : s.art * 34 + s.flash * 160)
      aim(
        boss ? 0 : 0.29 * s.x,
        boss ? 3.6 : 2.48,
        (boss ? 12.1 : 8.96) + pan * 5,
        0,
        boss ? 3.08 : 1.23,
        1.88,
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
