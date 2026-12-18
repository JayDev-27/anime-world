import { gatehouse, rearKeep } from './gatehouse.js'
import { escarpment, rearCrossing } from './escarpment.js'
import { lamp, shadeTree } from './quay.js'
import * as T from 'three'
import { kit, iron, green, gold, cream, pi } from './kit.js'
import { lookout, rim, barracks, courtX, avenueFixtures, civicDoors } from './precinct.js'
import { watch } from './people.js'

function abyss(parent, clock, grain) {
  const sheet = new T.Mesh(
    new T.CylinderGeometry(151, 137, 114, 256, 22, true),
    new T.ShaderMaterial({
      uniforms: { time: clock, grain: { value: grain } },
      side: T.BackSide,
      vertexShader: `
   varying vec2 st;
   uniform float time;
   void main(){
     st=uv;
     vec3 p=position;
     float a=uv.x*6.283185;
     float v=uv.y;
     p.xz*=1.+(.005*sin(a*45.+time+v*23.)+.007*sin(a*98.-v*8.+time*2.))*(1.-v);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
      fragmentShader: `
    varying vec2 st;
    uniform float time;
    uniform sampler2D grain;
    void main(){
      float v=st.y;
      float a=st.x*6.283185;
      float t=time*4.+v*13.;
      float stripe=.29*sin(a*121.+sin(a*47.+t))+.27*sin(a*267.+t*.43)+.24*sin(a*813.+sin(a*63.)+t*1.4)+.18*cos(a*53.-v*5.);
      vec2 flow=vec2(st.x*62.,v*2.+time*.24);
      float veil=texture2D(grain,flow).r;
      float lace=texture2D(grain,flow*vec2(3.,5.)+vec2(veil*.09,time*.47)).r;
      stripe=stripe*.57+veil+lace-.83;
      float swell=texture2D(grain,vec2(st.x*9.,v*1.29+time*.34)).r;
      float streak=smoothstep(.48,.73,veil*.65+lace*.24+.19*swell);
      float spray=smoothstep(.957,1.026,v+.061*stripe+.031*swell)
          +streak*.48*smoothstep(.47,.96,v);
      vec3 c=mix(vec3(.003,.034,.169),vec3(.0,.269,.71),v*v);
      c+=vec3(.08,.31,.43)*smoothstep(.12,.67,stripe)*v;
      c=mix(c,vec3(.84,.98,1.),min(1.,spray));
      c=mix(c,vec3(.42,.79,.94),.68*(1.-smoothstep(.24,.65,v+.19*veil)));
      c=mix(c,vec3(.63,.87,1.),1.-smoothstep(.0,.45,v+.09*stripe));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sheet.position.set(0, -56.75, -128)
  parent.add(sheet)
  const bottom = new T.Mesh(
    new T.CircleGeometry(152, 128),
    new T.ShaderMaterial({
      uniforms: { time: clock, grain: { value: grain } },
      vertexShader: `varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;
      uniform sampler2D grain;
      uniform float time;
      void main(){
        vec2 p=st-.5;
        float mist=texture2D(grain,p*2.7+time*.019).r;
        float wisp=texture2D(grain,p*8.-time*.034+mist*.38).r;
        float depth=smoothstep(.24,.59,length(p)+mist*.2+wisp*.14);
        gl_FragColor=vec4(mix(vec3(.018,.12,.31),vec3(.65,.89,1.),depth),1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  bottom.rotation.x = -pi / 2
  bottom.position.set(0, -112, -128)
  parent.add(bottom)
}

export function justice(scene, clock, grain) {
  const town = new T.Group()
  town.position.x = courtX
  scene.add(town)
  const k = kit(town, 2131, clock)
  const { box, post, part, beam, ball, origin, sign, rand, pick } = k
  const stone = 0xf5f3e7,
    shadow = 0x93a6aa,
    azure = 0x204556,
    jade = 0x269a70,
    slate = 0x48596a
  abyss(town, clock, grain)

  function flag(x, h, z) {
    post(iron, x, h + 2.9, z, 0.095, 6, 0.095)
    ball(gold, x, h + 6, z, 0.271, 0.27, 0.271)
    const banner = new T.Mesh(
      new T.PlaneGeometry(4.35, 2.36, 20, 4),
      new T.ShaderMaterial({
        uniforms: { time: clock, offset: { value: x } },
        side: T.DoubleSide,
        vertexShader: `uniform float time,offset;varying vec2 st;
   void main(){st=uv;vec3 p=position;p.z+=uv.x*.64*sin(uv.x*8.-time*4.+offset+uv.y);p.y+=uv.x*.25*cos(uv.x*6.-time*3.+offset);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec2 st;void main(){
     vec2 p=(st-.5)*vec2(1.84,1.);
     float a=abs(length(p)-.227);
     float crest=min(a,min(abs(p.x),abs(p.y))+step(.33,length(p)));
     vec3 c=mix(vec3(.96,.95,.89),vec3(.025,.14,.23),1.-smoothstep(.02,.03,crest));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`,
      }),
    )
    banner.position.set(x + 2.19, h + 4.49, z)

    town.add(banner)
  }
  function terrace(z, w, d, depth) {
    box(slate, 0, 2.38 - depth * 0.5, z, w, depth, d)
    box(stone, 0, 2.42, z, z === -114 ? w : w + 0.14, 0.24, d)
    if (z === -114) return
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        box(i === 1 ? gold : stone, s * w * 0.5, 1.94 - i * 0.57, z, 0.421, 0.38, d)
      for (let j = 0; j < d; j += 3) {
        const v = z - d / 2 + j
        post(shadow, s * (w * 0.5 - 0.23), 3.026, v, 0.216, 1.08, 0.216)
        ball(cream, s * (w * 0.5 - 0.23), 3.61, v, 0.286, 0.29, 0.286)
      }
      box(iron, s * (w * 0.5 - 0.23), 3.38, z, 0.096, 0.13, d)
    }
  }
  terrace(3, 74, 34, 16)
  terrace(-28, 14, 28, 4)
  terrace(-114, 144, 144, 39)
  terrace(-206, 11.8, 40, 1.85)
  terrace(-241.5, 50, 31, 68)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 23; j++) {
      const v = -45 - 6.22 * j
      // A tilted rock lip must stay below the 2.54 m paving even at its highest vertex.
      part(
        'cone',
        pick([0x7c807b, 0x826659, 0x716c61]),
        side * 68,
        -24,
        v,
        12 + rand() * 7,
        39 + rand() * 9,
        12,
        0,
        pi,
        side * 0.21,
      )
      box(0x73914b, side * 68, 1.21, v, 10, 1.62, 6.23)
    }
    for (let j = 0; j < 10; j++) {
      const v = -188 - 4 * j
      box(0x94633b, 0, 2.539, v, 10.66, 0.039, 3.9)
      for (let i = 0; i < 8; i++) box(0x423639, 0, 2.563, v - 1.75 + i * 0.5, 10.59, 0.019, 0.022)
    }
  }
  function tower(x, z, r, h) {
    post(stone, x, h * 0.5, z, 2 * r, h, 2 * r)
    for (const y of [3.75, h - 5.1, h - 3.6, h - 0.16]) {
      post(y === h - 0.16 ? stone : gold, x, y, z, r * 2.095, 0.384, r * 2.095)
    }
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6
      for (let y = 7; y < h - 5; y += 5.13) {
        const u = x + Math.sin(a) * r,
          v = z + Math.cos(a) * r
        box(azure, u, y, v, r * 0.193, 2.46, 0.19, a)
        box(shadow, u, y - 1.22, v, r * 0.256, 0.206, 0.42, a)
      }
    }
    part('cone', slate, x, h + r * 0.43, z, r * 2.21, r * 0.92, r * 2.21)
    ball(gold, x, h + r * 0.94, z, 0.471, 0.61, 0.471)
  }
  function arcade(x, y, z, w, h) {
    box(azure, x, y, z, w, h, 0.227)
    part('arch', cream, x, y + h / 2, z + 0.08, w, w * 0.85, w * 1.36)
    post(azure, x, y + h / 2, z, w * 0.94, 0.134, w * 0.82, 0, pi / 2)
    for (const s of [-1, 1]) box(stone, x + s * w * 0.51, y, z, 0.138, h, 0.31)
    box(gold, x, y, z, 0.054, h, 0.302)
    box(cream, x, y - h * 0.49, z, w + 0.47, 0.18, 0.455)
  }
  function portal(z, w, h, r) {
    for (const side of [-1, 1]) {
      const middle = side * (w / 4 + r / 2)
      box(stone, middle, h / 2, z, w / 2 - r, h, 10)
      for (const dir of [-1, 1]) {
        const v = z + dir * 5.15
        box(jade, middle, h * 0.51, v, w / 2 - r - 1.1, h - 3, 0.26)
        for (let i = -3; i <= 3; i++) {
          const u = middle + (i * (w / 2 - r - 2)) / 7
          box(i % 2 ? green : 0x5ca57d, u, h * 0.51, v + dir * 0.16, 0.67, h - 3.42, 0.126)
          for (let j = 0; j < 4; j++)
            box(cream, u, 5.63 + j * 4.65, v + dir * 0.23, 0.37, 0.37, 0.084, 0, 0, 0.785)
        }
        for (const y of [3.21, h - 1.3]) box(gold, middle, y, v, w / 2 - r, 0.37, 1)
      }
      tower((side * w) / 2, z, 4.28, h + 2)
      tower(side * (r + 2.3), z + 4, 2.06, h - 2)
      flag(side * w * 0.29, h + 5, z)
      for (let i = 0; i < (z === 13 ? 0 : 9); i++) {
        const x = middle + Math.sin(i * 1.02) * (w * 0.117)
        for (let j = 0; j < 13; j++) {
          const y = 4 + (j * (h - 7)) / 13
          const a = x + Math.sin(j * 1.36 + i) * 0.58
          box(
            pick([0x226842, 0x559547, 0x81af57, 0x327045]),
            a,
            y,
            z + 5.51,
            0.6 + rand() * 0.87,
            1.36,
            0.19,
            0,
            0,
            0.34 * Math.cos(i + j),
          )
        }
      }
      for (let i = 0; i < 6; i++) {
        const x = side * (r + 5 + (i * (w / 2 - r - 9)) / 5)
        arcade(x, 6.71, z + 5.82, 1.11, 4.91)
      }
    }
    box(stone, 0, h - 1, z, w, 5.1, 9.99)
    for (const dir of [-1, 1]) {
      const v = z + dir * 5.53
      for (let i = 0; i < 18; i++) {
        const a = ((i + 0.5) * pi) / 18
        box(
          i % 2 ? stone : cream,
          (r + 1) * Math.cos(a),
          h - 9 + (r + 1) * Math.sin(a),
          v,
          1.49,
          2.48,
          1.19,
          0,
          0,
          a - pi / 2,
        )
      }
      part('arch', gold, 0, h - 9, v + dir * 0.65, r * 2, r * 2, r * 0.85)
      for (let i = -8; i <= 8; i++)
        box(stone, (i * w) / 18, h + 2, z + dir * 4.47, 1.39, 1.17, 1.37)
    }
  }
  portal(13, 53, 26, 6)
  portal(-36, 36, 19, 6.6)
  for (const z of [-239, -243, -247, -251, -255]) {
    part('arch', cream, 0, 8, z, 10.9, 10.25, 6)
    for (const s of [-1, 1]) {
      const x = 5.46 * s
      post(stone, x, 5.31, z, 0.52, 5.62, 0.52)
      for (const y of [2.95, 7.85]) post(gold, x, y, z, 0.76, 0.43, 0.76)
      box(iron, x * 0.94, 6.13, z, 0.65, 0.1, 0.15)
      part('glass', cream, x * 0.9, 6.63, z, 0.45, 0.95, 0.45)
      part('cone', azure, x * 0.9, 7.22, z, 0.74, 0.36, 0.74)
    }
  }
  const doors = []
  for (const side of [-1, 1]) {
    const panel = new T.Group()
    const b = kit(panel)
    b.box(0x13684d, side * 3, 11.51, 0, 6, 18, 0.72)
    for (let i = 0; i < 8; i++)
      b.box(i % 2 ? 0x24577d : 0x306991, side * (i * 0.714 + 0.5), 11.5, 0, 0.63, 17.87, 0.791)
    for (const dir of [-1, 1]) {
      for (const y of [4.15, 10.05, 17.51]) b.box(gold, side * 3, y, dir * 0.42, 6, 0.185, 0.138)
      for (const u of [0.19, 5.82]) b.box(gold, side * u, 11.53, dir * 0.42, 0.2, 17.93, 0.142)
      b.part('arch', gold, side * 0.98, 10.05, dir * 0.61, 0.79, 1.36, 2.13, 0, 0, -pi / 2)
    }
    b.finish()
    panel.position.z = 15
    panel.traverse((o) => (o.castShadow = false))
    town.add(panel)
    doors.push({ side, panel })
  }
  for (const f of avenueFixtures) {
    if (f.tree)
      shadeTree(k, f.x, 2.54, f.z, 6.1 + rand() * 2, Math.round(2323 + 91 * f.x + 13 * f.z))
    else lamp(k, f.x, 2.54, f.z, true)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 48; i++) {
      const z = -43.08 - i * 2.14
      box(i % 2 ? shadow : 0xbbaf98, side * 7.85, 2.555, z, 0.52, 0.047, 2.113)
      box(0x978a74, side * 7.47, 2.554, z, 0.107, 0.036, 2.14)
      if (i % 4 === 1)
        for (let j = -4; j < 5; j++)
          box(iron, side * 7.85, 2.586, z + j * 0.13, 0.363, 0.023, 0.055)
    }
    for (const z of [-141, -11]) {
      for (let j = 0; j < 9; j++) {
        const a = (j * pi) / 9
        box(0xd2b98a, side * 19 + Math.sin(a) * 5, 2.55, z + Math.cos(a) * 5, 1.82, 0.038, 0.45, a)
      }
    }
  }
  for (const b of barracks) {
    const { x, z, w, d, h, i } = b
    const paint = pick([0xf7be91, 0xd48966, 0xffdea0, 0xdf9987, 0xecad70, 0xe5b08b])
    const roof = pick([0xc26452, 0xb75051, 0xd38259, 0xa64239])
    origin(x, 2.54, z)
    box(paint, 0, h / 2, 0, w, h, d)
    // Broken courses of pale quoins tie the rendered walls to their stone footings.
    for (const side of [-1, 1]) {
      const face = side * w * 0.5
      for (const y of [0.31, 4.02, h - 0.16]) {
        box(y === 4.02 ? 0xe0bd88 : cream, face, y, 0, 0.556, 0.28, d + 0.247)
        box(0x795748, face, y - 0.193, 0, 0.36, 0.088, d + 0.174)
      }
      for (const v of [-1, 1]) {
        for (let j = 1; j < h / 0.72; j++)
          box(
            j % 2 ? 0xe5b081 : 0xf4d7ad,
            face,
            j * 0.712,
            v * (d * 0.5 - 0.188),
            j % 2 ? 0.63 : 0.39,
            0.678,
            j % 2 ? 0.813 : 0.543,
          )
        post(0x544641, face + side * 0.263, h * 0.5, v * (d * 0.5 - 0.97), 0.116, h, 0.111)
      }
      box(roof, face + side * 0.43, h + 0.092, 0, 0.19, 0.239, d + 1.01)
      if (i % 2 === 0) {
        box(cream, face + side * 0.637, 4.121, 0, 1.417, 0.255, d * 0.64)
        for (let j = -8; j <= 8; j++)
          post(iron, face + side * 1.276, 4.79, j * d * 0.037, 0.057, 1.21, 0.062)
        box(iron, face + side * 1.276, 5.39, 0, 0.121, 0.122, d * 0.638)
        for (const v of [-1, 1])
          box(iron, face + side * 0.65, 5.39, v * d * 0.319, 1.311, 0.128, 0.116)
      }
      for (let j = -2; j <= 2; j++) {
        const v = j * d * 0.184
        for (const a of [-1, 1]) {
          box(i % 2 ? green : 0x385778, face + side * 0.17, 2.41, v + a * 0.93, 0.124, 2.21, 0.531)
          for (let r = 0; r < 5; r++)
            box(0x1a404b, face + side * 0.24, 1.68 + r * 0.36, v + a * 0.93, 0.051, 0.043, 0.442)
        }
        box(cream, face + side * 0.135, 2.41, v, 0.124, 0.082, 1.24)
        if (i % 2) {
          const hue = [0x2d5269, 0x197b72, 0xc04e34][i % 3]
          for (let q = -3; q <= 3; q++)
            box(
              q % 2 ? hue : cream,
              face + side * 0.628,
              3.534,
              v + q * 0.352,
              1.41,
              0.102,
              0.357,
              0,
              0,
              -side * 0.24,
            )
          box(hue, face + side * 1.287, 3.282, v, 0.118, 0.255, 2.46)
        }
      }
      if (i % 3 === 0) {
        const v = side * d * 0.328
        beam(iron, [face, 7.78, v], [face + side * 2.1, 7.78, v], 0.113)
        box(0x153c6b, face + side * 1.37, 6.23, v, 1.383, 3.19, 0.071)
        for (const a of [-1, 1])
          box(gold, face + side * 1.37 + a * 0.611, 6.23, v, 0.047, 3.19, 0.089)
        for (let j = 0; j < 2; j++)
          part('arch', cream, face + side * 1.37, 6.23, v, 0.717, 0.717, 1.437, 0, 0, j * pi)
        box(cream, face + side * 1.37, 6.23, v, 0.096, 1.127, 0.125)
      }
    }
    for (const s of [-1, 1]) {
      for (const y of [0.34, h - 1, h])
        box(y === 0.34 ? stone : cream, 0, y, s * d * 0.5, w + 0.5, 0.379, 0.41)
      for (let y = 2.41; y < h - 1.84; y += 3.86) {
        for (let j = -2; j <= 2; j++) {
          const u = j * w * 0.183
          if (j === 0 && y < 3) continue
          box(iron, u, y, s * d * 0.5, 1.15, 2.11, 0.24)
          box(cream, u, y - 0.98, s * d * 0.5, 1.52, 0.193, 0.39)
          box(gold, u, y, s * (d * 0.5 + 0.145), 0.054, 2.06, 0.082)
        }
        for (let j = -2; j <= 2; j++) {
          const v = j * d * 0.184
          box(azure, s * w * 0.5, y, v, 0.242, 2.17, 1.24)
          box(cream, s * w * 0.5, y - 1.06, v, 0.4, 0.186, 1.64)
          box(cream, s * (w * 0.5 + 0.114), y, v, 0.078, 2.05, 0.079)
        }
      }
      box(0x522e27, 0, 1.774, s * d * 0.5, 2.65, 3.56, 0.36)
      box(cream, 0, 3.62, s * d * 0.5, 3.41, 0.347, 1.73)
      if (i % 3 !== 1)
        box(roof, s * w * 0.25, h + 1.38, 0, w * 0.62, 0.281, d + 1, 0, 0, -s * Math.atan(5.52 / w))
    }
    if (i % 3 === 1) {
      box(0xe8bd91, 0, h + 0.19, 0, w, 0.41, d)
      for (const side of [-1, 1]) {
        box(cream, (side * w) / 2, h + 0.61, 0, 0.46, 0.89, d)
        box(cream, 0, h + 0.61, (side * d) / 2, w, 0.89, 0.46)
      }
      box(paint, -w * 0.18, h + 1.41, 1.36, w * 0.51, 2.57, d * 0.52)
      box(roof, -w * 0.18, h + 2.73, 1.36, w * 0.54, 0.32, d * 0.56)
    } else {
      part('gable', paint, 0, h, 0, w, 2.78, d)
      box(roof, 0, h + 2.74, 0, 0.52, 0.491, d + 1.08)
      for (const s of [-1, 1]) arcade(0, h + 0.79, s * (d / 2 + 0.05), 0.89, 0.76)
    }
    box(paint, w * 0.27, h + 2.21, -3, 1.19, 4.1, 1.44)
  }
  origin()
  for (const door of civicDoors) {
    const yaw = Math.atan2(door.dx, door.dz)
    origin(door.x - courtX, 2.54, door.z, yaw)
    const timber = door.dept >= 6 ? 0x153956 : 0x663329
    for (const side of [-1, 1]) {
      box(timber, side * 0.64, 1.65, 0.216, 1.25, 3.3, 0.137)
      for (const y of [0.75, 2.29]) {
        box(gold, side * 0.64, y, 0.292, 1.027, 1.26, 0.037)
        box(door.dept >= 6 ? green : 0x8a4c35, side * 0.64, y, 0.322, 0.94, 1.16, 0.041)
      }
      post(cream, side * 1.48, 1.82, 0.239, 0.228, 3.64, 0.228)
      ball(gold, side * 0.211, 1.44, 0.387, 0.172, 0.172, 0.14)
    }
    box(cream, 0, 3.5, 0.28, 3.36, 0.218, 0.63)
    sign(door.name.toUpperCase(), 0, 3.052, 0.409, 2.68, 0.449)
  }
  origin()
  for (const s of [-1, 1]) {
    tower(41 * s, -158, 5.83, 53)
    flag(41 * s, 58, -158)
    tower(8 * s, -182, 2.17, 15)
    box(stone, 25 * s, 14, -161, 36, 28, 31)
    for (let j = 0; j < 7; j++) {
      const u = s * (8.5 + j * 5.7)
      post(cream, u, 14.69, -145.05, 0.862, 24.62, 0.862)
      for (const y of [3.62, 12.61, 25.96]) post(gold, u, y, -145.05, 1.08, 0.319, 1.08)
    }
    for (const y of [13, 26]) box(shadow, s * 25, y, -145.19, 35.7, 0.451, 1.02)
    for (let j = 0; j < 8; j++) arcade(s * (9.53 + j * 3.83), 8, -145.34, 2.2, 6.41)
    for (let j = 0; j < 6; j++) arcade(s * (10.11 + j * 4.88), 19, -145.38, 3.04, 5.32)
    for (let j = 0; j < 8; j++) box(gold, s * 6.85, 6.31, -147 - j * 3.89, 0.32, 8, 0.31)
  }
  box(stone, 0, 19, -161, 14, 18, 31)
  for (let j = 0; j < 3; j++) {
    const y = 28 + j * 9.7,
      w = 74 - 14 * j
    box(stone, 0, y + 4.34, -161, w, 9, 26 - 4 * j)
    box(jade, 0, y + 4.7, -147.94 - 2 * j, w - 1, 7.54, 0.24)
    for (let a = -5; a <= 5; a++) arcade((a * (w - 5)) / 11, y + 3.76, -147.68 - 2 * j, 2.43, 4.12)
    box(cream, 0, y + 9, -161, w + 1.5, 0.814, 28 - 4 * j)
  }
  sign('COURT  OF  JUSTICE', 0, 19, -145.24, 22, 3.11)
  part('arch', gold, 0, 9.71, -145.03, 14, 11, 17)
  for (const s of [-1, 1]) {
    flag(16 * s, 57.41, -161)
    tower(14 * s, -247, 8.14, 72)
    box(jade, s * 12.5, 20, -247, 14, 40, 17)
  }
  for (let i = 0; i < 5; i++) {
    const w = 44 - i * 4,
      y = 14 + i * 13
    box(i % 2 ? jade : stone, 0, y + 6.33, -247, w, 13, 21)
    box(cream, 0, y + 12.45, -247, w + 1.7, 0.84, 22)
    for (let j = -3; j <= 3; j++) arcade((j * (w - 3)) / 7, y + 5.92, -236.31, 2.36, 7.22)
  }
  // Cantilevered stone balcony beneath the tower inscription.
  box(stone, 0, 72.22, -235.72, 28.26, 12.34, 1.44)
  box(jade, 0, 76.29, -234.96, 26.54, 2.98, 0.19)
  for (const y of [74.76, 77.82]) box(gold, 0, y, -234.81, 26.89, 0.109, 0.17)
  for (let i = -2; i <= 2; i++) {
    const x = i * 4.38
    arcade(x, 68.08, -234.91, 2.76, 3.41)
    for (let j = -3; j <= 3; j++)
      for (const s of [-1, 1]) {
        const u = j * 0.49
        const a = Math.max(-1.28, u - 1.45),
          b = Math.min(1.28, u + 1.45)
        beam(
          shadow,
          [x + a, 68.14 + s * (a - u), -234.689],
          [x + b, 68.14 + s * (b - u), -234.689],
          0.049,
        )
      }
  }
  for (const y of [65.32, 65.89]) box(stone, 0, y, -234.65, 30.73, 0.47, 5.48)
  for (let i = -18; i <= 18; i++) post(cream, i * 0.814, 66.72, -232.09, 0.144, 1.64, 0.144)
  box(cream, 0, 67.54, -232.08, 30.27, 0.152, 0.24)
  sign('ENIES LOBBY', 0, 72.78, -234.86, 20.38, 3.29, 0, '#f1efe3', '#19364c')
  flag(0, 79, -247)
  for (const s of [-1, 1]) {
    for (const { edge, z } of rim) {
      const span = edge - 72
      const x = s * (72 + span / 2)
      box(stone, x, 2.42, z, span, 0.24, 6)
      box(slate, x, -16.8, z, span, 38.18, 6)
      const u = edge * s
      if (s === 1 && z === lookout.z) {
        const { length: l, width: w } = lookout
        const mid = u + l / 2
        box(stone, mid, 2.25, z, l, 0.58, w)
        box(gold, u + l, 2.65, z, 0.16, 0.21, w)
        for (const side of [-1, 1]) {
          const v = z + side * (w / 2 - 0.13)
          box(iron, mid, 3.39, v, l, 0.12, 0.13)
          beam(iron, [u, -2.28, v], [u + l - 0.49, 2.01, v], 0.31)
          for (let i = 0; i <= 4; i++) {
            post(stone, u + (i * l) / 4, 2.98, v, 0.27, 1.14, 0.27)
            ball(gold, u + (i * l) / 4, 3.58, v, 0.31, 0.31, 0.31)
          }
        }
      } else box(shadow, u, 2.72, z, 0.44, 0.63, 6.03)
      if (s < 0 || Math.abs(z + 123) > 9) {
        const h = 3.4 + rand() * 5.03
        post(0x645039, u, 2.21 + h * 0.32, z, 0.58, h * 0.65, 0.58)
        for (let j = 0; j < 4; j++) {
          const t = j * 1.572
          part(
            'grove',
            pick([0x6aa832, 0x93b642, 0x4c802e]),
            u + s * (0.68 + 1.37 * Math.cos(t)),
            1.66 + h * (0.68 + rand() * 0.25),
            z + 1.36 * Math.sin(t),
            2.98,
            2.52,
            3.46,
            t,
          )
        }
      }
      for (let i = 0; i < 3; i++) {
        const v = z - 2 + i * 2
        part(
          'cone',
          pick([0x887259, 0x89765e, 0x525956]),
          u,
          -22,
          v,
          12,
          44 + rand() * 3,
          10,
          0,
          pi,
        )
        const clear = s > 0 && Math.abs(v + 123) < 8
        part(
          'grove',
          pick([0x6fa630, 0x89af30, 0x4b8b42]),
          u + 1.82 * s,
          clear ? 0.21 : 2.11,
          v,
          3.36,
          clear ? 1.21 : 1.89 + rand() * 2.21,
          3.08,
          v,
        )
      }
    }
  }
  gatehouse(k, flag)
  rearKeep(k, tower, flag)
  rearCrossing(k)
  escarpment(k)
  const detail = k.finish(true)
  const guards = watch(town)
  return (camera, p, time, show, active, chat, dt) => {
    town.visible = show
    if (!show) return
    const open = 1 - T.MathUtils.smoothstep(Math.abs(p.z - 15), 4.2, 15)
    for (const { side, panel } of doors) panel.position.x = side * open * 6.08
    detail({ position: local.copy(camera.position).sub(town.position) })
    return guards(time, active, p, chat, dt)
  }
}
const local = new T.Vector3()
