import { courtVisibility } from './courtVisibility.js'
import { rimSpray } from './spray.js'
import { arcadeFront } from './portico.js'
import { streetFront, boulevard } from './civicStone.js'
import { courtGallery } from './gallery.js'
import { gardens } from './planting.js'
import { gatehouse, rearKeep } from './gatehouse.js'
import { escarpment, rearCrossing } from './escarpment.js'
import { lamp } from './quay.js'
import * as T from 'three'
import { kit, iron, green, gold, cream, pi } from './kit.js'
import { waterfront, upperBay } from './waterfront.js'
import { lookout, rim, barracks, courtX, avenueFixtures, civicDoors } from './precinct.js'
import { watch } from '../character/people.js'

function abyss(parent, clock, grain) {
  const sheet = new T.Mesh(
    new T.CylinderGeometry(151, 137, 114, 384, 48, true),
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
     float drop=1.-uv.y;
     float v=1.-drop*drop;
     st.y=v;
     float crest=exp(-drop*14.);
     float r=137.+v*12.25+4.25*crest;
     p.xz=normalize(p.xz)*r;
     p.y=114.*v-57.+crest*(.16+.115*sin(73.*a+time*3.)+.08*sin(138.*a-time*2.));
     p.xz*=1.+(.005*sin(a*45.+time+v*23.)+.007*sin(a*98.-v*8.+time*2.))*(1.-v);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
      fragmentShader: `
    varying vec2 st;
    uniform float time;
    uniform sampler2D grain;
    void main(){
      // Advect detail down the face. The increasing length of the stream
      // with depth makes surface foam accelerate as it leaves the lip.
      float v=st.y;
      float phase=sqrt(1.014-v);
      float a=st.x*6.2831853;
      float t=time*.196;
      float roll=texture2D(grain,vec2(st.x*8.,v*.42+t*.126)).r;
      float u=st.x+.00042*sin(41.*a+v*7.+roll*2.)+.00013*sin(169.*a+5.*v);
      float drift=t-phase;
      float channel=texture2D(grain,vec2(u*22.,drift*.18)).r;
      float silk=texture2D(grain,vec2(u*101.,drift*.39)).r;
      float jet=texture2D(grain,vec2(u*189.,drift*.78-.024*channel)).r;
      float bubbles=texture2D(grain,vec2(st.x*72.,drift*4.1+silk*.036)).r;
      float ridges=smoothstep(.23,.74,.42*roll+.58*channel);
      float streak=smoothstep(.48,.78,.41*channel+.37*silk+.22*jet);
      float threads=smoothstep(.55,.77,jet)*(.29+.71*silk);
      float froth=texture2D(grain,vec2(u*43.,drift*1.76+.061*jet)).r;
      float rim=smoothstep(.96,1.01,v+.029*(bubbles-.5)+.019*silk+.064*(froth-.5));
      float ribbon=smoothstep(.47,.8,.33*jet+.36*silk+.31*froth);
      float crest=smoothstep(.90,1.,v+.054*(bubbles-.48));
      vec3 c=mix(vec3(.003,.038,.216),vec3(.009,.215,.598),ridges);
      c+=vec3(.016,.094,.19)*silk;
      c+=vec3(.22,.41,.53)*ribbon*(.23+.77*bubbles);
      c=mix(c,vec3(.25,.705,.96),.31*crest+.24*jet);
      c=mix(c,vec3(.75,.947,1.),clamp(.73*streak*(.41+bubbles)+.68*threads,0.,.97));
      c=mix(c,vec3(.93,.983,1.),min(1.,rim+.36*crest*bubbles));
      float fog=1.-smoothstep(.04,.71,v+.27*(roll-.56)+.121*(bubbles-.5));
      c=mix(c,vec3(.58,.838,1.),fog*.96);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sheet.position.set(0, -56.75, -128)
  // The vertex shader curls the rim out over the sea.
  sheet.geometry.computeBoundingSphere()
  sheet.geometry.boundingSphere.radius += 4
  parent.add(sheet, rimSpray(clock))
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
  const k = kit(town, 2131, clock, null, true)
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
  terrace(-28, 74, 28, 18)
  box(slate, 0, -2.54, 23.5, 74, 9.99, 7)
  box(slate, 0, -2.54, 49.5, 32, 9.99, 45)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      part(
        'cone',
        pick([0x7c7159, 0x959579, 0x636858]),
        s * 15,
        -5.6,
        28 + i * 2.83,
        6.8,
        15.2,
        5.87,
        0,
        pi,
      )
    }
  }
  terrace(-114, 144, 144, 39)
  terrace(-206, 11.8, 40, 1.85)
  terrace(-244, 58, 36, 68)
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
      box(stone, side * (w / 4 + r / 2), h / 2, z, w / 2 - r, h, 10)
      for (const dir of [-1, 1]) {
        // Trim the mosaic and its gold frame at the cylindrical reveals.
        const left = dir > 0 ? r + 4.4 : r + 0.49,
          right = w / 2 - 4.33
        const width = right - left,
          middle = (side * (left + right)) / 2
        const v = z + dir * 5.14
        box(jade, middle, h * 0.51, v, width, h - 3, 0.26)
        for (const x of [left, right]) {
          box(gold, side * x, h * 0.51, v + dir * 0.16, 0.102, h - 3, 0.097)
          box(stone, side * (x + (x === left ? -0.13 : 0.13)), h * 0.51, v, 0.152, h - 3, 0.335)
        }
        for (const y of [3.21, h - 1.42]) box(gold, middle, y, v + dir * 0.18, width, 0.186, 0.117)
        if (z === -36 && dir > 0) {
          arcade(middle, 6.84, v + 0.248, 1.67, 4.62)
          arcade(middle, 13.49, v + 0.248, 1.07, 2.62)
          for (const y of [4.04, 10.99, 16.21])
            box(gold, middle, y, v + 0.21, 0.406, 0.406, 0.089, 0, 0, pi / 4)
        }
      }
      tower((side * w) / 2, z, 4.28, h + 2)
      tower(side * (r + 2.3), z + 4, 2.06, h - 2)
      flag(side * w * 0.29, h + 5, z)
      if (z === 13)
        for (let i = 0; i < 6; i++) {
          const x = side * (r + 5 + (i * (w / 2 - r - 10)) / 5)
          arcade(x, 6.71, z + 5.49, 1.21, 4.91)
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
  for (const f of avenueFixtures) if (!f.tree) lamp(k, f.x, 2.54, f.z, true)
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
  boulevard(k)
  for (const b of barracks) {
    const { x, z, w, d, h, i } = b
    const paint = pick([0xf7be91, 0xd48966, 0xffdea0, 0xdf9987, 0xecad70, 0xe5b08b])
    const roof = pick([0xc26452, 0xb75051, 0xd38259, 0xa64239])
    origin(x, 2.54, z)
    if (b.walk) arcadeFront(k, b, paint)
    else box(paint, 0, h / 2, 0, w, h, d)
    // Broken courses of pale quoins tie the rendered walls to their stone footings.
    for (const side of [-1, 1]) {
      const face = side * w * 0.5
      const recessed = b.walk?.side === side
      for (const y of [0.31, 4.02, h - 0.16]) {
        if (recessed && y < 4) continue
        box(y === 4.02 ? 0xe0bd88 : cream, face, y, 0, 0.556, 0.28, d + 0.247)
        box(0x795748, face, y - 0.193, 0, 0.36, 0.088, d + 0.174)
      }
      for (const v of [-1, 1]) {
        for (let j = recessed ? 6 : 1; j < h / 0.72; j++)
          box(
            j % 2 ? 0xe5b081 : 0xf4d7ad,
            face,
            j * 0.712,
            v * (d * 0.5 - 0.188),
            j % 2 ? 0.63 : 0.39,
            0.678,
            j % 2 ? 0.813 : 0.543,
          )
        const foot = recessed ? 4 : 0
        post(
          0x544641,
          face + side * 0.263,
          (h + foot) * 0.5,
          v * (d * 0.5 - 0.97),
          0.116,
          h - foot,
          0.111,
        )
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
      if (i % 2) upperBay(k, b, side)
      if (!recessed)
        for (let j = -2; j <= 2; j++) {
          const v = j * d * 0.184
          for (const a of [-1, 1]) {
            box(
              i % 2 ? green : 0x385778,
              face + side * 0.17,
              2.41,
              v + a * 0.93,
              0.124,
              2.21,
              0.531,
            )
            for (let r = 0; r < 5; r++)
              box(0x1a404b, face + side * 0.24, 1.68 + r * 0.36, v + a * 0.93, 0.051, 0.043, 0.442)
          }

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
      for (const y of [0.34, h - 1, h]) {
        const inset = y === 0.34 && b.walk ? b.walk.depth : 0
        box(
          y === 0.34 ? stone : cream,
          (-Math.sign(b.walk?.side || 0) * inset) / 2,
          y,
          s * d * 0.5,
          w + 0.5 - inset,
          0.379,
          0.41,
        )
      }
      streetFront(k, b, s)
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
    courtGallery(k, s)
    for (let j = 0; j < 7; j++) {
      const u = s * (8.5 + j * 5.7)
      if (j === 2 || j === 3) continue
      post(cream, u, 14.69, -145.05, 0.862, 24.62, 0.862)
      for (const y of [3.62, 12.61, 25.96]) post(gold, u, y, -145.05, 1.08, 0.319, 1.08)
    }
    for (const y of [13, 26]) box(shadow, s * 25, y, -145.19, 35.7, 0.451, 1.02)
    for (const j of [0, 1, 2, 5, 6, 7]) arcade(s * (9.53 + j * 3.83), 8, -145.34, 2.2, 6.41)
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
  box(gold, 0, 19, -145.16, 15.35, 2.95, 0.32)
  sign('COURT  OF  JUSTICE', 0, 19, -144.98, 15.07, 2.67)
  for (const s of [-1, 1]) box(jade, s * 3.39, 23.51, -145.34, 6.74, 5.73, 0.41)
  part('disk', gold, 0, 23.47, -145, 4.82, 0.51, 4.82, 0, pi / 2)
  part('disk', azure, 0, 23.47, -144.68, 4.36, 0.23, 4.36, 0, pi / 2)
  for (let i = 0; i < 12; i++) {
    const a = (pi * i) / 6
    box(cream, 1.89 * Math.sin(a), 23.47 + 1.89 * Math.cos(a), -144.53, 0.12, 0.31, 0.07, 0, 0, -a)
  }
  box(gold, 0.617, 23.86, -144.43, 1.67, 0.14, 0.086, 0, 0, 0.562)
  box(cream, -0.43, 23.73, -144.36, 1.22, 0.17, 0.074, 0, 0, -0.562)
  ball(gold, 0, 23.47, -144.28, 0.4, 0.4, 0.273)
  part('arch', gold, 0, 9.71, -145.03, 14, 11, 17)
  for (const s of [-1, 1]) {
    flag(16 * s, 57.41, -161)
    tower(14 * s, -247, 8.14, 72)
    box(jade, s * 12.5, 20, -247, 14, 40, 17)
    // South-facing cloister seen from the last gallery flight.
    for (const y of [2.85, 3.17, 12.86, 13.28]) {
      box(y === 3.17 || y === 12.86 ? gold : stone, 12.5 * s, y, -238.36, 13.84, 0.162, 0.39)
    }
    for (let j = 0; j < 3; j++) {
      const x = s * (7.88 + 4.62 * j)
      const z = -238.25
      arcade(x, 7.49, z, 2.47, 5.48)
      for (const dir of [-1, 1]) {
        box(gold, x + dir * 0.43, 7.9, z + 0.2, 0.049, 6.31, 0.09)
        box(gold, x, 6.89 + dir * 1.07, z + 0.21, 2.44, 0.048, 0.087)
      }
      box(cream, x, 4.69, z + 0.18, 3.09, 0.27, 0.57)
      box(gold, x, 11.99, z, 0.65, 0.65, 0.14, 0, 0, pi / 4)
      box(azure, x, 11.99, z + 0.09, 0.405, 0.405, 0.104, 0, 0, pi / 4)
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (5.64 + 4.57 * j)
      for (const y of [3.65, 12.24]) {
        post(stone, x, y, -238.37, 0.907, 0.37, 0.907)
        post(gold, x, y + 0.26, -238.37, 0.77, 0.133, 0.77)
      }
    }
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
      }
    }
  }
  waterfront(k)
  gatehouse(k, flag)
  rearKeep(k, tower, flag)
  rearCrossing(k)
  escarpment(k)
  const grass = gardens(town, k, clock)
  const detail = k.finish(true)
  const guards = watch(town)
  const viewBounds = courtVisibility()
  function update(camera, p, time, show, active, chat, dt, shadows) {
    town.visible = show
    if (!show) return
    const open = 1 - T.MathUtils.smoothstep(Math.abs(p.z - 15), 4.2, 15)
    for (const { side, panel } of doors) panel.position.x = side * open * 6.08
    update.detail(camera, false, shadows)
    return guards(time, active, p, chat, dt, camera)
  }
  update.free = guards.free
  update.detail = (camera, mirror = false, shadows = false) => {
    if (!town.visible) return
    local.copy(camera.position).sub(town.position)
    grass(local, mirror)
    detail({ position: local }, mirror, false, mirror || shadows ? null : viewBounds(camera))
  }
  return update
}
const local = new T.Vector3()
