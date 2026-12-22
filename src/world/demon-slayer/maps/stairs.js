import * as N from 'three/tsl'
import { matrixOf } from '../../../render/materials.js'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'

export const storey = 3.2
export const halfRun = 2.16

// Select the surface connected to the last foot position. The inn has
// two flights directly above one another, so XZ alone is ambiguous.
export function surface(rooms, x, z, previousY) {
  const level = Math.round(previousY / storey)
  const room = rooms[level]
  const offset = z - room.depth
  if (rooms.length === 1 || offset <= -0.32) {
    return room.blocked(x, z) ? null : { level, y: level * storey }
  }
  if (Math.abs(x) > room.width - 0.53 || offset > 1.72) return null
  if (offset < 0.46 && Math.abs(x) < halfRun + 0.32) return null
  if (Math.abs(x) >= halfRun) return { level, y: level * storey }
  const at = (x + halfRun) / 0.27
  const base = Math.round((previousY - at * 0.2) / storey)
  if (base < 0 || base >= rooms.length - 1) return null
  return { level: base, at, y: base * storey + at * 0.2 }
}

export function stairwell() {
  const scene = new T.Group()
  const parts = [],
    cube = new T.BoxGeometry()
  const dummy = new T.Object3D()
  function block(color, x, y, z, w, h, d, tilt = 0) {
    dummy.position.set(x, y, z)
    dummy.rotation.z = tilt
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    parts.push([dummy.matrix.clone(), new T.Color(color)])
  }
  const cedar = 0x70422d,
    black = 0x321c19,
    bronze = 0xda9553
  for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 0.27,
      y = (i + 1) * 0.2
    block(i % 2 ? cedar : 0x875136, x, y - 0.155, 0, 0.27, 0.23, 2.2)
    block(black, x, y - 0.275, 0, 0.337, 0.075, 2.2, Math.atan2(0.2, 0.27))
    block(black, x - 0.014, y - 0.025, 0, 0.297, 0.05, 2.2)
    block(bronze, x - 0.149, y - 0.014, 0, 0.024, 0.026, 2.2)
    if (i % 2 === 0 || i === 15) {
      block(black, x, y + 0.485, -0.92, 0.058, 0.97, 0.058)
      block(bronze, x, y + 0.79, -0.92, 0.069, 0.06, 0.069)
    }
    block(bronze, x, y - 0.16, 1.023, 0.034, 0.034, 0.014, Math.PI / 4)
  }
  for (const sign of [-1, 1]) {
    const slope = Math.atan2(0.2, 0.27)
    const length = Math.hypot(4.32, 3.2)
    block(black, 0, 1.54, sign * 0.99, length, 0.24, 0.055, slope)
    // The paper wall encloses the opposite side of the flight.
    if (sign > 0) continue
    block(cedar, 0, 2.66, sign * 0.92, length, 0.092, 0.104, slope)
    block(black, 0, 2.55, sign * 0.92, length, 0.036, 0.079, slope)
    for (const end of [-1, 1]) {
      const x = end * 2.16,
        y = end * 1.6 + 1.6,
        z = sign * 0.92
      block(black, x, y + 0.55, z, 0.136, 1.1, 0.136)
      block(bronze, x, y + 1.1, z, 0.17, 0.055, 0.17)
      block(cedar, x, y + 1.15, z, 0.13, 0.052, 0.13)
    }
  }
  const material = new T.MeshLambertNodeMaterial()
  nodes.cedar(material)
  const focus = railSightline(material)
  const mesh = new T.InstancedMesh(cube, material, parts.length)
  parts.forEach(([matrix, color], i) => {
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color)
  })
  scene.add(mesh)
  return {
    scene,
    focus,
    dispose() {
      mesh.dispose()
      cube.dispose()
      material.dispose()
    },
  }
}

// Intersect the pitch limits along the entire boom. A valid endpoint alone
// can still put the next flight between the lens and the traveler.
export function roomCamera(position, target, room, surface, sx, cz, radius, tilt) {
  // If the floor slab pinches the boom against the avatar, slide the eye
  // toward the nearest open side of the gallery. Movement stays camera-input
  // relative and the requested view is restored as soon as the slab clears.
  const yaw = Math.atan2(sx, cz)
  const side = sx > 0 ? -1 : 1
  for (let i = 0; i <= 24; i++) {
    const angle = yaw + (side * i * Math.PI) / 48
    project(position, target, room, surface, Math.sin(angle), Math.cos(angle), radius, tilt)
    if (position.distanceToSquared(target) > 1.82 ** 2) return
  }
}

function project(position, target, room, surface, sx, cz, radius, tilt) {
  const gallery = room.door.building.floors > 1
  const lower = surface.at == null && target.x > 0 ? room.level - 1 : room.level
  let bottom = -1,
    top = 1,
    length = 0
  for (let i = 1; i <= 36; i++) {
    const r = (radius * i) / 36
    const x = target.x + sx * r
    const z = target.z + cz * r
    let deck = room.level * storey
    if (gallery && z >= room.depth) {
      const slope = Math.max(0, Math.min(1, (x + halfRun) / (2 * halfRun)))
      deck = Math.max(0, Math.min(room.door.building.floors - 1, lower + slope)) * storey
    } else if (surface.at != null) {
      deck = Math.round(surface.y / storey) * storey
    }
    const clearance = surface.at == null ? 0.54 : 0.26 + 0.86 * Math.abs(sx)
    const lo = Math.max(bottom, (deck + clearance - target.y) / r)
    const ceiling = surface.at != null && z < room.depth ? 2.16 : 2.51
    const hi = Math.min(top, (deck + ceiling - target.y) / r)
    if (lo > hi) break
    length = r
    bottom = lo
    top = hi
  }
  const pitch = Math.min(top, Math.max(bottom, Math.tan(tilt)))
  position.set(target.x + length * sx, target.y + pitch * length, target.z + length * cz)
}

// Keep rail geometry, collision and contact intact. Only cut fragments
// between the lens and the traveler's silhouette, never the far guard.
export function railSightline(material, depth) {
  const focus = N.uniform(new T.Vector3())
  const centre = matrixOf()[3].xyz
  const guard = (
    depth === undefined
      ? centre.z.add(0.92).abs().lessThan(0.01)
      : centre.z
          .sub(depth)
          .abs()
          .lessThan(0.08)
          .and(centre.x.abs().lessThan(2.2))
          .and(centre.y.greaterThan(0))
          .and(centre.y.lessThan(1.1))
  )
    .select(1, 0)
    .toVarying()
  const eye = N.cameraPosition.sub(focus)
  const delta = N.positionWorld.sub(focus)
  const along = delta.xz.dot(eye.xz).div(N.max(0.001, eye.xz.dot(eye.xz)))
  const off = delta.sub(eye.mul(along))
  const between = guard.greaterThan(0.5).and(along.greaterThan(0)).and(along.lessThan(1.05))
  const cutsView = off.xz
    .length()
    .lessThan(along.oneMinus().mul(0.55).add(0.16))
    .and(off.y.abs().lessThan(along.oneMinus().mul(1.12).add(0.2)))
  material.maskNode = between.and(cutsView).not()
  return focus.value
}
