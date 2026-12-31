import { holdView } from './held-view.js'
import { arenaOrchard } from './blossoms.js'
import * as T from 'three'
import { wardHouse } from './ward.js'
import { siegeHUD } from './siege-hud.js'
import { battleFX } from '../character/siege-fx.js'
import { courier } from '../character/courier.js'
import { stance } from '../character/drill.js'
import { duelView } from './duel-view.js'
import { preferences } from '../../../entry/settings.js'
import { target } from '../character/duel.js'

function stage(scene, builder, strikes, follow) {
  const root = new T.Group()
  root.position.set(150, 0, 13)
  scene.add(root)
  const petals = arenaOrchard(root)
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
  const compose = duelView()
  const from = new T.Vector3(),
    goal = new T.Vector3()
  let prior, previous, release, thrown
  return {
    hide() {
      if (!root.visible) return
      root.visible = false
      strikes.settle()
      strikes.stop()
      thrown = prior = null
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
      if (prior !== s) {
        strikes.stop()
        thrown = null
      }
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
      camera.copy(view, false)
      compose(s, camera, dt, reduced.matches || preferences.steady)
      strikes.pose(dt, actor.actor, actor.rig, camera)
      if (s.result === 'Defeat') actor.actor.rotation.x = -Math.min(s.ended * 2, 1.45)
      heroShade.position.set(actor.actor.position.x, 0.03, actor.actor.position.z)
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
