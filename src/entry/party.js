import { bust, drawBusts, onBust } from './busts.js'
import { activatesControl, listenRealm, onRealmExit } from '../shared/realm-life.js'
import { travelerSlot } from '../shared/realm-gate.js'
import { activeAlly, everyone, onParty, party } from '../shared/allies.js'
import { playingChapter } from '../story/record.ts'
import { playAs, wings } from '../shared/wayfarer.js'

export const leader = () => activeAlly() ?? travelerSlot()

// Realms call this behind their veil, right before the first frame, and clear
// the stage after it. Portraits are taken here on a first visit.
let world
const met = new Set()
export async function stageParty(scene) {
  world = scene
  onRealmExit(() => {
    world = undefined
    met.clear()
  })
  const ids = [...new Set(['male', 'female', ...party()])]
  for (const id of ids) met.add(id)
  await drawBusts(party())
  return wings(scene, ids)
}
// Someone who joins later gets the same frame once the game is moving again.
async function meet(ids) {
  const fresh = ids.filter((id) => !met.has(id))
  if (!world || !fresh.length) return
  for (const id of fresh) met.add(id)
  const scene = world
  const clear = await wings(scene, fresh)
  let drawn = 0
  requestAnimationFrame(function wait() {
    if (world !== scene) return
    if (!document.querySelector('dialog[open]')) drawn++
    if (drawn > 3) clear()
    else requestAnimationFrame(wait)
  })
}

// The party on the right edge, the same in every realm. A click or its number
// key switches to that character. Members are chosen on the Characters screen.
export function partyRail(host) {
  host.classList.add('rail')
  host.setAttribute('aria-label', 'Party')
  let shown = ''
  async function choose(id, button) {
    if (playingChapter() || id === leader() || button.ariaBusy === 'true') return
    button.ariaBusy = 'true'
    try {
      await playAs(id)
    } catch (error) {
      console.warn('Could not switch character', error)
    } finally {
      button.ariaBusy = null
    }
  }
  function show() {
    const members = party()
    const current = leader()
    if (shown !== members.join()) {
      shown = members.join()
      host.replaceChildren(
        ...members.map((id, i) => {
          const { name, color } = everyone.find((one) => one.id === id)
          const button = document.createElement('button')
          button.type = 'button'
          button.dataset.slot = id
          button.style.setProperty('--accent', color)
          button.innerHTML = `<span>${name}</span><i>${bust(id)}</i><kbd>${i + 1}</kbd>`
          button.title = `Play as ${name} (${i + 1})`
          button.setAttribute('aria-label', button.title)
          button.onclick = () => {
            button.blur()
            choose(id, button)
          }
          return button
        }),
      )
      drawBusts(members)
      meet(members).catch((error) => console.warn('Party not prepared', error))
    }
    for (const button of host.children)
      button.setAttribute('aria-pressed', String(button.dataset.slot === current))
  }
  onRealmExit(
    onBust((id) => {
      const frame = host.querySelector(`[data-slot="${id}"] i`)
      if (frame) frame.innerHTML = bust(id)
    }),
  )
  onParty(show)
  show()
  // What is on screen is what the keys do. A duel, a conversation or a story
  // mission hides the rail and keeps the numbers for itself.
  listenRealm('keydown', (e) => {
    const n = /^Digit([1-4])$/.exec(e.code)?.[1]
    if (!n || e.repeat || e.metaKey || e.ctrlKey || e.altKey || activatesControl(e)) return
    if (e.target.closest?.('input, select, textarea') || document.querySelector('dialog[open]'))
      return
    const button = host.children[n - 1]
    if (!button?.checkVisibility({ visibilityProperty: true })) return
    // A map or a story screen laid over the rail keeps its own number keys.
    const { left, top, width, height } = button.getBoundingClientRect()
    const front = document.elementFromPoint(left + width - 8, top + height / 2)
    if (front && host.contains(front)) button.click()
  })
  // Someone left out of the party cannot stay on the field.
  if (!playingChapter() && !party().includes(leader()) && !document.querySelector('#mission'))
    queueMicrotask(() => playAs(party()[0]))
  return show
}
