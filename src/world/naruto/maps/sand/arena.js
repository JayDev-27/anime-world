import { clickAttack } from '../../../../entry/click.js'
import { glyphs, powerKeys, powerOf, recover, skill } from '../../../../entry/skills.js'
import { isTouch, keyButton, stick } from '../../../../entry/touch.js'
import { kitFor } from '../../../../shared/combat/kits.js'
import { preferences } from '../../../../entry/settings.js'
import { activeAlly, everyone } from '../../../../shared/allies.js'
import { travelerSlot } from '../../../../shared/realm-gate.js'
import * as T from 'three'
import { courier } from '../../character/courier.js'
import { arts, cast, match, stepMatch, hazard } from './clash.js'

export function arena(scene, camera, hero, strikes) {
  const root = new T.Group()
  scene.add(root)
  const rival = courier(1)
  rival.actor.traverse((o) => {
    o.castShadow = false
  })
  root.add(rival.actor)
  const mesh = (geo, color, parent = root) => {
    const o = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
      }),
    )
    parent.add(o)
    return o
  }
  const shadows = [0, 1].map(() => {
    const pad = new T.Mesh(
      new T.CircleGeometry(0.48, 24),
      new T.MeshBasicMaterial({
        transparent: true,
        color: 0x452215,
        opacity: 0.32,
        depthWrite: false,
      }),
    )
    pad.rotation.x = -Math.PI / 2
    pad.scale.y = 0.63
    root.add(pad)
    return pad
  })
  const warning = mesh(new T.RingGeometry(1.18, 1.26, 64), 0xff3c1e)
  warning.rotation.x = -Math.PI / 2
  const guard = mesh(new T.IcosahedronGeometry(1.22, 1), 0x5cfff0)
  guard.material.wireframe = true
  const flare = mesh(new T.RingGeometry(0.88, 1, 80), 0xffffff)
  flare.rotation.x = -Math.PI / 2
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    flare.material,
    76,
  )
  sparks.frustumCulled = false
  root.add(sparks)
  const pose = new T.Object3D(),
    hand = new T.Vector3(),
    aim = new T.Vector3()
  const bolt = mesh(new T.IcosahedronGeometry(0.32, 1), 0xff4521)
  const hud = document.createElement('section')
  hud.className = 'wind-duel'
  hud.innerHTML =
    '<header><strong></strong><b></b><strong></strong></header><footer class="skills"></footer>'
  document.body.append(hud)
  let id, buttons, name, lateral = 0, drift = 0
  function arm() {
    id = activeAlly() ?? travelerSlot()
    name = everyone.find(one => one.id === id)?.name ?? 'Traveler'
    buttons = kitFor(id).slice(0, arts.length).map(({ name, icon, color }, i) => {
      const b = skill(powerKeys[i], name, icon, color)
      b.onclick = () => cast(m, i)
      return b
    })
    moves.replaceChildren(...buttons, shieldButton)
  }
  const moves = hud.lastChild
  const shieldButton = keyButton(skill('B', 'Guard', glyphs.shield, '#9fe8ff'), ['KeyB'])
  const [player, signal, enemy] = hud.firstChild.children
  let m
  function reset() {
    strikes.settle()
    strikes.stop()
    lateral = drift = 0
    thrown = null
    m = match()
  }
  clickAttack(document.querySelector('body > canvas'), () => !hud.hidden && cast(m, 0), {
    engaged: () => !hud.hidden,
  })
  function input(code) {
    if (code === 'KeyR' && m.result) reset()
    const slot = powerOf(code)
    if (code.startsWith('Digit')) cast(m, Number(code.slice(-1)) - 1)
    else if (slot >= 0 && slot < arts.length) cast(m, slot)
  }
  function fighter(unit, x, z, yaw, charge, move, fallen, stagger) {
    unit.actor.visible = true
    unit.actor.position.set(x, unit === rival ? m.leap : 0, z)
    unit.actor.rotation.set(0, yaw, fallen ? 1.42 : 0)
    if (fallen) unit.actor.position.y = 0.24
    unit.animate(delta, move ? 5 : 0, unit === rival && m.leap > 0)
    unit.rig.body.rotation.x -= stagger * 0.44
    const limb = unit.rig.limbs[1]
    limb.arm.rotation.x -= charge * 1.37
    limb.elbow.rotation.x -= charge * 0.25
    unit.actor.updateMatrixWorld()
    return limb.elbow
  }
  let delta = 0,
    thrown
  function render(dt, keys) {
    delta = dt
    const lastX = m.rivalX
    const dir = Math.sign(
      Number(keys.has('KeyD')) - Number(keys.has('KeyA')) + (Math.abs(stick.x) > 0.3 ? stick.x : 0),
    )
    const shield = keys.has('KeyB')
    stepMatch(m, dt, dir, shield)
    const { x, time, beat, burst, cast: shot } = m
    const attack = hazard(m)
    shadows[1].position.set(m.rivalX, 0.04, 352)
    shadows[1].material.opacity = 0.32 - 0.08 * m.leap
    const impact = burst ? Math.max(0, 1 - burst.age * 3) : 0
    const art = shot && arts[shot.index]
    strikes.settle()
    fighter(
      hero,
      x,
      362,
      Math.atan2(m.rivalX - x, -10),
      shield && !shot ? 0.6 : 0,
      dir && !m.result,
      !m.hp,
      burst?.caught ? impact : 0,
    )
    if (shot && shot !== thrown)
      strikes.perform(id, shot.index, {
        from: hand.set(x, 0, 362),
        to: aim.set(m.rivalX, 0, 352),
        wind: art.windup,
        fly: 0.32,
      })
    thrown = shot
    strikes.pose(dt, hero.actor, hero.rig, camera)
    shadows[0].position.set(hero.actor.position.x, 0.04, hero.actor.position.z)
    const foe = fighter(
      rival,
      m.rivalX,
      352,
      Math.atan2(x - m.rivalX, 10),
      T.MathUtils.smoothstep(beat, 1.5, 2),
      Math.abs(lastX - m.rivalX) > dt * 0.55,
      !m.enemy,
      burst?.z === 352 ? impact : 0,
    )
    warning.scale.setScalar(attack.radius / 1.25)
    warning.visible = beat >= 1.65 && !m.result
    warning.position.set(m.target, 0.08, 362)
    warning.material.opacity = 0.68 + 0.31 * Math.sin(time * 28)
    guard.visible = shield && !m.result
    guard.position.set(x, 1, 362)
    bolt.visible = warning.visible
    if (bolt.visible) {
      const t = T.MathUtils.smoothstep(beat, 2.22, 2.65)
      bolt.position
        .copy(foe.localToWorld(hand.set(0, -0.31, 0)))
        .lerp(aim.set(m.target, 0.85, 362), t)
      bolt.scale.setScalar(((0.7 + t) * attack.radius) / 1.25)
    }
    flare.visible = sparks.visible = !!burst
    if (burst) {
      const a = burst.age
      flare.material.color.setHex(burst.color)
      flare.material.opacity = 1 - a / 0.62
      flare.position.set(burst.x, 0.1, burst.z)
      flare.scale.setScalar(0.35 + 7 * a)
      for (let i = 0; i < sparks.count; i++) {
        const angle = i * 2.4,
          r = (2 + (i % 9)) * a
        pose.position.set(
          burst.x + Math.cos(angle) * r,
          Math.max(0.02, 0.97 + (i % 13) * a - 15 * a * a),
          burst.z + Math.sin(angle) * r,
        )
        pose.rotation.set(a * 7, angle, a * 11)
        pose.scale.set(0.035, 0.055, 0.14 + (i % 4) * 0.05)
        pose.updateMatrix()
        sparks.setMatrixAt(i, pose.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
    }
    const special = shot?.index >= 3 && !preferences.steady
    const pull = special ? T.MathUtils.smoothstep(shot.age, 0, 0.56) : 0
    lateral += (x - lateral) * (1 - Math.exp(-dt * 14))
    drift += (pull - drift) * (1 - Math.exp(-dt * 7))
    const portrait = Math.max(0, 1.4 / camera.aspect - 1)
    camera.position.set(
      lateral * 0.81 + 1.95 + drift * 0.91,
      2.32 + 0.17 * drift,
      366.43 + 2.3 * portrait + drift * 0.51,
    )
    camera.lookAt(lateral * 0.49 + m.rivalX * 0.32, 1.1 + 0.17 * m.leap, 357)
    strikes.lens(camera)
    function label(node, value) {
      if (node.textContent !== value) node.textContent = value
    }
    player.style.setProperty('--hp', m.hp + '%')
    enemy.style.setProperty('--hp', m.enemy / 1.8 + '%')
    signal.classList.toggle('alert', warning.visible)
    label(player, name + '  ·  ' + m.hp)
    label(enemy, 'EMBER  ·  ' + m.enemy)
    label(
      signal,
      m.result
        ? m.result + (isTouch() ? '' : '   R  Rematch   K  Return')
        : warning.visible
          ? attack.label
          : isTouch()
            ? 'Dodge left or right'
            : 'A / D   Dodge     B   Guard     K   Return',
    )
    buttons.forEach((b, i) => {
      const locked = i === 3 && m.hits < 3
      const wait = m.ready[i]
      recover(
        b,
        locked ? m.hits / 3 : 1 - Math.min(1, wait / arts[i].cooldown),
        locked ? m.hits + '/3' : wait > 0 ? wait.toFixed(1) : '',
        !!m.result || !!shot || locked || wait > 0,
      )
    })
  }
  return {
    render,
    input,
    over: () => !!m.result,
    show(on) {
      root.visible = on
      hud.hidden = !on
      strikes.settle()
      strikes.stop()
      if (on) {
        strikes.bench()
        arm()
        reset()
      }
    },
  }
}
