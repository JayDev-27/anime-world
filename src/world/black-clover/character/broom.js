import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { damp } from './ease.js'

const V = (x, y, z) => new T.Vector3(x, y, z)
/** A witch's broom, handle forward along +z, a little over two metres long. */
export function broomGeometry(twigs = 210) {
  const parts = []
  const add = (g, color) => {
    const f = g.index ? g.toNonIndexed() : g
    f.deleteAttribute('uv')
    const c = new T.Color(color),
      n = f.attributes.position.count
    const rgb = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(rgb, i * 3)
    f.setAttribute('color', new T.BufferAttribute(rgb, 3))
    parts.push(f)
  }
  const stick = new T.CatmullRomCurve3([
    V(0, 0.02, -0.62),
    V(0, 0, -0.1),
    V(0, 0.02, 0.5),
    V(0, 0.09, 1.2),
  ])
  add(new T.TubeGeometry(stick, 26, 0.026, 9), 0x7a5232)
  add(new T.SphereGeometry(0.034, 12, 9).translate(0, 0.09, 1.2), 0xc59a4a)
  for (const [z, r] of [
    [-0.6, 0.052],
    [-0.68, 0.075],
    [-0.76, 0.09],
  ])
    add(new T.TorusGeometry(r, 0.012, 7, 20).translate(0, 0.02, z), 0x8f2f2a)
  // Birch twigs, bound at the neck and loose at the end.
  for (let i = 0; i < twigs; i++) {
    const a = i * 2.39996,
      k = Math.sqrt((i + 0.5) / twigs)
    const x = Math.cos(a) * k,
      y = Math.sin(a) * k,
      len = 1.42 + 0.17 * Math.sin(i * 7.7)
    const twig = new T.CatmullRomCurve3([
      V(x * 0.03, 0.02 + y * 0.03, -0.55),
      V(x * 0.15, 0.02 + y * 0.14, -0.9),
      V(x * 0.19, 0.01 + y * 0.17, -1.16),
      V(x * 0.13 + 0.02 * Math.sin(i), y * 0.12, -len),
    ])
    add(
      new T.TubeGeometry(twig, twigs > 90 ? 6 : 3, twigs > 90 ? 0.0075 : 0.016, 3),
      [0xb08345, 0x94682f, 0xc79c5c, 0x7c5729][i % 4],
    )
  }
  const g = mergeGeometries(parts)
  for (const p of parts) p.dispose()
  return g
}
/** Sit astride: hands on the handle, knees up, body leaning into the speed. */
export function astride({ hips, chest, head, limbs }, k, pace, lean, t) {
  const mix = (o, x, y, z) => {
    o.rotation.x = T.MathUtils.lerp(o.rotation.x, x, k)
    o.rotation.y = T.MathUtils.lerp(o.rotation.y, y, k)
    o.rotation.z = T.MathUtils.lerp(o.rotation.z, z, k)
  }
  const sway = Math.sin(t * 2.1) * 0.02
  mix(hips, 0.16 + 0.24 * pace, 0, sway)
  mix(chest, 0.14 + 0.2 * pace, 0, -lean * 0.18)
  mix(head, -0.24 - 0.36 * pace, lean * 0.16, 0)
  for (const { s, arm, fore, thigh, knee, foot } of limbs) {
    // Counter the deeper torso lean at speed so wrists stay above the shaft.
    mix(arm, -0.64 - 0.81 * pace, 0, -s * 0.31 - lean * (0.02 + 0.096 * pace))
    mix(fore, -0.34 + 0.1 * pace, 0, 0)
    mix(thigh, -1.05 - 0.1 * pace, 0, s * 0.2)
    mix(knee, 1.5 + 0.22 * pace + sway, 0, 0)
    mix(foot, 0.42, 0, 0)
  }
}

/** The traveler's own broom. It arrives in the hand and leaves the same way. */
export function broom(scene, material) {
  const mesh = new T.Mesh(broomGeometry(), material)
  mesh.name = 'Broom'
  mesh.castShadow = true
  mesh.visible = false
  scene.add(mesh)
  let k = 0,
    lean = 0,
    pitch = 0,
    pace = 0
  return {
    mesh,
    get riding() {
      return k
    },
    get pace() {
      return pace
    },
    update(dt, on, speed, turn, climb, rig, t) {
      k = damp(k, on ? 1 : 0, 9, dt)
      if (!on && k < 0.01) k = 0
      lean = damp(lean, on ? turn : 0, 5, dt)
      pitch = damp(pitch, on ? climb : 0, 5, dt)
      pace = damp(pace, on ? speed : 0, 4, dt)
      mesh.visible = k > 0.03
      if (!k) return
      const { root } = rig
      root.rotation.order = 'YXZ'
      root.rotation.z = -lean * 0.42 * k
      root.rotation.x = -pitch * 0.42 * k
      root.userData.grip = k
      astride(rig, k, pace, lean, t)
      root.updateMatrixWorld(true)
      // The hip height follows the seated animation. Pitch the handle around
      // that contact point so climbing and banking cannot pull it sideways.
      mesh.position.copy(rig.hips.position)
      mesh.position.y -= 0.075
      mesh.position.z += 0.02
      mesh.position.applyQuaternion(root.quaternion).add(root.position)
      mesh.quaternion.copy(root.quaternion)
      mesh.rotateX(-0.06)
      mesh.scale.setScalar(0.35 + 0.65 * k)
    },
    leave() {
      k = lean = pitch = pace = 0
      mesh.visible = false
    },
  }
}
