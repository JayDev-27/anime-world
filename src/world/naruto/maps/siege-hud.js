import { clickAttack } from '../../../entry/click.js'
import { glyphs, powerKeys, powerOf, recover, skill } from '../../../entry/skills.js'
import { dress, isTouch, plain, stick } from '../../../entry/touch.js'
import { listenRealm } from '../../../shared/realm-life.js'
import { kitFor } from '../../../shared/combat/kits.js'
import { advance, cycle, duel, invoke, target } from '../character/duel.js'

export function siegeHUD(follow) {
  const el = document.createElement('div'),
    entry = skill('L', 'Duel', glyphs.blades, '#ff9a6b')
  entry.id = 'challenge'
  entry.classList.add('small')
  entry.title = 'Challenge the Ember Warden (L)'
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
    '</div><button class="exit">Leave <kbd>L</kbd></button><div class="moves skills kit"></div><div class="extra"><button>Target <kbd>Tab</kbd></button><button>Jump <kbd>Space</kbd></button></div><div class="status"></div><div class="result" hidden><h2></h2><button>Rematch <kbd>R</kbd></button></div>'
  document.body.append(el)
  const get = (q) => el.querySelector(q)
  const keys = new Set()
  let state,
    jump = false,
    actor,
    arts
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
    state = duel(follow.fighter())
    document.activeElement?.blur()
    keys.clear()
    jump = false
    el.hidden = false
    get('.health span').textContent = actor.name
    get('.opponent span').textContent = 'Ember Warden'
    get('.result').hidden = true
    arts = kitFor(follow.fighter())
    get('.moves').replaceChildren(
      ...state.skills.map((a, i) => {
        const { name, icon, color } = arts[i]
        const b = skill(powerKeys[i], name, icon, color)
        b.title = [
          'Form technique',
          'Creates a storm cloud',
          'Consumes a cloud to strike both wards',
          'Summon a guardian to smash both wards',
          'Breakthrough against the locked target',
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
  const [aim, hop] = el.querySelectorAll('.extra button')
  dress(aim, 'target')
  dress(hop, 'jump', 'jump')
  clickAttack(document.querySelector('body > canvas'), () => state && invoke(state, 0), {
    engaged: () => !!state,
  })
  listenRealm('blur', () => {
    keys.clear()
  })
  listenRealm('keyup', (e) => keys.delete(e.code))
  listenRealm(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return
      if (!state) {
        if (e.code === 'KeyL' && !e.repeat) start()
        return
      }
      e.stopImmediatePropagation()
      if (e.code === 'Tab' && e.shiftKey) return
      if (e.code === 'Enter' && el.contains(document.activeElement)) return
      e.preventDefault()
      keys.add(e.code)
      if (e.repeat) return
      if (e.code === 'KeyL') leave()
      else if (e.code === 'KeyR' && state.result) start()
      else if (e.code === 'Tab') cycle(state)
      else if (e.code === 'Space') jump = true
      else if (powerOf(e.code) in state.skills) invoke(state, powerOf(e.code))
      else if (/^Digit[1-5]$/.test(e.code)) invoke(state, Number(e.code.at(-1)) - 1)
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
    const x = stick.x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft')
    const z = -stick.y + key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp')
    const focus = target(s)
    const theta = s.viewYaw ?? Math.atan2(s.player.x - focus.x, s.player.z - focus.z)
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
        ? plain('L · Return to village')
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
            ? 'Storm charged · ' + (isTouch() ? '' : powerKeys[2] + ' ') + arts[2].name + ' · ' + s.cloud.toFixed(1) + 's'
            : s.stun
              ? 'Warden stunned'
              : wards
                ? 'Break the wards · ' +
                  [1, 2].map((i) => (isTouch() ? arts[i].name : powerKeys[i])).join(' then ')
                : (isTouch() ? '' : 'WASD to move · ') + 'Strike the warden',
    )
    Array.from(get('.moves').children).forEach((b, i) => {
      b.classList.toggle('charged', i === 2 && s.cloud > 0)
      recover(
        b,
        1 - s.cool[i] / s.skills[i].cd,
        s.cool[i] ? s.cool[i].toFixed(1) : '',
        !!s.result || !!s.cast || s.cool[i] > 0,
      )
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
