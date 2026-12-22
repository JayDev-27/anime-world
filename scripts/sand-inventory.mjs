import console from 'node:console'
import { plan } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
import { assignments } from '../src/world/naruto/maps/sand/streetDetail/activity.js'
import { compose } from '../src/world/naruto/maps/sand/streetDetail/assets.js'
const { objects } = plan()
function geometry(v) {
  const shapes = []
  compose((type, color, ...args) => shapes.push([type, ...args]), v, 0, 0, true)
  return JSON.stringify(shapes)
}
console.log({
  placed: objects.length,
  anchors: objects.filter((a) => a.anchor).length,
  workers: assignments(objects).length,
  archetypes: new Set(objects.map((a) => a.type)).size,
  placedShapes: new Set(objects.map(geometry)).size,
  availableShapes: new Set(
    objects.flatMap((x) =>
      Array.from({ length: 10 }, (_, variant) => geometry({ ...x, variant })),
    ),
  ).size,
})
for (const f of ['profile', 'category', 'type'])
  console.log(
    Object.entries(Object.groupBy(objects, (x) => x[f]))
      .map(([k, v]) => k + ' ' + v.length)
      .join(', '),
  )

// Count submitted instance centers in the same frustum as the browser review.
// Occlusion by scenery is not included in this geometric measurement.
import * as T from 'three'
import { detail } from '../src/world/naruto/maps/sand/streetDetail/index.js'
import { streetViews } from '../src/world/naruto/maps/sand/drone.js'
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(69, 16 / 9, 0.09, 3200)
const street = detail(scene)
const matrix = new T.Matrix4()
const point = new T.Vector3()
for (const i of [0, 7, 9]) {
  const [x, y, z, yaw, pitch] = streetViews[i]
  camera.position.set(x, y, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const frustum = new T.Frustum().setFromProjectionMatrix(
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  )
  street.update(camera, 0, 0, 0, 0, 48)
  let inFrame = 0
  scene.traverseVisible((mesh) => {
    if (!mesh.isInstancedMesh) return
    for (let j = 0; j < mesh.count; j++) {
      mesh.getMatrixAt(j, matrix)
      if (frustum.containsPoint(point.setFromMatrixPosition(matrix))) inFrame++
    }
  })
  console.log({
    i,
    active: street.props.active.length,
    parts: street.props.count,
    inFrame,
  })
}
street.props.dispose()
