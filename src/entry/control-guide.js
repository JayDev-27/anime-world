import { onRealmExit } from '../shared/realm-life.js'

// A mode owns both its keyboard legend and the short instruction between
// touch controls. In particular, never suggest a jump underwater or in flight.
const common = [['V', 'View'], ['M', 'Map'], ['~', 'Menu'], ['Tab', 'Show mouse']]
const walk = [['WASD', 'Move'], ['Shift', 'Run'], ['F', 'Interact']]
const jump = [...walk.slice(0, 2), ['Space', 'Jump']]
const fly = [['WASD', 'Fly'], ['Space', 'Rise'], ['C', 'Descend']]
const rows = {
  field: [walk, 'Move with the stick · Drag to look'],
  leaf: [walk, 'Move with the stick · Drag to look'],
  sand: [walk, 'Move with the stick · Drag to look'],
  jump: [jump, 'Move with the stick · Drag to look'],
  climb: [[['WASD', 'Swim'], ['Space', 'Climb out']], 'Tap jump to climb out'],
  sea: [[['WASD', 'Swim'], ['', 'Swim to a wall to climb out']], 'Swim to a wall to climb out'],
  rescue: [[['WASD', 'Swim'], ['F', 'Rescue']], 'Swim to the boat'],
  sails: [[['W / S', 'Sails'], ['A / D', 'Steer']], 'Adjust the sails to steer'],
  boat: [[['W / S', 'Sail'], ['A / D', 'Steer']], 'Use the stick to steer'],
  orbit: [[['Drag', 'Orbit']], 'Drag to orbit'],
  train: [[['WASD', 'Walk aisle']], 'Use the stick to walk the aisle'],
  seat: [[['', 'Window seat']], 'Drag to look around'],
  clover: [[...walk, ['B', 'Broom']], 'Tap the broom to fly'],
  flight: [[...fly, ['2× Space', 'Land']], 'Hold jump to rise · Tap twice to land'],
  broom: [[...fly, ['B', 'Land']], 'Hold jump to rise · Tap the broom to land'],
  swim: [[['WASD', 'Swim'], ['Shift', 'Fast stroke']], 'Use the stick to swim'],
  indoors: [[['WASD', 'Walk'], ['F', 'Interact']], 'Drag to look around'],
  staircase: [[['WASD', 'Walk'], ['', 'Follow the wooden stairs']], 'Follow the wooden stairs'],
  room: [[['', 'Stay aboard while the room crosses']], 'Stay aboard until the room stops'],
  spar: [[['Click', 'Cut'], ['K', 'Guard'], ['B', 'Leave']], 'Cut · Guard · First to three'],
}

export function controlGuide(host) {
  void import('./control-guide.css')
  const guide = document.createElement('div')
  guide.id = 'control-guide'
  guide.className = 'guides'
  guide.setAttribute('role', 'group')
  guide.setAttribute('aria-label', 'Controls')
  host.append(guide)
  let mode, hints, stop = () => {}
  const syncLock = () => {
    const tab = guide.querySelector('[data-key="Tab"]')
    if (tab) tab.hidden = !document.pointerLockElement
  }
  document.addEventListener('pointerlockchange', syncLock)
  onRealmExit(() => {
    document.removeEventListener('pointerlockchange', syncLock)
    stop()
    guide.remove()
  })
  function update(next = 'field') {
    if (mode === next) return
    mode = next
    guide.hidden = !hints || !next
    guide.dataset.mode = next || 'local'
    if (!next) return
    const [controls, touch] = rows[next]
    const items = ['spar', 'rescue', 'room'].includes(next) ? controls : [...controls, ...common]
    guide.innerHTML = items.map(([key, name]) =>
      `<span data-key="${key}">${key ? `${key} ` : ''}${name}</span>`,
    ).join(' ') + `<span class="thumb-guide">${touch}</span>`
    syncLock()
  }
  void import('./settings.js').then(({ onPreferences }) => {
    if (!guide.isConnected) return
    stop = onPreferences(settings => {
      hints = settings.hints && !settings.compact
      guide.hidden = !hints || !mode
    })
  })
  return update
}
