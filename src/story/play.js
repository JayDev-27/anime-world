import { slots } from '../entry/portraits.js'
import { preferences } from '../entry/settings.js'
import { strike, crash, end } from './rescue.js'
import { beats, chapter, chapters, dialogue, journal, skills } from './quest.js'
import { stage } from './stages.js'
import { cast } from '../leaf/cast/shinobi.js'
import { clamp } from '../leaf/route.js'

function rumble(context, masonry = false) {
  if (!context || !preferences.volume) return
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
      samples[i] =
        gravel *
        (Math.exp(-u * 18) + rattle * rattle * Math.exp(-u * 3.3)) *
        preferences.volume *
        0.009
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(context.destination)
    source.start(t)
  }
  for (const f of [58, 92, 135]) {
    const wave = context.createOscillator(),
      gain = context.createGain()
    wave.type = 'triangle'
    wave.frequency.setValueAtTime(f * 1.7, t)
    wave.frequency.exponentialRampToValueAtTime(f * 0.42, t + 1.42)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.002 * preferences.volume, t + 0.045)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.7)
    wave.connect(gain).connect(context.destination)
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
  const { data } = log
  const panel = document.createElement('div')
  panel.id = 'mission'
  panel.innerHTML = `<div class="quest-heading"><small></small><h2></h2></div>
 <div class="quest-dialogue" aria-live="polite"><strong></strong><p></p><div id="focus-row"></div><button id="proceed"></button></div>
 <div id="chapter-title"><small>CHAPTER I</small>Anime World</div><div id="blackout"></div><output id="save-warning">Session only · saving unavailable</output>`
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
    focus = 0,
    sound
  const active = () => data.step !== 'explore'
  const signal = new AbortController()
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
      sound?.close()
      panel.remove()
      set?.dispose()
      hud.hidden = false
      document.body.classList.add('bound')
      lighting(false)
      renderer.shadowMap.needsUpdate = true
      update.startStreet()
      bindBookmarks(log, follow, visitors, update)
      return
    }
    if (region !== chapter(i)) {
      set?.dispose()
      region = chapter(i)
      if (!region) lighting(true)
      set = stage(region, world, follow)
      x = 0
      z = region === 0 ? (i >= 4 ? 15 : i >= 2 ? 23 : 32) : region === 1 ? (beat.to ? 10 : 3) : 3
      renderer.shadowMap.needsUpdate = true
    }
    panel.classList.remove('impact')
    panel.dataset.region = region
    find('.quest-heading small').textContent = [
      '01    /    KONOHA',
      '02    /    BETWEEN REALMS',
      '03    /    KONOHA',
    ][region]
    find('h2').textContent = chapters[region]
    const [name, line] = dialogue[region][beat.line] ?? []
    find('strong').textContent = name === 'MC' ? traveler : (name ?? 'Objective')
    find('p').textContent = line ?? beat.goal ?? (beat.face ? 'Turn toward ' + beat.face : '')
    row.hidden = !beat.face
    button.hidden = !!beat.face
    button.textContent = beat.to
      ? 'Walk   ·   W'
      : beat.id === 'leap'
        ? 'Jump   ·   Space'
        : beat.id === 'focus'
          ? 'Channel   ·   E'
          : beat.id === 'title'
            ? 'Begin your journey   ·   E'
            : 'Continue   ·   E'
    button.disabled = false
    black.style.opacity = '0'
    if (beat.face) focus = 0
    if (region === 2 && name && directions.includes(name)) focus = directions.indexOf(name) - 1
    if (beat.id === 'investigate') rumble(sound)
    if (beat.id === 'focus') button.textContent = 'Channel   ·   0 / 3   ·   E'
  }
  function next() {
    log.advance(beat.id)
    begin()
  }
  function act() {
    if (beat.face || impact || beat.to || beat.id === 'silence') return
    if (!sound && window.AudioContext)
      try {
        sound = new AudioContext()
      } catch {
        /* silent fallback */
      }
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
  const listen = (name, fn) => addEventListener(name, fn, { capture: true, signal: signal.signal })
  listen('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    e.stopImmediatePropagation()
    if (e.code === 'Tab') return
    e.preventDefault()
    keys.add(e.code)
    if (beat.face && !e.repeat) {
      const dir = ['KeyA', 'KeyW', 'KeyD'].indexOf(e.code)
      if (dir !== -1) turn(dir)
      return
    }
    if (!e.repeat && ['Space', 'KeyE', 'Enter'].includes(e.code)) act()
  })
  listen('keyup', (e) => keys.delete(e.code))
  listen('blur', () => {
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
    if (beat.to) {
      const move = hold || keys.has('KeyW') || keys.has('ArrowUp')
      if (move) z = Math.max(beat.to, z - dt * 4.6)
      const dir = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
      x = clamp(x + dir * dt * 2.5, -1.15, 1.15)
      button.textContent =
        (move ? 'Walking' : 'Walk   ·   W') + '   ·   ' + Math.ceil(z - beat.to) + ' m'
      if (z === beat.to) next()
    }
    if (beat.id === 'silence' && age > 1.5) next()
    const speaker = dialogue[region][beat.line]?.[0]
    set.update(t, { beat, age, dt, charge, speaker, impact })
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
          if (impact < cue && impact + dt >= cue) rumble(sound, cue === crash)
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
    if (region === 2) {
      camera.position.set(0, 1.19, 3)
      const target = -focus * 0.335
      const rise = beat.id === 'question-0' && !reduced ? Math.max(0, 1 - age / 1.35) : 0
      camera.rotation.set(
        0.046 - rise * 1.02,
        camera.rotation.y + (target - camera.rotation.y) * Math.min(1, dt * 7),
        0,
        'YXZ',
      )
    }
    return set.scene
  }
}

function bindBookmarks(log, follow, visitors, update) {
  const { data } = log
  const menu = document.createElement('div')
  menu.id = 'bookmarks'
  menu.innerHTML =
    '<button id="book-toggle"></button><div id="bond-list" hidden><b>Bookmark</b><p>Find Naruto at Ichiraku. Finish conversations to build affinity. At 2/3 borrow a form for 30s. At 3/3 borrow their special form for 45s.</p></div>'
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
  const options = cast.map((hero) => {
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
          : 'Bookmark   ·   ' + (left ? left + 's' : 'J')
    for (const { hero, btn } of options) {
      const score = data.bonds[hero.id] ?? 0
      btn.disabled = !!left || score < 2
      btn.textContent =
        hero.name + '   ' + score + '/3   ·   ' + (score === 3 ? hero.forms[0] : skills[hero.id])
    }
  }
  addEventListener(
    'keydown',
    (e) => {
      if (document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey) return
      if (['KeyC', 'KeyV', 'KeyY', 'Digit0'].includes(e.code)) e.stopImmediatePropagation()
      if (e.code === 'KeyP' && !e.repeat) pulse()
      if (e.code === 'KeyJ' && !e.repeat) toggle.click()
    },
    true,
  )
  log.expire(Date.now())
  assume()
  refresh()
  setInterval(refresh, 200)
}
