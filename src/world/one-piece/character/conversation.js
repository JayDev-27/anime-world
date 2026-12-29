import { plain } from '../../../entry/touch.js'
import { activity, period, clockText } from './routine.js'

const gossip = [
  'A courier claims the tide wrote a street name on the stone last night. I think someone just dropped a stencil.',
  'The early train whistled twice out at sea. The station log only has one arrival.',
  'There’s a brass bell under the old town. On still mornings you can hear it ring through the canal walls.',
  'A child sold the shipyard its own missing anchor yesterday. Asked for two rolls and a ride on the train.',
  'Every year we paint a line for the high water. The oldest lines are under the paving stones now.',
  'Two boats finished the canal race in a dead heat. Their pilots are still arguing over who buys supper.',
]
// `taken` tells when F already boards a train or opens a door. Talking then
// moves to T, so one key never means two things.
export function conversation(root, reset, taken = () => false) {
  const panel = document.createElement('section')
  panel.className = 'exchange'
  panel.setAttribute('aria-label', 'Conversation')
  panel.hidden = true
  const talk = document.createElement('button')
  talk.id = 'hail'
  talk.hidden = true
  const time = document.createElement('span')
  time.className = 'port-clock'
  root.querySelector('header small').append(time)
  root.append(talk, panel)
  const met = new Map()
  let pending = false,
    target = null,
    t = 0,
    until = 0,
    buttons = [],
    task = '',
    lastFocus
  function show(line, options) {
    const person = api.active.profile
    until = t + Math.min(6.5, line.length * 0.047)
    panel.innerHTML =
      '<div><strong></strong><small></small></div><p aria-live="polite"></p><div class="replies"></div>'
    panel.querySelector('strong').textContent = person.name
    panel.querySelector('small').textContent = person.job + '  ·  ' + clockText(t)
    panel.querySelector('p').textContent = line
    buttons = options.concat([['Goodbye', close]]).map(([label, fn], index) => {
      const b = document.createElement('button')
      b.textContent = index + 1 + '  ' + label
      b.onclick = fn
      panel.querySelector('.replies').append(b)
      return b
    })
    buttons[0].focus({ preventScroll: true })
  }
  function topics(first = false) {
    const p = api.active.profile
    api.active.mood = 'welcome'
    const journal = met.get(p.id)
    const hello = ['Morning', 'Good afternoon', 'Evening', 'Still awake'][period(t)]
    const line = first
      ? journal.visits > 1
        ? 'Back again! ' +
          (journal.topic ? 'Still curious about ' + journal.topic + '?' : 'How was the walk?')
        : hello +
          '! I’m ' +
          (p.call ?? p.name.split(' ')[0]) +
          '. ' +
          (p.home
            ? p.home.id === 523
              ? 'Welcome to Dock One.'
              : 'Come in. I’m just about to ' + task + '.'
            : 'I’ve got a minute before I ' + task + '.')
      : 'What else would you like to know?'
    function reply(topic, answer, follow, more) {
      api.active.mood = topic === 'that story' ? 'news' : topic
      journal.topic = topic
      show(answer, [
        [follow, () => show(more, [['Ask something else', () => topics()]])],
        ['Another question', () => topics()],
      ])
    }
    show(line, [
      [
        'Your work',
        () =>
          reply(
            'the work',
            p.story + ' Give me a minute to ' + task + '.',
            'What comes next?',
            'After that I’ll ' + p.tasks[(period(t) + 1) % 4] + '. If the tide lets me, anyway.',
          ),
      ],
      [
        'Local news',
        () =>
          reply(
            'that story',
            p.judicial
              ? 'Another express has crossed the storm belt. The roof of the train was still wet in all this sunshine.'
              : gossip[(p.index + period(t)) % gossip.length],
            'And you believe it?',
            p.index % 2
              ? 'Only half of it. Ask me again when the tide changes.'
              : 'I’d put a week’s wages on it. Mind you, I spent those yesterday.',
          ),
      ],
      ...(p.keepsake ? [['Upstairs', () => reply(...p.keepsake)]] : []),
      [
        'Directions',
        () =>
          reply(
            'the route',
            p.tip,
            'And the train?',
            p.judicial
              ? 'Return through the green gates and follow the straight causeway to Judicial Pier.'
              : 'Head south to the waterfront. Blue Station is east of the Grand Canal. Board beside the platform sign.',
          ),
      ],
    ])
  }
  function close() {
    api.active = null
    panel.hidden = true
    root.classList.remove('in-conversation')
    buttons = []
    reset()
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true })
  }
  function open() {
    if (!target || api.active) return
    reset()
    lastFocus = document.activeElement
    api.active = { ...target }
    const p = api.active.profile
    task = activity(p, t)
    const journal = met.get(p.id) ?? { visits: 0 }
    journal.visits++
    met.set(p.id, journal)
    root.classList.add('in-conversation')
    panel.hidden = false
    talk.hidden = true
    topics(true)
  }
  talk.onclick = open
  const api = {
    active: null,
    get speaking() {
      return t < until
    },
    key(e) {
      if (!api.active && e.code !== 'KeyT' && (e.code !== 'KeyF' || taken())) return false
      if (!api.active && !target) {
        // Nobody is near, so the keys stay free for the realm.
        pending = !e.repeat
        return false
      }
      if (!e.repeat) {
        if (!api.active) open()
        else if (['Escape', 'KeyF', 'KeyT'].includes(e.code)) close()
        else if (e.code.startsWith('Digit')) buttons[Number(e.key) - 1]?.click()
      }
      return true
    },
    update(person, seconds) {
      t = seconds
      const value = '  ·  ' + clockText(t)
      if (time.textContent !== value) time.textContent = value
      target = person
      // Input can arrive between a doorway or menu change and its first frame.
      if (pending) {
        pending = false
        open()
      }
      talk.hidden = !target || !!api.active
      if (!talk.hidden) {
        const label = plain((taken() ? 'T' : 'F') + '  ·  Talk to ' + (target.profile.call ?? target.profile.name.split(' ')[0]))
        if (talk.textContent !== label) talk.textContent = label
      }
    },
  }
  return api
}
