import { foley } from '../../../../shared/sound.ts'
import { domain, marionettes, mutations, sandWaves, scorpion } from './phantoms.js'

const { sin, cos, min, max, PI, atan2, hypot } = Math
const teal = 0x7cffff, gold = 0xffc161, blood = 0xff5641, rift = 0xcc85ff
const colors = {
  kakashi: 0x78caff, naruto: 0x8dd8fe, gaara: gold, chiyo: teal, sakura: 0xff9ad2, konan: 0xc8c7ff, itachi: 0xff6741,
  bolt: 0x7beeff, thunder: 0x7beeff, mend: 0x86ffba, warp: rift, shear: rift, iron: 0x7e86bf,
  surge: 0x64c9ff, shark: 0x67d7ff, blade: gold, storm: gold, grasp: 0xf992cb, domain: rift,
}
const sounds = {
  bolt: 'zap', thunder: 'thunder', shark: 'whoosh', iron: 'slash', blade: 'slash', mend: 'chime',
  surge: 'splash', swarm: 'whoosh', warp: 'poof', shear: 'slash', wave: 'boom', domain: 'rumble',
}
const height = y => y < -2.1 ? -1.957 : y + 0.061
function warning(k, w, t) {
  const { x, z, r, angle, length, skill } = w
  const v = max(0.01, w.age / w.duration), y = height(w.y)
  if (skill === 'domain') return
  const c = skill === 'mend' ? 0x72ffc4 : blood
  if (w.line) {
    const dx = sin(angle) * length, dz = cos(angle) * length
    k.plane(c, x + dx / 2, y, z + dz / 2, 2 * r, length, angle)
    for (const d of [-1, 1]) {
      const a = x + d * r * cos(angle), b = z - d * r * sin(angle)
      k.beam(c, 0.033, a, y, b, a + dx, y, b + dz)
    }
    k.plane(gold, x + dx * v / 2, y + 0.014, z + dz * v / 2, 2 * r, length * v, angle)
  } else {
    k.band(c, x, y, z, r)
    k.pool(c, x, y - 0.009, z, r)
    k.band(0xffdfab, x, y + 0.012, z, r * v)
  }
  if (skill === 'summon') mutations(k, w, t)
  if (skill === 'thunder' || skill === 'bolt') {
    for (let i = 0; i < 13; i++) {
      const a = 2.4 * i + t, s = r * (1 - 0.68 * v)
      k.spark(teal, x + s * sin(a), y + (i * 0.31 + v * 4.1) % 1.75, z + s * cos(a),
        0.034, 0.291, 0.034, 0, a)
    }
    if (v > 0.71) k.lightning(x + 1, y + 18, z, x, y + 1.6 + 10 * (1 - v), z, t, 0.61)
  }
  if (skill === 'drain' || skill === 'warp') {
    for (let j = 0; j < 4; j++) k.band(rift, x, y + 0.52 * v * j, z, max(0.12, r - j * v))
  }
}

function struck(k, w, v, t) {
  const { x, z, skill, r, angle, length } = w, y = height(w.y)
  const c = colors[skill] ?? 0xff8872
  if (skill === 'thunder' || skill === 'bolt') {
    if (v < 0.61) k.lightning(x - 0.98, y + 19, z, x, y, z, t, 1.38 - v)
    k.flash(x, y + 0.5, z, v, 48, c)
  } else if (w.line) {
    const u = x + sin(angle) * length * v, d = z + cos(angle) * length * v
    const iron = skill === 'iron'
    for (let i = 0; i < 25; i++) {
      const f = i / 25, s = sin(PI * f), r1 = (f * 2 - 1) * r
      const j = u + r1 * cos(angle), a = d - r1 * sin(angle)
      if (iron || skill === 'blade') k.fleck(iron ? 0x282738 : 0xe4aa57,
        j, y + s * 1.5, a, 0.27, 1.75 * s, 0.43, -0.79, angle)
      else k.spark(c, j, y + 1.63 * s, a, 0.086, 0.39, 0.86, 0.31, angle)
    }
    k.band(c, u, y + 0.97, d, r, 0, angle, 1.52)
  } else {
    k.flash(x, y + 0.96, z, v, 37, c)
    k.band(c, x, y + 0.41 * v, z, min(r, 7) * (v + 0.09))
    for (let i = 0; i < 22; i++) {
      const a = i * PI / 11
      const f = min(r, 8) * (0.32 + 0.68 * v)
      k.spark(c, x + sin(a) * f, y + sin(v * PI) * 1.42, z + cos(a) * f, 0.09, 0.86 * (1 - v), 0.15, -0.83, a)
    }
  }
}

// Marks are inside the tested battlefield at every level. The protected
// pair remain at the tower entrance during the last lightning attack.
function companion(id, p) {
  const i = p.actors.indexOf(id), center = p.center
  let x = center.x + (i % 2 ? -1 : 1) * (i < 2 ? 4.51 : 5.98)
  let z = center.z + (i < 2 ? 1.48 : -2.86)
  if (p.id === 'lightning' && i >= 3) {
    x = 259.93
    z = i === 3 ? 66.08 : 67.89
  }
  if (id === 'jiraiya' && p.id === 'extraction') {
    x = 85.6
    z = 194
  }
  return { x, z, y: center.y }
}
function volley(k, id, origin, target, v, t) {
  const { x, y, z } = origin, c = colors[id] ?? gold
  for (let i = 0; i < 3; i++) {
    const u = max(0, min(1, v * 1.72 - 0.074 * i))
    const dx = (target.x - x) * u, dz = (target.z - z) * u
    const h = 1.21 + (0.32 * i + 0.52) * sin(u * PI)
    if (id === 'kakashi') {
      if (v < 0.68) k.lightning(x, y + 1.21, z, x + dx, y + h, z + dz, t + i, 0.33)
    } else if (v < 0.85) {
      k.ray(c, 0.072, x, y + 1.23, z, x + dx, y + h, z + dz)
      k.spark(c, x + dx, y + h, z + dz, 0.18, 0.24, 0.18)
    }
  }
  if (v > 0.53) k.flash(target.x, target.y + 1.23, target.z, (v - 0.53) / 0.47, 26, c)
}

export function paper(k, x, y, z, t, spread = 1) {
  for (let j = 0; j < 58; j++) {
    const a = t * 3.51 + j * 0.63, s = (0.68 + 0.12 * sin(j * 13.33 + t)) * spread
    k.box(j % 3 ? 0xf0e7ef : 0xc0d0e8, x + s * sin(a), y + (t * 0.57 + j * 0.38) % 2, z + s * cos(a),
      0.26, 0.11, 0.009, sin(j + t), a, j * 1.92 + t)
  }
}

export function performanceOf(k, actors, damaged, floor) {
  const bursts = []
  let t = 0
  function signal(event, data) {
    if (event === 'damage') damaged(data)
    if (event === 'phase') bursts.length = 0
    if (event === 'attack' || event === 'hit' || event === 'ally' || event === 'clash')
      bursts.push({ event, data, at: t })
    if (event === 'attack') foley(sounds[data.skill] ?? 'punch', { gain: 0.57 })
    else if (event === 'damage') foley('punch')
    else if (event === 'ally') foley(data.id === 'kakashi' ? 'zap' : 'gather', { gain: 0.56 })
    else if (event === 'interrupt' || event === 'ready') foley('chime')
    else if (event === 'body') foley('poof', { gain: 0.57 })
    else if (event === 'change') foley('rumble')
  }
  function draw(dt, p, player, age) {
    t = age
    const b = p.center, y = height(b.y)
    const target = p.exposed ?? (p.focus?.hp ? p.focus : p.targets.find(f => f.hp) ?? p.targets[0])
    if (p.rule === 'wave') marionettes(k, b, p.age, target)
    if (p.rule === 'domain') domain(k, b, age, target.wind)
    if (['water','shelter','contain','clash'].includes(p.rule)) sandWaves(k, b, age, 10.61, p.rule !== 'water')
    if (p.rule === 'dome') {
      k.dome(b.x, b.y, b.z, min(20.1, 6.1 + p.age * 8.52), 0x49bfe5, 0.17, 15)
      for (let i = 0; i < 135; i++) {
        const a = i * 5.73 + age * 0.51, r = 2 + i % 15
        k.spark(0x7cddff, b.x + sin(a) * r, b.y + ((i * 0.41 + age * 0.6) % 7),
          b.z + cos(a) * r, 0.039, 0.083, 0.039)
      }
    }
    if (p.rule === 'conduct' || p.rule === 'thunder') {
      for (const s of [-1, 1]) {
        const z = s < 0 ? 62.8 : 95
        k.sigil(278, y, z, 2.41, p.open ? teal : rift, t)
        if (p.open) k.lightning(278, y, z, target.x, y + 1.12, target.z, t, 0.43)
      }
    }
    for (const id of p.actors) {
      if (id === 'itachi' && p.id === 'kisame' && (p.rule !== 'dome' || p.age < 1.6)) continue
      const a = companion(id, p)
      const assist = bursts.find(o => o.event === 'ally' && o.data.id === id)
      const action = assist ? min(1, (t - assist.at) * 1.09) : 0
      const wind = sin(PI * action)
      const watching = (id === 'jiraiya' || id === 'nagato-hurt')
      actors.pose(id, dt, a.x, a.y, a.z, atan2(target.x - a.x, target.z - a.z), {
        wind, focus: !watching, age, injured: id === 'jiraiya', brace: watching ? 0 : 0.39,
        speaking: id === 'itachi' && p.rule === 'dome' && p.age > 2.2 && p.age < 4.4,
      })
    }
    for (const e of p.targets) {
      if (e.hp <= 0 && !p.ready) continue
      const active = e === target
      const phased = (p.rule === 'shear' || p.rule === 'counter') && !p.open
      const hover = e.id === 'enel' && !p.open ? 0.53 + sin(age * 2.54) * 0.18 : 0
      if (p.rule === 'burrow') {
        e.y = floor(e.x, e.z, e.y)
        scorpion(k, e.x, e.y, e.z, e.turn, t, e.wind)
        k.band(active ? gold : blood, e.x, e.y + 0.067, e.z, 0.87)
        continue
      }
      actors.pose(e.id, dt, e.x, e.y, e.z, e.turn, { age, speed: e.run, wind: e.wind,
        hurt: p.ready ? 0.23 : e.hurt, hit: e.hit, focus: !p.ready, lift: hover,
        injured: p.ready, speaking: e.id === 'kisame' && p.rule === 'dome' && p.age < 6.58 && (p.age < 2.2 || p.age > 4.4) })
      const c = p.ready || (active && (p.open || p.mark)) ? teal : gold
      if (active || p.id === 'paths') {
        k.band(c, e.x, y, e.z, active ? 0.91 : 0.59)
        if (active) k.lit(c, e.x, y + (actors.get(e.id).eye ?? 1.5) + 0.73 + hover + 0.09 * sin(age * 3.5),
          e.z, 0.138, 0.138, 0.138, PI / 4, -age, PI / 4)
      }
      if (p.ready) k.sigil(e.x, y + 0.03, e.z, 1.46, teal, t)
      if (p.rule === 'water' && p.open) {
        k.pool(0x8acbff, e.x, y + 0.007, e.z, 1.98)
        for (let i = 0; i < 4; i++) k.band(teal, e.x, y + i * 0.31, e.z, 0.87 + 0.28 * cos(age * 4.1 - i))
      }
      if (p.id === 'puppets' && p.rule !== 'wave') {
        const chiyo = companion('chiyo', p)
        for (let i = -2; i <= 2; i++) k.beam(0x9afaff, 0.008, chiyo.x + 0.1 * i, y + 1.07, chiyo.z, e.x + 0.22 * i, y + 0.9 + 0.18 * i, e.z)
      }
      if (p.mark) {
        for (let i = 0; i < 3; i++) k.band(teal, e.x, y + 1.09, e.z, 0.65, i + 0.6 * age, age + i * 2)
      }
      if (phased) k.portal(e.x - 0.63 * sin(e.turn), y + 1.05, e.z - 0.63 * cos(e.turn), 1.36, e.turn)
      else if (p.rule === 'shear' || p.rule === 'counter') paper(k, e.x, y, e.z, age)
      if (p.id === 'paths' && e.hp > 0) {
        const dx = e.x - player.x, dz = e.z - player.z, d = max(0.01, hypot(dx, dz))
        const len = 0.41 * e.hp / e.max, h = y + 2.07
        k.beam(e.id === 'preta' ? 0xffcf60 : 0xfc9891, 0.026, e.x + dz / d * len, h, e.z - dx / d * len,
          e.x - dz / d * len, h, e.z + dx / d * len)
      }
    }
    for (const w of p.warnings) if (!w.canceled) warning(k, w, t)
    for (let i = bursts.length - 1; i >= 0; i--) {
      const { event, data, at } = bursts[i]
      const v = max(0, t - at) * (event === 'ally' ? 1.06 : 1.97)
      if (v >= 1) { bursts.splice(i, 1); continue }
      if (event === 'attack') struck(k, data, v, t)
      if (event === 'hit') k.flash(data.x, y + 1.16, data.z, v, 17, gold)
      if (event === 'ally') volley(k, data.id, companion(data.id, p), data.target, v, t)
      if (event === 'clash') for (const foe of p.targets)
        if (foe !== data) volley(k, foe.id, foe, data, v, t)
    }
  }
  return { draw, signal }
}
