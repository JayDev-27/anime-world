import { slots } from './portraits.js'
import { bust } from './busts.js'
import { badge, type Badge } from './badges.ts'
import { crest } from './seals.ts'
import { openSettings } from './settings.js'
import { openStudio } from './studio.ts'
import { openCharacters } from './characters.js'
import { activeAlly, allies } from '../shared/allies.js'
import { depart, travelerSlot } from '../shared/realm-gate.js'
import { realms, realmFromQuery } from '../shared/realm-path.js'
import { destination, destinationName } from './realm-looks.js'
import { currentWorldTime, menuKey, openWorldClock } from './world-clock.ts'
import { chapters, chapter, skills, ringIds, errands } from '../story/quest.js'
import { readCampaign, readChapter, chapterSaved, playingChapter } from '../story/record.ts'
import { books, checkpoint, conclusions, reached, returned, rescued, affinity } from '../story/canon/route.js'
import { opens, heldRings, resumeRoute } from '../story/canon/save.js'
import './companion.css'

type Gate = keyof typeof realms
const link = (name: Badge, label: string, extra = '') =>
  `<button type="button" data-action="${name}" ${extra}>${badge(name)}<span>${label}</span></button>`
const ui = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)

function currentGate(): Gate {
  if (ui('#valley')) return (ui('#valley')!.dataset.gate as Gate) ?? 'swordsmith'
  if (ui('.sand-tools')) return 'sand'
  if (ui('#seaway')) {
    const data = ui('body > canvas')?.dataset
    if (data?.stop === '1') return 'enies'
    return ['rescue', 'boarding', 'voyage'].includes(data?.view ?? '') ? 'ocean' : 'water'
  }
  return (realmFromQuery(new URLSearchParams(location.search)) ?? 'leaf') as Gate
}

// Hidden Rain and the outer provinces share a gate with their parent realm.
function currentPlace(gate: Gate) {
  const place = destination(new URLSearchParams(location.search))
  if (new URLSearchParams(location.search).get('realm') === 'rain') return realms.rain[0]
  return place.outer && place.id === gate ? destinationName(place) : realms[gate][0]
}

function overview() {
  const slot = slots.find((s) => s.id === travelerSlot()) ?? slots[0]
  const { index, data } = readCampaign(slot.id)
  const episode = chapter(index)
  const progress = readChapter(slot.id, data)
  const next = checkpoint(progress?.id)
  const chapterName = next ? books[next.chapter - 2] : chapters[episode]
  const chapterCount = next ? books.length + 1 : chapters.length
  const position = next?.chapter ?? episode + 1
  const rings = heldRings(data, progress)
  const gate = currentGate()
  const free = !ui('#mission')
  const ally = allies.find((a) => a.id === activeAlly())
  const time = currentWorldTime()
  const head = `<div class="companion-card">
    <div class="traveler-portrait">${bust(ally?.id ?? slot.id)}<i>${crest(gate)}</i></div>
    <div><h2>${ally?.name ?? slot.name}</h2><p>${currentPlace(gate)}</p>
      <div class="meter-heading">Chapter <span>${position} / ${chapterCount}</span></div>
      <meter value="${position}" min="0" max="${chapterCount}" aria-label="Story chapter"></meter>
      <div class="meter-heading">Rings <span>${rings.length} / ${ringIds.length}</span></div>
      <div class="ring-track" aria-hidden="true">${ringIds.map((_, i) => `<i class="${rings.includes(ringIds[i]) ? 'lit' : ''}"></i>`).join('')}</div>
    </div>
  </div>`
  return (
    head +
    (time ? `<button class="companion-clock" type="button" data-action="clock">
      ${badge('clock')}<span>World Clock</span><time>${time}</time>
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="m7 4 6 6-6 6"/></svg>
    </button>` : '') +
    `<div class="companion-grid">
    ${link('characters', 'Characters')}
    ${link('gates', 'Realm gates', free ? '' : 'disabled')}
    ${link('journal', 'Journal')}
    ${link('rings', 'Rings')}
    ${link('arts', 'Techniques')}
    ${link('display', document.fullscreenElement ? 'Windowed' : 'Fullscreen', document.fullscreenEnabled ? '' : 'disabled')}
    ${link('camera', 'Photo mode')}
    ${link('controls', 'Controls')}
    ${link('settings', 'Settings')}
  </div>
  <div class="companion-foot">${crest('origin')}<div><small>${free ? 'Story progress' : 'Current chapter'}</small><b>${chapterName}</b></div></div>
  ${!free ? '<p class="menu-note">Finish the episode to explore the realms.</p>' : ''}`
  )
}

function details(action: string) {
  const log = readCampaign(travelerSlot())
  const { data } = log
  const progress = readChapter(travelerSlot(), data)
  const next = checkpoint(progress?.id)
  const rings = heldRings(data, progress)
  const scene = chapter(log.index)
  const title = (text: string) => `<h2 tabindex="-1">${text}</h2>`
  const item = (name: string, hint: string, lit = false) =>
    `<li class="${lit ? 'earned' : ''}"><b>${name}</b><span>${hint}</span></li>`
  switch (action) {
    case 'gates':
      return (
        title('Realm gates') +
        `<p>Choose a destination to travel with your current traveler.</p><div class="gate-grid">${(
          Object.keys(realms) as Gate[]
        )
          .map(
            (id) =>
              `<button data-gate="${id}" style="--jewel:${realms[id][3]}"${currentGate() === id ? ' aria-current="location"' : ''}>${crest(id)}<b>${realms[id][0]}</b><span>${realms[id][1]}</span></button>`,
          )
          .join('')}</div>`
      )
    case 'journal':
      return (
        title('Story journal') +
        (opens(data)
          ? `<h3>Canon Breaker</h3><ol>${books.map((name, i) => {
              const done = reached(progress, conclusions[i])
              return item(name, done ? 'Complete' : next?.chapter === 2 + i ? next.title : i ? 'Locked' : 'Available', done)
            }).join('')}</ol>` +
            (!playingChapter()
              ? `<button data-action="story">${next ? 'Continue' : 'Begin'} · ${books[(next?.chapter ?? 2) - 2]}</button>`
              : '<button data-action="leaf">Return to Konoha</button>') +
            (progress && reached(progress, 'disclosure')
              ? `<h3>Warriors rescued · ${rescued(progress).length} / 7</h3><ul>${[
                  ['The western cells', 'Annie, Reiner and Bertholdt', 'recognition'],
                  ['Marley', 'Pieck, Porco and Lara Tybur', 'bloodline'],
                  ['Royal relay', 'Zeke', 'mutiny'],
                ].map(([place, names, checkpoint]) => item(place, names, reached(progress, checkpoint))).join('')}</ul>`
              : '') +
            (progress ? `<h3>Sand affinity</h3><ul>${Object.entries(affinity(progress)).map(([id, rank]) =>
              item(({ kankuro: 'Kankurō', ebizo: 'Ebizō' } as Record<string, string>)[id] ?? id[0].toUpperCase() + id.slice(1), rank + ' / 3', rank > 0)).join('')}</ul>` : '') +
            '<h3>Opening episode</h3>'
          : '') +
        `<ol>${chapters.map((name, i) => item(i > scene ? 'Chapter ' + (i + 1) : name, i < scene || data.step === 'explore' ? 'Complete' : i === scene ? 'Current' : 'Locked', i <= scene)).join('')}</ol>` +
        (data.step === 'explore'
          ? `<h3>Field errands</h3><ul>${Object.entries(errands)
              .map(([id, [, place, task]]) => {
                const done = (data.errands as string[]).includes(id)
                return item(place, done ? 'Complete' : task, done)
              })
              .join('')}</ul>`
          : !ui('#mission')
            ? `<button data-action="story">${log.index ? 'Continue story' : 'Play story'}</button>`
            : '')
      )
    case 'arts': {
      const bonds = data.bonds as Record<string, number>
      return (
        title('Techniques') +
        (reached(progress, 'king') ? `<h3>Dimensional Recall</h3><p>Weaken a displaced visitor and press F to return them home. Native inhabitants cannot be recalled. Visitors returned · ${returned(progress).length}</p>` : '') +
        `<p>Story missions teach temporary forms. Speak with a friend to extend one from 30 to 45 seconds. Everyone is free to play from Characters.</p><ul>${Object.entries(
          skills,
        )
          .map(([id, name]) => {
            const rank = bonds[id] ?? 0
            return item(
              name,
              rank >= 2 ? (rank === 3 ? '45 seconds' : '30 seconds') : rank ? 'Ally met' : 'From the story',
              rank >= 2,
            )
          })
          .join('')}</ul>`
      )
    }
    case 'rings':
      return (
        title('Dimensional rings') +
        `<div class="ring-inlay">${ringIds.map((id) => `<span class="${rings.includes(id) ? 'lit' : ''}">${badge('rings')}</span>`).join('')}</div><h3>${rings.length} of ${ringIds.length} collected</h3><p>${reached(progress, 'firstRing') ? 'You recovered the first Dimensional Ring on Paradis. Nine remain.' : reached(progress, 'intruder') ? 'The first ring was taken through a rift. The forest road investigation is complete.' : rings.length ? 'You recovered the first ring on the forest road.' : data.step !== 'explore' ? 'Finish the opening episode to begin your search.' : data.clue ? 'Follow the trail to the forest road.' : 'Check the memorial or the river for the first clue.'}</p>`
      )
    case 'controls': {
      const local: Record<Gate, string[][]> = {
        leaf: [
          ['Interact', 'F'],
          ['Roof leap', 'U'],
          ['Descend', 'O'],
          ['Auto walk', 'R'],
          ['Time of day', 'T'],
          ['Viewpoints', 'Alt 1–9'],
          ['Target drill', 'K'],
          ['Duel', 'L'],
          ['Hide HUD', 'H'],
        ],
        rain: [
          ['Jump or climb', 'Space'],
          ['Toggle flight', 'Space twice'],
          ['Descend', 'C'],
          ['Talk or travel', 'F'],
          ['District map', 'M'],
        ],
        sand: [
          ['Guard', 'Hold B'],
          ['Defense phase', 'I'],
          ['Interact, leave', 'F O'],
          ['Sand surf, drone', 'Hold L, U'],
          ['Duel', 'K'],
          ['Hide HUD', 'H'],
        ],
        swordsmith: [
          ['Jump, dive or climb out', 'Space'],
          ['Spar, cut, guard', 'B, click, K'],
        ],
        clover: [
          ['Ride or land the broom', 'B'],
          ['Climb, sink', 'Space, C'],
          ['Talk, receive', 'F'],
        ],
        bleach: [
          ['Jump', 'Space'],
          ['Talk', 'F'],
        ],
        solo: [['Jump', 'Space'], ['Talk or cross a breach', 'F']],
        chainsaw: [['Jump', 'Space'], ['Talk or travel', 'F']],
        dragon: [['Jump or climb', 'Space'], ['Toggle flight', 'Space twice'], ['Descend', 'C'], ['Talk or travel', 'F']],
        titan: [['Jump or climb', 'Space'], ['Toggle flight', 'Space twice'], ['Descend', 'C'], ['Talk or travel', 'F']],
        ghoul: [['Jump or climb', 'Space'], ['Toggle flight', 'Space twice'], ['Descend', 'C'], ['Talk or travel', 'F']],
        alchemy: [['Jump or climb', 'Space'], ['Toggle flight', 'Space twice'], ['Descend', 'C'], ['Talk or travel', 'F']],
        tempest: [['Jump or climb', 'Space'], ['Toggle flight', 'Space twice'], ['Descend', 'C'], ['Talk or travel', 'F']],
        frieren: [['Jump or climb', 'Space'], ['Toggle flight', 'Space twice'], ['Descend', 'C'], ['Talk or travel', 'F']],
        academy: [['Jump or climb', 'Space'], ['Toggle flight', 'Space twice'], ['Descend', 'C'], ['Talk or travel', 'F']],
        jjk: [['Jump', 'Space'], ['Talk or examine', 'F']],
        castle: [
          ['Jump', 'Space'],
          ['Ride a drifting room', 'Step aboard and wait'],
        ],
        water: [
          ['Jump, dive or climb out', 'Space'],
          ['Board or enter', 'F'],
          ['Talk', 'F, or T at a door'],
          ['View from outside', 'C'],
        ],
        ocean: [
          ['Jump, dive or climb out', 'Space'],
          ['Board or enter', 'F'],
          ['Talk', 'F, or T at a door'],
          ['View from outside', 'C'],
        ],
        enies: [
          ['Jump, dive or climb out', 'Space'],
          ['Board or enter', 'F'],
          ['Talk', 'F, or T at a door'],
          ['View from outside', 'C'],
        ],
      }
      const thumbs = [
        ['Move', 'Left thumb. Push fully to run'],
        ['Look', 'Drag anywhere else'],
        ['Attack', 'The large button. Tap again to chain'],
        ['Skills', 'The four buttons around it'],
        ['Jump, dive or climb out', 'Double arrow'],
        ['Switch character', 'Tap a portrait'],
        ['First or third person', 'Camera button, top right'],
        ['Map', 'Tap the round map'],
        ['Doors, people and boats', 'Tap the prompt'],
      ]
      const touch = document.documentElement.classList.contains('touch')
      const rows = touch && !ui('#mission') ? thumbs : ui('#mission')
        ? [
            ['Move', 'W A S D'],
            ['Advance', 'F / Enter'],
            ['Look toward speaker', 'A W D'],
          ]
        : [
            ['Move', 'W A S D'],
            ['Look', 'Mouse'],
            ['Show mouse', 'Tab, or hold Alt'],
            ['Switch character', '1 2 3 4'],
            ['Attack', 'Click, or hold'],
            ['Powers', 'Q E Z X'],
            ['First or third person', 'V'],
            ['Map', 'M, or the round map'],
            ...local[currentGate()],
            ['Portal', 'Enter'],
          ]
      return (
        title('Controls') +
        `<ul>${[...rows, ...(touch ? [['World Clock', 'Compass → World Clock']] : [['Traveler menu', '~ / Backquote'], ['World Clock', 'Traveler menu → World Clock'], ['Settings', 'Esc']])].map(([name, key]) => item(name, key)).join('')}</ul><button data-action="input">Control settings</button>`
      )
    }
    case 'leave':
      return (
        title('Return to title?') +
        `<p>${log.saved && chapterSaved() ? 'Your story resumes from the last saved step.' : 'This session cannot be saved. Your story progress may be lost.'} Your current free-roam position will be lost.</p><button data-action="back">Keep playing</button><button data-action="exit">Return to title</button>`
      )
    default:
      return ''
  }
}

const blockers =
  '#launch,#crossing-veil,#clock-passage,dialog[open],#seaway.in-conversation,#valley #speech:not([hidden]),#valley aside:not([hidden]),#mission.impact'

export function setupCompanion() {
  const button = document.createElement('button')
  button.id = 'companion-toggle'
  button.setAttribute('aria-label', 'Traveler menu')
  button.setAttribute('aria-haspopup', 'dialog')
  button.setAttribute('aria-keyshortcuts', '` ~')
  button.title = 'Traveler menu (~)'
  button.innerHTML = badge('compass')
  const dialog = document.createElement('dialog')
  dialog.id = 'companion'
  dialog.setAttribute('aria-label', 'Traveler menu')
  dialog.innerHTML = `<div class="companion-rail">
      ${link('back', 'Back to game')}
      <i></i>${link('camera', 'Photo mode') + link('settings', 'Settings')}<i></i>${link('leave', 'Return to title')}
    </div><div class="companion-body"></div>`
  document.body.append(button, dialog)
  const panel = dialog.querySelector<HTMLElement>('.companion-body')!
  const back = dialog.querySelector<HTMLButtonElement>('[data-action="back"]')!
  const focusable = () => Array.from(panel.querySelectorAll<HTMLButtonElement>('button:enabled'))
  let page = ''
  function render(action = '', focus = page || 'characters') {
    page = action
    dialog.classList.toggle('destinations', page === 'gates')
    panel.classList.toggle('reading', !!page)
    panel.innerHTML = page ? details(page) : overview()
    panel.scrollTop = 0
    back.title = back.querySelector('span')!.textContent = page ? 'Back to menu' : 'Back to game'
    if (!dialog.open) dialog.showModal()
    if (page) panel.querySelector('h2')?.focus({ preventScroll: true })
    else
      (focusable().find((b) => b.dataset.action === focus) ?? focusable()[0])?.focus({
        preventScroll: true,
      })
  }
  function open() {
    if (ui(blockers)) return
    window.dispatchEvent(new Event('blur'))
    document.exitPointerLock?.()
    render()
  }
  function close() {
    dialog.close()
    panel.replaceChildren()
    page = ''
  }
  button.onclick = open
  dialog.onclick = (e) => {
    if (e.target === dialog && e.clientX > dialog.getBoundingClientRect().right) {
      close()
      return
    }
    const target = (e.target as Element).closest<HTMLButtonElement>('button')
    if (!target || target.disabled) return
    const { action, gate } = target.dataset
    if (gate && Object.hasOwn(realms, gate) && !ui('#mission')) {
      close()
      depart(gate)
      return
    }
    switch (action) {
      case 'back':
        if (page) render()
        else close()
        break
      case 'settings':
      case 'input':
        close()
        openSettings(action === 'input' ? 'controls' : undefined)
        break
      case 'characters':
        close()
        openCharacters(!ui('#mission') && !playingChapter())
        break
      case 'clock':
        close()
        openWorldClock(() => {
          if (!ui(blockers)) render('', 'clock')
        })
        break
      case 'camera':
        close()
        openStudio()
        break
      case 'display':
        close()
        if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
        else void document.documentElement.requestFullscreen().catch(() => {})
        break
      case 'story':
        location.assign(resumeRoute(travelerSlot(), new URLSearchParams(location.search)) ?? '?resume=' + travelerSlot())
        break
      case 'leaf':
        location.assign('?resume=' + travelerSlot())
        break
      case 'exit':
        location.assign('./')
        break
      default:
        render(action)
    }
  }
  dialog.oncancel = (e) => {
    e.preventDefault()
    if (page) render()
    else close()
  }
  window.addEventListener(
    'keydown',
    (e) => {
      const toggle = menuKey(e) &&
        !(e.target as Element)?.closest?.('input,select,textarea,[contenteditable=true]')
      if (dialog.open) {
        e.stopImmediatePropagation()
        if (toggle) {
          e.preventDefault()
          if (!e.repeat) close()
          return
        }
        const items = focusable()
        const index = items.indexOf(document.activeElement as HTMLButtonElement)
        const grid = panel.querySelector('.gate-grid,.companion-grid')
        const columns = grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 1
        const by: Record<string, number> = {
          ArrowRight: 1,
          ArrowLeft: -1,
          ArrowUp: -columns,
          ArrowDown: columns,
        }
        if (page === 'gates' && index < 0 && e.code in by && panel.contains(document.activeElement)) {
          e.preventDefault()
          items[e.code === 'ArrowUp' || e.code === 'ArrowLeft' ? items.length - 1 : 0]?.focus()
        } else if (index >= 0 && e.code in by) {
          e.preventDefault()
          // The clock spans the grid. Up from the first row reaches it.
          const hasClock = !page && items[0]?.dataset.action === 'clock'
          const next = (index + items.length + by[e.code]) % items.length
          if (hasClock && e.code === 'ArrowUp' && index > 0 && index <= columns) items[0].focus()
          else if (hasClock && e.code === 'ArrowDown' && !index) items[1]?.focus()
          else items[next]?.focus()
        }
      } else if (toggle && !e.repeat && !ui(blockers)) {
        e.preventDefault()
        e.stopImmediatePropagation()
        open()
      }
    },
    true,
  )
  window.addEventListener('popstate', () => {
    if (dialog.open) close()
  })
}
