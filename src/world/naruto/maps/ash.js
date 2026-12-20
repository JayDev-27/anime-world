import * as T from 'three'
import { random } from '../../../shared/math.js'

// Deform real cone sections in object space, including the cooler red
// tips. Instancing keeps all the tongues in one transparent pass.
export function conflagration(root, hearths) {
  const clock = { value: 0 },
    rng = random(203)
  const fire = new T.InstancedMesh(
    new T.ConeGeometry(1, 1, 8, 9),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { clock },
      vertexShader: `
   uniform float clock;
   varying float height,phase;
   void main(){
    float h=position.y+.5;
    height=h;
    phase=instanceMatrix[3].x*37.+instanceMatrix[3].z;
    float t=clock*6.2+phase;
    vec3 p=position;
    p.y=h*(.87+.16*sin(t)+.17*sin(t*1.92));
    p.x+=h*(.43*sin(t-5.*h)+.44*sin(t*.83-h*10.)+.34);
    p.z+=h*.46*cos(t*.63-6.*h);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   }`,
      fragmentShader: `
   varying float height,phase;
   uniform float clock;
   void main(){
    float heat=1.-smoothstep(.08,.94,height+.071*sin(phase+height*20.-clock*9.));
    vec3 c=mix(vec3(1.,.039,.004),vec3(1.35,.39,.021),heat*heat);
    c+=vec3(.07,.4,.18)*smoothstep(.72,1.,heat);
    gl_FragColor=vec4(c,heat*.54);
    #include <colorspace_fragment>
   }`,
    }),
    hearths.length * 23,
  )
  const m = new T.Object3D()
  let count = 0
  for (const { x, y, z } of hearths)
    for (let i = 0; i < 23; i++) {
      const w = 0.23 + rng() * 0.47
      m.position.set(x + rng() * 2.16 - 1.08, y - 0.46 + rng() * 0.65, z + rng() * 1.88 - 0.44)
      m.scale.set(w, 0.89 + rng() * 2.14, w * 0.79)
      m.rotation.y = rng() * 6.28
      m.updateMatrix()
      fire.setMatrixAt(count++, m.matrix)
    }
  fire.computeBoundingSphere()
  fire.boundingSphere.radius += 4
  root.add(fire)
  const smoke = []
  for (const { x, y, z } of hearths)
    for (let i = 0; i < 7; i++) smoke.push({ x, y, z, v: rng(), type: 0 })
  for (let i = 0; i < 12; i++)
    smoke.push({ x: -1 + (i % 2 ? 1 : -1) * 1.3, y: 5.42, z: 7, v: rng(), type: 1 })
  for (let i = 0; i < 34; i++) smoke.push({ x: 3.5, y: 2.27, z: 12.25, v: rng(), type: 2 })
  for (let i = 0; i < 20; i++) smoke.push({ x: -0.43, y: 0.2, z: 8.34, v: rng(), type: 3 })
  const vapour = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock },
      vertexShader: `
    attribute vec4 tint;
    varying vec4 ink;
    varying vec3 surface;
    uniform float clock;
    void main(){
      surface=position;
      float t=clock+float(gl_InstanceID);
      vec3 p=position*(1.+.122*sin(position.y*7.+t)*cos(position.z*4.+t));
      vec4 eye=modelViewMatrix*instanceMatrix*vec4(p,1.);
      vec3 n=normalize(mat3(modelViewMatrix*instanceMatrix)*position);
      float facing=clamp(dot(normalize(-eye.xyz),n),0.,1.);
      ink=vec4(tint.rgb*(.81+.24*n.y),tint.a*facing*facing);
      gl_Position=projectionMatrix*eye;
    }`,
      fragmentShader: `
    varying vec4 ink;
    varying vec3 surface;
    uniform float clock;
    void main(){
      float n=sin(surface.x*8.+clock)*cos(surface.y*9.-clock)*sin(surface.z*5.4);
      gl_FragColor=vec4(ink.rgb,ink.a*(.79+.42*n));
      #include <colorspace_fragment>
    }`,
    }),
    smoke.length,
  )
  vapour.frustumCulled = false
  const tint = new T.InstancedBufferAttribute(new Float32Array(smoke.length * 4), 4)
  vapour.geometry.setAttribute('tint', tint)
  vapour.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(vapour)
  return (time, dt, rise) => {
    clock.value = time
    let index = 0
    for (const { x, y, z, v, type } of smoke) {
      const a = v * 6.283
      let r, alpha
      if (type <= 1) {
        const steam = type === 1
        if (steam && rise <= 0) continue
        const u = (v + time * (steam ? 0.26 : 0.108)) % 1
        m.position.set(
          x + Math.sin(a + u * 5) * 0.52 + u * (steam ? 0.36 : 1.95),
          y + (steam ? 3.51 : 10) * u,
          z + 0.53 * Math.cos(a + u * 4),
        )
        r = steam ? 0.29 + 0.56 * u : 0.72 + 2.27 * u
        alpha = Math.sin(Math.PI * u)
        if (steam) tint.setXYZW(index, 0.96, 0.57, 0.29, 0.31 * alpha * rise)
        else tint.setXYZW(index, 0.11, 0.036, 0.032, 0.56 * alpha)
      } else {
        const d = type === 2 ? dt : rise * 1.58 - 0.49
        if (d <= 0 || d > 1.47) continue
        const spread = Math.sqrt(d)
        m.position.set(
          x + (type === 2 ? -v * 1.92 : 2 * Math.sin(a)) * spread,
          Math.max(0.23, y + d * (0.64 + Math.cos(a) * 2.35)),
          z + Math.sin(a) * spread * 2.74,
        )
        r = (0.14 + spread * (0.52 + v * 0.49)) * (type === 2 ? 1 : 0.64)
        tint.setXYZW(index, 0.66, 0.329, 0.17, Math.min(1, d * 13) * (1 - d / 1.47) * 0.36)
      }
      m.rotation.set(a, time * 0.73 + a, 0)
      m.scale.setScalar(r)
      m.updateMatrix()
      vapour.setMatrixAt(index++, m.matrix)
    }
    vapour.count = index
    tint.needsUpdate = vapour.instanceMatrix.needsUpdate = true
  }
}

// Fracture paths and ash stains are world-space triangles, with no texture
// files. One mesh covers the entire rescue corridor and fades into the road.
export function scars(root, hearths) {
  const p = [],
    c = [],
    rng = random(707)
  const ink = new T.Color(0x23151b),
    edge = new T.Color(0x8a5947)
  function vertex(x, z, alpha, color = ink) {
    p.push(x, 0.033, z)
    c.push(color.r, color.g, color.b, alpha)
  }
  for (const { x, z } of [...hearths, { x: 3.5, z: 12.25 }, { x: -1, z: 7.4 }]) {
    let lastX = x + 3,
      lastZ = z
    for (let i = 1; i <= 32; i++) {
      const angle = (i * Math.PI) / 16
      const r = i === 32 ? 3 : 2.47 + rng() * 1.67
      const X = x + r * Math.cos(angle),
        Z = z + r * Math.sin(angle)
      vertex(x, z, 0.83)
      vertex(X, Z, 0)
      vertex(lastX, lastZ, 0)
      lastX = X
      lastZ = Z
    }
    for (let i = 0; i < 7; i++) {
      let xx = x,
        zz = z
      const bearing = i * 0.9 + rng() * 0.38
      for (let j = 0; j < 10; j++) {
        const a = bearing + (rng() - 0.5) * 1.56,
          w = 0.071 * (1 - j / 10)
        const dx = Math.sin(a),
          dz = Math.cos(a)
        const X = xx + dx * (0.22 + rng() * 0.36),
          Z = zz + dz * (0.28 + rng() * 0.37)
        vertex(xx, zz, 0.97)
        vertex(X, Z, 0.83)
        vertex(xx + dz * w, zz - dx * w, 0.68)
        vertex(X, Z, 0.83)
        vertex(X + dz * w, Z - dx * w, 0.41)
        vertex(xx + dz * w, zz - dx * w, 0.68)
        vertex(xx, zz, 0.48, edge)
        vertex(xx - dz * w, zz + dx * w, 0, edge)
        vertex(X, Z, 0.21, edge)
        xx = X
        zz = Z
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4))
  root.add(
    new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
      }),
    ),
  )
}
