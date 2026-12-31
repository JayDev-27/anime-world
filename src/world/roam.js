import { lights } from '../render/lighting-cycle.js'
// A single free-roam shell keeps realm transitions, controls, party and
// combat consistent. Maps own their scenery, ground and local transport.
import { atlasPins, tracePins } from '../shared/atlas-pins.js'
import { roamMotion } from '../shared/roam-motion.js'
import { visitors } from '../shared/cast/visitors.js'
import { citizen } from '../shared/citizens.js'
import { prepareFigure } from '../shared/figure.js'
import { original } from '../shared/original.js'
import { lay } from '../shared/combat/bystanders.js'
import { uniform } from './bleach/character/wardrobe.js'
import { person } from './black-clover/character/figure.js'
import '../shared/roam.css'
import { playRealmMusic } from '../shared/sound.ts'
import { clamp } from '../shared/terrain-math.js'
import * as T from 'three/webgpu'
import { aimBoom, flightOrbit, followHeight, glideBoom, lensRadius, pavementLook, settleBoom, shoulderLift } from '../render/boom.ts'
import { impact, reactions } from '../render/reactions.ts'
import { device } from '../render/device.ts'
import { timeline } from '../render/timeline.ts'
import { captureMouse } from '../entry/cursor.js'
import { explorer } from '../entry/explorer.js'
import { explorationFov } from '../entry/options.js'
import { stageParty } from '../entry/party.js'
import { onPreferences, preferences } from '../entry/settings.js'
import {
  dress,
  isTouch,
  keyButton,
  plain,
  sprinting,
  stick,
  touchControls,
} from '../entry/touch.js'
import { combat } from '../shared/combat/controller.js'
import { bystanders } from '../shared/combat/bystanders.js'
import { emerge } from '../shared/emerge.js'
import { folio } from '../shared/folio.js'
import { arriving, realmGate, travelerSlot } from '../shared/realm-gate.js'
import { activatesControl, listenRealm, onRealmExit, ownRenderer } from '../shared/realm-life.js'
import { eyeView, firstPerson } from '../shared/view.js'
import { company } from './demon-slayer/character/swordsman.js'
import { fixedVisibility } from './roam-batches.js'
import { ink } from './demon-slayer/maps/ink.js'
import { beam, beamTint, release as releaseNodes } from './black-clover/maps/surface-nodes.js'
import './demon-slayer/valley.css'

const { sin, cos, hypot, atan2, PI, max, min } = Math

function residents(scene, world, folk) {
  let closed = false
  const featured = visitors(scene, folk, world.id,
    world.people.filter((row) => typeof row[5] === 'string'), (x, z) => world.floor(x, z))
  const styles = ['guide', 'courier', 'instructor', 'student', 'merchant', 'gardener', 'elder']
  const cast = world.people.flatMap(([name, x, z, line, y = world.floor(x, z), look], i) => {
    if (typeof look === 'string') return []
    const id = world.id + '-' + i
    const style = styles[i % styles.length]
    const shape = { near: uniform(style, true), far: uniform(style, false) }
    const one = person(shape)
    scene.add(one.actor)
    return [{ id, name, shape, one, x, y, z, line, angle: 0, look: citizen(world, i, look) }]
  })
  onRealmExit(() => {
    closed = true
    featured.dispose()
    for (const { one, shape, model } of cast) {
      model?.dispose()
      one.dispose()
      shape.near.dispose()
      shape.far.dispose()
    }
  })
  const update = (t, dt, player) => {
    let near = featured.update(t, dt, player),
      range = near?.distance ?? 3.4
    for (const s of cast) {
      const { one, id, x, y, z } = s
      const d = hypot(player.x - x, player.y - y, player.z - z)
      // Retain the small procedural figure until the rig is decoded. A
      // canceled trip must never attach a late model to the next scene.
      if (!s.pending && d < 46) {
        s.pending = true
        prepareFigure(s.look.id).then(() => {
          if (closed) return
          s.model = original(s.look)
          s.model.actor.visible = false
          scene.add(s.model.actor)
        }).catch(() => {
          s.missing = true
        })
      }
      const state = folk.meet(id, x, y, z)
      if (!state || d > 55) {
        if(s.model)s.model.actor.visible=false
        one.show(0)
        continue
      }
      one.show(s.model ? 0 : d < 24 ? 1 : 2)
      const listening = d < 3.4 && folk.speaks(id)
      if (listening && d < range) {
        near = s
        range = d
      }
      s.heed = (s.heed ?? 0) + ((listening ? 1 : 0) - (s.heed ?? 0)) * (1 - Math.exp(-dt * 6))
      const turn = (listening ? atan2(player.x - x, player.z - z) : 0) - s.angle
      s.angle += atan2(sin(turn), cos(turn)) * (1 - Math.exp(-dt * 7))
      if (s.model) {
        const {actor, rig, animate, distance}=s.model
        actor.visible=true
        actor.position.set(x,y,z)
        actor.scale.setScalar(s.look.size * (state.scale ?? 1))
        // The moving silhouettes have a contact patch, never a frozen
        // copy in the static sun cache when a resident steps away.
        distance(d>23,false)
        lay(actor,s.angle,state)
        animate(dt,0)
        rig.head.rotation.x += Math.sin(t*1.61+x)*.032
        rig.head.rotation.y += .16*Math.sin(turn)*s.heed+.12*Math.sin(t*.72+z)*(1-s.heed)
        continue
      }
      one.drive(dt, 0, false)
      const { root, eyes } = one.bones
      root.position.set(x, y, z)
      root.scale.setScalar(state.scale ?? 1)
      lay(root, s.angle, state)
      for (const eye of eyes) eye.scale.y = sin(t * 1.7 + x) > 0.998 ? 0.08 : 1
    }
    return near
  }
  // People are solid while they stand. Someone knocked down can be stepped over.
  update.blocks = (x, z, y) =>
    featured.blocks(x, z, y) ||
    cast.some((s) => Math.abs(s.y - y) < 1.7 && hypot(s.x - x, s.z - z) < 0.42 && folk.speaks(s.id))
  return update
}
export async function roam(world, entry = {}) {
  const query = new URLSearchParams(location.search)
  const chapterRegion = world.id === 'leaf' ? 'rain' : world.id === 'titan' ? 'titan' : null
  const page = chapterRegion && query.get('journey') === 'outer' && query.get('canon') === '1'
    ? (await import('../story/canon/enter.js')).openChapter(chapterRegion, query) : null
  let chapter
  const { stops, half } = world
  const portal = { id: world.id, y: world.floor(world.portal.x, world.portal.z), ...world.portal }
  const landing = emerge(portal)
  document.title = 'Uncanon · ' + (entry.title ?? world.title)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.08, 5200)
  const renderer = await device()
  ownRenderer(renderer, scene)
  const particles = reactions(renderer, scene)
  const canvas = renderer.domElement
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.shadowMap.type = T.PCFShadowMap
  function resize() {
    renderer.setPixelRatio((min(devicePixelRatio, 1.7) * preferences.renderScale) / 100)
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  let renderScale
  onPreferences((q) => {
    camera.fov = explorationFov(q.fov, world.id) + 9
    camera.updateProjectionMatrix()
    if (renderScale === q.renderScale) return
    renderScale = q.renderScale
    resize()
  })
  listenRealm('resize', resize)
  scene.background = new T.Color(world.sky)
  scene.fog = new T.FogExp2(world.fog, world.density)

  const sunDir = new T.Vector3(-0.46, 0.72, 0.52).normalize()
  const sun = new T.DirectionalLight(world.sun, world.power)
  const shadowHalf = 76
  sun.position.copy(sunDir).multiplyScalar(320)
  sun.castShadow = true
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.06
  Object.assign(sun.shadow.camera, {
    left: -shadowHalf,
    right: shadowHalf,
    top: shadowHalf,
    bottom: -shadowHalf,
    near: 10,
    far: 920,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  scene.add(sun, sun.target)
  const skyLight = new T.HemisphereLight(0xffebef, 0xb99d86, world.ambient)
  scene.add(skyLight)
  scene.add(new T.DirectionalLight(0xaac8eb, 0.38).translateX(200).translateY(140).translateZ(-220))
  const clock = { value: 0 }
  beam.value.copy(sunDir)
  beamTint.value.setRGB(0.28, 0.22, 0.16)
  onRealmExit(releaseNodes)

  const night={value:0}
  const built = world.build(scene, clock, { camera, renderer, sun, sunDir, night })
  const duel=built?.encounter?.(at=>impact(scene,at,'stone',true))
  const afterDark = ['ghoul','solo'].includes(world.id)
  const initial = 11.6
  const sky=scene.children.find(o=>o.userData.realmSky)
  const daylight=lights(scene,renderer,sun,skyLight,sunDir,{night,initial,sky,afterDark})
  const climate=world.climateBands?.({sky,fog:scene.fog,night,sun,hemi:skyLight,clock})
  const cull = fixedVisibility(scene,built?.reflectionHeight)
  const shapes = new Set(),
    textures = new Set(),
    batches = []
  sun.shadow.camera.layers.set(2)
  scene.traverse((o) => {
    if (o.castShadow) o.layers.enable(2)
    if (o.geometry) shapes.add(o.geometry)
    if (o.material?.map?.isCanvasTexture) textures.add(o.material.map)
    if (o.isInstancedMesh) batches.push(o)
  })
  const gate = realmGate(scene, portal)
  onRealmExit(() => {
    gate.dispose()
    duel?.dispose()
    built?.dispose?.()
    for (const mesh of batches) mesh.dispose()
    for (const shape of shapes) shape.dispose()
    for (const texture of textures) texture.dispose()
    sun.shadow.dispose()
  })
  const ui = document.createElement('section')
  ui.id = 'valley'
  ui.dataset.gate = world.id
  ui.classList.add('roam')
  ui.innerHTML = `<header><small>REALM ${world.number}  /  ${world.title.toUpperCase()}</small><strong></strong></header>
 <div id="notice" role="status"></div>
 <nav><button id="route" aria-expanded="false">Map · M</button><a href="?">Exit to title</a></nav>
 <aside id="ridge-atlas" role="dialog" aria-modal="true" aria-label="${world.title} map" hidden></aside>
<button id="ask" hidden>Talk</button>
 <button id="valley-jump" data-key="Space">Jump</button>${world.fly ? '<button id="descend" class="only-touch" aria-label="Descend" hidden>↓</button>' : ''}`
  document.getElementById('hud').style.display = 'none'
  document.body.append(canvas, ui)
  const get = (s) => ui.querySelector(s)
  const title = get('strong'),
    route = get('#route'),
    panel = get('#ridge-atlas'),
    notice = get('#notice')

  // Keep quest-only structures out of the region registry. The camera and
  // movement share this surface, including open tent fronts and sloped covers.
  const terrain = page && chapterRegion === 'titan'
    ? (await import('./attack-on-titan/maps/canon/freedom-sites.js')).stageTerrain(world, page.book.data, () => chapter)
    : world
  const motion = roamMotion(terrain, (x, z, y) => !!talk?.blocks(x, z, y))
  const { body } = motion
  let talk
  const keys = new Set(),
    ask = get('#ask')
  let yaw,
    tilt,
    distance = 5,
    noticeTime = 0,
    tap = false,
    toggle = false,
    lastTap = -Infinity,
    near
  function clearInput() {
    keys.clear()
    tap = toggle = false
    lastTap = -Infinity
  }
  function hint(message) {
    notice.textContent = message
    notice.classList.toggle('shown', !!message)
    noticeTime = message ? 5 : 0
  }
  const folk = bystanders({ puff: (at) => impact(scene, at, 'earth') })

  talk = residents(scene, world, folk)
  const links = world.links.map(([x, z, label, to, y = world.floor(x, z)]) => ({
    x,
    y,
    z,
    label,
    to,
  }))
  let ride
  function interactTarget() {
    if(ride || body.flying || body.air || motion.busy) return
    return links.find(
      (l) => Math.abs(l.y - body.y) < 2.3 && hypot(l.x - body.x, l.z - body.z) < 2.6,
    )
  }
  function interact() {
    const link = interactTarget()
    if (ride || chapter && !chapter.traveling) return
    if(duel?.start(body)){
      clearInput()
      strikes.stop()
      return
    }
    if (link) {
      ride = built?.transport?.(link,body,yaw,tilt)
      if (!ride) travel(link.to)
      else {
        clearInput()
        strikes.stop()
        hint(link.label)
      }
    }
    else if (near && folk.speaks(near.id)) hint(near.name + ' · ' + near.line)
  }
  ask.onclick = interact
  const paint = ink(renderer, camera, 'roam')
  const traveler = new T.Group()
  scene.add(traveler)
  const squad = company(traveler),
    pose = squad.recruit(0x3b4a66, 0, travelerSlot()),
    flush = squad.seal()
  const strikes = combat(scene, {
    open: (u, v) => motion.canEnter(u, v, body.y),
    floor: motion.floor,
    aim: (range, heading) => chapter?.battle ? chapter.aim(range, heading) : duel?.active()?duel.aim(body,heading,range):folk.aim(body, heading, range),
    land(attack, point, slot) {
      if (chapter?.battle) chapter.land(attack, point, slot)
      else if(duel?.active())duel.strike(point,attack.radius,slot)
      else folk.strike(point, attack.radius, slot, body, attack)
      impact(scene, point, 'stone', attack.radius > 3)
    },
  })
  const sight = eyeView({ blocked: () => chapter?.locked || !panel.hidden })
  get('nav').insertBefore(sight.button, get('nav a'))
  let previous
  const markers = atlasPins(stops, half)
  const showAtlas = folio(panel, {
    half,
    title: world.title,
    number: world.number,
    stops,
    pins: markers,
    size: 1440,
    draw(canvas) {
      const ctx = canvas.getContext('2d')
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.scale(canvas.width / (2 * half), canvas.height / (2 * half))
      world.drawMap(ctx)
      tracePins(ctx, stops, markers, half)
    },
    fallback: stops.slice(0, 2).map((s) => s[0]),
    travel(id) {
      travel(id)
      menu(false)
    },
    close: () => menu(false),
  })
  const locations = stops.map((s) => [s, world.floor(s[2], s[3], s[6])])
  function nearest() {
    let best,
      dist = Infinity
    for (const [s, y] of locations) {
      const d = (s[2] - body.x) ** 2 + (s[3] - body.z) ** 2 + (y - body.y) ** 2
      if (d < dist) {
        best = s
        dist = d
      }
    }
    return best
  }
  function menu(open) {
    if (open && page && !chapter?.traveling) return
    chapter?.suspend(open)
    clearInput()
    panel.hidden = !open
    for (const child of ui.children) if (child !== panel) child.inert = open
    if (open) {
      gate.update(body, 0, false)
      hint('')
      showAtlas(body.x, body.z, yaw, previous, nearest()[0])
    } else document.activeElement?.blur()
    route.setAttribute('aria-expanded', String(open))
  }
  const pins = [
    ...stops.map(([, , x, z]) => ({ x, z })),
    { x: portal.x, z: portal.z, portal: true },
  ]
  const explore = explorer({
    name: world.title,
    openMap: () => menu(true),
    paint: world.drawMap,
    controls: [
      [route, 'map', 'Map (M)'],
      [sight.button, 'eye', 'Change view (V)'],
      [get('nav a'), 'exit', 'Exit to title'],
    ],
    pins,
  })

  function place(x, z, angle, pitch = 0.11, level) {
    clearInput()
    strikes.stop()
    near = null
    hint('')
    yaw = angle
    tilt = pitch
    ride = null
    duel?.reset()
    motion.place(x, z, angle, level)
    built?.arrive?.(body)
  }
  function travel(id, arrival = false) {
    if (arrival) return place(landing.x, landing.z, landing.yaw, 0.11, landing.y)
    const [key, , x, z, angle, pitch, level] = stops.find((s) => s[0] === id) ?? stops[0]
    if (body.x !== undefined && nearest()[0] !== key) previous = nearest()[0]
    place(x, z, angle, pitch, level)
    const url = new URL(location.href)
    url.searchParams.delete('gate')
    url.searchParams.set('stop', key)
    history.replaceState(null, '', url)
  }
  const requested = query.get('stop')
  travel(stops.some(([key]) => key === requested) ? requested : entry.stop, arriving(portal.id))

  route.onclick = () => menu(panel.hidden)
  listenRealm('keydown', (e) => {
    if (activatesControl(e) || document.querySelector('dialog[open]')) return
    if (!panel.hidden) {
      if (e.key === 'Tab') {
        const items = panel.querySelectorAll('button:not([hidden]):enabled')
        const first = items[0],
          last = items[items.length - 1]
        if (document.activeElement === (e.shiftKey ? first : last)) {
          e.preventDefault()
          ;(e.shiftKey ? last : first).focus()
        }
      }
      if (!e.repeat && (e.code === 'KeyM' || e.code === 'Escape')) {
        e.preventDefault()
        menu(false)
      }
      return
    }
    if (!ride && chapter?.key(e)) return
    if (e.code === 'Space') e.preventDefault()
    if (!e.repeat) {
      if (e.code === 'KeyM') {
        e.preventDefault()
        return menu(true)
      }
      if (e.code === 'Space') {
        const now = e.timeStamp
        toggle = world.fly && (!chapter || chapter.traveling) && now - lastTap <= 320
        tap = !toggle
        lastTap = toggle ? -Infinity : now
      }
      if (e.code === 'KeyF') interact()
    }
    keys.add(e.code)
  })
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm('blur', clearInput)
  function look(dx, dy) {
    if (chapter?.locked || !panel.hidden) return
    yaw -= (dx * 0.004 * preferences.sensitivity) / 100
    tilt = clamp(
      tilt + ((dy * 0.004 * preferences.sensitivity) / 100) * (preferences.invert ? -1 : 1),
      firstPerson() ? -1.1 : -0.88,
      1.05,
    )
  }
  touchControls({ canvas, turn: (dx, dy) => look(dx, dy), still: () => chapter?.locked || !panel.hidden })
  keyButton(dress(get('#valley-jump'), 'jump', 'jump'), ['Space'])
  const down = get('#descend')
  if (down) keyButton(dress(down, 'down'), ['KeyC'])
  canvas.onpointerdown = (e) => {
    if (!document.pointerLockElement) canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (document.pointerLockElement || e.pointerType === 'touch') return
    if (canvas.hasPointerCapture(e.pointerId)) look(e.movementX, e.movementY)
  }
  captureMouse(canvas, {
    turn: (dx, dy) => look(dx * 0.55, dy * 0.55),
    blocked: () => chapter?.locked || !panel.hidden,
  })
  canvas.onwheel = (e) => {
    distance = clamp(distance + 0.004 * e.deltaY, 2.8, 9)
  }

  let t = 0,
    firstPaint = true,
    lastBoom
  const target = new T.Vector3(),
    arm = {}
  let musicId
  function frame(_now, dt) {
    sight.unveil()
    t += dt
    clock.value = t

    folk.begin(dt, body)
    if (document.querySelector('dialog[open]')) clearInput()
    if (!firstPerson() && tilt < -0.88) tilt = min(-0.88, tilt + dt * 4)
    const locked = !!chapter?.locked
    const forward = locked ? 0 : clamp(keys.has('KeyW') - keys.has('KeyS') + stick.y, -1, 1)
    const right = locked ? 0 : clamp(keys.has('KeyD') - keys.has('KeyA') + stick.x, -1, 1)
    const swing = strikes.move(dt, {
      on: !locked && !ride && !motion.busy && body.swim < 0.45 && !body.flying,
      x: body.x,
      y: body.y,
      z: body.z,
      yaw,
      air: body.air > 0,
      moving: !!(forward || right),
    })
    if (ride) {
       const step=ride(dt)
       yaw+=step.pan
       tilt=clamp(tilt+step.pitch,-.88,1.05)
       if(step.done)ride=null
       tap=toggle=false
    }
    const sx = sin(yaw),
      cz = cos(yaw)
    if(!ride && !locked) motion.move(dt, {
      dx: right * cz - forward * sx,
      dz: -forward * cz - right * sx,
      run: keys.has('ShiftLeft') || keys.has('ShiftRight') || sprinting(),
      rise: keys.has('Space') - keys.has('KeyC'),
      jump: tap,
      toggle,
      swing,
    })
    if (toggle && !swing.held) {
      const help = isTouch()
        ? 'Hold jump to climb or ↓ to descend'
        : 'Hold Space to climb or C to descend'
      hint(body.flying ? help : 'Landing')
    }
    tap = toggle = false
    if (down) down.hidden = !body.flying
    const { x, y, z } = body
    const sea = motion.sea(x, z)
    const wet = y < sea - 0.12
    if (noticeTime > 0 && (noticeTime -= dt) <= 0) hint('')
    const cut = body.reset
    pose(body, t)
    strikes.pose(dt, pose.rig.root, pose.rig, camera)
    flush()
    body.reset = false
    const reach = distance
    const aimY = y + 1.32 + 0.42 * body.swim
    const soaring = body.flying || (body.air > 0 && arm.orbit > 0 && !cut)
    const orbit = flightOrbit(arm, soaring, dt, firstPaint || cut)
    target.set(x, followHeight(arm, aimY, !!body.air, dt, firstPaint || cut), z)
    let boom = reach * cos(tilt),
      incline = Math.tan(tilt)

    const obstacle = (u, v) =>
      max(motion.top(u, v, y, 0.1), motion.floor(u, v, y)) > y + 0.75 ||
      (terrain.ceiling?.(u, v, y) ?? Infinity) < y + 1.58
    boom = glideBoom(arm, x, z, sx, cz, boom, lensRadius(camera), obstacle, dt, firstPaint || cut)
    // A deck can cross the camera arm without covering either endpoint.
    let cover = terrain.ceiling?.(x, z, y) ?? Infinity
    for (let s = 0.32; s <= boom + 0.1; s += 0.2) {
      const d = min(boom, s)
      if (terrain.ceiling) cover = min(cover, terrain.ceiling(x + sx * d, z + cz * d, y))
      incline = max(incline, (motion.floor(x + sx * d, z + cz * d, y) + 0.45 - target.y) / d)
      boom = min(boom, max(1.65, reach / hypot(1, incline)))
    }
    lastBoom = boom = settleBoom(lastBoom, boom, dt, firstPaint || cut)
    const aim = aimBoom(boom, 1.65)
    if (aim > boom) {
      target.x -= sx * (aim - boom)
      target.z -= cz * (aim - boom)
    }
    camera.position.set(x + sx * boom, target.y + shoulderLift(aim, incline, orbit), z + cz * boom)

    const eye = camera.position
    eye.y = max(eye.y, motion.sea(eye.x, eye.z) + 0.36)
    if (terrain.ceiling) eye.y = min(eye.y, min(cover, terrain.ceiling(eye.x, eye.z, y)) - 0.25)
    // Once the boom skims the pavement the lens can still pitch up.
    // Pitch follows the requested angle without driving the camera underground.
    if (tilt < -0.24 && !firstPerson())
      target.y += pavementLook(tilt, aim, orbit, eye.y, target.y, y + 0.9, camera.fov)
    camera.lookAt(target)
    strikes.lens(camera, obstacle)
    sight.apply(
      camera,
      {
        x,
        y: max(sea + 0.37, y + 1.56 - 0.27 * body.swim),
        z,
        yaw,
        pitch: -tilt,
      },
      traveler,
      dt,
      !!strikes.casting,
      cut,
    )

    if (chapter) {
      chapter.suspend(!!ride || !panel.hidden)
      if (chapter.cutscene) traveler.visible = false
      else if (!firstPerson() || locked) traveler.visible = true
      chapter.frame(dt)
    }
    camera.updateMatrixWorld()
    const tx = Math.round(x / 32) * 32,
      ty = Math.round(y / 32) * 32,
      tz = Math.round(z / 32) * 32
    const at = sun.target.position
    if (cut || at.x !== tx || at.y !== ty || at.z !== tz) {
      at.set(tx, ty, tz)
      sun.position.copy(sunDir).multiplyScalar(320).add(at)
      renderer.shadowMap.needsUpdate = true
    }
    built?.update?.(t, dt, body, camera)
    duel?.update(t,dt,body,!panel.hidden||!!document.querySelector('dialog[open]'))
    const timeOfDay=daylight.tick(dt)
    built?.solar?.(timeOfDay.hour)
    climate?.(body,timeOfDay)
    if (world.musicAt) {
      const next = world.musicAt(body, musicId)
      if (next !== musicId) playRealmMusic(musicId = next)
    }
    beam.value.copy(sunDir)
    cull(camera)
    gate.update(body, dt, panel.hidden && !body.air && (!chapter || chapter.traveling),
      !chapter || chapterRegion !== 'titan' || chapter.traveling)
    near = talk(t, dt, body)
    const link = interactTarget()
    const challenge=duel?.prompt(body)
    const action = locked || chapter?.nearby || chapter && !chapter.traveling || ride || duel?.active() ? '' : plain(challenge?'F · '+challenge:link ? 'F · ' + link.label : near ? 'F · Talk to ' + near.name : '')
    ask.hidden = !action
    if (ask.textContent !== action) ask.textContent = action
    const name = chapter?.area ?? (max(Math.abs(x), Math.abs(z)) > half
      ? world.outside ?? 'Open sea'
      : world.areaName?.(body) ?? nearest()[1])
    if (title.textContent !== name) title.textContent = name
    explore.update({
      controls: body.flying ? 'flight' : body.swim > 0.2 ? 'swim' : 'field',
      x,
      z,
      yaw,
      facing: body.yaw - PI,
      visible: !locked,
      party: !page,
      radius: body.flying ? 105 : 55,
    })
    particles.step(dt, { x, y: wet ? sea + 0.04 : y, z }, wet ? 'water' : 'stone', !!body.air, {
      paddle: body.swim > 0.55 ? t * 0.68 : undefined,
      beat: body.stride / PI - 0.5,
      indoors: !!terrain.ceiling && Number.isFinite(terrain.ceiling(x, z, y)),
    })
    frames.screen.submit(
      scene,
      camera,
      () => {
        particles.draw()
        paint(
          scene,
          night.value,
          0,
          () => renderer.render(scene, camera),
          wet ? undefined : { object: traveler, anchor: body },
        )
      },
      traveler,
    )
  }
  const frames = timeline(
    renderer,
    frame,
    () => !!document.querySelector('dialog[open]') || !panel.hidden,
  )
  if (page) {
    const { runChapter } = chapterRegion === 'titan'
      ? await import('./attack-on-titan/maps/canon/campaign.js')
      : await import('../story/canon/run.js')
    chapter = await runChapter(page, {
      scene, camera, floor: motion.floor, clock: daylight.clock,
      obstructed: (x, z, y) => !motion.canEnter(x, z, y),
      read: () => ({ x: body.x, y: body.y, z: body.z, yaw, air: body.air > 0, flying: body.flying, busy: motion.busy }),
      stop() { clearInput(); strikes.stop() },
      place(p) { place(p.x, p.z, p.yaw, p.pitch ?? 0.17, p.y) },
    })
  }
  const clearStage = await stageParty(scene)
  // Prime already renders the visible materials into the real HDR target.
  // Let that submission finish before enabling play and starting the clock.
  frames.prime()
  firstPaint = false
  await renderer.backend.device?.queue.onSubmittedWorkDone()
  clearStage()
  document.getElementById('launch').remove()
  frames.start()
  if (import.meta.env.DEV) {
    window.roamStats = () => ({
      id: world.id,
      stop: nearest()[0],
      x: body.x,
      y: body.y,
      z: body.z,
      yaw,
      swim: body.swim,
      flying: body.flying,
      air: body.air,
      casting: !!strikes.casting,
      riding: !!ride,
      duel:duel?.stats(),
      eye: camera.position.y,
      draws: renderer.info.render.drawCalls,
      triangles: renderer.info.render.triangles,
    })
    window.roamTravel = travel
    // QA cameras still go through the normal boom, lighting and visibility.
    // Starting in flight makes reverse aerial approaches reproducible.
    window.roamPose = (x,z,angle,pitch,level,flight) => {
      place(x,z,angle,pitch,level)
      if (world.fly && Number.isFinite(flight)) {
        body.y = flight
        body.flying = true
      }
    }
    onRealmExit(() => {
      delete window.roamStats
      delete window.roamTravel
      delete window.roamPose
    })
  }
}
