import { center } from './basin.js'
import * as T from 'three'
import { kit } from '../sea/kit.js'
export const phases = [
  'Peaceful',
  'Threat detected',
  'Village attack',
  'Sand shield',
  'Post-attack',
  'Rescue expedition',
  'Recovery',
]
export function defense(scene) {
  const shield = new T.Mesh(
    new T.SphereGeometry(580, 72, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    new T.MeshBasicMaterial({
      color: 0xfaae4a,
      transparent: true,
      opacity: 0.31,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  shield.position.z = center
  const damage = new T.Group(),
    k = kit(damage, 83)
  for (let i = 0; i < 72; i++)
    k.box(
      i % 3 ? 0xb58059 : 0x563a29,
      6 + k.rand() * 8,
      0.21,
      -529 + k.rand() * 6,
      0.4 + k.rand(),
      0.64,
      0.5,
      k.rand() * 4,
      0.4,
    )
  k.finish()
  const wing = new T.Group(),
    g = kit(wing)
  for (const s of [-1, 1])
    g.box(0x8d3028, s * 6, 0, 0, 13, 0.87, 6, s * 0.4, 0, s * 0.25)
  g.part('ball', 0x363741, 0, 0, 0, 5, 4, 13)
  g.finish()
  const charge = new T.Mesh(
    new T.IcosahedronGeometry(3),
    new T.MeshBasicMaterial({ color: 0xff6518 }),
  )
  scene.add(shield, damage, wing, charge)
  let height = 0
  let intercepted = -1
  const update = (phase, t, dt) => {
    wing.visible = phase === 2 || phase === 3
    damage.visible = phase === 4 || phase === 5
    height = T.MathUtils.clamp(height + (phase === 3 ? dt : -dt) * 0.32, 0, 1)
    shield.visible = height > 0
    shield.scale.y = height * 0.37
    shield.rotation.y = t * 0.08
    charge.visible = wing.visible
    if (wing.visible) {
      wing.position.set(
        225 * Math.sin(t * 0.18),
        255 + 32 * Math.cos(t * 0.28),
        center + 225 * Math.cos(t * 0.18),
      )
      wing.rotation.set(0.13, t * 0.18 + Math.PI / 2, 0.32 * Math.sin(t))
      charge.position.copy(wing.position)
      charge.position.y = Math.max(0, wing.position.y - (t % 4) * 79)
      if (
        charge.position.y < height * 197 ||
        Math.floor(t / 4) === intercepted ||
        charge.position.y === 0
      )
        charge.visible = false
      return charge.visible ? charge.position : wing.position
    }
  }
  update.intercept = (t) => {
    if (!charge.visible) return false
    intercepted = Math.floor(t / 4)
    charge.visible = false
    return true
  }
  return update
}
