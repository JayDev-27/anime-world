import * as T from 'three'
import { buildings, ground, orchard, river } from './route.js'

const V = (x, y, z) => new T.Vector3(x, y, z)
const radial = (a, r, h) => V(Math.cos(a) * r, h, Math.sin(a) * r)
function generator(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function geometry() {
  const xyz = [],
    rgb = [],
    flex = [],
    indices = []
  function v(p, c, f = 0) {
    xyz.push(p.x, p.y, p.z)
    rgb.push(c.r, c.g, c.b)
    flex.push(f)
    return flex.length - 1
  }
  function finish() {
    const g = new T.BufferGeometry()
    for (const [key, data, n] of [
      ['position', xyz, 3],
      ['color', rgb, 3],
      ['bend', flex, 1],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, n))
    g.setIndex(indices)
    g.computeVertexNormals()
    return g
  }
  return { v, indices, finish }
}
function cherry(seed, far = false) {
  const { v, indices, finish } = geometry(),
    random = generator(seed)
  const bark = new T.Color(0x513731),
    moss = new T.Color(0x63733a),
    rose = new T.Color(0xd5517e),
    cream = new T.Color(0xffe3e7)
  function branch(a, b, base, tip, n = 6) {
    const w = b.clone().sub(a).normalize(),
      u = V(0, 0, 1).cross(w).normalize(),
      q = w.clone().cross(u)
    for (let i = 0; i <= n; i++) {
      const angle = (i * 2 * Math.PI) / n
      const dir = u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(q, Math.sin(angle))
      const color = bark
        .clone()
        .lerp(moss, Math.max(0, dir.y) * 0.54)
        .multiplyScalar(0.55 + 0.92 * random())
      const j = v(a.clone().addScaledVector(dir, base), color)
      v(b.clone().addScaledVector(dir, tip), color)
      if (i) indices.push(j - 2, j, j + 1, j - 2, j + 1, j - 1)
    }
  }
  function bloom(p, r, hue) {
    const n = radial(random() * 6.28, 1, random() * 3 - 1.5).normalize()
    const u = V(0, 1, 0).cross(n).normalize(),
      w = n.clone().cross(u)
    const centre = v(p, rose, 0.83)
    // Preserve every flower's centre and hue at distance. Five triangles
    // cover its projected area once individual petals are below a pixel.
    const sides = far ? 5 : 20
    for (let j = 0; j < sides; j++) {
      const a = (j * Math.PI * 2) / sides,
        k = far ? 0.88 : [0.37, 0.87, 1, 0.87][j % 4]
      const tip = p
        .clone()
        .addScaledVector(u, r * k * Math.sin(a))
        .addScaledVector(w, r * k * Math.cos(a))
        .addScaledVector(n, 0.36 * r * k)
      v(tip, hue, 0.86)
      indices.push(centre, centre + 1 + j, centre + 1 + ((j + 1) % sides))
    }
  }
  let base = V(0, -0.35, 0)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      elbow = radial(a, 0.38, 0.135)
    branch(base, elbow, 0.25, 0.129)
    branch(elbow, radial(a, 0.91, -0.158), 0.14, 0.04)
  }
  for (let k = 0; k < 5; k++) {
    const top = V(0.13 * Math.sin(k * 1.34), 0.47 * k + 0.28, 0.119 * Math.cos(k * 1.73))
    branch(base, top, 0.341 - 0.038 * k, 0.32 - 0.038 * k, 14)
    base = top
  }
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      h = i * 0.12
    const mid = base.clone().add(radial(a, 0.69, 0.42 + h * 0.34))
    const crown = mid
      .clone()
      .add(radial(a + 0.32, 1.29 - 0.049 * i, 0.23 + random() * 0.56 + h * 0.54))
    branch(base, mid, 0.139, 0.074, 8)
    branch(mid, crown, 0.084, 0.041)
    for (let j = 0; j < 10; j++) {
      const spread = a + j * 2.4
      const end = crown.clone().add(radial(spread, 0.37 + 0.58 * random(), random() * 0.91 - 0.21))
      branch(crown, end, 0.038, 0.012, 4)
      const down = end.clone().add(radial(spread, 0.19, -0.17 - random() * 0.83))
      branch(end, down, 0.013, 0.003, 3)
      for (let k = 0; k < 17; k++) {
        const pos = end
          .clone()
          .lerp(down, k / 18)
          .add(radial(k * 2.4, 0.06 + 0.22 * random(), random() * 0.38 - 0.19))
        const color = rose
          .clone()
          .lerp(cream, 0.29 + 0.57 * random() + 0.11 * (pos.y - 3))
          .multiplyScalar(0.86 + random() * 0.36)
        bloom(pos, 0.077 + random() * 0.12, color)
      }
    }
  }
  return finish()
}
export function grove(scene) {
  const clock = { value: 0 },
    gust = { value: 0 }
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (s) => {
    s.uniforms.clock = clock
    s.uniforms.gust = gust
    s.vertexShader =
      'attribute float bend;uniform float clock,gust;varying vec3 woodPos;varying float petal;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
  #include <begin_vertex>
  vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
  petal=bend;woodPos=p;
  float breeze=sin(.71*p.x+.25*p.z+clock*1.76)+.39*sin(clock*3.79+p.y*3.);
  transformed.x+=breeze*bend*(.054+.046*gust);
  transformed.z+=.032*bend*cos(p.z*1.4+clock);
  `,
      )
    s.fragmentShader =
      'varying vec3 woodPos;varying float petal;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   float gap=length(vViewPosition.xy*vec2(1.,.78));
   float fade=smoothstep(.66,1.89,vViewPosition.z)*max(smoothstep(.55,1.38,gap),smoothstep(3.6,5.,vViewPosition.z));
   if(fade<1.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=fade)discard;
   if(petal<.05){
     float ridge=dot(woodPos.xz,vec2(37.,51.))+sin(13.*woodPos.y+woodPos.z*17.);
     float knot=sin(94.*woodPos.y+2.*sin(ridge*.35));
     diffuseColor.rgb*=.83+.12*sin(ridge)+.12*cos(3.4*ridge)+.19*smoothstep(.68,.88,knot);
   }
  `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
   float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
   outgoingLight+=diffuseColor.rgb*petal*(.08+.17*rim);
   #include <opaque_fragment>`,
        )
  }
  const trees = orchard.map(([x, z]) => [x, z, 1.44])
  for (const b of buildings.filter((b) => b.id === 'love' || b.id === 'estate')) {
    for (const sign of [-1, 1])
      for (const u of [8.8, 11.1, 13.4]) {
        const d = Math.sin(b.yaw),
          c = Math.cos(b.yaw)
        trees.push([b.x + d * u + c * 4.7 * sign, b.z + c * u - d * 4.7 * sign, 0.83])
      }
  }
  const templates = [cherry(341), cherry(185)]
  const reduced = [cherry(341, true), cherry(185, true)]
  const clusters = []
  const object = new T.Object3D()
  for (let i = 0; i < trees.length; i += 2) {
    const mesh = new T.InstancedMesh(templates[(i >> 1) % 2], material, 2)
    for (let j = 0; j < 2; j++) {
      const [x, z, size] = trees[i + j]
      object.position.set(x, ground(x, z), z)
      object.rotation.y = i * 4.3 + j
      object.scale.setScalar(size * (0.93 + 0.089 * Math.sin(i + 2 * j)))
      object.updateMatrix()
      mesh.setMatrixAt(j, object.matrix)
    }
    const [x, z] = trees[i]
    clusters.push({ mesh, x, z, variant: (i >> 1) % 2 })
    mesh.receiveShadow = mesh.castShadow = true
    scene.add(mesh)
  }
  // Sample the same triangles as the feet. Each blade has a fixed buried
  // root and flexible tip, even at the lip of the bank.
  const { v, indices, finish } = geometry(),
    random = generator(17)
  const grass = new T.Color(0x436332),
    tip = new T.Color(0xb9ca59)
  for (let i = 0; i < 2300; i++) {
    const bank = i < 1400
    const z = bank ? random() * 78 - 40 : -124 - random() * 67
    const x =
      (bank ? river(z) : 48) + (i % 2 ? 1 : -1) * ((bank ? 5.45 : 1.86) + random() * (bank ? 3 : 4))
    if (bank && (Math.abs(z) < 3 || Math.abs(z + 28) < 3)) continue
    for (let j = 0; j < 10; j++) {
      const u = x + random() * 0.6 - 0.3,
        w = z + random() * 0.6 - 0.3
      const p = V(u, ground(u, w) - 0.035, w)
      const a = j * 2.4 + i,
        side = radial(a, 0.026, 0),
        h = 0.112 + random() * 0.36
      const k = v(p.clone().sub(side), grass)
      v(p.clone().add(side), grass)
      v(p.clone().add(radial(a + 1.57, 0.17, h)), tip, 0.69)
      indices.push(k, k + 1, k + 2)
    }
  }
  const meadow = new T.InstancedMesh(finish(), material, 1)
  meadow.setMatrixAt(0, new T.Matrix4())
  meadow.receiveShadow = true
  scene.add(meadow)
  return (t, n, body, storm) => {
    clock.value = t
    gust.value = storm
    for (const { mesh, x, z, variant } of clusters) {
      const distance = (body.x - x) ** 2 + (body.z - z) ** 2
      mesh.visible = distance < 225 ** 2
      mesh.castShadow = distance < 42 ** 2
      mesh.geometry = distance < 34 ** 2 ? templates[variant] : reduced[variant]
    }
  }
}
