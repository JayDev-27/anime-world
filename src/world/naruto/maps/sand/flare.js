import * as T from 'three'

// One draw for both the converging cast spiral and the radial impact streaks.
export function flare(root) {
  const mesh = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    96,
  )
  mesh.frustumCulled = false
  root.add(mesh)
  const pose = new T.Object3D(),
    direction = new T.Vector3(),
    axis = new T.Vector3(0, 1, 0)
  return (shot, orb) => {
    mesh.visible = !!shot
    if (!shot) return
    const { age, hit, end, power, index } = shot
    const u = hit ? (age - power.delay) / 0.86 : age / power.delay
    mesh.position.copy(hit ? end : orb.position)
    mesh.material.color.setHex(power.color)
    mesh.material.opacity = hit ? 1 - u * u : 0.82
    mesh.count = hit ? 96 : 36
    for (let i = 0; i < mesh.count; i++) {
      const t = i * 2.39996,
        speed = 0.25 + (0.75 * ((i * 37) % 97)) / 97
      if (hit) {
        const a = (i % 8) * 0.157
        direction.set(
          Math.cos(t) * Math.cos(a),
          Math.sin(a),
          Math.sin(t) * Math.cos(a),
        )
        pose.position
          .copy(direction)
          .multiplyScalar(speed * power.radius * (1 - (1 - u) ** 3))
        pose.position.y -= u * u * 3
        pose.scale.set(
          0.047,
          (0.3 + speed) * Math.min(1, power.radius * 0.17) * (1 - u),
          0.047,
        )
      } else {
        const a = t + age * 12,
          size = (index === 1 ? 1.9 : 0.79) * speed
        pose.position.set(
          Math.sin(a) * size,
          (speed - 0.63) * size,
          Math.cos(a) * size,
        )
        direction.set(Math.cos(a), 0, -Math.sin(a))
        pose.scale.set(0.032, 0.38 * speed, 0.032)
      }
      pose.quaternion.setFromUnitVectors(axis, direction)
      pose.updateMatrix()
      mesh.setMatrixAt(i, pose.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
