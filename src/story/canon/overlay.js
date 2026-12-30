import { books, sideTasks } from './route.js'
import { lines } from './blocking.js'
import { caption } from './director.js'
import { powers } from './encounters.js'
import { isTouch } from '../../entry/touch.js'
import './chapter.css'

function write(el, value) {
  if (el.textContent !== value) el.textContent = value
}
const names = { deva: 'Deva', asura: 'Asura', animal: 'Animal', human: 'Human', preta: 'Preta', naraka: 'Naraka' }
const roman = ['I', 'II', 'III', 'IV', 'V']
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5l7 7-7 7" /></svg>'
const gem = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2l12 14-12 14L4 16zM16 9l6 7-6 7-6-7z"/><path d="M1 16h9m12 0h9"/></svg>'
const key = code => isTouch() ? '' : '<kbd>' + code + '</kbd>'
export function overlay(slot, book, actions, script = { lines, caption }) {
  const el = document.createElement('section')
  el.id = 'canon'
  el.setAttribute('aria-label', 'Canon Breaker')
  el.innerHTML = `
  <div class="cb-wash"></div>
  <header class="cb-badge">${gem}<div><small></small><b></b></div></header>
  <div class="cb-cut" hidden>
    <nav aria-label="Story controls">
      <button data-action="log" aria-haspopup="dialog">Log</button>
      <button data-action="auto" aria-pressed="false">Auto</button>
      <button data-action="skip" title="Skip this scene">Skip ${arrow}${arrow}</button>
    </nav>
    <div class="cb-sub" aria-live="polite">
      <strong></strong><span></span><p></p>
      <button data-action="act" aria-label="Continue story"><i></i><b>Continue</b>${arrow}</button>
    </div>
  </div>
  <div class="cb-mission" hidden>
    <div class="cb-route">
      <div class="cb-row"><small></small><div>
        <button data-action="prev" title="Previous objective [" aria-label="Previous objective">${arrow}</button>
        <button data-action="next" title="Next objective ]" aria-label="Next objective">${arrow}</button>
      </div></div>
      <strong></strong><p></p>
      <div class="cb-row"><span><i>↑</i> <b></b></span><button data-action="travel">${key('J')} Travel</button></div>
    </div>
  </div>
  <div class="cb-fight" hidden>
    <div class="cb-adversary"><small></small><strong></strong>
      <div role="meter" aria-label="Enemy resistance" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <p></p><output></output>
    </div>
    <div class="cb-life"><span></span><div role="meter" aria-label="Traveler health" aria-valuemin="0" aria-valuemax="100"><i></i></div></div>
  </div>
  <div class="cb-drill" hidden>
    <small>ODM practice</small><strong></strong><b></b>
    <div role="meter" aria-label="Cable route" aria-valuemin="0" aria-valuemax="100"><i></i></div>
  </div>
  <button class="cb-use" data-action="act" hidden>${key('F')} <span></span>${arrow}</button>
  <div class="cb-result" hidden><div>${gem}<small></small><strong></strong><p></p><button data-action="act">${key('F')} <span></span>${arrow}</button></div></div>
  <div class="cb-veil" hidden><div>${gem}<small></small><strong></strong></div></div>
  <p class="cb-save" role="alert" hidden></p>
  <dialog aria-label="Dialogue log"><header>Dialogue log<form method="dialog"><button aria-label="Close dialogue log">×</button></form></header><ol></ol></dialog>`
  document.body.append(el)
  const q = sel => el.querySelector(sel)
  const badge = q('.cb-badge'), cut = q('.cb-cut'), fight = q('.cb-fight'), mission = q('.cb-mission')
  const drill = q('.cb-drill'), use = q('.cb-use'), result = q('.cb-result'), veil = q('.cb-veil')
  const save = q('.cb-save'), auto = q('[data-action=auto]'), log = q('dialog')
  const traveler = slot === 'female' ? 'Anya' : 'Alex'
  const action = button => {
    const name = button.dataset.action
    button.blur()
    if (name === 'log') {
      log.showModal()
      log.scrollTop = log.scrollHeight
    } else if (name === 'auto') {
      auto.ariaPressed = String(auto.ariaPressed !== 'true')
    } else if (name === 'prev' || name === 'next') actions.cycle(name === 'prev' ? -1 : 1)
    else actions[name]?.()
  }
  for (const button of el.querySelectorAll('button[data-action]')) button.onclick = () => action(button)
  let mode = '', lastLine
  const meter = (node, v) => {
    const percent = String(Math.max(0, Math.min(100, Math.round(v))))
    if (node.getAttribute('aria-valuenow') === percent) return
    node.setAttribute('aria-valuenow', percent)
    node.firstElementChild.style.width = percent + '%'
  }
  function screen(next) {
    const { chapter, title } = book.beat
    const label = 'Chapter ' + roman[chapter - 1] + '   /   ' + books[chapter - 2]
    el.hidden = false
    write(badge.querySelector('small'), label)
    write(badge.querySelector('b'), title)
    save.hidden = book.saved
    if (!book.saved) write(save, book.stale
      ? 'A newer save is open. Reload to continue from that checkpoint.'
      : 'Progress is in memory. Free some storage before leaving.')
    if (mode === next) return
    mode = next
    document.body.dataset.chapter = mode
    el.dataset.mode = mode
    badge.hidden = cut.hidden = next !== 'scene'
    fight.hidden = next !== 'fight'
    mission.hidden = next !== 'field'
    drill.hidden = true
    result.hidden = next !== 'result'
    use.hidden = true
    veil.hidden = next !== 'loading'
    write(veil.querySelector('strong'), title)
    write(veil.querySelector('small'), label)
  }
  function useful(text) {
    use.hidden = !text
    if (text) write(use.querySelector('span'), text)
  }
  function training({ time, mast, ready, count, boost }) {
    drill.hidden = false
    write(drill.querySelector('strong'), 'Mast ' + (mast + 1) + ' / 3')
    write(drill.querySelector('b'), count + ' timed ' + (count === 1 ? 'reel' : 'reels'))
    meter(drill.querySelector('[role=meter]'), time / 4.8 * 100)
    const phase = ready ? 'ready' : boost > .05 ? 'boost' : 'glide'
    if (drill.dataset.phase !== phase) drill.dataset.phase = phase
    useful(ready ? 'Reel in' : '')
  }
  function line(id, index) {
    screen('scene')
    const { name, words } = script.caption(id, index, slot)
    write(q('.cb-sub strong'), name)
    write(q('.cb-sub p'), words)
    write(q('.cb-sub i'), (index + 1) + ' / ' + script.lines[id].length)
    if (id + index !== lastLine) {
      lastLine = id + index
      const row = document.createElement('li')
      const actor = document.createElement('b')
      actor.textContent = name
      row.append(actor, document.createTextNode(words))
      q('ol').append(row)
    }
    cut.dataset.who = name.includes('thinking') ? 'thought' : name === 'Dimensional Recall' ? 'ability' : 'voice'
  }
  const goal = q('.cb-route strong'), detail = q('.cb-route p'), count = q('.cb-route small')
  const direction = q('.cb-route i'), distance = q('.cb-route span b'), jump = q('[data-action=travel]')
  function field(p, near, list, meters, angle, left) {
    screen('field')
    const { id, tasks } = book.data
    const wind = id === 'wind'
    const completed = tasks.includes(p.id)
    const group = sideTasks[id]
    const progress = group ? '   ·   ' + group.filter(t => tasks.includes(t)).length + '/' + group.length : ''
    const summary = p.summary ?? (id === 'collapse' ? 'Rescue  ·  ' + Math.ceil(left) + ' s' :
      wind ? p.id === 'wind' ? 'Main story' : 'Optional' + progress :
      id === 'end' || id === 'border' ? 'Chapter complete' : book.beat.title + progress)
    write(count, summary)
    write(goal, p.title)
    write(detail, completed ? p.area + '  ·  Complete' : p.area)
    direction.style.rotate = angle.toFixed(3) + 'rad'
    write(distance, Math.round(meters) + ' m')
    jump.hidden = !!p.walk || meters <= 3.1 || id === 'collapse'
    q('.cb-row div').hidden = list.length < 2
    useful(near ? (['gaara','temari','kankuro','chiyo','ebizo','baki'].includes(near.id) ? 'Talk to ' : '') + near.title : '')
  }
  const enemy = q('.cb-adversary strong'), rule = q('.cb-adversary p'), phase = q('.cb-adversary small')
  const foe = q('.cb-adversary [role=meter]'), hp = q('.cb-life [role=meter]')
  const health = q('.cb-life span'), details = q('.cb-adversary output')
  function battle(state, phases) {
    screen('fight')
    const scale = state.targets.some(t => t.height > 4) ? 'giant' : 'normal'
    if (fight.dataset.scale !== scale) fight.dataset.scale = scale
    const stateOf = state.heading ?? (state.rule === 'paths' ? state.remaining + ' / 6 left' :
      state.survival ? Math.ceil(state.strength - state.progress) + ' s' :
      phases > 1 ? 'Phase ' + roman[state.phase] + ' / ' + roman[phases - 1] : 'Encounter')
    write(phase, stateOf)
    write(enemy, state.name)
    write(health, traveler + '   ' + state.hp + ' / 100')
    const healthLeft = state.targets.reduce((h, t) => h + t.hp, 0)
    const total = state.targets.reduce((h, t) => h + (t.max ?? state.strength), 0)
    meter(foe, state.survival ? state.progress / state.strength * 100 : 100 * healthLeft / total)
    meter(hp, state.hp)
    const warn = state.warnings.find(w => !w.canceled)
    const move = warn ? powers[warn.foe.id] ?? 'Incoming attack' : ''
    const timed = state.open > 0 && !!state.support
    const actor = state.rule === 'paths' && warn ? names[warn.foe.id] + '  ·  ' : ''
    const info = state.ready ? '' : state.message || (timed ? state.support + '  ·  ' + state.open.toFixed(1) + ' s' : actor + move)
    write(rule, state.away ? 'Return to the battle to resume.' : state.goal)
    write(details, info)
    const open = timed || state.ready || state.mark > 0 ? 'yes' : 'no'
    if (fight.dataset.open !== open) fight.dataset.open = open
    useful(state.away ? 'Return to battle' : state.action ?? (state.ready ? 'Dimensional Recall' : ''))
  }
  function show(kicker, title, words, label = 'Continue') {
    screen('result')
    write(result.querySelector('small'), kicker)
    write(result.querySelector('strong'), title)
    write(result.querySelector('p'), words)
    write(result.querySelector('span'), label)
  }
  function dispose() {
    delete document.body.dataset.chapter
    if (log.open) log.close()
    el.remove()
  }
  return {
    line, field, battle, training, show, screen, dispose,
    prelude(on) { q('.cb-sub').hidden = on },
    hide() { el.hidden = true },
    get auto() { return auto.ariaPressed === 'true' },
    get mode() { return mode },
    hit() {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        q('.cb-wash').animate([{ opacity: 0.74 }, { opacity: 0 }], { duration: 420 })
    },
  }
}
