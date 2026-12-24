import { slots } from './portraits.js'
import { bust } from './busts.js'
import { badge, type Badge } from './badges.ts'
import { crest } from './seals.ts'
import { openSettings } from './settings.js'
import { openStudio } from './studio.ts'
import { openCharacters } from './characters.js'
import { activeAlly, allies } from '../shared/allies.js'
import { depart, travelerSlot } from '../shared/realm-gate.js'
import { realms } from '../shared/realm-path.js'
import { chapters, chapter, skills, ringIds, errands } from '../story/quest.js'
import { readCampaign } from '../story/record.ts'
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
  return 'leaf'
}

function overview() {
  const slot = slots.find((s) => s.id === travelerSlot()) ?? slots[0]
  const { index, data } = readCampaign(slot.id)
  const episode = chapter(index)
  const gate = currentGate()
  const free = !ui('#mission')
  const ally = allies.find((a) => a.id === activeAlly())
  const head = `<div class="companion-card">
    <div class="traveler-portrait">${bust(ally?.id ?? slot.id)}<i>${crest(gate)}</i></div>
    <div><h2>${ally?.name ?? slot.name}</h2><p>${realms[gate][0]}</p>
      <div class="meter-heading">Chapter <span>${episode + 1} / ${chapters.length}</span></div>
      <meter value="${episode + 1}" min="0" max="${chapters.length}" aria-label="Story chapter"></meter>
      <div class="meter-heading">Rings <span>${data.rings.length} / ${ringIds.length}</span></div>
      <div class="ring-track" aria-hidden="true">${ringIds.map((_, i) => `<i class="${i < data.rings.length ? 'lit' : ''}"></i>`).join('')}</div>
    </div>
  </div>`
  return (
    head +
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
  <div class="companion-foot">${crest('origin')}<div><small>${free ? 'Story progress' : 'Current chapter'}</small><b>${chapters[episode]}</b></div></div>
  ${!free ? '<p class="menu-note">Finish the episode to explore the realms.</p>' : ''}`
  )
}

function details(action: string) {
  const log = readCampaign(travelerSlot())
  const { data } = log
  const scene = chapter(log.index)
  const title = (text: string) => `<h2 tabindex="-1">${text}</h2>`
  const item = (name: string, hint: string, lit = false) =>
    `<li class="${lit ? 'earned' : ''}"><b>${name}</b><span>${hint}</span></li>`
  switch (action) {
    case 'gates':
      return (
        title('Realm gates') +
        `<p>Choose a portal to travel with your current traveler. Free roam has its own starting points.</p><div class="gate-grid">${(
          Object.keys(realms) as Gate[]
        )
          .map(
            (id) =>
              `<button data-gate="${id}">${crest(id)}<b>${realms[id][0]}</b><span>${realms[id][1]}</span></button>`,
          )
          .join('')}</div>`
      )
    case 'journal':
      return (
        title('Story journal') +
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
        `<div class="ring-inlay">${ringIds.map((id) => `<span class="${(data.rings as string[]).includes(id) ? 'lit' : ''}">${badge('rings')}</span>`).join('')}</div><h3>${data.rings.length} of ${ringIds.length} collected</h3><p>${data.rings.length ? 'You recovered the first ring on the forest road.' : data.step !== 'explore' ? 'Finish the opening episode to begin your search.' : data.clue ? 'Follow the trail to the forest road.' : 'Check the memorial or the river for the first clue.'}</p>`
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
        `<ul>${[...rows, ...(touch ? [] : [['Traveler menu', 'Backquote'], ['Settings', 'Esc']])].map(([name, key]) => item(name, key)).join('')}</ul><button data-action="input">Control settings</button>`
      )
    }
    case 'leave':
      return (
        title('Return to title?') +
        `<p>${log.saved ? 'Your story resumes from the last saved step.' : 'This session cannot be saved. Your story progress may be lost.'} Your current free-roam position will be lost.</p><button data-action="back">Keep playing</button><button data-action="exit">Return to title</button>`
      )
    default:
      return ''
  }
}

const blockers =
  '#launch,#crossing-veil,dialog[open],#seaway.in-conversation,#valley #speech:not([hidden]),#valley aside:not([hidden]),#mission.impact'

export function setupCompanion() {
  const button = document.createElement('button')
  button.id = 'companion-toggle'
  button.setAttribute('aria-label', 'Traveler menu')
  button.setAttribute('aria-haspopup', 'dialog')
  button.setAttribute('aria-keyshortcuts', 'Backquote')
  button.title = 'Traveler menu (\u0060)'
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
  function render(action = '') {
    const previous = page
    page = action
    panel.classList.toggle('reading', !!page)
    panel.innerHTML = page ? details(page) : overview()
    panel.scrollTop = 0
    back.title = back.querySelector('span')!.textContent = page ? 'Back to menu' : 'Back to game'
    if (!dialog.open) dialog.showModal()
    if (page) panel.querySelector('h2')?.focus({ preventScroll: true })
    else
      (focusable().find((b) => b.dataset.action === previous) ?? focusable()[0])?.focus({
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
        openCharacters(!ui('#mission'))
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
      const toggle = e.code === 'Backquote' && !e.ctrlKey && !e.metaKey && !e.altKey
      if (dialog.open) {
        e.stopImmediatePropagation()
        if (toggle) {
          e.preventDefault()
          if (!e.repeat) close()
          return
        }
        const items = focusable()
        const index = items.indexOf(document.activeElement as HTMLButtonElement)
        const columns = page === 'gates' ? 2 : page ? 1 : 3
        const by: Record<string, number> = {
          ArrowRight: 1,
          ArrowLeft: -1,
          ArrowUp: -columns,
          ArrowDown: columns,
        }
        if (index >= 0 && e.code in by) {
          e.preventDefault()
          items[(index + items.length + by[e.code]) % items.length]?.focus()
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
