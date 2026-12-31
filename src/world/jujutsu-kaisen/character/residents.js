import { lay } from '../../../shared/combat/bystanders.js'
import { bell, gameSound } from '../../../shared/sound.ts'
import { person } from '../../black-clover/character/figure.js'
import { uniform } from '../../bleach/character/wardrobe.js'
import { visitors } from '../../../shared/cast/visitors.js'
import { encounters } from './encounters.js'
import { bellSite, footing } from '../maps/plan.js'
import { investigation } from './investigation.js'

const locals = [
  ['elder', 2.2, 8],
  ['student', 3, -60, 'The trail to the tombs runs behind the main hall. Take the east path.'],
  ['instructor', -87, 0, 'The exchange grounds are in the woods between our two schools.'],
  ['courier', 98, 5, 'Past the scramble crossing, the station lights still burn.'],
  ['gardener', -80, 67, 'The old clan kept its armoury here.'],
  ['merchant', -81, -61, 'Cross the northern bridge for Tokyo.'],
  ['guide', 3, 93, 'Follow the road north to Cedar Hollow.'],
]
export function residents(scene, folk, hint) {
  const cast = locals.map(([id, x, z, line]) => {
    const shape = { near: uniform(id, true), far: uniform(id, false) }
    const one = person(shape)
    scene.add(one.actor)
    return { id, x, z, line, shape, one, angle: 0 }
  })
  const guests = visitors(scene, folk, 'jjk', encounters, footing)
  const quest = investigation()
  let near
  return {
    update(t, dt, player, hidden = false) {
      const speaker = guests.update(t, dt, player, hidden)
      if (hidden) {
        near = null
        for (const s of cast) s.one.show(0)
        return
      }
      near = null
      let best = Infinity
      for (const s of cast) {
        const { one, x, z, id } = s
        const d = Math.hypot(player.x - x, player.z - z, player.y)
        const state = folk.meet(id, x, 0, z)
        if (!state || d > 55) {
          one.show(0)
          continue
        }
        one.show(d < 24 ? 1 : 2)
        const listening = d < 3.4 && folk.speaks(id)
        if (listening && d < best) {
          near = s
          best = d
        }
        const turn = (listening ? Math.atan2(player.x - x, player.z - z) : 0) - s.angle
        s.angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 7))
        one.drive(dt, 0, false)
        const { root, eyes } = one.bones
        root.position.set(x, 0, z)
        root.scale.setScalar(state.scale ?? 1)
        lay(root, s.angle, state)
        for (const eye of eyes) eye.scale.y = Math.sin(t * 1.7 + x) > 0.998 ? 0.08 : 1
      }
      near ??= speaker
      if (Math.hypot(player.x - bellSite[0], player.z - bellSite[1]) < 3.2) near = { id: 'bell' }
    },
    get action() {
      if (near?.name) return 'F · Talk to ' + near.name
      return near && (near.id === 'bell' ? 'F · Ring the bell' : 'F · Talk')
    },
    get stage() {
      return quest.stage
    },
    reset() {
      near = null
    },
    interact() {
      if (!near) return
      if (near.id === 'bell') {
        const audio = gameSound()
        if (audio) bell(audio, [330, 661, 970], 0.036, 1.1, 0)
      }
      hint(near.message ?? near.line ?? quest.visit(near.id))
    },
    dispose() {
      guests.dispose()
      for (const { one, shape } of cast) {
        one.dispose()
        shape.near.dispose()
        shape.far.dispose()
      }
    },
  }
}
