import { starts, spawn, walkSpeed, district, move } from './walk.js'

export function walkingControls(canvas) {
  const controls = document.querySelector('#walk-controls')
  const name = document.querySelector('#district')
  const lighting = document.querySelector('#light')
  const places = document.querySelector('#places')
  const compass = document.querySelector('#needle')
  const stick = document.querySelector('#stick')
  const keys = new Set()
  let pose, dusk, drag, finger
  let side = 0
  let ahead = 0

  for (const start of starts) places.add(new Option(start.name, start.id))
  function setLight(value) {
    dusk = value
    lighting.setAttribute('aria-pressed', String(dusk))
    lighting.querySelector('span').textContent = dusk ? 'Dusk' : 'Noon'
    lighting.title = dusk ? 'Switch to noon' : 'Switch to dusk'
  }
  function visit(id) {
    pose = spawn(id)
    places.selectedIndex = 0
  }
  places.onchange = () => {
    visit(places.value)
    places.blur()
  }
  lighting.onclick = () => setLight(!dusk)

  function release() {
    keys.clear()
    drag = finger = null
    side = ahead = 0
    stick.firstElementChild.style.transform = ''
  }
  addEventListener('blur', release)
  document.addEventListener('visibilitychange', release)
  const bindings = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']
  addEventListener('keydown', event => {
    if (!pose || event.target === places || event.altKey || event.metaKey || event.ctrlKey) return
    if (!bindings.includes(event.code)) return
    event.preventDefault()
    keys.add(event.code)
  })
  addEventListener('keyup', e => keys.delete(e.code))

  canvas.onpointerdown = event => {
    if (!pose || drag || event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    drag = event
  }
  canvas.onpointermove = event => {
    if (drag?.pointerId !== event.pointerId) return
    pose.yaw -= (event.clientX - drag.clientX) * 0.005
    pose.pitch = Math.max(-1.25, Math.min(1.25, pose.pitch + (event.clientY - drag.clientY) * 0.005))
    drag = event
  }
  canvas.onlostpointercapture = () => { drag = null }

  function steer(event) {
    if (event.pointerId !== finger) return
    const rect = stick.getBoundingClientRect()
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    const length = Math.max(26, Math.hypot(x, y))
    side = x / length
    ahead = -y / length
    stick.firstElementChild.style.transform = `translate(${side * 26}px, ${-ahead * 26}px)`
  }
  stick.onpointerdown = event => {
    finger = event.pointerId
    stick.setPointerCapture(finger)
    steer(event)
  }
  stick.onpointermove = steer
  stick.onlostpointercapture = () => {
    side = ahead = 0
    finger = null
    stick.firstElementChild.style.transform = ''
  }

  function open(active, params) {
    release()
    controls.hidden = !active
    document.body.classList.toggle('walking', active)
    if (!active) {
      pose = null
      return
    }
    visit(params.get('walk'))
    setLight(params.has('dusk'))
  }

  function update(scene, dt, time) {
    const pressed = key => Number(keys.has(key))
    pose.yaw += (pressed('ArrowRight') - pressed('ArrowLeft')) * dt * 1.9
    const forward = ahead + Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'))
    const right = side + pressed('KeyD') - pressed('KeyA')
    const speed = dt * walkSpeed / Math.max(1, Math.hypot(forward, right))
    const sin = Math.sin(pose.yaw)
    const cos = Math.cos(pose.yaw)
    move(pose, speed * (forward * sin + right * cos), speed * (right * sin - forward * cos))
    const location = district(pose)
    if (name.textContent !== location) name.textContent = location
    compass.style.transform = `rotate(${-pose.yaw}rad)`
    scene.renderWalk(pose, dusk, time)
  }
  return { open, update }
}
