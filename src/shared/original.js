import { allies } from './allies.js'
import { dress } from './figure.js'
import { skeleton } from '../world/naruto/character/shinobi.js'
import { corps } from '../world/demon-slayer/character/corps-cast.js'
import { gear } from '../world/demon-slayer/character/gear.js'
import { clips, strideDriver } from '../world/naruto/character/stride.js'

// The original residents. Each wears a Morphora body on the joints that every
// ally shares, so all realms can move them. docs/cast-plan.md says who they are.
export const originals = [
  { id: 'ren', name: 'Ren', color: 0xffb45c, size: 1.04 },
  { id: 'suzu', name: 'Suzu', color: 0xff6a55, size: 0.89 },
  { id: 'isolde', name: 'Isolde', color: 0x4fd0b8, size: 1.04 },
  { id: 'pip', name: 'Pip', color: 0xf2b53c, size: 0.9 },
  { id: 'thessaly', name: 'Thessaly', color: 0x7fe0c8, size: 0.995 },
  { id: 'maren', name: 'Maren', color: 0xb893ff, size: 0.985 },
  { id: 'odo', name: 'Odo', color: 0xa8e4ff, size: 1.075 },
  { id: 'linnea', name: 'Linnea', color: 0x8fd46a, size: 0.96 },
]

const card = (id) => allies.find((one) => one.id === id)
// The valley's fighters wear Morphora bodies the same way. gear.js adds their
// weapons, masks and ornaments.
export const slayers = Object.entries(corps).map(([id, [, height]]) => ({
  id,
  name: card(id).name,
  size: height / 1.72,
  color: Number('0x' + card(id).color.slice(1)),
  gear: true,
}))

export function original(hero) {
  const rig = skeleton(hero)
  const { actor } = rig
  let weapons = null
  const figure = hero.gear
    ? dress(
        hero.id,
        rig,
        () => {
          weapons = gear(hero.id, rig)
        },
        true,
      )
    : dress(hero.id, rig)
  let clock = 0
  const walk = strideDriver({
    ...rig,
    update(pose) {
      rig.wind = { time: pose.time, pace: pose.stride * (0.5 + pose.sprint) }
    },
  })
  function animate(dt, speed = 0, jump = false, clip = -1, motion) {
    const water = motion?.water
    clock += dt
    figure.moisture.value.set(actor.position.y + (water?.line ?? 0), water?.damp ?? 0, clock * 2.4)
    walk(dt, speed, jump, clip, motion)
  }
  animate(0)
  return {
    ...hero,
    rig,
    actor,
    damp: [figure.moisture],
    clips,
    animate,
    distance: figure.distance,
    dispose() {
      actor.removeFromParent()
      weapons?.userData.dispose()
      figure.dispose()
    },
  }
}
