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

export function tempest() {
  const input = commands(),
    root = new T.Group()
  const sphere = new T.SphereGeometry(1, 24, 16),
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
  const aim = new T.Vector3(),
    here = new T.Vector3()
  let marks = [],
    label = 'Drill',
    elapsed = 0
  function clear() {
    root.visible = false
    input.bar.hidden = true
    input.read()
    marks = []
    label = 'Drill'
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
