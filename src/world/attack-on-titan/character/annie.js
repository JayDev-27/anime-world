import { movement } from './titan-motion.js'
import { portrait } from './titan-face.js'
import { joint, studio } from '../../naruto/character/sculpt.js'

// The owner's film at 36.4 seconds supplies the frontal design. Positions
// are in metres. Local +Y runs along the articulated arm segments.
export function femaleTitan(root) {
  const titan = joint(root, -1, 0, 7.4, 'annie')
  const torso = joint(titan, 0, 4.45, 0)
  const head = joint(torso, 0, 3.59, 0.32)
  head.scale.set(0.916, 1.078, 1)
  const sculpt = studio()
  const { ball, rings, seam, panel, bake } = sculpt
  const { hair, eyes } = portrait(head, sculpt)
  const legs = []
  const skin = 0xe0a488,
    tendon = 0xffcfab,
    red = 0x9a2b2a,
    shadow = 0x601d20
  rings(torso, shadow, [
    [-0.76, 0.46, 0.39],
    [-0.3, 1.01, 0.63],
    [0.07, 1.02, 0.64],
    [0.56, 0.75, 0.52],
    [1.13, 0.84, 0.65],
    [1.97, 1.36, 0.72],
    [2.46, 1.34, 0.55],
    [2.63, 0.85, 0.41],
    [2.89, 0.38, 0.36],
    [3.44, 0.32, 0.31],
  ])
  rings(torso, skin, [
    [-0.74, 0.2, 0.13, 0.32],
    [-0.35, 0.37, 0.14, 0.52],
    [0.42, 0.31, 0.13, 0.45],
    [0.62, 0.22, 0.12, 0.48],
  ])
  for (const s of [-1, 1]) {
    // Trapezius, clavicle and abdominal wall share the same rib cage.
    ball(torso, red, s * 0.746, 2.648, -0.09, 0.796, 0.235, 0.345, -s * 0.39)
    for (let i = 0; i < 7; i++)
      seam(
        torso,
        i % 2 ? 0xa63f39 : 0xd39176,
        [
          [s * 0.32, 3.12 - i * 0.034, 0.084],
          [s * 0.557, 2.781 - i * 0.028, 0.243],
          [s * 1.25, 2.528 - i * 0.039, 0.291],
        ],
        0.032,
      )
    ball(torso, red, s * 0.303, 0.985, 0.446, 0.291, 0.773, 0.213, s * 0.083)
    for (let i = 0; i < 12; i++) {
      const f = i / 11
      seam(
        torso,
        i % 2 ? 0xb95244 : 0x823029,
        [
          [s * (0.36 + f * 0.441), 0.37, 0.43 - 0.16 * f],
          [s * (0.307 + f * 0.376), -0.019, 0.601 - 0.117 * f],
          [s * (0.123 + f * 0.269), -0.571, 0.468 - 0.053 * f],
        ],
        0.016,
      )
    }
    seam(
      torso,
      tendon,
      [
        [s * 0.27, 3.38, 0.3],
        [s * 0.22, 2.86, 0.3],
        [s * 0.01, 2.33, 0.613],
      ],
      0.053,
    )
    ball(torso, 0xcd846f, s * 0.66, 2.02, 0.41, 0.666, 0.543, 0.438, s * 0.31)
    for (let i = 0; i < 8; i++) {
      const y = 1.83 + i * 0.047
      seam(
        torso,
        0x902d2a,
        [
          [s * 0.18, y, 0.701],
          [s * 0.53, y + 0.02, 0.845],
          [s * 0.91, y + 0.13, 0.807],
          [s * 1.23, y + 0.313, 0.502],
        ],
        0.008,
      )
    }
    for (let i = 0; i < 5; i++)
      seam(
        torso,
        i < 2 ? skin : 0xcb6351,
        [
          [s * 0.045, 2.38 - i * 0.147, 0.701],
          [s * 0.52, 2.56 - i * 0.147, 0.69 + i * 0.044],
          [s * 1.31, 2.419 - i * 0.042, 0.39],
        ],
        i < 2 ? 0.043 : 0.02,
      )
    for (let i = 0; i < 3; i++) {
      // A tapered band over each side of the abdominal wall.
      panel(torso, 0xd89074, 14, 10, (u, v) => {
        const x = 0.031 + u * (0.392 - 0.018 * i) * (1 - 0.24 * (1 - v) ** 2)
        const y = 1.235 - i * 0.344 + 0.302 * v + 0.068 * u * u
        const z =
          0.691 - i * 0.045 - 0.099 * u * u + 0.095 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u)
        return [s * x, y, z]
      })
      seam(
        torso,
        red,
        [
          [s * 0.02, 1.34 - i * 0.344, 0.665 - i * 0.035],
          [s * 0.237, 1.32 - i * 0.344, 0.687 - i * 0.035],
          [s * 0.408, 1.34 - i * 0.344, 0.536 - i * 0.031],
        ],
        0.027,
      )
      ball(
        torso,
        red,
        s * (0.742 - 0.071 * i),
        1.42 - i * 0.331,
        0.419,
        0.341,
        0.139,
        0.117,
        s * 0.52,
      )
      seam(
        torso,
        skin,
        [
          [s * 0.435, 1.31 - i * 0.31, 0.573],
          [s * 0.676, 1.389 - i * 0.31, 0.546],
          [s * (1.1 - i * 0.111), 1.67 - i * 0.36, 0.391],
        ],
        0.04,
      )
      seam(
        torso,
        skin,
        [
          [s * 0.38, -0.383 + i * 0.14, 0.609],
          [s * 0.64, -0.032 + i * 0.13, 0.581],
          [s * 0.974, 0.13 + i * 0.112, 0.31],
        ],
        0.046,
      )
    }
    for (let i = 0; i < 4; i++) {
      const k = i * 0.058
      seam(
        torso,
        0xe59f81,
        [
          [s * 0.079, 1.531 - k, 0.74],
          [s * 0.239, 1.47 - k, 0.761],
          [s * 0.397, 1.52 - k, 0.648],
        ],
        0.012,
      )
      seam(
        torso,
        0x974634,
        [
          [s * 0.083, 1.194 - k, 0.69],
          [s * 0.22, 1.163 - k, 0.729],
          [s * 0.387, 1.232 - k, 0.63],
        ],
        0.008,
      )
    }
    const thigh = joint(titan),
      shin = joint(titan),
      ankle = joint(titan, 0, 0, 0, 'ankle' + s),
      knee = joint(titan, 0, 0, 0, 'knee' + s)
    legs.push({ s, thigh, shin, ankle, knee })
    // The local Y axis points down each solved bone. Sculpt the bands
    // directly on its cross-sections so they stay attached at the bend.
    function segment(g, widths) {
      const n = widths.length - 1
      const surface = (u, v, i, j, extra = 0) => {
        const a = u * Math.PI * 2
        const r = widths[j] + extra
        return [Math.sin(a) * r, v - 0.5, Math.cos(a) * r * 1.085]
      }
      panel(g, red, 40, n, surface)
      for (let k = 0; k < 22; k++) {
        const a = k / 22
        const muscle = Math.cos(a * 6.283) > 0.47
        panel(
          g,
          muscle ? (k % 3 ? skin : 0xc17158) : k % 2 ? shadow : 0xbb5141,
          3,
          n,
          (u, v, i, j) =>
            surface(a + 0.027 * Math.sin(v * 4 + s) + u * (muscle ? 0.041 : 0.012), v, i, j, 0.008),
        )
      }
    }
    segment(thigh, [0.437, 0.523, 0.559, 0.581, 0.574, 0.535, 0.482, 0.431, 0.347, 0.32])
    segment(shin, [0.302, 0.354, 0.384, 0.349, 0.287, 0.218, 0.193, 0.17])
    ball(knee, red, 0, 0, 0, 0.331, 0.35, 0.359)
    ball(knee, skin, 0, 0, 0.241, 0.202, 0.254, 0.122)
    for (let i of [-1, 1]) {
      seam(
        knee,
        0x812a2a,
        [
          [i * 0.16, 0.25, 0.143],
          [i * 0.209, 0.07, 0.271],
          [i * 0.103, -0.24, 0.231],
        ],
        0.024,
      )
      seam(
        knee,
        0xc07555,
        [
          [i * 0.12, 0.17, 0.309],
          [i * 0.146, 0.04, 0.316],
          [i * 0.073, -0.153, 0.325],
        ],
        0.012,
      )
    }
    ball(ankle, red, 0, 0.024, 0.114, 0.256, 0.24, 0.461)
    ball(ankle, skin, 0, -0.041, 0.29, 0.295, 0.174, 0.461)
    for (let i = -2; i <= 2; i++) {
      ball(ankle, skin, i * 0.109, -0.115, 0.654, 0.064, 0.081, 0.146 - 0.016 * s * i)
      seam(
        ankle,
        0x984737,
        [
          [i * 0.109, -0.03, 0.61],
          [i * 0.086, 0.115, 0.31],
          [i * 0.064, 0.18, 0.133],
        ],
        0.014,
      )
    }
    ball(torso, red, s * 1.39, 2.303, 0.025, 0.536, 0.523, 0.526)
    for (let j = 0; j < 4; j++)
      seam(
        torso,
        skin,
        [
          [s * 0.96, 2.571, 0.292],
          [s * 1.358, 2.78 - j * 0.066, 0.223 + j * 0.091],
          [s * 1.823, 2.27 - j * 0.11, 0.249],
        ],
        0.028,
      )
  }
  function armPart(forearm) {
    const g = joint(titan)
    const w = forearm ? 0.357 : 0.419
    rings(g, red, [
      [-0.534, w * 0.52],
      [-0.46, w * 0.775],
      [-0.14, w],
      [0.17, w * 1.034],
      [0.39, w * 0.81],
      [0.54, w * 0.53],
    ])
    for (let i = 0; i < 11; i++) {
      const a = i * 0.571
      const line = (v, r, d) => [Math.cos(a + d) * r * w, v, Math.sin(a + d) * r * w]
      seam(
        g,
        i % 3 === 0 ? shadow : i % 2 ? skin : 0xd56852,
        [
          line(-0.51, 0.69, -0.34),
          line(-0.14, 1.01, -0.19),
          line(0.17, 1.04, 0),
          line(0.49, 0.73, 0.13),
        ],
        i % 3 === 0 ? 0.018 : 0.046,
      )
    }
    return g
  }
  const fingers = []
  function hand(fold) {
    const g = joint(titan, 0, 0, 0, fold ? 'striking-fist' : 'guard-hand')
    ball(g, red, 0, 0, 0, 0.357, 0.381, 0.26)
    for (let i = 0; i < 4; i++) {
      const d = (i - 1.5) * 0.166
      const length = [0.29, 0.322, 0.286, 0.228][i]
      if (fold) {
        ball(g, skin, 0.213, d, 0.165, 0.232, 0.099, 0.129)
        ball(g, tendon, 0.399, d, 0.076, 0.103, 0.095, 0.136)
        ball(g, skin, 0.316, d, -0.087, 0.151, 0.085, 0.12, 0, 0, -0.65)
        seam(
          g,
          0xffc495,
          [
            [-0.29, d * 0.54, 0.112],
            [-0.14, d * 0.91, 0.228],
            [0.205, d, 0.275],
          ],
          0.018,
        )
      } else {
        const base = joint(g, d, -0.221, 0.081, 'finger' + i)
        const tip = joint(base, 0, -length, 0, 'tip' + i)
        fingers.push({ base, tip })
        ball(base, skin, 0, -length * 0.46, 0, 0.081, length * 0.71, 0.106)
        ball(base, tendon, 0, 0, 0.049, 0.089, 0.091, 0.083)
        ball(tip, skin, 0, -length * 0.29, 0, 0.072, length * 0.54, 0.084)
        ball(tip, tendon, 0, -length * 0.83, -0.05, 0.064, length * 0.29, 0.068, 0, 0.56)
        seam(
          g,
          skin,
          [
            [d * 0.56, 0.24, 0.153],
            [d * 0.83, 0, 0.25],
            [d, -0.22, 0.145],
          ],
          0.019,
        )
      }
    }
    if (fold) ball(g, skin, 0.24, 0.171, 0.263, 0.115, 0.256, 0.105, 0.58)
    else {
      ball(g, skin, -0.296, -0.019, 0.015, 0.138, 0.224, 0.145, -0.62)
      ball(g, tendon, -0.41, -0.216, -0.094, 0.094, 0.182, 0.096, -0.18, 0.72)
    }
    return g
  }
  const arms = [-1, 1].map((s) => ({
    s,
    upper: armPart(false),
    lower: armPart(true),
    hand: hand(s < 0),
    elbow: joint(titan),
  }))
  for (const a of arms) ball(a.elbow, red, 0, 0, 0, 0.319, 0.324, 0.322)
  bake()
  // A warm edge from the burning street, with directional fibres on
  // the red muscle only. Keep the shared villager material unchanged.
  const paint = torso.children.find((o) => o.isMesh).material
  paint.customProgramCacheKey = () => 'titan-fibres-v1'
  paint.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 objectPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nobjectPoint=position;',
      )
    shader.fragmentShader =
      'varying vec3 objectPoint;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 V=normalize(vViewPosition);
      float edge=clamp(1.-abs(dot(normal,V)),0.,1.);
      float light=dot(normal,normalize(vec3(-.48,.54,.67)));
      float u=objectPoint.x+.43*objectPoint.z+.015*sin(8.*objectPoint.y);
      float sine=sin(u*165.)*sin(u*39.);
      float fibre=smoothstep(.1,.32,diffuseColor.r-diffuseColor.g)*(1.-smoothstep(.08,.27,diffuseColor.g));
      vec3 key=diffuseColor.rgb*(.32+.51*smoothstep(-.31,.44,light)+.11*smoothstep(.53,.62,light));
      outgoingLight=(.26*outgoingLight+.78*key)*(1.+.26*sine*fibre*(1.-smoothstep(.008,.036,fwidth(u))));
      outgoingLight+=vec3(1.,.31,.051)*pow(edge,3.)*(.14+.76*smoothstep(-.4,.92,normal.y+.73*abs(normal.x)));
      outgoingLight*=1.-.53*smoothstep(.89,1.,edge);
      #include <opaque_fragment>
    `,
      )
  }
  return movement({ titan, torso, head, hair, eyes, arms, legs, fingers })
}
