import { activatesControl, listenRealm } from '../../../shared/realm-life.js'
import { FLIGHT_TAP_MS, flightGesture, flightVelocity } from '../../../shared/flight-gesture.js'
import { preferences } from '../../../entry/settings.js'
import { captureMouse } from '../../../entry/cursor.js'
import { dress, moreMenu, plain, sprinting, stick, touchControls } from '../../../entry/touch.js'
import { inOffice, foyer, hall, passage } from './residence.js'
import { locomotion } from '../character/locomotion.js'
import { flight, flightRoof, nextRoof, roofDescent } from './roofs.js'
import { doorsteps } from '../../../shared/doorway.js'
import { doorSpec } from './doors.js'
import { atlas } from './atlas.js'
import { leapTarget, mantle, nearestBank, plunge } from '../../../shared/mantle.js'
import { floatDepth, immersion, levelAt } from './waterline.js'
import { free, lensClear, sites, buildings, nearest, groundLevel, approach } from './city.js'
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
  street,
) {
  const threshold = doorsteps(street)
  const get = (id) => document.getElementById(id)
  const keys = new Set()
  const params = new URLSearchParams(location.search)
  const marker = get('marker')
  let lastYaw,
    index,
    drag,
    dusk = false,
    auto = false,
    elapsed = 0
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
    !interior && !rooftop && !elevated && !flying && !roofDrop && inOffice(camera.position.x, camera.position.z)
  const lens = (x, z) => threshold.passage(x, z) || (lensClear(x, z) && gates.clear(x, z))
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
  const flightTap = flightGesture()
  let flying = false,
    flyVy = 0,
    overlookJump = 0,
    waterCrossing = null,
    roofDrop = null
  function landOn(deck) {
    flying = false
    flyVy = 0
    motion.flying = false
    motion.air = true
    const pos = camera.position
    const descend = roofDescent(pos, deck)
    soaring = roofDrop = dt => {
      const before = pos.y
      const done = descend(dt)
      motion.vy = (pos.y-before)/Math.max(.001,dt)
      motion.height = Math.max(0,pos.y-eye-deck.y)
      if (!done) return
      rooftop = deck
      motor.reset()
      motion.land = .24
      soaring = roofDrop = null
      get('place').value = deck===summit ? summit.name : deck.a.name + ' · Roof'
    }
  }
  function hop(event) {
    if (guidedWalk || (soaring && soaring !== waterCrossing && soaring !== roofDrop) || threshold.busy || map.modal.open || get('wardrobe').open) return
    const now = event?.timeStamp ?? performance.now()
    if (flightTap.press(now) && !interior && !inside()) {
      overlookJump = 0
      if (waterCrossing || roofDrop) soaring = waterCrossing = roofDrop = null
      if (auto) walk(false)
      if (elevated) {
        // Keep the high viewpoint's position and heading. Only fixed interior
        // close-ups need to return to a playable street before taking off.
        if (views[index].fixed) show(2)
        else { elevated = false; cut++ }
      }
      flying = !flying
      if (flying) {
        rooftop = null
        motor.reset()
        flyVy = 12
        motion.flying = true
        motion.vy = flyVy
      } else {
        flyVy = 0
        motion.flying = false
        const deck = flightRoof(camera.position.x, camera.position.z)
        if (deck && camera.position.y>=deck.y+eye-.05) return landOn(deck)
        const floor = eye + groundLevel(camera.position.x, camera.position.z)
        if (camera.position.y > floor + 0.05) {
          motion.air = true
          motion.vy = 0
          motion.land = 0
          motion.height = camera.position.y - floor
        }
      }
      return
    }
    if (update.combat?.held || flying || soaring) return
    if (auto) walk(false)
    if (elevated) {
      // Avoid flashing a street frame while resolving the second press.
      overlookJump = now + FLIGHT_TAP_MS
      return
    }
    if (!interior && !rooftop && !motion.air && !soaring && throughWater()) return
    motor.jump(!!interior)
  }
  // Jump from the bank to dive in. Jump beside a bank to climb back out.
  const depthAt = (x, z) => {
    const level = levelAt(x, z)
    return level === null ? 0 : level - groundLevel(x, z)
  }
  const wet = (x, z) => free(x, z) && depthAt(x, z) > 0.95
  const dry = (x, z) => open(x, z) && levelAt(x, z) === null && groundLevel(x, z) < 0.6
  function throughWater() {
    const { x, y, z } = camera.position
    const from = { x, y: y - eye, z }
    const [forward, right] = heading()
    const yaw = camera.rotation.y
    const dx = right * Math.cos(yaw) - forward * Math.sin(yaw),
      dz = -forward * Math.cos(yaw) - right * Math.sin(yaw)
    let path
    if (depthAt(x, z) > 0.6) {
      const bank = nearestBank(
        x,
        z,
        dx || dz ? Math.atan2(dx, dz) : yaw + Math.PI,
        dry,
        5,
        (u, v) => levelAt(u, v) !== null && free(u, v),
      )
      if (!bank) return false
      path = mantle(from, bank, groundLevel(bank.to.x, bank.to.z))
    } else {
      const to = leapTarget(x, z, dx || dz ? dx : -Math.sin(yaw), dx || dz ? dz : -Math.cos(yaw), wet, 5)
      if (!to) return false
      path = plunge(from, { ...to, y: levelAt(to.x, to.z) - floatDepth })
    }
    motor.reset()
    let elapsed = 0
    soaring = waterCrossing = (dt) => {
      const step = path.at((elapsed += dt))
      const ground = groundLevel(step.x, step.z)
      const feet = step.plunge === undefined ? Math.max(step.y, ground) : step.y
      camera.position.set(step.x, feet + eye, step.z)
      motion.mantle = step.mantle
      motion.plunge = step.plunge
      motion.facing = step.yaw
      if (!step.done) return
      motor.reset()
      soaring = waterCrossing = null
    }
    return true
  }
  let rooftop = null,
    soaring = null
  function leap(down = false, landing = null) {
    if (flying) return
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
    threshold.cancel()
    guidedWalk = null
    cut++
    motor.reset()
    soaring = waterCrossing = roofDrop = null
    overlookJump = 0
    flightTap.reset()
    rooftop = null
    flying = false
    flyVy = 0
    motion.flying = false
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
    if (flying || motion.air || soaring || guidedWalk || threshold.busy) return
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
      const spec = doorSpec(lastDoor)
      threshold.leave(spec, () => {
        // Travelling cancels a crossing. Step out only after the street is back.
        enter(null)
        interior = null
        travelTo(lastDoor, true)
        camera.rotation.y = spec ? Math.atan2(spec.dx, spec.dz) : camera.rotation.y + Math.PI
        camera.rotation.x = 0
      })
      return
    }
    if (!target && !rooftop && !auto && !elevated && visitors.prompt) {
      visitors.talk()
      return
    }
    if (!target || rooftop || soaring || auto || elevated) return
    walk(false)
    motor.reset()
    lastDoor = target
    threshold.enter(doorSpec(lastDoor), camera.position, () => {
      cut++
      motor.reset()
      interior = enter(lastDoor)
      camera.position.set(interior.spawn[0], eye, interior.spawn[1])
      camera.lookAt(0, 1.35, -2)
      get('place').value = lastDoor.name
    })
  }
  // Lead the traveler through and bring the view around behind them.
  function crossThreshold(dt) {
    const step = threshold.step(dt)
    if (!step) return threshold.busy
    const { x, z } = step
    const sill = 0.16 * clamp((1.25 - Math.abs(step.near * 1.8 - 0.5)) * 1.4, 0, 1)
    camera.position.set(x, eye + groundLevel(x, z) + sill, z)
    motion.facing = step.yaw
    if (step.open !== undefined) {
      const turn = step.look - camera.rotation.y
      camera.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 5))
    }
    if (step.done) motor.reset()
    return true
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
    if (e.ctrlKey || e.metaKey) return
    if (!map.modal.open && document.querySelector('dialog[open]')) return
    if (e.altKey) {
      // Plain numbers belong to the party. With Alt they pick a viewpoint.
      const view = /^Digit([1-9])$/.exec(e.code)?.[1]
      if (view && views[view - 1] && !map.modal.open && !e.repeat) {
        e.preventDefault()
        jump(view - 1)
      }
      return
    }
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
    if (e.code === 'Space') hop(e)
    if (e.code === 'KeyU') leap()
    if (e.code === 'KeyO') leap(true)
    if (e.code === 'KeyF' && !soaring) interact()
    if (e.code === 'KeyT') time()
    if (e.code === 'KeyH') get('hud').classList.toggle('hidden')
    if (e.code === 'KeyR') walk(!auto)
    if (e.code === 'BracketLeft') jump(index - 1)
    if (e.code === 'BracketRight') jump(index + 1)
  })
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm('blur', () => {
    keys.clear()
    drag = null
    overlookJump = 0
    flightTap.reset()
  })
  canvas.addEventListener('pointerdown', (e) => {
    // A hidden mouse already belongs to the canvas, and capturing it throws.
    if (!document.pointerLockElement) canvas.setPointerCapture(e.pointerId)
    drag = e
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || drag.pointerId !== e.pointerId) return
    if (!document.pointerLockElement) look(e.clientX - drag.clientX, e.clientY - drag.clientY)
    drag = e
  })
  function look(dx, dy) {
    const rate = 0.000038 * preferences.sensitivity
    camera.rotation.y -= dx * rate
    camera.rotation.x = clamp(
      camera.rotation.x - dy * rate * (preferences.invert ? -1 : 1),
      -1.38,
      1.38,
    )
  }
  captureMouse(canvas, {
    turn: (dx, dy) => look(dx * 0.6, dy * 0.6),
    blocked: () => !!document.getElementById('mission') || !!document.querySelector('#bond-list:not([hidden])'),
  })
  canvas.addEventListener('lostpointercapture', () => {
    drag = null
  })
  touchControls()
  dress(get('jump'), 'jump', 'jump')
  dress(get('leap'), 'roof')
  dress(get('drop'), 'down')
  moreMenu(document.querySelector('#hud nav'), [
    ['KeyT', 'Day or dusk'],
    ['KeyR', 'Village walk'],
    ['KeyK', 'Target drill'],
    ['KeyL', 'Duel'],
    ['KeyG', 'Gesture'],
  ])
  const pressed = (a, b) => Number(keys.has(a) || keys.has(b))
  const heading = () => [
    stick.y + pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown'),
    stick.x + pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft'),
  ]
  let northUp
  function zoneLabel(x, z) {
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
    return inside() || foyer(x, z)
      ? residence.name
      : z > 63 && a?.id === 'village-gate'
        ? zone
        : a?.name || zone
  }
  const state = () => ({
    interior,
    roof: rooftop,
    flying: flying || !!roofDrop,
    jump: !!soaring || motion.air || flying,
    guided: !!soaring && !roofDrop,
    roaming: !(threshold.busy || interior || rooftop || guidedWalk || soaring || auto || elevated || motion.air || flying),
    elevated,
    cut,
    motion,
    lens,
  })
  let swinging = false
  const update = (dt) => {
    gates.update(dt, interior || elevated || flying || roofDrop ? null : camera.position)
    for (const g of gates.gates) {
      const k = g.residence ? 'residence' : g.sliding ? 'forestGate' : 'mainGate'
      const label = g.open === 1 ? 'open' : g.open === 0 ? 'shut' : 'moving'
      if (canvas.dataset[k] !== label) canvas.dataset[k] = label
    }
    if (map.modal.open || get('wardrobe').open) {
      keys.clear()
      return state()
    }
    if (overlookJump && performance.now() > overlookJump) {
      show(2)
      motor.jump(false)
    }
    const pos = camera.position
    let [forward, right] = heading()
    const swing = update.combat?.move(dt, {
      on:
        !threshold.busy &&
        !(interior || guidedWalk || soaring || auto || elevated || visitors.speaking || flying) &&
        rooftop !== summit &&
        !inside() &&
        !(motion.water?.depth > 0.45) &&
        motion.mantle === undefined &&
        update.ready(),
      id: update.fighter(),
      inspect: !guidedWalk && !visitors.speaking && !threshold.busy && !elevated && !auto && !soaring,
      x: pos.x,
      y: pos.y - eye,
      z: pos.z,
      yaw: camera.rotation.y,
      air: motion.air,
      moving: !!(forward || right),
    })
    if (swing?.held) {
      forward = right = 0
      motion.facing = swing.yaw
      swinging = true
      if (swing.x || swing.z) motor.push(pos, swing.x, swing.z, rooftop)
    } else if (swinging) {
      motion.facing = undefined
      swinging = false
    }
    get('jump').hidden = !!(auto || soaring || elevated)
    get('jump').disabled = false
    get('drop').hidden = !rooftop || rooftop === summit || !!soaring || motion.air
    get('leap').hidden =
      !!(interior || inside() || guidedWalk || auto || elevated || soaring || motion.air || flying) ||
      !nextRoof(pos, camera.rotation.y, rooftop)
    if (guidedWalk) {
      if (guidedWalk.step(dt)) guidedWalk = null
      pos.y = eye + groundLevel(pos.x, pos.z)
      get('place').value = residence.name
    } else if (flying) {
      const sprint = pressed('ShiftLeft', 'ShiftRight') || Number(sprinting())
      const pace = (sprint ? 42 : 24) * dt
      const yaw = camera.rotation.y
      const len = Math.max(1, Math.hypot(forward, right))
      const dx = ((right * Math.cos(yaw) - forward * Math.sin(yaw)) * pace) / len
      const dz = ((-forward * Math.cos(yaw) - right * Math.sin(yaw)) * pace) / len
      const clear = (x,z) => {
        const deck = flightRoof(x,z,.28)
        if (!deck) return true
        if (deck===summit && pos.y<deck.y-2) return true
        const clearance = deck.obstructed?.(x,z) ? 3 : 0
        return pos.y-eye >= deck.y+clearance-.05
      }
      if (dx && clear(pos.x+dx,pos.z)) pos.x = clamp(pos.x + dx, -320, 320)
      if (dz && clear(pos.x,pos.z+dz)) pos.z = clamp(pos.z + dz, -320, 320)
      const climb = Number(keys.has('Space')) - Number(keys.has('KeyC'))
      flyVy = flightVelocity(flyVy, climb, dt)
      const surface = levelAt(pos.x, pos.z)
      const deck = flightRoof(pos.x,pos.z)
      const landing = deck && pos.y >= deck.y+eye-.05 ? deck : null
      const floor = eye + Math.max(groundLevel(pos.x, pos.z), surface ?? -Infinity, landing?.y ?? -Infinity)
      pos.y = clamp(pos.y + flyVy * dt, floor, eye + 240)
      motion.flying = true
      motion.vy = flyVy
      motion.height = Math.max(0, pos.y - floor)
      if (landing && climb<0 && pos.y <= floor + (landing.free(pos.x,pos.z) ? .07 : 3)) {
        landOn(landing)
      } else if (climb < 0 && pos.y <= floor + 0.05) {
        pos.y = floor
        flyVy = 0
        motion.vy = 0
        motion.height = 0
        motion.flying = false
        flying = false
        if (surface !== null) motion.air = true
        const label = zoneLabel(pos.x, pos.z)
        if (get('place').value !== label) get('place').value = label
      } else if (get('place').value !== 'In flight') get('place').value = 'In flight'
    } else if (soaring) soaring(dt)
    else if (crossThreshold(dt)) target = null
    else if (forward || right || motion.air || motion.vx || motion.vz || motion.land > 0) {
      if (auto) walk(false)
      if (elevated) show(2)
      const landing = motor.step(
        pos,
        dt,
        camera.rotation.y,
        forward,
        right,
        pressed('ShiftLeft', 'ShiftRight') || Number(sprinting()),
        rooftop,
        interior,
      )
      if (landing) leap(true, landing)
      const { x, z } = pos
      if (!interior && !rooftop) {
        if (Math.abs(x) < 5 && z < -32 && z > -51 && forward > 0 && camera.rotation.x > 0.12) {
          camera.rotation.x += (0.046 - camera.rotation.x) * (1 - Math.exp(-dt * 4))
        }
        const label = zoneLabel(x, z)
        if (get('place').value !== label) get('place').value = label
        if (Math.abs(x) < 4) index = z > 45 ? 1 : z < -21 ? 4 : 2
      }
    } else if (auto) {
      elapsed += dt
      pos.set(0, eye + 0.018 * Math.sin(12 * elapsed), travel(elapsed))
    }
    target =
      interior || auto || elevated || soaring || motion.air || flying || rooftop
        ? null
        : nearest(pos.x, pos.z)
    if (!interior && !soaring && !elevated && !rooftop && !flying && foyer(pos.x, pos.z)) target = residence
    const prompt = guidedWalk
      ? ''
      : inside()
        ? pos.z > -56.85
          ? 'F  ·  Leave ' + residence.name
          : ''
        : rooftop === summit
          ? 'F  ·  Return to Hokage Rock'
          : !interior && !rooftop && !elevated && !soaring && nearTrail()
            ? 'F  ·  Take summit trail'
            : interior
              ? 'F  ·  Leave ' + lastDoor.name
              : target
                ? 'F  ·  Enter ' + target.name
                : rooftop || auto || elevated || soaring
                  ? ''
                  : visitors.prompt
    const label = plain(prompt || '')
    if (action.textContent !== label) action.textContent = label
    action.hidden = !label || flying || motion.air || !!soaring || threshold.busy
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
  update.ground = {
    open: (x, z) => (rooftop ? rooftop.free(x, z) : open(x, z)),
    floor: (x, z) => rooftop?.y ?? groundLevel(x, z),
  }
  update.startStreet = () => show(2)
  update.empower = (hero, mastered) => motor.empower(hero, mastered)
  return update
}
