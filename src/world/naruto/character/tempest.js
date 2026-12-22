import { impact as hitSurface, streak } from '../../../render/reactions.ts'
import { listenRealm } from '../../../shared/realm-life.js'
import * as T from 'three'
import { arts, lane, stance, trace } from './drill.js'

function commands() {
  const bar = document.createElement('div')
  bar.id = 'leaf-drill'
  bar.hidden = true
  document.getElementById('hud').append(bar)
  let request = -1
  const icons = [
    'M2 9Q12 1 20 6T12 11Q16 7 19 10 M2 14Q14 10 16 17T7 18',
    'M12 2Q11 8 6 11T9 21Q7 16 13 13Q17 17 14 21Q24 17 16 8L15 12Z',
    'M12 1V6M1 12H6M12 23V18M23 12H18M20 12A8 8 0 1 0 4 12A8 8 0 1 0 20 12M15 12A3 3 0 1 0 9 12A3 3 0 1 0 15 12',
  ]
  const buttons = ['U', 'O', 'L'].map((key, i) => {
    const b = document.createElement('button')
    const name = arts[i]?.name ?? 'Drill'
    b.style.setProperty('--hue', ['#6ceaff', '#ffa45e', '#ffe29c'][i])
    b.title = i === 2 ? 'Set three targets ahead on a clear street' : 'Cast ' + name + ' forward'
    b.setAttribute('aria-label', b.title + ' (' + key + ')')
    b.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="' +
      icons[i] +
      '"/></svg><span>' +
      name +
      '</span><kbd>' +
      key +
      '</kbd>'
    b.onclick = () => {
      request = i
      b.blur()
    }
    bar.append(b)
    return b
  })
  listenRealm('keydown', (e) => {
    if (
      bar.hidden ||
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      document.querySelector('dialog[open]')
    )
      return
    const index = ['KeyU', 'KeyO', 'KeyL'].indexOf(e.code)
    if (index >= 0) buttons[index].click()
  })
  return {
    bar,
    read() {
      const i = request
      request = -1
      return i
    },
    show(label, ready) {
      const span = buttons[2].querySelector('span')
      if (span.textContent !== label) span.textContent = label
      for (const b of buttons) {
        if (b.disabled !== ready < 1) b.disabled = ready < 1
        if (b.style.getPropertyValue('--ready') !== String(ready))
          b.style.setProperty('--ready', ready)
      }
    },
  }
}

function luminous(color) {
  return new T.MeshBasicMaterial({
    color,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  })
}
function mesh(parent, geo, material) {
  const m = new T.Mesh(geo, material)
  parent.add(m)
  return m
}
// Tapered, twisting streamers. One shared strip per orbit, no per-frame tessellation.
function filament() {
  const points = [],
    index = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48,
      a = t * 4.97,
      w = 0.115 * Math.sin(t * Math.PI)
    for (const side of [-1, 1])
      points.push(
        Math.cos(a) * (1 + w * side),
        Math.sin(a) * (1 + w * side),
        0.33 * Math.sin(a * 2) + side * w,
      )
    const k = 2 * i
    if (i) index.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(index)
  return g
}

export function tempest() {
  const input = commands(),
    root = new T.Group(),
    orb = new T.Group(),
    wake = new T.Group()
  root.add(orb, wake)
  const shell = luminous(0xffffff),
    core = luminous(0xeaffff),
    glow = luminous(0x66ddff)
  const sphere = new T.SphereGeometry(1, 24, 16),
    strip = filament(),
    ring = new T.RingGeometry(0.96, 1, 64)
  mesh(orb, sphere, core).scale.setScalar(0.46)
  const mist = mesh(orb, sphere, glow)
  mist.scale.setScalar(0.96)
  const arcs = Array.from({ length: 8 }, () => mesh(orb, strip, shell))
  const shock = mesh(wake, ring, shell),
    halo = mesh(wake, ring, glow)
  const sparks = new T.InstancedMesh(new T.OctahedronGeometry(), shell, 76)
  sparks.frustumCulled = false
  wake.add(sparks)
  const seals = Array.from({ length: 3 }, () => {
    const g = new T.Group()
    root.add(g)
    mesh(g, new T.TorusGeometry(0.54, 0.035, 6, 40), luminous(0xffd477))
    const jade = new T.MeshBasicMaterial({ color: 0x12384a })
    mesh(g, sphere, jade).scale.set(0.49, 0.49, 0.065)
    mesh(g, ring, luminous(0x64ffff)).scale.setScalar(0.37)
    mesh(g, new T.OctahedronGeometry(0.225), luminous(0xffcf69))
    return g
  })
  const wind = luminous(0x75eaff)
  const soles = [mesh(root, strip, wind), mesh(root, strip, wind)]
  const feathers = new T.InstancedMesh(new T.OctahedronGeometry(), wind, 32)
  feathers.frustumCulled = false
  root.add(feathers)
  const tracks = soles.map(() => Array.from({ length: 16 }, () => new T.Vector3()))
  const ripple = mesh(root, ring, luminous(0xffe6ae))
  const obj = new T.Object3D(),
    aim = new T.Vector3(),
    focus = new T.Vector3()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let cast,
    marks = [],
    label = 'Drill',
    air = false,
    landing = 1,
    elapsed = 0
  function clear() {
    root.visible = false
    input.bar.hidden = true
    input.read()
    cast = null
    marks = []
    label = 'Drill'
    air = false
    landing = 1
  }
  function step(scene, body, state, dt, yaw, open, reset) {
    const { actor, rig } = body
    if (reset) clear()
    if (!rig?.limbs || state.interior || state.guided || state.motion.water?.depth > 0.45) {
      clear()
      return
    }
    if (root.parent !== scene) scene.add(root)
    root.visible = true
    input.bar.hidden = false
    elapsed += dt
    const pos = actor.position
    aim.set(-Math.sin(yaw), 0, -Math.cos(yaw))
    const key = input.read()
    if (!cast && key === 2) {
      if (marks.length) {
        marks = []
        label = 'Drill'
      } else {
        marks = state.roof || state.jump ? [] : lane(pos, aim, open)
        label = marks.length ? '0 / 3' : 'Find space'
      }
    }
    if (!cast && arts[key]) {
      cast = { art: arts[key], age: 0, direction: aim.clone() }
      shell.color.set(cast.art.color)
      glow.color.copy(shell.color)
    }
    const takeoff = !air && state.jump
    if (air !== state.jump) {
      landing = 0
      ripple.position.copy(pos)
      ripple.position.y += 0.055
      air = state.jump
    }
    landing += dt
    ripple.visible = landing < 0.42
    ripple.rotation.x = -Math.PI / 2
    ripple.scale.setScalar(0.24 + landing * (air ? 2.8 : 4.3))
    ripple.material.opacity = 0.74 * Math.max(0, 1 - landing / 0.42)
    feathers.visible = air
    soles.forEach((m, i) => {
      m.visible = air
      if (!air) return
      rig.limbs[i].foot.getWorldPosition(m.position)
      const path = tracks[i]
      if (takeoff) for (const v of path) v.copy(m.position)
      for (let j = path.length - 1; j >= 0; j--) {
        const v = path[j],
          prev = path[j - 1] ?? m.position
        v.lerp(prev, 1 - Math.exp(-dt * 47))
        const w = 0.052 * (1 - j / path.length)
        obj.position.copy(v)
        obj.lookAt(prev)
        obj.scale.set(w, w, v.distanceTo(prev) + 0.055)
        obj.updateMatrix()
        feathers.setMatrixAt(i * path.length + j, obj.matrix)
      }
      feathers.instanceMatrix.needsUpdate = true
      m.rotation.set(-1.2, 0.3 * i, elapsed * 15 + i * 3)
      m.scale.set(0.19, 0.29, 0.16)
    })
    orb.visible = wake.visible = false
    if (cast) {
      const c = cast,
        a = c.art
      c.age += dt
      const t = c.age - a.charge
      if (t < 0.46) {
        actor.rotation.y = Math.atan2(c.direction.x, c.direction.z)
        stance(rig, c.age, a.charge)
      }
      if (!c.start) {
        const hand = rig.limbs.find((l) => l.s < 0).elbow
        focus.set(0, -0.43, 0)
        hand.localToWorld(focus)
        if (t >= 0) {
          const path = trace(pos, c.direction, open, marks, a.radius)
          c.start = focus.clone()
          c.end = pos.clone().addScaledVector(c.direction, path.distance)
          c.end.y = path.hit?.y ?? focus.y
          c.hit = path.hit
          c.finale = !!path.hit && marks.length === 1 && path.distance > 8 && !reduced.matches
          c.duration = Math.max(0.04, c.start.distanceTo(c.end) / a.speed)
        }
      }
      if (
        state.jump ||
        aim.dot(c.direction) < 0.998 ||
        Math.hypot(state.motion.vx, state.motion.vz) > 0.1
      )
        c.finale = false
      const impact = t - (c.duration ?? 0)
      const hot = a === arts[1]
      const size = a.radius * 0.48
      const progress = Math.min(1, c.age / a.charge)
      if (t >= 0) focus.lerpVectors(c.start, c.end, Math.min(1, t / c.duration))
      if (t >= 0 && impact < 0 && t - (c.strokeAt ?? -1) >= 0.036) {
        streak(scene, focus)
        c.strokeAt = t
      }
      if (impact >= 0 && c.end && !c.struck) {
        hitSurface(scene, c.end, c.hit ? 'wood' : state.roof ? 'stone' : 'earth', hot)
        c.struck = true
      }
      orb.visible = impact < 0.22
      orb.position.copy(focus)
      orb.scale.setScalar(size * progress * (1 + Math.max(0, impact) * 7))
      core.opacity = Math.max(0, 1 - Math.max(0, impact) * 5)
      shell.opacity = Math.min(1, Math.max(0, 1 - impact / 0.65))
      glow.opacity = 0.21 * shell.opacity
      arcs.forEach((m, i) => {
        m.rotation.set(i * 1.31 + c.age * 4, i * 0.82, c.age * (i % 2 ? 10 : -14))
        m.scale.setScalar(0.91 + 0.19 * Math.cos(i + c.age * 9))
        if (hot) {
          m.rotation.set(i * 0.31, c.age * 8 + i, 1.2)
          m.scale.x *= 1.42 + 0.21 * Math.sin(c.age * 29 + i)
        }
      })
      wake.visible = true
      wake.position.copy(focus)
      wake.quaternion.setFromUnitVectors(obj.position.set(0, 0, 1), c.direction)
      shock.visible = halo.visible = impact >= 0
      if (impact >= 0) {
        if (c.hit) {
          marks = marks.filter((m) => m !== c.hit)
          label = marks.length ? 3 - marks.length + ' / 3' : 'Perfect'
          c.hit = null
        }
        const r = a.radius * (0.4 + 3.5 * Math.sqrt(impact))
        shock.scale.setScalar(r)
        halo.scale.setScalar(r * 1.42)
        halo.rotation.x = 1.12
      }
      for (let i = 0; i < sparks.count; i++) {
        const u = i / sparks.count,
          angle = i * 2.4 + c.age * (impact < 0 ? 6 : 0.35)
        const spread =
          impact >= 0
            ? size + impact * (2 + u * 9) * a.radius
            : size * (0.65 + 0.56 * Math.sin(i * 32)) * progress
        const depth =
          impact >= 0
            ? impact * Math.cos(i * 21) * 4
            : t < 0
              ? size * Math.cos(i + elapsed * 4)
              : -Math.min(t * a.speed, 5) * u
        obj.position.set(
          Math.cos(angle) * spread,
          Math.sin(angle) * spread - 6 * Math.max(impact, 0) ** 2,
          depth,
        )
        obj.rotation.set(0, impact >= 0 ? 1.57 : 0, impact >= 0 ? angle : 0, 'ZYX')
        const width = 0.024 * (1 - u * 0.8) * a.radius
        obj.scale.set(
          width,
          width,
          t < 0 ? 0.049 * progress : impact < 0 ? 0.48 * (1 - u) : 0.09 + u * 0.23,
        )
        obj.updateMatrix()
        sparks.setMatrixAt(i, obj.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
      if (impact > 0.65) cast = null
    }
    seals.forEach((m, i) => {
      m.visible = !!marks[i]
      if (!m.visible) return
      m.position.copy(marks[i])
      m.position.y += 0.11 * Math.sin(elapsed * 3 + i)
      m.lookAt(pos.x, m.position.y, pos.z)
      m.rotation.z = elapsed * 1.4
    })
    input.show(
      label,
      cast ? Math.min(0.99, cast.age / (cast.art.charge + (cast.duration ?? 0.8) + 0.65)) : 1,
    )
  }
  function lens(camera) {
    if (!cast || reduced.matches) return
    const t = cast.age - cast.art.charge
    const push = Math.sin(Math.PI * Math.min(1, cast.age / (cast.art.charge + 0.18)))
    // Keep the boom inside the existing collision envelope. The wider flare
    // windup eases into an over-shoulder insert before the release.
    const close = cast.art === arts[1] ? push : 0
    camera.rotateY(0.082 * close)
    camera.rotateZ(-0.045 * close)
    camera.fov += -6 * push - 6 * close + 3 * Math.exp(-Math.abs(t) * 13)
    camera.updateProjectionMatrix()
  }
  // Cut inside the tested lane on the final seal. Movement or turning releases
  // the camera immediately. No change to the simulation camera or player yaw.
  function finish(camera) {
    if (!cast?.finale || reduced.matches) return
    const time = cast.age - cast.art.charge - cast.duration
    if (time < -0.12 || time > 0.52) return
    camera.position.copy(cast.end).addScaledVector(cast.direction, -5.3 - time * 2)
    camera.position.y -= 0.86
    camera.lookAt(cast.end)
    camera.rotateZ(0.086 * (0.52 - time))
  }
  return { step, clear, lens, finish }
}
