import * as T from 'three'

// Single closed profile at every distance. A raised foot and two shallow
// recessed courses are geometry, independent of fragment UVs.
function earthen() {
  const profile = [
    [0.504, 0],
    [0.505, 0.052],
    [0.49, 0.085],
    [0.487, 0.102],
    [0.49, 0.117],
    [0.48, 0.22],
    [0.453, 0.38],
    [0.407, 0.56],
    [0.34, 0.72],
    [0.26, 0.85],
    [0.172, 0.94],
    [0.085, 0.986],
    [0, 1],
  ]
  const g = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    32,
  )
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      z = p.getZ(i),
      x = p.getX(i)
    p.setX(i, x + 0.017 * y * y + 0.012 * y * Math.sin(z * 12))
    p.setY(i, y + 0.012 * y * Math.sin(14 * x + 6 * z))
  }
  g.computeVertexNormals()
  return g
}
// Roof outlines and their seats must never switch resolution independently.
function archOpening(radius, bottom) {
  const path = new T.Path()
  path.moveTo(-radius, bottom)
  path.lineTo(radius, bottom)
  path.lineTo(radius, 0.22)
  path.absellipse(0, 0.22, radius, radius * 0.56, 0, Math.PI, false)
  path.closePath()
  return path
}
function carvedWindow() {
  const frame = new T.Shape(archOpening(0.5, -0.5).getPoints(6))
  frame.holes.push(archOpening(0.326, -0.39))
  return new T.ExtrudeGeometry(frame, {
    depth: 0.84,
    bevelEnabled: false,
    curveSegments: 6,
  })
}
export function roofShapes() {
  return {
    earthen: earthen(),
    lancet: carvedWindow(),
    reveal: new T.LatheGeometry(
      [
        [0.5, 0],
        [0.51, 0.75],
        [0.49, 0.91],
        [0.435, 1],
        [0.36, 0.94],
        [0.33, 0.22],
      ].map(([x, y]) => new T.Vector2(x, y)),
      16,
    ).rotateX(Math.PI / 2),
    batter: new T.CylinderGeometry(0.475, 0.5, 1, 32),
    shell: new T.CylinderGeometry(0.5, 0.5, 1, 32),
    vault: new T.SphereGeometry(0.5, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    rotunda: new T.SphereGeometry(0.5, 48, 32),
    collar: new T.TorusGeometry(0.48, 0.02, 6, 32).rotateX(Math.PI / 2),
  }
}
export function domeRise(a) {
  return 2 + Math.abs(a.z % 4)
}
export function vault(k, a, stone, trim) {
  const rise = domeRise(a),
    diameter = a.r * 2 - 0.48
  k.part('vault', stone, 0, a.h - 0.025, 0, diameter, rise * 2, diameter)
  k.part(
    'collar',
    trim,
    0,
    a.h + 0.08,
    0,
    diameter + 0.54,
    diameter + 0.54,
    diameter + 0.54,
  )
  k.part('shell', trim, 0, a.h + rise, 0, 1.38, 0.38, 1.38)
  k.post(0x643b31, 0, a.h + rise + 0.62, 0, 0.12, 1.2, 0.12)
}
