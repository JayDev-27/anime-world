import { activity, jobs } from './activities.js'
import { advance } from './route.js'
import { dayLength, periods } from './routine.js'
import { atlas } from './atlas.js'
import { dispatch, duel } from './mission.js'
import { weather } from './weather.js'
import { flight, fly, views, inspections } from './drone.js'
import { residents, errand } from './life.js'
import * as T from 'three'
import { eye } from '../leaf/route.js'
import { ground, sites, houses, stops, destinations, inside } from './route.js'
import { build } from './world.js'
export function start() {
  const renderer = new T.WebGLRenderer({ antialias: false })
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
  const traveler = new URLSearchParams(location.search).get('traveler')
  const suffix = ['male', 'female'].includes(traveler) ? ':' + traveler : ''
  const tick = residents(scene),
    talk = errand(suffix)
  let near,
    roof,
    message = '',
    until = 0
  let storage
  try {
    storage = localStorage
  } catch {
    /* Session only. */
  }
  const mission = dispatch(storage, suffix),
    combat = duel(),
    sky = weather(scene, sun)
  const { data } = mission
  const work = jobs(mission)
  let districts = false,
    combatText = '',
    storm = 0
  const status = document.createElement('div')
  status.style.cssText =
    'position:fixed;left:2%;top:3%;font:15px Manrope;color:#fff2cd;background:#271b1bdd;padding:12px 18px;border-left:3px solid #e4ae5b;white-space:pre-line;pointer-events:none'
  document.body.append(status)
  const notify = (text) => {
    message = text
    until = performance.now() + 4200
  }
  const keys = new Set()
  let x = 0,
    z = 182,
    y = 0,
    v = 0,
    yaw = 0,
    pitch = 0,
    map = false
  let drone = null,
    saved,
    clean = false
  function toggleFlight(overlook = false) {
    if (drone) {
      drone = null
      ;({ yaw, pitch } = saved)
    } else {
      saved = { yaw, pitch }
      drone = overlook ? flight() : flight(x, y + eye + 8, z)
      if (overlook) {
        yaw = 0
        pitch = -0.76
      }
    }
    map = false
    keys.clear()
  }
  if (new URLSearchParams(location.search).has('drone')) toggleFlight(true)
  function travel(index) {
    const [, tz, tx = 0, angle = 0] = destinations[index] ?? sites[0]
    z = tz
    x = tx
    y = v = 0
    yaw = angle
    pitch = z === -21 ? 0.51 : 0
    near = roof = null
    map = false
    until = 0
    combatText = ''
  }
  const showMap = atlas(travel, () => {
    map = false
  })
  document.getElementById('village-view').onclick = () => {
    districts = !districts
  }
  if (data.checkpoint) travel(data.checkpoint)
  else if (suffix && !data.stage)
    notify(
      'Sai reports Akatsuki activity. Reach the sentry beyond the pass and ask about Gaara.',
    )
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
    if (document.getElementById('preferences').open) return
    if (map && e.target.id === 'find-site') return
    keys.add(e.code)
    if (e.repeat) return
    if (e.code === 'KeyH') clean = !clean
    if (e.code === 'KeyF') {
      toggleFlight()
      return
    }
    if (e.code === 'KeyL') {
      time = [180, 180, 270, 45][Math.floor(time / 90)]
    }
    if (e.code === 'KeyJ') time = (Math.floor(time / 90) * 90 + 135) % dayLength
    if (e.code === 'KeyT') notify(sky.change())
    if (e.code === 'KeyN')
      sky
        .sound()
        .then(notify)
        .catch(() => notify('Wind audio unavailable'))
    if (drone) {
      if (/^Digit/.test(e.code)) {
        const [dx, dy, dz, heading, tilt] = (e.shiftKey ? inspections : views)[
          Number(e.code.slice(-1))
        ]
        drone = flight(dx, dy, dz)
        yaw = heading
        pitch = tilt
      }
      if (e.code === 'Home') {
        drone = flight()
        yaw = 0
        pitch = -0.76
      }
      return
    }
    if (e.code === 'KeyM') {
      districts = false
      map = !map
      until = 0
    }
    if (!map && e.code === 'KeyP') {
      const room = inside(x, y, z)
      if (room?.role === 'Home') {
        combat.heal()
        notify('Rested · Health restored')
      } else {
        work.begin(room)
        until = 0
      }
    }
    if (!map && work.active && ['KeyX', 'KeyB', 'KeyZ'].includes(e.code)) {
      const result = work.update(inside(x, y, z), 0, e.code.slice(-1))
      if (!work.active && result) notify(result)
      return
    }
    if (e.code === 'KeyE' && near && !map) {
      if (near === 'Trader' && time >= 210) {
        notify('Market closed until morning.')
        return
      }
      if (near === 'Medic' || near === 'Innkeeper') combat.heal()
      message = mission.speak(near, talk)
      until = performance.now() + 5000
    }
    if (e.code === 'KeyR' && roof && !map) {
      x = roof.x
      z = roof.z
      y = roof.h
      v = 0
    }
    if (map) {
      if (e.code === 'KeyD') districts = !districts
      if ((districts ? stops : sites)[e.key - 1])
        travel(Number(e.key) - 1 + (districts ? sites.length : 0))
      return
    }
    if (e.code === 'KeyG' && data.dates && combat.health < 5) {
      combat.heal()
      data.dates--
      mission.save()
      notify('Health restored')
    }
    if (e.code === 'KeyC') {
      data.checkpoint = destinations
        .map(([, tz, tx = 0], i) => ({ i, d: Math.hypot(tx - x, tz - z) }))
        .sort((a, b) => a.d - b.d)[0].i
      notify(
        mission.save()
          ? 'Checkpoint   ·   ' + destinations[data.checkpoint][0]
          : 'Session checkpoint only',
      )
    }
    if (e.code === 'Space' && y === ground(x, z, y)) v = 10
  }
  let time = 48
  let engaged = false
  let last = performance.now()
  renderer.setAnimationLoop((t) => {
    if (document.hidden || document.getElementById('preferences').open) {
      last = t
      keys.clear()
      return
    }
    const dt = Math.min(0.06, (t - last) / 1000)
    last = t
    time = (time + dt) % dayLength
    storm = sky.tick(dt, t, time)
    status.hidden = clean || !!drone
    const room = inside(x, y, z)
    const info =
      (room ? room.name + '   ·   ' : '') +
      periods[Math.floor(time / 90)] +
      '   ·   ' +
      mission.goal() +
      '\n' +
      data.coins +
      ' coins    ' +
      data.dates +
      ' dates    ' +
      data.visited.length +
      '/8 districts    C  Checkpoint'
    if (status.textContent !== info) status.textContent = info
    const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b))
    yaw += axis('ArrowLeft', 'ArrowRight') * dt * 2
    pitch = T.MathUtils.clamp(
      pitch + axis('ArrowUp', 'ArrowDown') * dt,
      -1.4,
      1.4,
    )
    const f = map ? 0 : axis('KeyW', 'KeyS'),
      s = map ? 0 : axis('KeyD', 'KeyA'),
      step =
        (dt * (keys.has('ShiftLeft') ? 10 : 4.5)) /
        Math.max(1, Math.hypot(f, s))
    showMap(map, districts, x, z, yaw, data)
    hud.hidden = clean || map
    document.getElementById('preferences-toggle').hidden = clean
    if (drone) {
      fly(
        drone,
        yaw,
        f,
        s,
        axis('KeyE', 'KeyQ'),
        dt * (keys.has('ShiftLeft') ? 62 : 14),
      )
      camera.position.copy(drone)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      tick(drone.x, drone.z, t / 1000, data.stage, sky.night, time, storm)
      refine(camera, storm, sky.night)
      renderer.render(scene, camera)
      hud.textContent =
        'DRONE   ' +
        [drone.x, drone.y, drone.z].map((n) => n.toFixed(1)).join('  ') +
        ' m     WASD   Fly     Q / E   Down / Up     Home   Overview     H   HUD     F   Return'
      return
    }
    if (step && (s || f)) {
      const dx = step * (s * Math.cos(yaw) - f * Math.sin(yaw))
      const dz = -step * (f * Math.cos(yaw) + s * Math.sin(yaw))
      ;({ x, y, z } = advance(x, z, y, dx, dz, data.stage === 4))
    }
    v -= 20 * dt
    y += v * dt
    if (y <= ground(x, z, y)) {
      y = ground(x, z, y)
      v = 0
    }
    camera.position.set(x, y + eye, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    near = tick(x, z, t / 1000, data.stage, sky.night, time, storm)
    if (y > 1 || near === 'Raider') near = null
    if (Math.hypot(x + 55, z - 182) < 3) near = 'Supply cache'
    combatText = ''
    if (data.stage === 4 && Math.hypot(x - 35, z - 182) < 5 && !map) {
      if (!engaged) {
        yaw = Math.atan2(x - 35, z - 182)
        pitch = -0.09
        engaged = true
      }
      const facing =
        (x - 35) * Math.sin(yaw) + (z - 182) * Math.cos(yaw) >
        0.6 * Math.hypot(x - 35, z - 182)
      combatText = combat.update(
        dt,
        keys.has('KeyB'),
        facing && keys.has('KeyX') && !keys.has('KeyB'),
      )
      if (!facing && combatText !== 'lost')
        combatText = 'Face the raider   ·   B   Guard'
      if (combatText === 'won') {
        notify(mission.speak('Raider', talk))
        combatText = ''
      }
      if (combatText === 'lost') {
        travel(data.checkpoint)
        notify('Defeated   ·   Returned to checkpoint')
      }
    } else engaged = false
    roof = houses.find(
      (a) =>
        !a.dome &&
        y < a.h &&
        (!a.venue || Math.hypot(x - a.x, z - a.z) > a.r) &&
        Math.hypot(x - a.x, z - a.z) < a.r + 3,
    )
    const action =
      near === 'Supply cache'
        ? 'E   Inspect cache'
        : near === 'Trader' && time >= 210
          ? 'Market closed · opens in the morning'
          : near === 'Trader' ||
              (near?.startsWith('Vendor ·') && near.endsWith('trading'))
            ? 'E   Buy dates · 2 coins'
            : near
              ? 'E   Speak with ' + near
              : ''
    const activityText = work.update(room, map ? 0 : dt)
    if (activityText && !work.active) notify(activityText)
    const activityHint =
      room?.role === 'Home'
        ? 'P   Rest'
        : activity(room)
          ? 'P   ' + activity(room)[0]
          : ''
    const prompt = work.active
      ? activityText
      : combatText
        ? combatText
        : t < until
          ? message
          : [action, activityHint, roof ? 'R   Climb roof' : '']
              .filter(Boolean)
              .join('     ') ||
            'WASD   Move     Shift   Run     ↔   Look     M   Travel     F   Drone'
    if (hud.textContent !== prompt) hud.textContent = prompt
    refine(camera, storm, sky.night)
    renderer.render(scene, camera)
  })
}
