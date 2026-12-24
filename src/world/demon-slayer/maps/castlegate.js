import * as T from 'three/webgpu'
import { Kit } from '../../black-clover/maps/kit.js'
import * as shared from '../../black-clover/maps/surface-nodes.js'
import { onRealmExit } from '../../../shared/realm-life.js'
import * as N from 'three/tsl'

// The ruined biwa hall in the forest by Wisteria Hollow. The torn banner on
// its back wall is the way into the Infinity Castle.
const { abs, sin, max } = Math
export const hall = { x: -46, z: 26, w: 15, d: 11 }
export const banner = { x: hall.x, z: hall.z + 4.2, half: 1.7 }
const thick = 0.45
// Broken walls: centre, size and height. The front stays open.
const walls = [
  [0, hall.d / 2, hall.w, thick, 5.6],
  [-hall.w / 2, 0.6, thick, hall.d - 1.2, 3.2],
  [hall.w / 2, 1.6, thick, hall.d - 3.2, 2.3],
  [-5.6, -hall.d / 2, 3.8, thick, 1.5],
  [6, -hall.d / 2, 3, thick, 0.9],
]
const posts = [
  [-3.2, 0.6, 4.7],
  [3.2, 0.6, 3.1],
  [-3.2, -3.4, 2.4],
  [3.2, -3.4, 4.4],
]
export function hallObstacle(x, z, r = 0.27) {
  const u = x - hall.x,
    v = z - hall.z
  if (abs(u) > 10 || abs(v) > 8) return false
  return (
    walls.some(([a, b, w, d]) => abs(u - a) < w / 2 + r && abs(v - b) < d / 2 + r) ||
    posts.some(([a, b]) => (u - a) ** 2 + (v - b) ** 2 < (0.24 + r) ** 2) ||
    // The broken stand of a great biwa.
    (abs(u + 5) < 1.2 + r && abs(v - 1.4) < 1.6 + r)
  )
}
/** Trees and rocks keep off the hall and off the stones that lead to it. */
export const hallGround = (x, z, r = 0) =>
  (abs(x - hall.x) < hall.w / 2 + 2 + r && abs(z - hall.z) < hall.d / 2 + 2 + r) ||
  (abs(x - trail(z)) < 1.7 + r && z > 2 && z < hall.z)
const trail = (z) => hall.x + 2.2 * sin((z - 3) * 0.21)

/** The torn banner: black cloth, a gold crest and the castle's name down it. */
function standard(clock) {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 416
  const g = c.getContext('2d')
  g.fillStyle = '#170c10'
  g.fillRect(0, 0, 384, 416)
  g.strokeStyle = '#8c2a1b'
  g.lineWidth = 22
  g.strokeRect(14, 14, 356, 388)
  g.strokeStyle = g.fillStyle = '#e8bd6e'
  g.lineWidth = 7
  for (const r of [62, 40]) {
    g.beginPath()
    g.arc(96, 110, r, 0, Math.PI * 2)
    g.stroke()
  }
  g.font = "600 84px 'Hiragino Mincho ProN', 'Yu Mincho', serif"
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [i, letter] of [...'無限城'].entries()) g.fillText(letter, 270, 84 + i * 112)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  // `uv` is in metres and runs down the cloth, as the torn edge was cut.
  const m = new T.MeshStandardNodeMaterial({ side: T.DoubleSide, roughness: 0.94 })
  const p = N.positionLocal,
    uv = N.uv()
  const wave = N.sin(
    uv.y
      .mul(1.7)
      .sub(N.reference('value', 'float', clock).mul(1.6))
      .add(uv.x),
  )
  m.positionNode = p.add(N.vec3(0, 0, wave.mul(uv.y.div(3.9)).mul(0.14)))
  const ink = N.texture(map, N.vec2(uv.x.div(3.6), uv.y.div(3.9).oneMinus()))
  m.colorNode = ink
  m.emissiveNode = ink.rgb.mul(0.25)
  return m
}

export function castlegate(scene, ground) {
  const night = { value: 0 },
    clock = { value: 0 }
  const stone = shared.masonry(night)
  onRealmExit(shared.release)
  const y = ground(hall.x, hall.z)
  const k = new Kit()
  const oak = 0x8d7355,
    plaster = 0xcfc4ae,
    copper = 0xb08a58
  k.box('paving', 0x9b9384, 0, -0.3, 0, hall.w + 1, 0.34, hall.d + 1)
  for (const [i, [x, z, w, d, h]] of walls.entries()) {
    const n = Math.ceil(max(w, d) / 1.1),
      long = w > d
    for (let j = 0; j < n; j++) {
      // The top edge crumbles in steps.
      const o = ((j + 0.5) / n - 0.5) * (long ? w : d)
      const drop = i ? 0.55 * (1 + sin(j * 2.3 + i)) : 0.4 * max(0, sin(j * 1.7))
      const top = max(0.5, h - drop)
      const at = [x + (long ? o : 0), z + (long ? 0 : o)]
      const size = max(w, d) / n + 0.01
      k.box(
        'rubble',
        0xa39a88,
        at[0],
        0,
        at[1],
        long ? size : d + 0.1 > w ? w + 0.12 : w,
        0.9,
        long ? d + 0.12 : size,
      )
      if (top > 0.95)
        k.box('plaster', plaster, at[0], 0.9, at[1], long ? size : w, top - 0.9, long ? d : size)
    }
  }
  for (const [x, z, h] of posts) {
    k.box('timber', oak, x, 0, z, 0.38, h, 0.38)
    k.box('timber', 0x6f5a42, x, 0, z, 0.6, 0.3, 0.6)
  }
  // Two beams still hold. A third has come down.
  k.box('timber', oak, 0, 4.4, hall.d / 2 - 0.5, 9, 0.3, 0.34, { base: true })
  k.box('timber', oak, -3.2, 3, 2.9, 0.3, 0.3, 4.9, { rx: 0.28, base: true })
  k.box('timber', oak, 1.2, 0.35, -2.2, 6.6, 0.3, 0.32, { yaw: 0.5, rz: 0.09, base: true })
  // The broken biwa stand.
  k.at(-5, 0.2, 1.4, 0.24, () => {
    for (const s of [-1, 1]) {
      k.box('timber', oak, 0, 0, s * 1.3, 2, 0.2, 0.2, { base: true })
      k.box('timber', oak, s * 0.9, 0, s * 1.3, 0.2, 1.1, 0.2)
    }
    k.shape(
      'timber',
      0xb08c62,
      new T.CylinderGeometry(0.14, 0.14, 2.9, 14).rotateX(Math.PI / 2),
      0.7,
      0.34,
      0,
    )
    for (let i = 0; i < 16; i++)
      k.box('metal', copper, -0.2, 0.12, (i / 15 - 0.5) * 2.2, 0.03, 0.8, 0.03, { rz: 0.4 })
  })
  // Baskets, clay weights and roof tiles on the floor.
  for (let i = 0; i < 26; i++)
    k.box(
      'slate',
      i % 3 ? 0x6d83a8 : 0x59697f,
      6.4 * sin(i * 2.1),
      0.04,
      -4.2 + 8 * ((i * 0.618) % 1),
      0.32,
      0.05,
      0.42,
      { yaw: i, rx: 0.1 },
    )
  for (let i = 0; i < 7; i++)
    k.lathe(
      'plaster',
      0xb87a58,
      5.8 + 0.5 * sin(i * 2),
      0.04,
      2 + i * 0.32,
      [
        [0.05, 0],
        [0.13, 0.1],
        [0.05, 0.22],
        [0, 0.22],
      ],
      10,
    )
  // The banner's rod.
  k.box('timber', oak, 0, 4.05, banner.z - hall.z, 4.4, 0.14, 0.14, { base: true })
  for (const s of [-1, 1])
    k.box('metal', 0xd9a468, s * 2.2, 3.98, banner.z - hall.z, 0.16, 0.28, 0.28, { base: true })
  const ruin = new T.Mesh(k.build(), stone)
  ruin.position.set(hall.x, y, hall.z)
  ruin.castShadow = ruin.receiveShadow = true
  ruin.name = 'Swordsmith • Ruined biwa hall'
  scene.add(ruin)
  const path = new Kit()
  for (let z = 3; z < hall.z - hall.d / 2; z += 0.95) {
    const x = trail(z) + 0.3 * sin(z * 5)
    path.box('paving', 0x9b9384, x, ground(x, z) - 0.08, z, 1 + 0.2 * sin(z * 3), 0.13, 0.7, {
      yaw: 0.3 * sin(z * 4),
    })
  }
  const stones = new T.Mesh(path.build(), stone)
  stones.receiveShadow = true
  stones.name = 'Swordsmith • Stones to the biwa hall'
  scene.add(stones)
  const cloth = new T.PlaneGeometry(3.6, 3.9, 14, 16)
  const { uv, position } = cloth.attributes
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    // A ragged lower edge.
    if (v < 0.01) position.setY(i, position.getY(i) + 0.32 * abs(sin(u * 17)))
    uv.setXY(i, u * 3.6, (1 - v) * 3.9)
  }
  const flag = new T.Mesh(cloth, standard(clock))
  flag.position.set(banner.x, y + 2.1, banner.z)
  flag.name = 'Swordsmith • Torn banner'
  // Lamplight from the other side leaks around the cloth.
  const leak = new T.Mesh(
    new T.PlaneGeometry(4.2, 4.2),
    new T.MeshBasicNodeMaterial({
      color: new T.Color(0xffc98a).multiplyScalar(1.5),
      side: T.DoubleSide,
    }),
  )
  leak.position.set(banner.x, y + 2.15, banner.z + 0.45)
  scene.add(flag, leak)
  return (t, dusk, { x, z }) => {
    clock.value = t
    night.value = dusk
    ruin.visible = flag.visible = leak.visible = (x - hall.x) ** 2 + (z - hall.z) ** 2 < 150 ** 2
    stones.visible = (x - hall.x) ** 2 + (z - hall.z) ** 2 < 70 ** 2
  }
}
