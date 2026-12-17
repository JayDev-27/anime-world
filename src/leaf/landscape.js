import { highlands } from './highlands.js'
import { monument } from './monument.js'
import * as T from 'three'
import { color, geometry } from './build.js'
import { fbm, noise, surface, groundFinish } from './surfaces.js'
import { clamp, summit } from './route.js'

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
      vec3 top=mix(vec3(.029,.213,.54),vec3(.058,.09,.24),dusk);
      vec3 horizon=mix(vec3(.56,.805,.995),vec3(1.,.46,.23),dusk);
      vec3 sky=mix(horizon,top,1.-exp(-6.9*h));
      vec2 p=d.xz/(h+.075)*.164+vec2(.00062*clock,0.);
      vec2 drift=vec2(.002,-.001)*clock;
      float cloudBase=texture2D(clouds,p).r;
      float wisps=texture2D(clouds,p*9.+drift).r;
      float n=cloudBase+.18*texture2D(clouds,p*3.).r+.11*(wisps-.5);
      float occlusion=texture2D(clouds,p-vec2(.021,.008)).r;
      float rim=clamp(3.6*(cloudBase-occlusion),-.52,1.);
      float a=smoothstep(.63,.744,n)*smoothstep(.01,.19,h);
      vec3 white=mix(vec3(.47,.64,.79),vec3(1.15,1.10,1.04),smoothstep(.51,.83,n+rim*.23));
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
  Object.assign(light.shadow.camera, {
    left: -278,
    right: 278,
    bottom: -258,
    top: 258,
    near: 2,
    far: 800,
  })
  light.shadow.mapSize.set(4096, 4096)
  light.shadow.normalBias = 0.068
  light.shadow.bias = -0.00013
  light.shadow.radius = 1.6
  light.target.position.z = -34
  scene.add(hemi, light, light.target)
  return (dusk) => {
    scene.fog = new T.Fog(dusk ? 0xcc8a70 : 0x93b7cd, dusk ? 19 : 38, dusk ? 510 : 615)
    light.color.set(dusk ? 0xff9858 : 0xffe5c1)
    light.position.set(-259, dusk ? 109 : 309, dusk ? 118 : 217)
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

// Keep one set of vertices and normals across the full cliff. Each strip
// references just its own cells, including the shared column at either edge.
export function cliffStrips(grid, columns, width) {
  const strips = []
  const indices = grid.index.array
  const position = grid.attributes.position
  const point = new T.Vector3()
  for (let start = 0; start < columns; start += width) {
    const cells = Math.min(width, columns - start)
    const strip = new T.BufferGeometry()
    for (const [name, attr] of Object.entries(grid.attributes)) strip.setAttribute(name, attr)
    const local = new Uint32Array((indices.length / columns) * cells)
    const bounds = new T.Box3()
    for (let row = 0; row * columns * 6 < indices.length; row++) {
      const first = (row * columns + start) * 6
      local.set(indices.subarray(first, first + cells * 6), row * cells * 6)
    }
    // Three's default sphere would include the entire shared vertex buffer.
    for (let i = start; i < position.count; i += columns + 1)
      for (let j = i; j <= i + cells; j++) bounds.expandByPoint(point.fromBufferAttribute(position, j))
    strip.setIndex(new T.BufferAttribute(local, 1))
    strip.boundingBox = bounds
    strip.boundingSphere = bounds.getBoundingSphere(new T.Sphere())
    strips.push(strip)
  }
  return strips
}

function ground({ mesh, mat, rng, part, pick, box }) {
  const m = mat.earth.clone()
  m.vertexColors = true
  m.onBeforeCompile = groundFinish()
  m.bumpMap = m.map
  m.bumpScale = 0.062
  const avenue = mesh(
    grid(160, 260, (u, v) => {
      const x = (u - 0.5) * 20,
        z = 55 - v * 115
      const worn = fbm(x * 0.7, z * 0.7)
      const edge = clamp((Math.abs(x) - 3.2 + 1.1 * worn) / 2, 0, 1)
      const wheel = Math.exp(-((Math.abs(x) - 1.53 + 0.23 * Math.sin(z * 0.23)) ** 2) * 4)
      const brightness = (0.83 + 0.37 * worn - 0.115 * wheel) * (1 - edge * 0.52)
      return [x, 0.028 * worn - 0.025 - wheel * 0.013, z, color(0xe6c598, brightness), x / 7, z / 7]
    }),
    m,
    false,
  )
  // The 115 m avenue's sphere reaches across several streets. Test the
  // actual road extent before submitting all 83,200 triangles to either camera.
  avenue.geometry.computeBoundingBox()
  const roadBounds = new T.Box3()
  avenue.intersectsFrustum = function (frustum) {
    return frustum.intersectsBox(roadBounds.copy(this.geometry.boundingBox).applyMatrix4(this.matrixWorld))
  }
  box(0xbaa27c, -113, -0.26, -48, 414, 0.4, 204, 'earth')
  box(0xbaa27c, 213, -0.26, -48, 214, 0.4, 204, 'earth')
  box(0x958262, 100, -0.26, 53.5, 12, 0.4, 1, 'earth')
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

export function landscape(b) {
  ground(b)
  const rock = b.mat.rock.clone()
  rock.vertexColors = true
  rock.bumpMap = rock.map
  rock.bumpScale = 0.083
  rock.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      vec3 mineral = texture2D(map,vMapUv).rgb;
      float seam = abs(sin(6.9*vMapUv.x+sin(vMapUv.y*3.2)+.27*mineral.r));
      float shadow = (1.-smoothstep(.023,.095,seam))*smoothstep(.34,.61,mineral.r);
      diffuseColor.rgb*=(.71+.41*mineral)*(1.-.41*shadow);
    `,
    )
  }
  const cliffPoint = (u, v) => {
    const x = 656 * u - 328
    const ridge = 74 + 6 * fbm(x * 0.07, 0) + 1.5 * Math.sin(0.046 * x) + noise(x * 0.36, 0) * 2
    const y = v * ridge
    const n = fbm(x * 0.095, y * 0.041),
      crease = noise(x * 0.46 + v * 1.3, y * 0.012)
    const beds = Math.sin(y * 0.77 + fbm(x * 0.048, y * 0.027) * 8 + 0.018 * x)
    const outcrop = clamp((Math.abs(x) - 78) / 34, 0, 1)
    const ledge = outcrop * clamp((beds + 0.38) * 1.36, 0, 1)
    const z =
      -152 +
      ledge * 2.18 +
      Math.min(146, Math.max(0, Math.abs(x) - 85)) * 0.19 +
      10 * (n - 0.48) +
      4 * crease +
      fbm(x * 0.36, y * 0.31) * 2 -
      5 * v +
      clamp((v - 0.73) / 0.27, 0, 1) * (8 + 1.4 * crease)
    const shade = (0.29 + 0.68 * crease + 0.67 * n) * (0.34 + 0.66 * v) * (1 - 0.18 * ledge)
    return [x, y, z, color(0xeab573, shade), x / 13, y / 15]
  }
  const columns = 820
  const cliff = grid(columns, 110, cliffPoint)
  for (const strip of cliffStrips(cliff, columns, 82)) b.mesh(strip, rock)
  // The lower shelf buries the shoulders and joins the reliefs to the cliff.
  const outline = [
    [0, 515],
    [160, 455],
    [290, 445],
    [351, 525],
    [464, 489],
    [612, 527],
    [686, 428],
    [824, 448],
    [928, 498],
    [1088, 482],
    [1195, 568],
    [1390, 486],
    [1584, 523],
    [1744, 546],
    [1906, 574],
    [1988, 561],
    [2172, 525],
  ]
  function shelfHeight(x) {
    const px = (x + 3.196) / 0.083 + 1086
    const i = outline.findIndex(([u]) => u > px)
    if (i < 1) return 37
    const [a, y] = outline[i - 1],
      [b, Y] = outline[i]
    return 49.72 + (362 - y - ((Y - y) * (px - a)) / (b - a)) * 0.083
  }
  const shelf = grid(530, 42, (u, v) => {
    const x = 380 * u - 190
    const top = shelfHeight(x) - 2.6 + 4.2 * fbm(x * 0.14, 1) + 1.64 * noise(x * 0.43, 3)
    const strata = v + 0.09 * noise(0.094 * x, 7) + x * 0.0015
    const cut = clamp((strata - 0.57) * 33, 0, 1)
    const seam = clamp((strata - 0.88) * 33, 0, 1)
    const split = x * 0.235 + 0.29 * v + 0.8 * cut + 0.48 * seam
    const crack =
      noise(split, 1 + v) + 0.33 * noise(x * 0.62 + v * 0.74 + cut, 4) - 0.21 * (cut + seam)
    const z =
      -134 + 5 * crack + fbm(x * 0.13, v * 7) * 3 - 1.6 * v - 32 * Math.max(0, v - 0.91) * 10
    // Sedimentary bands follow the cut face rather than the UV seam.
    const banding = Math.sin(v * top * 1.67 + fbm(x * 0.085, v * 5) * 4.5)
    const lip = Math.max(0, banding) ** 7
    const tint = color(0xeab071, (0.76 + 0.38 * crack) * (0.67 + 0.33 * v) * (1 - 0.145 * lip))
    tint.lerp(color(0x865336), 0.12 * noise(x * 0.54, v * 12) + 0.08 * lip)
    return [x, Math.min(v * 1.1, 1) * top, z, tint, x / 13, (top * v + z * 0.54) / 14]
  })
  b.mesh(shelf, rock)
  // A wooded ridge behind the carved cliff blocks daylight between crowns.
  const ridge = grid(310, 8, (u, v) => {
    const x = 656 * u - 328,
      n = fbm(x * 0.13, v)
    const y = 66 + v * (17 + n * 6) + 1.3 * Math.sin(0.14 * x)
    return [
      x,
      y,
      -167 + Math.min(146, Math.max(0, Math.abs(x) - 85)) * 0.19 + n * 3,
      color(0x437339, 0.14 + n * v),
      x / 12,
      y / 12,
    ]
  })
  b.mesh(ridge, new T.MeshLambertMaterial({ vertexColors: true }))
  // The path sits behind the portrait fronts. A rough edge hides the
  // join between the top of the cliff and its walkable cap.
  const cap = grid(550, 24, (u, v) => {
    const [x, y, z] = cliffPoint(u, 1)
    const w = clamp(1 - (Math.abs(x) - 90) / 30, 0, 1)
    const t = Math.min(v * 2, 1)
    const lip = noise(x * 0.31, 7) + 2 * fbm(x * 0.12, 4)
    const Y =
      y +
      (summit.y - y) * t * w +
      Math.sin(t * Math.PI) * noise(x * 0.34, v * 5) +
      -1.2 * lip * Math.sin(Math.PI * v) ** 8 * clamp(1 - (v - 0.5) * 24, 0, 1)
    const Z = z + (-148.6 - z) * t - 18 * Math.max(0, (24 * v - 13) / 11) + (v <= 0.5 ? t * lip : 0)
    return [x, Y, Z, color(0xdea66b, 0.75 + 0.34 * fbm(x * 0.13, v * 8)), x / 9, (Y - Z) / 10]
  })
  b.mesh(cap, rock).name = 'Summit ledge'
  // Small groups of overlapping trees break the skyline behind the trail.
  // Each group is several mid-sized detailed crowns on trunks: one large
  // crown would stretch every leaf to a metre or more at walking distance.
  for (let j = -31; j <= 31; j++) {
    const x = j * 3.3,
      n = noise(x * 0.39, 27),
      base = 83.6 + n * 2.4
    b.beam(0x4f3c2f, [x, 82, -165.1], [x + 0.3 * Math.sin(j), base + 2.6, -165.3], 0.42, 'trunk')
    for (let k = 0; k < 3; k++) {
      const s = 3.1 + 1.1 * noise(x * 0.8 + k, 31),
        dx = [-0.9, 0.95, 0.1][k] + 0.3 * Math.sin(j * 1.7 + k),
        y = base + [0, 0.4, 2.1 + 2 * n][k]
      b.part(
        'near',
        'leaf',
        [0x4e7030, 0x3d5c31, 0x5b7e36][(j + 31 + k) % 3],
        x + dx,
        y,
        -165.1 + [0.6, -0.5, 0][k],
        s,
        s * 0.85,
        s * 0.92,
        j * 0.48 + k * 2.1,
      )
    }
  }
  // Woods behind the summit trail. The trail edge is within arm's reach, so
  // it uses the detailed crowns (paired leaves up close, coarser with
  // distance), shrubs and grass. The solid rock bulk sits behind the trees.
  for (let i = -66; i <= 66; i++) {
    const x = i * 1.85,
      v = noise(x * 0.41, 17)
    const h = 85.42 + 2.7 * v + 1.28 * Math.sin(x * 0.17)
    b.part('rock', 'plain', i % 2 ? 0x3f6a39 : 0x2f5530, x, h, -164.2, 6, 4.18 + v * 3, 5.17, x)
    const X = x + 0.6 * Math.sin(i * 2.7),
      tall = 3.5 + 0.9 * v
    if (i % 2 === 0) {
      b.beam(0x5a4434, [X, 82.2, -161.2], [X + 0.25 * Math.sin(i), h + 0.9, -161], 0.36, 'trunk')
      b.part(
        'near',
        'leaf',
        i % 3 ? 0x5d8236 : 0x77983f,
        X,
        h + 0.4,
        -161,
        tall,
        tall * 0.82,
        tall * 0.9,
        x * 0.9,
      )
    }
    const s = 2.2 + 0.7 * noise(x * 0.9, 23)
    b.part(
      'near',
      'leaf',
      [0x5f8a3a, 0x6f9a41, 0x547c33][(i + 66) % 3],
      x + 0.4 * Math.cos(i * 1.9),
      81.85,
      -158.75 - 0.35 * Math.sin(i * 1.3),
      s,
      s * 0.78,
      s * 0.92,
      i * 1.7,
    )
    for (let k = 0; k < 3; k++) {
      const gx = x + (k - 1) * 0.62 + 0.2 * Math.sin(i * 3.1 + k),
        g = 0.45 + 0.35 * noise(gx * 1.3, 29)
      b.part(
        'grass',
        'leaf',
        k % 2 ? 0xa3bd52 : 0x8fae46,
        gx,
        82.48,
        -157.35 - 0.25 * k,
        g,
        g,
        g,
        i + k,
      )
    }
    if (i % 4 === 1)
      b.part('fern', 'leaf', 0x5f8a32, x + 0.5, 82.48, -157.7, 0.9, 0.8, 0.9, i * 0.7)
  }
  for (let i = -48; i <= 48; i++) {
    const x = i * 2,
      n = noise(i * 0.62, 19)
    if (i % 5 === 0) b.part('rock', 'rock', 0x928065, x, 82.6, -158, 2.3, 1.8 + n, 2.3, n * 5)
    if (n > 0.47) b.part('rock', 'rock', 0xa6926b, x, 82.51, -148.42, n * 0.64, 0.21 * n, n, n * 5)
  }
  b.box(0x536539, 0, -2.6, 0, 880, 1, 880, 'earth')
  monument(b)
  for (let i = 0; i < 165; i++) {
    const x = b.rng() * 404 - 202,
      h = 6 + b.rng() ** 2 * 22
    b.part(
      'rock',
      'rock',
      b.pick([0xbe845a, 0xb77950, 0xdb9663]),
      x,
      h * 0.28,
      -132 + Math.abs(x) * 0.075,
      12 + b.rng() * 15,
      h,
      14,
      b.rng() * 6,
    )
  }
  highlands(b)
}
