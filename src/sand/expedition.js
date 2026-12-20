import * as T from 'three'
import { kit } from '../sea/kit.js'
import { release } from './interiors.js'
import { tau } from './basin.js'

export const seals = Array.from({ length: 5 }, (_, i) => ({
  id: 'ravine.seal.' + i,
  x: i % 2 ? 2 : -2,
  z: 38 - 7 * i,
  bit: 1 << i,
}))
export function sealAt(x, z) {
  return seals.find((a) => Math.hypot(a.x - x, a.z - z) < 3.55)
}
export function passage(x, z, open) {
  if (z > 44 || z < -156) return false
  if (z > 4)
    return (
      Math.abs(x) < 8 && !seals.some((a) => Math.hypot(a.x - x, a.z - z) < 1.1)
    )
  if (!open) return false
  if (Math.abs(x) < 3.8) return true
  if (Math.hypot(x, z + 34) < 16 && Math.hypot(x + 8, z + 35) > 5) return true
  return Math.hypot(x, z + 110) < 46
}

export function expedition(mission) {
  const scene = new T.Scene(),
    k = kit(scene, 389),
    { part, box, post, rand } = k
  const { data } = mission
  const rock = () => k.pick([0x514856, 0x6a6062, 0x605660, 0x857468])
  const boulder = new T.Mesh(
    new T.DodecahedronGeometry(5, 1),
    new T.MeshStandardMaterial({ color: 0x514453 }),
  )
  boulder.position.set(0, 3, 0)
  const markers = seals.map((a) => {
    post(0x3b3333, a.x, 1, a.z, 1.6, 2, 1.6)
    const seal = new T.Mesh(
      new T.OctahedronGeometry(0.64),
      new T.MeshBasicMaterial({ color: 0xff8148 }),
    )
    seal.position.set(a.x, 2.7, a.z)
    scene.add(seal)
    return seal
  })
  const sun = new T.DirectionalLight(0xffd9a9, 1.7)
  sun.position.set(6, 12, 5)
  scene.background = new T.Color(0xaad4e1)
  scene.fog = new T.FogExp2(0x635a70, 0.015)
  scene.add(boulder, sun, new T.HemisphereLight(0xe9dcff, 0x94727c, 1.22))
  box(0x796c61, 0, -0.3, -54, 132, 0.6, 218)
  box(0x302935, 0, 31, -82, 130, 2, 166)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 22; j++) {
      const z = 48 - j * 2.4
      part('ball', rock(), s * 15, 4, z, 12, 12 + rand() * 26, 12)
      part('ball', 0x436456, s * 10, 1, z, 3, 2 + rand() * 3, 4)
    }
    for (let j = 0; j < 26; j++) {
      const z = -j * 2.6
      if (z < -21 && z > -47) continue
      part('ball', rock(), s * 12, 9, z, 15, 49, 12)
      if (j % 3 === 0) post(0xc18042, s * 3.9, 1, z, 0.54, 2, 0.54)
    }
  }
  for (const [cz, r] of [
    [-34, 16],
    [-110, 46],
  ]) {
    for (let j = 0; j < 76; j++) {
      const angle = (j * tau) / 76,
        x = (r + 6) * Math.sin(angle),
        z = cz + (r + 6) * Math.cos(angle)
      if (Math.abs(x) < 10 && (z > cz || cz === -34)) continue
      part('ball', rock(), x, 8, z, 13, 48 + rand() * 23, 13, rand())
      part('ball', rock(), x, 1, z, 15, rand() * 9, 15)
    }
    const glow = new T.PointLight(0xff9b51, 330, 42)
    glow.position.set(0, 7, cz)
    scene.add(glow)
  }
  // Interrupt the tunnel walls where they cross the ritual hall.
  const slate = 0x453541
  post(slate, -8, 3, -35, 8, 6, 8)
  part('ball', 0x85625b, -8, 9, -35, 8, 12, 7)
  part('ball', slate, -8, 16, -35, 6, 6, 6)
  for (let j = -2; j <= 2; j++) {
    post(0xe99947, -8 + j * 0.83, 16, -32.3, 0.51, 0.93, 0.6)
    part('cone', slate, -8 + j * 1.5, 20, -35, 1.2, 6 - Math.abs(j), 1.2)
  }
  for (let i = 0; i < 10; i++)
    post(
      0xb87949,
      11 * Math.sin((i * tau) / 10),
      0.06,
      -34 + 11 * Math.cos((i * tau) / 10),
      2,
      0.12,
      2,
    )
  const formation = new T.Group()
  scene.add(formation)
  const puppets = kit(formation, 28)
  for (let i = 0; i < 100; i++) {
    const angle = (i * tau) / 25,
      r = 18 + Math.floor(i / 25) * 5
    puppets.origin(
      r * Math.sin(angle),
      3 + Math.floor(i / 25) * 3,
      r * Math.cos(angle),
      angle + Math.PI,
    )
    puppets.post(0x91332b, 0, 0, 0, 1.1, 2, 0.75)
    puppets.ball(0xf2ce88, 0, 1.43, 0, 0.82, 0.92, 0.8)
    for (const s of [-1, 1]) {
      puppets.box(0xb99061, s * 0.8, 0.4, 0, 1.2, 0.19, 0.24, 0, 0, s * 0.36)
      puppets.box(slate, s * 0.3, -1.49, 0, 0.24, 1.16, 0.25)
    }
  }
  puppets.finish()
  formation.position.z = -110
  k.finish()
  let x = 0,
    z = 43
  return {
    scene,
    dispose: () => release(scene),
    activate() {
      const a = sealAt(x, z)
      if (a) {
        data.seals |= a.bit
        mission.save()
      }
    },
    move(camera, dx, dz, t) {
      if (passage(x + dx, z, data.seals === 31)) x += dx
      if (passage(x, z + dz, data.seals === 31)) z += dz
      camera.position.set(x, 1.68, z)
      boulder.visible = data.seals !== 31
      let remaining = 0
      markers.forEach((mesh, i) => {
        mesh.visible = !(data.seals & seals[i].bit)
        if (mesh.visible) remaining++
        mesh.rotation.y = t * 2
      })
      formation.visible = z < -53
      formation.rotation.y = t * 0.11
      formation.position.y = 1 + Math.sin(t * 1.7)
      const a = sealAt(x, z)
      return (
        (z < -64
          ? 'Marionette arena · 100 constructs'
          : z < -50
            ? 'Deep passage'
            : z < -18
              ? 'Hall of the Watcher'
              : z < 0
                ? 'Entrance tunnel'
                : remaining
                  ? a && !(data.seals & a.bit)
                    ? 'E   Release seal'
                    : 'Ravine · ' + remaining + ' seals remaining'
                  : 'Barrier open · Follow the lanterns') + '     Q   Return'
      )
    },
  }
}
