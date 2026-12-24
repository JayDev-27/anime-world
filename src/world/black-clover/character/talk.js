import { plain } from '../../../entry/touch.js'
import { wordsOf as kingdom } from './words.js'

/**
 * Conversations with residents. F opens one, the digits answer. `show(id)`
 * gives back what happens when somebody with a talent is asked for it. Another
 * realm passes its own `wordsOf`.
 */
export function talks(ui, keys, find = () => null, show = () => null, wordsOf = kingdom) {
  const hail = ui.querySelector('#talk'),
    sheet = ui.querySelector('#speech')
  let active = null,
    near = null
  function close() {
    active = null
    sheet.hidden = true
    keys.clear()
  }
  function say(id, line) {
    const { name, line: hello, topics } = wordsOf(id, find(id)?.who)
    active = id
    keys.clear()
    sheet.hidden = false
    hail.hidden = true
    sheet.querySelector('b').textContent = name
    sheet.querySelector('p').textContent = line ?? hello
    const answers = [
      ...topics.map(([ask, reply]) => [ask, () => say(id, reply)]),
      ...(show(id) ? [['Show me what you can do', () => (close(), show(id)())]] : []),
      ['Goodbye', close],
    ]
    sheet.querySelector('div').replaceChildren(
      ...answers.map(([label, act], i) => {
        const b = document.createElement('button')
        b.textContent = i + 1 + '   ' + label
        b.onclick = act
        return b
      }),
    )
  }
  hail.onclick = () => near && say(near)
  return {
    get id() {
      return active
    },
    close,
    key(e) {
      if (active) {
        if (e.code === 'Escape') close()
        else if (!e.repeat && /^Digit[1-4]$/.test(e.code))
          sheet.querySelectorAll('button')[Number(e.key) - 1]?.click()
        return true
      }
      if (e.repeat || e.code !== 'KeyF' || !near) return false
      say(near)
      return true
    },
    update(id) {
      if (near === id && (active || hail.hidden === !id)) return
      near = id
      hail.hidden = !near || !!active
      if (near)
        hail.textContent = plain(
          'F · Talk to ' + wordsOf(near, find(near)?.who).name.split(' ·')[0],
        )
    },
  }
}
