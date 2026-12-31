import { clickAttack } from '../entry/click.js'
import { isTouch, stick } from '../entry/touch.js'
import { bust, drawBusts, onBust } from '../entry/busts.js'
import { glyphs, recover, skill } from '../entry/skills.js'
import { announceParty, setAlly } from '../shared/allies.js'
import { foley, gameSound } from '../shared/sound.ts'
import { activatesControl, onRealmExit, listenRealm } from '../shared/realm-life.js'
import { encounter, keysFor } from './battle.js'
import { assignments } from './tasks.js'
import { slots } from '../entry/portraits.js'
import { preferences } from '../entry/settings.js'
import { strike, crash, end } from '../world/naruto/maps/rescue.js'
import { beats, chapter, chapters, dialogue, journal, skills } from './quest.js'
import { stage } from '../world/naruto/maps/stages.js'
import { cast } from '../world/naruto/character/shinobi.js'
import { clamp } from '../shared/math.js'
import { dialogueControls } from './dialogue.js'
import { trackCampaign } from './record.ts'

function rumble(masonry = false) {
  const bus = gameSound()
  if (!bus) return
  const { context, output } = bus
  const t = context.currentTime
  if (masonry) {
    const seconds = 1.1
    const buffer = context.createBuffer(
      1,
      Math.floor(context.sampleRate * seconds),
      context.sampleRate,
    )
    const samples = buffer.getChannelData(0)
    let gravel = 0
    for (let i = 0; i < samples.length; i++) {
      const u = i / context.sampleRate
      gravel = gravel * 0.72 + (Math.random() - 0.5) * 0.51
      const rattle = Math.sin(u * 97) * Math.cos(u * 53)
      samples[i] = gravel * (Math.exp(-u * 18) + rattle * rattle * Math.exp(-u * 3.3)) * 0.9
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(output)
    source.start(t)
  }
  for (const f of [58, 92, 135]) {
    const wave = context.createOscillator(),
      gain = context.createGain()
    wave.type = 'triangle'
    wave.frequency.setValueAtTime(f * 1.7, t)
    wave.frequency.exponentialRampToValueAtTime(f * 0.42, t + 1.42)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.2, t + 0.045)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.7)
    wave.connect(gain).connect(output)
    wave.start()
    wave.stop(t + 1.8)
  }
}
export function campaign(slot, { world, camera, follow, visitors, update, lighting, renderer }) {
  let storage
  try {
    storage = new URLSearchParams(location.search).has('rehearse') ? null : localStorage
  } catch {
    /* private browsing */
  }
  const traveler = slots.find((s) => s.id === slot)?.name ?? 'Traveler'
  const log = journal(storage, slot)
  trackCampaign(slot, log)
  // The campaign has its own party and starts with its traveler in play.
  setAlly(null)
  const { data } = log
  const panel = document.createElement('div')
  panel.id = 'mission'
  panel.innerHTML = `<div class="quest-heading"><small></small><h2></h2></div>
 <div class="quest-dialogue" aria-live="polite"><strong></strong><p></p><div id="focus-row"></div><button id="proceed"></button></div>
 <div id="chapter-title"><small>END OF EPISODE 1</small>The Collision of Worlds</div>
 <section id="battle" hidden>
 <div class="fighter"><i>${bust(slot)}</i><div><header><b>${traveler}</b><span></span></header>
 <div class="bar life" role="meter" aria-label="Health" aria-valuemin="0" aria-valuemax="100"><i></i></div>
 <div class="bar chakra" role="meter" aria-label="Chakra" aria-valuemin="0" aria-valuemax="100"><i></i></div></div></div>
 <div class="rival"><header><b></b><span></span></header>
 <div class="bar" role="meter" aria-label="Opponent" aria-valuemin="0"><i></i></div><small></small></div>
 <output aria-live="polite"></output><div class="moves skills kit"></div></section>
 <div id="award" hidden><small>Bookmark skill activated</small><h2>Affinity threshold reached</h2><div data-bust="naruto"><i>${bust('naruto')}</i>Naruto Uzumaki<span>Unlocked</span></div><div data-bust="annie"><i>${bust('annie')}</i>Annie Leonhart<span>Unlocked</span></div></div><div id="blackout"></div><output id="save-warning">Session only · saving unavailable</output>`
  document.body.append(panel)
  const find = (q) => panel.querySelector(q),
    hud = document.getElementById('hud')
  const button = find('#proceed'),
    black = find('#blackout')
  const row = find('#focus-row')
  const directions = ['Sakura', 'Kakashi', 'Naruto']
  function turn(i) {
    if (!beat.face) return
    focus = i - 1
    if (directions[i] === beat.face) next()
    else find('p').textContent = 'Look toward ' + beat.face + ' to hear the question.'
  }
  directions.forEach((name, i) => {
    const choice = document.createElement('button')
    choice.textContent = name + ' · ' + ['A', 'W', 'D'][i]
    choice.onclick = () => turn(i)
    row.append(choice)
  })
  const keys = new Set()
  let set,
    region = -1,
    beat,
    age = 0,
    x = 0,
    z = 32,
    charge = 0,
    impact = 0,
    hold = false,
    focus = 0
  let stageId = -1,
    battle,
    walking = false,
    hurt = 0
  const fight = find('#battle')
  const [life, energy, enemy] = fight.querySelectorAll('.bar')
  const gauge = (bar, value, max = 100) => {
    const text = String(Math.ceil(value))
    if (bar.ariaValueNow === text) return
    bar.ariaValueNow = text
    bar.firstElementChild.style.width = (value / max) * 100 + '%'
  }
  const write = (node, text) => {
    if (node.textContent !== text) node.textContent = text
  }
  onRealmExit(
    onBust((id) => {
      if (id === slot) find('.fighter > i').innerHTML = bust(id)
      const met = find('#award [data-bust="' + id + '"] i')
      if (met) met.innerHTML = bust(id)
    }),
  )
  const moves = {}
  for (const [key, cap, label, icon, tone] of [
    ['Click', 'Click', 'Strike', glyphs.sword, '#7fe3e2'],
    ['KeyQ', 'Q', 'Ninjutsu', glyphs.wind, '#7ddaff'],
    ['KeyF', 'F', 'Guard', glyphs.shield, '#ffd991'],
    ['Space', 'Space', 'Dodge', 'M4 6L10 12L4 18M12 6L18 12L12 18', '#c9b6ff'],
  ]) {
    const el = (moves[key] = skill(cap, label, icon, tone))
    el.title = label + ' (' + cap + ')'
    el.dataset.key = key
    el.onpointerdown = (e) => {
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      keys.add(key)
      battle?.act(keysFor[key])
    }
    el.onlostpointercapture = () => keys.delete(key)
    el.onkeydown = (e) => {
      if (activatesControl(e)) keys.add(key)
    }
    el.onkeyup = el.onblur = () => keys.delete(key)
    el.onclick = (e) => {
      // Keyboard and assistive-technology clicks have no pointerdown.
      if (e.detail === 0 && keysFor[key]) battle?.act(keysFor[key])
    }
    find('.moves').append(el)
  }
  // Prompts name their key, except under a thumb.
  const prompt = (text, key = 'F') => (isTouch() ? text : text + '   ·   ' + key)
  const active = () => data.step !== 'explore'
  const signal = new AbortController()
  onRealmExit(() => signal.abort())
  const lines = dialogueControls(panel, log, traveler, next)
  signal.signal.addEventListener('abort', lines.dispose, { once: true })
  function begin() {
    const i = log.index
    beat = beats[i]
    panel.dataset.step = beat.id
    age = 0
    keys.clear()
    hold = false
    find('#save-warning').hidden = log.saved
    if (!active()) {
      signal.abort()
      panel.remove()
      set?.dispose()
      hud.hidden = false
      document.body.classList.add('bound')
      announceParty()
      lighting(false)
      renderer.shadowMap.needsUpdate = true
      update.startStreet()
      bindBookmarks(log, follow, visitors, update, world, camera, slot)
      return
    }
    region = chapter(i)
    const nextStage = beat.id === 'training' ? 4 : region === 3 ? 2 : region === 6 ? 5 : region
    if (stageId !== nextStage) {
      set?.dispose()
      stageId = nextStage
      lighting(stageId === 0 || stageId === 4)
      set = stage(stageId, world, follow)
      x = 0
      z =
        region === 0
          ? i >= 4
            ? 15
            : i >= 2
              ? 23
              : 32
          : region === 1
            ? beat.to
              ? 10
              : 3
            : region === 5
              ? 94
              : 3
      renderer.shadowMap.needsUpdate = true
    }
    battle = beat.fight ? encounter(beat.fight, foley) : null
    fight.hidden = !battle
    panel.classList.toggle('fighting', !!battle)
    find('#award').hidden = beat.id !== 'unlocks'
    // A phone's party of two may not have photographed them yet.
    if (beat.id === 'unlocks') drawBusts(['naruto', 'annie'])
    find('.quest-dialogue').hidden = !!battle
    if (battle) {
      find('.rival b').textContent = battle.state.boss ? 'Annie' : 'Market demons'
      enemy.ariaValueMax = battle.state.max
      hurt = 0
    }
    panel.classList.remove('impact')
    panel.dataset.region = region
    find('.quest-heading small').textContent =
      '0' +
      (region + 1) +
      '   /   ' +
      (region === 1
        ? 'Between realms'
        : region === 5
          ? 'Forest road'
          : region === 7
            ? 'Hokage residence'
            : 'Konoha')
    find('h2').textContent = chapters[region]
    const [name, line] = dialogue[region][beat.line] ?? []
    find('strong').textContent = name === 'MC' ? traveler : (name ?? 'Objective')
    find('p').textContent = line ?? beat.goal ?? (beat.face ? 'Turn toward ' + beat.face : '')
    row.hidden = !beat.face
    button.hidden = !!beat.face
    button.textContent = beat.to
      ? prompt('Walk', 'W')
      : beat.id === 'leap'
        ? prompt('Jump', 'Space')
        : beat.id === 'focus'
          ? prompt('Channel')
          : beat.id === 'title'
            ? prompt('Begin your journey')
            : prompt('Continue')
    lines.set()
    button.disabled = false
    black.style.opacity = '0'
    if (beat.id === 'blast') rumble(true)
    if (beat.id === 'title') button.textContent = prompt('Meet the Hokage')
    if (beat.id === 'hunt') find('h2').textContent = 'The Lost Titan'
    if (beat.id === 'unlocks') find('p').textContent = 'Two new forms · Four techniques each'
    if (beat.face || name === 'MC') focus = 0
    if (region === 2 && name && directions.includes(name)) focus = directions.indexOf(name) - 1
    if (beat.id === 'investigate') rumble()
    if (beat.id === 'focus') button.textContent = prompt('Channel   ·   0 / 3')
  }
  function next() {
    log.advance(beat.id)
    begin()
  }
  function act() {
    if (battle) {
      if (battle.state.failed) begin()
      return
    }
    if (beat.face || impact || beat.to || beat.id === 'blast') return
    if (lines.more()) return
    if (beat.id === 'leap') {
      impact = 0.001
      button.disabled = true
      panel.classList.add('impact')
      return
    }
    if (beat.id === 'focus') {
      charge++
      if (charge < 3) {
        button.textContent = 'Channel   ·   ' + charge + ' / 3'
        return
      }
    }

    next()
  }
  const listen = (name, fn) => listenRealm(name, fn, { capture: true, signal: signal.signal })
  listen('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return
    if (activatesControl(e)) return
    e.stopImmediatePropagation()
    if (e.code === 'Tab') return
    e.preventDefault()
    keys.add(e.code)
    if (battle && !battle.state.failed) {
      if (!e.repeat) battle.act(keysFor[e.code])
      return
    }
    if (beat.face && !e.repeat) {
      const dir = ['KeyA', 'KeyW', 'KeyD'].indexOf(e.code)
      if (dir !== -1) turn(dir)
      return
    }
    if (!e.repeat && ['Space', 'KeyF', 'Enter'].includes(e.code)) act()
  })
  listen('keyup', (e) => keys.delete(e.code))
  const mouse = clickAttack(
    renderer.domElement,
    () => battle && !battle.state.failed && battle.act('attack'),
    { always: true },
  )
  signal.signal.addEventListener('abort', mouse.dispose, { once: true })
  // Captured, so a button losing focus arrives here too. Only the window counts.
  listen('blur', (e) => {
    if (e.target !== window) return
    keys.clear()
    hold = false
  })
  button.onclick = () => {
    if (beat.to) {
      hold = !hold
      return
    }
    act()
  }
  hud.hidden = true
  follow.assume(null)
  visitors.update(null, 0, follow)
  begin()
  return (dt, t) => {
    if (!active()) return null
    const reduced = preferences.steady
    age += dt
    lines.step(dt)
    // An automatic final line can release the stage during this tick.
    if (!active()) return null
    if (beat.to) {
      const move = hold || keys.has('KeyW') || keys.has('ArrowUp') || stick.y > 0.3
      walking = move
      if (move) z = Math.max(beat.to, z - dt * 4.6)
      const dir = Math.max(-1, Math.min(1, keys.has('KeyD') - keys.has('KeyA') + stick.x))
      x = clamp(x + dir * dt * 2.5, -1.15, 1.15)
      button.textContent =
        (move ? 'Walking' : prompt('Walk', 'W')) + '   ·   ' + Math.ceil(z - beat.to) + ' m'
      if (z === beat.to) next()
    }
    if (beat.id === 'blast' && age > 1.18) next()
    if (battle) {
      const health = battle.state.health
      battle.step(dt, keys, stick)
      const b = battle.state
      hurt = b.health < health ? 1 : Math.max(0, hurt - dt * 2.4)
      fight.style.setProperty('--hurt', (preferences.flashes ? hurt : hurt * 0.4).toFixed(2))
      gauge(life, b.health)
      gauge(energy, b.chakra)
      gauge(enemy, b.hp, b.max)
      write(find('.fighter span'), b.health + ' / 100')
      write(find('.rival span'), Math.ceil(b.hp) + ' / ' + b.max)
      write(
        find('.rival small'),
        b.boss ? (battle.weak() ? 'Wrist exposed' : 'Guarded') : b.wave + ' of 2 remaining',
      )
      const chakra = Math.min(1, b.chakra / 25)
      recover(moves.Click, 1 - b.cooldown / (b.strike?.duration ?? 0.59), '', b.cooldown > 0.18)
      recover(moves.KeyQ, chakra, '', chakra < 1 || b.cooldown > 0.18)
      recover(moves.Space, 1 - b.dodge / 0.71)
      const [caps, words] = battle.tip()
      const tip = (isTouch() ? '' : caps) + '|' + words
      if (fight.dataset.tip !== tip) {
        fight.dataset.tip = tip
        find('#battle output').replaceChildren(
          ...(isTouch() || !caps ? [] : caps.split(' ')).map((cap) =>
            Object.assign(document.createElement('kbd'), { textContent: cap }),
          ),
          words,
        )
        find('#battle output').classList.toggle('danger', b.boss && !battle.weak())
      }
      if (b.done) {
        next()
      } else if (b.failed) {
        fight.hidden = true
        find('.quest-dialogue').hidden = false
        find('p').textContent = 'Knocked down · Regroup with Naruto'
        button.textContent = prompt('Retry')
      }
    }
    const speaker = dialogue[region][beat.line]?.[0]
    set.update(t, {
      beat,
      age,
      dt,
      charge,
      speaker,
      impact,
      flashes: preferences.flashes,
      battle,
      camera,
      reduced,
      z,
      walking,
      line: dialogue[region][beat.line]?.[1],
    })
    if (beat.id === 'bookmark-2') black.style.opacity = String(clamp((age - 2) / 1.4, 0, 0.93))
    if (region === 0) {
      const wake = beat.id === 'wake' ? Math.min(1, age / 1.35) : 1
      const shake =
        !reduced && beat.id === 'investigate' ? Math.exp(-age * 2) * 0.13 * Math.sin(age * 39) : 0
      if (beat.id === 'leap') {
        const track = reduced ? 0 : clamp((impact - strike) / 0.89, 0, 1)
        const recoil = reduced
          ? 0
          : Math.max(0, 1 - Math.min(Math.abs(impact - strike), Math.abs(impact - crash)) * 5)
        const pullback = Math.max(0, 1.38 / camera.aspect - 1) * 6.55
        camera.position.set(
          -1.4 - track * 0.66,
          2.15 + track * 0.64 + recoil * 0.11 * Math.sin(t * 64),
          23.58 - track * 7.38 + pullback,
        )
        camera.lookAt(0.12 + track * 2.68, 3.93 - track * 2.64, 11.8)
      } else if (beat.id === 'plead' && !reduced) {
        const track = Math.min(1, age / 1.08)
        camera.position.set(-1.42 + 0.16 * track, 1.47, 13.42 + Math.max(0, 1 - camera.aspect))
        camera.lookAt(0.14, 1.34, 12.54)
      } else if (beat.id === 'recognize' && !reduced) {
        const dolly = clamp(age / 1.25, 0, 1)
        const push = dolly * dolly * (3 - 2 * dolly)
        camera.position.set(
          -0.15,
          6.93 + 0.11 * push,
          12.9 - 1.74 * push + Math.max(0, 1 - camera.aspect) * 1.7,
        )
        camera.lookAt(-1, 7.68, 8.35)
      } else {
        const reveal =
          beat.id === 'wake' ? 0 : beat.id === 'investigate' ? clamp(age / 1.5, 0, 1) : 1
        camera.position.set(x, 0.46 + wake * 1.18 + shake, z + Math.max(0, 20 - z) * 0.85)
        camera.rotation.set(
          0.08 + 0.19 * reveal + (1 - wake) * 0.37 + shake,
          0,
          reduced ? 0 : (1 - wake) * 0.32,
          'YXZ',
        )
      }
      if (impact) {
        for (const cue of [strike, crash])
          if (impact < cue && impact + dt >= cue) rumble(cue === crash)
        impact += dt
        black.style.opacity = String(clamp((impact - (end - 0.79)) * 2.3, 0, 1))
        if (impact > end) {
          impact = 0
          next()
        }
      }
    }
    if (region === 1) {
      camera.position.set(x * 0.3, 1.53, z + Math.max(0, 1 - camera.aspect) * 1.8)
      camera.lookAt(0, 1.26, 0)
      black.style.opacity = String(beat.id === 'approach' ? Math.max(0, 1 - age * 1.6) : 0)
    }
    if (stageId === 2 || stageId === 7) {
      const extra = beat.id === 'witness' ? -1.89 : speaker === 'Shinobi' ? 2.14 : 0
      const close = extra || stageId === 7 || directions.includes(speaker)
      const cx = extra || focus * 1.08
      const shot = extra ? 0.47 : focus ? -0.32 : 0.29
      const wide = Math.max(0, 1.27 / camera.aspect - 1)
      const shake =
        beat.id === 'blast' && !reduced ? 0.069 * Math.sin(55 * age) * Math.exp(-age * 2) : 0
      const a = reduced || age <= dt ? 1 : 1 - Math.exp(-dt * 8)
      const portrait = beat.id === 'witness' || stageId === 7
      const dist = close ? shot + (portrait ? 1.12 : 1.44) + wide : 3 + wide * 2
      camera.position.x += (cx * 0.68 - camera.position.x) * a
      camera.position.y += (1.46 - camera.position.y) * a
      camera.position.z += (dist - camera.position.z) * a
      camera.lookAt(cx + shake, stageId === 7 ? 1.51 : close ? 1.43 : 1.21, shot)
    }
    return set.scene
  }
}

function bindBookmarks(log, follow, visitors, update, world, camera, slot) {
  const { data } = log
  const menu = document.createElement('div')
  menu.id = 'bookmarks'
  menu.innerHTML =
    '<button id="book-toggle"></button><div id="bond-list" hidden><b>Bookmark</b><p>Missions teach timed forms that last 30s. Speak with a friend to reach 45s.</p></div>'
  document.body.append(menu)
  const list = menu.lastElementChild,
    toggle = menu.firstElementChild
  toggle.onclick = () => {
    list.hidden = !list.hidden
  }
  const basic = document.createElement('button')
  basic.textContent = 'Chakra step   ·   P'
  list.append(basic)
  let until = 0
  function pulse() {
    if (Date.now() < until || data.active) return
    until = Date.now() + 12000
    basic.dataset.active = '1'
    update.empower('basic', false)
    list.hidden = true
  }
  basic.onclick = pulse
  const tasks = assignments(log, world, camera, menu, list, update, slot)
  // Bookmark saves keep their original bond keys, independently of party IDs.
  const bookmarks = [...cast, { id: 'annie', name: 'Annie', forms: ['Titan stride'] }]
  bookmarks.splice(1, 0, { id: 'sasuke', name: 'Sasuke Uchiha', forms: [skills.sasuke] })
  const options = bookmarks.map((hero) => {
    const btn = document.createElement('button')
    list.append(btn)
    btn.onclick = () => {
      if (!log.activate(hero.id, Date.now())) return
      delete basic.dataset.active
      assume()
      list.hidden = true
    }
    return { hero, btn }
  })
  function assume() {
    setAlly(null)
    follow.assume(data.active, data.bonds[data.active] === 3)
    update.empower(data.active, data.bonds[data.active] === 3)
  }
  visitors.onBond = (id) => {
    log.bond(id)
    refresh()
  }
  function refresh() {
    const now = Date.now()
    if (log.expire(now)) assume()
    // Form techniques borrow the number keys, so the party steps aside.
    document.body.classList.toggle('formed', !!data.active)
    tasks()
    if (until && now >= until - 8000 && !data.active && basic.dataset.active) {
      update.empower(null, false)
      delete basic.dataset.active
    }
    basic.disabled = !!data.active || now < until
    basic.textContent =
      now < until
        ? 'Chakra step   ·   ' + Math.ceil((until - now) / 1000) + 's'
        : 'Chakra step   ·   P'
    const left = Math.max(0, Math.ceil(((data.active ? data.until : data.ready) - now) / 1000))
    toggle.textContent =
      !data.active && now < until - 8000
        ? 'Chakra step · ' + Math.ceil((until - now - 8000) / 1000) + 's'
        : data.active
          ? skills[data.active] + ' · ' + left + 's'
          : 'Bookmark   ·   ' + (left ? left + 's' : 'Ready')
    for (const { hero, btn } of options) {
      const score = data.bonds[hero.id] ?? 0
      btn.disabled = !!left || score < 2
      btn.textContent =
        hero.name +
        '   ·   ' +
        (score < 2 ? 'Finish their mission' : score === 3 ? hero.forms[0] : skills[hero.id])
    }
  }
  listenRealm(
    'keydown',
    (e) => {
      if (document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey) return
      if (['KeyC', 'KeyY', 'Digit0'].includes(e.code)) e.stopImmediatePropagation()
      if (e.code === 'KeyP' && !e.repeat) pulse()
    },
    true,
  )
  log.expire(Date.now())
  assume()
  refresh()
  const interval = setInterval(refresh, 200)
  onRealmExit(() => {
    clearInterval(interval)
    document.body.classList.remove('bound', 'formed')
  })
}
