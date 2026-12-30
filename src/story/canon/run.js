import { onRealmExit } from '../../shared/realm-life.js'
import { foley } from '../../shared/sound.ts'
import { ink } from '../../world/naruto/maps/canon/script-ink.js'
import { performanceOf } from '../../world/naruto/maps/canon/clash.js'
import { fieldProps } from '../../world/naruto/maps/canon/errands.js'
import { company } from './actors.js'
import { director } from './director.js'
import { lines, roles } from './blocking.js'
import { encounter, fights } from './encounters.js'
import { points, position, goals, rangeTo, resolveGoal, stepBack } from './places.js'
import { objectiveReady, routeURL } from './route.js'
import { overlay } from './overlay.js'

const { atan2 } = Math
const rescueTime = 25
const travelDistance = 2.43
const pause = () => new Promise(resolve => requestAnimationFrame(resolve))

// Each host provides its ordinary traveler position, collision and placement.
// Navigation, hits, saves, stage lifetime and input all belong to one instance.
export async function runChapter({ book, slot }, host) {
  const { scene, camera, floor, place, read, stop, set, obstructed } = host
  const data = book.data
  const fx = ink(scene), actors = company(scene, slot)
  const directorOf = director(fx, actors, camera, obstructed)
  const view = overlay(slot, book, { act, cycle, travel, skip })
  const effects = performanceOf(fx, actors, view.hit, floor)
  let mode, origin, cut, age, line, elapsed, last = 0
  let fight, list = [], active, near, prompt, busy = false, closed = false
  let paused = false, first = true, turn = 0
  const physical = () => mode === 'field' || mode === 'fight'
  const allowed = () => mode === 'field' && data.id !== 'collapse'
  function setMode(next) {
    mode = next
    view.screen(next)
    if (!physical()) stop()
  }
  function show(kicker, title, text, label, done) {
    setMode('result')
    prompt = done
    view.show(kicker, title, text, label)
  }
  function retry() {
    if (closed || busy) return
    if (fight?.state.id === 'watch') return hunt()
    launch()
  }
  function startFight(id, point) {
    origin = point
    fight = encounter(id === 'watch' ? { ...data, id } : data, origin, effects.signal)
    age = 0
    const spawn = stepBack(origin, id === 'watch' ? 3.5 : 3.06, floor)
    place(spawn)
    setMode('fight')
    view.battle(fight.state, fights[id]?.phases.length ?? 1)
  }
  function hunt() {
    const p = resolveGoal('watch', floor)
    startFight('watch', { ...p, radius: 6.4 })
  }

  function aim(range, heading) {
    if (mode !== 'fight' || fight.state.away) return
    const p = read()
    const exposed = fight.state.exposed
    if (exposed?.hp && rangeTo(exposed, p) <= range) return exposed
    return fight.target(p, range, heading)
  }
  function land(attack, point, slot) {
    if (mode === 'fight') return fight.strike(point, attack.radius, slot)
  }

  function reloadGoal(preferred) {
    list = goals(data).map(id => resolveGoal(id, floor))
    active = list.find(p => p.id === preferred) ?? list[0]
    near = null
  }
  function field(preferred) {
    fight = null
    reloadGoal(preferred)
    setMode('field')
    updateField(read(), 0)
  }
  function switchTo(index) {
    line = index
    elapsed = 0
    view.line(data.id, index)
  }
  function release() {
    if (data.id === 'border') {
      show('Chapter II complete', 'The Fall of the Sand',
        'Gaara and Chiyo survived. Sunagakure stands.\nCrocodile and Mahito have returned home. Sasori escaped with Obito.\n\nDimensional Rings   0 / 10',
        'Meet Kakashi', () => field())
    } else if (data.id === 'end') {
      show('Chapter III complete', 'The Fallen Gods',
        'Jiraiya and Nagato survived. The Akatsuki have fractured.\nEnel has returned home. Obito escaped with the ring.\n\nAmegakure is open to explore.',
        'Explore the Hidden Rain', () => field())
    } else if (data.id === 'wind') {
      show('The Desert Intruder', 'Sunagakure is open',
        'Gaara is safe for now. Explore the Land of Wind or accept the meeting at the Kazekage Residence.\n\nUse the arrows on the objective card to visit residents and find optional work.',
        'Explore', () => field())
    } else field()
  }

  async function enter() {
    if (['insulation','factions'].includes(data.id) && objectiveReady(data)) {
      if (!book.next(data.id)) throw new Error('Cannot resume this checkpoint')
    }
    const { id, mode: kind } = book.beat
    const previous = last
    last = id
    fight = prompt = null
    age = line = elapsed = 0
    setMode('loading')
    if (!first) await pause()
    if (closed) return
    await actors.prepare(roles(data))
    if (closed) return
    actors.reset()
    origin = position(id, floor)
    cut = set?.set(id) ?? origin
    set?.update(id, 0)
    const spawn = stepBack(origin, id === 'collapse' ? 0 : 2.05, floor)
    if (id === 'collapse') spawn.yaw = atan2(origin.x - points.collapse.x, origin.z - points.collapse.z)
    if (id === 'border') spawn.yaw = Math.PI
    if (id === 'dawn') host.morning?.()
    if (kind === 'fight') startFight(id, origin)
    else {
      if (kind === 'scene' || first || previous !== 'factions' && previous !== 'insulation') place(spawn)
      if (kind === 'scene') {
        setMode('scene')
        switchTo(0)
      } else if (previous && previous !== id) release()
      else field()
    }
    first = busy = false
  }

  function launch() {
    if (closed || busy) return
    busy = true
    return enter().catch(err => {
      busy = false
      if (closed) return
      console.error('Chapter preparation failed', err)
      show('Unable to load scene', book.beat.title, 'The checkpoint is safe. Check the connection and retry.', 'Retry', retry)
    })
  }
  function advance() {
    if (closed || busy) return
    const id = data.id
    if (id === 'end') return
    if (!book.next(id)) {
      if (book.stale) return show('Save conflict', 'Another tab is further ahead',
        'Reload the latest complete checkpoint to continue.', 'Reload', () => location.reload())
      return show('Checkpoint not saved', 'Leave the chapter open',
        'Free some storage on this device, then retry the crossing.', 'Save and retry', advance)
    }
    if (id === 'border') {
      busy = true
      setMode('loading')
      location.assign(routeURL(data, slot, new URLSearchParams(location.search)))
      return
    }
    launch()
  }

  function complete(point) {
    const id = data.id
    const fresh = book.mark(point.id)
    if (book.stale) return advance()
    const optional = id === 'wind'
    const task = point.id
    if (fresh) foley('chime', { gain: 0.61 })
    const done = !optional && objectiveReady(data)
    show(optional ? (fresh ? 'Land of Wind  ·  Affinity increased' : 'Land of Wind') :
      id === 'factions' ? 'Akatsuki  ·  Intercepted orders' : 'Storm Relay  ·  Insulation',
    point.title, point.details, 'Continue', () => {
      if (done) return advance()
      if (optional && !point.actor || ['boots','north','south'].includes(task)) field()
      else field(point.id)
    })
  }
  function interact() {
    if (!near) return false
    const p = near
    if (p.id === 'end') location.assign('?resume=' + slot)
    else if (p.id === 'collapse' || p.id === data.id) advance()
    else if (p.id === 'watch' && !data.tasks.includes('watch')) hunt()
    else complete(p)
    return true
  }
  function act() {
    if (busy || closed || paused) return false
    if (mode === 'result') {
      const callback = prompt
      prompt = null
      callback?.()
    } else if (mode === 'scene') {
      if (line + 1 < lines[data.id].length) switchTo(line + 1)
      else advance()
    } else if (mode === 'fight') {
      if (fight.state.ready) {
        if (fight.recall()) advance()
      } else if (fight.state.away) place(stepBack(origin, 3.06, floor))
    } else return interact()
    return true
  }
  function skip() {
    if (mode === 'scene' && !paused) advance()
  }
  function cycle(direction) {
    if (!allowed() || !list.length || paused) return
    active = list[(list.indexOf(active) + list.length + direction) % list.length]
    updateField(read(), 0)
  }
  function travel() {
    if (!allowed() || !active || paused) return
    place(stepBack(active, travelDistance, floor))
    foley('whoosh', { gain: 0.55 })
    updateField(read(), 0)
  }
  function key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || paused || e.code === 'Escape' || e.code === 'Backquote') return false
    if (e.code === 'KeyF' || !physical() && ['Enter', 'Space', 'NumpadEnter'].includes(e.code)) {
      const handled = e.repeat ? (!physical() || !!near) : act()
      if (handled) e.preventDefault()
      return handled
    }
    if (!physical()) {
      if (!e.repeat && e.code === 'KeyP' && mode === 'scene') skip()
      return true
    }
    if (!allowed()) return ['KeyJ','KeyM','KeyK','KeyH','KeyI','KeyU','KeyY','KeyP','KeyR','KeyC','Semicolon','Quote'].includes(e.code)
    if (e.code === 'KeyJ') {
      if (!e.repeat) travel()
      return true
    }
    if (e.code === 'BracketLeft' || e.code === 'BracketRight') {
      if (!e.repeat) cycle(e.code === 'BracketLeft' ? -1 : 1)
      return true
    }
    return false
  }

  function updateField(p, dt) {
    const remaining = rescueTime - age
    if (data.id === 'collapse' && remaining <= 0) {
      show('The Fallen Gods', 'The tower fell',
        'Head west through the open doorway. Reach Nagato and help him out before the tower gives way.', 'Retry rescue', retry)
      return
    }
    near = null
    let closest = 3.02
    for (const m of list) {
      const d = rangeTo(p, m)
      if (data.tasks.includes(m.id) && !m.actor) continue
      if (d < closest && !p.air && !p.flying && !p.busy) {
        near = m
        closest = d
      }
    }
    if (!active) return
    const direction = atan2(active.x - p.x, p.z - active.z) + p.yaw
    view.field(active, near, list, rangeTo(p, active), direction, remaining)
    if (dt > 0 && data.id === 'collapse' && age % 2.71 < dt) foley('rumble', { gain: 0.51 })
  }

  function updateFight(dt, player) {
    const s = fight.state
    fight.step(dt, player)
    effects.draw(dt, s, player, age)
    view.battle(s, fights[s.id]?.phases.length ?? 1)
    if (s.failed) {
      show('Checkpoint retained', 'Catch your breath', s.goal, 'Retry encounter', retry)
    } else if (s.won) {
      if (s.id === 'watch') complete(resolveGoal('watch', floor))
      else advance()
    }
  }
  function frame(dt) {
    if (closed || busy || paused || mode === 'result') return
    const player = read()
    elapsed += dt
    age += dt
    turn += dt
    set?.update(data.id, age)
    actors.reset()
    fx.start(turn)
    if (mode === 'scene') {
      directorOf.take(data.id, cut, line, elapsed, age, dt)
      const words = lines[data.id][line][1]
      if (view.auto && elapsed > Math.max(2.86, 1.36 + words.length / 16.8)) act()
    } else if (mode === 'fight') updateFight(dt, player)
    else {
      updateField(player, dt)
      fieldProps(fx, actors, list, active?.id, data, player, dt, turn)
    }
    fx.end()
  }
  function suspend(on) {
    if (paused === on) return
    paused = on
    if (on) view.hide()
    else view.screen(mode)
  }

  if (import.meta.env.DEV || new URLSearchParams(location.search).has('measure')) {
    window.canonStats = () => {
      const p = read()
      const s = fight?.state
      return { id: data.id, slot, mode, paused, line, age, elapsed, turn, saved: book.saved,
        tasks: [...data.tasks], active: active?.id, near: near?.id, player: { ...p }, origin,
        camera: camera.position.toArray(), eye: camera.getWorldDirection(camera.position.clone()).toArray(),
        fight: s ? { id: s.id, phase: s.phase, rule: s.rule, age: s.age, hp: s.hp, targets: s.targets,
          open: s.open, exposed: s.exposed?.id, mark: s.mark, progress: s.progress,
          failed: s.failed, remaining: s.remaining, ready: s.ready, away: s.away,
          warnings: s.warnings.map(w => [w.skill, w.duration - w.age]) } : null }
    }
    onRealmExit(() => { delete window.canonStats })
  }
  onRealmExit(() => {
    closed = true
    fx.dispose()
    actors.dispose()
    set?.dispose()
    view.dispose()
  })
  await launch()
  return {
    frame, key, aim, land, suspend,
    get locked() { return !physical() },
    get cutscene() { return mode === 'scene' },
    get battle() { return mode === 'fight' },
    get traveling() { return allowed() },
    get nearby() { return !!near && !paused && mode === 'field' },
    get atlas() { return active?.atlas },
  }
}
