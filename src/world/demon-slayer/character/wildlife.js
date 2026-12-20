import * as T from 'three'
import { buildings, ease } from '../maps/route.js'

// Articulated porch cats and lane sparrows. Only nearby groups are submitted.
export function wildlife(scene) {
  const ink = 0x29232b,
    cream = 0xffefd0,
    rust = 0xc7672c
  const batches = [
    new T.SphereGeometry(0.5, 12, 8),
    new T.ConeGeometry(0.5, 1, 5),
    new T.BoxGeometry(),
  ].map((geometry) => ({ geometry, parts: [] }))
  const animals = []
  function joint(parent, x, y, z) {
    const node = new T.Object3D()
    node.position.set(x, y, z)
    parent.add(node)
    return node
  }
  function part(parent, shape, color, x, y, z, w, h, d, tilt = 0) {
    const node = joint(parent, x, y, z)
    node.rotation.z = tilt
    node.scale.set(w, h, d)
    batches[shape].parts.push({ node, color: new T.Color(color), animal: animals.length })
    return node
  }
  function cat(b, i) {
    const root = new T.Object3D()
    root.position.set(b.x, b.y + 0.384, b.z)
    root.rotation.y = b.yaw
    root.translateZ(b.d / 2 - 0.36)
    root.translateX(-1.47)
    const fur = [rust, ink, 0x93827a][i % 3]
    const head = joint(root, 0, 0.406, 0.067)
    part(root, 0, fur, 0, 0.204, 0, 0.27, 0.39, 0.273)
    part(root, 0, cream, 0, 0.233, 0.083, 0.195, 0.298, 0.164)
    part(root, 0, fur, 0, 0.121, -0.096, 0.308, 0.228, 0.315)
    part(head, 0, fur, 0, 0, 0, 0.287, 0.246, 0.246)
    part(head, 0, cream, 0, -0.046, 0.054, 0.241, 0.148, 0.165)
    const eyes = []
    for (const s of [-1, 1]) {
      part(head, 1, fur, 0.094 * s, 0.102, 0, 0.116, 0.17, 0.104, -s * 0.32)
      part(head, 1, 0xd18977, 0.094 * s, 0.109, 0.023, 0.068, 0.112, 0.065, -s * 0.32)
      const eye = joint(head, 0.057 * s, 0.012, 0.111)
      eyes.push(eye)
      part(eye, 0, 0xd3ce68, 0, 0, 0, 0.051, 0.045, 0.023)
      part(eye, 0, ink, 0, 0, 0.008, 0.028, 0.044, 0.016)
      part(eye, 0, 0xffffff, -0.006, 0.011, 0.016, 0.011, 0.012, 0.006)
      part(head, 0, cream, 0.028 * s, -0.049, 0.12, 0.073, 0.06, 0.044)
      for (let j = -1; j <= 1; j++)
        part(
          head,
          2,
          0xfde6b8,
          0.092 * s,
          -0.05 + j * 0.009,
          0.136,
          0.118,
          0.002,
          0.002,
          j * s * 0.11,
        )
      part(root, 0, cream, 0.067 * s, 0.121, 0.1, 0.074, 0.214, 0.078)
      part(root, 0, cream, 0.067 * s, 0.035, 0.129, 0.091, 0.069, 0.127)
      part(root, 0, fur, 0.122 * s, 0.105, -0.034, 0.107, 0.186, 0.214)
    }
    part(head, 0, 0x733839, 0, -0.032, 0.142, 0.032, 0.02, 0.02)
    part(root, 0, 0xab2820, 0, 0.328, 0.027, 0.237, 0.039, 0.223)
    part(root, 0, 0xf3b845, 0, 0.302, 0.146, 0.045, 0.049, 0.045)
    const tail = []
    let parent = joint(root, 0.069, 0.079, -0.17)
    for (let j = 0; j < 12; j++) {
      parent = joint(parent, j ? 0.036 : 0, 0, 0)
      part(parent, 0, j === 11 ? cream : j % 4 === 2 ? ink : fur, 0, 0, 0, 0.079, 0.057, 0.056)
      tail.push(parent)
    }
    animals.push({
      root,
      animate(t, player) {
        const a = t + i * 1.7
        const dx = player.x - root.position.x,
          dz = player.z - root.position.z
        const look = Math.atan2(dx, dz) - b.yaw
        head.rotation.y = Math.hypot(dx, dz) < 4 ? 0.82 * Math.sin(look) : 0.41 * Math.sin(a * 0.86)
        head.rotation.x = -0.1 + 0.067 * Math.sin(a * 2) - 0.36 * ease(4, 1, Math.hypot(dx, dz))
        for (const eye of eyes) eye.scale.y = 1 - 0.94 * Math.max(0, Math.cos(a * 1.38)) ** 160
        tail.forEach((bone, j) => {
          bone.rotation.y = -0.213 + 0.055 * Math.sin(a * 2 - j * 0.36)
          bone.rotation.z = 0.021 + 0.032 * Math.sin(a * 1.53 + j * 0.25)
        })
      },
    })
  }
  buildings.filter((b) => b.kind === 'forge').forEach(cat)
  for (let i = 0; i < 12; i++) {
    const root = new T.Object3D()
    const side = i % 2 ? 1 : -1
    const perch = [37, 26, 15, 5, -4, -13][Math.floor(i / 2)]
    const z = perch - 2.4 + 0.66 * Math.sin(i)
    const head = joint(root, 0, 0.136, 0.066)
    part(root, 0, 0x866044, 0, 0.084, 0, 0.118, 0.131, 0.227)
    part(root, 0, cream, 0, 0.073, 0.046, 0.116, 0.101, 0.163)
    part(head, 0, 0x734225, 0, 0, 0, 0.121, 0.112, 0.124)
    part(head, 1, ink, 0, -0.009, 0.076, 0.049, 0.054, 0.038).rotation.x = Math.PI / 2
    part(root, 2, ink, 0, 0.089, -0.137, 0.068, 0.019, 0.143).rotation.x = 0.19
    const wings = []
    for (const s of [-1, 1]) {
      part(head, 0, cream, s * 0.039, -0.014, 0.022, 0.053, 0.059, 0.062)
      part(head, 0, ink, s * 0.045, 0.004, 0.04, 0.022, 0.022, 0.021)
      part(root, 1, 0x764121, s * 0.022, 0.026, 0.024, 0.012, 0.056, 0.012)
      const wing = joint(root, s * 0.044, 0.114, 0)
      wings.push(wing)
      part(wing, 0, 0x573c30, s * 0.069, 0, -0.016, 0.155, 0.035, 0.123)
      for (let j = 0; j < 5; j++)
        part(
          wing,
          0,
          j === 2 ? 0xc79355 : ink,
          s * (0.154 - 0.011 * j),
          0,
          0.024 - 0.024 * j,
          0.129,
          0.021,
          0.029,
        )
    }
    let lift = 0,
      previous = 0
    animals.push({
      root,
      animate(t, player, storm) {
        const near = Math.hypot(player.x - side * 2.96, player.z - z) < 3.35
        const dt = Math.min(0.08, t - previous)
        previous = t
        lift = T.MathUtils.clamp(lift + (near || storm > 0.35 ? 1.5 : -0.45) * dt, 0, 1)
        const u = ease(0, 1, lift)
        const a = t * 2.3 + i * 4.8
        const flight = Math.sin(Math.PI * u)
        root.position.set(
          side * (2.96 + 0.92 * u),
          2.08 * u + flight * 1.1 + (1 - u) * 0.056 * Math.max(0, Math.sin(a)) ** 10,
          z + (perch - z) * u,
        )
        const flap = Math.min(1, flight * 4)
        root.rotation.y = side * (-1.1 + 1.08 * u) + 0.29 * Math.sin(a * 0.52)
        head.rotation.x = (1 - u) * 0.96 * Math.max(0, Math.cos(a * 1.9)) ** 6
        wings.forEach((wing, j) => {
          wing.rotation.y = (j ? 1 : -1) * 1.49 * (1 - flap)
          wing.rotation.z = (j ? 1 : -1) * (-0.34 * (1 - flap) + flap * Math.sin(33 * t + i))
        })
      },
    })
  }
  const material = new T.MeshLambertMaterial()
  for (const batch of batches) {
    const mesh = new T.InstancedMesh(batch.geometry, material, batch.parts.length)
    mesh.name = 'Village wildlife'
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    batch.mesh = mesh
  }
  return (t, night, player, storm) => {
    for (const animal of animals) {
      animal.animate(t, player, storm)
      const p = animal.root.position
      animal.visible = Math.hypot(p.x - player.x, p.z - player.z) < 38
      if (animal.visible) animal.root.updateMatrixWorld()
    }
    for (const { mesh, parts } of batches) {
      let count = 0
      for (const { node, color, animal } of parts)
        if (animals[animal].visible) {
          mesh.setMatrixAt(count, node.matrixWorld)
          mesh.setColorAt(count++, color)
        }
      mesh.visible = !!count
      mesh.count = count
      if (count) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    }
  }
}
