import * as nodes from './material-nodes.js'
import { airspace } from '../airspace.js'
import * as T from 'three/webgpu'
import { local } from './engine.js'

// One live instance buffer per primitive. Refill only when the camera leaves
// its cell or the activity band changes. No pending jobs survive a teleport.
// Low, irregular acacia pads edged with paired lanceolate leaf clusters.
function canopy() {
  const geo = new T.IcosahedronGeometry(0.43, 1)
  const a = geo.attributes.position
  const vertices = []
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i)
    const r = 1 + 0.12 * Math.sin(x * 17 + y * 13 + z * 21)
    vertices.push(x * r, y * r * 0.86, z * r)
  }
  for (let i = 0; i < 78; i++) {
    const t = i * 2.4,
      r = 0.29 + 0.13 * Math.sin(i * 13)
    const dx = Math.sin(t),
      dz = Math.cos(t)
    const x = dx * r,
      y = 0.16 * Math.sin(i * 8) + 0.075,
      z = dz * r
    const v = [x - dx * 0.12, y, z - dz * 0.12],
      tip = [x + dx * 0.16, y + 0.04 + 0.11 * Math.cos(i), z + dz * 0.16]
    for (const side of [-1, 1]) {
      const e = [x + side * 0.071 * dz, y + 0.06, z - side * 0.071 * dx]
      vertices.push(...v, ...(side > 0 ? e : tip), ...(side > 0 ? tip : e))
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.deleteAttribute('uv')
  geo.computeVertexNormals()
  return geo
}
export function stream(scene, plan, compose, damage) {
  const root = new T.Group()
  scene.add(root)
  const wind = { value: 0 },
    clock = { value: 0 }
  const solid = new T.MeshLambertNodeMaterial()
  const lamp = new T.MeshBasicNodeMaterial()
  const fabric = new T.MeshLambertNodeMaterial({ side: T.DoubleSide })
  nodes.clothWind(fabric, { wind: wind, clock: clock })
  const shapes = {
    box: new T.BoxGeometry(),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    bowl: new T.CylinderGeometry(0.5, 0.36, 1, 10),
    orb: new T.SphereGeometry(0.5, 10, 7),
    light: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    fabric: new T.PlaneGeometry(1, 1, 5, 4),
  }
  // Motion stays in local space until the final instance transform.
  // Upper pivots suspend tags and arms, roots hold plant stems in place.
  const animated = {}
  function motion(name, shape, move) {
    shapes[name] = shape
    animated[name] = move(solid.clone(), { clock, wind })
  }
  motion('canopy', canopy(), nodes.canopyMotion)
  motion('sprout', shapes.orb.clone(), nodes.sproutMotion)
  motion('joint', shapes.box.clone(), nodes.jointMotion)
  motion('tag', shapes.box.clone(), nodes.tagMotion)
  motion('wing', shapes.box.clone(), nodes.wingMotion)
  animated.canopy.side = T.DoubleSide
  // A soft footprint of light on the sand costs one shared draw at dusk.
  shapes.glow = new T.PlaneGeometry()
  const glow = new T.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  nodes.falloff(glow)
  animated.glow = glow
  // Soft, local contact occlusion under stalls, pots and walls.
  shapes.contact = new T.PlaneGeometry()
  const contact = new T.MeshBasicNodeMaterial({
    color: 0x603424,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  })
  nodes.falloff(contact)
  animated.contact = contact
  const air = airspace(damage?.broken)
  const pools = {},
    pose = new T.Object3D(),
    color = new T.Color()
  function add(type, c, x, y, z, w, h, d, rx = 0, rz = 0, ry = 0) {
    let m = pools[type]
    if (!m || m.count === m.instanceMatrix.count) {
      const next = new T.InstancedMesh(
        shapes[type],
        type === 'fabric' ? fabric : type === 'light' ? lamp : animated[type] || solid,
        m ? m.count * 2 : 256,
      )
      next.count = m?.count || 0
      next.frustumCulled = false
      next.receiveShadow = type !== 'glow' && type !== 'contact' && type !== 'light'
      next.castShadow = next.receiveShadow && type !== 'fabric'
      next.setColorAt(0, color)
      if (m) {
        next.instanceMatrix.array.set(m.instanceMatrix.array)
        next.instanceColor.array.set(m.instanceColor.array)
        root.remove(m)
        m.dispose()
      }
      pools[type] = next
      m = next
      root.add(m)
    }
    const p = local(current, x, z)
    pose.position.set(p.x, current.y + y, p.z)
    pose.scale.set(w, h, d)
    pose.rotation.set(rx, current.yaw + ry, rz, 'YXZ')
    pose.updateMatrix()
    if (
      pose.position.y > 1.95 &&
      (type === 'fabric' ||
        current.category === 'overhead' ||
        current.type === 'awning' ||
        (type === 'box' && Math.max(w, d) > 1.3 && h < 0.45))
    )
      air.add(pose.matrix, type === 'fabric' ? 0.31 : 0.04)
    m.setMatrixAt(m.count, pose.matrix)
    m.setColorAt(m.count++, color.setHex(c))
  }
  let current,
    previous = '',
    count = 0,
    active = []
  function update(camera, t, storm, night, phase, day) {
    clock.value = t * 2.4
    wind.value = 0.055 + 0.17 * storm
    glow.opacity = 0.38 * night * night
    const lit = night > 0.12
    lamp.color.setScalar(1 + night * 2.7)
    const { x, y, z } = camera.position
    const k = [
      Math.floor(x / 6),
      Math.floor(z / 6),
      Math.floor(y / 8),
      phase,
      day,
      lit,
      damage?.revision,
    ].join()
    if (k === previous) return
    previous = k
    air.reset()
    for (const m of Object.values(pools)) m.count = 0
    active = []
    count = 0
    for (const a of plan.tiles.around(x, z, 150)) {
      if (damage?.broken.has(a.building) || damage?.broken.has(a.other)) continue
      const d = Math.hypot(x - a.x, y - a.y, z - a.z)
      if (d > a.lod[2] || (!a.r && d > a.lod[1])) continue
      current = a
      compose(add, a, d < a.lod[0] ? 0 : d < a.lod[1] ? 1 : 2, phase, day)
      if (lit && a.animation === 'light' && d < 35)
        add('glow', 0xffa345, 0, 0.029 - a.y, 0.94, 4, 4, 1, -Math.PI / 2)
      if (d < 40) {
        if (a.r) add('contact', 0xffffff, 0, 0.038, 0, 4 * a.r, 3 * a.r, 1, -Math.PI / 2)
        if (a.type === 'porch') add('contact', 0xffffff, 0, 0.05, -1.43, 6.3, 2.7, 1, -Math.PI / 2)
        if (a.type === 'terrace') add('contact', 0xffffff, 0, 0.025, 0, 6.3, 4.7, 1, -Math.PI / 2)
      }
      active.push(a)
    }
    for (const m of Object.values(pools)) {
      m.instanceMatrix.needsUpdate = true
      m.instanceColor.needsUpdate = true
      m.visible = m.count > 0
      count += m.count
    }
  }
  return {
    update,
    ceiling: air.ceiling,
    get count() {
      return count
    },
    get active() {
      return active
    },
    dispose() {
      root.removeFromParent()
      for (const m of Object.values(pools)) m.dispose()
      for (const g of Object.values(shapes)) g.dispose()
      solid.dispose()
      lamp.dispose()
      fabric.dispose()
      for (const m of Object.values(animated)) m.dispose()
    },
  }
}
