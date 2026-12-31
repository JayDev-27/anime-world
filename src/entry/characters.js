import './characters.css'
import { characterFinder } from './cast-find.js'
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
import { forms, identity, sameHero } from '../shared/cast/forms.js'
import { changeForm, greet, playAs } from '../shared/wayfarer.js'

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
  const roster = everyone.map((one) => ({
    ...one,
    ...about[one.id],
    traveler: isTraveler(one.id),
    open: isTraveler(one.id) || open.has(one.id),
  }))
  // Everyone stands with the others from their world.
  const people = roster.filter(p => !forms[p.id]?.base)
  const homes = [...new Set(people.map((p) => p.home))]
  people.sort((a, b) => homes.indexOf(a.home) - homes.indexOf(b.home))
  const found = (id) => roster.find((p) => p.id === id)
  const equipped = id => party(open).find(member => sameHero(id, member)) ?? id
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
    <button type="button" class="open-search" aria-label="Find a character" data-act="search">${svg('M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0ZM16 16l5 5')}</button>
    <div class="cast-filter" role="search">${svg('M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0ZM16 16l5 5')}
      <input type="search" placeholder="Name, realm or move" aria-label="Search by name, realm or move" aria-controls="party-options" aria-keyshortcuts="/" autocomplete="off" spellcheck="false" enterkeyhint="search">
      <kbd aria-hidden="true">/</kbd>
      <button type="button" data-act="clear" aria-label="Clear search">${svg('M6 6l12 12M18 6L6 18')}</button>
    </div>
    <button type="button" class="open-cast" aria-label="Realm cast" data-act="cast" disabled>${svg('M3 5h6l3 2 3-2h6v14h-6l-3 2-3-2H3zM12 7v14')}<span>Realm cast</span></button>
    <div class="people" id="party-options" role="group" aria-label="Characters">${people
      .map(
        (p, i) =>
          `${p.home === people[i - 1]?.home ? '' : `<h4>${p.home}</h4>`}<button type="button" data-id="${p.id}" class="${p.open ? '' : 'locked'}" draggable="${p.open}" style="--accent:${p.color}" aria-label="${p.name}${p.open ? '' : ', locked'}"><i></i><span>${p.name}</span><em></em>${p.open ? '' : lock}</button>`,
      )
      .join('')}<p class="no-hits" role="status" hidden>No matches</p></div>
    <div class="party-view"><div class="move-info" id="party-ability" role="status" hidden></div></div>
    <section aria-live="polite"></section>
    <div class="team" role="group" aria-label="Party"></div>
    <button type="button" class="leave" aria-label="Close characters">${svg('M5 5l14 14M19 5L5 19')}</button>`
  let gallery
  const $ = (q) => dialog.querySelector(q)
  const cards = [...dialog.querySelectorAll('.people button')]
  const input = $('.cast-filter input')
  const headings = [...dialog.querySelectorAll('.people h4')]
  const byId = new Map(cards.map((card) => [card.dataset.id, card]))
  for (const id of Object.keys(forms)) byId.set(id, byId.get(identity(id)))
  const find = characterFinder(roster, kitFor)
  const area = {}
  let results = cards
  const reveal = () => byId.get(person.id).scrollIntoView({ block: 'center', inline: 'center' })
  function filter(text) {
    const matches = new Set([...find(text)].map(identity))
    const groups = new Set()
    results = cards.filter((card, i) => {
      const visible = matches.has(people[i].id)
      if (visible) groups.add(people[i].home)
      card.hidden = !visible
      return visible
    })
    headings.forEach((h) => (h.hidden = !groups.has(h.textContent)))
    $('.no-hits').hidden = results.length !== 0
    dialog.classList.toggle('no-results', !results.length)
    if (results.length && !matches.has(identity(person.id))) {
      person = found(equipped(results[0].dataset.id))
      show()
    }
    if (results.length) reveal()
    else hint()
  }
  function endSearch() {
    dialog.classList.remove('searching')
    if (!input.value) return
    input.value = ''
    filter('')
  }
  function search() {
    dialog.classList.add('searching')
    input.focus({ preventScroll: true })
    input.select()
  }
  input.oninput = () => filter(input.value)
  input.onblur = () => {
    if (!input.value) dialog.classList.remove('searching')
  }
  function hint(button) {
    const expanded = $('.kit [aria-expanded=true]')
    if (expanded) expanded.setAttribute('aria-expanded', 'false')
    const info = $('.move-info')
    info.hidden = !button || button === expanded
    if (info.hidden) return
    const i = Number(button.dataset.ability)
    const move = kitFor(person.id)[i]
    button.setAttribute('aria-expanded', 'true')
    info.style.setProperty('--tone', move.color)
    info.innerHTML = `<strong>${move.name}</strong><span>${move.note}</span>`
  }
  const frames = (id) => {
    for (const card of id ? [byId.get(identity(id))] : cards) {
      if (card) card.firstElementChild.innerHTML = bust(card.dataset.id)
    }
    if (id) {
      const seat = $(`.team [data-member="${id}"] i`)
      if (seat) seat.innerHTML = bust(id)
    }
  }

  function details() {
    hint()
    const members = party(open)
    const at = members.indexOf(person.id)
    const active = person.id === leader()
    if (at >= 0) slot = at
    else if (members.length < partySize) slot = members.length
    dialog.style.setProperty('--accent', person.color)
    for (const card of cards) {
      const n = members.findIndex(id => sameHero(id, card.dataset.id))
      card.setAttribute('aria-pressed', String(sameHero(card.dataset.id, person.id)))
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
    const form = forms[person.id]
    if (person.open && form && (at < 0 || playable))
      acts.push(`<button type="button" class="shift-form" data-act="form">${form.label}</button>`)
    if (person.traveler)
      acts.push('<button type="button" data-act="customize">Customize look</button>')
    if (at >= 0 && members.length > 1)
      acts.push('<button type="button" data-act="drop">Remove from party</button>')
    $('section').innerHTML =
      `<small>${person.home}${form ? ' · ' + forms[form.next].label : ''}</small><h3>${person.name}</h3><p>${person.note}</p>
      <ul class="kit" aria-label="Attacks">${kitFor(person.id)
        .map(
          (a, i) =>
            `<li style="--tone:${a.color}"><button type="button" data-ability="${i}" aria-controls="party-ability" aria-expanded="false"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${a.icon}"/></svg></i><span>${a.name}</span><kbd>${attackKeys[i]}</kbd></button></li>`,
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
    if (byId.get(id).hidden) endSearch()
    reveal()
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
          partyArea: area,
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
        if (screen === dialog) $('.status').textContent = 'The preview could not start. Close this screen and open it again.'
      })
  }
  dialog.onclick = async ({ target }) => {
    const button = target.closest('button')
    if (!button || button.disabled) {
      if (!target.closest('.move-info')) hint()
      return
    }
    if (button.hasAttribute('data-ability')) return hint(button)
    hint()
    const { id, seat: n, act } = button.dataset
    if (act === 'search') return search()
    if (act === 'clear') {
      endSearch()
      if ($('.open-search').offsetWidth) $('.open-search').focus()
      else input.focus()
      return
    }
    if (id) {
      person = found(equipped(id))
      show()
    } else if (n) {
      const member = party(open)[n]
      slot = Number(n)
      if (member) {
        person = found(member)
        if (byId.get(member).hidden) endSearch()
        reveal()
        await show()
      }
      $(`[data-seat="${n}"]`)?.focus({ preventScroll: true })
    } else if (act === 'join') await seat(person.id, slot)
    else if (act === 'drop') {
      setParty(party(open).filter((one) => one !== person.id))
      await field()
    } else if (act === 'form') {
      const chosen = person.id
      const next = forms[chosen]?.next
      if (!next) return
      button.disabled = true
      try {
        if (party(open).includes(chosen) && !await changeForm(chosen)) return
        if (person.id !== chosen || !dialog.open) return
        person = found(next)
        await show()
        $('[data-act=form]')?.focus({ preventScroll: true })
      } finally {
        button.disabled = false
      }
    } else if (act === 'play') {
      button.disabled = true
      await playAs(person.id).catch((error) => console.warn('Could not switch character', error))
      details()
    } else if (act === 'cast') {
      gallery = realmCast(dialog, stage, (id) => {
        gallery.stop()
        gallery = undefined
        if (id) {
          person = found(equipped(id))
          if (byId.get(id).hidden) endSearch()
        }
        show()
        const target = id ? byId.get(id) : button
        if (id) reveal()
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
    e.dataTransfer.setData('text/plain', from.dataset.id ? equipped(from.dataset.id) : from.dataset.member)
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
    if (event.isComposing) return
    if (event.key === 'Escape') {
      if (!$('.move-info').hidden) {
        event.preventDefault()
        hint()
      } else if (input.value || dialog.classList.contains('searching')) {
        event.preventDefault()
        endSearch()
        byId.get(person.id).focus({ preventScroll: true })
      }
      return
    }
    if (event.target === input) {
      if (event.key === 'Enter' || event.key === 'ArrowDown') {
        event.preventDefault()
        if (results.length) byId.get(person.id).focus({ preventScroll: true })
      }
      return
    }
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault()
      return search()
    }
    if (!results.length) return
    const n = /^Digit([1-4])$/.exec(event.code)?.[1]
    if (n && n <= partySize && person.open && !event.repeat) return seat(person.id, n - 1)
    const at = results.indexOf(event.target)
    if (at < 0 || !/^Arrow/.test(event.key)) return
    event.preventDefault()
    const next = beside(results, at, event.key)
    next.focus()
    next.click()
  }
  const observer = new IntersectionObserver((entries) => {
    const ids = entries.filter((e) => e.isIntersecting).map((e) => {
      observer.unobserve(e.target)
      return e.target.dataset.id
    })
    if (ids.length && screen === dialog) drawBusts(ids, true)
  }, { root: $('.people'), rootMargin: '120px' })
  for (const card of cards) if (!isTraveler(card.dataset.id)) observer.observe(card)
  const quiet = [onBust(frames)]
  // Match the lens to the space between the controls. Only a layout change
  // needs a new measurement, never a frame of character animation.
  const bounds = new ResizeObserver(() => {
    if (gallery || !dialog.open) return
    const { left, top, width, height } = $('.party-view').getBoundingClientRect()
    Object.assign(area, { left, top, width, height })
    if (results.length) reveal()
  })
  bounds.observe($('.party-view'))
  dialog.onclose = () => {
    screen = undefined
    observer.disconnect()
    bounds.disconnect()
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
  const mine = byId.get(person.id)
  reveal()
  mine.focus({ preventScroll: true })
  start()
  return dialog
}
