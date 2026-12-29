import * as T from 'three/webgpu'
import { studio } from '../../world/naruto/character/sculpt.js'

// The stage keeps a small pool of these rigid, single-batch tools. Coordinates
// use metres with +Z pointing down the length of the tool from the grip.
export const craft = (make) => () => {
  const root = new T.Group(), s = studio()
  const add = (tone, g) => s.add(root, tone, g)
  const block = (tone, shape, [x, y, z], [rx = 0, ry = 0, rz = 0] = []) =>
    add(tone, new T.BoxGeometry(...shape).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z))
  const ball = (tone, size, center, n = 12) =>
    add(tone, new T.SphereGeometry(1, n, Math.max(5, Math.round(n * 0.68))).scale(...size).translate(...center))
  const rod = (tone, r, start, end, n = 12, other = r) => {
    const a = new T.Vector3(...start), b = new T.Vector3(...end)
    const vector = b.clone().sub(a)
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), vector.clone().normalize())
    add(tone, new T.CylinderGeometry(other, r, vector.length(), n)
      .applyQuaternion(q).translate(...a.lerp(b, 0.5).toArray()))
  }
  const hoop = (tone, radius, tube, center, angle = 0, sides = 24) =>
    add(tone, new T.TorusGeometry(radius, tube, 7, sides).rotateY(angle).translate(...center))
  const seam = (tone, path, radius) => s.seam(root, tone, path, radius)
  make({ add, ball, block, rod, hoop, seam })
  s.bake()
  return root
}
