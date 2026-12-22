import { activatesControl, listenRealm } from '../../../shared/realm-life.js'
import { preferences } from '../../../entry/settings.js'
import { inOffice, foyer, hall, passage } from './residence.js'
import { locomotion } from '../character/locomotion.js'
import { flight, nextRoof } from './roofs.js'
import { atlas } from './atlas.js'
import { immersion } from './waterline.js'
import { free, sites, buildings, nearest, groundLevel, approach } from './city.js'
import { views, eye, travel, clamp, summit, carvingCamera } from './route.js'

export function controls(
  camera,
  canvas,
  changeLight,
  enter,
  gates,
  visitors,
  office,
  traffic,
  returnToGate,
) {
  const get = (id) => document.getElementById(id)
  const keys = new Set()
  const params = new URLSearchParams(location.search)
  const marker = get('marker')
  let lastYaw,
    index,
    drag,
    dusk = false,
    auto = false,
    elapsed = 0,
    stickX = 0,
    stickY = 0
  camera.rotation.order = 'YXZ'
  let interior = null,
    lastDoor = null,
    target = null,
    elevated = false
  const action = get('action')
  const map = atlas(travelTo, () => {
    walk(false)
    keys.clear()
    returnToGate()
    map.move(camera.position.x, camera.position.z)
    get('place').value = 'Leaf portal'
  })
  const trailhead = sites.find((a) => a.id === 'rock')
  const nearTrail = () =>
    Math.hypot(camera.position.x - trailhead.door[0], camera.position.z - trailhead.door[1]) < 3.5
  let guidedWalk = null
  const residence = buildings.find((a) => a.id === 'tower')
  const inside = () =>
    !interior && !rooftop && !elevated && inOffice(camera.position.x, camera.position.z)
  const lens = (x, z) => free(x, z) && gates.clear(x, z)
  const open = (x, z) =>
    free(x, z) &&
    gates.clear(x, z) &&
    visitors.clear(x, z) &&
    traffic.clear(x, z, camera.position) &&
    (!inOffice(x, z) || foyer(x, z) || office.free(x, z - hall.z))
  const motor = locomotion(open)
  const soak = immersion()
  const { motion } = motor
  let cut = 0
  function hop() {
    if (guidedWalk || soaring || map.modal.open || get('wardrobe').open) return
    if (auto) walk(false)
    if (elevated) show(2)
    motor.jump(!!interior)
  }
  let rooftop = null,
    soaring = null
  function leap(down = false, landing = null) {
    if (rooftop === summit) {
      if (down) travelTo(trailhead)
      return
    }
    if (
      guidedWalk ||
      inside() ||
      interior ||
      auto ||
      soaring ||
      elevated ||
      (motion.air && !landing)
    )
      return
    const to = down ? null : nextRoof(camera.position, camera.rotation.y, rooftop)
    if (down ? !rooftop : !to) return
    const step = flight(camera.position, rooftop, to, landing)
    motor.reset()
    soaring = (dt) => {
      const before = camera.position.y
      const done = step(dt)
      motion.vy = (camera.position.y - before) / Math.max(0.001, dt)
      if (done) {
        motor.reset()
        motion.land = 0.27
        rooftop = to
        if (to) get('place').value = to.a.name + ' · Roof'
        else get('place').value = 'Street'
        if (!landing) camera.rotation.x = to ? -0.18 : 0
        soaring = null
      }
    }
  }
  get('jump').onclick = hop
  get('leap').onclick = () => leap(false)
  get('drop').onclick = () => leap(true)
  function leave() {
    guidedWalk = null
    cut++
    motor.reset()
    soaring = null
    rooftop = null
    if (!interior) return
    enter(null)
    interior = null
  }
  function travelTo(a, returning = false) {
    leave()
    walk(false)
    index = 2
    elevated = false
    const [x, z] = returning ? a.door : approach(a)
    camera.position.set(x, eye + groundLevel(x, z), z)
    // The atlas can reopen before the next animation frame.
    map.move(x, z)
    camera.lookAt(
      a.x,
      a.kind === 'open' ? 2.23 : a.market ? 4.2 : ['academy', 'hospital'].includes(a.id) ? 9 : 6,
      a.z,
    )
    if (a.id === 'ichiraku') camera.lookAt(5.22, 2.92, a.z)
    if (returning) camera.lookAt(a.x, eye, a.z)
    if (a.id === 'forest-road') camera.lookAt(0, 4.8, 92)
    if (a.id === 'forest') camera.lookAt(-155, 3, 69)
    if (a.id === 'river') camera.lookAt(103, 2.41, 6.5)
    if (a.id === 'rock') camera.lookAt(0, 64, -140)
    if (a.id === 'village-gate') camera.lookAt(0, 8, 54)
    if (a.kind === 'exam') camera.lookAt(a.x, returning ? 3.1 : 19, a.z)
    if (a.id === 'woods') camera.lookAt(133, 4.12, 79)
    if (a.id === 'canopy') camera.lookAt(133, 4, 133)
    if (a.id === 'ravine') camera.lookAt(116, 0.71, 207)
    if (a.id === 'south-bank') camera.lookAt(133, 17, 181)
    if (a.id === 'tower') camera.lookAt(0, returning ? 3.03 : 12, -66)
    get('place').value = a.name
  }
  function interact() {
    if (motion.air || soaring || guidedWalk) return
    if (inside() && camera.position.z <= -56.85) return
    if (inside() || (target === residence && !interior && !rooftop && !elevated && !auto)) {
      motor.reset()
      guidedWalk = passage(camera.position)
      camera.rotation.y = guidedWalk.exit ? Math.PI : 0
      camera.rotation.x = 0.04
      return
    }
    if (rooftop === summit) {
      travelTo(trailhead)
      return
    }
    if (!interior && !elevated && !rooftop && !soaring && nearTrail()) {
      jump(views.indexOf(summit))
      return
    }
    if (interior) {
      travelTo(lastDoor, true)
      camera.rotation.y += Math.PI
      camera.rotation.x = 0
      return
    }
    if (!target && !rooftop && !auto && !elevated && visitors.prompt) {
      visitors.talk()
      return
    }
    if (!target || rooftop || soaring || auto || elevated) return
    walk(false)
    cut++
    motor.reset()
    lastDoor = target
    interior = enter(target)
    camera.position.set(interior.spawn[0], eye, interior.spawn[1])
    camera.lookAt(0, 1.35, -2)
    get('place').value = target.name
  }
  action.onclick = interact
  function show(i) {
    leave()
    index = (i + views.length) % views.length
    const v = views[index]
    if (v === summit) rooftop = summit
    elevated = v.fixed === true || (v !== summit && v.at[1] > eye + 1)
    camera.position.set(...(v.id === 'monument' ? carvingCamera(camera.aspect, camera.fov) : v.at))
    camera.lookAt(...v.to)
    get('place').value = v.name
  }
  function walk(value) {
    const wasAuto = auto
    auto = value
    if (auto) {
      show(2)
      elapsed = 0
      get('place').value = 'Village walk'
    } else if (wasAuto) get('place').value = views[index].name
  }
  function jump(i) {
    walk(false)
    show(i)
  }
  function time() {
    dusk = !dusk
    changeLight(dusk)
    document.body.dataset.light = dusk ? 'dusk' : 'day'
  }
  async function full() {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }
  if (!document.fullscreenEnabled) get('full').style.display = 'none'
  get('prev').onclick = () => jump(index - 1)
  get('next').onclick = () => jump(index + 1)
  get('full').onclick = full
  show(
    Math.max(
      0,
      views.findIndex((v) => v.id === params.get('view')),
    ),
  )
  const arrival = [...sites, ...buildings].find((a) => a.id === params.get('site'))
  if (arrival) travelTo(arrival, params.has('door'))
  if (params.has('dusk')) time()
  if (params.has('walk')) walk(true)
  if (params.has('clean')) get('hud').classList.add('hidden')
  listenRealm('keydown', (e) => {
    if (activatesControl(e)) return
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (!map.modal.open && document.querySelector('dialog[open]')) return
    if (get('wardrobe').open || (map.modal.open && e.target.tagName === 'INPUT')) return
    if (e.code === 'KeyM' && !e.repeat) {
      map.open()
      keys.clear()
      return
    }
    if (map.modal.open) return
    keys.add(e.code)
    if (e.code === 'Space') e.preventDefault()
    if (e.repeat) return
    if (e.code === 'Space') hop()
    if (e.code === 'KeyQ') leap()
    if (e.code === 'KeyX') leap(true)
    if (e.code === 'KeyE' && !soaring) interact()
    if (views[e.key - 1]) jump(e.key - 1)
    if (e.code === 'KeyT') time()
    if (e.code === 'KeyF' && document.fullscreenEnabled) full()
    if (e.code === 'KeyH') get('hud').classList.toggle('hidden')
    if (e.code === 'KeyR') walk(!auto)
    if (e.code === 'BracketLeft') jump(index - 1)
    if (e.code === 'BracketRight') jump(index + 1)
  })
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm('blur', () => {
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
    const rate = 0.000038 * preferences.sensitivity
    camera.rotation.y -= (e.clientX - drag.clientX) * rate
    camera.rotation.x = clamp(
      camera.rotation.x - (e.clientY - drag.clientY) * rate * (preferences.invert ? -1 : 1),
      -1.38,
      1.38,
    )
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
    pad.firstElementChild.style.transform =
      'translate(' + stickX * 26 + 'px,' + -stickY * 26 + 'px)'
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    steer(e)
  }
  pad.onpointermove = steer
  pad.onlostpointercapture = reset
  const pressed = (a, b) => Number(keys.has(a) || keys.has(b))
  let northUp
  const state = () => ({
    interior,
    roof: rooftop,
    jump: !!soaring || motion.air,
    guided: !!soaring,
    roaming: !(interior || rooftop || guidedWalk || soaring || auto || elevated || motion.air),
    elevated,
    cut,
    motion,
    lens,
  })
  const update = (dt) => {
    gates.update(dt, interior || elevated ? null : camera.position)
    for (const g of gates.gates) {
      const k = g.residence ? 'residence' : g.sliding ? 'forestGate' : 'mainGate'
      const label = g.open === 1 ? 'open' : g.open === 0 ? 'shut' : 'moving'
      if (canvas.dataset[k] !== label) canvas.dataset[k] = label
    }
    if (map.modal.open || get('wardrobe').open) {
      keys.clear()
      return state()
    }
    const pos = camera.position
    const forward = stickY + pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown')
    const right = stickX + pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft')
    get('jump').hidden = !!(auto || soaring || elevated)
    get('jump').disabled = motion.air
    get('drop').hidden = !rooftop || rooftop === summit || !!soaring || motion.air
    get('leap').hidden =
      !!(interior || inside() || guidedWalk || auto || elevated || soaring || motion.air) ||
      !nextRoof(pos, camera.rotation.y, rooftop)
    if (guidedWalk) {
      if (guidedWalk.step(dt)) guidedWalk = null
      pos.y = eye + groundLevel(pos.x, pos.z)
      get('place').value = residence.name
    } else if (soaring) soaring(dt)
    else if (forward || right || motion.air || motion.vx || motion.vz || motion.land > 0) {
      if (auto) walk(false)
      if (elevated) show(2)
      const landing = motor.step(
        pos,
        dt,
        camera.rotation.y,
        forward,
        right,
        pressed('ShiftLeft', 'ShiftRight'),
        rooftop,
        interior,
      )
      if (landing) leap(true, landing)
      const { x, z } = pos
      if (!interior && !rooftop) {
        const a = nearest(x, z, sites, 10)
        const zone =
          z > 77
            ? Math.hypot(x - 133, z - 181) < 102
              ? 'Forest of Death'
              : 'Forest road'
            : z > 54
              ? 'Forest road'
              : x > 113
                ? 'East district'
                : x < -104
                  ? 'West district'
                  : Math.abs(x - 100) < 9
                    ? 'River walk'
                    : z < -40
                      ? 'Civic quarter'
                      : Math.abs(x) < 17
                        ? 'Market street'
                        : 'Residential lanes'
        if (Math.abs(x) < 5 && z < -32 && z > -51 && forward > 0 && camera.rotation.x > 0.12) {
          camera.rotation.x += (0.046 - camera.rotation.x) * (1 - Math.exp(-dt * 4))
        }
        const label =
          inside() || foyer(x, z)
            ? residence.name
            : z > 63 && a?.id === 'village-gate'
              ? zone
              : a?.name || zone
        if (get('place').value !== label) get('place').value = label
        if (Math.abs(x) < 4) index = z > 45 ? 1 : z < -21 ? 4 : 2
      }
    } else if (auto) {
      elapsed += dt
      pos.set(0, eye + 0.018 * Math.sin(12 * elapsed), travel(elapsed))
    }
    target =
      interior || auto || elevated || soaring || motion.air || rooftop
        ? null
        : nearest(pos.x, pos.z)
    if (!interior && !soaring && !elevated && !rooftop && foyer(pos.x, pos.z)) target = residence
    const label = guidedWalk
      ? ''
      : inside()
        ? pos.z > -56.85
          ? 'E  ·  Leave ' + residence.name
          : ''
        : rooftop === summit
          ? 'E  ·  Return to Hokage Rock'
          : !interior && !rooftop && !elevated && !soaring && nearTrail()
            ? 'E  ·  Take summit trail'
            : interior
              ? 'E  ·  Leave ' + lastDoor.name
              : target
                ? 'E  ·  Enter ' + target.name
                : rooftop || auto || elevated || soaring
                  ? ''
                  : visitors.prompt
    if (action.textContent !== label) action.textContent = label
    action.hidden = !label || motion.air || !!soaring
    map.move(...(interior ? lastDoor.door : [pos.x, rooftop === summit ? -110 : pos.z]))
    const water = soak(dt, pos.x, pos.y - eye, pos.z, !interior && !elevated && !rooftop)
    motion.water = water
    if (canvas.dataset.water !== water.mode) canvas.dataset.water = water.mode
    if (lastYaw !== camera.rotation.y || northUp !== preferences.northUp) {
      northUp = preferences.northUp
      lastYaw = camera.rotation.y
      const degrees = (lastYaw * 180) / Math.PI
      marker.setAttribute('transform', 'rotate(' + (northUp ? -degrees : 0) + ')')
      get('mini').style.rotate = (northUp ? 0 : degrees) + 'deg'
      get('mini').style.transformOrigin = 'center'
      const north = document.querySelector('#hud .map span')
      north.style.left = 50 + 49 * Math.sin(northUp ? 0 : lastYaw) + '%'
      north.style.top = 50 - 49 * Math.cos(northUp ? 0 : lastYaw) + '%'
      map.face(lastYaw)
    }
    return state()
  }
  update.onActivate = () => {
    if (elevated) jump(2)
  }
  update.startStreet = () => show(2)
  update.empower = (hero, mastered) => motor.empower(hero, mastered)
  return update
}
