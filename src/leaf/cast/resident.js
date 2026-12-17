import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { sides, studio, tau } from './sculpt.js'
import { skeleton } from './shinobi.js'
import { outfit } from './outfit.js'
import { portrait } from './portrait.js'
import { strideDriver } from '../stride.js'
import { dither } from '../residents.js'

function dress(s, rig, style, hero) {
  const { rings, ball, lock, seam } = s
  const { hair, belt, cook } = hero
  const { head, body, limbs } = rig
  const linen = 0xf2e0bd
  const leather = 0x643a23
  const brass = 0xc59445
  const trim = cook ? (style % 2 ? 0x344257 : 0x963c2c) : belt
  const box = (o, c, x, y, z, w, h, d) =>
    s.add(o, c, new RoundedBoxGeometry(w, h, d, 1, 0.009).translate(x, y, z))
  // Directional bangs, temple locks and a tied nape.
  ball(head, hair, 0, 0.19, -0.026, 0.131, 0.117, 0.143)
  ball(head, hair, 0, 0.12, -0.058, 0.126, 0.12, 0.093)
  for (let j = 0; j < 17; j++) {
    const a = (j * tau) / 17,
      x = Math.sin(a),
      z = Math.cos(a)
    const cut = z > 0.28 ? 0.132 + 0.032 * Math.sin(j * 4) : 0.01 + 0.056 * Math.sin(j * 1.77)
    lock(
      head,
      hair,
      [0.064 * x, 0.284, 0.056 * z - 0.021],
      [x * 0.154, 0.212, z * 0.155],
      [0.132 * x - 0.012, cut, 0.132 * z],
      0.041,
      0.016,
      [z, 0, -x],
    )
  }
  if (cook) {
    rings(
      head,
      linen,
      [
        [0.175, 0.14],
        [0.25, 0.136],
        [0.274, 0.107],
        [0.302, 0.001],
      ],
      0.014,
    )
    rings(head, trim, [
      [0.185, 0.141],
      [0.196, 0.143],
    ])
    for (const side of sides)
      lock(
        head,
        linen,
        [0, 0.23, -0.125],
        [side * 0.09, 0.215, -0.19],
        [side * 0.061, 0.089, -0.167],
        0.034,
      )
  } else if (style === 1) {
    ball(head, hair, 0, 0.281, -0.14, 0.092, 0.09, 0.103)
    rings(head, trim, [
      [0.22, 0.075, 0.061, -0.111],
      [0.249, 0.077, 0.063, -0.111],
    ])
    for (const side of sides) ball(head, brass, 0.128 * side, 0.056, 0.01, 0.01, 0.02, 0.01)
    seam(
      head,
      brass,
      [
        [-0.12, 0.252, -0.105],
        [0.15, 0.31, -0.124],
      ],
      0.005,
    )
  } else if (style === 2) {
    rings(
      head,
      0xe0b86d,
      [
        [0.194, 0.329],
        [0.23, 0.288],
        [0.38, 0.023],
        [0.385, 0.001],
      ],
      0.01,
    )
    for (let i = 0; i < 12; i++) {
      const y = 0.198 + i * 0.014
      const r = 0.326 - i * 0.023
      rings(
        head,
        i % 3 ? 0xab814a : 0x75482b,
        [
          [y, r],
          [y + 0.003, r - 0.002],
        ],
        0.012,
      )
    }
    for (const side of sides)
      seam(
        head,
        leather,
        [
          [side * 0.147, 0.213, 0],
          [side * 0.114, 0.039, 0.022],
          [0, -0.022, 0.083],
        ],
        0.003,
      )
  } else {
    rings(head, trim, [
      [0.153, 0.134, 0.139],
      [0.19, 0.134, 0.14],
    ])
    box(head, 0xb8b6aa, 0, 0.174, 0.137, 0.128, 0.047, 0.009)
    for (const side of sides) ball(head, 0x53505c, side * 0.052, 0.174, 0.144, 0.005, 0.005, 0.002)
  }
  rings(
    body,
    trim,
    [
      [0.003, 0.202, 0.157],
      [0.053, 0.201, 0.158],
      [0.095, 0.193, 0.148],
    ],
    0.023,
  )
  for (const side of sides) {
    const pts = [
      [side * 0.105, 0.489, 0.081],
      [side * 0.079, 0.406, 0.136],
      [0, 0.271, 0.138],
    ]
    if (side > 0) pts.push([-0.086, 0.108, 0.12])
    seam(body, linen, pts, 0.018)
    seam(
      body,
      trim,
      pts.map(([x, y, z]) => [x + 0.01, y, z + 0.006]),
      0.009,
    )
  }
  for (const { s: side, arm, elbow, shin } of limbs) {
    rings(
      arm,
      trim,
      [
        [-0.297, 0.072],
        [-0.243, 0.079],
      ],
      0.026,
    )
    rings(arm, linen, [
      [-0.275, 0.078],
      [-0.263, 0.079],
    ])
    rings(elbow, trim, [
      [-0.285, 0.051],
      [-0.257, 0.054],
    ])
    for (let j = 0; j < 5; j++) {
      const r = 0.054 + 0.003 * j,
        y = -0.339 + 0.021 * j
      rings(shin, j % 2 ? 0xb0aa98 : linen, [
        [y, r],
        [y + 0.022, r + 0.004],
      ])
    }
    if (cook) {
      seam(
        body,
        trim,
        [
          [0.109 * side, 0.472, 0.112],
          [0.131 * side, 0.28, 0.122],
          [0.131 * side, 0.134, 0.096],
        ],
        0.016,
      )
      if (side > 0)
        seam(
          elbow,
          leather,
          [
            [0, -0.41, -0.05],
            [0, -0.17, 0.208],
          ],
          0.014,
        )
    }
  }
  if (cook) {
    box(body, trim, 0, 0.117, 0.155, 0.317, 0.494, 0.027)
    box(body, linen, 0, 0.027, 0.174, 0.226, 0.119, 0.018)
    for (const side of sides) box(body, brass, side * 0.116, 0.331, 0.172, 0.015, 0.016, 0.009)
  } else if (style === 0) {
    box(body, leather, 0, 0.253, -0.234, 0.382, 0.398, 0.197)
    box(body, 0x9e6542, 0, 0.356, -0.329, 0.381, 0.165, 0.038)
    for (const side of sides) {
      seam(
        body,
        leather,
        [
          [0.13 * side, 0.35, -0.28],
          [0.135 * side, 0.488, -0.102],
          [0.141 * side, 0.479, 0.108],
          [0.159 * side, 0.217, 0.117],
          [0.152 * side, 0.105, -0.16],
        ],
        0.021,
      )
      box(body, trim, side * 0.119, 0.256, -0.349, 0.036, 0.394, 0.019)
      box(body, brass, side * 0.119, 0.277, -0.362, 0.048, 0.041, 0.012)
    }
  } else {
    box(body, leather, 0.139, 0.067, -0.141, 0.14, 0.143, 0.097)
    box(body, 0x9a6042, 0.139, 0.101, -0.196, 0.138, 0.065, 0.022)
    ball(body, brass, 0.139, 0.074, -0.211, 0.011, 0.011, 0.006)
  }
}

export function resident(style, colors) {
  const hero = {
    ...colors,
    id: 'resident',
    size: 1,
    iris: style === 1 ? 0x446451 : 0x633931,
  }
  const rig = skeleton(hero)
  const s = studio(true)
  const face = portrait(s, rig.head, hero)
  outfit(s, rig, hero)
  dress(s, rig, style, hero)
  s.bake()
  // Dissolve in from the simple body with the complementary threshold.
  const reveal = { value: 1 }
  rig.actor.traverse((o) => {
    const m = o.material
    if (!m || m.userData.reveal) return
    m.userData.reveal = reveal
    const previous = m.onBeforeCompile
    m.onBeforeCompile = (shader, renderer) => {
      previous?.call(m, shader, renderer)
      shader.uniforms.reveal = reveal
      shader.fragmentShader =
        'uniform float reveal;\n' +
        dither +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          '#include <clipping_planes_fragment>\nif(reveal<.999&&ditherAt(gl_FragCoord.xy)<1.-reveal)discard;',
        )
    }
    m.customProgramCacheKey = () => 'resident-reveal'
  })
  const animate = strideDriver(rig)
  const actor = rig.actor
  let prev = 0
  return {
    actor,
    rig,
    face,
    reveal,
    pose(at, t, speed, size) {
      const dt = Math.min(0.1, Math.max(0, t - prev))
      prev = t
      actor.visible = true
      actor.scale.set(size * (style === 1 ? 0.92 : 1.04), size, size)
      actor.position.set(at.x, hero.cook ? 0.145 : 0, at.z)
      actor.rotation.y = at.yaw
      animate(dt, speed / size, false)
      const beat = t + style * 0.83 + at.x * 0.018
      const glance = Math.sin(beat * 0.83)
      face(beat, false, 0, {
        gaze: glance * 0.42,
        smile: hero.cook ? 0.8 : 0.27,
        widen: glance * 0.16,
      })
      rig.head.rotation.y += glance * 0.13
      rig.head.rotation.z += 0.031 * Math.cos(beat * 1.58)
      if (hero.cook) {
        rig.body.rotation.x = 0.17
        rig.head.rotation.x = 0.28
        for (const { arm, elbow, s } of rig.limbs) {
          arm.rotation.x = -0.68 + 0.19 * Math.sin(3 * t + s)
          elbow.rotation.x = -0.67 + 0.15 * Math.cos(2.4 * t + s)
          arm.rotation.z = -s * 0.16
        }
      }
    },
  }
}

// The active population is bounded by the nearby lanes. Recycle joint
// hierarchies by costume, keeping far walkers in the original batches.
export function closeResidents(scene) {
  const pool = new Map()
  const bound = new Map()
  return {
    reset() {
      for (const list of pool.values())
        for (const model of list) {
          model.used = false
          model.actor.visible = false
        }
    },
    draw(at, i, time, speed, scale, colors, reveal = 1, id = i) {
      const key = colors.cook ? 9 + (i % 2) : i % 9
      let model = bound.get(id)
      if (model && model.key !== key) model = null
      if (!model) {
        if (!pool.has(key)) pool.set(key, [])
        const list = pool.get(key)
        model = list.find((m) => m.owner === undefined)
        if (!model) {
          model = resident(key % 3, colors)
          model.key = key
          scene.add(model.actor)
          list.push(model)
        }
        model.owner = id
        bound.set(id, model)
      }
      model.used = true
      model.reveal.value = reveal
      model.pose(at, time, speed, scale)
    },
    // Unbind rigs whose walker left the detail set this frame.
    release() {
      for (const [id, model] of bound)
        if (!model.used) {
          model.owner = undefined
          bound.delete(id)
        }
    },
  }
}
