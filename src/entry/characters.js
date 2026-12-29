import './characters.css'
import { realmCast } from './realm-cast.js'
import { bust, drawBusts, onBust } from './busts.js'
import { openCreator } from './creator.js'
import { leader } from './party.js'
import {
  everyone,
  isTraveler,
  party,
  partySize,
  placed,
  setParty,
  unlocked,
} from '../shared/allies.js'
import { attackKeys, kitFor } from '../shared/combat/kits.js'
import { greet, playAs } from '../shared/wayfarer.js'

const about = {
  male: { home: 'Another world', note: 'Fell through a gate and kept walking.' },
  female: { home: 'Another world', note: 'Crossed the same sky on the same night.' },
}
const svg = (d, name = '') =>
  `<svg class="${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const lock = svg('M7 11V8a5 5 0 0110 0v3M5 11h14v9H5zM12 14.5v2.5', 'lock')

// Up and down follow the picture, since a world can end on half a row. Left and
// right read on, and the ends of the list meet.
function beside(cards, at, key) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[key]
  if (step) return cards[(at + step + cards.length) % cards.length]
  const way = key === 'ArrowDown' ? 1 : -1
  const { left, top } = cards[at].getBoundingClientRect()
  let best = cards[(at + way + cards.length) % cards.length],
    least = Infinity
  for (const card of cards) {
    const box = card.getBoundingClientRect()
    const away = (box.top - top) * way
    if (away < 4) continue
    const cost = away * 4 + Math.abs(box.left - left)
    if (cost < least) [best, least] = [card, cost]
  }
  return best
}

let screen
// Everyone you can travel with, on a turntable, above the four party slots.
// `playable` is false while a story chapter decides who is on stage.
export function openCharacters(playable = true) {
  if (screen) return screen
  const open = unlocked()
  const people = everyone.map((one) => ({
    ...one,
    ...about[one.id],
    traveler: isTraveler(one.id),
    open: isTraveler(one.id) || open.has(one.id),
  }))
  // Everyone stands with the others from their world.
  const homes = [...new Set(people.map((p) => p.home))]
  people.sort((a, b) => homes.indexOf(a.home) - homes.indexOf(b.home))
  const found = (id) => people.find((p) => p.id === id)
  const before = leader()
  let person = found(before)
  // The slot that receives the next person. An empty one is offered first.
  let slot = Math.max(0, party(open).indexOf(before))
  let stage
  const dialog = (screen = document.createElement('dialog'))
  dialog.id = 'characters'
  dialog.setAttribute('aria-labelledby', 'characters-title')
  dialog.innerHTML = `<canvas aria-label="Character preview. Drag to turn."></canvas>
    <p class="status" role="status">Preparing the stage…</p>
    <header><h2 id="characters-title">Characters</h2><p>${people.filter((p) => p.open).length} of ${people.length} unlocked</p></header>
    <button type="button" class="open-cast" data-act="cast" disabled>${svg('M3 5h6l3 2 3-2h6v14h-6l-3 2-3-2H3zM12 7v14')}Realm cast</button>
    <div class="people" role="group" aria-label="Characters">${people
      .map(
        (p, i) =>
          `${p.home === people[i - 1]?.home ? '' : `<h4>${p.home}</h4>`}<button type="button" data-id="${p.id}" class="${p.open ? '' : 'locked'}" draggable="${p.open}" style="--accent:${p.color}" aria-label="${p.name}${p.open ? '' : ', locked'}"><i></i><span>${p.name}</span><em></em>${p.open ? '' : lock}</button>`,
      )
      .join('')}</div>
    <section aria-live="polite"></section>
    <div class="team" role="group" aria-label="Party"></div>
    <button type="button" class="leave" aria-label="Close characters">${svg('M5 5l14 14M19 5L5 19')}</button>`
  let gallery
  const $ = (q) => dialog.querySelector(q)
  const cards = [...dialog.querySelectorAll('.people button')]
  const frames = (id) => {
    for (const card of cards) {
      if (id && card.dataset.id !== id) continue
      const p = found(card.dataset.id)
      card.firstElementChild.innerHTML = bust(p.id)
    }
  }

  function details() {
    const members = party(open)
    const at = members.indexOf(person.id)
    const active = person.id === leader()
    if (at >= 0) slot = at
    else if (members.length < partySize) slot = members.length
    dialog.style.setProperty('--accent', person.color)
    for (const card of cards) {
      const n = members.indexOf(card.dataset.id)
      card.setAttribute('aria-pressed', String(card.dataset.id === person.id))
      card.querySelector('em').textContent = n < 0 ? '' : n + 1
    }
    const acts = []
    if (person.open && at < 0) {
      const out = members[slot]
      acts.push(
        `<button type="button" class="main" data-act="join">${out ? 'Swap in for ' + found(out).name : 'Add to party'}</button>`,
      )
    }
    if (at >= 0)
      acts.push(
        `<button type="button" class="main" data-act="play"${active || !playable ? ' disabled' : ''}>${active ? 'Playing now' : 'Play as ' + person.name}</button>`,
      )
    if (person.traveler)
      acts.push('<button type="button" data-act="customize">Customize look</button>')
    if (at >= 0 && members.length > 1)
      acts.push('<button type="button" data-act="drop">Remove from party</button>')
    $('section').classList.toggle('field-ally', !!person.realm)
    $('section').innerHTML =
      `<small>${person.home}</small><h3>${person.name}</h3><p>${person.note}</p>
      <ul class="kit" aria-label="Attacks">${kitFor(person.id)
        .map(
          (a, i) =>
            `<li style="--tone:${a.color}" title="${a.note}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${a.icon}"/></svg></i><span>${a.name}</span><kbd>${attackKeys[i]}</kbd></li>`,
        )
        .join('')}</ul>
      ${person.open ? '' : `<p class="how">${lock}<span><b>Not unlocked yet</b>${person.hint}</span></p>`}
      <div class="acts">${acts.join('')}</div>`
    $('.team').innerHTML = Array.from({ length: partySize }, (_, i) => {
      const p = found(members[i])
      return `<button type="button" data-seat="${i}" aria-pressed="${i === slot}" class="${p ? (p.id === leader() ? 'lead' : '') : 'empty'}"${p ? ` style="--accent:${p.color}" draggable="true" data-member="${p.id}"` : ''} aria-label="Slot ${i + 1}, ${p?.name ?? 'empty'}"><i>${p ? bust(p.id) : svg('M12 5v14M5 12h14')}</i><span>${p?.name ?? 'Empty'}</span><kbd>${i + 1}</kbd></button>`
    }).join('')
  }
  async function show() {
    details()
    const wanted = person
    if (!stage) return
    await stage.show(wanted.id)
    if (screen !== dialog || person !== wanted) return
    stage.shroud(!wanted.open)
    stage.tint(wanted.color)
  }
  async function field() {
    // Whoever is on the field has to be in the party.
    const members = party(open)
    if (playable && !members.includes(leader())) await playAs(members[0])
    details()
  }
  function seat(id, n) {
    if (!found(id)?.open) return
    person = found(id)
    slot = n
    setParty(placed(party(open), id, n))
    show()
    return field()
  }
  function start() {
    $('.open-cast').disabled = true
    dialog.classList.remove('ready')
    import('./creator-stage.js')
      .then(({ creatorStage }) =>
        creatorStage($('canvas'), {
          view: 'full',
          gap: () =>
            innerWidth > 760
              ? ($('section').offsetWidth - $('.people').offsetWidth) / innerWidth
              : 0,
        }),
      )
      .then(async (ready) => {
        if (screen !== dialog || !dialog.open) return ready.dispose()
        stage = ready
        await show()
        dialog.classList.add('ready')
        $('.open-cast').disabled = false
        // Keep the original party thumbnails ready. The additional cast
        // loads only on approach to a card or when assigned to a slot.
        const core = people.filter((p) => !p.realm)
        await drawBusts(core.filter((p) => p.open).map((p) => p.id))
        if (screen === dialog) drawBusts(core.map((p) => p.id))
      })
      .catch((error) => {
        console.warn('Character preview unavailable', error)
        if (screen === dialog) $('.status').textContent = 'The preview could not start.'
      })
  }
  dialog.onclick = async ({ target }) => {
    const button = target.closest('button')
    if (!button || button.disabled) return
    const { id, seat: n, act } = button.dataset
    if (id) {
      person = found(id)
      show()
    } else if (n) {
      const member = party(open)[n]
      slot = Number(n)
      if (member) {
        person = found(member)
        await show()
      }
      $(`[data-seat="${n}"]`)?.focus({ preventScroll: true })
    } else if (act === 'join') await seat(person.id, slot)
    else if (act === 'drop') {
      setParty(party(open).filter((one) => one !== person.id))
      await field()
    } else if (act === 'play') {
      button.disabled = true
      await playAs(person.id).catch((error) => console.warn('Could not switch character', error))
      details()
    } else if (act === 'cast') {
      gallery = realmCast(dialog, stage, (id) => {
        gallery.stop()
        gallery = undefined
        if (id) person = found(id)
        show()
        const target = id ? cards.find((card) => card.dataset.id === id) : button
        if (id) target.scrollIntoView({ block: 'center', inline: 'center' })
        target.focus({ preventScroll: true })
      })
    } else if (act === 'customize') {
      // One preview renderer at a time. The stage returns with the new look.
      stage?.dispose()
      stage = undefined
      const canvas = $('canvas')
      canvas.replaceWith(canvas.cloneNode())
      openCreator(person.id, button).addEventListener('close', start)
    } else dialog.close()
  }
  // Drag anyone onto a slot, or one slot onto another.
  dialog.ondragstart = (e) => {
    const from = e.target.closest?.('[data-id], [data-member]')
    if (!from) return
    e.dataTransfer.setData('text/plain', from.dataset.id ?? from.dataset.member)
    e.dataTransfer.effectAllowed = 'move'
    const face = from.querySelector('img')
    if (face) e.dataTransfer.setDragImage(face, 40, 40)
  }
  dialog.ondragover = (e) => {
    const over = e.target.closest?.('[data-seat]')
    for (const one of dialog.querySelectorAll('.over'))
      if (one !== over) one.classList.remove('over')
    if (!over) return
    e.preventDefault()
    over.classList.add('over')
  }
  dialog.ondrop = (e) => {
    const over = e.target.closest?.('[data-seat]')
    if (!over) return
    e.preventDefault()
    seat(e.dataTransfer.getData('text/plain'), Number(over.dataset.seat))
  }
  dialog.onkeydown = (event) => {
    event.stopPropagation()
    if (gallery) return gallery.key(event)
    const n = /^Digit([1-4])$/.exec(event.code)?.[1]
    if (n && n <= partySize && person.open && !event.repeat) return seat(person.id, n - 1)
    const at = cards.indexOf(event.target)
    if (at < 0 || !/^Arrow/.test(event.key)) return
    event.preventDefault()
    const next = beside(cards, at, event.key)
    next.focus()
    next.click()
  }
  const observer = new IntersectionObserver((entries) => {
    const ids = entries.filter((e) => e.isIntersecting).map((e) => {
      observer.unobserve(e.target)
      return e.target.dataset.id
    })
    if (ids.length && screen === dialog) drawBusts(ids)
  }, { root: $('.people'), rootMargin: '120px' })
  for (const card of cards) if (found(card.dataset.id).realm) observer.observe(card)
  const quiet = [onBust((id) => {
    frames(id)
    if (party(open).includes(id)) details()
  })]
  dialog.onclose = () => {
    screen = undefined
    observer.disconnect()
    gallery?.stop()
    for (const stop of quiet) stop()
    stage?.dispose()
    dialog.remove()
    if (leader() !== before) greet()
  }
  document.body.append(dialog)
  frames()
  details()
  dialog.showModal()
  const mine = cards.find((card) => card.dataset.id === person.id)
  mine.scrollIntoView({ block: 'center', inline: 'center' })
  mine.focus({ preventScroll: true })
  start()
  return dialog
}
