import { plain } from '../../../entry/touch.js'
import { dialogue } from './conversation.js'

export function conversations(ui, keys) {
  const talk = ui.querySelector('#talk')
  const sheet = ui.querySelector('#speech')
  const heard = new Set()
  let active = null,
    near = null
  function close() {
    active = null
    sheet.hidden = true
    keys.clear()
  }
  function read(id, node = 'start') {
    if (node === null) return close()
    active = id
    keys.clear()
    sheet.hidden = false
    talk.hidden = true
    const { name, line, choices } = dialogue(id, node, heard)
    heard.add(id + '.' + node)
    if (id === 'jin' && heard.has('ledger.start')) heard.add('jin.confirmed')
    sheet.querySelector('b').textContent = name
    sheet.querySelector('p').textContent = line
    const buttons = sheet.querySelector('div')
    buttons.replaceChildren(
      ...choices.map(({ label, next }, i) => {
        const button = document.createElement('button')
        button.textContent = i + 1 + '   ' + label
        button.onclick = () => read(id, next)
        return button
      }),
    )
  }
  talk.onclick = () => {
    if (near) read(near)
  }
  return {
    get id() {
      return active
    },
    close,
    key(e) {
      if (active) {
        if (e.code === 'Escape') close()
        else if (!e.repeat && /^Digit[123]$/.test(e.code))
          sheet.querySelectorAll('button')[Number(e.key) - 1]?.click()
        return true
      }
      if (!e.repeat && e.code === 'KeyF' && near) {
        read(near)
        return true
      }
      return false
    },
    update(id) {
      if (near === id && (active || talk.hidden === !id)) return
      near = id
      talk.hidden = !near || !!active
      if (!talk.hidden) {
        const label =
          near === 'ledger'
            ? 'F · Read the ledger'
            : 'F · Talk to ' + dialogue(near).name.split(' ·')[0]
        talk.textContent = plain(label)
      }
    },
  }
}
