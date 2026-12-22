import * as T from 'three'

// Rebatch the actual roof and wall transforms. Keep the same outlines and
// materials across the bay without submitting hundreds of street batches.
export function portSilhouette(port) {
  const horizon = new T.Group()
  horizon.name = 'Water Seven skyline'
  const groups = new Map()
  const m = new T.Matrix4(),
    scale = new T.Vector3(),
    c = new T.Color()
  // Keep every span and column. Far across the sea the mouldings are
  // only a few pixels wide. Share one coarser curved mesh per profile.
  const forms = {
    arch: new T.TorusGeometry(0.5, 0.047, 4, 12, Math.PI),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    cone: new T.CylinderGeometry(0.08, 0.5, 1, 10),
  }
  for (const mesh of port.children) {
    if (mesh.userData.cascade) {
      horizon.add(new T.Mesh(mesh.userData.cascade, mesh.material))
      continue
    }
    const kind = mesh.userData.form
    if (!kind || !mesh.isInstancedMesh || ['crown', 'grove', 'glass', 'ball'].includes(kind))
      continue
    const geometry = forms[kind] ?? mesh.geometry
    let group = groups.get(geometry)
    if (!group) {
      group = { mesh, items: [] }
      groups.set(geometry, group)
    }
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m)
      scale.setFromMatrixScale(m)
      if (Math.max(scale.x, scale.y, scale.z) < 3.6) continue
      if (kind === 'post' && Math.min(scale.x, scale.z) < 0.84) continue
      if (kind === 'box' && Math.min(scale.x, scale.z) < 0.42 && scale.y < 5) continue
      group.items.push(i, mesh)
    }
  }
  for (const [geometry, { mesh, items }] of groups) {
    if (!items.length) continue
    const batch = new T.InstancedMesh(geometry, mesh.material, items.length / 2)
    for (let i = 0; i < items.length; i += 2) {
      const source = items[i + 1]
      source.getMatrixAt(items[i], m)
      source.getColorAt(items[i], c)
      batch.setMatrixAt(i / 2, m)
      batch.setColorAt(i / 2, c)
    }
    batch.matrixAutoUpdate = false
    horizon.add(batch)
  }
  const box = new T.Box3().setFromObject(horizon).expandByScalar(2)
  const projection = new T.Matrix4(),
    frustum = new T.Frustum()
  horizon.userData.inView = (camera) => {
    camera.updateMatrixWorld()
    return frustum
      .setFromProjectionMatrix(
        projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
        camera.coordinateSystem,
      )
      .intersectsBox(box)
  }
  return horizon
}
