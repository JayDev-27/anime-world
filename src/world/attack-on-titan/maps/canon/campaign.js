import { onRealmExit } from '../../../../shared/realm-life.js'
import { foley } from '../../../../shared/sound.ts'
import { overlay } from '../../../../story/canon/overlay.js'
import { objectiveReady } from '../../../../story/canon/route.js'
import { paradisLines, subtitle } from './script.js'
import { distance, goals, locate, sites, swingPath, tasks } from './sites.js'
import { defence, encounters } from './combat.js'
import { stagingBounds } from './props.js'
import { staging } from './stage.js'

const { atan2 } = Math
const fieldWithMap = id => ['camp', 'escort', 'vigil'].includes(id)
const lighting = { arrival: 'morning', sage: 'sunset', visitor: 'night', invitation: 'morning',
  outsiders: 'day', trail: 'day', bells: 'day', siege: 'day' }
const fx = { hook: 'whoosh', hit: 'punch', hurt: 'boom', slash: 'slash', expose: 'chime', light: 'crystal', miss: 'rumble' }

export async function runChapter({ book, slot }, host) {
  const { floor, read, place, stop, camera, clock } = host
  const { data } = book
  const view = overlay(slot, book, { act, cycle, travel, skip }, { lines: paradisLines, caption: subtitle })
  const stage = staging(host, slot)
  let prelude = false, below = false
  let mode, origin, line = 0, age = 0, elapsed = 0, time = 0, paused = false
  let bounds, list = [], active, near, fight, start, callback, busy = false, closed = false
  const field = () => mode === 'field'
  const travelAllowed = () => field() && fieldWithMap(data.id)
  const physical = () => field() || mode === 'fight' && !fight?.state.pull
  function screen(next) {
    mode = next
    bounds = field() || next === 'fight' ? stagingBounds(fight?.state.id ?? data.id, data.tasks, floor) : null
    view.screen(next)
    if (!physical()) stop()
  }
  function result(head, title, words, label, done) {
    screen('result')
    callback = done
    view.show(head, title, words, label)
  }
  function conflict() {
    result('Save conflict', 'A newer save is open', 'Reload to continue from the last complete checkpoint.',
      'Reload', () => location.reload())
  }
  function advance() {
    if (busy || paused || closed) return
    if (!book.next(data.id)) {
      if (book.stale) conflict()
      return
    }
    return launch(true)
  }
  function skip() {
    if (mode === 'scene') advance()
  }
  function say(index) {
    line = index
    elapsed = 0
    if (prelude) {
      if (!below) place(locate(origin, floor, 2.3))
      prelude = false
      view.prelude(false)
    }
    view.line(data.id, index)
    stage.cue(data.id, index)
  }
  function updateField() {
    const p = read()
    near = null
    if (!p.air && !p.busy && !p.flying) {
      let best = 2.9
      for (const point of list) {
        const d = distance(p, point)
        if (d < best) { near = point; best = d }
      }
    }
    if (active) view.field(active, near, list, distance(p, active),
      atan2(active.x - p.x, p.z - active.z) + p.yaw)
  }
  function resume(id) {
    fight = null
    list = goals(data, floor)
    active = list.find(p => p.id === id) ?? list[0]
    if (!active && objectiveReady(data)) return advance()
    screen('field')
    updateField()
  }
  function cycle(direction) {
    if (!field() || paused || !list.length) return
    active = list[(list.indexOf(active) + direction + list.length) % list.length]
    updateField()
  }
  function travel() {
    if (!travelAllowed() || !active || paused || active.walk) return
    place(locate(active, floor, 2.13))
    foley('whoosh', { gain: 0.45 })
    updateField()
  }
  function spawn() {
    const far = fight.state.id === 'siege'
    place({ ...locate(origin, floor, far ? 3 : 1.85), pitch: far ? -0.16 : 0.08 })
  }
  function startBattle(id) {
    const center = id === 'patrol' ? tasks.patrol : sites[id]
    origin = locate(center, floor)
    fight = defence(id, origin, floor, event => {
      if (event === 'hurt') view.hit()
      foley(fx[event], { gain: event === 'hit' ? 0.28 : 0.61 })
    })
    age = 0
    near = null
    stop()
    spawn()
    screen('fight')
    view.battle(fight.state, encounters[id].length)
  }
  function release(id) {
    if (id === 'camp') return result('New realm discovered  ·  Attack on Titan', 'Survey Corps camp',
      'Stop the Rumbling. Help the settlements and meet the Scouts on the mill road.\n\nSecret objective   ·   Investigate Eren’s connection to the Dimensional Ring.\nOptional   ·   ODM training and conversations with Armin and Mikasa.',
      'Explore Paradis', resume)
    if (id === 'escort') return result('Main quest unlocked', 'The Commander’s Invitation',
      'Join Levi and the others north of camp. Commander Elliot Voss is waiting at a fortified settlement.',
      'Take the trail', resume)
    if (id === 'inspect') return result('The Siege of the Wall', 'The line held',
      'Both shifters withdrew. The survivors saw Annie at the barricade. Follow the tracks and ask what she saw.',
      'Investigate', resume)
    if (id === 'vigil') return result('Chapter IV complete', 'The False Faces of Humanity',
      'One Annie stood beside you. Another attacked the wall. Who was inside that Titan?\n\nThe Rumbling continues. Eren’s connection to the ring remains unconfirmed.',
      'Keep watch', resume)
    resume()
  }
  async function launch(next = false) {
    if (closed || busy) return
    busy = true
    fight = near = active = start = callback = null
    list = []
    prelude = below = false
    view.prelude(false)
    screen('loading')
    try {
      if (['evacuate','inspect'].includes(data.id) && objectiveReady(data)) {
        if (!book.next(data.id)) return conflict()
      }
      const { id, mode: kind } = book.beat
      age = elapsed = line = 0
      origin = locate(sites[id], floor)
      if (lighting[id]) clock.set(lighting[id], true, true)
      else if (fieldWithMap(id) && clock.local) clock.release()
      if (next) await new Promise(resolve => requestAnimationFrame(resolve))
      if (closed) return
      await stage.prepare(id)
      if (closed) return
      if (kind === 'fight') startBattle(id)
      else {
        place(locate(origin, floor, id === 'evacuate' ? 4.6 : id === 'inspect' ? 0 : 2.3))
        if (kind === 'scene') {
          screen('scene')
          if (id === 'visitor' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            prelude = true
            view.prelude(true)
            place(locate(sites.camp,floor))
            foley('whoosh', { gain: .32 })
          } else say(0)
        }
        else if (next) release(id)
        else resume()
      }
    } catch (error) {
      if (closed) return
      console.error('Paradis scene preparation failed', error)
      result('Checkpoint retained', book.beat.title, 'The scene could not load. Retry from the current checkpoint.',
        'Retry', () => launch())
    } finally { busy = false }
  }
  function complete(point) {
    const fresh = book.mark(point.id)
    if (book.stale) return conflict()
    if (fresh) foley('chime', { gain: 0.55 })
    const required = data.id === 'evacuate' || data.id === 'inspect'
    result(required ? book.beat.title : 'Survey Corps  ·  Paradis', point.title,
      point.details, 'Continue', () => {
        if (required && objectiveReady(data)) return advance()
        if (point.id === 'patrol') origin = locate(sites.camp, floor)
        resume()
      })
  }
  function interact() {
    if (!near) return false
    const point = near
    if (point.id === 'vigil') {
      if (!book.saved && !book.save()) {
        if (book.stale) conflict()
        else result('Progress in memory', 'Unable to save', 'Free storage before leaving.', 'Return', resume)
      } else {
        const url = new URL(location.href)
        url.searchParams.delete('canon')
        url.searchParams.set('stop', 'trost')
        location.assign(url.href)
      }
    } else if (point.id === data.id) advance()
    else if (point.id === 'patrol') startBattle('patrol')
    else if (point.id === 'cable' || data.id === 'evacuate') {
      start = { ...read(), point }
      age = 0
      screen('traverse')
      foley(point.id === 'cable' ? 'whoosh' : 'gather', { gain: 0.64 })
    } else complete(point)
    return true
  }
  function act() {
    if (closed || busy || paused) return false
    if (mode === 'scene') {
      if (prelude) say(0)
      else if (line + 1 < paradisLines[data.id].length) say(line + 1)
      else advance()
    } else if (mode === 'result') {
      const done = callback
      callback = null
      done?.()
    } else if (mode === 'fight') {
      if (fight.state.away) spawn()
      else if (fight.grapple(read())) stop()
    } else if (field()) return interact()
    return true
  }
  function key(e) {
    if (paused || e.metaKey || e.altKey || e.ctrlKey || ['Escape', 'Backquote'].includes(e.code)) return false
    if (e.code === 'KeyF' || !physical() && ['Space','Enter','NumpadEnter'].includes(e.code)) {
      const handled = e.repeat ? !physical() || !!near : act()
      if (handled) e.preventDefault()
      return handled
    }
    if (!physical()) return true
    if (field() && (e.code === 'BracketLeft' || e.code === 'BracketRight')) {
      if (!e.repeat) cycle(e.code === 'BracketLeft' ? -1 : 1)
      return true
    }
    if (e.code === 'KeyJ') {
      if (!e.repeat) travel()
      return true
    }
    if (!travelAllowed() && ['KeyM','KeyC','KeyI','KeyP','KeyR','KeyK'].includes(e.code)) return true
    return false
  }
  function battle(dt, p) {
    const s = fight.state
    fight.step(dt, p)
    stage.combat(s, origin, p, dt)
    view.battle(s, encounters[s.id].length)
    if (s.failed) result('Checkpoint retained', s.guard ? 'Catch your breath' : 'The line fell',
      'Move out of the red circles. Use powers to stagger Titans, then grapple the nape before they strike.',
      'Retry encounter', () => startBattle(s.id))
    else if (s.won) {
      if (s.id === 'patrol') complete({ ...tasks.patrol, id: 'patrol' })
      else if (s.id === 'defence') result('Mission completed', 'The First Line of Defence',
        'The last cart has reached the ridge. Regroup with the Scouts.', 'Regroup', advance)
      else advance()
    }
  }
  function frame(dt) {
    if (closed || busy || paused || mode === 'result') return
    const p = read()
    time += dt; age += dt; elapsed += dt
    stage.begin(data.id, time, dt)
    if (prelude) {
      if (!below && age >= 1.82) {
        below = true
        place(locate(origin,floor,2.3))
        foley('rumble', { indoors: true, gain: .26 })
      }
      stage.passage(origin,age)
      if (age >= 4.41) say(0)
    } else if (mode === 'scene') {
      stage.scene(data.id, origin, line, elapsed, age)
      if (view.auto && elapsed >= Math.max(2.9, 1.45 + paradisLines[data.id][line][1].length / 16.5)) act()
    } else if (mode === 'fight') battle(dt, p)
    else if (mode === 'traverse') {
      const cable = start.point.id === 'cable'
      const pose = cable ? swingPath(start, floor, age) : start
      stage.traverse(start, pose, age, cable)
      if (cable ? pose.done : age >= 1.72) {
        if (cable) place({ ...pose, yaw: Math.PI, pitch: 0.16 })
        complete(start.point)
      }
    } else {
      updateField()
      stage.field(data, list, active, p)
    }
    stage.end()
  }
  function suspend(on) {
    if (on === paused) return
    paused = on
    if (on) view.hide()
    else view.screen(mode)
  }
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('measure')) {
    window.canonStats = () => ({
      id: data.id, slot, mode, paused, prelude, below, line, age, elapsed, time, saved: book.saved,
      tasks: [...data.tasks], active: active?.id, near: near?.id, player: read(), origin,
      hour: clock.minute / 60, camera: camera.position.toArray(),
      fight: fight ? { ...fight.state, pull: !!fight.state.pull } : null,
    })
    onRealmExit(() => { delete window.canonStats })
  }
  onRealmExit(() => {
    closed = true
    stage.dispose()
    view.dispose()
  })
  await launch()
  return {
    frame, suspend, key,
    support: (x, z, y, pad) => bounds?.(x, z, y, pad) ?? -Infinity,
    cover: (x, z, y) => bounds?.(x, z, y, .32, true) ?? Infinity,
    aim: (range, yaw) => fight?.target(read(), range, yaw),
    land: (attack, point, button) => fight?.strike(point, attack.radius, button),
    get locked() { return !physical() },
    get cutscene() { return mode === 'scene' || mode === 'traverse' || !!fight?.state.pull },
    get traveling() { return travelAllowed() },
    get nearby() { return field() && !!near && !paused },
    get battle() { return mode === 'fight' },
  }
}
