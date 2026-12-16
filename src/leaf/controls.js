import { views, eye, move, travel, clamp } from './route.js'

export function controls(camera, canvas, changeLight) {
  const get = (id) => document.getElementById(id)
  const keys = new Set()
  const params = new URLSearchParams(location.search)
  const marker = get('marker')
  let index,
    drag,
    dusk = false,
    auto = false,
    elapsed = 0,
    stickX = 0,
    stickY = 0
  camera.rotation.order = 'YXZ'
  function show(i) {
    index = (i + views.length) % views.length
    const v = views[index]
    camera.position.set(...v.at)
    camera.lookAt(...v.to)
    get('place').value = v.name
  }
  function walk(value) {
    auto = value
    get('walk').setAttribute('aria-pressed', String(value))
    if (auto) {
      show(2)
      elapsed = 0
      get('place').value = 'Village walk'
    } else get('place').value = views[index].name
  }
  function jump(i) {
    walk(false)
    show(i)
  }
  function time() {
    dusk = !dusk
    changeLight(dusk)
    get('time').setAttribute('aria-pressed', String(dusk))
  }
  async function full() {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }
  if (!document.fullscreenEnabled) get('full').style.display = 'none'
  get('prev').onclick = () => jump(index - 1)
  get('next').onclick = () => jump(index + 1)
  get('time').onclick = time
  get('full').onclick = full
  get('walk').onclick = () => walk(!auto)
  show(
    Math.max(
      0,
      views.findIndex((v) => v.id === params.get('view')),
    ),
  )
  if (params.has('dusk')) time()
  if (params.has('walk')) walk(true)
  if (params.has('clean')) get('hud').classList.add('hidden')
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    keys.add(e.code)
    if (e.repeat) return
    if (views[e.key - 1]) jump(e.key - 1)
    if (e.code === 'KeyT') time()
    if (e.code === 'KeyF' && document.fullscreenEnabled) full()
    if (e.code === 'KeyH') get('hud').classList.toggle('hidden')
    if (e.code === 'KeyR') walk(!auto)
    if (e.code === 'BracketLeft') jump(index - 1)
    if (e.code === 'BracketRight') jump(index + 1)
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => {
    keys.clear()
    drag = null
    reset()
  })
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = e
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || drag.pointerId !== e.pointerId) return
    camera.rotation.y -= (e.clientX - drag.clientX) * 0.0038
    camera.rotation.x = clamp(camera.rotation.x - (e.clientY - drag.clientY) * 0.0038, -1.38, 1.38)
    drag = e
  })
  canvas.addEventListener('lostpointercapture', () => {
    drag = null
  })
  const pad = get('pad')
  function reset() {
    stickX = stickY = 0
    pad.firstElementChild.style.transform = ''
  }
  function steer(e) {
    if (!pad.hasPointerCapture(e.pointerId)) return
    const r = pad.getBoundingClientRect()
    const dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2
    const len = Math.max(26, Math.hypot(dx, dy))
    stickX = dx / len
    stickY = -dy / len
    pad.firstElementChild.style.transform = 'translate(' + stickX * 26 + 'px,' + -stickY * 26 + 'px)'
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    steer(e)
  }
  pad.onpointermove = steer
  pad.onlostpointercapture = reset
  const pressed = (a, b) => Number(keys.has(a) || keys.has(b))
  return (dt) => {
    const pos = camera.position
    const forward = stickY + pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown')
    const right = stickX + pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft')
    if (forward || right) {
      if (auto) walk(false)
      if (pos.y > eye + 1) show(2)
      const speed = pressed('ShiftLeft', 'ShiftRight') ? 9 : 4
      const [x, z] = move(pos.x, pos.z, camera.rotation.y, forward, right, dt * speed)
      pos.set(x, eye, z)
      const location = z > 45 ? 1 : z < -21 ? 4 : index === 3 && Math.abs(z - 24) < 3 ? 3 : 2
      if (index !== location) {
        index = location
        get('place').value = views[index].name
      }
    } else if (auto) {
      elapsed += dt
      pos.set(0, eye + 0.018 * Math.sin(12 * elapsed), travel(elapsed))
    }
    marker.setAttribute(
      'transform',
      'translate(' +
        pos.x * 0.79 +
        ' ' +
        pos.z * 0.79 +
        ') rotate(' +
        (-camera.rotation.y * 180) / Math.PI +
        ')',
    )
  }
}
