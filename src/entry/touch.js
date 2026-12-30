import { onRealmExit } from '../shared/realm-life.js'

// One set of touch controls for every realm: a floating stick under the left
// thumb, and round buttons under the right thumb. Realms keep their own
// buttons and rules. This module only gives them one look and one place.

const root = globalThis.document?.documentElement
// Right and forward, each from -1 to 1.
export const stick = { x: 0, y: 0 }
export const sprinting = () => Math.hypot(stick.x, stick.y) > 0.92
export const isTouch = () => !!root?.classList.contains('touch')

// A laptop can have both. The last thing used decides which controls show.
export function watchTouch() {
  root.classList.toggle('touch', matchMedia('(pointer: coarse)').matches)
  const change = (e) => {
    if (e.pointerType === 'touch') root.classList.add('touch')
    else if (e.pointerType === 'mouse' && e.isTrusted) root.classList.remove('touch')
  }
  addEventListener('pointerdown', change, true)
  // iOS ignores the viewport's zoom limits. A pinch must not zoom the page.
  addEventListener('gesturestart', (e) => e.preventDefault())
  rotation()
}

// Prompts start with their key: "E · Enter the shop". A thumb has no E.
export const plain = (text) => (isTouch() ? text.replace(/^[A-Z]\s+·\s+/, '') : text)

export function press(code, down = true) {
  const key = code === 'Space' ? ' ' : code.replace(/^(Key|Digit)/, '').toLowerCase()
  const type = down ? 'keydown' : 'keyup'
  document.body.dispatchEvent(
    new KeyboardEvent(type, { code, key, bubbles: true, cancelable: true }),
  )
}
// A button that holds keys for as long as the finger is on it. A quick tap
// still lasts long enough for a realm that reads its keys once a frame.
export function keyButton(button, codes) {
  let since = 0
  button.addEventListener('pointerdown', (e) => {
    if (e.button || since) return
    button.setPointerCapture(e.pointerId)
    since = performance.now()
    for (const code of codes) press(code)
  })
  button.addEventListener('lostpointercapture', () => {
    if (!since) return
    const left = Math.max(0, 70 - (performance.now() - since))
    since = 0
    setTimeout(() => codes.forEach((code) => press(code, false)), left)
  })
  // Keyboards and screen readers click without a pointer.
  button.addEventListener('click', (e) => {
    if (e.detail) return
    for (const code of codes) press(code)
    for (const code of codes) press(code, false)
  })
  return button
}

// `jump` sits in the corner. Any `extra` fills the next free place around it.
export function dress(button, icon, role = 'extra') {
  button.classList.add('thumb', role)
  button.dataset.icon = icon
  return button
}
const shown = (node) => node.getClientRects().length > 0

// The Hidden Sand writes its prompts as one line, "E   Talk     R   Climb".
// Split it into the text and the keys a player can press.
const held = /^(?:Space|[B-CE-GI-LN-RT-VX-Z](?: \+ [A-Z])*)$/
export function prompts(line) {
  const words = [],
    actions = []
  for (const part of line.trim().split(/\s{4,}/)) {
    const [, keys, label] = /^(\S+(?: [+/] \S+)*)\s{2,}(\S.*)$/.exec(part) ?? []
    if (!keys) {
      if (part) words.push(part)
    } else if (keys === 'Q / E') {
      const [down, up] = label.split(' / ')
      actions.push([['KeyQ'], down], [['KeyE'], up])
    } else if (held.test(keys))
      actions.push([keys.split(' + ').map((k) => (k === 'Space' ? k : 'Key' + k)), label])
    else if (keys.length > 1 && /[a-z]{2}/.test(keys)) words.push(part)
  }
  return { text: words.join('   '), actions }
}
export function promptBar() {
  const bar = document.createElement('div')
  bar.className = 'thumb-prompts'
  document.body.append(bar)
  onRealmExit(() => bar.remove())
  let last
  return (line) => {
    const { text, actions } = prompts(line)
    const key = JSON.stringify([text, actions])
    if (key === last) return
    last = key
    bar.replaceChildren(
      ...(text ? [Object.assign(document.createElement('p'), { textContent: text })] : []),
      ...actions.map(([codes, label]) =>
        keyButton(Object.assign(document.createElement('button'), { textContent: label }), codes),
      ),
    )
  }
}

// Rarely used keys share one menu at the end of the realm's control strip.
export function moreMenu(strip, items) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'thumb-more'
  button.dataset.icon = 'more'
  button.setAttribute('aria-label', 'More actions')
  button.setAttribute('aria-expanded', 'false')
  const list = document.createElement('div')
  list.className = 'thumb-list'
  list.hidden = true
  const show = (on) => {
    list.hidden = !on
    button.setAttribute('aria-expanded', String(on))
  }
  for (const [code, label] of items) {
    const item = document.createElement('button')
    item.type = 'button'
    item.textContent = label
    item.onclick = () => {
      show(false)
      press(code)
      press(code, false)
    }
    list.append(item)
  }
  button.onclick = () => show(list.hidden)
  const away = (e) => {
    if (!list.hidden && !list.contains(e.target) && !button.contains(e.target)) show(false)
  }
  addEventListener('pointerdown', away, true)
  strip.prepend(button)
  document.body.append(list)
  onRealmExit(() => {
    removeEventListener('pointerdown', away, true)
    list.remove()
  })
}

const covers =
  '#launch,#crossing-veil,dialog[open],#seaway.in-conversation,#seaway aside:not([hidden]),#valley #speech:not([hidden]),#valley aside:not([hidden]),.thumb-list:not([hidden])'
const reach = 46

// `turn` receives a finger's movement over the world, for realms that have no
// drag look of their own. `still` is true while the traveler cannot walk.
export function touchControls({ canvas, turn, still = () => false } = {}) {
  const zone = document.createElement('div')
  zone.id = 'stick'
  zone.setAttribute('aria-hidden', 'true')
  zone.innerHTML = '<div><i></i></div>'
  document.body.append(zone)
  const base = zone.firstElementChild,
    knob = base.firstElementChild
  let finger = null,
    ox = 0,
    oy = 0
  const rest = () => {
    finger = null
    stick.x = stick.y = 0
    base.style.translate = knob.style.translate = ''
    zone.classList.remove('held', 'fast')
  }
  zone.onpointerdown = (e) => {
    if (finger !== null) return
    e.preventDefault()
    finger = e.pointerId
    zone.setPointerCapture(finger)
    // The base moves under the thumb, but never off the screen.
    const at = base.getBoundingClientRect(),
      r = at.width / 2
    ox = Math.max(r + 6, e.clientX)
    oy = Math.min(innerHeight - r - 6, e.clientY)
    base.style.translate = `${ox - at.left - r}px ${oy - at.top - r}px`
    zone.classList.add('held')
    zone.onpointermove(e)
  }
  zone.onpointermove = (e) => {
    if (e.pointerId !== finger) return
    let x = (e.clientX - ox) / reach,
      y = (oy - e.clientY) / reach
    const push = Math.hypot(x, y)
    const scale = push < 0.14 ? 0 : 1 / Math.max(1, push)
    stick.x = x *= scale
    stick.y = y *= scale
    knob.style.translate = `${x * reach}px ${-y * reach}px`
    zone.classList.toggle('fast', sprinting())
  }
  zone.onlostpointercapture = zone.onpointercancel = rest

  const looks = new Map()
  const down = (e) => {
    if (e.pointerType !== 'touch') return
    looks.set(e.pointerId, [e.clientX, e.clientY])
    canvas.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    const from = looks.get(e.pointerId)
    if (!from) return
    turn(e.clientX - from[0], e.clientY - from[1])
    from[0] = e.clientX
    from[1] = e.clientY
  }
  const up = (e) => looks.delete(e.pointerId)
  if (turn) {
    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('lostpointercapture', up)
  }

  let tick
  function frame() {
    tick = requestAnimationFrame(frame)
    if (!isTouch()) {
      if (finger !== null) rest()
      return
    }
    const away = still() || !!document.querySelector(covers)
    if (zone.hidden !== away) {
      zone.hidden = away
      if (away) rest()
    }
    // Attack buttons fill rows of four from the jump button outward. The first
    // extra stands above the jump button, and the others follow the attacks.
    // A character's own five stand in an arc around the big attack button and
    // over the jump button, so every extra moves to the row beside them.
    const all = [...document.querySelectorAll('.skills .skill')].filter(shown)
    const skills = all.filter((node) => !node.parentNode.classList.contains('kit'))
    const arc = skills.length < all.length
    const place = (node, i) => {
      const spot = i < 0 ? 'top' : `${i % 4} ${Math.floor(i / 4)}`
      if (node.dataset.spot === spot) return
      node.dataset.spot = spot
      node.style.setProperty('--col', i < 0 ? -1 : i % 4)
      node.style.setProperty('--row', i < 0 ? 1 : Math.floor(i / 4))
    }
    skills.forEach(place)
    const extras = [...document.querySelectorAll('.thumb.extra')].filter(shown)
    extras.forEach((node, i) =>
      place(node, arc ? skills.length + i : i ? skills.length + i - 1 : -1),
    )
    root.classList.toggle('arc', arc)
    const rows = arc
      ? '2.5'
      : String(Math.max(1, Math.ceil((skills.length + Math.max(0, extras.length - 1)) / 4)))
    if (root.style.getPropertyValue('--rows') !== rows) root.style.setProperty('--rows', rows)
  }
  tick = requestAnimationFrame(frame)
  onRealmExit(() => {
    cancelAnimationFrame(tick)
    rest()
    root.classList.remove('arc')
    zone.remove()
    if (!turn) return
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('lostpointercapture', up)
  })
}

// Phones play sideways only. An open dialog also pauses the realm, so nothing
// moves, listens or sounds behind this screen until the phone is turned.
function rotation() {
  const panel = document.createElement('dialog')
  panel.id = 'rotate'
  panel.setAttribute('aria-label', 'Turn your phone sideways')
  panel.innerHTML = `<i aria-hidden="true"></i><h2>Turn your phone sideways</h2>
    <p>Uncanon plays in landscape only.</p>
    <button type="button">Go fullscreen</button>`
  const turn = panel.querySelector('button')
  turn.hidden = !document.fullscreenEnabled
  turn.onclick = async () => {
    try {
      await root.requestFullscreen()
      await screen.orientation.lock('landscape')
    } catch {
      // Only some phones let a page turn the screen. The player can turn it.
    }
  }
  panel.addEventListener('cancel', (e) => e.preventDefault())
  document.body.append(panel)
  const upright = matchMedia('(orientation: portrait)')
  const check = () => {
    const wrong = upright.matches && root.classList.contains('touch')
    if (wrong && !panel.open) {
      panel.showModal()
      window.dispatchEvent(new Event('blur'))
    } else if (!wrong && panel.open) panel.close()
  }
  // Other menus open above this one. Take the top again when they do.
  const top = () => {
    const open = [...document.querySelectorAll('dialog[open]')]
    if (panel.open && open.length > 1) {
      panel.close()
      panel.showModal()
    }
  }
  // Run before the Traveler menu and clock capture keys for their dialogs.
  // Repeated Escape can otherwise dismiss the rotation screen, and an arrow
  // or Enter can change or confirm the wait hidden underneath it.
  window.addEventListener(
    'keydown',
    (e) => {
      if (!panel.open) return
      if (e.key === 'Escape') e.preventDefault()
      e.stopImmediatePropagation()
    },
    true,
  )
  panel.addEventListener('close', check)
  upright.addEventListener('change', check)
  new MutationObserver(check).observe(root, { attributes: true, attributeFilter: ['class'] })
  document.addEventListener('focusin', (e) => {
    if (panel.open && !panel.contains(e.target)) top()
  })
  check()
}
