import { impact as hitSurface } from '../../../render/reactions.ts'
import { glyphs, rename, skill } from '../../../entry/skills.js'
import { listenRealm } from '../../../shared/realm-life.js'
import * as T from 'three'
import { lane } from './drill.js'

// The drill and the duel are small buttons above the character's own attacks.
function commands() {
  const bar = document.createElement('div')
  bar.id = 'leaf-drill'
  bar.hidden = true
  document.getElementById('hud').append(bar)
  bar.className = 'skills minor'
  let asked = false
  const button = skill('K', 'Drill', glyphs.target, '#ffe29c')
  button.classList.add('small')
  button.title = 'Set three targets ahead on a clear street (K)'
  button.setAttribute('aria-label', button.title)
  button.onclick = () => {
    asked = true
    button.blur()
  }
  bar.append(button)
  listenRealm('keydown', (e) => {
    if (bar.hidden || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.code === 'KeyK' && !document.querySelector('dialog[open]')) asked = true
  })
  return {
    bar,
    read() {
      const was = asked
      asked = false
      return was
    },
    show: (label) => rename(button, label),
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
    root = new T.Group()
  const sphere = new T.SphereGeometry(1, 24, 16),
    strip = filament(),
    ring = new T.RingGeometry(0.96, 1, 64)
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
    here = new T.Vector3()
  let marks = [],
    label = 'Drill',
    air = false,
    landing = 1,
    elapsed = 0
  function clear() {
    root.visible = false
    input.bar.hidden = true
    input.read()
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
    here.copy(pos)
    aim.set(-Math.sin(yaw), 0, -Math.cos(yaw))
    if (input.read()) {
      if (marks.length) {
        marks = []
        label = 'Drill'
      } else {
        marks = state.roof || state.jump ? [] : lane(pos, aim, open)
        label = marks.length ? '0 / 3' : 'Find space'
      }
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
    seals.forEach((m, i) => {
      m.visible = !!marks[i]
      if (!m.visible) return
      m.position.copy(marks[i])
      m.position.y += 0.11 * Math.sin(elapsed * 3 + i)
      m.lookAt(pos.x, m.position.y, pos.z)
      m.rotation.z = elapsed * 1.4
    })
    input.show(label)
  }
  // The next target worth hitting ahead, for the attacks to lock on to.
  function aimed(range, yaw) {
    const { x, z } = here
    return marks
      .filter((m) => {
        const dx = m.x - x,
          dz = m.z - z
        const d = Math.hypot(dx, dz)
        return d < range && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d > 0.6
      })
      .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]
  }
  function hit(point, radius) {
    const left = marks.filter((m) => {
      if (Math.hypot(m.x - point.x, m.z - point.z) > radius + 0.7) return true
      hitSurface(root.parent, new T.Vector3(m.x, m.y, m.z), 'wood', true)
      return false
    })
    if (left.length === marks.length) return
    marks = left
    label = marks.length ? 3 - marks.length + ' / 3' : 'Perfect'
  }
  return { step, clear, aim: aimed, hit }
}
