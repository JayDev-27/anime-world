import { greenCrown } from '../greenery.js'
import { foliage, release } from '../../../black-clover/maps/surface-nodes.js'
import { onRealmExit } from '../../../../shared/realm-life.js'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { crown } from '../../../../shared/crown.js'
import { random } from '../../../../shared/math.js'
const pi = Math.PI
// Sand batches use the district cell size and custom radial roof primitives.
export function kit(parent, seed = 713, clock = { value: 0 }, cellSize = 0, extraShapes = {}) {
  let owner, register
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (a) => a[Math.floor(rand() * a.length)]
  const triangle = new T.Shape()
  triangle.moveTo(-0.5, 0)
  triangle.lineTo(0.5, 0)
  triangle.lineTo(0, 1)
  triangle.closePath()
  const shapes = {
    ...extraShapes,
    pebble: cellSize ? new T.IcosahedronGeometry(0.5, 0) : null,
    gable: new T.ExtrudeGeometry(triangle, {
      depth: 1,
      bevelEnabled: false,
    }).translate(0, 0, -0.5),
    arch: new T.TorusGeometry(0.5, 0.047, 6, 24, pi),
    disk: new T.CylinderGeometry(0.5, 0.5, 1, 192),
    bowl: new T.CylinderGeometry(0.5, 0.29, 1, 96),
    box: new T.BoxGeometry(),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ball: new T.SphereGeometry(0.5, 14, 10),
    cone: new T.CylinderGeometry(0.08, 0.5, 1, 12),
    crown: crown(random(722), 14, 21),
    glass: new T.CylinderGeometry(0.53, 0.4, 1, 6),
  }
  const mat = new T.MeshLambertNodeMaterial()
  const leaf = new T.MeshLambertNodeMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  const luminous = new T.MeshBasicNodeMaterial()
  nodes.palm(leaf, { wind: clock })

  nodes.masonry(mat)
  let closeLeaves, sprays
  const groups = new Map()
  const transform = new T.Object3D(),
    base = new T.Matrix4()
  function origin(x = 0, y = 0, z = 0, yaw = 0) {
    base.makeRotationY(yaw).setPosition(x, y, z)
  }
  function part(type, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
    transform.position.set(x, y, z)
    transform.rotation.set(rx, ry, rz, 'YXZ')
    transform.scale.set(w, h, d)
    transform.updateMatrix()
    const m = transform.matrix.clone().premultiply(base)
    const size =
      cellSize ||
      (type === 'grove' ? 22 : Math.abs(m.elements[12]) < 130 && m.elements[14] >= 0 ? 36 : 96)
    const key =
      type +
      ':' +
      size +
      ':' +
      Math.floor(m.elements[12] / size) +
      ':' +
      Math.floor(m.elements[14] / size)
    if (!groups.has(key)) groups.set(key, { type, items: [] })
    // Keep silhouette pieces first so the distant draw can end before small fittings.
    const fine = Math.max(w, h, d) < 2.7 && Math.min(w, h, d) < 0.48
    groups
      .get(key)
      .items.push([m, new T.Color(c), fine ? (Math.max(w, h, d) < 0.9 ? 2 : 1) : 0, owner])
  }
  const box = (...args) => part('box', ...args)
  const post = (...args) => part('post', ...args)
  const ball = (...args) => part('ball', ...args)
  function beam(c, a, b, r) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b)
    const q = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      to.clone().sub(from).normalize(),
    )
    const e = new T.Euler().setFromQuaternion(q, 'YXZ')
    post(c, ...from.clone().lerp(to, 0.5), r, from.distanceTo(to), r, e.y, e.x, e.z)
  }
  function sign(label, x, y, z, w, h, yaw = 0, bg = '#174954', fg = '#ffecb7') {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = Math.round((768 * h) / w)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 768, canvas.height)
    ctx.strokeStyle = ctx.fillStyle = fg
    ctx.lineWidth = 5
    ctx.strokeRect(9, 9, 750, canvas.height - 18)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + Math.round(canvas.height * 0.62) + 'px Georgia'
    ctx.fillText(label, 384, canvas.height * 0.54, 714)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertNodeMaterial({ map }))
    o.position.set(x, y, z)
    o.rotation.y = yaw
    o.applyMatrix4(base)
    if (owner) register?.(owner, o)
    parent.add(o)
  }
  function finish(scaleDetail = false) {
    const batches = []
    const distant = scaleDetail
      ? {
          crown: crown(random(722), 0, 0),
          grove: crown(random(421), 0, 0),
          ball: new T.SphereGeometry(0.5, 7, 5),
          post: new T.CylinderGeometry(0.5, 0.5, 1, 8),
          arch: new T.TorusGeometry(0.5, 0.047, 4, 12, pi),
        }
      : null
    for (const { type, items } of groups.values()) {
      // Only the southern approach contains a grove. Build its sprays once
      // and share them across every stand instead of every city kit.
      if (type === 'grove' && !sprays) {
        shapes.grove = greenCrown(1, false, true)
        closeLeaves = greenCrown(0, false, true)
        sprays = foliage(clock)
        onRealmExit(release)
      }
      const mesh = new T.InstancedMesh(
        shapes[type],
        type === 'glass' ? luminous : type === 'grove' ? sprays : type === 'crown' ? leaf : mat,
        items.length,
      )
      if (scaleDetail) items.sort((a, b) => Number(a[2]) - Number(b[2]))
      items.forEach(([m, c, , site], i) => {
        if (site) register?.(site, mesh, i)
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c)
      })
      mesh.userData.form = type
      mesh.castShadow = type !== 'bay' && type !== 'fanlight' && type !== 'bloom'
      mesh.receiveShadow = true
      mesh.matrixAutoUpdate = false
      if (scaleDetail) {
        const firstFine = items.findIndex((item) => item[2])
        const firstTiny = items.findIndex((item) => item[2] === 2)
        if (firstFine >= 0 || distant[type]) {
          mesh.computeBoundingSphere()
          mesh.computeBoundingBox()
          batches.push({
            medium: firstTiny < 0 ? items.length : firstTiny,
            close: type === 'grove' ? closeLeaves : null,
            mesh,
            near: shapes[type],
            curved: !!distant[type],
            far: distant[type] ?? shapes[type],
            count: items.length,
            coarse: firstFine < 0 ? items.length : firstFine,
          })
        }
      }
      parent.add(mesh)
    }
    groups.clear()
    return (camera) => {
      for (const b of batches) {
        const distance = b.mesh.boundingBox.distanceToPoint(camera.position)
        const low = camera.position.y < 2.3
        b.mesh.geometry =
          b.close && distance < 24
            ? b.close
            : b.curved && distance > (low ? 34 : 53)
              ? b.far
              : b.near
        if (b.close) b.mesh.material = b.mesh.geometry === b.far ? leaf : sprays
        b.mesh.count =
          distance > (cellSize ? 81 : low ? 88 : 142)
            ? b.coarse
            : distance > (cellSize ? 41 : 72)
              ? b.medium
              : b.count
      }
    }
  }
  function frame() {
    const m = base.elements
    return { x: m[12], y: m[13], z: m[14], dx: m[8], dz: m[10] }
  }
  return {
    site(a, bind) {
      owner = a
      register = bind
    },
    frame,
    origin,
    part,
    box,
    post,
    ball,
    beam,
    rand,
    pick,
    sign,
    finish,
  }
}
