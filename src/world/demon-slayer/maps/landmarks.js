import { courts, cascade } from './training.js'
import * as T from 'three'
import { buildings, ground, sites, river, trail, orchard } from './route.js'

// Small workshops and trail markers are built in local metres, then batched
// by site so an entire clearing can be culled beyond the camera.
export function landmarks(scene) {
  const cube = new T.BoxGeometry()
  const rock = new T.DodecahedronGeometry(0.5, 1)
  const round = new T.CylinderGeometry(0.5, 0.5, 1, 14)
  const roof = new T.CylinderGeometry(0.28, 0.5, 1, 12)
  const timber = 0x512724,
    red = 0xb63221,
    ink = 0x241c2a,
    brass = 0xe2a24f,
    paper = 0xffefd6
  const lanternLight = { value: 0 }
  const solid = new T.MeshLambertMaterial({ flatShading: true })
  solid.onBeforeCompile = (s) => {
    s.uniforms.lanternLight = lanternLight
    s.vertexShader =
      'varying vec3 sitePos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsitePos=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    s.fragmentShader =
      'varying vec3 sitePos;uniform float lanternLight;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
     #include <color_fragment>
     vec3 p=sitePos;
     float band=p.y+.078*sin(dot(p.xz,vec2(2.7,1.35)))+.017*sin(11.*p.x+7.*p.z);
     float seam=abs(fract(3.71*band)-.5);
     float patina=.91+.16*smoothstep(.02,.08,seam)+.066*sin(97.*band+sin(p.x*27.));
     diffuseColor.rgb*=mix(1.,patina,1.-smoothstep(.004,.03,fwidth(band)));
   `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    if(sitePos.z < -115. && sitePos.z > -125. && sitePos.x > -11. && sitePos.x < 56.) {
      float offset=sitePos.x< -2.?sitePos.x+7.:mod(sitePos.x+1.,8.)-4.;
      vec2 delta=vec2(offset,abs(sitePos.z+120.)-1.89);
      outgoingLight+=lanternLight*vec3(.84,.35,.07)*exp(-.39*dot(delta,delta))*(.23+.17*abs(dot(normal,normalize(vViewPosition))));
    }
    #include <opaque_fragment>`,
        )
  }
  const lamp = new T.MeshBasicMaterial()
  const object = new T.Object3D(),
    root = new T.Object3D()
  const groups = [],
    lights = []
  let batches
  function site(x, z, angle = 0) {
    root.position.set(x, ground(x, z), z)
    root.rotation.y = angle
    root.updateMatrix()
    batches = new Map()
    groups.push(batches)
  }
  function part(g, c, x, y, z, w, h, d, rz = 0, ry = 0, rx = 0, glow = false) {
    object.position.set(x, y, z)
    object.scale.set(w, h, d)
    object.rotation.set(rx, ry, rz, 'YXZ')
    object.updateMatrix()
    if (glow)
      lights.push(new T.Vector3().setFromMatrixPosition(object.matrix).applyMatrix4(root.matrix))
    const key = g.id + '-' + glow
    if (!batches.has(key)) batches.set(key, { g, glow, parts: [] })
    batches.get(key).parts.push([object.matrix.clone().premultiply(root.matrix), new T.Color(c)])
  }
  const box = (...args) => part(cube, ...args)
  const pole = (...args) => part(round, ...args)
  function lantern(x, y, z, s) {
    part(round, 0xff9b4a, x, y, z, 0.34 * s, 0.56 * s, 0.34 * s, 0, 0, 0, true)
    for (let i = -3; i <= 3; i++)
      pole(
        Math.abs(i) === 3 ? ink : 0xbc5426,
        x,
        y + i * 0.093 * s,
        z,
        0.351 * s,
        (Math.abs(i) === 3 ? 0.07 : 0.012) * s,
        0.351 * s,
      )
    pole(brass, x, y - 0.34 * s, z, 0.09 * s, 0.085 * s, 0.09 * s)
    pole(red, x, y - 0.45 * s, z, 0.052 * s, 0.17 * s, 0.052 * s)
  }
  function braid(span, y, z, sag) {
    for (let j = 0; j < 50; j++) {
      const u = (j + 0.5) / 25 - 1
      pole(
        j % 2 ? 0xc48541 : 0xe6b76e,
        u * span,
        y + u * u * sag,
        z,
        0.1,
        span * 0.055,
        0.1,
        Math.PI / 2 + Math.atan((2 * u * sag) / span),
      )
    }
    for (let i = -2; i <= 2; i++) {
      const u = i * 0.38
      for (let k = 0; k < 4; k++)
        box(
          paper,
          u * span + 0.052 * (k % 2),
          y + u * u * sag - 0.12 - k * 0.098,
          z + 0.03,
          0.103,
          0.157,
          0.015,
          k % 2 ? 0.59 : -0.59,
        )
    }
  }
  // Two capped hemispheres meet on an inclined cut. Fracture facets vary
  // away from the blade plane, which stays planar on both sides.
  site(...sites[0].slice(0, 2), 0.75)
  for (const sign of [-1, 1]) {
    const half = new T.SphereGeometry(0.5, 26, 18, 0, Math.PI).rotateY(Math.PI / 2)
    const pos = half.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const k = 0.98 + 0.046 * Math.sin(14 * y + z * 7) * Math.sin(x * 18)
      pos.setXYZ(i, x * k, y * k, z * k)
    }
    half.computeVertexNormals()
    part(
      half,
      0x818994,
      sign * 0.088,
      0.68 - sign * 0.02,
      0,
      4.1,
      4.1,
      3.6,
      -0.23 + (sign < 0 ? Math.PI : 0),
      0,
      0,
    )
    part(
      new T.CircleGeometry(0.51, 40).rotateY(-Math.PI / 2),
      0x484358,
      sign * 0.087,
      0.68 - sign * 0.02,
      0,
      4.1,
      4.1,
      3.6,
      -0.23 + (sign < 0 ? Math.PI : 0),
      0,
      0,
    )
    for (let j = 0; j < 17; j++) {
      const a = 0.14 + j * 0.089
      part(
        rock,
        j % 2 ? 0x647a36 : 0x486235,
        sign * 1.97 * Math.sin(a),
        0.38 + 0.21 * Math.sin(j * 42),
        1.74 * Math.cos(a),
        0.7,
        0.62,
        0.55,
        j,
      )
    }
  }
  braid(1.86, 1.28, 1.76, 0.22)
  site(...sites[1].slice(0, 2), -2.45)
  pole(0x554745, 0, 0.45, 0, 3.1, 1.4, 3.1)
  part(roof, 0x494459, 0, 1.54, 0, 3.17, 0.95, 3.17)
  part(roof, 0xe6f2ff, 0, 1.71, 0, 3.13, 0.86, 3.13)
  pole(ink, 0, 2.28, 0, 0.62, 0.62, 0.62)
  pole(0xf9fbff, 0, 2.56, 0, 0.72, 0.085, 0.72)
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 22; i++) {
      const a = ((i + 0.5 * (row % 2)) * Math.PI) / 11
      part(
        rock,
        (i + row) % 2 ? 0x5d5761 : 0x726363,
        1.5 * Math.sin(a),
        0.14 + row * 0.29,
        1.5 * Math.cos(a),
        0.51,
        0.36,
        0.26,
        0.04,
        a,
      )
    }
  box(ink, 0, 0.51, 1.655, 1.02, 0.94, 0.24)
  for (let i = -5; i <= 5; i++)
    part(
      rock,
      i % 2 ? 0xe34218 : 0xffab47,
      i * 0.078,
      0.19 + 0.055 * Math.cos(i * 7),
      1.79,
      0.15,
      0.17,
      0.16,
      0,
      0,
      0,
      true,
    )
  for (let i = -4; i <= 4; i++)
    box(0x906252, i * 0.137, 1.08 - 0.023 * i * i, 1.67, 0.15, 0.29, 0.25, -i * 0.29)
  // Hand-cut firewood, dark bark and honey-coloured end grain.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5 - j; i++) {
      const x = -1.02 + i * 0.172 + j * 0.086
      const y = 0.09 + j * 0.15
      pole(timber, x, y, 1.49, 0.17, 0.79, 0.17, 0, 0, Math.PI / 2)
      pole(0xd49a58, x, y, 1.89, 0.137, 0.023, 0.137, 0, 0, Math.PI / 2)
      pole(0x996138, x, y, 1.906, 0.083, 0.012, 0.083, 0, 0, Math.PI / 2)
    }
  site(...sites[2].slice(0, 2), -2.4)
  for (const sign of [-1, 1]) {
    pole(0x625a65, sign * 1.13, 0.14, 0, 0.52, 0.45, 0.52)
    pole(red, sign * 1.13, 1.42, 0, 0.185, 2.63, 0.185)
    for (const h of [0.39, 2.14, 2.38]) pole(brass, sign * 1.13, h, 0, 0.213, 0.071, 0.213)
    lantern(sign * 1.38, 1.94, 0.24, 0.95)
    for (let i = 0; i < 16; i++)
      box(
        i % 2 ? 0x322e46 : 0x26233b,
        sign * 0.83,
        2.89 - 0.023 * i,
        -0.74 + 0.099 * i,
        1.87,
        0.104,
        0.111,
        sign * -0.16,
        0,
        0.22,
      )
  }
  box(timber, 0, 2.34, 0, 3.48, 0.25, 0.45)
  box(red, 0, 2.46, 0, 3.63, 0.044, 0.58)
  braid(1.12, 2.07, 0.24, 0.12)
  for (let j = 0; j < 3; j++) {
    box(timber, 0, 0.6 + j * 0.38, 0, 2.38, 0.08, 0.1)
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.224,
        y = 0.49 + j * 0.38
      box(i % 3 ? 0xe7ab62 : 0xcb773f, x, y, 0.087, 0.2, 0.214, 0.033, 0.074 * Math.sin(i + 2 * j))
      box(red, x, y, 0.113, 0.077, 0.077, 0.012, 0.785)
      pole(brass, x, y + 0.105, 0.11, 0.016, 0.084, 0.016)
    }
  }
  site(...sites[3].slice(0, 2), -1.13)
  for (let i = 0; i < 21; i++) {
    const a = (i * 2 * Math.PI) / 21
    box(
      i % 2 ? 0xb8723e : 0xa46435,
      Math.sin(a) * 0.7,
      0.28,
      Math.cos(a) * 0.7,
      0.2,
      0.67,
      0.06,
      0,
      a,
    )
  }
  for (const y of [0.11, 0.47])
    part(new T.TorusGeometry(0.72, 0.029, 6, 36), ink, 0, y, 0, 1, 1, 1, 0, 0, Math.PI / 2)
  pole(0x65bfbc, 0, 0.54, 0, 1.34, 0.02, 1.34)
  for (let i = -1; i <= 1; i++) box(paper, 0.25, 0.67, 0.3, 0.54, 0.085, 0.32, 0, i * 0.05)
  // Lantern spans above the market and over the water.
  for (const z of [29, 3, -23]) {
    site(0, z)
    for (let i = -32; i <= 32; i++) {
      const x = i * 0.192,
        h = 4.75 + x * x * 0.033
      box(ink, x, h, 0, 0.206, 0.034, 0.034, Math.atan(0.066 * x))
      if (i % 5 === 0) {
        pole(timber, x, h - 0.16, 0, 0.018, 0.32, 0.018)
        lantern(x, h - 0.52, 0, i % 2 ? 1 : 0.73)
      }
    }
  }
  for (const z of [0, -28])
    for (const side of [-1, 1]) {
      site(river(z) + side * 5.4, z)
      for (const sign of [-1, 1]) {
        pole(red, 0, 1.05, sign * 1.9, 0.166, 2.49, 0.166)
        part(roof, ink, 0, 2.43, sign * 1.9, 0.47, 0.235, 0.47)
        lantern(0, 1.94, sign * 1.9, 1.29)
      }
    }
  for (const z of [68, 103, 113, 127, 137])
    for (const sign of [-1, 1]) {
      site(trail(z) + sign * 3.8, z)
      for (let j = 0; j < 6; j++) {
        const h = 1.4 + 0.62 * Math.cos(j * 14)
        part(
          rock,
          0x686470,
          sign * 0.37 * j,
          ground(trail(z) + sign * (3.8 + 0.37 * j), z + j * 0.43 - 2) - root.position.y,
          j * 0.43 - 2,
          1.53,
          h,
          1.32,
          j,
        )
        part(
          rock,
          z > 119 ? 0xeaf4ff : 0x52713c,
          sign * 0.37 * j,
          ground(trail(z) + sign * (3.8 + 0.37 * j), z + j * 0.43 - 2) - root.position.y + h * 0.32,
          j * 0.43 - 2,
          1.29,
          h * 0.46,
          1.07,
          j,
        )
      }
    }
  courts({ site, part, box, pole, lantern, rock, braid })
  const falls = cascade(scene)
  // Switch complete sites only once every part is distant. Preserve the
  // original sphere so camera and shadow frusta agree through the switch.
  const distant = new Map([
    [rock, new T.DodecahedronGeometry(0.5, 0)],
    [round, new T.CylinderGeometry(0.5, 0.5, 1, 7)],
  ])
  const detail = []
  for (const batch of groups)
    for (const { g, glow, parts } of batch.values()) {
      const mesh = new T.InstancedMesh(g, glow ? lamp : solid, parts.length)
      parts.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c)
      })
      if (distant.has(g)) {
        mesh.computeBoundingSphere()
        const { center, radius } = mesh.boundingSphere
        detail.push({ mesh, center, near: g, far: distant.get(g), limit: (radius + 48) ** 2 })
      }
      mesh.receiveShadow = mesh.castShadow = !glow
      scene.add(mesh)
    }
  const lightMist = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { dusk: { value: 0 } },
      vertexShader: `varying vec2 p;
   void main(){
    p=uv-.5;
    vec4 eye=viewMatrix*instanceMatrix[3];
    eye.xyz+=vec3(position.xy*instanceMatrix[0].x,.21);
    gl_Position=projectionMatrix*eye;
   }`,
      fragmentShader: `varying vec2 p;uniform float dusk;
    void main(){
      float glow=pow(max(0.,1.-length(p)*2.),3.);
      gl_FragColor=vec4(1.,.38,.09,glow*(.13+.55*dusk));
      #include <colorspace_fragment>
    }`,
    }),
    lights.length,
  )
  lights.forEach((point, i) =>
    lightMist.setMatrixAt(
      i,
      new T.Matrix4().makeScale(point.z > 142 ? 0.56 : 2.4, 1, 1).setPosition(point),
    ),
  )
  lightMist.frustumCulled = false
  scene.add(lightMist)
  // Reuse the valley wind batch for the flowering courts. Compute tree centres
  // once in world space so the petals stay attached to their own terrace.
  const blossoms = []
  for (const b of buildings.filter(({ id }) => ['love', 'butterfly', 'estate'].includes(id))) {
    const dx = Math.sin(b.yaw),
      dz = Math.cos(b.yaw)
    for (const side of [-4.7, 4.7])
      for (const u of [8.8, 11.1, 13.4])
        blossoms.push(new T.Vector3(b.x + dx * u + dz * side, b.y + 3.22, b.z + dz * u - dx * side))
  }
  for (const [x, z] of orchard) blossoms.push(new T.Vector3(x, ground(x, z) + 4.28, z))
  const wind = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial(),
    640 + blossoms.length * 22,
  )
  wind.frustumCulled = false
  for (let i = 0; i < wind.count; i++)
    wind.setColorAt(
      i,
      new T.Color(
        i >= 640
          ? i % 3
            ? 0xffbfcd
            : 0xfff4ef
          : i < 400
            ? i % 3
              ? 0xc690ff
              : 0xffd4f6
            : 0xffc356,
      ),
    )
  scene.add(wind)
  const smoke = new T.InstancedMesh(
    rock,
    new T.MeshBasicMaterial({
      color: 0x9fb1ce,
      transparent: true,
      opacity: 0.088,
      depthWrite: false,
    }),
    23,
  )
  smoke.frustumCulled = false
  scene.add(smoke)
  const chimney = ground(...sites[1].slice(0, 2)) + 2.56
  return (t, night, body, storm) => {
    for (const { mesh, center, near, far, limit } of detail) {
      mesh.geometry = (body.x - center.x) ** 2 + (body.z - center.z) ** 2 < limit ? near : far
    }
    falls(t, night, body)
    lanternLight.value = night * (0.95 + 0.05 * Math.cos(t * 5))
    lamp.color.setScalar(0.92 + night * 1.28 + 0.045 * Math.sin(8 * t))
    lightMist.material.uniforms.dusk.value = night
    smoke.visible = body.z > 75
    if (smoke.visible) {
      for (let i = 0; i < smoke.count; i++) {
        const u = (i / 23 + t * 0.155) % 1
        object.position.set(
          sites[1][0] + u * u * 2.6,
          chimney + u * 5,
          sites[1][1] + 0.23 * Math.sin(7 * u + t),
        )
        object.scale.setScalar(0.39 + Math.sin(u * Math.PI) * 1.45)
        object.rotation.set(i, u + t * 0.21, i * 0.31)
        object.updateMatrix()
        smoke.setMatrixAt(i, object.matrix)
      }
      smoke.instanceMatrix.needsUpdate = true
    }
    wind.visible = body.z < 95 && Math.abs(body.x) < 93
    if (!wind.visible) return
    wind.material.color.setScalar(1.42 - night * 0.66 - storm * 0.23)
    wind.count = body.z < -65 ? 640 + blossoms.length * 22 : 640
    for (let i = 0; i < wind.count; i++) {
      if (i >= 640) {
        const seed = i * 2.39996
        const f = (t * (0.145 + 0.034 * Math.cos(seed)) + i * 0.317) % 1
        object.position.copy(blossoms[(i - 640) % blossoms.length])
        object.position.x +=
          1.23 * Math.cos(seed) + f * (1.32 + storm) + 0.44 * Math.sin(seed + f * 10)
        object.position.z += 1.31 * Math.sin(seed) + 0.54 * Math.sin(seed + f * 13)
        object.position.y -= 3.13 * f + 0.12 * Math.sin(15 * f + seed) * (1 - f)
        object.rotation.set(seed + f * 11, seed + f * 5, seed + f * 17)
        object.scale.set(0.048, 0.007, 0.032).multiplyScalar(Math.min(1, f * 8, (1 - f) * 12))
        object.updateMatrix()
        wind.setMatrixAt(i, object.matrix)
        continue
      }
      const grove = i < 400
      const a = i * 2.39996,
        r = Math.sqrt((i % 97) / 97)
      const u = (t * (grove ? 0.112 : 0.077) + i * 0.317) % 1
      const x = (grove ? -49 : 0) + r * Math.sin(a) * (grove ? 10 : 6) + Math.sin(9 * u + a) + 2 * u
      const z = (grove ? 8 : -4) + r * Math.cos(a) * (grove ? 10 : 46) + 0.4 * Math.sin(16 * u)
      object.position.set(x, (1 - u) * (grove ? 5 : 9), z)
      object.scale.set(0.046, 0.008, 0.025).multiplyScalar(Math.min(1, u * 7, (1 - u) * 9))
      object.rotation.set(a + t * 2, u * 11, i + u * 17)
      object.updateMatrix()
      wind.setMatrixAt(i, object.matrix)
    }
    wind.instanceMatrix.needsUpdate = true
  }
}
