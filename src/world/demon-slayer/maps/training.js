import { exhibit } from './residence.js'
import * as T from 'three'
import { buildings, ground, approachLamps, beacons, orchardLamps } from './route.js'

// Local +Z leads away from the residence. Keep a clear central lane between
// each pair of training stations and through the roofed gate.
export function courts({ site, part, box, pole, lantern, rock, braid }) {
  const ink = 0x211d30,
    wood = 0x562720,
    gold = 0xeabc69,
    slate = 0x404158,
    ivory = 0xffefd3
  const cord = new T.TorusGeometry(0.46, 0.047, 6, 32)
  function gate(tint, span, z) {
    for (const s of [-1, 1]) {
      const x = span * s
      box(0x77777e, x, 0.25, z, 0.75, 0.62, 0.75)
      box(wood, x, 2.14, z, 0.36, 3.93, 0.38)
      for (const y of [0.55, 0.77, 3.39, 3.78]) box(gold, x, y, z, 0.405, 0.072, 0.43)
      box(tint, x, 2.17, z + 0.215, 0.32, 2.15, 0.028)
      for (const y of [1.2, 1.47, 2.87, 3.1]) box(gold, x, y, z + 0.24, 0.26, 0.038, 0.03)
      box(wood, x - s * 0.53, 3.34, z, 0.18, 1.56, 0.25, -s * 0.85)
      lantern(x - s * 0.53, 2.8, z + 0.47, 1.44)
    }
    box(wood, 0, 3.98, z, span * 2 + 1.64, 0.35, 1.03)
    box(gold, 0, 4.08, z + 0.53, span * 2 + 1.64, 0.045, 0.036)
    for (let i = -18; i <= 18; i++) {
      const x = (i * (span + 1.12)) / 18
      const y = 4.26 + 0.43 * (i / 18) ** 4
      for (const s of [-1, 1]) {
        box(slate, x, y, z + s * 0.51, (span + 1.13) / 17, 0.18, 1.21, 0, 0, s * 0.41)
        pole(
          i % 3 ? 0x4a5266 : 0x60677a,
          x,
          y + 0.094,
          z + s * 0.51,
          0.119,
          1.22,
          0.119,
          0,
          0,
          Math.PI / 2 + s * 0.41,
        )
        pole(gold, x, y - 0.156, z + s * 1.086, 0.068, 0.035, 0.068, 0, 0, Math.PI / 2)
      }
      box(ink, x, y + 0.37, z, 0.28, 0.22, 0.33)
    }
    box(ink, 0, 3.68, z + 0.565, 1.08, 0.88, 0.095)
    box(tint, 0, 3.68, z + 0.627, 0.99, 0.79, 0.04)
    box(gold, 0, 3.68, z + 0.659, 0.42, 0.42, 0.03, 0.7854)
    box(ink, 0, 3.68, z + 0.68, 0.27, 0.27, 0.025, 0.7854)
    braid(span, 3.19, z + 0.02, 0.28)
  }
  // Open timber belfry above the eastern saddle.
  // A pair of stone lanterns marks each turn of the high pass.
  site(48, -191)
  gate(0x962f41, 2.74, 0)
  site(48, -158)
  const centre = ground(48, -158)
  for (const [x, z] of orchardLamps) {
    const u = x - 48,
      v = z + 158,
      y = ground(x, z) - centre
    pole(0x514955, u, y + 0.028, v, 0.68, 0.49, 0.68)
    pole(0x827377, u, y + 0.32, v, 0.47, 0.16, 0.47)
    pole(wood, u, y + 0.56, v, 0.206, 0.46, 0.206)
    box(ink, u, y + 0.79, v, 0.51, 0.086, 0.51)
    lantern(u, y + 1.08, v, 0.9)
    for (let k = 0; k < 4; k++) {
      const d = 0.69 - k * 0.13
      box(k === 0 ? slate : ink, u, y + 1.38 + k * 0.063, v, d, 0.078, d)
    }
    pole(gold, u, y + 1.69, v, 0.089, 0.18, 0.089)
  }
  for (const x of beacons) {
    site(x, -120)
    for (const s of [-1, 1]) {
      const z = 2.47 * s
      pole(0x585367, 0, 0.19, z, 0.67, 0.6, 0.67)
      pole(wood, 0, 1.32, z, 0.16, 2.35, 0.16)
      box(wood, 0, 2.41, z - s * 0.29, 0.18, 0.15, 0.93)
      lantern(0, 1.96, z - s * 0.58, 1.19)
      for (let k = 0; k < 4; k++)
        box(k % 2 ? ivory : gold, 0, 0.69 + 0.065 * k, z, 0.19, 0.035, 0.19)
    }
  }
  site(0, -120)
  const base = ground(0, -120)
  for (let i = 0; i < 104; i++) {
    const x = -6 + i * 0.6,
      y = ground(x, -120) - base
    const slope = Math.atan((ground(x + 0.32, -120) - ground(x - 0.32, -120)) / 0.64)
    for (const s of [-1, 1]) {
      const split = 0.16 * Math.sin(i * 13)
      box(
        i % 4 ? 0x93816d : 0xa49780,
        x,
        y - 0.047,
        s * 0.715 + split,
        0.57,
        0.156,
        1.386 - s * 2 * split,
        slope,
      )
      const h = 0.21 + 0.099 * Math.sin(i * 23)
      part(
        rock,
        i % 4 ? 0x525850 : 0x516236,
        x,
        y,
        s * (1.67 + 0.13 * Math.cos(i * 9)),
        0.65,
        h,
        0.42,
        slope,
        i,
      )
      if (i % 2)
        for (let k = -2; k <= 2; k++)
          box(
            k % 2 ? 0x6f9144 : 0xabb858,
            x + 0.07 * k,
            y + 0.117,
            s * (1.96 + 0.07 * k),
            0.037,
            0.25 + 0.15 * Math.cos(i + k),
            0.044,
            0.32 * k,
          )
    }
  }
  site(58, -120, -Math.PI / 2)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const x = s * 2.1,
        z = t * 1.9
      box(slate, x, 0.26, z, 0.74, 0.54, 0.74)
      pole(wood, x, 2.5, z, 0.398, 4.38, 0.398)
      for (const y of [0.67, 0.81, 3.51, 4.28]) pole(gold, x, y, z, 0.452, 0.093, 0.452)
      box(wood, x - s * 0.49, 3.91, z, 0.24, 1.53, 0.22, -s * 0.79)
      lantern(x, 3.16, z + t * 0.41, 1.36)
    }
  for (const s of [-1, 1]) {
    box(wood, 0, 4.51, s * 1.9, 5.8, 0.29, 0.35)
    box(wood, s * 2.1, 4.36, 0, 0.26, 0.3, 5.32)
    for (let i = -20; i <= 20; i++) {
      const x = i * 0.157,
        y = 5.27 + 0.47 * (i / 20) ** 4
      box(slate, x, y, s * 1.37, 0.166, 0.16, 3.09, 0, 0, s * 0.43)
      pole(0x647786, x, y + 0.092, s * 1.37, 0.098, 3.11, 0.098, 0, 0, Math.PI / 2 + s * 0.43)
      pole(gold, x, y - 0.64, s * 2.79, 0.096, 0.057, 0.096, 0, 0, Math.PI / 2)
      box(ink, x, y + 0.79, 0, 0.167, 0.25, 0.31)
    }
  }
  box(wood, 0, 4.5, 0, 5.68, 0.38, 0.47)
  pole(ink, 0, 4.02, 0, 0.124, 1.14, 0.124)
  const bronze = 0x3d685f
  for (let i = 0; i < 24; i++) {
    const r = 1.69 + 0.29 * Math.exp(-i * 0.55) - 0.77 * (i / 24) ** 6
    pole([1, 3, 12, 21].includes(i) ? 0xba934f : bronze, 0, 1.23 + 0.102 * i, 0, r, 0.111, r)
  }
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 4; j++)
      pole(
        gold,
        0.832 * Math.cos((i * Math.PI) / 12),
        2.62 + j * 0.16,
        0.832 * Math.sin((i * Math.PI) / 12),
        0.113,
        0.1,
        0.113,
      )
  for (const s of [-1, 1]) pole(0xd5aa6f, s * 0.61, 3.19, 1.34, 0.05, 2.41, 0.05)
  pole(wood, 0, 1.99, 1.34, 0.283, 2.13, 0.283, Math.PI / 2)
  site(-20, -72)
  gate(0x582758, 3.6, 0)
  for (const z of approachLamps) {
    for (const sign of [-1, 1]) {
      site(-20 + sign * 3.61, z)
      pole(slate, 0, 0.25, 0, 0.65, 0.69, 0.65)
      box(wood, 0, 1.27, 0, 0.185, 1.78, 0.185)
      lantern(0, 1.67, 0, 1.43)
      box(ink, 0, 2.16, 0, 0.78, 0.12, 0.78)
      box(gold, 0, 2.24, 0, 0.48, 0.05, 0.48)
      for (let j = 0; j < 9; j++)
        part(
          rock,
          j % 2 ? 0x4b732f : 0x8f9942,
          sign * (0.4 + j * 0.17),
          0,
          0.43 * Math.sin(j * 12),
          0.75,
          0.71,
          0.52,
          j,
        )
    }
  }
  // Flanking cedar poles and alternating clan-colour pennants at the pass.
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      site(-20 + sign * 4.85, -74 - 24 * i)
      pole(wood, 0, 2.7, 0, 0.113, 5.57, 0.113)
      box(ink, 0, 5.18, 0, 1.39, 0.09, 0.09)
      box([0x995353, 0x376772, 0x736486, 0x67538e, 0x58386d][i], 0, 3.61, 0, 1.02, 3.08, 0.058)
      for (const face of [-1, 1]) {
        box(gold, 0, 4.15, 0.043 * face, 0.62, 0.62, 0.035, 0.785)
        box(ink, 0, 4.15, 0.066 * face, 0.4, 0.4, 0.025, 0.785)
        for (const h of [2.26, 2.41, 4.97]) box(ivory, 0, h, 0.04 * face, 1, 0.043, 0.017)
      }
    }
  }
  // A short approach of flat stepping stones marks the safe line through
  // the cold stream. Keep the centre clear for the walk to the pool.
  for (let i = 0; i < 18; i++) {
    const x = -41 - i * 1.23
    site(x, -143)
    for (const side of [-1, 1]) {
      part(rock, 0x83918a, 0, -0.076, side * 0.42, 0.87, 0.21, 0.72, i)
      for (let j = 0; j < 3; j++) {
        const k = 1.94 + 0.47 * j
        part(
          rock,
          j % 2 ? 0x477150 : 0x444656,
          0.29 * j - 0.47,
          0.08,
          side * k,
          1.1,
          0.92 + 0.33 * Math.cos(7 * i),
          0.88,
          i,
        )
      }
    }
  }
  for (const b of buildings.filter((b) => b.id)) {
    const { id, tint } = b
    site(b.x, b.z, b.yaw)
    gate(tint, 2.74, 16)
    if (id !== 'estate')
      for (const side of [-1, 1]) {
        const wing = side * (b.w * 0.5 - 1.59),
          front = b.d * 0.5 + 0.77
        box(wood, wing, 0.44, front, 2.27, 0.14, 1.01)
        for (const s of [-1, 1]) box(ink, wing + s * 0.86, 0.24, front, 0.124, 0.48, 0.76)
        exhibit(id, tint, box, pole, wing, 0.515, front, 0.98)
        for (let k = -5; k <= 5; k++) {
          const h = 2.84 + 0.13 * (k / 5) ** 2
          box(slate, wing + k * 0.214, h, front, 0.224, 0.114, 1.42, 0, 0, 0.17)
          pole(
            gold,
            wing + k * 0.214,
            h - 0.084,
            front + 0.71,
            0.084,
            0.062,
            0.084,
            0,
            0,
            Math.PI / 2,
          )
        }
      }
    // Quarried footing and a line of broken paving joints.
    for (let j = 0; j < 17; j++) {
      const z = 6 + j * 0.67
      for (const s of [-1, 1]) {
        const split = 0.18 * Math.sin(j * 4)
        box(
          j % 3 ? 0x978876 : 0x80766c,
          0.57 * s + split * 0.5,
          0.008,
          z,
          1.12 - s * split,
          0.046,
          0.637,
        )
        if (j % 2 === 0) box(ink, 1.22 * s, 0.01, z, 0.076, 0.047, 1.26)
      }
    }
    for (const s of [-1, 1]) {
      // Pierced timber screens and horizontal copper flashings.
      for (let j = 0; j < 24; j++) {
        const x = s * (3.07 + j * 0.19)
        box(wood, x, 1.33, 16.144, 0.045, 0.67, 0.054)
      }
      for (const h of [0.93, 1.71]) box(wood, s * 5.34, h, 16.14, 4.92, 0.086, 0.097)
      box(tint, s * 3.39, 2.03, 16.42, 0.73, 2.1, 0.045)
      for (const y of [1.17, 1.34, 2.89]) box(gold, s * 3.39, y, 16.46, 0.73, 0.056, 0.017)
      box(ivory, s * 3.39, 2.15, 16.47, 0.38, 0.38, 0.02, 0.785)
      box(tint, s * 3.39, 2.15, 16.5, 0.26, 0.26, 0.02, 0.785)
      // Plaster returns with fired tile coping and ornamental end caps.
      for (let i = 0; i < 6; i++) {
        const x = s * (3.29 + i * 0.82)
        box(ivory, x, 0.97, 16, 0.83, 1.88, 0.23)
        box(wood, x, 1.91, 16, 0.85, 0.13, 0.43)
        box(0x6a6267, x, 0.25, 16, 0.84, 0.54, 0.38)
        for (let j = -2; j <= 2; j++)
          pole(slate, x + j * 0.16, 2.04, 16, 0.16, 0.68, 0.16, 0, 0, Math.PI / 2)
      }
      box(wood, s * 7.76, 1.08, 16, 0.17, 2.29, 0.37)
      // Carved entrance shoes, paving borders and a gravel apron.
      for (let i = 0; i < 23; i++) {
        const z = 6.2 + i * 0.41
        part(
          rock,
          i % 3 ? 0x686466 : 0x898678,
          s * (1.49 + 0.045 * Math.sin(i * 3)),
          0.047,
          z,
          0.41,
          0.21,
          0.45,
          i,
        )
        for (let k = 0; k < 3; k++) {
          const x = s * (1.8 + 0.4 * k + 0.17 * Math.cos(i * 5 + k))
          part(
            rock,
            k % 2 ? 0xb3a790 : 0x877667,
            x,
            0.01,
            z + 0.11 * Math.sin(i * 7),
            0.19,
            0.077,
            0.17,
            k * 1.9,
          )
        }
      }
      const x = s * 4.7
      for (let j = 0; j < 3; j++) {
        const z = 8.8 + 2.3 * j
        if (id === 'wind' || id === 'serpent' || id === 'sound') {
          pole(0x5c4536, x, 0.23, z, 0.72, 0.54, 0.72)
          pole(wood, x, 1.21, z, 0.19, 2.27, 0.19)
          if (id === 'sound') {
            pole(tint, x, 1.61, z, 1.24, 0.71, 1.24, 0, 0, Math.PI / 2)
            for (const h of [-1, 1]) {
              pole(ivory, x, 1.61, z + 0.37 * h, 1.13, 0.04, 1.13, 0, 0, Math.PI / 2)
              for (let k = 0; k < 16; k++)
                pole(
                  ink,
                  x + 0.52 * Math.sin(k * 0.393),
                  1.61 + 0.52 * Math.cos(k * 0.393),
                  z + 0.4 * h,
                  0.044,
                  0.035,
                  0.044,
                  0,
                  0,
                  Math.PI / 2,
                )
            }
          } else {
            for (let k = 0; k < 24; k++)
              pole(k % 6 ? 0xb98346 : tint, x, 0.87 + 0.059 * k, z, 0.41, 0.056, 0.41)
            for (const h of [1.1, 1.8])
              box(wood, x, h, z, 1.55, 0.12, 0.13, s * (id === 'serpent' ? 0.64 : 0.19), j * 0.51)
          }
        } else if (id === 'butterfly') {
          box(wood, x, 0.59, z, 1.41, 1.08, 0.85)
          for (let k = -2; k <= 2; k++) {
            box(0x9d6241, x + k * 0.268, 0.62, z + 0.44, 0.249, 0.85, 0.052)
            box(gold, x + k * 0.268, 0.68, z + 0.49, 0.074, 0.053, 0.04)
            pole(k % 2 ? tint : ivory, x + k * 0.22, 1.32, z, 0.18, 0.38, 0.18)
            pole(wood, x + k * 0.22, 1.55, z, 0.115, 0.092, 0.115)
          }
        } else if (id === 'stone') {
          if (j === 0) part(rock, 0x686579, x, 0.69, z, 1.98, 2.21, 2.04, 0.31)
          else
            for (let k = 0; k < 4; k++)
              pole(
                k % 2 ? wood : 0x876445,
                x + ((k % 2) - 0.5) * 0.42,
                0.25 + Math.floor(k / 2) * 0.42,
                z,
                0.454,
                1.77,
                0.454,
                0,
                0,
                Math.PI / 2,
              )
        } else if (id === 'water') {
          pole(0x827b75, x, 0.22, z, 1.85, 0.54, 1.85)
          pole(0x3d96ab, x, 0.5, z, 1.65, 0.028, 1.65)
          part(cord, slate, x, 0.52, z, 1.85, 1.85, 1.85, 0, 0, Math.PI / 2)
          for (let k = 0; k < 6; k++)
            pole(
              0x497b52,
              x + 0.42 * Math.sin(7 * k),
              0.53,
              z + 0.46 * Math.cos(k),
              0.32,
              0.034,
              0.32,
            )
        } else if (id === 'mist') {
          pole(wood, x, 1.4, z, 0.089, 2.8, 0.089)
          box(tint, x, 2.1, z, 0.89, 1.17, 0.043)
          for (let k = -1; k <= 1; k++)
            box(
              ivory,
              x + 0.168 * k,
              2.02 + 0.15 * Math.abs(k),
              z + 0.04,
              0.18,
              0.43,
              0.024,
              -k * 0.83,
            )
        }
      }
    }
  }
  // Rock wall, talus and layered lip of the mountain cascade.
  site(-68, -143, Math.PI / 2)
  for (let i = -7; i <= 7; i++) {
    for (let j = 0; j < 6; j++) {
      const x = i * 1.79 + 0.33 * Math.cos(i * 7 + j)
      const y = j * 3.1
      const z = -3.4 + Math.sin(j * 0.74 + i) + Math.abs(i) * 0.28
      part(rock, j % 2 ? 0x51576a : 0x606478, x, y, z, 3.6, 5.8, 3.94, i * 0.12)
      if (j === 5 || i % 3 === 0)
        part(rock, 0x627739, x, y + 1.85, z + 0.31, 3.62, 1.82, 3.6, i * 0.12)
    }
  }
  part(rock, 0x646072, 4, 0.78, 7, 3.52, 3.76, 3.6, 0.27)
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4
    part(rock, 0x86c5c7, Math.sin(a) * 1.68, 0.05, Math.cos(a) * 1.65, 1.87, 0.21, 1.73, i)
  }
}

export function cascade(scene) {
  const clock = { value: 0 },
    dusk = { value: 0 }
  const mat = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    uniforms: { clock, dusk },
    vertexShader: `varying vec2 p;uniform float clock;
  void main(){
    p=uv;vec3 v=position;
    v.z+=.29*sin(12.*uv.x)+.12*sin(47.*uv.x+clock)+1.2*(1.-uv.y*uv.y);
    v.x*=1.+.26*(1.-uv.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
  }`,
    fragmentShader: `varying vec2 p;uniform float clock,dusk;
  void main(){
    float t=sqrt(max(.01,1.1-p.y))-clock*.48;
    float u=p.x+.021*sin(10.*p.y)+.009*sin(19.*t+11.*p.x);
    float folds=sin(35.*u+2.*sin(8.*t))+sin(112.*u+t*5.)+.49*sin(229.*u-11.*t);
    float glints=sin(191.*u-27.*t)*sin(128.*u+33.*t);
    float white=smoothstep(.34,1.,folds+.62*glints);
    float mist=1.-smoothstep(.01,.25,p.y);
    float edge=smoothstep(.0,.19,min(p.x,1.-p.x)+.036*folds);
    vec3 c=mix(vec3(.053,.31,.42),vec3(.72,.96,1.),.17+.64*white+.19*mist);
    c+=vec3(.08,.16,.18)*smoothstep(.73,.95,glints);
    gl_FragColor=vec4(c*mix(vec3(1.),vec3(.18,.29,.58),dusk),edge*(.68+.17*white+.12*mist));
    #include <colorspace_fragment>
  }`,
  })
  const basin = new T.Mesh(
    new T.CircleGeometry(1, 64),
    new T.ShaderMaterial({
      uniforms: { clock, dusk },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;uniform float clock,dusk;void main(){
        float r=length(p-.5);
        float waves=sin(89.*r-clock*4.+2.*sin(26.*p.x+clock)+sin(p.y*58.));
        float froth=smoothstep(.71,1.,waves)*(.6+.4*sin(p.y*83.+clock))+.32*smoothstep(.36,.49,r);
        gl_FragColor=vec4(mix(vec3(.045,.34,.36),vec3(.75,.98,1.),froth)*(1.-.73*dusk),.89);
        #include <colorspace_fragment>
      }`,
    }),
  )
  basin.rotation.x = -Math.PI / 2
  basin.scale.set(4.12, 3.28, 1)
  basin.position.set(-66, 22.83, -143)
  scene.add(basin)
  const water = new T.Mesh(new T.PlaneGeometry(6.8, 17.8, 48, 36), mat)
  water.position.set(-68.31, ground(-68, -143) + 8.78, -143)
  water.rotation.y = Math.PI / 2
  const spray = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 1),
    new T.MeshBasicMaterial({
      color: 0xcaf5ff,
      transparent: true,
      opacity: 0.029,
      depthWrite: false,
    }),
    96,
  )
  spray.frustumCulled = false
  scene.add(water, spray)
  const m = new T.Object3D()
  return (time, night, player) => {
    basin.visible = water.visible = spray.visible = Math.hypot(player.x + 68, player.z + 143) < 100
    if (!water.visible) return
    clock.value = time
    dusk.value = night
    spray.material.color.setScalar(1 - 0.68 * night)
    for (let i = 0; i < 96; i++) {
      const f = (i * 0.618 + time * 0.47) % 1
      m.position.set(
        -67 + f * 3,
        water.position.y - 8.6 + Math.sin(f * 2.7) * 1.7,
        -143 + Math.cos(i * 37) * 3.4 + f,
      )
      m.scale.setScalar((1.35 + 0.59 * Math.sin(i * 13)) * Math.sin(f * Math.PI))
      m.updateMatrix()
      spray.setMatrixAt(i, m.matrix)
    }
    spray.instanceMatrix.needsUpdate = true
  }
}
