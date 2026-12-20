import * as T from 'three'
import { relief, tau } from './basin.js'

export const cacti = [
  [-255, 507, 2.9],
  [-264, 509, 2.3],
  [-264.8, 508.3, 1.2],
  [-255.9, 507.6, 1.4],
  [-257, 500, 3.5],
  [7, 339, 2.7],
  [8, 340, 1.1],
  [-9, 346, 3.7],
  [-8, 346, 1.8],
]
export function grow(k) {
  for (const [x, z, h] of cacti) {
    k.origin(x, relief(x, z), z, x)
    const r = 0.09 * h
    function stem(u, bottom, top, w) {
      k.post(0x37654b, u, (bottom + top) / 2, 0, 2 * w, top - bottom, 2 * w)
      k.ball(0x69934e, u, top, 0, w * 2, w * 1.72, w * 2)
      for (let i = 0; i < 10; i++) {
        const t = (i * tau) / 10,
          d = Math.sin(t) * w,
          f = Math.cos(t) * w
        k.post(
          i % 3 ? 0x64884d : 0x839859,
          u + d,
          (bottom + top) / 2,
          f,
          w * 0.29,
          top - bottom,
          w * 0.29,
        )
        for (let j = bottom + 0.14; j < top; j += 0.29)
          k.box(
            0xeed295,
            u + d * 1.15,
            j,
            f * 1.15,
            0.018,
            0.019,
            0.086,
            t,
            -0.52,
          )
      }
      for (let i = 0; i < 7; i++) {
        const t = (i * tau) / 7
        k.ball(
          i % 2 ? 0xf57d39 : 0xce4431,
          u + Math.sin(t) * 0.079,
          top + 0.79 * w + 0.04,
          0.079 * Math.cos(t),
          0.088,
          0.19,
          0.078,
          t,
          0.65,
        )
      }
      k.ball(0xffd44a, u, top + 0.8 * w + 0.08, 0, 0.117, 0.11, 0.117)
    }
    stem(0, -0.32, h, r)
    for (const s of [-1, 1]) {
      const u = s * 0.25 * h,
        y = h * (s < 0 ? 0.37 : 0.51)
      k.beam(0x49754c, [0, y - 0.14, 0], [u, y, 0], r * 1.41)
      k.ball(0x49754c, u, y, 0, r * 1.5, r * 1.5, r * 1.5)
      stem(u, y, y + h * (0.36 + s * 0.08), r * 0.71)
    }
  }
}
export function well(k, group, x, z) {
  const wood = 0x603c2c,
    brass = 0xd7a453
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 28; i++) {
      const t = ((i + 0.5 * (j % 2)) * tau) / 28
      k.origin(x, relief(x, z), z - 1, t)
      k.box(
        j === 4 ? 0xf0bf85 : [0xb4724b, 0xbb8151, 0xce9960][(i * 7 + j) % 3],
        0,
        j * 0.337 - 0.255,
        2.16,
        0.559,
        0.33,
        j === 4 ? 0.77 : 0.61,
      )
    }
  k.origin(x, relief(x, z), z - 1)
  for (const s of [-1, 1]) {
    k.box(wood, s * 2.15, 2.74, 0, 0.29, 3.22, 0.36)
    k.beam(wood, [s * 2.15, 3.13, 0], [s * 1.32, 4.1, 0], 0.21)
    for (const y of [1.41, 1.64, 3.91])
      k.box(brass, s * 2.15, y, 0, 0.33, 0.095, 0.41)
  }
  k.box(wood, 0, 4.17, 0, 5.55, 0.32, 0.49)
  k.beam(wood, [-2.5, 3.34, 0], [2.55, 3.34, 0], 0.19)
  for (let i = -6; i <= 6; i++)
    k.post(
      i % 2 ? brass : 0xbf8654,
      i * 0.072,
      3.34,
      0,
      0.39,
      0.072,
      0.39,
      0,
      0,
      Math.PI / 2,
    )
  k.post(brass, 0, 2.57, 0.18, 0.042, 1.57, 0.042)
  for (const s of [-1, 1])
    k.beam(wood, [0, 1.81, 0.18], [s * 0.3, 1.41, 0.18], 0.046)
  k.post(wood, 0, 1.13, 0.18, 0.59, 0.58, 0.59)
  for (const y of [0.9, 1.33]) k.post(brass, 0, y, 0.18, 0.616, 0.052, 0.616)
  const clock = { value: 0 }
  const water = new T.MeshPhongMaterial({
    color: 0x248985,
    shininess: 88,
    specular: 0xffebc2,
  })
  water.onBeforeCompile = (shader) => {
    shader.uniforms.rippleTime = clock
    shader.fragmentShader =
      'uniform float rippleTime;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        `
   #include <normal_fragment_begin>
   vec2 p=vUv*2.-1.;
   float t=rippleTime;
   float d=length(p-vec2(.0,-.1));
   vec2 waves=vec2(sin(p.y*37.+t*2.+sin(p.x*18.)),cos(p.x*22.+t*1.3+p.y*12.));
   waves+=p/max(.01,d)*cos(51.*d-t*6.)*exp(-2.2*d);
   normal=normalize(normal+mat3(viewMatrix)*vec3(.084*waves.x,0.,-.084*waves.y));
   float rim=smoothstep(.57,1.,length(p));
   float sky=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
   diffuseColor.rgb*=1.-rim*.72;
   diffuseColor.rgb+=vec3(.38,.72,.85)*sky+vec3(.027,.14,.13)*pow(.5+.5*sin(39.*d-t*3.+waves.x),8.);
  `,
      )
  }
  water.defines = { USE_UV: '' }
  const pool = new T.Mesh(new T.CircleGeometry(2.06, 64), water)
  pool.position.set(x, relief(x, z) + 0.73, z - 1)
  pool.rotation.x = -Math.PI / 2
  group.add(pool)
  return clock
}
