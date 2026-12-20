import { crossing } from './crossing.js'
import { sandstone } from './strata.js'
import * as T from 'three'
import { random } from '../route.js'
import { tau, rim, polar, gap, city, infill } from './basin.js'

// Distinct wind-cut fins behind the walkable boundary. Pinch the softer beds.
export function escarpment(scene, k) {
  const rand = random(219),
    pos = [],
    colors = [],
    index = []
  function stack(x, z, w, h) {
    const phase = rand() * tau,
      lean = rand() - 0.5
    const pigment = new T.Color().setHex(rand() < 0.55 ? 0xce9468 : 0xddae80)
    const profile = [
      [0, 1.25, 0.75],
      [0.13, 1, 0.86],
      [0.33, 0.82, 0.93],
      [0.35, 0.94, 0.69],
      [0.39, 0.95, 1],
      [0.62, 0.67, 0.97],
      [0.65, 0.77, 0.72],
      [0.7, 0.76, 1],
      [0.91, 0.56, 0.87],
      [0.97, 0.59, 1],
      [1, 0.48, 1.15],
      [1, 0, 1.15],
    ]
    const first = pos.length / 3
    for (const [j, [v, r, tone]] of profile.entries()) {
      for (let i = 0; i < 12; i++) {
        const a = (tau * i) / 12
        const d =
          w *
          r *
          (1 + 0.13 * Math.sin(3 * a + phase) + 0.08 * Math.sin(5 * a + v))
        const y =
          v * h - 3 + Math.min(1, r * 4) * w * 0.07 * Math.cos(a + phase)
        pos.push(
          x + Math.cos(a) * d + lean * w * v,
          y,
          z + Math.sin(a) * d * 0.76,
        )
        const c = pigment
          .clone()
          .multiplyScalar(tone * (0.91 + 0.09 * Math.sin(a * 4 + phase)))
        colors.push(c.r, c.g, c.b)
        if (!j) continue
        const p = first + 12 * j + i,
          q = first + 12 * j + ((i + 1) % 12)
        index.push(p - 12, p, q, q, q - 12, p - 12)
      }
    }
  }
  // Related outcrops share a shoulder, with long low saddles between groups.
  for (const a of [
    0.23, 0.84, 1.25, 1.97, 2.89, 3.28, 4.04, 4.33, 5.22, 5.78,
  ]) {
    const height = 105 + rand() * 50
    for (let i = 0; i < 4; i++) {
      const angle = a + (i - 1.5) * 0.056 + rand() * 0.017
      const [x, z] = polar(angle, rim(angle) + 52)
      stack(
        x,
        z,
        24 + rand() * 11,
        height * (1 - 0.13 * Math.abs(i - 1)) + rand() * 10,
      )
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = 76 + 32 * i + rand() * 10
      stack(side * (gap(z) + 19), z, 10, 55 + rand() * 58)
    }
    for (const z of [84, 172, 254]) {
      const x = side * (gap(z) + 0.45)
      k.origin(x, 0, z)
      k.box(0x713f2b, side * 6, 13, 0, 16.5, 0.61, 10)
      for (const v of [-4, 0, 4]) {
        k.post(0x69422d, -side * 1.5, 6.45, v, 0.32, 13.2, 0.32)
        k.beam(0x6b422f, [side * 7, 7, v], [-side * 1.9, 13, v], 0.38)
        k.post(0x99563a, -side * 1.94, 14, v, 0.19, 2, 0.19)
      }
      k.box(0x59372b, -side * 1.94, 14.75, 0, 0.27, 0.25, 10)
      k.box(0xa44830, -side * 2, 11.25, 0, 0.11, 3, 1.65)
    }
  }
  crossing(scene)
  // A harder, broken layer of sandstone at the mouth of the cut.
  for (const [x, z, r, h] of [
    [-37, 292, 10, 58],
    [-47, 304, 8, 39],
    [-30, 305, 6, 27],
    [-24, 302, 3, 15],
    [34, 293, 7, 44],
    [41, 300, 9, 32],
    [50, 303, 8, 27],
    [60, 305, 4, 12],
  ]) {
    stack(x, z, r, h)
    for (let j = 0; j < 4; j++) {
      stack(
        x + (rand() - 0.5) * r,
        Math.min(308, z + 3 + rand() * 2),
        r * (0.27 + 0.13 * rand()),
        h * (0.25 + 0.42 * rand()),
      )
    }
  }
  // Embedded scree skirts break up the long floor contact line.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 256; i++) {
      const z = 66 + rand() * 243
      const r = 0.18 + rand() ** 3 * 1.65
      stack(side * (gap(z) + r * 1.7 + 0.28), z, r, 3.23 + r * 1.28)
    }
  }
  k.origin()
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, sandstone())
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
}

export function currents(scene, broken) {
  const sky = new T.Mesh(
    new T.SphereGeometry(2400, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        zenith: { value: scene.background },
        haze: { value: scene.fog.color },
      },
      vertexShader: `varying float altitude; varying vec3 ray;
 void main(){
 ray=position/2400.; altitude=ray.y;
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position.z=gl_Position.w;
 }`,
      fragmentShader: `uniform vec3 zenith,haze;
 varying float altitude; varying vec3 ray;
 void main(){
 float f=smoothstep(-.07,.42,altitude);
 gl_FragColor=vec4(mix(mix(zenith,haze,.78),zenith,f)*(1.-.24*max(0.,altitude)),1.);
 vec2 skyUV=ray.xz/max(.07,altitude);
 float w=sin(skyUV.x*3.+sin(skyUV.y*3.))+.46*sin(skyUV.y*7.+skyUV.x*1.4)+.22*sin(skyUV.y*17.+skyUV.x*7.);
 float clouds=smoothstep(.78,1.17,w)*smoothstep(.09,.34,altitude);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,clouds*.44);
 #include <colorspace_fragment>
 }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = 200
  scene.add(sky)

  const rand = random(452)
  const birds = new T.BufferGeometry(),
    wing = new T.BufferAttribute(new Float32Array(9 * 6 * 3), 3)
  birds.setAttribute('position', wing)
  const flock = new T.Mesh(
    birds,
    new T.MeshBasicMaterial({ side: T.DoubleSide, color: 0x473632 }),
  )
  flock.frustumCulled = false
  scene.add(flock)
  const kilns = city.filter((a) => a.family === 17 && !infill.includes(a))
  const points = new T.BufferGeometry(),
    p = new T.BufferAttribute(new Float32Array(kilns.length * 14 * 3), 3)
  points.setAttribute('position', p)
  const smoke = new T.Points(
    points,
    new T.PointsMaterial({
      size: 1.95,
      color: 0xf4e2c4,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
    }),
  )
  smoke.frustumCulled = false
  smoke.material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      'diffuseColor.a*=1.-smoothstep(.07,.5,length(gl_PointCoord-.5));\n#include <opaque_fragment>',
    )
  }
  scene.add(smoke)
  const phases = Array.from({ length: p.count }, rand)
  return (seconds, strength) => {
    const angle = seconds * 0.069
    flock.position.set(
      94 * Math.cos(angle),
      71 + 6 * Math.sin(angle * 3),
      -467 + 145 * Math.sin(angle),
    )
    flock.rotation.y = -angle
    for (let i = 0; i < 9; i++) {
      const x = (i % 2 ? 1 : -1) * i * 2.1,
        y = Math.sin(seconds + i),
        z = -i * 2.6,
        flap = 0.68 * Math.sin(seconds * 5 + i)
      for (let j = 0; j < 2; j++) {
        const id = i * 6 + j * 3
        wing.setXYZ(id, x, y, z)
        wing.setXYZ(id + 1, x + (j ? 1 : -1) * 1.62, y + flap, z - 0.4)
        wing.setXYZ(id + 2, x, y, z - 0.65)
      }
    }
    wing.needsUpdate = true
    for (let i = 0; i < p.count; i++) {
      const a = kilns[Math.floor(i / 14)],
        f = (phases[i] + seconds * 0.16) % 1
      const v = a.r * 0.27
      p.setXYZ(
        i,
        a.x - v * Math.sin(a.yaw) + (4 + strength * 12) * f * f,
        broken?.has(a.id) ? -10000 : a.h + a.r * 1.08 + f * 9,
        a.z - v * Math.cos(a.yaw) + f * Math.sin(i + seconds),
      )
    }
    p.needsUpdate = true
  }
}
