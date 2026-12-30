import * as nodes from './material-nodes.js'
import { insideLip, screened } from './courtVisibility.js'
import { canopy } from './canopy.js'
import { fanlights } from './fanlights.js'
import { envelope, behindTerrace } from './visibility.js'
import { bays } from './facade.js'
import * as T from 'three/webgpu'
import { crown } from '../../../shared/crown.js'
import { random } from '../../../shared/math.js'

import { pi, cream, iron, gold, green, brick } from '../../../shared/palette.js'
export { pi, cream, iron, gold, green, brick }
// A moving joint has its own origin. Quartering it on the city's x/z
// grid splits a 40 cm fitting into up to four identical draw calls.
export function jointKit(parent) {
  return kit(parent, 713, undefined, null, false, true)
}

export function kit(parent, seed = 713, clock = { value: 0 }, windows = null, garden = false, joint = false) {
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (a) => a[Math.floor(rand() * a.length)]
  // Rigs for train passengers and mounts share this builder with the
  // city. Construct only shapes actually present in the finished batches.
  const shapes = {}
  const build = {
    gable() {
      const triangle = new T.Shape()
      triangle.moveTo(-0.5, 0)
      triangle.lineTo(0.5, 0)
      triangle.lineTo(0, 1)
      triangle.closePath()
      return new T.ExtrudeGeometry(triangle, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)
    },
    arch: () => new T.TorusGeometry(0.5, 0.047, 6, 24, pi),
    disk: () => new T.CylinderGeometry(0.5, 0.5, 1, 192),
    bowl: () => new T.CylinderGeometry(0.5, 0.29, 1, 96),
    bay: () => new T.PlaneGeometry(),
    fanlight: () => new T.PlaneGeometry(),
    bloom: () => new T.SphereGeometry(0.5, 10, 8),
    box: () => new T.BoxGeometry(),
    post: () => new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ball: () => new T.SphereGeometry(0.5, 14, 10),
    cone: () => new T.CylinderGeometry(0.08, 0.5, 1, 12),
    crown: () => crown(random(722), 14, 21),
    grove: () => garden ? canopy(1) : crown(random(421), 6, 13),
    glass: () => new T.CylinderGeometry(0.53, 0.4, 1, 6),
  }
  const mat = new T.MeshLambertNodeMaterial()
  const leaf = new T.MeshLambertNodeMaterial({ vertexColors: true, side: T.DoubleSide })
  const luminous = new T.MeshBasicNodeMaterial()
  leaf.customProgramCacheKey = () => (garden ? 'garden-leaf' : 'leaf')
  // Beyond the individual leaf range the closed crown has no cutouts.
  // A discard-free variant lets the depth buffer reject hidden fragments.
  const shell = garden ? new T.MeshLambertNodeMaterial({ vertexColors: true }) : null
  if (shell) {
    shell.customProgramCacheKey = () => 'garden-shell'
    nodes.distantCrown(shell, { wind: clock })
  }
  if (!garden) nodes.leafWindPort(leaf, { wind: clock })
  else nodes.leafWindGarden(leaf, { wind: clock })

  mat.customProgramCacheKey = () => (windows ? 'shop' : garden ? 'civic' : 'outside')
  if (windows) nodes.facadeShop(mat, { roomLight: windows })
  else if (garden) nodes.facadeGarden(mat)
  else nodes.facadePort(mat)
  let closeLeaves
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
      type === 'grove'
        ? garden
          ? 10
          : 22
        : type === 'bloom'
          ? 24
          : garden && (type === 'box' || type === 'post' || type === 'ball')
            ? 40
            : !windows && Math.abs(m.elements[12]) < 130 && m.elements[14] >= 0
              ? 36
              : 96
    const key = joint ? type :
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
    groups.get(key).items.push([m, new T.Color(c), fine ? (Math.max(w, h, d) < 0.9 ? 2 : 1) : 0])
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
    parent.add(o)
  }
  function finish(scaleDetail = false) {
    const batches = []
    const distant = scaleDetail
      ? {
          crown: crown(random(722), 0, 0),
          grove: garden ? canopy(0) : crown(random(421), 0, 0),
          bloom: garden ? new T.IcosahedronGeometry(0.5, 0) : null,
          ball: new T.SphereGeometry(0.5, 7, 5),
          ...(garden ? {
            disk: new T.CylinderGeometry(0.5, 0.5, 1, 32),
            bowl: new T.CylinderGeometry(0.5, 0.29, 1, 28),
            cone: new T.CylinderGeometry(0.08, 0.5, 1, 8),
          } : {}),
          post: new T.CylinderGeometry(0.5, 0.5, 1, 8),
          arch: new T.TorusGeometry(0.5, 0.047, 4, 12, pi),
        }
      : null
    const panes = garden ? fanlights() : null
    const facade =
      Array.from(groups.values()).some((g) => g.type === 'bay') ? bays() : null
    for (const { type, items } of groups.values()) {
      const mesh = new T.InstancedMesh(
        shapes[type] ??= build[type](),
        type === 'fanlight'
          ? panes
          : type === 'bay'
            ? facade
            : type === 'glass'
              ? luminous
              : type === 'crown' || type === 'grove'
                ? leaf
                : mat,
        items.length,
      )
      if (scaleDetail) items.sort((a, b) => Number(a[2]) - Number(b[2]))
      items.forEach(([m, c], i) => {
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
        if (garden || firstFine >= 0 || distant[type]) {
          mesh.computeBoundingSphere()
          mesh.computeBoundingBox()
          if (type === 'grove' && !closeLeaves)
            closeLeaves = garden
              ? canopy(2)
              : crown(random(774), 13, 24, true, {
                  rng: random(772),
                  extra: 6,
                  twigs: true,
                })
          const bounds = envelope(mesh.boundingBox)
          if (garden) mesh.boundingBox.expandByScalar(0.27)
          batches.push({
            bounds,
            interior: garden && insideLip(bounds.x, bounds.z, bounds.w, bounds.d),
            medium: firstTiny < 0 ? items.length : firstTiny,
            close: type === 'grove' ? closeLeaves : null,
            foliage: garden && (type === 'grove' || type === 'bloom'),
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
    const reflected = new T.Vector3()
    return (camera, mirror = false, terrain = false, clip = null) => {
      const eye = mirror
        ? reflected.copy(camera.position).setY(-camera.position.y)
        : camera.position
      const dry = garden && mirror && insideLip(eye.x, eye.z)
      for (const b of batches) {
        if (garden) {
          b.mesh.visible =
            !(dry && b.interior) &&
            (!clip || (clip.intersectsBox(b.mesh.boundingBox) && !screened(eye, b.bounds)))
          if (!b.mesh.visible) continue
        }
        const distance = b.mesh.boundingBox.distanceToPoint(eye)
        if (terrain && distance > 36 && behindTerrace(eye, b.bounds)) {
          b.mesh.count = 0
          b.mesh.visible = false
          continue
        }
        // Reflected fittings cover only a few pixels. Keep silhouettes in the
        // mirror and restore full detail before the main pass resumes.
        const low = camera.position.y < 2.3
        const far = distance > (mirror ? 21 : low ? 88 : 142)
        const round = b.curved && distance > (mirror ? 0 : b.foliage ? 32 : low ? 34 : 53)
        b.mesh.geometry =
          b.close && !mirror && distance < (b.foliage ? 10 : 24) ? b.close : round ? b.far : b.near
        if (shell && b.close) b.mesh.material = round ? shell : leaf
        b.mesh.count = far ? b.coarse : distance > 72 ? b.medium : b.count
        // Skip empty batches before material evaluation in either camera.
        b.mesh.visible = b.mesh.count > 0
      }
    }
  }
  function frame() {
    const m = base.elements
    return { x: m[12], y: m[13], z: m[14], dx: m[8], dz: m[10] }
  }
  return { frame, origin, part, box, post, ball, beam, rand, pick, sign, finish }
}
