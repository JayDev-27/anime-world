import { sides } from '../cast/sculpt.js'
import { familiar } from './familiar.js'

export const feline = (coal = 0x242032, glow = 0x090311) => familiar((joint, part) => {
  const root = joint(null, 0, 235, 0), torso = part(root)
  torso.ball(coal, [0, 0, 0], [94, 104, 259], null, 19)
  const neck = joint(root, 0, 109, 223), head = part(neck)
  head.ball(coal, [0, 0, 0], [117, 96, 104], null, 20)
  const legs = []
  for (const s of sides) {
    head.lock(coal, [[s * 72, 57, -17, 41, 53], [s * 98, 153, 16]])
    head.lock(0x824650, [[s * 75, 67, 23, 27, 12], [s * 93, 136, 18]])
    head.ball(0xf8bf49, [s * 46, 3, 89], [24, 19, 11], [0, s * 0.55, s * 0.21])
    head.ball(0x0c0810, [s * 46, 3, 99], [5, 17, 5])
    for (const t of sides) {
      const bone = joint(root, s * 57, -6, t * 149)
      const leg = part(bone)
      leg.tube(coal, [[0, 61, 0, 39], [3, -69, 0, 45], [0, -196, 6, 21]])
      leg.ball(coal, [0, -196, 24], [28, 27, 51])
      legs.push({ bone, s, t })
    }
  }
  head.ball(0xbc7587, [0, -31, 99], [14, 9, 11])
  const tail = joint(root, 0, 35, -211)
  part(tail).tube(coal, [[0, 0, 0, 24], [0, 39, -116, 19], [0, 99, -298, 22],
    [0, 76, -403, 18], [0, 46, -458, 8]])
  return (phase) => {
    for (const { bone, s, t } of legs) bone.rotation.x = t * (0.91 * Math.sin(phase + s * 0.53) - 0.31)
    neck.rotation.x = 0.071 * Math.sin(phase)
    tail.rotation.set(0.3 * Math.cos(phase), 0.49 * Math.sin(phase), 0)
  }
}, glow)
