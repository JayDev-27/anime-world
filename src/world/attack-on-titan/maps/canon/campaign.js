import { onRealmExit } from '../../../../shared/realm-life.js'
import { foley } from '../../../../shared/sound.ts'
import { overlay } from '../../../../story/canon/overlay.js'
import { heldRings } from '../../../../story/canon/save.js'
import { canRecall, objectiveReady, rescued, returned } from '../../../../story/canon/route.js'
import { paradisLines, subtitle } from './script.js'
import { cablePractice, distance, goals, locate, sites, swingPath, tasks } from './sites.js'
import { defence, encounters } from './combat.js'
import { stagingBounds } from './props.js'
import { staging } from './stage.js'

const { atan2 } = Math
const fieldWithMap = id => ['camp', 'escort', 'vigil', 'casework', 'onward'].includes(id)
const lighting = { arrival: 'morning', sage: 'sunset', visitor: 'night', invitation: 'morning',
  outsiders: 'day', trail: 'day', bells: 'day', siege: 'day', audience: 'sunset', doubts: 'night',
  casework: 'morning', pursuit: 'day', impostor: 'morning', disclosure: 'day', warriors: 'morning',
  mutiny: 'sunset', alliance: 'morning', reports: 'day', lastWarning: 'night', waking: 'day',
  onslaught: 'sunset', beyond: 'night', ascension: 'morning', decision: 'night', shore: 'sunset' }
const evidence = ['evacuate','inspect','casework','pursuit']
const recalls = ['father','envy','wrath','pride']
const fx = { hook: 'whoosh', hit: 'punch', hurt: 'boom', slash: 'slash', expose: 'chime', light: 'crystal', miss: 'rumble' }

export async function runChapter({ book, slot, first }, host) {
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
      else if (!book.saved) result('Checkpoint retained', 'Could not save this step',
        'Free some storage, then retry. Your last checkpoint is still available.', 'Retry save', advance)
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
    const { id, station } = fight.state
    const far = ['siege','warriors','bloodline','laboratory'].includes(id)
    place({ ...locate(station ?? origin, floor, far ? 3 : 1.85), pitch: far ? -0.16 : 0.08 })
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
    if (id === 'vigil') return result('The Enemy Within', 'An invitation from Voss',
      'Annie fought beside you while the Female Titan attacked. Levi is waiting to escort you to the commander’s office. You can also leave through the east road and return to this checkpoint later.',
      'Meet Levi', resume)
    if (id === 'casework') return result('Hange’s investigation', 'Four leads in Trost',
      'Check the roster, archive, engraved pipes below the city and the courier’s orders. Follow the leads in any order. Use the arrows to choose a lead and travel to it.',
      'Open the case', resume)
    if (id === 'pursuit') return result('Beneath the Walls', 'Follow Annie',
      'Someone slipped into the passage under the city. Follow her on foot, checking each trace she leaves behind.', 'Follow', resume)
    if (id === 'archive') return result('The changing face', 'Envy escaped',
      'The chamber is empty. Look for the register at the back of the vault before returning to Hange.', 'Search the vault', resume)
    if (id === 'dispatch') return result('The Ultimate Eye', 'Wrath has fallen',
      'Levi has secured the office. Check the sealed case on the commander’s desk.', 'Search the office', resume)
    if (id === 'onward') return result('Chapter V complete', 'The Price of Freedom',
      'The Rumbling has ended. All seven Warriors are free and the first ring is back in your possession. You can revisit the coast in free roam.', 'Return to the coast', resume)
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
      if (evidence.includes(data.id) && objectiveReady(data)) {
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
          } else if (id === 'firstRing' && next) {
            foley('crystal', { gain: .66 })
            result('Dimensional artifact acquired', 'The First Dimensional Ring',
              '1 / 10 recovered', 'Continue', () => { screen('scene'); say(0) })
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
    const required = evidence.includes(data.id)
    if (data.id === 'pursuit') {
      if (objectiveReady(data)) return advance()
      return resume()
    }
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
    if (point.id === 'trostExit' || point.id === 'onward') {
      if (!book.saved && !book.save()) {
        if (book.stale) conflict()
        else result('Progress in memory', 'Unable to save', 'Free storage before leaving.', 'Return', resume)
      } else {
        const url = new URL(location.href)
        url.searchParams.delete('canon')
        url.searchParams.set('stop', point.id === 'onward' ? 'sea' : 'trost')
        location.assign(url.href)
      }
    } else if (point.id === 'archive') {
      result('Recovered register', 'Seven captive Warriors',
        'Annie, Reiner and Bertholdt are held in the western cells. Pieck, Porco and Lara Tybur are in Marley. Zeke is connected to a separate relay marked “royal blood”.',
        'Show Hange', advance)
    } else if (point.id === 'dispatch') {
      result('Sealed intelligence', 'For Eren’s eyes only',
        'The reports describe seven weapons prepared for an invasion. The dates match the attacks. The documents bear the commander’s own seal.',
        'Reconvene the Scouts', advance)
    } else if (['sendBack','claim','departure'].includes(point.id)) {
      if (point.id === 'sendBack' && !recalls.every(id => canRecall(data,id,0))) return false
      start = { ...read(), point }
      age = 0
      screen('traverse')
      foley(point.id === 'claim' ? 'chime' : 'gather', { gain: .63 })
    } else if (point.id === data.id) advance()
    else if (point.id === 'patrol') startBattle('patrol')
    else if (point.id === 'cable' || data.id === 'evacuate') {
      start = { ...read(), point, drill: point.id === 'cable' ? cablePractice() : null }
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
    } else if (mode === 'traverse') {
      if (start.drill?.reel()) foley('whoosh', { gain: .66 })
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
    if (s.nextStation) {
      s.nextStation = false
      spawn()
      p = read()
    }
    stage.combat(s, origin, p, dt)
    view.battle(s, encounters[s.id].length)
    if (s.failed) result('Checkpoint retained', s.guard ? 'Catch your breath' : 'The line fell',
      s.station ? s.goal : 'Move out of the red circles. Use powers to stagger Titans, then grapple the nape before they strike.',
      'Retry encounter', () => startBattle(s.id))
    else if (s.won) {
      if (s.id === 'patrol') complete({ ...tasks.patrol, id: 'patrol' })
      else if (s.id === 'laboratory') result('The Marleyan Facility', 'Six Warriors rescued',
        'Pieck, Porco and Lara Tybur are safe. The stolen energy led to a royal-blood relay. Only Zeke is still connected.',
        'Reach the relay', advance)
      else if (s.id === 'bloodline') result('The Royal Connection', 'Seven Warriors rescued',
        'Zeke has traced the relay to the Paths. The commander has declared the rescue party traitors. Meet Hange at the gate.',
        'Return to Trost', advance)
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
      const { drill, point } = start
      if (drill) {
        const last = drill.state.mast
        drill.step(dt)
        const { time, mast, count } = drill.state
        const pose = swingPath(start, floor, time)
        if (mast !== last) foley('whoosh',{gain:.45})
        stage.traverse(start, pose, time, drill.state)
        view.training(drill.state)
        if (pose.done) {
          place({ ...pose, yaw: Math.PI, pitch: 0.16 })
          const score = count + ' / 3 timed reels   ·   ' + age.toFixed(2) + ' s'
          complete({ ...point, details: score + '\n\n' + point.details })
        }
      } else if (['sendBack','claim','departure'].includes(point.id)) {
        if (stage.cross(start, age)) advance()
      } else {
        stage.traverse(start, start, age, null, list)
        if (age >= 1.72) complete(point)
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
      returned: returned(data), rescued: rescued(data), rings: heldRings(first.data, data),
      tasks: [...data.tasks], active: active?.id, near: near?.id, player: read(), origin,
      hour: clock.minute / 60, camera: camera.position.toArray(),
      training: mode === 'traverse' ? start.drill?.state : null,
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
    get area() { return sites[data.id]?.area },
    get locked() { return !physical() },
    get cutscene() { return mode === 'scene' || mode === 'traverse' || !!fight?.state.pull },
    get traveling() { return travelAllowed() },
    get nearby() { return field() && !!near && !paused },
    get battle() { return mode === 'fight' },
  }
}
