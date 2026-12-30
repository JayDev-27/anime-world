import { Vector3 } from 'three'
import { familiar } from './familiar.js'

// A physical chain spanning two moving sockets. Stretch each alternating
// link along the direction of its own segment, keeping the end points fixed.
export const chain = (metal, highlight, glow, offset = 0) => familiar((joint, part) => {
  const links = [], axis = joint()
  for (let i = 0; i < 38; i++) {
    const link = joint(axis)
    const p = part(link)
    p.loop(i % 5 === 0 ? highlight : metal, [0, 0, 0], 97, 375, 22, 'xy', 14, 6)
    links.push(link)
  }
  const point = new Vector3(), step = new Vector3(), up = new Vector3(0, 1, 0)
  return (length, age, slack) => {
    point.set(0, 0, 0)
    for (const [i, link] of links.entries()) {
      const t = (i + 1) / links.length
      const r = slack * Math.sin(Math.PI * t)
      step.set((Math.sin(12 * t - age * 11) + offset) * r,
        r * (0.46 + 0.65 * Math.cos(t * 8.13 - age * 6.47)), length * t)
      link.position.lerpVectors(point, step, 0.5)
      step.sub(point)
      const d = Math.max(0.001, step.length())
      point.add(step)
      link.quaternion.setFromUnitVectors(up, step.multiplyScalar(1 / d))
      link.rotateY(i * Math.PI / 2)
      link.scale.y = 1.83 * d
    }
  }
}, glow)
