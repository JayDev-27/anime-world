import * as T from 'three'
import { cream } from './kit.js'

// Each strake has a bent outer face, dark inner plank, closed ends and a
// bevelled lip. Sample the same sheer and cross sections as the yard's ribs.
export function clinkerHull(w, d, trim, cutaway = true) {
  const positions = [],
    colors = [],
    uv = []
  const tint = new T.Color()
  function panel(a, b, c, e, color, shade) {
    tint.set(color).multiplyScalar(shade)
    for (const p of [a, b, c, a, c, e]) {
      positions.push(p[0], p[1], p[2])
      colors.push(tint.r, tint.g, tint.b)
      uv.push(p[3], p[4])
    }
  }
  for (const side of [-1, 1])
    for (let l = 0; l < 9; l++) {
      const color = l === 8 ? trim : l === 7 ? cream : l % 2 ? 0xb06b38 : 0x91502b
      const spans =
        cutaway && side === 1 && l >= 3 && l < 7
          ? [
              [-40, -17],
              [9, 40],
            ]
          : [[-40, 40]]
      for (const [start, end] of spans) {
        let prev
        for (let i = start; i <= end; i++) {
          const u = i / 40,
            r = (1 - 0.931 * u * u) * w * 0.404
          const section = (a, o) => [
            side * (r * Math.sin(a * 1.413) + o),
            0.421 + 0.48 * u * u + a * 1.058,
            u * d * 0.47,
            u,
            a,
          ]
          const a = (l + 0.48) / 9,
            b = (l + 1.48) / 9
          const row = [
            section(a, -0.037),
            section(a, 0.032),
            section(a + 0.011, 0.054),
            section(b, 0.039),
            section(b, -0.037),
          ]
          if (prev)
            for (let j = 0; j < 5; j++) {
              const next = (j + 1) % 5
              panel(prev[j], row[j], row[next], prev[next], color, [0.42, 0.76, 1, 1.27, 0.61][j])
            }
          if (i === start || i === end) panel(row[0], row[1], row[3], row[4], color, 0.69)
          prev = row
        }
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 plank;\n' +
      s.vertexShader.replace('#include <begin_vertex>', 'plank=uv;\n#include <begin_vertex>')
    s.fragmentShader =
      'varying vec2 plank;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
     #include <color_fragment>
     float fibre=plank.y*435.+2.1*sin(plank.y*38.+plank.x*8.)+.65*sin(plank.x*24.);
     diffuseColor.rgb*=.996+.081*sin(fibre)+.044*cos(fibre*2.17);
   `,
      )
  }
  return new T.Mesh(g, m)
}
