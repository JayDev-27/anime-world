import { formActor } from '../cast/anchors.js'
import { swapGuestAppearance } from '../guest.js'
import { gearFive } from '../../world/one-piece/character/awakening.js'
import { finalGetsuga } from '../../world/bleach/character/awakening.js'
import { ultraInstinct } from '../../world/dragon-ball/character/awakening.js'
import { mantle } from './mantle.js'

const costume = { 'gear-five': gearFive, 'final-getsuga': finalGetsuga, 'ultra-instinct': ultraInstinct }

// A visible actor can change independently of the carrier (party change,
// boat, crossing, first-person switch). Only touch the visible costume.
export function awakeningLook() {
  let current, subject, hostRoot, clock = 0, skin, aura
  function clear() {
    if (current?.legacy) subject?.transform?.(0)
    if (current?.swapAlt !== undefined && hostRoot) swapGuestAppearance(hostRoot, current.hero, null)
    skin?.dispose()
    aura?.dispose()
    current = subject = hostRoot = skin = aura = undefined
    clock = 0
  }
  function draw(form, root, rig, dt, slot = -1, phase = 0) {
    if (!form || !root) {
      if (current) clear()
      return
    }
    let model = formActor(root)
    if (form.hero !== 'traveler' && model?.id !== form.hero) {
      clear()
      return
    }
    if (current !== form || hostRoot !== root || (form.swapAlt === undefined && subject !== (model ?? root))) {
      clear()
      current = form
      hostRoot = root
      if (form.swapAlt !== undefined) {
        model = swapGuestAppearance(root, form.hero, form.swapAlt) ?? model
        // In Leaf (forms.js) the top-level actor itself is replaced on scene,
        // whereas in embodied realms the swapped actor stays a child of root.
        if (model?.actor && model.actor !== root && model.actor.parent !== root) {
          hostRoot = model.actor
        }
      }
      subject = model ?? root
      if (form.legacy) model?.transform?.(form.legacy)
      skin = costume[form.id]?.(model)
      if (form.moves || form.aura) aura = mantle(form, model?.actor ?? root, model?.rig ?? rig)
    }
    clock += dt
    skin?.update(clock, dt, slot, phase)
    aura?.update(clock, dt, slot, phase)
  }
  return { draw, clear }
}
