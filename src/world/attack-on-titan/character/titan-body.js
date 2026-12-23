import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { digit, flesh, section } from './flesh.js'
import { muscleLight } from './material-nodes.js'

// Anatomy of the Titan. Angles run from the front (0) to the back (180), with
// the named side positive. Heights are metres on the torso and fractions of
// the bone on a limb. docs/titan-anatomy.md records the references.
const rad = Math.PI / 180
const bump = (x, y, sx, sy) => Math.exp(-((x / sx) ** 2) - (y / sy) ** 2)

const trunk = [
  [-0.84, 0.16, 0.16, 0],
  [-0.66, 0.6, 0.42, 0],
  [-0.34, 0.97, 0.6, -0.02],
  [0.02, 1.0, 0.62, -0.02],
  [0.42, 0.83, 0.54, 0],
  [0.82, 0.74, 0.5, 0.02],
  [1.22, 0.82, 0.56, 0.03],
  [1.62, 1.0, 0.64, 0.02],
  [2.02, 1.2, 0.66, 0],
  [2.32, 1.27, 0.58, -0.02],
  [2.54, 1.08, 0.47, -0.04],
  [2.72, 0.66, 0.39, -0.03],
  [2.9, 0.42, 0.35, 0],
  [3.15, 0.35, 0.33, 0.05],
  [3.6, 0.35, 0.35, 0.14],
]
function torsoMuscles() {
  const list = []
  const both = (m) => {
    for (const s of [-1, 1]) list.push({ ...m, at: m.at.map(([a, y]) => [a * s, y]) })
  }
  const between = (a, b, t) => a + (b - a) * t
  // Chest: a fan from the breastbone that gathers at the armpit.
  for (let i = 0; i < 7; i++) {
    const t = i / 6
    both({
      at: [
        [1.5 + 2.5 * Math.sin(t * 3), between(2.44, 1.6, t)],
        [between(26, 34, t), between(2.42, 1.66, t)],
        [between(66, 70, t), between(2.38, 2.12, t)],
      ],
      w: 0.13,
      h: 0.05,
      tone: i < 2 ? 'red' : 'flesh',
      fibres: 7,
      ends: 0.2,
    })
  }
  // Collarbone and the two heads of the neck strap that rise behind the ear.
  both({
    at: [
      [7, 2.53],
      [38, 2.6],
      [80, 2.5],
    ],
    w: 0.055,
    h: 0.04,
    tone: 'tendon',
  })
  both({
    at: [
      [6, 2.6],
      [34, 2.95],
      [84, 3.5],
    ],
    w: 0.11,
    h: 0.085,
    fibres: 6,
    tone: 'flesh',
  })
  both({
    at: [
      [26, 2.64],
      [52, 2.95],
      [92, 3.45],
    ],
    w: 0.07,
    h: 0.05,
    fibres: 5,
  })
  for (let i = 0; i < 3; i++)
    both({
      at: [
        [4 + i * 9, 2.66 + 0.02 * i],
        [7 + i * 13, 3.0],
        [10 + i * 17, 3.4],
      ],
      w: 0.06,
      h: 0.03,
      tone: 'dark',
      fibres: 5,
    })
  for (let i = 0; i < 4; i++)
    both({
      at: [
        [118 - i * 14, 3.2 - i * 0.1],
        [106 - i * 12, 2.84 - i * 0.05],
        [98 - i * 14, 2.5 - i * 0.02],
      ],
      w: 0.13,
      h: 0.06,
      tone: i % 2 ? 'flesh' : 'red',
    })
  // Trapezius sheets from the skull and spine out to the shoulder.
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    both({
      at: [
        [176, between(3.4, 1.0, t)],
        [between(140, 158, t), between(2.86, 1.66, t)],
        [between(96, 122, t), between(2.62, 2.42, t)],
      ],
      w: 0.17,
      h: 0.075,
      tone: i % 2 ? 'red' : 'flesh',
      fibres: 10,
    })
  }
  // Shoulder blade muscles, then the broad back sweeping to the waist.
  for (let i = 0; i < 3; i++)
    both({
      at: [
        [152 - i * 4, 2.16 - i * 0.2],
        [124, 2.22 - i * 0.12],
        [98, 2.26 - i * 0.08],
      ],
      w: 0.13,
      h: 0.08,
      tone: i === 1 ? 'flesh' : 'red',
    })
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    both({
      at: [
        [between(158, 172, t), between(1.5, 0.12, t)],
        [between(126, 142, t), between(1.62, 0.72, t)],
        [between(92, 100, t), between(2.1, 1.74, t)],
      ],
      w: 0.17,
      h: 0.07,
      tone: i % 3 === 1 ? 'flesh' : 'red',
      fibres: 9,
      ends: 0.22,
    })
  }
  both({
    at: [
      [170, -0.3],
      [167, 0.5],
      [170, 1.5],
    ],
    w: 0.15,
    h: 0.11,
    fibres: 8,
  })
  // The abdominal wall: four paired blocks between pale bands.
  for (const [low, high] of [
    [1.12, 1.5],
    [0.78, 1.13],
    [0.42, 0.79],
    [-0.56, 0.43],
  ])
    both({
      at: [
        [low < 0 ? 6 : 14.5, low],
        [15, (low + high) / 2],
        [15, high],
      ],
      w: 0.185,
      h: 0.085,
      swell: 0.3,
      ends: low < 0 ? 0.08 : 0.17,
      tone: 'flesh',
      fibres: 8,
      pale: 0.85,
    })
  // Rib fingers interlock with the slanted flank.
  for (let i = 0; i < 6; i++) {
    both({
      at: [
        [84 - i * 2, 1.92 - i * 0.17],
        [66 - i * 1.5, 1.72 - i * 0.18],
        [50 - i, 1.58 - i * 0.17],
      ],
      w: 0.092,
      h: 0.075,
      tone: 'flesh',
      fibres: 5,
      ends: 0.24,
    })
    both({
      at: [
        [100 - i * 3, 1.42 - i * 0.19],
        [70 - i * 3, 1.12 - i * 0.2],
        [38 - i * 2, 0.76 - i * 0.2],
      ],
      w: 0.115,
      h: 0.055,
      fibres: 7,
    })
  }
  // Hip: the crest, the groin line and three gluteal heads.
  both({
    at: [
      [94, 0.24],
      [58, -0.02],
      [20, -0.54],
    ],
    w: 0.075,
    h: 0.06,
    tone: 'tendon',
  })
  for (let i = 0; i < 4; i++)
    both({
      at: [
        [172, 0.16 - i * 0.2],
        [142, 0.05 - i * 0.18],
        [102, -0.06 - i * 0.14],
      ],
      w: 0.17,
      h: 0.085,
      tone: i % 2 ? 'flesh' : 'red',
      fibres: 10,
    })
  for (let i = 0; i < 3; i++)
    both({
      at: [
        [94 - i * 16, 0.12 - i * 0.05],
        [80 - i * 17, -0.26],
        [58 - i * 20, -0.62],
      ],
      w: 0.13,
      h: 0.06,
      tone: i === 1 ? 'red' : 'flesh',
    })
  return list
}
function torso(q) {
  const low = trunk[0][0],
    span = trunk.at(-1)[0] - low
  const at = section(trunk)
  const base = (deg, v) => {
    const y = low + v * span
    const [w, d, z] = at(y)
    const a = deg * rad
    const c = Math.cos(a)
    const x = w * Math.sin(a)
    let depth = d * c
    const side = Math.abs(x)
    // Breast and seat are part of the form, so the muscles wrap over them.
    if (c > 0) depth += 0.36 * bump(side - 0.52, y - 1.93, 0.4, 0.36) * Math.min(1, c * 1.6)
    else depth -= 0.24 * bump(side - 0.42, y + 0.26, 0.4, 0.36) * Math.min(1, -c * 1.6)
    return new T.Vector3(x, y, z + depth)
  }
  const muscles = torsoMuscles().map((m) => ({
    ...m,
    at: m.at.map(([a, y]) => [a, (y - low) / span]),
  }))
  return flesh({ cols: q(196), rows: q(150), base, muscles })
}

const limbs = {
  thigh: {
    size: [88, 74],
    levels: [
      [-0.03, 0.46, 0.5],
      [0.12, 0.54, 0.56],
      [0.34, 0.5, 0.52],
      [0.62, 0.4, 0.42],
      [0.84, 0.31, 0.33],
      [1.03, 0.27, 0.29],
    ],
    muscles: [
      {
        at: [
          [4, 0.02],
          [2, 0.4],
          [0, 0.93],
        ],
        w: 0.2,
        h: 0.09,
        tone: 'flesh',
        fibres: 11,
      },
      {
        at: [
          [48, 0.06],
          [44, 0.5],
          [30, 0.95],
        ],
        w: 0.24,
        h: 0.085,
        tone: 'flesh',
        fibres: 12,
      },
      {
        at: [
          [-34, 0.32],
          [-44, 0.7],
          [-26, 0.99],
        ],
        w: 0.2,
        h: 0.1,
        tone: 'flesh',
        fibres: 10,
      },
      {
        at: [
          [50, -0.02],
          [-20, 0.34],
          [-84, 0.72],
          [-80, 1.02],
        ],
        w: 0.085,
        h: 0.075,
        fibres: 5,
      },
      {
        at: [
          [-62, 0],
          [-78, 0.3],
          [-86, 0.62],
        ],
        w: 0.2,
        h: 0.07,
      },
      {
        at: [
          [-104, 0],
          [-112, 0.35],
          [-104, 0.9],
        ],
        w: 0.17,
        h: 0.07,
        tone: 'flesh',
      },
      {
        at: [
          [88, 0],
          [88, 0.5],
          [78, 1.0],
        ],
        w: 0.1,
        h: 0.03,
        tone: 'tendon',
        fibres: 6,
      },
      {
        at: [
          [122, 0.02],
          [130, 0.45],
          [112, 1.0],
        ],
        w: 0.21,
        h: 0.09,
        fibres: 11,
      },
      {
        at: [
          [172, 0.02],
          [176, 0.42],
          [150, 0.86],
        ],
        w: 0.18,
        h: 0.08,
        tone: 'flesh',
      },
      {
        at: [
          [-142, 0.02],
          [-146, 0.45],
          [-122, 1.0],
        ],
        w: 0.19,
        h: 0.09,
        fibres: 10,
      },
    ],
  },
  shin: {
    size: [80, 74],
    levels: [
      [-0.03, 0.28, 0.29],
      [0.1, 0.3, 0.32, -0.03],
      [0.28, 0.31, 0.34, -0.06],
      [0.5, 0.25, 0.27, -0.03],
      [0.76, 0.165, 0.18],
      [0.92, 0.145, 0.165],
      [1.03, 0.15, 0.17],
    ],
    muscles: [
      {
        at: [
          [-10, 0.02],
          [-12, 0.5],
          [-16, 0.98],
        ],
        w: 0.075,
        h: 0.035,
        tone: 'bone',
      },
      {
        at: [
          [22, 0.06],
          [18, 0.4],
          [-4, 0.97],
        ],
        w: 0.12,
        h: 0.06,
        tone: 'flesh',
      },
      {
        at: [
          [50, 0.05],
          [46, 0.45],
          [26, 0.98],
        ],
        w: 0.09,
        h: 0.05,
      },
      {
        at: [
          [82, 0.05],
          [82, 0.5],
          [104, 0.98],
        ],
        w: 0.11,
        h: 0.055,
        tone: 'flesh',
      },
      {
        at: [
          [118, 0.12],
          [118, 0.45],
          [156, 0.86],
        ],
        w: 0.14,
        h: 0.06,
      },
      {
        at: [
          [-112, 0.14],
          [-116, 0.5],
          [-156, 0.88],
        ],
        w: 0.15,
        h: 0.06,
      },
      {
        at: [
          [-62, 0.12],
          [-72, 0.5],
          [-100, 0.97],
        ],
        w: 0.13,
        h: 0.045,
        tone: 'flesh',
      },
      {
        at: [
          [152, -0.02],
          [148, 0.24],
          [168, 0.56],
        ],
        w: 0.2,
        h: 0.13,
        tone: 'flesh',
        fibres: 12,
      },
      {
        at: [
          [-150, -0.02],
          [-146, 0.28],
          [-168, 0.62],
        ],
        w: 0.21,
        h: 0.14,
        fibres: 12,
      },
      {
        at: [
          [180, 0.44],
          [180, 0.7],
          [180, 1.02],
        ],
        w: 0.09,
        h: 0.05,
        tone: 'tendon',
        swell: 0.2,
      },
    ],
  },
  upper: {
    size: [72, 62],
    levels: [
      [-0.03, 0.29, 0.31],
      [0.15, 0.36, 0.36],
      [0.42, 0.325, 0.34],
      [0.7, 0.285, 0.29],
      [0.9, 0.25, 0.24],
      [1.03, 0.24, 0.23],
    ],
    muscles: [
      {
        at: [
          [-16, 0.04],
          [-12, 0.5],
          [-4, 0.98],
        ],
        w: 0.19,
        h: 0.13,
        tone: 'flesh',
        fibres: 11,
      },
      {
        at: [
          [20, 0.02],
          [18, 0.46],
          [6, 0.94],
        ],
        w: 0.15,
        h: 0.11,
        fibres: 9,
      },
      {
        at: [
          [62, 0.4],
          [54, 0.7],
          [30, 1.0],
        ],
        w: 0.13,
        h: 0.07,
      },
      {
        at: [
          [88, -0.02],
          [84, 0.24],
          [76, 0.52],
        ],
        w: 0.2,
        h: 0.1,
        fibres: 11,
      },
      {
        at: [
          [118, 0.06],
          [122, 0.42],
          [158, 0.86],
        ],
        w: 0.18,
        h: 0.1,
        tone: 'flesh',
        fibres: 10,
      },
      {
        at: [
          [-150, 0.04],
          [-146, 0.46],
          [-168, 0.9],
        ],
        w: 0.2,
        h: 0.1,
        fibres: 11,
      },
      {
        at: [
          [176, 0.42],
          [178, 0.74],
          [180, 1.02],
        ],
        w: 0.11,
        h: 0.045,
        tone: 'tendon',
        swell: 0.3,
      },
      {
        at: [
          [-82, 0.02],
          [-76, 0.4],
          [-66, 0.96],
        ],
        w: 0.12,
        h: 0.055,
      },
      {
        at: [
          [-112, 0.2],
          [-108, 0.6],
          [-88, 1.0],
        ],
        w: 0.1,
        h: 0.045,
        tone: 'flesh',
      },
    ],
  },
  lower: {
    size: [72, 66],
    levels: [
      [-0.03, 0.24, 0.23],
      [0.16, 0.29, 0.27],
      [0.36, 0.27, 0.25],
      [0.66, 0.2, 0.17],
      [0.88, 0.175, 0.13],
      [1.03, 0.185, 0.13],
    ],
    muscles: [
      {
        at: [
          [58, -0.02],
          [40, 0.3],
          [62, 0.98],
        ],
        w: 0.14,
        h: 0.09,
        tone: 'flesh',
        fibres: 8,
      },
      {
        at: [
          [88, 0],
          [92, 0.34],
          [110, 0.96],
        ],
        w: 0.12,
        h: 0.075,
        fibres: 8,
      },
      {
        at: [
          [122, 0.02],
          [130, 0.4],
          [142, 1.0],
        ],
        w: 0.12,
        h: 0.07,
        tone: 'flesh',
      },
      {
        at: [
          [152, 0.04],
          [164, 0.42],
          [172, 1.0],
        ],
        w: 0.11,
        h: 0.065,
      },
      {
        at: [
          [-170, 0.02],
          [-156, 0.42],
          [-140, 0.98],
        ],
        w: 0.1,
        h: 0.06,
        tone: 'flesh',
      },
      {
        at: [
          [-126, 0],
          [-120, 0.42],
          [-104, 0.98],
        ],
        w: 0.12,
        h: 0.07,
      },
      {
        at: [
          [-86, -0.02],
          [-78, 0.36],
          [-52, 1.0],
        ],
        w: 0.12,
        h: 0.075,
        tone: 'flesh',
      },
      {
        at: [
          [-50, 0],
          [-38, 0.34],
          [-14, 1.0],
        ],
        w: 0.11,
        h: 0.07,
      },
      {
        at: [
          [-14, 0.02],
          [0, 0.36],
          [20, 1.0],
        ],
        w: 0.11,
        h: 0.06,
        tone: 'flesh',
      },
    ],
  },
}
// A limb group points its own X axis inward and is stretched along the bone.
function limb(q, name, s, length) {
  const { size, levels, muscles } = limbs[name]
  const at = section(levels)
  const base = (deg, v) => {
    const h = -0.03 + v * 1.06
    const [w, d, z] = at(h)
    const a = deg * rad
    return new T.Vector3(-s * w * Math.sin(a), (h - 0.5) * length, z + d * Math.cos(a))
  }
  const g = flesh({
    cols: q(size[0]),
    rows: q(size[1]),
    base,
    muscles: muscles.map((m) => ({ ...m, at: m.at.map(([a, h]) => [a, (h + 0.03) / 1.06]) })),
    stretch: length,
  })
  if (s > 0) flip(g)
  return g
}
// A mirrored form winds the other way round.
function flip(g) {
  const i = g.index
  for (let k = 0; k < i.count; k += 3) {
    const a = i.getX(k)
    i.setX(k, i.getX(k + 1))
    i.setX(k + 1, a)
  }
  g.computeVertexNormals()
}
const oval = (x, y, z, w, h, d) => (deg, v) => {
  const a = deg * rad,
    e = Math.PI * v
  const r = Math.max(0.002, Math.sin(e))
  return new T.Vector3(x + w * r * Math.sin(a), y - h * Math.cos(e), z + d * r * Math.cos(a))
}
function shoulder(q, s) {
  const muscles = []
  for (let i = 0; i < 8; i++) {
    const t = i / 7
    const a = s * (-46 + 262 * t)
    muscles.push({
      at: [
        [a, 0.94 - 0.16 * Math.sin(Math.PI * t)],
        [a + (s * 86 - a) * 0.24, 0.58],
        [a + (s * 86 - a) * 0.62, 0.05],
      ],
      w: 0.17,
      h: 0.075,
      tone: i % 2 ? 'red' : 'flesh',
      fibres: 8,
      ends: 0.16,
    })
  }
  return flesh({
    cols: q(84),
    rows: q(54),
    base: oval(s * 1.31, 2.2, 0, 0.38, 0.52, 0.39),
    muscles,
  })
}
function knee(q) {
  const strap = (a, b, tone = 'tendon') => ({ at: [a, b], w: 0.06, h: 0.03, tone, fibres: 4 })
  return flesh({
    cols: q(48),
    rows: q(36),
    base: oval(0, 0, 0, 0.29, 0.34, 0.31),
    muscles: [
      {
        at: [
          [0, 0.32],
          [0, 0.72],
        ],
        w: 0.15,
        h: 0.085,
        tone: 'bone',
        swell: 0.3,
      },
      strap([0, 0.04], [0, 0.36]),
      strap([34, 0.2], [26, 0.8]),
      strap([-34, 0.2], [-26, 0.8]),
      strap([72, 0.16], [66, 0.86], 'flesh'),
      strap([-72, 0.16], [-66, 0.86], 'flesh'),
      strap([140, 0.1], [130, 0.9], 'red'),
      strap([-140, 0.1], [-130, 0.9], 'red'),
    ],
  })
}
function elbow(q) {
  return flesh({
    cols: q(40),
    rows: q(30),
    base: oval(0, 0, 0, 0.255, 0.27, 0.245),
    muscles: [
      {
        at: [
          [180, 0.24],
          [180, 0.76],
        ],
        w: 0.1,
        h: 0.06,
        tone: 'bone',
        swell: 0.3,
      },
      ...[-120, -60, 0, 60, 120].map((a, i) => ({
        at: [
          [a, 0.12],
          [a + 14, 0.88],
        ],
        w: 0.11,
        h: 0.03,
        tone: i % 2 ? 'red' : 'flesh',
        fibres: 6,
      })),
    ],
  })
}
// A nail sits proud of the last bone, facing `up`.
function nail(at, along, up, w, l) {
  const y = new T.Vector3(...along).normalize(),
    z = new T.Vector3(...up).normalize()
  const x = new T.Vector3().crossVectors(y, z)
  const g = flesh({
    cols: 12,
    rows: 10,
    ground: 'bone',
    base: (deg, v) => oval(0, 0, 0, w, l, 0.016)(deg, v),
  })
  const pale = new T.Color(0xf4d3bd)
  for (let i = 0; i < g.attributes.color.count; i++)
    g.attributes.color.setXYZ(i, pale.r, pale.g, pale.b)
  return g.applyMatrix4(new T.Matrix4().makeBasis(x, y, z).setPosition(new T.Vector3(...at)))
}
const strand = (a, tone = 'tendon') => ({
  at: [
    [a, 0.08],
    [a, 0.92],
  ],
  w: 0.035,
  h: 0.013,
  tone,
  swell: 0.25,
  fibres: 3,
})
function foot(q, s) {
  // From the heel forward: half width, top and centre line.
  const at = section([
    [-0.37, 0.05, -0.1, 0],
    [-0.31, 0.135, -0.01, 0],
    [-0.16, 0.165, 0.13, 0],
    [0.04, 0.175, 0.17, 0],
    [0.26, 0.215, 0.05, 0.01],
    [0.48, 0.255, -0.05, 0.02],
    [0.66, 0.262, -0.1, 0.03],
    [0.76, 0.2, -0.14, 0.03],
  ])
  const base = (deg, v) => {
    const f = -0.37 + v * 1.13
    const [w, top, x] = at(f)
    const a = deg * rad
    const c = Math.cos(a)
    const mid = (top - 0.215) / 2,
      half = (top + 0.215) / 2
    // The sole is flat, with a hollow instep.
    const y = mid + half * (c < 0 ? -Math.min(1, -c * 1.7) : c)
    const arch = c < 0 && f > -0.1 && f < 0.4 ? 0.035 * Math.sin(((f + 0.1) / 0.5) * Math.PI) : 0
    return new T.Vector3(x * s + w * Math.sin(a), y + arch, f)
  }
  const parts = [
    flesh({
      cols: q(64),
      rows: q(58),
      base,
      muscles: [
        ...[-34, -16, 0, 16, 34].map((a, i) => ({
          at: [
            [a * 0.5, 0.36],
            [a * 0.85, 0.66],
            [a * 1.5, 0.96],
          ],
          w: 0.05,
          h: 0.026,
          tone: i % 2 ? 'tendon' : 'skin',
          swell: 0.2,
          fibres: 3,
        })),
        ...[-1, 1].flatMap((k) => [
          {
            at: [
              [k * 70, 0.3],
              [k * 66, 0.92],
            ],
            w: 0.09,
            h: 0.04,
            tone: 'flesh',
            fibres: 6,
          },
          {
            at: [
              [k * 104, 0.12],
              [k * 96, 0.72],
            ],
            w: 0.09,
            h: 0.035,
            fibres: 6,
          },
        ]),
        {
          at: [
            [180, 0.02],
            [150, 0.12],
            [30, 0.12],
            [0, 0.1],
          ],
          w: 0.12,
          h: 0.03,
          tone: 'tendon',
        },
      ],
    }),
  ]
  // Ankle bones stand out on both sides.
  for (const k of [-1, 1])
    parts.push(
      flesh({
        cols: 18,
        rows: 12,
        ground: 'skin',
        base: oval(k * 0.15, 0.045 + 0.02 * k * s, -0.05, 0.05, 0.07, 0.07),
      }),
    )
  for (let i = 0; i < 5; i++) {
    const big = i === 0
    // The big toe is on the inside of each foot.
    const x = -s * (0.215 - i * 0.107) + 0.03 * s
    const r = big ? 0.082 : 0.058 - i * 0.003
    const z = 0.7 - i * i * 0.012
    const reach = big ? 0.2 : 0.17 - i * 0.014
    parts.push(
      digit([x, -0.125, z - 0.06], [x, -0.12, z + reach * 0.45], r * 1.05, r, {
        muscles: [strand(0)],
      }),
      digit([x, -0.12, z + reach * 0.45], [x, -0.15, z + reach], r, r * 0.92),
      nail(
        [x, -0.15 + r * 0.72, z + reach + r * 0.25],
        [0, -0.45, 1],
        [0, 1, 0.45],
        r * 0.6,
        r * 0.62,
      ),
    )
  }
  return parts
}
function palm(q) {
  return flesh({
    cols: q(52),
    rows: q(44),
    base: (deg, v) => {
      const [w, d] = palmAt(v)
      const a = deg * rad
      return new T.Vector3(w * Math.sin(a), 0.31 - v * 0.62, 0.05 + d * Math.cos(a))
    },
    muscles: [
      ...[-52, -20, 20, 52].map((a, i) => ({
        at: [
          [a * 0.42, 0.04],
          [a * 0.8, 0.5],
          [a, 0.94],
        ],
        w: 0.05,
        h: 0.028,
        tone: 'tendon',
        swell: 0.2,
        fibres: 3 + (i % 2),
      })),
      ...[-66, -36, 0, 36, 66].map((a) => ({
        at: [
          [a * 0.7, 0.2],
          [a, 0.86],
        ],
        w: 0.075,
        h: 0.014,
        tone: 'flesh',
        fibres: 5,
      })),
      {
        at: [
          [-116, 0.1],
          [-128, 0.45],
          [-150, 0.8],
        ],
        w: 0.15,
        h: 0.07,
        tone: 'flesh',
      },
      {
        at: [
          [116, 0.1],
          [128, 0.5],
          [140, 0.9],
        ],
        w: 0.13,
        h: 0.055,
      },
      {
        at: [
          [180, 0.12],
          [180, 0.9],
        ],
        w: 0.16,
        h: 0.03,
        tone: 'skin',
        swell: 0.3,
      },
    ],
  })
}
const palmAt = section([
  [0, 0.17, 0.12],
  [0.18, 0.21, 0.135],
  [0.5, 0.285, 0.145],
  [0.82, 0.33, 0.135],
  [0.95, 0.31, 0.1],
  [1, 0.24, 0.05],
])
const lengths = [0.29, 0.322, 0.286, 0.228]
export function openHand(q, joint) {
  const fingers = lengths.map((length, i) => {
    const x = (i - 1.5) * 0.166
    const base = joint(null, x, -0.221, 0.081, 'finger' + i)
    const tip = joint(base, 0, -length, 0, 'tip' + i)
    const r = 0.078 - (i === 3 ? 0.012 : 0)
    return {
      base,
      tip,
      meat: [
        [
          base,
          () => digit([0, 0.02, 0], [0, -length, 0], r * 1.08, r * 0.9, { muscles: [strand(0)] }),
        ],
        [
          tip,
          () => [
            digit([0, 0, 0], [0, -length * 0.52, 0], r * 0.92, r * 0.82, { muscles: [strand(0)] }),
            digit([0, -length * 0.52, 0], [0, -length * 0.94, -0.03], r * 0.82, r * 0.68),
            nail([0, -length * 0.96, r * 0.52], [0, -1, -0.12], [0, -0.12, 1], r * 0.55, r * 0.7),
          ],
        ],
      ],
    }
  })
  const parts = () => [
    palm(q),
    digit([-0.2, 0.12, 0.02], [-0.36, -0.08, -0.02], 0.125, 0.09, {
      muscles: [{ ...strand(0, 'flesh'), w: 0.08, h: 0.025 }],
    }),
    digit([-0.36, -0.08, -0.02], [-0.43, -0.27, -0.07], 0.09, 0.075),
    nail([-0.46, -0.27, 0.0], [-0.3, -1, 0], [-0.55, 0.1, 1], 0.045, 0.055),
  ]
  return { parts, fingers }
}
export function fist(q) {
  const parts = [palm(q).rotateY(0.18)]
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 0.158
    const r = 0.092 - (i === 0 ? 0.012 : 0)
    parts.push(
      digit([0.04, y * 0.94, 0.15], [0.35, y, 0.18], r * 0.98, r * 1.1, {
        muscles: [strand(0), strand(180)],
      }),
      digit([0.35, y, 0.18], [0.39, y, -0.06], r * 1.02, r * 0.94, { muscles: [strand(0)] }),
      digit([0.39, y, -0.06], [0.16, y * 0.96, -0.12], r * 0.94, r * 0.8),
      nail([0.2, y * 0.97, -0.195], [-1, 0, -0.2], [-0.2, 0, -1], r * 0.55, r * 0.6),
    )
  }
  parts.push(
    digit([-0.06, 0.3, 0.1], [0.16, 0.24, 0.29], 0.12, 0.098),
    digit([0.16, 0.24, 0.29], [0.32, 0.04, 0.29], 0.098, 0.08),
    nail([0.33, 0.03, 0.365], [0.5, -0.8, 0], [0.12, 0, 1], 0.046, 0.055),
  )
  return parts
}

// The face keeps its skin. Muscle shows along the cheeks and the jaw.
const face = [
  // x, height, spread across, spread up, lift
  [0.2, 0.135, 0.15, 0.05, 0.042],
  [0.205, 0.0, 0.115, 0.062, -0.05],
  [0.33, -0.12, 0.095, 0.06, 0.05],
  [0.29, -0.3, 0.075, 0.1, -0.05],
  [0.37, -0.36, 0.07, 0.11, 0.035],
  [0.055, -0.185, 0.03, 0.028, 0.045],
  [0.09, -0.24, 0.05, 0.05, -0.012],
]
const middle = [
  [0, 0.0, 0.04, 0.15, 0.062],
  [0, -0.165, 0.05, 0.05, 0.115],
  [0, -0.235, 0.022, 0.03, -0.012],
  [0, -0.29, 0.115, 0.024, 0.036],
  [0, -0.32, 0.17, 0.009, -0.024],
  [0, -0.352, 0.095, 0.026, 0.038],
  [0, -0.4, 0.09, 0.022, -0.02],
  [0, -0.5, 0.1, 0.07, 0.045],
]
function skull(q) {
  const at = section([
    [-0.62, 0.05, 0.08, 0.2],
    [-0.575, 0.185, 0.25, 0.17],
    [-0.45, 0.31, 0.375, 0.12],
    [-0.31, 0.39, 0.44, 0.07],
    [-0.14, 0.455, 0.49, 0.04],
    [0.05, 0.485, 0.52, 0.01],
    [0.26, 0.5, 0.545, -0.02],
    [0.46, 0.44, 0.485, -0.03],
    [0.61, 0.29, 0.32, -0.03],
    [0.68, 0.02, 0.02, -0.03],
  ])
  const base = (deg, v) => {
    const y = -0.62 + v * 1.3
    const [w, d, z] = at(y)
    const a = deg * rad,
      c = Math.cos(a)
    const x = w * Math.sin(a)
    let depth = d * c
    if (c > 0) {
      let lift = 0
      for (const [fx, fy, sx, sy, h] of face) lift += h * bump(Math.abs(x) - fx, y - fy, sx, sy)
      for (const [, fy, sx, sy, h] of middle) lift += h * bump(x, y - fy + 0.9 * x * x, sx, sy)
      depth += lift * Math.min(1, c * 2.2)
    }
    return new T.Vector3(x, y, z + depth)
  }
  const muscles = []
  const both = (m) => {
    for (const s of [-1, 1])
      muscles.push({ ...m, at: m.at.map(([a, y]) => [a * s, (y + 0.62) / 1.3]) })
  }
  // Bands under the eye, the smile muscles, then the jaw.
  for (let i = 0; i < 2; i++)
    both({
      at: [
        [13 + i, -0.075 - i * 0.03],
        [28, -0.112 - i * 0.036],
        [50, -0.085 - i * 0.035],
        [70, -0.0 - i * 0.03],
      ],
      w: 0.026,
      h: 0.012,
      fibres: 3,
      tone: i ? 'flesh' : 'red',
    })
  for (let i = 0; i < 6; i++)
    both({
      at: [
        [66 - i * 4 + (i > 3 ? 12 : 0), -0.075 - i * 0.012],
        [52 - i * 2, -0.19 - i * 0.022],
        [25 + i * 3.4, -0.3 - i * 0.026],
      ],
      w: 0.033,
      h: 0.018,
      fibres: 3,
      tone: i % 2 ? 'dark' : 'red',
    })
  for (let i = 0; i < 6; i++)
    both({
      at: [
        [90 - i * 7, -0.03 - i * 0.012],
        [84 - i * 7, -0.24],
        [70 - i * 7, -0.45 - i * 0.016],
      ],
      w: 0.042,
      h: 0.022,
      fibres: 4,
      tone: i % 3 === 1 ? 'flesh' : 'red',
    })
  both({
    at: [
      [74, -0.42],
      [46, -0.52],
      [16, -0.575],
    ],
    w: 0.05,
    h: 0.016,
    fibres: 5,
    tone: 'red',
  })
  // Temple fan under the hair line.
  for (let i = 0; i < 4; i++)
    both({
      at: [
        [70 + i * 9, 0.02],
        [66 + i * 12, 0.2],
        [58 + i * 16, 0.36],
      ],
      w: 0.045,
      h: 0.014,
      fibres: 4,
      tone: i % 2 ? 'red' : 'flesh',
    })
  const g = flesh({ cols: q(168), rows: q(150), base, muscles, ground: 'skin', warp: 0.7 })
  // Warm the lips, the lids and the shade beside the nose.
  const { position: p, color: c, fibre: f } = g.attributes
  const lip = new T.Color(0xa9584c),
    shade = new T.Color(0x7d3a33),
    paint = new T.Color()
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i)),
      y = p.getY(i)
    if (p.getZ(i) < 0.1 || f.getY(i) > 0.3) continue
    paint.fromBufferAttribute(c, i)
    paint.lerp(lip, 0.62 * Math.min(1, 1.5 * bump(x, y + 0.318 + 0.9 * x * x, 0.14, 0.036)))
    paint.lerp(shade, 0.85 * Math.min(1, 1.6 * bump(x, y + 0.32 + 0.9 * x * x, 0.19, 0.0085)))
    paint.lerp(shade, 0.5 * bump(x - 0.21, y + 0.005, 0.13, 0.065))
    paint.lerp(shade, 0.8 * bump(x - 0.036, y + 0.212, 0.018, 0.012))
    c.setXYZ(i, paint.r, paint.g, paint.b)
  }
  return g
}
// Shared by every Titan in a session, since the sculpt never changes.
const stock = new Map()

/** Quality falls on phones. Shape and muscles stay the same. */
export function anatomy() {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
  const q = (n) => Math.round(n * (coarse ? 0.62 : 1))
  const material = new T.MeshLambertNodeMaterial({ vertexColors: true })
  material.name = 'titan-flesh'
  muscleLight(material)
  function wear(parent, key, make, name = 'muscle') {
    if (!stock.has(key)) stock.set(key, mergeGeometries([make()].flat()))
    const mesh = new T.Mesh(stock.get(key), material)
    mesh.name = name
    mesh.receiveShadow = mesh.castShadow = true
    parent.add(mesh)
    return mesh
  }
  return {
    q,
    wear,
    material,
    skull: () => skull(q),
    torso: () => [torso(q), shoulder(q, -1), shoulder(q, 1)],
    limb: (name, s, length) => limb(q, name, s, length),
    knee: () => knee(q),
    elbow: () => elbow(q),
    foot: (s) => foot(q, s),
    openHand: (joint) => openHand(q, joint),
    fist: () => fist(q),
  }
}
