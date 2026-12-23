import { entranceAt } from '../character/acting.js'
import { holdView } from './held-view.js'
import { performer, perform } from '../character/ensemble.js'
import { arena } from './arena.js'
import { conflagration, scars } from './ash.js'
import { rescue } from './rescue.js'
import * as T from 'three'
import { random } from '../../../shared/math.js'
import { resident } from '../character/resident.js'

const tau = Math.PI * 2
export function stage(chapter, world, follow) {
  const scene = [0, 4, 5, 6].includes(chapter) ? world : new T.Scene()
  const root = new T.Group()
  scene.add(root)
  const borrowed = []
  const rng = random(2334)
  const cube = new T.BoxGeometry(),
    sphere = new T.SphereGeometry(1, 22, 14),
    stone = new T.IcosahedronGeometry(1, 0)
  const paints = new Map()
  function mesh(geo, color, x, y, z, w = 1, h = 1, d = 1, parent = root) {
    if (!paints.has(color))
      paints.set(
        color,
        color.isMaterial ? color : new T.MeshStandardMaterial({ color, roughness: 0.77 }),
      )
    const o = new T.Mesh(geo, paints.get(color))
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    parent.add(o)
    return o
  }
  const glow = (color) => new T.MeshBasicMaterial({ color })
  const box = (...args) => mesh(cube, ...args)
  const ring = (x, y, z, r, ink) => mesh(new T.TorusGeometry(r, 0.018, 8, 64), ink, x, y, z)
  const lit = (color, x, y, z, power, reach) => {
    const light = new T.PointLight(color, power, reach)
    light.position.set(x, y, z)
    root.add(light)
    return light
  }
  const oldFog = scene.fog
  let update
  const distant = []
  const release = scene === world ? holdView(scene, root) : null
  if ([4, 5, 6].includes(chapter)) {
    update = arena(root, chapter, follow, borrowed)
  } else if (!chapter) {
    scene.fog = new T.FogExp2(0x915546, 0.029)
    // During this short corridor only, skip instance cells beyond the
    // smoke. Keep the terrain backdrop. Layers survive LOD updates.
    const center = new T.Vector3(0, 2, 24)
    scene.traverse((o) => {
      if (
        o.isInstancedMesh &&
        o.boundingSphere &&
        o.parent === world &&
        o.boundingSphere.distanceToPoint(center) > 114
      ) {
        distant.push([o, o.layers.mask])
        o.layers.disable(0)
      }
    })
    const embers = glow(0xffb34c)
    const hearths = [],
      sparks = []
    // Break a section of roof down over the market, with a clear strip through the center.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const z = 5 + j * 4.5 + rng(),
          x = side * (4.5 + rng())
        const height = 0.7 + rng() * 2.4
        for (let i = 0; i < 34; i++) {
          const s = 0.18 + rng() * 0.89
          const rock = mesh(
            stone,
            i % 3 ? 0x615357 : 0x996641,
            x + (rng() - 0.5) * 3,
            height * rng() * 0.6,
            z + rng() * 3,
            s,
            s * 0.77,
            s * 0.84,
          )
          rock.rotation.set(rng() * 4, rng() * 6, rng() * 4)
        }
        for (let i = 0; i < 8; i++) {
          const beam = box(
            i % 2 ? 0x493029 : 0x301f23,
            x,
            height * rng(),
            z + 1,
            0.19,
            0.22,
            3 + rng() * 3,
          )
          beam.rotation.set(0.3 + rng() * 0.7, side * rng() * 0.77, 0.2)
        }
        const roof = box(0x56352d, x, height, z, 3, 0.18, 3.7)
        roof.rotation.set(-0.51, side * 0.3, side * 0.49)
        for (let k = -6; k <= 6; k++)
          mesh(cube, k % 3 ? 0x803c2b : 0x974932, k * 0.075, 0.89, 0, 0.062, 1.2, 1, roof)
        if (j % 2 === 0) hearths.push({ x, y: height, z })
        // The door clearance remains outside the central running line.
        // A torn upper bay leaves exposed posts, laths and diagonal rafters.
        if (j % 3 !== 1) {
          const bay = box(0x271f21, side * 5.71, 3.41, z, 0.11, 4.4, 3.51)
          bay.rotation.x = side * 0.055
          for (const k of [-1, 1]) {
            const post = box(0x493029, side * 5.41, 3.17, z + k * 1.79, 0.31, 5.36, 0.26)
            post.rotation.x = side * 0.062
          }
          for (let i = 0; i < 7; i++) {
            const slat = box(
              i % 2 ? 0x56352d : 0x493029,
              side * 5.53,
              3.24 + i * 0.35,
              z + 0.24,
              0.14,
              0.128,
              1.18 + 1.7 * rng(),
            )
            slat.rotation.x = side * 0.12 * (rng() + 0.5)
          }
          for (let i = -3; i <= 3; i++) {
            const joist = box(
              0x351f23,
              side * 4.92,
              5.54 + i * 0.143,
              z + i * 0.53,
              1.6 + rng(),
              0.156,
              0.19,
            )
            joist.rotation.z = side * (0.28 + rng() * 0.46)
          }
          const brace = box(0x51312c, side * 5.2, 3.42, z, 0.23, 0.22, 4.96)
          brace.rotation.x = -side * 0.911
        }
        // Cracked clay tiles, loose lintels and a charred lattice.
        for (let n = 0; n < 33; n++) {
          const chip = box(
            n % 2 ? 0x904634 : 0x634042,
            x + (rng() - 0.5) * 3.81,
            0.09 + rng() * 0.36,
            z + rng() * 3,
            0.24 + rng() * 0.31,
            0.052,
            0.37,
          )
          chip.rotation.set(rng() * 0.65, rng() * 6, rng() * 0.57)
        }
        for (let n = 0; n < 4; n++) {
          const plank = box(0x351f23, x + side * 0.53, 0.57 + n * 0.17, z + 2.62, 0.09, 0.111, 2.3)
          plank.rotation.set(0.3, n * 0.07, 0.17)
        }
      }
    }
    for (let i = 0; i < 97; i++) {
      const o = mesh(
        stone,
        0x594849,
        rng() * 8 - 4,
        0.04,
        10 + rng() * 24,
        0.12 + rng() * 0.35,
        0.08,
        0.13,
      )
      o.rotation.y = rng() * 6
    }
    for (let i = 0; i < 650; i++) {
      const x = (rng() - 0.5) * 9.6,
        z = 6 + rng() * 29
      const size = 0.023 + rng() ** 3 * 0.18
      const rock = mesh(
        stone,
        i % 3 ? 0x594849 : 0x615357,
        x,
        0.041,
        z,
        size,
        size * 0.63,
        size * 1.39,
      )
      rock.rotation.set(0.23, rng() * 6.28, rng() * 0.53)
    }
    // Freeze parent transforms (including the tiles on tilted roof sections)
    // before replacing loose rubble with one instance batch per material.
    root.updateMatrixWorld(true)
    const batches = new Map()
    root.traverse((o) => {
      if (!o.isMesh || (o.geometry !== cube && o.geometry !== stone)) return
      const key = o.geometry.id + '-' + o.material.id
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key).push(o)
    })
    for (const list of batches.values()) {
      const batch = new T.InstancedMesh(list[0].geometry, list[0].material, list.length)
      list.forEach((o, i) => {
        batch.setMatrixAt(i, o.matrixWorld)
        o.removeFromParent()
      })
      root.add(batch)
    }
    batches.clear()
    scars(root, hearths)
    const particles = conflagration(root, hearths)
    const animateRescue = rescue(root, box, particles)
    const collapse = new T.Group()
    root.add(collapse)
    collapse.position.set(-4, 0, 8.2)
    for (let i = 0; i < 24; i++)
      mesh(
        cube,
        i % 3 ? 0x513430 : 0x966747,
        rng() * 2,
        1 + rng() * 4,
        rng() * 1.6,
        0.17,
        5 + rng() * 4,
        0.27,
        collapse,
      )
    for (let i = 0; i < 235; i++)
      sparks.push(
        mesh(stone, embers, rng() * 11 - 5.5, rng() * 7, 6 + rng() * 29, 0.014, 0.042, 0.018),
      )
    const swarm = new T.InstancedMesh(stone, embers, sparks.length)
    swarm.frustumCulled = false
    swarm.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(swarm)
    for (const spark of sparks) spark.removeFromParent()
    const light = lit(0xff641d, 2.8, 1.6, 22, 37, 9)
    const gold = glow(0xffdd89)
    const mark = ring(0, 0.14, 23, 0.88, gold)
    const target = mesh(new T.OctahedronGeometry(0.17), gold, 0, 1.55, 23, 0.63, 1.51, 0.63)
    mark.rotation.x = -Math.PI / 2
    update = (t, state) => {
      const { beat, age } = state
      animateRescue(t, state)
      const falling = beat.id !== 'wake'
      collapse.rotation.z = falling
        ? -1.52 * (beat.id === 'investigate' ? Math.min(1, age * 1.5) ** 2 : 1)
        : 0
      mark.visible = !!beat.to
      mark.position.z = beat.to ?? 23
      target.visible = mark.visible
      target.position.z = mark.position.z
      target.position.y = 1.5 + 0.16 * Math.sin(2 * t)
      target.rotation.y = t * 1.8
      mark.scale.setScalar(1 + 0.1 * Math.sin(t * 4))
      light.intensity = 37 + 7 * Math.sin(t * 19)
      sparks.forEach((o, i) => {
        o.position.y = (i * 0.74 + t * (1 + (i % 3) * 0.48)) % 9
        o.rotation.z = Math.sin(i + t * 4)
        o.updateMatrix()
        swarm.setMatrixAt(i, o.matrix)
      })
      swarm.instanceMatrix.needsUpdate = true
    }
  } else if (chapter === 1) {
    scene.background = new T.Color(0xfffdfa)
    scene.fog = new T.Fog(0xfffdfa, 4, 19)
    root.add(new T.HemisphereLight(0xfff8df, 0xf9d9c8, 2.4))
    lit(0xffdc9d, -2, 4, 4, 34, 10)
    const elder = resident(1, { coat: 0x263752, belt: 0xb88244, hair: 0xede3d4, skin: 0xd49d75 })
    root.add(elder.actor)
    const head = elder.actor.getObjectByName('head')
    mesh(sphere, 0xf4eddd, 0, -0.107, 0.124, 0.103, 0.173, 0.063, head)
    for (const s of [-1, 1]) {
      mesh(sphere, 0xfff2d6, s * 0.051, 0.021, 0.142, 0.066, 0.022, 0.025, head).rotation.z =
        s * 0.24
      mesh(sphere, 0xf4eddd, s * 0.101, 0.065, 0, 0.05, 0.151, 0.132, head)
    }
    mesh(new T.CylinderGeometry(0.207, 0.359, 0.96, 32), 0x29395c, 0, 0.51, 0)
    mesh(new T.CylinderGeometry(0.352, 0.36, 0.043, 32), 0xe7b368, 0, 0.055, 0)
    const gold = glow(0xe5a439)
    mesh(new T.CylinderGeometry(0.02, 0.027, 1.94, 12), 0x694429, 0.42, 0.97, 0.08)
    ring(0.42, 2, 0.08, 0.133, gold)
    mesh(sphere, 0xf5bc62, 0.42, 2, 0.08, 0.072, 0.072, 0.072)
    for (let i = 0; i < 11; i++)
      ring(
        0,
        0.001,
        -0.1,
        0.63 + i * 0.51,
        new T.MeshBasicMaterial({ color: 0xd9ae65, transparent: true, opacity: 0.53 - i * 0.04 }),
      ).rotation.x = -Math.PI / 2
    const ritual = Array.from({ length: 3 }, (_, i) =>
      ring(0, 1.28, 0.11, 0.56 + i * 0.17, glow(0x66ddea)),
    )
    const orbit = Array.from({ length: 10 }, () => ring(0, 0, 0, 0.15, gold))
    elder.name = 'Sage'
    update = (t, state) => {
      const { charge, beat } = state
      ritual.forEach((o, i) => {
        o.visible = beat.id === 'focus' && i < charge
        o.rotation.x = 1.19 + 0.24 * Math.sin(t + i)
        o.position.y = 1 + 0.24 * i + 0.08 * Math.sin(i + t * 4)
      })
      elder.pose({ x: 0, z: 0, yaw: 0 }, t, 0, 1)
      perform(elder, t, state)
      orbit.forEach((o, i) => {
        const a = t * 0.13 + (i * tau) / 10
        o.position.set(1.43 * Math.cos(a), 1.48 + Math.sin(a) * 1.37, -0.48)
        o.rotation.y = 0.5 * Math.sin(t + i)
        o.scale.setScalar(i < charge ? 1.52 : 1)
      })
    }
  } else {
    scene.background = new T.Color(0x281d25)
    root.add(new T.HemisphereLight(0xffefd5, 0x967679, 1.35))
    lit(0xffb45f, -1, 2.8, 1.34, 14, 7)
    lit(0xafdfff, 2, 2.6, -1.65, 18, 6)
    box(0x705141, 0, 1.8, -2.8, 10, 4, 0.17)
    for (let i = -15; i <= 15; i++) {
      box(i % 2 ? 0x553d35 : 0x624739, i * 0.32, -0.075, 1, 0.31, 0.15, 10)
      box(0x402b27, i * 0.32, 1.74, -2.67, 0.023, 3.7, 0.13)
    }
    for (let i = -2; i <= 2; i++) {
      box(0x211e23, i * 2, 1.8, -2.42, 0.21, 4, 0.31)
      box(glow(0xeecfa6), i * 2, 2, -2.57, 1.67, 1.74, 0.1)
      for (let j = -3; j <= 3; j++) {
        box(0x462d28, i * 2 + j * 0.22, 2, -2.46, 0.034, 1.74, 0.04)
        box(0x462d28, i * 2, 2 + j * 0.22, -2.46, 1.68, 0.044, 0.05)
      }
    }
    for (const y of [0.57, 1, 2.95, 3.3]) box(0x321f1c, 0, y, -2.37, 10, 0.13, 0.29)
    const briefing = chapter === 7
    const chairStart = root.children.length
    for (const s of [-1, 1]) {
      box(0x694133, s * 0.29, 0.83, 2.7, 0.13, 0.09, 0.66)
      mesh(
        new T.CylinderGeometry(0.072, 0.083, 0.48, 18),
        0x171721,
        s * 0.29,
        0.925,
        2.76,
      ).rotation.x = Math.PI / 2
      mesh(sphere, 0xd69874, s * 0.29, 0.923, 2.416, 0.072, 0.054, 0.109)
      for (let j = -2; j <= 1; j++)
        mesh(sphere, 0xcd9072, s * 0.29 + j * 0.029, 0.904, 2.33, 0.016, 0.033, 0.062)
      for (let i = 0; i < 6; i++)
        mesh(new T.TorusGeometry(0.094, 0.016, 6, 20), 0xcc965f, s * 0.29, 0.907, 2.54 + i * 0.035)
    }
    box(0x352727, 0, 0.49, 3, 0.65, 0.1, 0.64)
    const bindings = root.children.slice(chairStart)
    const party = briefing ? ['Tsunade'] : ['kakashi', 'sakura', 'naruto', 'Shinobi', 'Hinata']
    const cast = party.map((id, i) => {
      const loan = id === id.toLowerCase()
      const model = loan ? follow.companion(id) : performer(id)
      root.add(model.actor)
      if (loan) borrowed.push(model.actor)
      const shade = mesh(new T.CircleGeometry(0.415, 32), 0x37282a, 0, 0.007, 0)
      shade.rotation.x = -Math.PI / 2
      return { model, shade, x: [0, -1.08, 1.08, 2.14, -1.89][i] }
    })
    if (briefing) {
      box(0x4b2b2a, 0, 0.86, 1, 3, 0.13, 0.84)
      for (let i = 0; i < 7; i++)
        box(i % 2 ? 0xd6b477 : 0x502825, 0.74, 0.952 + i * 0.045, 0.92, 0.36, 0.044, 0.51)
      for (let i = 0; i < 5; i++)
        mesh(
          new T.CylinderGeometry(0.052, 0.052, 0.44, 24),
          i % 2 ? 0xad4d33 : 0xf4db9d,
          -0.64 + i * 0.028,
          0.975 + i * 0.087,
          1.02,
        ).rotation.z = Math.PI / 2
    }
    const flash = lit(0xff9d52, 2, 2, -1, 0, 7)
    update = (t, state) => {
      const { beat, dt, age } = state
      const released = beat.id === 'release-4' || beat.id === 'release-5'
      bindings.forEach((o) => (o.visible = !briefing && !released))
      flash.intensity = state.flashes!==false && beat.id === 'blast' ? 140 * Math.exp(-age * 5) : 0
      cast.forEach(({ model, x, shade }, i) => {
        const { actor } = model
        const entrance = (beat.id === 'question-8' && i === 3) || (beat.id === 'witness' && i === 4)
        const { remaining: step, speed } = entranceAt(entrance ? age : 2)
        actor.visible = shade.visible =
          i < 3 ||
          (i === 3 && beat.id === 'question-8') ||
          (i === 4 && (beat.id === 'witness' || released))
        if (!actor.visible) return
        actor.position.set(
          x + (x < 0 ? -1 : 1) * step * 1.42,
          0,
          i >= 3 ? 0.47 - step * 0.74 : i ? -0.32 : 0.29,
        )
        actor.rotation.y = -x * 0.31 - Math.sign(x) * step * 0.51
        shade.position.set(actor.position.x, 0.008, actor.position.z)
        model.animate(dt, speed, false)
        perform(model, t, state, i)
        if (beat.id === 'blast') model.rig.head.rotation.y += 0.79 * Math.min(1, age * 3)
      })
    }
  }
  return {
    scene,
    update,
    dispose() {
      release?.()
      scene.fog = oldFog
      for (const [o, mask] of distant) o.layers.mask = mask
      update.dispose?.()
      for (const actor of borrowed) actor.removeFromParent()
      root.removeFromParent()
      const owned = new Set([cube, stone, sphere])
      root.traverse((o) => {
        if (o.geometry) {
          owned.add(o.geometry)
          owned.add(o.material)
        }
        o.dispose?.()
      })
      owned.forEach((o) => o.dispose())
    },
  }
}
