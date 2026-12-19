import { residents, errand } from './life.js'
import * as T from 'three'
import { eye } from '../leaf/route.js'
import { floor, sites, houses } from './route.js'
import { build } from './world.js'
export function start() {
  const renderer = new T.WebGLRenderer({ antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(69, 1, 0.05, 600)
  const canvas = renderer.domElement
  document.querySelector('#launch').remove()
  document.querySelector('#hud').hidden = true
  const hud = document.createElement('div')
  hud.style.cssText =
    'position:fixed;bottom:5%;left:50%;transform:translateX(-50%);background:#28191ad9;color:#fff1d6;padding:12px 22px;border-top:2px solid #e2ad63;z-index:100;white-space:pre;text-align:center;font:16px Manrope'
  document.body.append(canvas, hud)
  function resize() {
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', resize)
  scene.background = new T.Color(0x93c9e2)
  scene.fog = new T.FogExp2(0xf6d6ae, 0.006)
  const sun = new T.DirectionalLight(0xffebcd, 2.1)
  sun.position.set(48, 85, 35)
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0xe1abb0, 1.7))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -100,
    right: 100,
    bottom: -100,
    top: 100,
    near: 0.1,
    far: 260,
  })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.045
  const refine = build(scene)
  const tick = residents(scene),
    talk = errand()
  let near,
    roof,
    message = '',
    until = 0
  const keys = new Set()
  let x = 0,
    z = 182,
    y = 0,
    v = 0,
    yaw = 0,
    pitch = 0,
    map = false
  canvas.onclick = () => canvas.requestPointerLock()
  document.onmousemove = (e) => {
    if (document.pointerLockElement) {
      yaw -= e.movementX * 0.002
      pitch = T.MathUtils.clamp(pitch - e.movementY * 0.002, -1.4, 1.4)
    }
  }
  onblur = () => keys.clear()
  onkeyup = (e) => keys.delete(e.code)
  onkeydown = (e) => {
    keys.add(e.code)
    if (e.repeat) return
    if (e.code === 'KeyM') {
      map = !map
      until = 0
    }
    if (e.code === 'KeyE' && near && !map) {
      message = talk(near)
      until = performance.now() + 5000
    }
    if (e.code === 'KeyR' && roof && !map) {
      x = roof.x
      z = roof.z
      y = roof.h
      v = 0
    }
    if (e.code === 'KeyL') {
      const dusk = sun.intensity > 1
      sun.intensity = dusk ? 0.55 : 2.1
      scene.background.set(dusk ? 0x674457 : 0x93c9e2)
      scene.fog.color.set(dusk ? 0xc37763 : 0xf6d6ae)
    }
    if (map && sites[e.key - 1]) {
      z = sites[e.key - 1][1]
      x = y = v = yaw = 0
      pitch = z === -21 ? 0.51 : 0
      map = false
    }
    if (e.code === 'Space' && y === floor(x, z)) v = 10
  }
  let last = performance.now()
  renderer.setAnimationLoop((t) => {
    const dt = Math.min(0.06, (t - last) / 1000)
    last = t
    const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b))
    yaw += axis('ArrowLeft', 'ArrowRight') * dt * 2
    pitch = T.MathUtils.clamp(
      pitch + axis('ArrowUp', 'ArrowDown') * dt,
      -1.4,
      1.4,
    )
    const f = axis('KeyW', 'KeyS'),
      s = axis('KeyD', 'KeyA'),
      step =
        (dt * (keys.has('ShiftLeft') ? 10 : 4.5)) /
        Math.max(1, Math.hypot(f, s))
    const nx = x + step * (s * Math.cos(yaw) - f * Math.sin(yaw)),
      nz = z - step * (f * Math.cos(yaw) + s * Math.sin(yaw))
    if (floor(nx, z) <= y + 0.1) x = nx
    if (floor(x, nz) <= y + 0.1) z = nz
    v -= 20 * dt
    y += v * dt
    if (y <= floor(x, z)) {
      y = floor(x, z)
      v = 0
    }
    camera.position.set(x, y + eye, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    near = y < 1 ? tick(x, z, t / 1000) : tick(999, 999, t / 1000)
    roof = houses.find(
      (a) => !a.dome && y < a.h && Math.hypot(x - a.x, z - a.z) < a.r + 3,
    )
    hud.textContent = map
      ? sites.map(([name], i) => i + 1 + '   ' + name).join('\n')
      : t < until
        ? message
        : [near ? 'E   Speak with ' + near : '', roof ? 'R   Climb roof' : '']
            .filter(Boolean)
            .join('     ') ||
          'WASD   Move     Shift   Run     ↔   Look     M   Travel'
    refine(camera)
    renderer.render(scene, camera)
  })
}
