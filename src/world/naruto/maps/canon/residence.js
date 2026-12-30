import * as T from 'three/webgpu'
import { dome } from '../sand/basin.js'
import { kit } from '../sand/kit.js'
import { reached } from '../../../../story/canon/route.js'

const { sin, cos, max, hypot, PI } = Math
const tau = 2 * PI
const red = 0x983d32, wood = 0x522f29, paper = 0xffdda4, trim = 0xeda746
const radius = 26.85
export function rubbleHeight(x, z) {
  const u = x - dome.x, v = z - dome.z
  const d = hypot(u, v)
  if (d > radius) return
  const t = 1 - (d / radius) ** 2
  return t * (5.16 + 0.78 * sin(u * 0.37 + v * 0.14) + 0.42 * cos(0.51 * v) + 0.25 * sin(u * 0.66 + v * 0.55))
}
function fallen(group) {
  // The top surface and the player's feet use the same height function.
  const positions = [0, rubbleHeight(dome.x, dome.z), 0], colors = [], triangles = []
  const color = new T.Color(0xbe724d)
  colors.push(...color.toArray())
  for (let i = 1; i <= 49; i++) {
    for (let j = 0; j < 180; j++) {
      const a = j / 180 * tau
      const x = sin(a) * radius * i / 49, z = cos(a) * radius * i / 49
      const h = rubbleHeight(dome.x + x, dome.z + z) ?? 0
      positions.push(x, h + 0.01, z)
      color.set(0xd88e64).multiplyScalar(0.71 + 0.16 * sin(i * 33.4 + j * 112.88) + 0.08 * cos(x * 0.31))
      colors.push(...color.toArray())
      const m = (i - 1) * 180 + 1, u = m + j, v = m + (j + 1) % 180
      if (i === 1) triangles.push(0, u, v)
      else triangles.push(u - 180, u, v, u - 180, v, v - 180)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(triangles)
  g.computeVertexNormals()
  const pile = new T.Mesh(g, new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.97 }))
  pile.castShadow = pile.receiveShadow = true
  group.add(pile)
  const k = kit(group, 314)
  for (let i = 0; i < 810; i++) {
    const d = Math.sqrt(k.rand()) * (radius - 0.61), a = k.rand() * tau
    const u = d * sin(a), v = d * cos(a)
    const s = 0.29 + k.rand() * k.rand() * 2.68
    k.box(k.pick([red, 0xd99765, 0x9e4a33, 0xffcea1, 0xbc7051, 0xd68850]),
      u, rubbleHeight(dome.x + u, dome.z + v) - 0.06, v, s, 0.09 + 0.13 * s, 0.49 * s,
      a - 0.14 + k.rand() * 0.28, 0.28 + 0.2 * sin(a), 0.08 * cos(i))
  }
  k.finish()
  group.position.set(dome.x, 0, dome.z)
}

function meetingRoom(group, field) {
  const k = kit(group, field ? 805 : 413, undefined, 0, { glass: new T.BoxGeometry() })
  const panel = field ? 0x376061 : red, plaster = field ? 0xb99063 : 0xeac09b
  k.part('disk', 0xb3724d, 0, -0.13, 0, 16.4, 0.24, 16.4)
  k.part('disk', wood, 0, 5.4, 0, 16.8, 0.25, 16.8)
  for (let j = 0; j < 18; j++) {
    const a = tau * j / 18
    k.origin(7.71 * sin(a), 0, 7.71 * cos(a), a + PI)
    k.box(plaster, 0, 2.62, 0, 2.93, 5.36, 0.24)
    k.box(wood, 0, 0.54, 0.099, 2.81, 1.06, 0.2)
    k.post(wood, -1.32, 2.67, 0.29, 0.21, 5.39, 0.21)
    for (const h of [0.14, 1.06, 4.37, 5.17]) {
      k.box(wood, 0, h, 0.23, 2.83, 0.13, 0.15)
      k.box(trim, 0, h + 0.058, 0.32, 2.84, 0.017, 0.021)
    }
    if (j % 3 === 0) {
      k.box(panel, 0, 2.98, 0.34, 1.31, 2.73, 0.07)
      for (const s of [-1, 1]) {
        k.box(trim, s * 0.56, 2.96, 0.38, 0.042, 2.73, 0.02)
        k.box(paper, 0, 3.11 + s * 0.38, 0.389, 0.72, 0.081, 0.02)
        k.box(paper, 0, 3.11 + s * 0.23, 0.39, 0.54, 0.064, 0.03)
      }
      k.box(paper, 0, 3.11, 0.394, 0.074, 0.52, 0.031)
      k.box(trim, 0, 2.18, 0.39, 0.26, 0.26, 0.022, 0, 0, PI / 4)
    } else if ((j + Number(field)) % 2) {
      k.box(wood, 0, 2.73, 0.18, 2.21, 2.55, 0.21)
      k.part('glass', 0xffdfa4, 0, 2.75, 0.31, 2.03, 2.25, 0.028)
      for (let u = -3; u <= 3; u++) {
        k.box(wood, u * 0.27, 2.75, 0.36, 0.044, 2.31, 0.05)
        k.box(wood, 0, 2.75 + u * 0.31, 0.37, 2.14, 0.046, 0.054)
      }
    } else {
      k.box(wood, 0, 1.81, 0.26, 2.32, 3.46, 0.53)
      for (let h = 0; h < 5; h++) {
        k.box(0x683c2f, 0, 0.52 + h * 0.63, 0.48, 2.32, 0.096, 0.55)
        for (let n = 0; n < 11; n++) {
          const s = 0.31 + k.rand() * 0.2
          k.post(k.pick([paper, panel, 0xbd7956]), (n - 5) * 0.177, 0.575 + h * 0.63 + s / 2, 0.57, 0.16, s, 0.16)
          k.post(trim, (n - 5) * 0.177, 0.74 + h * 0.63, 0.57, 0.173, 0.041, 0.173)
        }
      }
    }
    k.box(wood, 0, 5.17, 3.92, 0.18, 0.26, 7.8)
    if (j % 3 === 0) {
      k.post(wood, 0, 4.46, 2.82, 0.05, 1.44, 0.05)
      k.part('glass', paper, 0, 3.71, 2.82, 0.54, 0.61, 0.54)
      for (const h of [3.39, 4.03]) k.post(wood, 0, h, 2.82, 0.67, 0.07, 0.67)
    }
  }
  k.origin()
  k.part('disk', panel, 0, 0.001, 0, 8.13, 0.012, 8.13)
  k.part('disk', trim, 0, 0.009, 0, 7.83, 0.009, 7.83)
  k.part('disk', panel, 0, 0.015, 0, 7.7, 0.007, 7.7)
  k.box(wood, 0, 0.84, 0, 3.21, 0.19, 1.78)
  k.box(trim, 0, 0.87, 0, 3.26, 0.036, 1.81)
  for (const s of [-1, 1]) for (const d of [-1, 1]) k.post(wood, s * 1.28, 0.44, 0.61 * d, 0.24, 0.87, 0.24)
  k.box(paper, 0, 0.943, 0, 2.41, 0.009, 1.34)
  for (const s of [-1, 1]) k.post(trim, s * 1.22, 0.951, 0, 0.094, 1.43, 0.094, 0, PI / 2)
  for (let i = 0; i < 34; i++) {
    const a = k.rand() * tau, d = k.rand() * 0.57
    k.post(panel, 1.63 * d * sin(a), 0.956, d * cos(a), 0.12, 0.014, 0.12)
  }
  k.finish()
  group.traverse(o => { o.castShadow = false })
}

export function residence(scene, damage, door) {
  let down = false, settled = false
  const pile = new T.Group(), room = new T.Group()
  room.visible = pile.visible = false
  scene.add(room, pile)
  let meeting
  function set(id) {
    room.visible = id === 'strategy' || id === 'road'
    if (!room.visible) return
    if (id !== meeting) {
      remove(room)
      meeting = id
      meetingRoom(room, id === 'road')
    }
    if (id === 'road') room.position.set(172, 6, -617)
    else room.position.set(dome.x, 14, dome.z)
    const { x, y, z } = room.position
    return { x, y: y + 0.02, z }
  }
  function update(id, age) {
    if (!reached({ id }, 'breach') || settled) return
    if (!down) {
      down = true
      damage.toggle(dome.id, true)
      door(dome.id, false)
      fallen(pile)
      damage.debris = rubbleHeight
      pile.visible = true
    }
    const seconds = id === 'breach' ? age : 3
    damage.sink(dome, seconds, { x: 0.37, z: 0.929 })
    pile.scale.y = max(0.001, T.MathUtils.smoothstep(seconds, 0.48, 1.56))
    if (seconds >= 1.93) {
      settled = true
      damage.settled()
    }
  }
  function remove(node) {
    const resources = new Set()
    node.traverse(o => {
      if (o.isMesh) {
        resources.add(o.geometry)
        resources.add(o.material)
        if (o.isInstancedMesh) o.dispose()
      }
    })
    for (const r of resources) r.dispose()
    node.clear()
  }
  return { set, update, dispose() {
    remove(room)
    remove(pile)
    scene.remove(room, pile)
  } }
}
