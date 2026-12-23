import { onRealmExit } from '../realm-life.js'
import * as T from 'three/webgpu'
import { joint, studio } from '../../world/naruto/character/sculpt.js'

// The two travelers and the valley's swordsmen carry a sword on the left hip.
// One model serves the hip and the hand: the edge points along +z and the guard
// sits at the origin.
//   blade  colour of the steel      slim   width of it
//   wave   metres it winds from side to side
export const styles = {
  male: { wrap: 0x1f5f6b, cord: 0x7fe3e2, saya: 0x14202b, metal: 0xc7a05a },
  female: { wrap: 0x7c2233, cord: 0xffb98a, saya: 0x2a1420, metal: 0xe0b469 },
  tanjiro: { wrap: 0x7d2a33, cord: 0x2f8f78, saya: 0x17171c, metal: 0x2b2b33, blade: 0x3a3f4c },
  zenitsu: { wrap: 0xf3ead2, cord: 0xffc532, saya: 0xe9e2d2, metal: 0xe0ae4c, blade: 0xffe27a },
  flame: { wrap: 0xe9e2d2, cord: 0xe0492a, saya: 0xf1e8d6, metal: 0xe8762e, blade: 0xff9a6a },
  mist: { wrap: 0xd8dde2, cord: 0x7fcfc9, saya: 0xeef1f2, metal: 0xc9ced4, blade: 0xf2f7fa },
  butterfly: {
    wrap: 0xcfeae2,
    cord: 0xb79be8,
    saya: 0xe9e4f2,
    metal: 0xb79be8,
    blade: 0xc9b6f2,
    slim: 0.55,
  },
  love: { wrap: 0x9cc83f, cord: 0xff9ac4, saya: 0xf7dfe7, metal: 0xff9ac4, blade: 0xffb3cf },
  serpent: {
    wrap: 0x37323f,
    cord: 0xd9b6ea,
    saya: 0xe9e4ea,
    metal: 0x6d6478,
    blade: 0xd6bdf0,
    wave: 0.011,
  },
  water: { wrap: 0x2c3550, cord: 0x6fa8ff, saya: 0x1b2233, metal: 0xc7a05a, blade: 0x8fc0ff },
  wind: { wrap: 0xe4efe2, cord: 0x7fd06a, saya: 0xe4e8dc, metal: 0x6fae62, blade: 0xb2efb0 },
}
export const swordsmen = Object.keys(styles)
const length = 0.72,
  handle = 0.25,
  curve = 0.05
const bow = (z) => curve * (Math.max(0, z) / length) ** 2

function bend(shape) {
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + bow(p.getZ(i)))
  shape.computeVertexNormals()
  return shape
}
function steel({ add }, root, { blade = 0xe9f1fa, slim = 1, wave = 0 } = {}) {
  // Six-sided section: thick spine, flat, then a bevel down to the edge.
  const outline = new T.Shape()
  outline.moveTo(0, -0.017)
  outline.lineTo(0.0036, 0)
  outline.lineTo(0.003, 0.0125)
  outline.lineTo(0, 0.0145)
  outline.lineTo(-0.003, 0.0125)
  outline.lineTo(-0.0036, 0)
  outline.closePath()
  const shape = new T.ExtrudeGeometry(outline, { depth: length, steps: 22, bevelEnabled: false })
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    // The point rises from the edge to the spine over the last 5 cm.
    const tip = Math.max(0, (p.getZ(i) - length + 0.05) / 0.05)
    const y = p.getY(i)
    p.setY(i, y + (0.0145 - y) * tip * tip)
    p.setX(i, p.getX(i) * (1 - 0.8 * tip) + wave * Math.sin(p.getZ(i) * 27))
    p.setY(i, p.getY(i) * slim)
  }
  bend(shape)
  // The temper line runs in waves between the bright edge and the flat.
  add(root, blade, shape, (_, x, y, z) => {
    const depth = y - bow(z)
    return depth < -0.006 + 0.0022 * Math.sin(z * 85) ? 1 : depth > 0.012 ? 0.52 : 0.74
  })
}
function hilt({ add }, root, style) {
  const ring = (r, tube, z, tint, squash = 1) =>
    add(root, tint, new T.TorusGeometry(r, tube, 6, 20).scale(0.72, squash, 1).translate(0, 0, z))
  add(
    root,
    0xe9e0cc,
    new T.CylinderGeometry(0.0165, 0.0175, handle, 12)
      .rotateX(Math.PI / 2)
      .scale(0.74, 1, 1)
      .translate(0, 0, -0.018 - handle / 2),
  )
  // Crossed silk leaves small diamonds of the grip below in view.
  for (let i = 0; i < 9; i++)
    for (const lean of [-0.62, 0.62])
      add(
        root,
        style.wrap,
        new T.TorusGeometry(0.0178, 0.0044, 5, 16)
          .rotateX(lean)
          .scale(0.76, 1, 1)
          .translate(0, 0, -0.035 - i * 0.0262),
      )
  add(
    root,
    style.metal,
    new T.CylinderGeometry(0.041, 0.041, 0.007, 28).rotateX(Math.PI / 2).scale(0.86, 1, 1),
  )
  ring(0.0405, 0.0042, 0, style.metal, 1.16)
  ring(0.0165, 0.0045, -0.016, style.metal)
  ring(0.0145, 0.0055, -0.02 - handle, style.metal)
  add(root, style.metal, new T.BoxGeometry(0.0085, 0.031, 0.026).translate(0, 0, 0.016))
}
export function katana(id) {
  const root = new T.Group(),
    s = studio()
  steel(s, root, styles[id])
  hilt(s, root, styles[id])
  s.bake()
  return root
}

// Where the guard rests, in the space of the hip joint. The tip hangs behind.
const rest = new T.Matrix4().compose(
  new T.Vector3(0.178, 0.075, 0.13),
  new T.Quaternion().setFromEuler(new T.Euler(0.34, Math.PI + 0.16, Math.PI, 'YXZ')),
  new T.Vector3(1, 1, 1),
)
export const sheathPose = (hips, target) => target.multiplyMatrices(hips.matrixWorld, rest)

const hilts = new Set()
let out = false
// The sword is in the hand or on the hip, never in both places.
export function unsheathed(on) {
  if (on === out) return
  out = on
  for (const node of hilts) node.visible = !on
}
/** Anything else that leaves its place on the body while it is in the hand. */
export function hangUp(node) {
  node.visible = !out
  hilts.add(node)
  // A forgotten sword would keep the whole realm it hung in.
  onRealmExit(() => hilts.delete(node))
  return () => hilts.delete(node)
}
// `live` is false for a resident, whose sword does not follow the player's.
export function sheath(id, live = true) {
  const style = styles[id]
  if (!style) return null
  const root = new T.Group()
  root.name = 'Katana'
  rest.decompose(root.position, root.quaternion, root.scale)
  const sword = joint(root, 0, 0, 0, 'hilt'),
    cover = joint(root, 0, 0, 0, 'saya')
  const s = studio()
  hilt(s, sword, style)
  const { add, seam } = s
  const shell = new T.CylinderGeometry(0.0165, 0.0215, length + 0.02, 14, 20)
    .rotateX(Math.PI / 2)
    .scale(0.62, 1, 1)
    .translate(0, 0, length / 2 + 0.02)
  add(cover, style.saya, bend(shell), (_, x) => 1 + 0.55 * Math.max(0, x * 60))
  for (const z of [0.022, 0.12, length + 0.015])
    add(
      cover,
      style.metal,
      new T.TorusGeometry(0.0195 - 0.003 * z, 0.0042, 6, 18)
        .scale(0.68, 1, 1)
        .translate(0, bow(z), z),
    )
  for (let i = 0; i < 4; i++)
    add(
      cover,
      style.cord,
      new T.TorusGeometry(0.0222, 0.0036, 5, 16)
        .scale(0.7, 1, 1)
        .translate(0, 0.002, 0.078 + i * 0.0085),
    )
  // The cord ties off beside the belt and hangs free.
  for (const k of [-1, 1])
    seam(
      cover,
      style.cord,
      [
        [0.012, 0.012, 0.094],
        [0.034, 0.03, 0.1 + k * 0.012],
        [0.028, 0.105, 0.105 + k * 0.022],
        [0.02, 0.165, 0.1 + k * 0.03],
      ],
      0.0042,
    )
  s.bake()
  const release = live ? hangUp(sword) : () => {}
  root.userData.dispose = () => {
    release()
    root.removeFromParent()
    root.traverse((node) => node.geometry?.dispose())
  }
  return root
}
