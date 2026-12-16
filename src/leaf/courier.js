import * as T from 'three'
import { clamp } from './route.js'

// Original, interchangeable costume states for one articulated travel rig.
// Coordinates are metres. Forward in model space is +Z.
const looks = [
  ['Reed', 0x224b44, 0x83ad77, 0xf3c564, 0xf9edce],
  ['Ember', 0x672139, 0xd5411d, 0xff9834, 0x2f2230],
  ['Tide', 0x183766, 0x2799af, 0x65edff, 0xdcefff],
  ['Gale', 0xeee5ce, 0x426352, 0x9aea92, 0x344447],
  ['Eclipse', 0x282038, 0x74519c, 0xeea9ff, 0x302037],
]
export const costumes = looks.map(([name]) => name)
const tau = Math.PI * 2
const Y = new T.Vector3(0, 1, 0)
const vector = (point) => new T.Vector3(...point)
function joint(parent, x = 0, y = 0, z = 0) {
  const pivot = new T.Group()
  pivot.position.set(x, y, z)
  parent.add(pivot)
  return pivot
}

// Elliptical rings allow the silhouette, taper, folds and forward offset to
// change through a sleeve or a boot. Duplicate the UV seam, then blend normals.
function cut(rows, pleat = 0) {
  const p = [],
    uv = [],
    idx = [],
    n = 32
  for (const [j, [y, w, d = w, z = 0]] of rows.entries()) {
    for (let i = 0; i <= n; i++) {
      const a = (i * tau) / n,
        fold = 1 + pleat * (Math.sin(8 * a + y * 4) + 0.4 * Math.sin(11 * a))
      const k = p.length / 3
      p.push(w * fold * Math.sin(a), y, z + d * fold * Math.cos(a))
      uv.push(i / n, y)
      if (i && j) idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const normal = g.getAttribute('normal')
  for (let j = 0; j < rows.length; j++) {
    const i = j * (n + 1)
    const v = new T.Vector3()
      .fromBufferAttribute(normal, i)
      .add(new T.Vector3().fromBufferAttribute(normal, i + n))
      .normalize()
    normal.setXYZ(i, v.x, v.y, v.z)
    normal.setXYZ(i + n, v.x, v.y, v.z)
  }
  return g
}

export function courier(index) {
  const [name, base, trim, glow, mask] = looks[index]
  const actor = new T.Group()
  const solid = (color, metalness = 0, roughness = 0.72) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide })
  const weave = solid(base),
    sash = solid(trim),
    black = solid(0x171824),
    leather = solid(0x432d2a),
    gold = solid(0xe3aa4d, 0.54, 0.32),
    ivory = solid(mask, 0.1, 0.37),
    pale = solid(0xf6e8bd)
  for (const cloth of [weave, sash, black, leather, gold, ivory, pale]) {
    cloth.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec2 threadUv;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nthreadUv=uv;')
      shader.fragmentShader =
        'varying vec2 threadUv;\n' +
        shader.fragmentShader
          .replace(
            '#include <map_fragment>',
            `
        vec2 p=threadUv*vec2(92.,128.);
        float fade=1.-smoothstep(.18,.6,length(fwidth(p)));
        diffuseColor.rgb*=.97+fade*.073*(cos(6.283*p.x)+cos(6.283*p.y));
      `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
        float rim=pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.);
        vec3 key=normalize(vec3(-.72,.48,.45));
        outgoingLight+=.4*diffuseColor.rgb*max(dot(key,normal),0.)
           +rim*vec3(.088,.115,.137)*max(.15,dot(-key,normal));
        #include <opaque_fragment>
      `,
          )
    }
  }
  const light = new T.MeshBasicMaterial({ color: glow })
  const sphere = new T.SphereGeometry(1, 24, 16),
    rod = new T.CylinderGeometry(1, 1, 1, 10)
  function shape(parent, material, geometry, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(geometry, material)
    o.position.set(x, y, z)
    o.receiveShadow = true
    parent.add(o)
    return o
  }
  function globe(parent, m, x, y, z, w, h, d) {
    const o = shape(parent, m, sphere, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  function line(parent, m, a, b, r) {
    const v = vector(b).sub(vector(a))
    const o = shape(parent, m, rod, ...vector(a).lerp(vector(b), 0.5).toArray())
    o.scale.set(r, v.length(), r)
    o.quaternion.setFromUnitVectors(Y, v.normalize())
    return o
  }
  const cloth = (parent, m, rows, fold = 0) => shape(parent, m, cut(rows, fold))
  const circle = (parent, m, x, y, z, r, t) =>
    shape(parent, m, new T.TorusGeometry(r, t, 8, 48), x, y, z)
  // The hood, coat and skirts overlap at the neck and hip pivots.
  const hip = joint(actor, 0, 0.94),
    body = joint(hip),
    head = joint(body, 0, 0.586)
  cloth(
    body,
    weave,
    [
      [-0.11, 0.179, 0.123],
      [0.06, 0.145, 0.105],
      [0.13, 0.142, 0.104],
      [0.26, 0.176, 0.124],
      [0.39, 0.205, 0.131],
      [0.49, 0.222, 0.111],
      [0.533, 0.123, 0.089],
      [0.55, 0.061, 0.062],
    ],
    0.028,
  )
  cloth(
    hip,
    sash,
    [
      [-0.05, 0.191, 0.14],
      [0.08, 0.169, 0.114],
      [0.12, 0.155, 0.112],
    ],
    0.019,
  )
  for (const y of [-0.026, 0.029, 0.087]) {
    const r = 0.192 - y * 0.226
    cloth(hip, y === 0.029 ? leather : gold, [
      [y - 0.008, r, r * 0.735],
      [y + 0.008, r, r * 0.735],
    ])
  }
  for (const side of [-1, 1]) {
    line(body, sash, [side * 0.088, 0.533, 0.065], [-side * 0.106, 0.127, 0.09], 0.023)
    line(body, gold, [side * 0.091, 0.524, 0.09], [-side * 0.09, 0.142, 0.12], 0.005)
    circle(body, pale, side * 0.126, 0.419, 0.11, 0.024, 0.005)
  }
  for (const back of [-1, 1]) {
    const centre = joint(body, 0, 0.321, 0.133 * back)
    circle(centre, gold, 0, 0, 0, 0.079, 0.007)
    circle(centre, light, 0, 0, 0, 0.055, 0.003)
    for (let j = 0; j < 5; j++) {
      const petal = joint(centre)
      petal.rotation.z = (tau * j) / 5
      globe(petal, j === index ? light : gold, 0, 0.033, 0, 0.009, 0.026, 0.006)
    }
  }
  globe(hip, gold, 0, 0.015, 0.145, 0.049, 0.046, 0.025)
  globe(hip, light, 0, 0.017, 0.164, 0.025, 0.023, 0.013)
  for (let j = 0; j < 3; j++) {
    const scarf = globe(
      body,
      j === 1 ? weave : sash,
      0,
      0.505 + j * 0.035,
      -0.003,
      0.195 - 0.014 * j,
      0.069,
      0.153,
    )
    scarf.rotation.z = (j - 1) * 0.135
  }
  globe(head, weave, 0, 0.088, -0.033, 0.135, 0.153, 0.135)
  globe(head, black, 0, 0.091, 0.036, 0.117, 0.14, 0.107)
  cloth(head, ivory, [
    [-0.027, 0.011, 0.006, 0.106],
    [0.008, 0.058, 0.047, 0.084],
    [0.083, 0.094, 0.068, 0.086],
    [0.146, 0.1, 0.063, 0.077],
    [0.193, 0.077, 0.044, 0.069],
    [0.208, 0.021, 0.02, 0.081],
  ])
  for (const s of [-1, 1]) {
    globe(head, black, 0.045 * s, 0.092, 0.146, 0.04, 0.013, 0.01).rotation.z = s * 0.28
    globe(head, light, 0.043 * s, 0.092, 0.154, 0.02, 0.005, 0.005).rotation.z = s * 0.28
    line(head, gold, [0.011 * s, 0.115, 0.156], [0.08 * s, 0.152, 0.126], 0.005)
    line(head, sash, [0.077 * s, 0.071, 0.136], [0.033 * s, 0.042, 0.15], 0.006)
    line(head, sash, [0.06 * s, 0.052, 0.136], [0.048 * s, 0.004, 0.123], 0.005)
    globe(head, gold, s * 0.115, 0.06, 0.026, 0.019, 0.031, 0.025)
    line(head, gold, [s * 0.119, 0.061, 0.032], [s * 0.127, -0.044, 0.028], 0.004)
    globe(head, light, s * 0.127, -0.043, 0.028, 0.01, 0.021, 0.01)
  }
  // Five crests, from a shallow travelling hat to a broken lunar halo.
  const crest = joint(head, 0, 0.127, -0.11)
  if (index === 0) {
    cloth(head, leather, [
      [0.157, 0.315, 0.315, -0.014],
      [0.167, 0.314, 0.314, -0.014],
      [0.219, 0.22, 0.22, -0.014],
      [0.269, 0.128, 0.128, -0.014],
      [0.3, 0.034, 0.034, -0.014],
      [0.302, 0.001, 0.001, -0.014],
    ])
    for (let j = 0; j < 36; j++) {
      const a = (tau * j) / 36
      line(
        head,
        j % 3 ? weave : gold,
        [0, 0.317, -0.014],
        [0.311 * Math.sin(a), 0.164, 0.31 * Math.cos(a) - 0.014],
        0.004,
      )
    }
    circle(head, gold, 0, 0.165, -0.014, 0.313, 0.006).rotation.x = Math.PI / 2
  } else if (index === 1 || index === 3) {
    for (const s of [-1, 1])
      for (let j = 0; j < (index === 3 ? 5 : 2); j++) {
        const blade = joint(head, s * 0.109, 0.108 + j * 0.005, 0.016)
        blade.rotation.z = -s * (0.32 + j * 0.246)
        blade.rotation.x = index === 1 ? -0.43 : -0.8
        cloth(blade, j % 2 ? gold : sash, [
          [0, 0.023, 0.031],
          [0.102, 0.041, 0.031],
          [0.19, 0.015, 0.018, -0.03],
          [0.246, 0.001, 0.001, -0.054],
        ])
        line(blade, light, [0, 0.066, 0.031], [0, 0.199, -0.017], 0.003)
      }
  } else {
    circle(crest, gold, 0, 0, -0.112, 0.224, 0.009)
    for (let j = 0; j < (index === 2 ? 8 : 13); j++) {
      const ray = joint(crest, 0, 0, -0.11)
      ray.rotation.z = (tau * j) / (index === 2 ? 8 : 13)
      globe(ray, light, 0, 0.224, 0, 0.012, index === 2 ? 0.043 : 0.014, 0.01)
    }
    if (index === 4)
      shape(crest, light, new T.TorusGeometry(0.262, 0.006, 8, 48, 4.76), 0, 0, -0.122).rotation.z =
        -0.81
  }
  const limbs = []
  for (const s of [-1, 1]) {
    const thigh = joint(hip, 0.114 * s),
      shin = joint(thigh, 0, -0.443),
      foot = joint(shin, 0, -0.444)
    const arm = joint(body, 0.213 * s, 0.461),
      elbow = joint(arm, 0, -0.288)
    const tail = []
    let link = joint(body, 0.073 * s, 0.508, -0.136)
    for (let j = 0; j < 7; j++) {
      const length = 0.115 - s * 0.013
      const w = 0.045 * (1 - j * 0.06)
      cloth(link, j === 5 ? gold : sash, [
        [-length - 0.008, w * 0.94, 0.009],
        [0.004, w, 0.01],
      ])
      tail.push(link)
      link = joint(link, 0, -length)
    }
    globe(link, light, 0, 0, 0, 0.016, 0.039, 0.017)
    cloth(
      thigh,
      black,
      [
        [-0.476, 0.068],
        [-0.38, 0.101],
        [-0.315, 0.099],
        [-0.135, 0.116],
        [-0.011, 0.107],
        [0.063, 0.084],
      ],
      0.066,
    )
    cloth(
      thigh,
      weave,
      [
        [-0.279, 0.132, 0.153],
        [-0.152, 0.121, 0.143],
        [0.035, 0.091, 0.116],
      ],
      0.045,
    )
    cloth(
      thigh,
      gold,
      [
        [-0.281, 0.133, 0.154],
        [-0.267, 0.132, 0.153],
      ],
      0.045,
    )
    globe(shin, black, 0, -0.009, 0, 0.079, 0.089, 0.079)
    cloth(shin, leather, [
      [-0.455, 0.059],
      [-0.303, 0.059],
      [-0.16, 0.081],
      [-0.071, 0.082],
      [-0.015, 0.069],
    ])
    for (let j = 0; j < 6; j++) {
      const y = -0.111 - 0.045 * j,
        r = 0.087 - j * 0.0044
      cloth(shin, j === 0 ? gold : j % 2 ? sash : weave, [
        [y - 0.031, r],
        [y + 0.015, r + 0.002],
      ]).rotation.z = 0.042 * s
    }
    globe(foot, black, 0, -0.031, 0.038, 0.078, 0.069, 0.136)
    globe(foot, leather, 0, -0.071, 0.049, 0.081, 0.032, 0.147)
    line(foot, gold, [-0.064, -0.03, 0.087], [0.064, -0.03, 0.087], 0.012)
    globe(arm, weave, 0, 0, 0, 0.102, 0.082, 0.106)
    for (const sign of [-1, 1]) {
      // Tapered border stitching, with the line of the fold.
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 0.027
        line(arm, j === 1 ? sash : gold, [x, -0.098, sign * 0.105], [x, -0.228, sign * 0.118], 0.003)
        globe(thigh, j === 1 ? sash : gold, x, -0.211, sign * 0.154, 0.012, 0.018, 0.005)
      }
      line(thigh, gold, [s * 0.085, -0.264, sign * 0.122], [s * 0.086, -0.02, sign * 0.085], 0.005)
    }
    for (let j = 0; j < 3; j++) {
      const y = -0.044 + j * 0.031
      cloth(
        arm,
        j === 2 ? gold : leather,
        [
          [y, 0.106, 0.113],
          [y + 0.019, 0.104, 0.111],
        ],
        0.02,
      )
    }
    cloth(
      arm,
      weave,
      [
        [-0.314, 0.109, 0.12],
        [-0.19, 0.1, 0.102],
        [-0.07, 0.098, 0.102],
        [0.018, 0.093, 0.09],
      ],
      0.058,
    )
    for (let j = 0; j < 3; j++) {
      const y = -0.31 + j * 0.035
      cloth(
        arm,
        j === 1 ? sash : gold,
        [
          [y, 0.111, 0.122],
          [y + 0.014, 0.111, 0.122],
        ],
        0.058,
      )
    }
    cloth(elbow, black, [
      [-0.277, 0.043],
      [-0.177, 0.058],
      [-0.082, 0.072],
      [0.022, 0.059],
    ])
    for (let j = 0; j < 4; j++) {
      const y = -0.134 - j * 0.04,
        r = 0.069 - j * 0.005
      cloth(elbow, j === 3 ? gold : leather, [
        [y - 0.034, r],
        [y + 0.003, r + 0.004],
      ])
    }
    globe(elbow, black, 0, -0.315, 0, 0.052, 0.077, 0.047)
    for (let j = 0; j < 4; j++)
      globe(elbow, leather, s * 0.019, -0.344, -0.032 + j * 0.021, 0.037, 0.035, 0.013)
    foot.name = s === 1 ? 'foot-l' : 'foot-r'
    limbs.push({ s, thigh, shin, foot, arm, elbow, tail })
  }
  let time = 0,
    phase = 0,
    moving = 0,
    sprint = 0,
    air = 0,
    gesture = 0
  const orbit = joint(body, 0, 0.24, 0.41)
  circle(orbit, gold, 0, 0, 0, 0.271, 0.009)
  circle(orbit, light, 0, 0, 0, 0.214, 0.006)
  for (let j = 0; j < 12; j++) {
    const point = joint(orbit)
    point.rotation.z = (tau * j) / 12
    globe(point, light, 0, 0.271, 0, 0.012, 0.032, 0.013)
  }
  const clips = ['Idle', 'Walk', 'Sprint', 'Leap', 'Invocation', 'Turn']
  function animate(dt, speed, jump, clip = -1, motion = {}) {
    const preview = clip >= 0
    const v = preview ? ([0, 2.45, 8.5, 0, 0, 0][clip] ?? 0) : clamp(speed, 0, 9)
    const ease = 1 - Math.exp(-dt * 16)
    time += dt
    const run = clamp((v - 2.65) / 4.45, 0, 1)
    // Stride lengths are metres per complete left/right cycle. Freeze
    // phase at rest and during flight to resume on a consistent leg.
    const length = 1.57 + run * 1.97
    const airborne = preview ? clip === 3 : !!jump
    if (!airborne) phase = (phase + (v * dt) / length) % 1
    moving += (clamp(v / 0.85, 0, 1) - moving) * ease
    sprint += (run - sprint) * ease
    air += (Number(airborne) - air) * (1 - Math.exp(-dt * (airborne ? 18 : 32)))
    const rise = preview ? 0.6 : clamp(0.5 + (motion.vy ?? 0) * 0.085, 0, 1)
    const impact = preview ? 0 : Math.sin(Math.PI * clamp((motion.land ?? 0) / 0.27, 0, 1))
    gesture += ((clip === 4 ? 1 : 0) - gesture) * ease
    orbit.visible = gesture > 0.02
    orbit.rotation.z = time * 1.9
    orbit.scale.setScalar(gesture * (1 + 0.1 * Math.sin(time * 4)))
    const stride = moving * (1 - air)
    const breath = Math.sin(time * 2.51)
    const stance = 0.493 - 0.258 * run
    const sway = Math.cos((phase - stance * 0.1) * tau)
    const bob = Math.cos((phase - stance * 0.5) * tau * 2)
    hip.position.y =
      0.957 +
      0.005 * breath +
      (-0.039 - 0.059 * sprint + (0.032 - 0.076 * sprint) * bob) * stride -
      0.114 * impact
    hip.position.x = 0.022 * Math.sin(phase * tau) * stride
    hip.rotation.y = -0.08 * sway * stride + (clip === 5 ? time * 1.28 : 0)
    body.rotation.set(
      0.025 +
        0.063 * stride +
        0.46 * sprint * stride +
        air * (0.23 + 0.1 * rise) +
        0.23 * impact -
        0.065 * gesture,
      0.171 * sway * stride + 0.094 * air,
      0.031 * stride * Math.sin(phase * tau),
    )
    head.rotation.set(
      0.015 * breath - body.rotation.x * 0.89,
      0.089 * Math.sin(time * 1.29) * (1 - moving) - 0.076 * sway * stride,
      0.022 * breath,
    )
    for (const { s, thigh, shin, foot, arm, elbow, tail } of limbs) {
      const t = (phase + (s === 1 ? 0.5 : 0)) % 1
      const u = clamp((t - stance) / (1 - stance), 0, 1)
      // The heel travels backwards at the measured horizontal velocity
      // during contact. Match its derivative at lift-off and touchdown.
      const recovery = u * u * (3 - 2 * u)
      const lift = Math.sin(Math.PI * u) ** 1.5
      const extension = length * (stance * 0.5 - t + recovery)
      const reach =
        clamp(extension, -0.53, 0.476) * stride +
        air * (s === 1 ? 0.18 + 0.198 * rise : -0.209 - 0.11 * rise)
      const roll = (0.26 + 0.62 * sprint) * lift * stride * (1.5 - u) + 0.39 * air
      const ankle =
        0.103 +
        (0.112 + 0.245 * sprint) * lift * stride +
        air * (s === 1 ? 0.134 + 0.248 * rise : 0.155 + 0.056 * rise)
      const down = hip.position.y - ankle
      const bend = Math.acos(clamp(Math.hypot(down, reach) / 0.887, 0.04, 1))
      thigh.rotation.x = -Math.atan2(reach, down) - bend
      shin.rotation.x = bend * 2
      foot.rotation.x = -thigh.rotation.x - shin.rotation.x + roll
      const counter = Math.cos(t * tau) * stride
      arm.rotation.set(
        0.133 +
          0.41 * counter * (1 - 0.68 * sprint) +
          0.77 * sprint * stride +
          air * (0.55 + s * 0.33 * rise) -
          1.56 * gesture,
        0.13 * s * stride,
        s * (0.153 + 0.019 * breath + 0.24 * sprint * stride + 0.619 * air + 0.18 * gesture),
      )
      elbow.rotation.x =
        -0.246 - 0.37 * stride * (1 - sprint) - 0.19 * counter - 0.28 * air - 0.22 * gesture
      for (let j = 0; j < tail.length; j++) {
        const wave = Math.sin(time * (3 + v * 0.56) - j * 0.92 + 0.53 * s)
        tail[j].rotation.set(
          (j === 0 ? 0.38 + stride * 0.44 + 0.44 * air : 0) + wave * 0.06,
          -0.03 * sway * stride,
          (j === 0 ? s * 0.29 : 0) + 0.038 * Math.sin(time * 3.3 - j * 0.51),
        )
      }
    }
  }
  function dispose() {
    const resources = new Set()
    actor.removeFromParent()
    actor.traverse((o) => {
      if (o.isMesh) {
        resources.add(o.geometry)
        resources.add(o.material)
      }
    })
    for (const r of resources) r.dispose()
  }
  animate(0, 0, false)
  return { name, actor, animate, clips, dispose, color: glow }
}
