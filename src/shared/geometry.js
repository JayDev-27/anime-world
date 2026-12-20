import * as T from 'three'

export const tau = Math.PI * 2
export const color = (hex, s = 1) => new T.Color(hex).multiplyScalar(s)
export function geometry(points, indices, uv, colors) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  if (indices) g.setIndex(indices)
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (colors) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}
