import { techniques } from './techniques.js'
import * as T from 'three'
import { courier } from '../../character/courier.js'
import { arts, cast, match, stepMatch, hazard } from './clash.js'

export function arena(scene, camera, hero) {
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
  const comet = new T.Group()
  root.add(comet)
  const magic = techniques(root, comet, mesh)
  const seed = mesh(new T.IcosahedronGeometry(0.28, 2), 0xfffee1, comet)
  const ribbons = Array.from({ length: 5 }, (_, i) => {
    const arc = mesh(
      new T.TorusGeometry(0.42 + i * 0.045, 0.029, 5, 44, 4.9),
      0xffffff,
      comet,
    )
    arc.material.blending = T.NormalBlending
    arc.material.opacity = 0.87
    arc.rotation.set(i * 1.2, i * 0.63, i * 3)
    return arc
  })
  const halo = mesh(new T.SphereGeometry(0.61, 26, 14), 0xffffff, comet)
  halo.material.opacity = 0.14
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
    '<header><strong></strong><b></b><strong></strong></header><footer>' +
    arts
      .map(
        (a, i) =>
          '<button><kbd>' +
          (i + 1) +
          '</kbd> ' +
          a.name +
          ' <span></span></button>',
      )
      .join('') +
    '</footer>'
  document.body.append(hud)
  const buttons = [...hud.querySelectorAll('button')]
  const [player, signal, enemy] = hud.firstChild.children
  let m
  function reset() {
    m = match()
  }
  function input(code) {
    if (code === 'KeyR' && m.result) reset()
    if (code.startsWith('Digit')) cast(m, Number(code.slice(-1)) - 1)
  }
  buttons.forEach((b, i) => (b.onclick = () => cast(m, i)))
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
  let delta = 0
  function render(dt, keys) {
    delta = dt
    const lastX = m.rivalX
    const dir = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
    const shield = keys.has('KeyB')
    stepMatch(m, dt, dir, shield)
    const { x, time, beat, burst, cast: shot } = m
    const attack = hazard(m)
    shadows[0].position.set(m.x, 0.04, 362)
    shadows[1].position.set(m.rivalX, 0.04, 352)
    shadows[1].material.opacity = 0.32 - 0.08 * m.leap
    const impact = burst ? Math.max(0, 1 - burst.age * 3) : 0
    const art = shot && arts[shot.index]
    const elbow = fighter(
      hero,
      x,
      362,
      Math.atan2(m.rivalX - x, -10),
      shot ? Math.min(1, shot.age * 9) : shield ? 0.6 : 0,
      dir && !m.result,
      !m.hp,
      burst?.caught ? impact : 0,
    )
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
    magic(shot, burst, time, art?.windup, m.rivalX)
    comet.visible = !!shot
    if (shot) {
      const t = T.MathUtils.clamp((shot.age - art.windup) / 0.32, 0, 1)
      comet.position
        .copy(elbow.localToWorld(hand.set(0, -0.31, 0)))
        .lerp(aim.set(m.rivalX, 1.22 + m.leap, 352), t)
      comet.position.y +=
        Math.sin(Math.PI * t) * (shot.index === 1 ? 2.3 : 0.38)
      comet.rotation.set(
        shot.index === 1 ? 0.36 : 0,
        shot.index === 3 ? -0.6 : Math.atan2(x - m.rivalX, 10),
        shot.index === 0 ? 0 : time * 7,
      )
      seed.visible = shot.index !== 3
      halo.visible = shot.index !== 2
      comet.scale.setScalar(
        (0.6 + shot.index * 0.43) * Math.min(1, shot.age / art.windup),
      )
      halo.material.color.setHex(art.color)
      seed.scale.set(1, 1, shot.index === 2 ? 4 : 1)
      for (const arc of ribbons) {
        arc.visible = shot.index === 3 || shot.index === 2
        arc.material.color.setHex(art.color)
        arc.rotation.z += dt * 8
      }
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
    const sweep = shot?.index === 3 ? Math.sin((Math.PI * shot.age) / 1.08) : 0
    camera.position.set(
      x + 1.6 + sweep * 2.25,
      2.02 + 0.24 * Math.sin(time * 0.9) + impact * 0.13 * Math.sin(time * 115),
      365.25 - sweep * 2.2,
    )
    camera.lookAt(x * 0.44 + m.rivalX * 0.28, 1.03 + 0.24 * m.leap, 357)
    function label(node, value) {
      if (node.textContent !== value) node.textContent = value
    }
    player.style.setProperty('--hp', m.hp + '%')
    enemy.style.setProperty('--hp', m.enemy / 1.8 + '%')
    signal.classList.toggle('alert', warning.visible)
    label(player, 'REED  ·  ' + m.hp)
    label(enemy, 'EMBER  ·  ' + m.enemy)
    label(
      signal,
      m.result
        ? m.result + '   R  Rematch   K  Return'
        : warning.visible
          ? attack.label
          : 'A / D   Dodge     B   Guard     K   Return',
    )
    buttons.forEach((b, i) => {
      const locked = i === 3 && m.hits < 3
      b.disabled = !!m.result || !!shot || locked || m.ready[i] > 0
      label(
        b.lastChild,
        locked ? m.hits + '/3' : m.ready[i] > 0 ? m.ready[i].toFixed(1) : '',
      )
    })
  }
  return {
    render,
    input,
    show(on) {
      root.visible = on
      hud.hidden = !on
      if (on) reset()
    },
  }
}
