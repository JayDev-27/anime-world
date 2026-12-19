import * as T from 'three'

// Roof outlines and their seats must never switch resolution independently.
export function roofShapes() {
  return {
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
