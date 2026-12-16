import * as T from 'three'
import { color, geometry, tau } from './build.js'
import { fbm, noise, surface } from './surfaces.js'
import { clamp } from './route.js'

export function atmosphere({ scene, mat }) {
  const sky = new T.Mesh(
    new T.SphereGeometry(800, 40, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { clock: mat.breeze, clouds: { value: surface('sky') }, dusk: { value: 0 } },
      vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: `varying vec3 ray;
    uniform sampler2D clouds;
    uniform float dusk, clock;
    void main(){
      vec3 d=normalize(ray);
      float h=max(0.,d.y);
      vec3 top=mix(vec3(.022,.23,.58),vec3(.058,.09,.24),dusk);
      vec3 horizon=mix(vec3(.88,.945,1.),vec3(1.,.46,.23),dusk);
      vec3 sky=mix(horizon,top,1.-exp(-6.9*h));
      vec2 p=d.xz/(h+.075)*.164+vec2(.00062*clock,0.);
      float n=texture2D(clouds,p).r+.18*texture2D(clouds,p*3.).r;
      float a=smoothstep(.62,.775,n)*smoothstep(.01,.19,h);
      vec3 white=mix(vec3(.67,.79,.96),vec3(1.25,1.22,1.12),smoothstep(.64,.81,n));
      white*=mix(vec3(1.),vec3(.95,.48,.35),dusk);
      vec3 c=mix(sky,white,a);
      float sun=max(0.,dot(d,normalize(vec3(-.82,.37,-.63))));
      gl_FragColor=vec4(c+pow(sun,15.)*vec3(.4,.26,.11),1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = 2
  scene.add(sky)
  const light = new T.DirectionalLight()
  const hemi = new T.HemisphereLight(0xfffaff, 0xeac0a1)
  light.castShadow = true
  Object.assign(light.shadow.camera, { left: -112, right: 112, bottom: -95, top: 95, near: 2, far: 500 })
  light.shadow.mapSize.set(4096, 4096)
  light.shadow.normalBias = 0.068
  light.shadow.bias = -0.00013
  light.shadow.radius = 1.6
  light.target.position.z = -34
  scene.add(hemi, light, light.target)
  return (dusk) => {
    scene.fog = new T.FogExp2(dusk ? 0xd09287 : 0xb9d5e5, dusk ? 0.0032 : 0.00302)
    light.color.set(dusk ? 0xff9858 : 0xffe5c1)
    light.position.set(-155, dusk ? 65 : 185, dusk ? 57 : 116)
    light.intensity = dusk ? 3.35 : 3.45
    hemi.color.set(dusk ? 0xb3baff : 0xcde3ff)
    hemi.groundColor.set(dusk ? 0x9c6864 : 0xf2c69a)
    hemi.intensity = dusk ? 1.22 : 1.76
    sky.material.uniforms.dusk.value = Number(dusk)
  }
}

function grid(nx, ny, sample) {
  const p = [],
    c = [],
    uv = [],
    idx = []
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const k = p.length / 3
      const [x, y, z, tint, s, t] = sample(i / nx, j / ny)
      p.push(x, y, z)
      c.push(tint.r, tint.g, tint.b)
      uv.push(s, t)
      if (i && j) idx.push(k - nx - 2, k - nx - 1, k, k - nx - 2, k, k - 1)
    }
  return geometry(p, idx, uv, c)
}

function ground({ mesh, mat, rng, part, pick, box }) {
  const m = mat.earth.clone()
  m.vertexColors = true
  m.bumpMap = m.map
  m.bumpScale = 0.038
  mesh(
    grid(160, 260, (u, v) => {
      const x = (u - 0.5) * 20,
        z = 85 - v * 145
      const worn = fbm(x * 0.7, z * 0.7)
      const edge = clamp((Math.abs(x) - 3.2 + 1.1 * worn) / 2, 0, 1)
      const wheel = Math.exp(-((Math.abs(x) - 1.53 + 0.23 * Math.sin(z * 0.23)) ** 2) * 4)
      const brightness = (0.83 + 0.37 * worn - 0.115 * wheel) * (1 - edge * 0.52)
      return [x, 0.028 * worn - 0.025 - wheel * 0.013, z, color(0xe6c598, brightness), x / 7, z / 7]
    }),
    m,
    false,
  )
  box(0x857651, 0, -0.26, 0, 395, 0.4, 300, 'earth')
  for (const side of [-1, 1]) {
    for (let k = 0; k < 91; k++) {
      const z = k - 45
      box(0x665748, side * 4.88, 0.017, z, 0.65, 0.04, 1)
      for (const edge of [4.53, 5.19]) {
        box(pick([0x9e8e7c, 0x827463, 0xb5a38d]), side * edge, 0.045, z, 0.22, 0.15, 0.98, 'rock')
      }
      if (k % 4 === 0)
        for (let i = 0; i < 13; i++)
          box(0x51483e, side * 4.87, 0.08, z + i * 0.076 - 0.46, 0.5, 0.04, 0.028, 'metal')
    }
    for (let i = 0; i < 1400; i++) {
      const z = rng() * 118 - 43,
        x = side * (4.4 - 4.4 * rng() ** 4)
      const s = rng() ** 3 * 0.12 + 0.013
      part(
        'rock',
        'plain',
        pick([0x93816c, 0xb89a73, 0xdac09a, 0x957357]),
        x,
        0.009,
        z,
        s,
        s * 0.46,
        s * 0.68,
        rng() * 6,
      )
    }
  }
}

// Carve anonymous guardian masks as continuous reliefs. Gaussian ridges model
// the cheekbones, brow, nose and lips. The outer border dissolves into rock.
function guardian(b, x, y, z, w, h, style, rock) {
  const g = grid(92, 114, (s, t) => {
    const u = (s - 0.5) * 2.6 + (style - 2) * 0.046 * (t - 0.5),
      v = (t - 0.5) * 2.68
    const a = Math.abs(u),
      q = (cx, cy, rx, ry) => Math.exp(-(((a - cx) / rx) ** 2 + ((v - cy) / ry) ** 2))
    const jaw = [0.16, 0.19, 0.09, 0.25, 0.31][style]
    const r = Math.hypot(u * (1 - jaw * v), v)
    const inside = clamp((1.09 - r) * 6, 0, 1)
    const eye = q(0.41, 0.07 + 0.04 * a, 0.253, 0.105)
    const nose =
      q(0, -0.125, 0.118 + 0.009 * style, 0.37) * (0.32 + 0.13 * Math.cos(style * 3)) +
      q(0.152, -0.21, 0.091, 0.073) * 0.1
    const brow = q(0.42, 0.185 + [0.06, 0.15, 0.096, -0.02, 0.11][style] * a, 0.36, 0.074) * 0.186
    const mouth = q(0, -0.513 + 0.068 * a * Math.sin(style), 0.32, 0.036)
    const lip = q(0, -0.488, 0.28, 0.075) * 0.106 + q(0, -0.577, 0.225, 0.062) * 0.071
    const lid = q(0.395, 0.046 + 0.03 * a, 0.222, 0.059)
    const crown = clamp(
      (v - 0.51 + 0.115 * a + 0.048 * Math.cos(style * 1.8) * Math.cos(a * 7)) * 10,
      0,
      1,
    )
    const texture = fbm(s * 14, t * 12) - 0.5
    let d = 0.88 * Math.sqrt(Math.max(0, 1 - r * r)) + 0.29 * inside
    d +=
      nose +
      brow -
      eye * 0.213 +
      lid * 0.16 +
      lip -
      mouth * 0.075 +
      q(0.49, -0.19, 0.23, 0.18) * 0.085 +
      q(0, -0.799, 0.32, 0.14) * 0.17
    const fold = [u, v, u * v, v + 0.22 * a, u + 0.4 * v][style]
    d += crown * (0.155 + 0.058 * Math.sin(fold * 34) + 0.17 * q(0, 0.76, 0.16, 0.19))
    d += 0.105 * q(0.86, 0, 0.11, 0.24) + 0.04 * q(0.72, 0.39, 0.17, 0.24)
    d -= 0.05 * q(0.395, 0.04 + 0.028 * a, 0.21, 0.013)
    // Different ceremonial headdresses around the five unpainted faces.
    if (style === 0) d += 0.19 * q(0.81, 0.2, 0.16, 0.79) + 0.17 * q(0, 0.55, 0.47, 0.079)
    if (style === 1) d += 0.24 * q(0.1, 0.71, 0.43, 0.28) + 0.14 * q(0.71, -0.13, 0.2, 0.21)
    if (style === 2) d += 0.21 * q(0, 0.73, 0.17, 0.39) + 0.19 * q(0.5, 0.66, 0.089, 0.34)
    if (style === 3) d += 0.18 * q(0.48, -0.48, 0.126, 0.435) + 0.14 * q(0, -0.79, 0.38, 0.23)
    if (style === 4) d += 0.22 * q(0.78, 0.27, 0.15, 0.56) + 0.14 * q(0.45, 0.59, 0.205, 0.14)
    d -= Math.max(0, r - 0.91) * 3.9
    d += texture * (0.04 + 0.57 * (1 - inside) + crown * 0.13)
    const shade =
      0.75 +
      0.25 * inside -
      0.72 * eye +
      0.6 * lid -
      0.48 * mouth -
      0.42 * q(0.126, -0.258, 0.054, 0.033) -
      0.165 * crown +
      0.29 * texture
    return [x + w * u, y + h * v, z + w * d, color(0xe8b17c, shade), s * 2, t * 3]
  })
  b.mesh(g, rock)
}

export function landscape(b) {
  ground(b)
  const rock = b.mat.rock.clone()
  rock.vertexColors = true
  rock.bumpMap = rock.map
  rock.bumpScale = 0.27
  const cliff = grid(550, 110, (u, v) => {
    const x = 440 * u - 220
    const ridge = 61 + 24 * fbm(x * 0.07, 0) + 11 * Math.sin(0.046 * x) ** 8 + noise(x * 0.36, 0) * 3
    const y = v * ridge
    const n = fbm(x * 0.095, y * 0.041),
      crease = noise(x * 0.46 + v * 1.3, y * 0.012)
    const z =
      -150 + Math.abs(x) * 0.27 + 19 * (n - 0.48) + 7 * crease + fbm(x * 0.36, y * 0.31) * 4 - 8 * v
    const shade = (0.29 + 0.68 * crease + 0.67 * n) * (0.34 + 0.66 * v)
    return [x, y, z, color(0xe39969, shade), x / 13, y / 15]
  })
  b.mesh(cliff, rock)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 24
    guardian(
      b,
      x,
      [56, 48, 58, 48, 55][i],
      -141 + Math.abs(x) * 0.22,
      [11.7, 10.8, 12.4, 12.1, 10.8][i],
      14.5 + (i % 3),
      i,
      rock,
    )
  }
  for (let i = 0; i < 165; i++) {
    const x = b.rng() * 404 - 202,
      h = 6 + b.rng() ** 2 * 22
    b.part(
      'rock',
      'rock',
      b.pick([0xbe845a, 0xb77950, 0xdb9663]),
      x,
      h * 0.28,
      -130 + Math.abs(x) * 0.26,
      12 + b.rng() * 15,
      h,
      14,
      b.rng() * 6,
    )
  }
  for (let k = 0; k < 3; k++) {
    const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
    b.mesh(
      grid(400, 21, (u, v) => {
        const angle = tau * u,
          distance = 220 + k * 72 + 30 * noise(u * 15, k)
        const height = 18 + 27 * k + 55 * fbm(u * 28, k) + 12 * noise(u * 137, k)
        return [
          Math.sin(angle) * distance,
          height * v - 8,
          Math.cos(angle) * distance,
          color(0x526d6b, 0.63 + v * 0.37),
          0,
          0,
        ]
      }),
      m,
      false,
    )
  }
}
