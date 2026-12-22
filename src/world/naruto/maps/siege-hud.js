import { listenRealm } from '../../../shared/realm-life.js'
import { advance, cycle, duel, invoke, target } from '../character/duel.js'

const paths = [
  'M3 8Q10 1 19 5T13 11Q18 6 21 9 M2 14Q14 9 17 16T6 17 M4 11L10 10',
  'M12 2C12 8 4 9 5 16Q6 21 11 22Q7 18 13 13Q17 17 14 22Q23 17 17 8L15 12Z',
  'M15 1L4 14H11L8 23L21 9H13Z',
  'M12 21L4 16L2 5L9 11L12 4L15 11L22 5L20 16Z M8 14L10 16 M16 14L14 16',
]
export function siegeHUD(follow) {
  const el = document.createElement('div'),
    entry = document.createElement('button')
  entry.id = 'challenge'
  entry.innerHTML = '<span>Duel</span><kbd>Z</kbd>'
  document.getElementById('leaf-drill').append(entry)
  el.id = 'siege'
  el.hidden = true
  const bar =
    '<header><span></span><b class="number"></b></header><div class="vital-bar"><i></i></div><small></small>'
  el.innerHTML =
    '<div class="health">' +
    bar +
    '</div><div class="health opponent">' +
    bar +
    '</div><button class="exit">Leave <kbd>Z</kbd></button><div class="moves"></div><div class="extra"><button>Target <kbd>Tab</kbd></button><button>Jump <kbd>Space</kbd></button></div><div class="status"></div><div class="pad"></div><div class="result" hidden><h2></h2><button>Rematch <kbd>R</kbd></button></div>'
  document.body.append(el)
  const get = (q) => el.querySelector(q)
  const keys = new Set()
  let state,
    stickX = 0,
    stickZ = 0,
    jump = false,
    actor
  function start() {
    if (
      !state &&
      (entry.parentNode.hidden ||
        document.getElementById('hud').inert ||
        document.getElementById('hud').hidden)
    )
      return
    actor = follow.duelist()
    if (!actor?.rig) return
    state = duel(actor.id ?? actor.name.toLowerCase())
    keys.clear()
    stickX = stickZ = 0
    jump = false
    el.hidden = false
    get('.health span').textContent = actor.name
    get('.opponent span').textContent = 'Ember Warden'
    get('.result').hidden = true
    get('.moves').replaceChildren(
      ...state.skills.map((a, i) => {
        const b = document.createElement('button')
        b.style.setProperty('--tone', '#' + a.color.toString(16).padStart(6, '0'))
        b.innerHTML =
          '<kbd>' +
          (i + 1) +
          '</kbd><svg viewBox="0 0 24 24"><path d="' +
          paths[i] +
          '"/></svg><span>' +
          a.name +
          '</span><b></b>'
        b.title = [
          'Form technique',
          'Creates a storm cloud',
          'Consumes a cloud to strike both wards',
          'Summon a guardian to smash both wards',
        ][i]
        b.onclick = () => invoke(state, i)
        return b
      }),
    )
  }
  function leave() {
    if (!state) return
    actor.actor.removeFromParent()
    actor.actor.rotation.set(0, 0, 0)
    state = null
    el.hidden = true
    keys.clear()
  }
  entry.onclick = start
  get('.exit').onclick = leave
  get('.extra button').onclick = () => cycle(state)
  get('.extra button:last-child').onclick = () => {
    jump = true
  }
  get('.result button').onclick = start
  const pad = get('.pad')
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    pad.onpointermove(e)
  }
  pad.onpointermove = (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return
    const r = pad.getBoundingClientRect()
    stickX = (e.clientX - r.left - 48) / 42
    stickZ = (e.clientY - r.top - 48) / 42
  }
  pad.onlostpointercapture = () => {
    stickX = stickZ = 0
  }
  listenRealm('blur', () => {
    keys.clear()
    stickX = stickZ = 0
  })
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return
      if (!state) {
        if (e.code === 'KeyZ' && !e.repeat) start()
        return
      }
      e.stopImmediatePropagation()
      if (e.code === 'Tab' && e.shiftKey) return
      if (e.code === 'Enter' && el.contains(document.activeElement)) return
      e.preventDefault()
      keys.add(e.code)
      if (e.repeat) return
      if (e.code === 'KeyZ') leave()
      else if (e.code === 'KeyR' && state.result) start()
      else if (e.code === 'Tab') cycle(state)
      else if (e.code === 'Space') jump = true
      else if (/^Digit[1-4]$/.test(e.code)) invoke(state, Number(e.code.at(-1)) - 1)
    },
    true,
  )
  const write = (node, text) => {
    if (node.textContent !== text) node.textContent = text
  }
  function frame(dt) {
    if (!state) return null
    const s = state
    const key = (a, b) => Number(keys.has(a) || keys.has(b))
    const x = stickX + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft')
    const z = stickZ + key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp')
    const focus = target(s)
    const theta = Math.atan2(s.player.x - focus.x, s.player.z - focus.z)
    const sn = Math.sin(theta),
      cs = Math.cos(theta)
    advance(s, dt, { x: x * cs + z * sn, z: z * cs - x * sn, jump })
    jump = false
    const wards = s.wards.filter((w) => w.hp).length
    const mark = target(s)
    const locked =
      mark === s.boss ? 'Warden' : (mark.x < 0 ? 'West' : 'East') + ' ward · ' + mark.hp
    for (const [selector, hp, max, label] of [
      ['.health', s.player.hp, 100, 'Locked on ' + locked + (s.shield ? ' · +15 armor' : '')],
      [
        '.opponent',
        s.boss.hp,
        260,
        wards ? wards + ' / 2 wards · ' + wards * 31 + '% guard' : 'Guard broken',
      ],
    ]) {
      const node = get(selector)
      node.querySelector('i').style.width = (hp / max) * 100 + '%'
      write(node.querySelector('b'), Math.ceil(hp) + ' / ' + max)
      write(node.querySelector('small'), label)
    }
    el.style.setProperty('--hurt', s.flash * 2)
    const status = get('.status')
    status.classList.toggle('danger', !!s.warning)
    write(
      status,
      s.result
        ? 'Z · Return to village'
        : s.warning
          ? (s.warning.heavy
              ? 'Quake · Jump'
              : s.warning.dash
                ? 'Rush · Sidestep'
                : 'Bolt · Move') +
            ' · ' +
            (Math.ceil(s.warning.life * 10) / 10).toFixed(1) +
            's'
          : s.cloud
            ? 'Storm charged · 3 Skybolt · ' + s.cloud.toFixed(1) + 's'
            : s.stun
              ? 'Warden stunned'
              : wards
                ? 'Break the wards · 2 then 3'
                : 'WASD to move · Strike the warden',
    )
    Array.from(get('.moves').children).forEach((b, i) => {
      b.disabled = !!s.result || !!s.cast || s.cool[i] > 0
      b.classList.toggle('charged', i === 2 && s.cloud > 0)
      b.style.setProperty('--ready', 1 - s.cool[i] / s.skills[i].cd)
      write(b.querySelector('b'), s.cool[i] ? s.cool[i].toFixed(1) : '')
    })
    get('.result').hidden = !s.result || s.ended < 0.7
    if (s.result) write(get('h2'), s.result)
    return { s, actor, moving: Math.hypot(x, z) }
  }
  return {
    frame,
    get active() {
      return !!state
    },
  }
}
