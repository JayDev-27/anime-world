import { paginate, transcript, spokenRun, readingTime } from './transcript.js'
import { chapters } from './quest.js'

export function dialogueControls(panel, log, traveler, advance) {
  const tools = document.createElement('div')
  tools.className = 'line-tools'
  tools.setAttribute('role', 'group')
  tools.setAttribute('aria-label', 'Dialogue controls')
  tools.innerHTML = `<button id="line-log" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16H5zM9 9h6m-6 4h6M3 8h4m-4 8h4"/></svg>Log</button>
    <button id="line-auto" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l8 5-8 5z"/><circle cx="12" cy="12" r="10"/></svg>Auto</button>
    <button id="line-skip" aria-label="Skip dialogue to next action" title="Skip dialogue to next action"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l8 6-8 6zm9 0 8 6-8 6zm10-1v14"/></svg>Skip</button>`
  const history = document.createElement('dialog')
  history.id = 'story-log'
  history.setAttribute('aria-labelledby', 'log-title')
  history.innerHTML =
    '<header><h2 id="log-title">Dialogue log</h2><form method="dialog"><button aria-label="Close dialogue log">×</button></form></header><div tabindex="0" role="region" aria-label="Story so far"></div>'
  panel.querySelector('.quest-dialogue').append(tools)
  panel.append(history)
  const [read, auto, skip] = tools.children
  const list = history.querySelector('div')
  const copy = panel.querySelector('.quest-dialogue p')
  const proceed = panel.querySelector('#proceed')
  const counter = document.createElement('span')
  counter.className = 'line-counter'
  proceed.before(counter)
  let enabled = false,
    remaining = 0,
    original = '',
    pages = [],
    page = 0,
    geometry = ''
  function present() {
    copy.textContent = pages[page]
    copy.scrollTop = 0
    counter.hidden = pages.length <= 1
    counter.textContent = counter.hidden ? '' : page + 1 + ' / ' + pages.length
    remaining = readingTime(pages[page])
  }
  function fit() {
    if (!original || !copy.clientWidth) return
    const style = getComputedStyle(copy)
    const signature = [copy.clientWidth, style.maxHeight, style.fontSize, style.fontFamily].join(
      '/',
    )
    if (signature === geometry) return
    geometry = signature
    const until = pages.slice(0, page).join(' ').length
    pages = paginate(original, (text) => {
      copy.textContent = text
      return copy.scrollHeight <= copy.clientHeight + 1
    })
    page = 0
    while (page + 1 < pages.length && pages.slice(0, page + 1).join(' ').length <= until) page++
    present()
  }
  // Watch font changes from accessibility settings as well as orientation.
  const resize = new ResizeObserver(fit)
  resize.observe(copy)
  resize.observe(panel)
  document.fonts.ready.then(() => {
    geometry = ''
    fit()
  })
  function more() {
    if (!original || page + 1 >= pages.length) return false
    page++
    present()
    return true
  }
  function automatic(next) {
    enabled = next
    auto.setAttribute('aria-pressed', String(next))
    remaining = readingTime(panel.querySelector('.quest-dialogue p').textContent)
  }
  read.onclick = () => {
    automatic(false)
    list.replaceChildren()
    let region
    for (const { speaker, text, scene } of transcript(log.index, traveler)) {
      if (scene !== region) {
        const heading = document.createElement('h3')
        heading.textContent = chapters[scene]
        list.append(heading)
        region = scene
      }
      const entry = document.createElement('p')
      const by = document.createElement('b')
      by.textContent = speaker
      entry.append(by, text)
      list.append(entry)
    }
    history.showModal()
    list.scrollTop = list.scrollHeight
  }
  auto.onclick = () => automatic(!enabled)
  skip.onclick = () => {
    automatic(false)
    const count = spokenRun(log.index)
    for (let i = 0; i < count; i++) advance()
    panel
      .querySelector('#proceed:not([hidden]):enabled,#focus-row:not([hidden]) button')
      ?.focus({ preventScroll: true })
  }
  return {
    dispose: () => resize.disconnect(),
    more,
    set() {
      const run = spokenRun(log.index)
      tools.hidden = !run
      skip.hidden = run <= 1
      original = run ? copy.textContent : ''
      counter.hidden = true
      geometry = ''
      page = 0
      pages = []
      fit()
      automatic(enabled && run > 0)
    },
    step(dt) {
      if (!enabled || history.open || tools.hidden) return
      remaining -= dt
      if (remaining <= 0 && !more()) advance()
    },
  }
}
