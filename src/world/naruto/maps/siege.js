import { holdView } from './held-view.js'
import { arenaOrchard } from './blossoms.js'
import * as T from 'three'
import { wardHouse } from './ward.js'
import { siegeHUD } from './siege-hud.js'
import { battleFX } from '../character/siege-fx.js'
import { courier } from '../character/courier.js'
import { stance } from '../character/drill.js'
import { target, clearGround } from '../character/duel.js'

function stage(scene, builder, strikes, follow) {
  const root = new T.Group()
  root.position.set(150, 0, 13)
  scene.add(root)
  const petals = arenaOrchard(root, builder)
  const houses = [-5, 5].map((x) => wardHouse(root, x, builder.mat))
  const enemy = courier(1)
  enemy.actor.scale.setScalar(1.52)
  root.add(enemy.actor)
  const effects = battleFX(root)
  const shadow = (r) => {
    const m = new T.Mesh(
      new T.CircleGeometry(r, 32),
      new T.MeshBasicMaterial({
        color: 0x211724,
        opacity: 0.48,
        depthWrite: false,
        transparent: true,
      }),
    )
    root.add(m)
    m.rotation.x = -Math.PI / 2
    return m
  }
  const heroShade = shadow(0.48),
    bossShade = shadow(0.79)
  const damage = document.createElement('div')
  damage.className = 'damage'
  document.getElementById('siege').append(damage)
  const point = new T.Vector3()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const camera = new T.PerspectiveCamera()
  const from = new T.Vector3(),
    goal = new T.Vector3()
  let prior, previous, release, thrown
  return {
    hide() {
      root.visible = false
      release?.()
      release = undefined
    },
    render({ s, actor, moving }, dt, view) {
      root.visible = true
      release ??= holdView(scene, root)
      const p = s.player,
        b = s.boss,
        c = s.cast,
        w = s.warning
      if (actor.actor.parent !== root) root.add(actor.actor)
      strikes.bench()
      strikes.settle()
      actor.actor.visible = true
      actor.actor.position.set(p.x, p.y, p.z)
      const mark = target(s)
      actor.actor.rotation.set(-s.flash * 0.64, Math.atan2(mark.x - p.x, mark.z - p.z), 0)
      actor.animate(dt, moving * 6.6, p.y > 0, -1, { vy: p.vy })
      if (c && c !== thrown) {
        from.set(150 + p.x, p.y, 13 + p.z)
        goal.set(150 + c.aim.x, 0, 13 + c.aim.z)
        const { delay: wind, flight: fly } = c.skill
        strikes.perform(follow.fighter(), c.i, { from, to: goal, wind, fly })
      }
      thrown = c
      strikes.pose(dt, actor.actor, actor.rig, camera)
      if (s.result === 'Defeat') actor.actor.rotation.x = -Math.min(s.ended * 2, 1.45)
      heroShade.position.set(p.x, 0.03, p.z)
      heroShade.material.opacity = 0.45 / (1 + p.y)
      const speed =
        prior === s
          ? Math.min(5, Math.hypot(b.x - previous.x, b.z - previous.z) / Math.max(0.001, dt))
          : 0
      prior = s
      previous = { x: b.x, z: b.z }
      enemy.animate(dt, speed, false)
      enemy.actor.position.set(b.x, 0, b.z)
      enemy.actor.rotation.set(
        s.hit * 1.1 + (s.stun ? 0.28 : 0),
        Math.atan2(p.x - b.x, p.z - b.z),
        0,
      )
      if (w) stance(enemy.rig, w.total - w.life, w.total)
      if (s.result === 'Victory') enemy.actor.rotation.z = Math.min(s.ended * 2.7, 1.48)
      bossShade.position.set(b.x, 0.03, b.z)
      s.wards.forEach((h, i) => houses[i](h.hp ? 0 : s.time - h.fell, h.hp))
      petals(s.time, s.hit * 4)
      effects(s, dt)
      camera.copy(view, false)
      const aspect = Math.max(1, 1.36 / view.aspect)
      camera.fov = Math.min(82, 53 * aspect)
      const yaw = Math.atan2(p.x - mark.x, p.z - mark.z)
      const cam = (x, y, z, X, Y, Z) => {
        camera.position.set(150 + x, y, 13 + z)
        camera.lookAt(150 + X, Y, 13 + Z)
      }
      let d = 5.7
      const sx = Math.sin(yaw),
        sz = Math.cos(yaw)
      // Offset the collision sweep itself so the shoulder view clears both
      // the target silhouette and the intact roofs. Keep input on the lock axis.
      const shoulder = 0.43 / aspect
      const bx = Math.sin(yaw + shoulder),
        bz = Math.cos(yaw + shoulder)
      for (let r = 0.4; r <= 5.7; r += 0.15) {
        const x = p.x + bx * r,
          z = p.z + bz * r
        if (Math.hypot(x, z) > 18 || (!clearGround(s, x, z) && Math.hypot(x, z) < 15.8)) {
          d = Math.max(0.2, r - 0.19)
          break
        }
      }
      const lift = d < 4 ? 4 - d : 0
      cam(
        p.x + bx * d,
        2.68 + p.y * 0.48 + lift,
        p.z + bz * d,
        p.x - sx * 2,
        1.17 + p.y * 0.34,
        p.z - sz * 2,
      )
      if (!reduced.matches && !moving) {
        if (s.time < 1.08 && !c && !s.result && !s.cool.some(Boolean)) {
          cam(4 - s.time * 2, 1.32 + s.time * 0.83, 1.2 + s.time * 1.8, b.x, 1.46, b.z)
        } else if (c?.i === 3 && c.age > 0.33 && c.age < 1.37 && !s.warning) {
          const u = (c.age - 0.33) / 1.04
          const midX = (p.x + mark.x) / 2,
            midZ = (p.z + mark.z) / 2
          const x = midX + sz * 8,
            z = midZ - sx * 8
          if (clearGround(s, x, z)) cam(x, 1.12 + u * 1.9, z, midX, 4.27, midZ)
        } else if (s.result === 'Victory' && s.ended < 1.9) {
          const x = b.x + 4 + s.ended,
            z = b.z + 4
          if (clearGround(s, x, z)) cam(x, 1.13 + s.ended, z, b.x, 1, b.z)
        }
        camera.rotateZ(s.flash * 0.08)
      }
      camera.updateProjectionMatrix()
      strikes.lens(camera)
      damage.hidden = !s.damage || s.time - s.damage.at > 0.76
      if (!damage.hidden) {
        const age = (s.time - s.damage.at) / 0.76
        camera.updateMatrixWorld()
        point.set(150 + b.x, 2.95 + (reduced.matches ? 0 : age * 0.8), 13 + b.z).project(camera)
        damage.style.left = 50 + point.x * 50 + '%'
        damage.style.top = 50 - point.y * 50 + '%'
        damage.style.opacity = 1 - age * age
        damage.textContent = '−' + s.damage.value
      }
      return camera
    },
  }
}
export function siege(scene, builder, follow, strikes) {
  const hud = siegeHUD(follow)
  let set
  const frame = (dt, camera) => {
    if (!hud.active) {
      set?.hide()
      return
    }
    set ??= stage(scene, builder, strikes, follow)
    return set.render(hud.frame(dt), dt, camera)
  }
  Object.defineProperty(frame, 'active', { get: () => hud.active })
  return frame
}
