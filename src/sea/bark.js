import * as T from 'three'

// Sample a continuous tapered stem through the joints. Shared rings keep the
// trunk closed at sharp forks. The same angular phase follows the bark upward.
export function timber(town) {
  const groups = new Map()
  const forward = new T.Vector3(0, 0, 1)
  function limb(points, radii, colour, sides = 7) {
    const key = Math.floor(points[0][0] / 30) + ',' + Math.floor(points[0][2] / 30)
    if (!groups.has(key)) groups.set(key, { p: [], uv: [], c: [], idx: [] })
    const { p, uv, c, idx } = groups.get(key)
    const start = p.length / 3
    const ink = new T.Color(colour)
    const path = points.map((v) => new T.Vector3(...v))
    const phase = points[0][0] * 12.46 + points[0][2] * 5.92
    let prev = forward,
      v = 0
    for (let j = 0; j < path.length; j++) {
      const axis = path[Math.min(j + 1, path.length - 1)]
        .clone()
        .sub(path[Math.max(0, j - 1)])
        .normalize()
      if (j > 0) v += path[j].distanceTo(path[j - 1])
      if (Math.abs(prev.dot(axis)) > 0.98) prev = new T.Vector3(0, 1, 0)
      const a = axis.clone().cross(prev).normalize(),
        b = a.clone().cross(axis)
      prev = b
      for (let i = 0; i <= sides; i++) {
        const theta = (i * Math.PI * 2) / sides
        const f =
          0.074 * Math.sin(theta * 5 + phase + 0.41 * v) + 0.061 * Math.cos(theta * 3 - 0.37 * v)
        const r = radii[j] * (1 + f)
        const point = path[j]
          .clone()
          .addScaledVector(a, r * Math.cos(theta))
          .addScaledVector(b, r * Math.sin(theta))
        p.push(point.x, point.y, point.z)
        uv.push(i / sides, v)
        const shade = (0.96 + f * 1.58) * Math.min(1, 0.56 + Math.max(0, point.y - 2.54) * 1.08)
        c.push(ink.r * shade, ink.g * shade, ink.b * shade)
        if (j && i) {
          const m = start + j * (sides + 1) + i
          idx.push(m - sides - 2, m - sides - 1, m, m - sides - 2, m, m - 1)
        }
      }
    }
  }
  function finish() {
    const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
    material.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec2 barkUV;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbarkUV=uv;')
      s.fragmentShader =
        'varying vec2 barkUV;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        float t=barkUV.x*6.2831853;
        float v=barkUV.y;
        float twist=t+.041*sin(5.*t+v*3.1)+.022*sin(v*8.-t*6.);
        float ridge=sin(twist*19.+.54*sin(36.*twist+v*5.));
        float line=sin(41.*twist+sin(t*11.+v*2.)+.32*sin(17.*v));
        float fleck=fract(sin(dot(floor(barkUV*vec2(187.,53.)),vec2(12.78,25.22)))*43458.2);
        float grain=.91+.19*ridge+.09*line+.13*fleck-.26*smoothstep(.77,.97,-ridge);
        diffuseColor.rgb*=mix(grain,1.,smoothstep(.03,.2,fwidth(t)));
      `,
        )
    }
    for (const { p, c, uv, idx } of groups.values()) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      g.computeVertexNormals()
      const mesh = new T.Mesh(g, material)
      mesh.receiveShadow = mesh.castShadow = true
      town.add(mesh)
    }
    groups.clear()
  }
  return { limb, finish }
}
