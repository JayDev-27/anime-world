import { Vector3, MathUtils } from 'three/webgpu'
import { foley } from '../../shared/sound.ts'
import { preferences } from '../../entry/settings.js'
import { paper } from '../../world/naruto/maps/canon/clash.js'
import { sandWaves } from '../../world/naruto/maps/canon/phantoms.js'
import { lines, blocking, speaking } from './blocking.js'

const { PI, cos, sin, min, max, abs, atan2 } = Math
const ease = MathUtils.smoothstep
const sounds = {
  breach: 'chime', runner: 'whoosh', storm: 'rumble', clash: 'boom', dust: 'poof', water: 'splash',
  fall: 'boom', shield: 'rumble', learn: 'chime', send: 'gather', shukaku: 'rumble', soul: 'crystal',
  lunge: 'slash', fracture: 'zap', rift: 'gather', eye: 'chime', ring: 'crystal', vanish: 'poof',
  bump: 'punch', tide: 'splash', push: 'boom', bind: 'poof', theft: 'slash', shatter: 'crystal',
  paper: 'whoosh', 'storm-god': 'thunder', thunder: 'thunder', quake: 'rumble', rescue: 'whoosh',
}

export function caption(id, line, slot) {
  const [name, words, cue] = lines[id][line]
  let text = words
  if (slot === 'female') text = words.replace('accompany him.', 'accompany her.').replace('about me, boy.', 'about me, girl.')
  return { name: name.replace('MC', slot === 'female' ? 'Anya' : 'Alex'), words: text, cue }
}

// Dialogue alternates oblique singles with shots of the action. Choose the
// clear shoulder once per cut, so a passing sleeve cannot flip the camera.
export function director(k, actors, camera, obstructed) {
  const to = new Vector3(), from = new Vector3(), probe = new Vector3()
  let previous, turn
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function single(focus, index, b, t, steady) {
    const { actor } = actors.get(focus)
    const face = actors.face(focus)
    const shotSize = index % 4 === 1 ? 1.09 : index % 4 === 3 ? 1.31 : 1.68
    const dist = (shotSize + 0.14 * ease(t, 0, 4)) * max(1, 0.72 / camera.aspect)
    const bias = index % 2 ? 1 : -1
    to.copy(face)
    to.y -= 0.093 * shotSize
    const yaw = actor.rotation.y
    if (turn === undefined) {
      let cheapest = Infinity
      for (const a of [0.34, -0.31, 0.09, 0.54, -0.53, 0.8, -0.8]) {
        const u = yaw + a * bias
        probe.set(to.x + dist * sin(u), to.y + 0.127, to.z + dist * cos(u))
        const score = actors.obstruction(probe, to, focus) * 4 + abs(a - 0.34) * 0.13 +
          (obstructed(probe.x, probe.z, b.y) ? 12 : 0)
        if (score < cheapest) {
          cheapest = score
          turn = u
        }
      }
    }
    const a = turn + (steady ? 0 : 0.056 * sin(t * 0.72) * bias)
    from.set(to.x + dist * sin(a), to.y + (index % 3 === 0 ? 0.04 : 0.18), to.z + dist * cos(a))
    const negative = 0.166 * min(camera.aspect, 1.7) * shotSize * bias
    to.x += cos(a) * negative
    to.z -= sin(a) * negative
  }
  function wide(b, cameraOffset, focus = [0, 1.2, 0]) {
    const [x, y, z] = cameraOffset
    const r = camera.aspect < 1 ? min(1.38, 1.05 / camera.aspect) : 1
    to.set(b.x + focus[0], b.y + focus[1], b.z + focus[2])
    from.set(b.x + x * r, b.y + y, b.z + z * r)
  }
  function shoot(id, b, index, t, age, speaker, cue) {
    const steady = preferences.steady || reduced.matches
    const a = steady ? 1.5 : t, step = ease(a, 0, 3.51)
    const hero = actors.get(speaker)
    const send = cue === 'send'
    const key = id + '-' + index
    if (key !== previous) {
      previous = key
      turn = undefined
      if (sounds[cue]) foley(sounds[cue], { gain: cue === 'bump' ? 0.34 : 0.75 })
    }
    if (cue === 'breach') wide(b, [-4.66 + 1.47 * step, 2.91, 7.71], [0, 1.72, -2])
    else if (cue === 'storm') wide(b, [1.12, 2.04 + step * 1.67, 6.15], [0, 3.92, -4])
    else if (cue === 'clash' || cue === 'dust') wide(b, [-2.46 + 0.51 * step, 1.52, 2.06], [0.21, 1.31, -2.38])
    else if (cue === 'duo') wide(b, [-0.16, 1.03, 1.94 - step * 1.06], [0, 1.38, -2.14])
    else if (cue === 'fall' && t < 2.38) wide(b, [4.21, 4.76 - 2.41 * step, 9.41], [0, 15 - 9.13 * step, -24.87])
    else if (cue === 'shield') wide(b, [-0.03, 2.06, 4.18], [-3.11, 1.42, 0.36])
    else if (cue === 'eye') single('kakashi', 1, b, a, steady)
    else if (cue === 'lunge' || cue === 'fracture') wide(b, [-2.42, 1.16, 1.08], [0, 1.17, -1.54])
    else if (cue === 'rift' && id === 'ghost' || cue === 'vanish' && id === 'ghost')
      wide(b, [1.81, 1.66, 2.41], [0, 1.36, -2])
    else if (cue === 'aid') wide(b, [-6.12, 2.56, 4.41], [-1.91, 1.17, 0])
    else if (cue === 'bump') wide(b, [1.78, 1.49, -0.14], [0, 1.36, 0.16])
    else if (cue === 'farewell') wide(b, [1.5 + step, 1.55 + 1.48 * step, -3.21], [0, 1.44, 2])
    else if (cue === 'quay') wide(b, [1.81 - 1.33 * step, 4.39 - 1.44 * step, 8.01], [0, 13.5, -57])
    else if (cue === 'tide') wide(b, [-1.92, 1.01, 4.97], [0, 1.58, -2.1])
    else if (cue === 'push') wide(b, [1.83, 2.29, 6.58], [0, 1.11, -1.37])
    else if (['bind', 'theft'].includes(cue)) wide(b, [-0.71 + step, 1.77, 0.82], [0, 1.12, -1.68])
    else if (cue === 'shatter') wide(b, [0.56, 1.53, -0.76], [-0.18, 1.53, -2.13])
    else if (cue === 'rift' && id === 'portal' || cue === 'storm-god')
      wide(b, [-0.72, 1.46, 6.52], [0.72, 6.38 - (cue === 'storm-god' ? step * 3.71 : 0), -2.56])
    else if (cue === 'refuge' || cue === 'quake' && id === 'summons')
      wide(b, [4.66, 3.74, 3.51], [-24, cue === 'refuge' ? 6.84 : 20.83, -9.81])
    else if (id === 'escape' && ['rift', 'vanish'].includes(cue)) wide(b, [3.62, 1.66, 0.65], [7.33, 1.33, -0.17])
    else if (cue === 'horizon') wide(b, [-2.74, 1.63, 0.61], [6, 1.74, 1.62])
    else if (send) wide(b, [1.69, 1.72, 2.65], [0, 1.52, -2.02])
    else if (cue === 'ring' && id !== 'summons') {
      const id = actors.get('tobi')?.actor.visible ? 'tobi' : 'obito'
      const p = actors.get(id).actor
      const angle = p.rotation.y
      to.copy(p.position)
      to.add(new Vector3(0.3 * cos(angle) + 0.36 * sin(angle), 1.07, 0.36 * cos(angle) - 0.3 * sin(angle)))
      from.set(to.x + 0.81 * sin(angle + 0.46), to.y + 0.22, to.z + 0.81 * cos(angle + 0.46))
    } else if (index === 0 && ['road', 'strategy'].includes(id))
      wide(b, [5.41 - 0.66 * step, 2.83, 3.39], [0, 1.19, 0])
    else if (index === 0 && ['peace', 'ambush', 'pain', 'intercept', 'dawn'].includes(id))
      wide(b, [3.22, 2.12, 5.83 - step], [-0.4, 1.32, -1.07])
    else if (hero?.actor.visible) single(speaker, index, b, a, steady)
    else wide(b, [2.2, 1.87, 5.26])
    if (!steady && ['quake','fall','shatter','thunder','storm-god'].includes(cue)) {
      const r = (1 - ease(t, 0.08, 1.51)) * 0.071
      from.x += r * sin(age * 62.31)
      from.y += r * sin(age * 53.41)
    }
    camera.position.copy(from)
    camera.lookAt(to)
    camera.updateMatrixWorld()
  }

  function take(id, b, line, t, age, dt) {
    const [name, words, cue] = lines[id][line]
    const speaker = speaking(id, name, line, t)
    const focus = !name.includes('thinking') && name !== 'Sage' && name !== 'Dimensional Recall'
    const talk = focus && t < min(5.87, 0.48 + words.length * 0.041)
    const mark = blocking[id].find(row => row[0] === speaker)
    const send = cue === 'send'
    const vanish = cue === 'vanish'
    const fleeing = vanish || cue === 'sand-fade'
    const recall = send || fleeing
    const pull = recall ? ease(t, 0.14, 1.48) : 0
    const betrayal = id === 'betrayal', first = id === 'storm', mask = id === 'mask'
    const theft = line > 1 || line === 1 && t > 0.39
    const reveal = line > 0 || t >= 0.25
    const push = cue === 'bump' ? ease(t, 0.15, 0.68) * (1 - ease(t, 0.96, 1.63)) : 0
    for (const [actor, x, z, angle] of blocking[id]) {
      if (actor === 'baki' && line < 8 || mask && actor === (reveal ? 'tobi' : 'obito')) continue
      if (betrayal && actor === (theft ? 'nagato' : 'nagato-hurt')) continue
      let u = x, v = z, yaw = angle, scale = 1, lift = 0, speed = 0, reach = 0, wind = 0
      if (first && !['gaara', 'crocodile'].includes(actor)) {
        v += 3.32 * (1 - ease(age, 0.14, 2.73))
        speed = age < 2.62 ? 2.16 : 0
      }
      if (actor === 'baki') {
        u -= 1.91 * (1 - ease(t, 0, 0.86))
        speed = t < 0.85 ? 3.5 : 0
      }
      if (id === 'duo' && ['sasori', 'mahito-coat'].includes(actor)) {
        v -= 2.17 * (1 - ease(age, 0, 2.04))
        speed = age < 2.01 ? 1.82 : 0
      }
      if (first && actor === 'crocodile' && ['clash', 'dust'].includes(cue)) wind = 0.84
      if (first && actor === 'gaara' || actor === 'kakashi' && cue === 'water' ||
          actor === 'gaara' && cue === 'shield') wind = 0.76
      if (actor === 'naruto' && cue === 'dust') {
        u += 0.8 * ease(t, 0, 0.64)
        v -= 5.12 * ease(t, 0, 0.64)
        reach = 1
        speed = 6
      }
      if (cue === 'bump' && ['mc', 'naruto'].includes(actor)) {
        reach = push
        v += actor === 'mc' ? -0.074 * push : 0.074 * push
        u += actor === 'mc' ? -0.19 * push : 0.19 * push
      }
      if (cue === 'farewell' && (actor === 'kakashi' || actor === 'mc')) {
        yaw += (0 - yaw) * ease(t, 0, 0.53)
        v += 4.31 * ease(t, 0.31, 3.63)
        speed = t > 0.36 && t < 3.61 ? 2.14 : 0
      }
      if (cue === 'lunge' && actor === 'mc') {
        v -= 1.93 * ease(t, 0, 0.81)
        reach = 0.82
      }
      if (id === 'future' && actor === 'sakura') {
        u = -4.52; v = 1.29; yaw = -3.13; reach = 0.91
      }
      if (betrayal && actor === 'black-zetsu') wind = 0.76
      if (betrayal && actor === 'tobi' && line === 1) reach = 1
      if (id === 'ghost' && actor === 'tobi') {
        scale = ease(age, 0, 0.69)
        if (line > 8) reach = 0.88
      }
      if (id === 'summons' && actor === 'enel') {
        lift = 0.68 + 7.2 * (1 - ease(age, 0.18, 3.51)) + 0.1 * sin(age * 2.33)
        wind = line >= 3 ? 0.94 : 0
      }
      if (cue === 'ring' && (actor === 'tobi' || actor === 'obito')) reach = 0.85
      if (cue === 'paper' && actor === 'konan') wind = 0.82
      if (recall && (send && actor === speaker || vanish && ['obito', 'black-zetsu', 'tobi', 'sasori-core'].includes(actor) ||
        cue === 'sand-fade' && actor === 'crocodile')) {
        scale = 1 - pull
        yaw += pull * PI * 2.31
        if (id === 'escape') u += 1.44 * pull
        else v -= 0.79 * pull
        lift = pull * 1.26
      }
      const turn = mark ? atan2(mark[1] - x, mark[2] - z) - angle : 0
      const gaze = speaker === actor ? 0.013 * sin(t * 4.14) : atan2(sin(turn), cos(turn)) * 0.43
      const hurt = actor === 'jiraiya' && id !== 'aftermath' || actor === 'resident-sumi' ||
        actor === 'obito' && ['portal','summons','escape'].includes(id)
      actors.pose(actor, dt, b.x + u, b.y, b.z + v, yaw, { age, speed, scale, lift, gaze, hand: reach, wind,
        speaking: speaker === actor && talk, focus: speaker === actor && talk && words.includes('!'), injured: hurt })
    }
    const { x, y, z } = b
    if (first || id === 'retreat' || id === 'breach' || id === 'lesson')
      sandWaves(k, b, age, id === 'breach' ? 15 : 12, id === 'breach' && line >= 5)
    if (cue === 'water') {
      for (let i = 0; i < 27; i++) {
        const a = i * 0.37 + t * 4.81, d = 0.048 * i
        k.spark(0x96dcff, x + 1.87 + cos(a) * d, y + 1.1 + sin(a) * d, z - 3.03 + sin(i) * 0.46, 0.075, 0.34, 0.086, a)
      }
    }
    if (cue === 'learn' || cue === 'soul') {
      const p = actors.get('mc').actor.position
      k.sigil(p.x, y + 0.044, p.z, 1.08, 0x7bffed, t)
      k.flash(p.x, p.y + 1.01, p.z, (t * 0.28) % 1, 21, 0x7bffed)
    }
    if (cue === 'shukaku' || cue === 'shield') {
      const p = actors.get('gaara').actor.position
      k.dome(p.x, y, p.z, cue === 'shield' ? 2.29 : 1.17, 0xffcf83, 0.22, 2.29)
    }
    if (id === 'ghost' || cue === 'fracture' || send || vanish) {
      const expand = (1 - ease(t, 1.39, 2.04))
      const size = (recall ? expand : 1) * 1.74 * (id === 'ghost' ? ease(age, 0, 0.62) : ease(t, 0, 0.41))
      if (id === 'escape') k.portal(x + 8.6, y + 1.21, z, size, PI / 2)
      else k.portal(x - 0.06, y + 1.28, z - 2.93, size, 0, send ? 0x55fff4 : 0xcc87ff)
      if (send) k.flash(x, y + 1.31, z - 1.87, min(1, t * 0.43), 56, 0x6cfff5)
    }
    if (cue === 'eye') {
      const eye = actors.face('kakashi')
      const a = actors.get('kakashi').actor.rotation.y
      k.glowAt(0xff3129, eye.x + cos(a) * 0.035 + sin(a) * 0.037, eye.y - 0.019,
        eye.z - sin(a) * 0.035 + cos(a) * 0.037, 0.023, 0.011, 0.019)
    }
    if (cue === 'ring') {
      const o = actors.get('tobi')?.actor.visible ? actors.get('tobi') : actors.get('obito')
      const p = o.actor.position, a = o.actor.rotation.y
      const u = p.x + 0.3 * cos(a) + 0.36 * sin(a), w = p.z + 0.36 * cos(a) - 0.3 * sin(a)
      k.hoop(0xffbd56, u, y + 1.07, w, 0.052, 0.38, a + t)
      k.band(0xffdb87, u, y + 1.07, w, 0.073, 0.14, a - t)
      k.glowAt(0xffcb67, u, y + 1.07, w, 0.044, 0.044, 0.044)
    }
    if (cue === 'tide' || cue === 'push') k.band(0xa9efff, x, (y < -2 ? -1.95 : y + 0.13), z - 1.7, 0.3 + 4.6 * (t % 2))
    if (cue === 'paper') paper(k, x - 0.18, y, z - 2.13, t, 1.5)
    if (cue === 'shatter' && t > 0.23) {
      const v = min(1, t - 0.23)
      for (let i = 0; i < 21; i++) {
        const a = 2.39 * i
        k.fleck(i % 2 ? 0xb85624 : 0xe5823f, x - 0.18 + v * 1.08 * sin(a),
          y + 1.57 + cos(a) * v - 2.92 * v * v, z - 1.98 + v * (0.22 + sin(i) * 0.23),
          0.043, 0.082, 0.017, a, t * 3.1 + i)
      }
    }
    if (id === 'betrayal' && line <= 2) {
      for (const s of [-1, 1]) k.shaft(0x13121b, 0.079, x - 0.47, y + 1.46, z - 2.22,
        x + s * 0.21, y + 0.87, z - 1.63)
      if (cue === 'theft' && t >= 0.36 && t < 1.2) k.flash(x + 0.08, y + 1.14, z - 1.85, (t - 0.36) / 0.84, 13, 0xbe9adb)
    }
    if (id === 'portal' && cue === 'rift' || id === 'summons') {
      const size = 7.1 * (id === 'portal' ? ease(t, 0, 1.64) : 1 - ease(age, 3, 6))
      k.portal(x + 1.76, y + 9.64, z - 3.38, size, 0, 0x8ad7ff, PI / 2)
      if (id === 'summons') {
        k.lightning(x + 4.83, y + 23, z, x - 18, y + 12, z - 13.74, t, 1.46)
        if (line >= 3) k.glowAt(0x70ceff, x + 1.76, y + 11, z - 3.38, 4, 4, 4)
      }
    }
    shoot(id, b, line, t, age, speaker, cue)
  }
  return { take }
}
