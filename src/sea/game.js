import * as T from 'three'
import { atmosphere } from '../leaf/landscape.js'
import { surface } from '../leaf/surfaces.js'
import { onPreferences } from '../entry/settings.js'
import { city } from './city.js'
import { ocean } from './water.js'
import { railway, locomotive } from './line.js'
import { points, bridgeHeight, move, trainX, rideSeconds, aboard } from './route.js'
import './sea.css'

export function sail() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(63, 1, 0.08, 1400)
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  const canvas = renderer.domElement
  const clock = { value: 0 }
  atmosphere({ scene, mat: { breeze: clock } })(false)
  const sun = scene.getObjectByProperty('isDirectionalLight', true)
  scene.fog = new T.FogExp2(0xb2deef, 0.00195)
  sun.intensity = 2.62
  sun.shadow.mapSize.set(4096, 4096)
  Object.assign(sun.shadow.camera, { left: -142, right: 142, top: 142, bottom: -142 })
  sun.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  city(scene, clock)
  railway(scene)
  const refresh = ocean(scene, clock, surface('sky'))
  const train = locomotive(scene)
  const root = document.createElement('section')
  root.id = 'seaway'
  root.innerHTML = `<header><div class="rose">✥</div><div><small>REALM 02 &nbsp; / &nbsp; GRAND LINE</small><h1></h1></div></header>
 <nav><button id="vista">Panorama</button><button id="route">Destinations</button><a href="./">Exit</a></nav>
 <aside hidden></aside>
 <div class="guides"><span>WASD · Move</span><span>Drag · Look</span><span>Shift · Run</span><span>Space · Jump</span></div>
 <button id="travel" hidden></button><div id="pad"><i></i></div>
 <div id="journey" hidden><small>SEA TRAIN</small><strong></strong><progress max="1"></progress></div>`
  const find = (id) => root.querySelector(id)
  const title = find('h1'),
    travel = find('#travel'),
    menu = find('aside'),
    journey = find('#journey')
  const p = { ...points[0] }
  let pitch = 0.12,
    stop = 0,
    ride = null,
    overview = false,
    jump = 0,
    vy = 0,
    last = 0
  const pressed = new Set(),
    stick = new T.Vector2()
  const start = new URLSearchParams(location.search)
  try {
    stop = sessionStorage.getItem('aw:sea-stop') === '1' ? 1 : 0
  } catch {
    /* Storage is optional */
  }
  const label = () => (stop ? 'Water Seven' : 'Enies Lobby')
  const resize = () => {
    camera.aspect = innerWidth / innerHeight
    camera.fov = camera.aspect < 0.9 ? 78 : 61
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight)
    refresh()
  }
  onPreferences((q) => {
    renderer.setPixelRatio(
      (Math.min(devicePixelRatio, 2, Math.sqrt(8294400 / (innerWidth * innerHeight))) *
        q.renderScale) /
        100,
    )
    resize()
  })
  addEventListener('resize', resize)
  const remember = () => {
    try {
      sessionStorage.setItem('aw:sea-stop', String(stop))
    } catch {
      /* Session-only travel */
    }
  }
  function place(i) {
    const v = points[i]
    Object.assign(p, v)
    jump = vy = 0
    pitch = i === 2 ? -0.07 : i === 3 ? 0.48 : 0.075
    overview = false
    menu.hidden = true
    refresh()
  }
  place(stop ? 4 : 0)
  function board() {
    if (overview) {
      overview = false
      refresh()
      return
    }
    if (ride !== null || !aboard(p, stop)) return
    ride = 0
    menu.hidden = true
    p.yaw = stop ? 1.16 : -1.16
    pitch = -0.15
    find('#journey strong').textContent = label()
  }
  travel.onclick = board
  find('#route').onclick = () => {
    if (!menu.hidden) {
      menu.hidden = true
      return
    }
    menu.replaceChildren()
    for (const index of stop ? [4] : [0, 1, 3, 2]) {
      const b = document.createElement('button')
      b.textContent = points[index].name
      b.onclick = () => place(index)
      menu.append(b)
    }
    menu.hidden = false
  }
  find('#vista').onclick = () => {
    overview = !overview
    menu.hidden = true
    refresh()
  }
  const reset = () => {
    pressed.clear()
    stick.set(0, 0)
    find('#pad i').style.transform = ''
  }
  addEventListener('blur', reset)
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return
    if (e.code === 'KeyE' && !e.repeat) board()
    if (e.code === 'Space' && ride === null && !overview && !jump && !e.repeat) {
      e.preventDefault()
      vy = 6.2
    }
    pressed.add(e.code)
  })
  addEventListener('keyup', (e) => pressed.delete(e.code))
  function drag(node, fn, release) {
    let id = null,
      x,
      y
    node.onpointerdown = (e) => {
      if (id !== null) return
      node.setPointerCapture(e.pointerId)
      id = e.pointerId
      x = e.clientX
      y = e.clientY
    }
    node.onpointermove = (e) => {
      if (e.pointerId !== id) return
      fn(e.clientX - x, e.clientY - y, e)
      x = e.clientX
      y = e.clientY
    }
    node.onlostpointercapture = () => {
      id = null
      release?.()
    }
  }
  drag(canvas, (x, y) => {
    if (!overview) {
      p.yaw -= x * 0.004
      pitch -= y * 0.004
    }
  })
  drag(
    find('#pad'),
    (x, y, e) => {
      const bounds = find('#pad').getBoundingClientRect()
      stick
        .set(e.clientX - bounds.left - bounds.width / 2, e.clientY - bounds.top - bounds.height / 2)
        .clampLength(0, 34)
      find('#pad i').style.transform = 'translate(' + stick.x + 'px,' + stick.y + 'px)'
      stick.divideScalar(34)
    },
    reset,
  )
  const key = (k) => Number(pressed.has(k))
  const direction = new T.Vector2()
  const write = (o, s) => {
    if (o.textContent !== s) o.textContent = s
  }
  function draw(now) {
    const dt = document.querySelector('dialog[open]') ? 0 : Math.min(0.08, (now - last) * 0.001)
    last = now
    clock.value += dt
    p.yaw += (key('ArrowLeft') - key('ArrowRight')) * dt * 1.65
    pitch = T.MathUtils.clamp(pitch + (key('ArrowUp') - key('ArrowDown')) * dt * 1.35, -1.45, 1.35)
    let x = trainX(stop, 0),
      speed = 0
    if (ride !== null) {
      ride += dt
      x = trainX(stop, ride)
      speed = (trainX(stop, ride + 0.01) - x) * 100
      find('progress').value = ride / rideSeconds
      if (ride >= rideSeconds) {
        stop = 1 - stop
        ride = null
        place(stop ? 4 : 2)
        remember()
        if (!stop) p.yaw = 0
        sun.target.position.x = stop * 760
        sun.position.x = stop * 760 - 259
        renderer.shadowMap.needsUpdate = true
      }
    }
    train(x + 11, clock.value, speed)
    if (overview) {
      camera.position.set(stop ? 830 : 113, stop ? 76 : 109, stop ? 163 : 219)
      camera.lookAt(stop ? 760 : 0, stop ? 12 : 32, stop ? 43 : -51)
    } else {
      if (ride === null) {
        const distance =
          (key('ShiftLeft') || key('ShiftRight') || stick.length() > 0.9 ? 10 : 5.2) * dt
        direction
          .set(key('KeyD') - key('KeyA') + stick.x, key('KeyW') - key('KeyS') - stick.y)
          .clampLength(0, 1)
          .multiplyScalar(distance)
        const a = Math.cos(p.yaw),
          b = Math.sin(p.yaw)
        move(p, direction.x * a - direction.y * b, -direction.x * b - direction.y * a)
        vy -= 16 * dt
        jump = Math.max(0, jump + vy * dt)
        if (!jump) vy = 0
        camera.position.set(p.x, 4.23 + bridgeHeight(p.x, p.z) + jump, p.z)
      } else camera.position.set(x, 7.35 + 0.045 * Math.sin(ride * 15), 96)
      camera.rotation.set(pitch, p.yaw, 0, 'YXZ')
    }
    write(
      title,
      ride !== null
        ? 'Sea Railway'
        : stop
          ? 'Enies Lobby'
          : overview
            ? 'Water Seven'
            : p.x > 21
              ? 'Blue Station'
              : p.x < -21
                ? 'Dock One'
                : p.z < 1
                  ? 'Fountain Quay'
                  : 'Water Seven',
    )
    journey.hidden = ride === null
    find('#route').hidden = find('#vista').hidden = ride !== null
    travel.hidden = ride !== null || (!overview && !aboard(p, stop))
    write(travel, overview ? 'Return to street' : 'E  ·  Board for ' + label())
    canvas.dataset.stop = String(stop)
    canvas.dataset.position = [p.x.toFixed(2), p.z.toFixed(2)].join(',')
    renderer.render(scene, camera)
    requestAnimationFrame(draw)
  }
  if (stop) {
    sun.position.x += 760
    sun.target.position.x = 760
  }
  document.title = 'Anime World · Sea Railway'
  document.getElementById('hud').style.display = 'none'
  document.body.append(canvas, root)
  if (start.has('clean')) root.hidden = true
  draw(performance.now())
  document.getElementById('launch').remove()
}
