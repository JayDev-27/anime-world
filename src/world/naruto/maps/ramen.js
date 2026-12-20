import { servings } from './servings.js'
import * as T from 'three'

// The front opens to a real kitchen recess. The upper storey and roof keep
// the same footprint and alignment as the adjoining market buildings.
export function ramenCounter(b, kit, z) {
  const { box, beam, drum } = b
  const dark = 0x4b2f20,
    wood = 0x9b592e,
    cream = 0xffe1aa,
    blue = 0x407f7a
  const bar = (color, x, y, offset, depth, height, width, mat = 'wood') =>
    box(color, x, y, z + offset, depth, height, width, mat)
  const sign = (text, x, y, u, w, h, ink = '#53251a', bg = '#ffdb97', cloth = false) =>
    kit.paint(text, x, y, z + u, w, h, -Math.PI / 2, ink, bg, false, cloth)
  bar(0x956d41, 7.61, 0.055, 0, 6.54, 0.18, 8.36)
  bar(dark, 7.89, 3.14, 0, 5.78, 0.33, 8.68)
  bar(0xc88049, 9.92, 1.66, 0, 0.16, 3.04, 8.62, 'plaster')
  for (const s of [-1, 1]) {
    bar(0x884525, 8, 1.53, s * 4.23, 4.36, 3.08, 0.28)
    bar(dark, 5.11, 1.5, s * 3.87, 0.34, 3.25, 0.27)
    bar(0xd0984d, 5.11, 0.42, s * 3.87, 0.39, 0.63, 0.34, 'metal')
    beam(dark, [5, 2.31, z + s * 3.88], [4.21, 3, z + s * 3.88], 0.18, 'wood')
    kit.lantern(4.42, 2.36, z + s * 3.73, 1.78)
    bar(wood, 7.86, 1.11, s * 3.84, 3.94, 2.13, 0.6)
    for (let j = 0; j < 5; j++) bar(dark, 9.26, 0.54 + j * 0.52, s * 2.43, 0.88, 0.063, 2.78)
    for (let j = 0; j < 23; j++) {
      const x = 9.11,
        h = 0.72 + Math.floor(j / 6) * 0.52,
        Z = z + s * (1.42 + (j % 6) * 0.411)
      drum(j % 3 ? 0x628478 : cream, x, h, Z, 0.135, 0.286)
      drum(wood, x, h + 0.18, Z, 0.081, 0.095)
    }
    bar(dark, 7, 2.91, s * 1.69, 3.98, 0.15, 0.14)
    bar(0xffb354, 7, 2.798, s * 1.69, 2.74, 0.093, 0.17, 'paper')
  }
  bar(wood, 8.82, 0.61, 0, 1.02, 0.93, 6.72)
  bar(0xa89b84, 8.78, 1.12, 0, 1.12, 0.096, 6.78, 'metal')
  for (let j = -2; j <= 2; j++) {
    const Z = z + 0.87 * j
    drum(0x584e43, 8.57, 1.43, Z, 0.373, 0.58, 'metal')
    drum(0xd0b587, 8.57, 1.728, Z, 0.385, 0.044, 'metal')
    drum(0x4d4237, 8.57, 1.79, Z, 0.081, 0.09)
  }
  // Convection above the broth and open pans. Use smooth radial falloff
  // on moving closed tubes so the wisps hold up from the side and above.
  const steam = new T.InstancedMesh(
    new T.CylinderGeometry(0.065, 0.026, 0.8, 10, 20, true),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time: b.mat.breeze },
      vertexShader: `uniform float time;
      varying float fog;
      void main(){
        float offset=instanceMatrix[3].z*43.8;
        float p=uv.y;
        float t=time*2.27-7.4*p+offset;
        vec3 v=position;
        v.x+=p*(.082*sin(t)+.044*cos(t*1.58)+.085*p);
        v.z+=p*.093*sin(t*.86);
        vec4 mv=modelViewMatrix*instanceMatrix*vec4(v,1.);
        float view=abs(dot(normalMatrix*normal,normalize(mv.xyz)));
        fog=.18*pow(view,2.)*smoothstep(0.,.16,p)*(1.-smoothstep(.23,1.,p))*(.76+.24*sin(t));
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader: `varying float fog;
      void main(){
        gl_FragColor=vec4(1.,.92,.83,fog);
        #include <colorspace_fragment>
      }`,
    }),
    20,
  )
  for (let j = 0; j < 20; j++) {
    const bowl = j < 10,
      i = Math.floor((j % 10) / 2) - 2
    const m = new T.Matrix4().makeScale(1, bowl ? 0.77 : 1.38, 1)
    steam.setMatrixAt(
      j,
      m.setPosition(
        bowl ? 5.9 : 8.57,
        bowl ? 1.675 : 2.28,
        z + i * (bowl ? 1.29 : 0.87) + ((j % 2) - 0.5) * 0.133,
      ),
    )
  }
  b.scene.add(steam)
  // Counter, turned stools and five place settings.
  bar(dark, 6.13, 0.56, 0, 0.47, 0.96, 7.16)
  for (let i = -15; i <= 15; i++)
    bar(i % 3 ? 0x9b4b2b : 0x784027, 5.88, 0.578, i * 0.22, 0.07, 0.89, 0.211)
  bar(0xda9556, 6.01, 1.09, 0, 1.08, 0.167, 7.42)
  bar(0xf2bf68, 5.46, 1.09, 0, 0.025, 0.067, 7.46, 'metal')
  for (let j = -2; j <= 2; j++) {
    const Z = z + j * 1.29
    drum(0x453832, 4.84, 0.452, Z, 0.095, 0.643, 'metal')
    drum(0x42352b, 4.84, 0.198, Z, 0.243, 0.089, 'metal')
    drum(0xb8251d, 4.84, 0.779, Z, 0.281, 0.134, 'plaster')
    drum(0x422d24, 4.84, 0.701, Z, 0.283, 0.048, 'wood')
    const plate = new T.Mesh(new T.TorusGeometry(0.206, 0.019, 6, 24), b.mat.metal)
    plate.position.set(4.84, 0.444, Z)
    plate.rotation.x = -Math.PI / 2
    b.scene.add(plate)
    drum(dark, 5.91, 1.19, Z, 0.278, 0.033)
  }
  servings(b, z)
  // Condiment trays, chopstick cups and kitchen backsplash.
  for (const u of [-1.91, 0.62, 2.59]) {
    bar(0x702816, 6.17, 1.193, u, 0.255, 0.038, 0.49)
    drum(0x653425, 6.18, 1.298, z + u - 0.14, 0.064, 0.186)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4
      beam(
        cream,
        [6.18, 1.34, z + u - 0.14],
        [
          6.18 + 0.044 * Math.cos(a),
          1.52 + 0.018 * Math.sin(i),
          z + u - 0.14 + 0.047 * Math.sin(a),
        ],
        0.011,
      )
    }
    for (let i = 0; i < 2; i++) {
      drum(i ? dark : 0xa2391e, 6.17, 1.268, z + u + 0.02 + i * 0.124, 0.051, 0.113)
      drum(0xbb9b62, 6.17, 1.332, z + u + 0.02 + i * 0.124, 0.051, 0.024, 'metal')
    }
  }
  for (let j = -4; j <= 4; j++)
    for (let i = 0; i < 5; i++)
      bar(
        (i + j) % 3 ? 0xe3d4bc : 0xcdbfa8,
        9.81,
        1.29 + 0.276 * i,
        j * 0.277,
        0.059,
        0.269,
        0.271,
        'plaster',
      )
  for (const offset of [-3.13, -0.628, 1.926, 3.12]) {
    drum(0xa23e21, 6.32, 1.309, z + offset, 0.104, 0.265)
    drum(dark, 6.32, 1.466, z + offset, 0.073, 0.065)
  }
  for (let j = -19; j <= 19; j++)
    beam(blue, [6.7, 4.08, z + j * 0.23], [4.09, 3.28, z + j * 0.23], 0.103, 'metal')
  box(blue, 5.37, 3.67, z, 2.78, 0.133, 8.97, 'tile', 0, 0, 0.298)
  bar(dark, 4.123, 3.208, 0, 0.24, 0.22, 9.04)
  bar(dark, 4.19, 3.016, 0, 0.113, 0.092, 7.38)
  // The valance bends between the ties. Each character is drawn on cloth.
  const words = 'ラーメン 一楽'
  for (let j = -3; j <= 3; j++) {
    const u = j * 0.936
    const signMesh = sign(words[j + 3], 4.18, 2.507, u, 0.909, 0.931, '#af281b', '#ffeac8', true)
    signMesh.material.emissive.setHex(0x533527)
    for (const s of [-1, 1]) bar(cream, 4.145, 2.985, u + s * 0.316, 0.058, 0.132, 0.066, 'plaster')
  }
  bar(dark, 5.57, 4.459, 0, 0.265, 1.12, 3.48)
  sign('一楽', 5.42, 4.45, 0, 3.28, 0.971, '#82271a', '#ffd491')
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const U = s * (0.57 + j * 0.82)
      bar(wood, 7.893, 2.32, U, 0.059, 0.831, 0.552)
      sign(['味噌', '塩', '醤油', '焼豚'][j], 7.85, 2.32, U, 0.496, 0.779)
    }
  // Street furniture from the film's exterior: an "open" tag on the post,
  // an A-frame menu board and two hooped barrels by the side wall.
  bar(dark, 4.37, 1.42, -3.88, 0.05, 0.66, 0.27)
  sign('営業中', 4.33, 1.42, -3.88, 0.21, 0.6, '#2b1d17', '#f3e4c4')
  beam(dark, [4.37, 1.75, z - 3.88], [4.37, 1.8, z - 3.88], 0.02)
  for (const s of [-1, 1])
    box(0x5b3b28, 3.55 + s * 0.15, 0.45, z + 3.55, 0.035, 0.92, 0.56, 'wood', 0, 0, s * 0.17)
  box(0x2e2420, 3.39, 0.5, z + 3.55, 0.012, 0.74, 0.46, 'plain', 0, 0, -0.17)
  kit.paint('本日', 3.37, 0.73, z + 3.55, 0.36, 0.17, -Math.PI / 2, '#f4ead6', '#2e2420')
  kit.paint('味噌', 3.34, 0.5, z + 3.55, 0.3, 0.16, -Math.PI / 2, '#f4ead6', '#2e2420')
  kit.paint('七百円', 3.31, 0.28, z + 3.55, 0.38, 0.13, -Math.PI / 2, '#f4ead6', '#2e2420')
  for (const [u, h] of [
    [4.62, 0.78],
    [5.22, 0.66],
  ]) {
    drum(0x8a5b35, 3.72, h / 2, z + u, 0.25, h, 'wood')
    for (const y of [0.1, h / 2, h - 0.1]) drum(0x3b3330, 3.72, y, z + u, 0.258, 0.045, 'metal')
    drum(0x6b4529, 3.72, h + 0.005, z + u, 0.22, 0.02, 'wood')
  }
}
