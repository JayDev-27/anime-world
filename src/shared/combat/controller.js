import { MathUtils, Vector3 } from 'three'
import { identity } from '../cast/forms.js'
import { changeForm as swapCharacterForm } from '../wayfarer.js'
import { mounted } from '../cast/anchors.js'
import { awakeningClock } from './awakenings.js'
import { awakeningLook } from './awakening-look.js'
import { awakeningControl } from '../../entry/awakening.js'
import { fighterFraming } from './framing.js'
import { powerOf, recover, skill } from '../../entry/skills.js'
import { clickAttack } from '../../entry/click.js'
import { preferences } from '../../entry/settings.js'
import { activeAlly, onParty, party } from '../allies.js'
import { travelerSlot } from '../realm-gate.js'
import { listenRealm, onRealmExit } from '../realm-life.js'
import { foley } from '../sound.ts'
import { attackKeys, kitFor, moveOf } from './kits.js'
import { lengthOf, strike } from './poses.js'
import { bones, stage } from './stage.js'

const early = new Set(['gather', 'birds', 'chime', 'poof', 'rumble'])

// The same attacks in every realm. A realm calls three functions a frame:
//   move()  before it moves the traveler
//   pose()  after its own animation
//   lens()  after its own camera
//
//   open(x, z, y)     can a body stand here
//   floor(x, z, y)    height of the ground
//   aim(range, yaw)   something worth hitting, as { x, y, z }, or nothing
//   land(attack, point, slot)   what the hit does in this realm
export function combat(scene, { open = () => true, floor, aim, land, awakenKey = 'Y' } = {}) {
  const fx = stage(scene, true, preferences)
  const bar = document.createElement('div')
  bar.className = 'skills kit'
  bar.hidden = true
  document.body.append(bar)
  let id,
    kit,
    buttons = [],
    ready = [],
    now = 0,
    want = -1,
    asked = 0,
    combo = 0,
    lastQuick = -9,
    cast = null,
    pushed = 0,
    lensFov = null,
    spun = 0,
    hidden = false
  const rested = new Map()
  const form = awakeningClock({ timed: false })
  const look = awakeningLook()
  const dial = awakeningControl(form, activate, awakenKey, bar, swapCharacterForm)
  const seconds = () => performance.now() / 1000
  const committed = () => !!cast && !cast.run.fell
  function activate(n) {
    if (form.request(n, seconds(), committed())) changeForm()
  }
  function changeForm() {
    look.clear()
    want = -1
    combo = 0
    // Cooldowns stay on their five slots, even across a manual release.
    kit = kitFor(id, form.active)
    showKit()
    dial.changed()
  }
  const at = new Vector3(),
    to = new Vector3()

  function wear(next) {
    if (id === next) return
    // A cooldown stays with the character it belongs to.
    if (id) {
      rested.set(identity(id), { ready, left: now })
      // Do not transfer a queued attack or a travelling effect to the new body.
      want = -1
      undo()
      stop()
    }
    look.clear()
    id = next
    form.wear(id)
    dial.display()
    kit = kitFor(id)
    const old = rested.get(identity(id))
    ready = old ? old.ready.map((n) => Math.max(0, n - (now - old.left))) : kit.map(() => 0)
    combo = 0
    showKit()
  }
  function showKit() {
    bar.dataset.hero = id
    bar.dataset.form = form.active?.id ?? 'base'
    buttons = kit.map((a, i) => {
      const b = skill(attackKeys[i], a.name, a.icon, a.color)
      b.dataset.attack = a.id
      b.title = `${a.name} (${attackKeys[i]})\n${a.note}`
      b.setAttribute('aria-label', `${a.name}. ${a.note}`)
      // A thumb wants the attack on contact, not when it lifts.
      b.onpointerdown = (e) => {
        if (e.pointerType === 'touch') ask(i)
      }
      b.onclick = (e) => {
        if (e.pointerType !== 'touch') ask(i)
        b.blur()
      }
      return b
    })
    bar.replaceChildren(...buttons, dial.element)
  }
  const chosen = () => activeAlly() ?? travelerSlot()
  const prepare = () => fx.warm(party())
  wear(chosen())
  prepare()
  onParty(() => {
    wear(chosen())
    prepare()
  })
  onRealmExit(() => {
    look.clear()
    bar.remove()
  })

  function ask(slot) {
    if (bar.hidden) return
    want = slot
    asked = now
  }
  const busy = (e) =>
    bar.hidden || e.ctrlKey || e.altKey || e.metaKey || !!document.querySelector('dialog[open]')
  listenRealm('keydown', (e) => {
    if (busy(e) || e.target?.matches?.('input, textarea, select')) return
    const slot = powerOf(e.code)
    if (slot > 0 && !e.repeat) ask(slot)
  })
  // Holding the button keeps the combo going.
  const mouse = clickAttack(document.querySelector('body > canvas'), () => ask(0))

  function reach(x, y, z, yaw, attack) {
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    const found = aim?.(attack.range, yaw)
    const goal = found
      ? Math.hypot(found.x - x, found.z - z)
      : Math.min(attack.range * 0.6, attack.range > 15 ? 12 : 9)
    if (found) return { yaw: Math.atan2(found.x - x, found.z - z), x: found.x, z: found.z, found }
    let d = 1,
      height = y
    while (d < goal) {
      const u = x + dx * (d + 0.4),
        v = z + dz * (d + 0.4)
      const next = floor(u, v, height)
      if (!open(u, v, height) || Math.abs(next - height) > 0.9) break
      height = next
      d += 0.4
    }
    return { yaw, x: x + dx * d, z: z + dz * d }
  }
  function begin(slot, p) {
    const attack = kit[slot]
    const step = slot ? 0 : combo % attack.move.length
    // The camera looks along (-sin, -cos).
    let facing = p.yaw + Math.PI
    at.set(p.x, p.y, p.z)
    const goal = reach(p.x, p.y, p.z, facing, attack)
    facing = goal.yaw
    const near = attack.fly ? null : (attack.dash ?? 0) + (attack.reach ?? 1.1)
    if (near !== null) to.set(p.x + Math.sin(facing) * near, p.y, p.z + Math.cos(facing) * near)
    else to.set(goal.x, floor(goal.x, goal.z, p.y), goal.z)
    const run = fx.play(attack, { from: at, to, yaw: facing, step, floor })
    const move = moveOf(attack, step)
    cast = {
      slot,
      attack,
      run,
      move,
      yaw: facing,
      whole: lengthOf(move),
      lock: attack.form ? run.end - 0.14 : run.hit + (slot ? 0.28 : 0.1),
      left: attack.dash ?? 0,
      // Stop short of the enemy in front.
      room: goal.found ? Math.hypot(goal.x - p.x, goal.z - p.z) - 1.1 : Infinity,
      goal,
    }
    ready[slot] = attack.cool
    if (slot) combo = 0
    else {
      combo++
      lastQuick = now
    }
    cast.sung = 0
    sing(0)
  }
  function sing(age) {
    const { attack, run } = cast
    const [first, second] = attack.sound
    const start = early.has(first) || !attack.fly ? 0 : run.wind
    if (cast.sung === 0 && age >= start) {
      foley(first)
      cast.sung = 1
    }
    if (cast.sung === 1 && age >= run.hit) {
      foley(second)
      cast.sung = 2
    }
  }

  // Returns how far the attack carries the body this frame, and whether the
  // player's own steps are held.
  const step = { x: 0, z: 0, held: false, yaw: null }
  // Each realm sets only the joints it uses. Give back the pose it left, so an
  // attack can never leave a bent wrist or a turned hip behind.
  const kept = []
  function undo() {
    for (const [node, turned] of kept) node.quaternion.copy(turned)
    kept.length = 0
    if (spun) wearer.root.rotation.y -= spun
    spun = 0
    if (hidden) wearer.root.visible = true
    hidden = false
  }
  function keep({ hips, chest, head, limbs }) {
    const joints = [hips, chest, head]
    for (const l of limbs) joints.push(l.arm, l.fore, l.thigh, l.knee, l.foot)
    for (const node of joints) kept.push([node, node.quaternion.clone()])
  }
  function move(dt, p) {
    undo()
    now += dt
    step.x = step.z = 0
    step.held = false
    step.yaw = null
    if (p.id) wear(p.id)
    const stamp = seconds()
    if (form.tick(stamp, committed())) changeForm()
    dial.update(!!(p.on || p.inspect), stamp)
    if (bar.hidden === !!p.on) bar.hidden = !p.on
    if (!p.on) {
      want = -1
      if (cast) stop()
    }
    ready.forEach((left, i) => {
      ready[i] = Math.max(0, left - dt)
      const { cool } = kit[i]
      // The quick attack has no visible wait. It would only flicker.
      if (i) recover(buttons[i], Math.max(0, 1 - ready[i] / cool), ready[i] ? String(Math.ceil(ready[i])) : '')
    })
    if (!p.on) return step
    if (now - lastQuick > 1.1) combo = 0
    const age = cast ? cast.run.age : 0
    if (mouse.held && want < 0 && !(cast && cast.run.age < cast.lock)) ask(0)
    if (want >= 0) {
      const ended = !cast || age >= cast.lock
      if (now - asked > 0.45 || (want && ready[want] > 0.4)) want = -1
      else if (ended && !p.air && !ready[want]) {
        begin(want, p)
        want = -1
      }
    }
    if (!cast) return step
    const { attack, run } = cast
    if (cast.run.age < cast.lock) {
      step.held = true
      step.yaw = cast.yaw
      const from = attack.fly ? 0 : run.wind * (cast.slot ? 0.42 : 0.1)
      if (cast.left > 0 && age >= from && age < run.hit) {
        const pace = (attack.dash / (run.hit - from)) * dt
        const d = Math.max(0, Math.min(pace, cast.left, cast.room))
        cast.left -= d
        cast.room -= d
        step.x = Math.sin(cast.yaw) * d
        step.z = Math.cos(cast.yaw) * d
      }
    } else if (p.moving && !cast.leave) cast.leave = run.age + 0.2
    return step
  }
  function stop() {
    cast = null
    fx.clear()
  }

  // A duel or a sparring ring keeps its own rules and times. It borrows the
  // looks: the body lunges to the foe and back, or throws from where it stands.
  function perform(hero, slot, { from, to: goal, wind, fly = 0 }) {
    const attack = kitFor(hero)[slot]
    const step = slot ? 0 : combo++ % attack.move.length
    const yaw = Math.atan2(goal.x - from.x, goal.z - from.z)
    const hit = wind + fly
    const melee = !attack.fly
    const run = fx.play(attack, {
      from,
      to: goal,
      yaw,
      step,
      wind: melee ? hit : wind,
      fly: melee ? 0 : fly,
      floor: () => goal.y,
    })
    run.staged = true
    const move = moveOf(attack, step)
    cast = {
      slot,
      attack,
      run,
      move,
      yaw,
      whole: lengthOf(move),
      // Do not snap a melee fighter back to spawn at the end of a short
      // clip while the return portion of the lunge is still running.
      lock: run.hit + (melee && run.span > 1.2 ? 0.42 : 0),
      staged: true,
      pace: attack.wind / run.wind,
      lunge: melee ? Math.max(0, run.span - 1.2) : 0,
      goal: {},
      sung: 0,
    }
    sing(0)
  }

  const frameFighter = fighterFraming()
  const wearer = { root: null, rig: null, lift: 0, dt: 0 }
  let source
  function pose(dt, root, rig, camera) {
    if (source !== rig) {
      source = rig
      wearer.rig = bones(rig)
    }
    wearer.dt = dt
    wearer.root = root
    wearer.lift = 0
    if (cast) {
      const { run, attack } = cast
      const t = run.age
      const whole = Math.min(cast.whole, cast.leave ?? Infinity)
      // Follow the realm's wind-up, then finish at the attack's own speed.
      const age = !cast.staged ? t : t < run.wind ? t * cast.pace : attack.wind + t - run.wind
      if (cast.lunge) {
        const out = MathUtils.smoothstep(t, run.wind * 0.35, run.hit)
        const back = MathUtils.smoothstep(t, run.hit + 0.12, run.hit + 0.42)
        root.position.addScaledVector(run.dir, cast.lunge * out * (1 - back))
      }
      if (age < whole) {
        keep(wearer.rig)
        const result = strike(wearer.rig, cast.move, age, whole)
        wearer.lift = result.lift
        root.position.y += result.lift
        const turnTo = Math.atan2(
          Math.sin(cast.yaw - root.rotation.y),
          Math.cos(cast.yaw - root.rotation.y),
        )
        spun = turnTo * result.weight + result.spin * 2 * Math.PI
        root.rotation.y += spun
        root.updateMatrixWorld(true)
      } else if (t >= cast.lock) cast.done = true
      sing(t)
      if (cast.staged) {
        // The realm has already decided where this lands.
      } else if (!attack.fly && t < run.hit) {
        // A blow by hand lands where the body ended up.
        const near = attack.reach ?? 1.1
        run.to.copy(root.position)
        run.to.x += run.dir.x * near
        run.to.z += run.dir.z * near
        run.to.y = floor(run.to.x, run.to.z, root.position.y - wearer.lift)
      } else if (cast.goal.found && t < run.hit) {
        const { found } = cast.goal
        run.to.set(found.x, found.y ?? run.to.y, found.z)
      }
      if (!run.fell && t >= run.hit) {
        run.fell = true
        if (!cast.staged) land?.(attack, run.to, cast.slot)
      }
      if (cast.done && t >= run.hit) cast = null
    }
    const active = cast && !cast.staged ? cast : null
    look.draw(form.active, root, rig, dt, active?.slot ?? -1,
      active ? Math.min(1, active.run.age / Math.max(0.1, active.lock)) : 0)
    fx.draw(dt, camera, wearer)
  }

  // A push in while the attack gathers, room for the big ones, and one shake.
  function lens(camera, blocked) {
    if (fx.hiding && wearer.root) {
      wearer.root.visible = false
      hidden = true
    }
    if (lensFov !== camera.fov) pushed = 0
    let next = 0,
      shoulder = 0,
      rise = 0,
      shake = 0
    if (!preferences.steady)
      for (const run of fx.runs) {
        const { attack, age } = run
        if (run.loose || run.staged) continue
        const quick = attack === kit[0]
        const u = Math.min(1, age / run.hit)
        const overhead = attack.overhead
          ? MathUtils.smoothstep(age, 0, run.wind * 0.76) * (1 - MathUtils.smoothstep(age, run.wind, run.hit))
          : 0
        const wide = attack.form ? 18 : attack.radius >= 8 ? 15 : attack.radius >= 5 ? 6 : 0
        const out = 1 - Math.min(1, Math.max(0, (age - run.hit) / Math.max(0.5, attack.rest)))
        const eased = out * out * (3 - 2 * out)
        if (!attack.form && !run.staged) {
          const activity = MathUtils.smoothstep(age, 0, Math.min(0.39, run.wind * 0.87))
          shoulder = Math.max(shoulder, activity * eased * (quick ? 0.51 : attack.fly ? 1 : 0.59))
        }
        if (attack.form) {
          const focus = MathUtils.smoothstep(age, run.wind - 0.18, run.wind + 0.45)
          rise = Math.max(rise, (attack.form === 'colossal' ? 0.36 : 0.23) * focus * eased)
        }
        if (overhead) {
          rise = Math.max(rise, overhead * 0.25)
          next += overhead * 14
        }
        if (!quick)
          next += (-4 * Math.sin(Math.PI * Math.min(1, age / run.wind)) + wide * u * u) * eased
        const after = age - run.hit
        if (after > 0)
          shake += Math.min(1, attack.radius / 9) * Math.exp(-after * 6) * Math.sin(after * 46)
      }
    const frame = frameFighter(camera, mounted(wearer.root), wearer.dt, shoulder, preferences.steady, blocked)
    next += frame.widen
    rise += frame.tilt
    camera.fov += next - pushed
    pushed = next
    lensFov = camera.fov
    camera.updateProjectionMatrix()
    if (rise) camera.rotateX(rise)
    if (shake) {
      camera.rotateX(shake * 0.013)
      camera.rotateZ(shake * 0.017)
    }
  }
  return {
    move,
    equip: wear,
    activate,
    get form() { return form.active },
    pose,
    lens,
    ask,
    perform,
    // Give the last pose back before the realm animates the body again.
    settle: undo,
    bench() {
      dial.update(false, seconds())
      want = -1
      bar.hidden = true
    },
    // While a story scene or a duel is on, the bar is away.
    rest(dt) {
      move(dt, { on: false })
      fx.draw(dt, null, null)
    },
    stage: fx,
    get held() {
      return !!cast && cast.run.age < cast.lock
    },
    get casting() {
      return cast?.attack.id ?? null
    },
    stop,
  }
}
