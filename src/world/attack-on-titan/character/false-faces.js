import { Group, MathUtils } from 'three/webgpu'
import { castModel } from '../../../shared/cast/model.js'
import { sides } from '../../../shared/cast/sculpt.js'
import { hood } from '../../../shared/cast/street.js'
import { robe } from '../../../shared/cast/layers.js'
import { kit, uniform } from './gear.js'
import { cast } from './cast.js'
import { femaleTitan } from './annie.js'
import { shift } from './shift.js'
import { coalition, constructs } from './coalition.js'

const { sin, cos, min, PI } = Math
const characters = new Map(cast.map(d => [d.id.split('-')[0], d]))
const wool = 0x352e39, linen = 0xe8d3a6, brass = 0xcca96b
const designs = {
  ...coalition, ...constructs,
  messenger: { ...kit, cm: 167, hair: 0x94471f, top: 0xb59f6e, part: -26, length: 83, detail: uniform },
  soldier: { ...kit, cm: 181, hair: 0x392720, length: 48, skin: 0xa96c4e, detail: uniform },
  miller: { cm: 175, hair: 0x736454, top: linen, pants: wool, sleeves: 0xbda78a,
    build: 1.11, length: 63, face: { tired: true, stubble: true, iris: 0x593825 } },
  shepherd: { cm: 156, body: 'f', hair: 0x653928, top: 0x8f4839, pants: 0x513831, sleeves: linen,
    length: 237, face: { lashes: true, iris: 0x6c873a } },
  // Never show the man's face, even in free camera inspection.
  visitor: { cm: 188, helmet: true, hair: wool, skin: 0x231c2d, top: 0x1f1929, pants: 0x171121,
    sleeves: 0x292132, detail({ h, t, skirt }) {
      robe(skirt, 0x211d29, { hem: 142, radius: 273, gap: 0.17, lining: 0x321729 })
      hood(t, wool, 0x151021, null)
      h.loft(0x2d2838, [[-182, 140, 122], [-93, 143, 161], [59, 132, 153],
        [122, 105, 117], [169, 32, 63], [183, 3, 16]], 24, { folds: 9, seam: 0.044 })
      h.ball(0x070610, [0, -34, 114], [101, 135, 72])
      t.loop(brass, [0, 1321, 148], 23, 23, 3)
    } },
  pure: { cm: 172, skin: 0xc68464, hair: 0x5e382a, length: 128, part: 12, top: 0xb67451,
    sleeves: 0xc28264, pants: 0x6e4840, shoe: 0xbd785d, build: 1.37, headSize: 1.24,
    face: { size: 6, height: 17, smile: 11, mouth: 42, iris: 0x4b2117 },
    detail({ t }) {
      for (const s of sides) {
        t.ball(0xc38160, [s * 93, 1315, 91], [126, 74, 62])
        for (let j = 0; j < 3; j++) t.ball(0xc37c59, [s * 50, 1190 - 62 * j, 102], [57, 39, 32])
      }
    } },
  demon: { cm: 186, skin: 0x9b7996, hair: 0x272434, top: 0x33192e, sleeves: 0x872639,
    pants: 0x232036, length: 315, wave: 0.71, jaw: 1.09,
    face: { iris: 0xff7b34, tilt: 0.25, fierce: 1, smile: 7 },
    detail({ h, t, limbs }) {
      for (const s of sides) {
        h.tube(0xcc9279, [[s * 72, 79, 44, 32], [s * 114, 136, 71, 20], [s * 148, 198, 4, 2]], 1, 12)
        for (let j = 0; j < 3; j++) {
          t.tube(0xd35a54, [[s * (156 - 9 * j), 1398, 84], [s * 24, 1260 - j * 77, 140]], 6)
          const hand = limbs[s > 0 ? 1 : 0].hand
          hand.tube(0xeccfa2, [[18 * j, -73, 9], [16 * j, -139, 24], [12 * j, -170, 52]], 5)
        }
      }
    } },
  shell: { cm: 184, skin: 0xe0d6cf, hair: linen, top: 0xddd8ce, sleeves: 0xd2d0ce,
    pants: 0xd7d0ca, shoe: 0xe7e1da, helmet: true, build: 0.83,
    detail({ h, t }) {
      h.ball(0xefeae3, [0, 8, 0], [98, 137, 109])
      h.ball(0x3f2032, [0, 27, 99], [43, 29, 15])
      h.ball(0xc54648, [0, 27, 108], [18, 22, 11])
      h.ball(0x1d1924, [0, 27, 113], [7, 14, 9])
      h.ball(0x4d3541, [0, -53, 93], [41, 18, 12])
      for (let i = -3; i <= 3; i++) h.box(linen, [i * 9, -48, 104], [7, 11, 4], 1)
      for (const s of sides) for (let i = 0; i < 6; i++)
        t.tube(0xb5aeac, [[s * 9, 1334 - 46 * i, 121], [s * (146 - 8 * i), 1375 - 44 * i, 64]], 7)
    } },
}

export function castMember(id) {
  if (id === 'mc') return
  const d = characters.get(id) ?? designs[id]
  if (!d) throw new RangeError('Missing Paradis performer ' + id)
  // Carry sheathed blades for conversations. Use the same articulated
  // face and fingers as the owner's playable cast, including human Annie.
  return castModel({ id, ...d, battle: true, detail(parts, look) {
    d.detail?.(parts, { ...look, battle: false })
  } })
}

function release(root) {
  const resources = new Set()
  root.traverse(o => {
    if (o.geometry) resources.add(o.geometry)
    if (o.skeleton) resources.add(o.skeleton)
    if (o.material) for (const m of [o.material].flat()) resources.add(m)
  })
  for (const r of resources) r.dispose()
}

// Giant rigs have different rest scales. Their parent remains the ground
// anchor. In particular the Female Titan's cinematic walk-in starts 7.4 m
// away from the original storefront and must be recentered for this road.
function opponent(id, index) {
  const root = new Group()
  root.name = 'Defence · ' + id
  if (id === 'armored') {
    const armor = shift('armored')()
    root.add(armor)
    armor.scale.setScalar(15 / 2.07)
    return { root, animate(t, dt, k) {
      armor.userData.pose(t, min(1, k.wind * 0.45 + k.swing * 1.6 + k.hurt))
      armor.rotation.x = 0.08 + (k.open ? 0.31 : 0) + k.hurt * 0.24
    }, dispose: () => release(root) }
  }
  if (id === 'female') {
    const base = new Group()
    base.position.set(1, 0, -7.4)
    const pose = femaleTitan(base)
    root.add(base)
    root.scale.setScalar(1.574)
    return { root, animate(t, dt, k) {
      const swing = min(1, k.swing * 1.75)
      pose(t, 1, swing, k.wind ? k.wind * 0.47 : swing ? 0.53 + 1.1 * (1 - swing) : 0)
    }, dispose: () => release(root) }
  }
  const second = id === 'pure' && index === 1
  const m = second ? castModel({
    ...designs.pure, id:'straggler', build:1.08, hair:0xc3996a, length:45,
    part:-44, headSize:1.14, jaw:1.19,
    face:{tired:true, mouth:54, smile:4, iris:0x634531, stubble:true},
  }) : castMember(id)
  root.add(m.actor)
  return { root, dispose: () => m.dispose(), animate(t, dt, k) {
    m.actor.scale.setScalar(k.height / 1.72)
    m.animate(dt, k.wind || k.open || !k.moving ? 0 : k.speed, false)
    const { body, head, limbs } = m.rig
    body.rotation.x += (k.open ? 0.68 : 0.14) - 0.36 * k.wind + k.swing - k.hurt
    head.rotation.z += 0.2 * sin(t * 3.5 + k.index)
    if (second) {
      head.rotation.z -= .28
      body.rotation.x += .18
      body.rotation.z += .09 * cos(t*1.61)
    }
    for (const { arm, elbow, s } of limbs) {
      arm.rotation.x -= 0.45 + (s > 0 ? k.wind * 2.27 : k.swing * 1.36)
      arm.rotation.z += s * (0.18 + sin(t * 4.2 + s) * 0.07)
      elbow.rotation.x -= 0.24
    }
  } }
}

export function enemyCast(scene) {
  const group = new Group(), pool = new Map()
  group.name = 'Paradis adversaries'
  scene.add(group)
  // Allow the cast to reappear in a neighbouring cut, then release the
  // resources when the story moves to a new location.
  function trim() {
    for (const [key,m] of pool) {
      if (!m.used) {
        m.root.removeFromParent()
        m.dispose()
        pool.delete(key)
      } else m.used=false
    }
  }
  function reset() { for (const m of pool.values()) m.root.visible = false }
  function place(k, time, dt) {
    const key = k.id + k.index
    if (k.retreat > 1.34) return
    if (!pool.has(key)) {
      const m = opponent(k.id,k.index)
      group.add(m.root)
      pool.set(key, m)
    }
    const m = pool.get(key)
    m.used = true
    m.root.visible = true
    const leaving = MathUtils.smoothstep(k.retreat, 0.07, 1.32)
    const major = k.height > 9
    const step = major ? 6 * leaving : 0
    m.root.position.set(k.x - step * sin(k.yaw), k.y - (major ? 0 : k.height * leaving), k.z - step * cos(k.yaw))
    m.root.rotation.set(major ? 0 : -leaving * 0.24, k.yaw, 0)
    m.animate(time, dt, k)
    if (k.id !== 'female' && k.id !== 'armored') m.root.scale.setScalar(1 - leaving * 0.99)
    if (major) m.root.position.y += 0.037 * sin(time * PI)
  }
  function dispose() {
    for (const m of pool.values()) m.dispose()
    pool.clear()
    group.removeFromParent()
  }
  return { reset, place, trim, dispose }
}
