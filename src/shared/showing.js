import { Vector3 } from 'three/webgpu'
import { shows, moveOf } from './combat/kits.js'
import { lengthOf, strike } from './combat/poses.js'
import { bones, stage } from './combat/stage.js'
import { preferences } from '../entry/settings.js'
import { foley } from './sound.ts'

const early = new Set(['gather', 'birds', 'chime', 'poof', 'rumble'])
const { sin, cos, atan2 } = Math

/**
 * Residents with a talent use it. They show off to a visitor who walks up or
 * asks, and they answer a blow with one of their own. Each turn takes the next
 * of their five attacks. A traveler has no health outside the arenas, so the
 * answer is seen and heard, and pushes nobody around.
 *
 *   floor(x, z, y)   height of the ground
 *   open(x, z)       is there room here
 */
export function showing(scene, { floor, open = () => true }) {
  const fx = stage(scene, false, preferences)
  const ready = new Set()
  const turns = new Map()
  const from = new Vector3(),
    to = new Vector3()
  const wearer = { root: null, rig: null, lift: 0 }
  const kept = []
  // What each performer remembers: who struck, and how long to stay calm.
  const moods = new Map()
  let act = null

  // Stand side on to the visitor, wherever there is the most room.
  function heading({ x, z }, viewer, reach) {
    const toward = atan2(viewer.x - x, viewer.z - z)
    let best = -1,
      yaw = toward + Math.PI
    for (const turn of [1.75, -1.75, 2.45, -2.45, Math.PI]) {
      let d = 0
      while (
        d < reach &&
        open(x + sin(toward + turn) * (d + 0.5), z + cos(toward + turn) * (d + 0.5))
      )
        d += 0.5
      if (d > best) {
        best = d
        yaw = toward + turn
      }
    }
    return { yaw, room: Math.max(1, best) }
  }
  return {
    get id() {
      return act?.id ?? null
    },
    /** Build the effects while the two are still talking. */
    warm(id) {
      if (!shows[id] || ready.has(id)) return
      ready.add(id)
      fx.warm([id])
    },
    begin(id, spot, viewer, foe = false) {
      const away = Math.hypot(viewer.x - spot.x, viewer.z - spot.z)
      let n = turns.get(id) ?? 1
      // From a few steps off, only something thrown can reach a foe.
      if (foe && away > 3) for (let i = 0; i < 5 && !shows[id][n % 5].fly; i++) n++
      turns.set(id, n + 1)
      const attack = shows[id][n % 5]
      const near = (attack.dash ?? 0) + (attack.reach ?? 1.1)
      const { yaw, room } = foe
        ? { yaw: atan2(viewer.x - spot.x, viewer.z - spot.z), room: away }
        : heading(spot, viewer, attack.fly ? 9 : near)
      const far = Math.min(room, !attack.fly ? near : foe ? attack.range : 9)
      from.set(spot.x, spot.y, spot.z)
      to.set(spot.x + sin(yaw) * far, 0, spot.z + cos(yaw) * far)
      to.y = floor(to.x, to.z, spot.y)
      const move = moveOf(attack)
      const run = fx.play(attack, { from, to, yaw, floor })
      act = { id, attack, run, move, yaw, whole: lengthOf(move), sung: 0 }
    },
    /**
     * Call every frame for a performer who is on screen. `state` comes from
     * bystanders(), and `busy` means they are talking.
     */
    notice(id, spot, viewer, dt, state, busy) {
      if (!moods.has(id)) moods.set(id, { calm: 1.5, struck: false })
      const mood = moods.get(id)
      mood.calm -= dt
      const d = Math.hypot(viewer.x - spot.x, viewer.z - spot.z)
      if (d < 26) this.warm(id)
      if (state === 'stagger') mood.struck = true
      // On the floor the fight is over. They come back in a good mood.
      if (state === 'down' || state === 'away') mood.struck = false
      if (act || busy || (state !== 'well' && state !== 'ready')) return
      if (Math.abs((viewer.y ?? spot.y) - spot.y) > 2.5) return
      if (mood.struck) {
        mood.struck = false
        mood.calm = 12
        if (d < 18) this.begin(id, spot, viewer, true)
      } else if (d > 9) mood.calm = Math.min(mood.calm, 0.4)
      else if (mood.calm <= 0 && d < 7.5) {
        mood.calm = 16
        this.begin(id, spot, viewer)
      }
    },
    /** Give back the pose the realm left, before it animates the body again. */
    settle() {
      for (const [node, turned] of kept) node.quaternion.copy(turned)
      kept.length = 0
    },
    /** Call after the realm has posed the performer. */
    pose(root, rig) {
      if (wearer.source !== rig) Object.assign(wearer, { source: rig, rig: bones(rig) })
      wearer.root = root
      const { hips, chest, head, limbs } = wearer.rig
      for (const node of [
        hips,
        chest,
        head,
        ...limbs.flatMap((l) => [l.arm, l.fore, l.thigh, l.knee, l.foot]),
      ])
        kept.push([node, node.quaternion.clone()])
      const age = Math.min(act.run.age, act.whole - 0.001)
      const result = strike(wearer.rig, act.move, age, act.whole)
      wearer.lift = result.lift
      root.position.y += result.lift
      const turn = act.yaw - root.rotation.y
      root.rotation.y += atan2(sin(turn), cos(turn)) * result.weight + result.spin * 2 * Math.PI
    },
    update(dt, camera) {
      if (act) {
        const { run, attack } = act
        const [first, second] = attack.sound
        if (act.sung === 0 && run.age >= (early.has(first) || !attack.fly ? 0 : run.wind)) {
          foley(first)
          act.sung = 1
        }
        if (act.sung === 1 && run.age >= run.hit) {
          foley(second)
          act.sung = 2
        }
        if (run.age >= Math.max(act.whole, run.end)) act = null
      }
      fx.draw(dt, camera, act ? wearer : null)
    },
    /** A visitor who leaves or strikes the performer ends the show. */
    stop() {
      act = null
      fx.clear()
    },
  }
}
