import * as T from 'three'
import { joint, sides, tau, studio } from './sculpt.js'
import { random } from '../maps/route.js'

function glow(tint, alpha = 1) {
  return new T.MeshBasicMaterial({
    color: tint,
    transparent: true,
    opacity: alpha,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
}
function mesh(parent, geometry, material) {
  const m = new T.Mesh(geometry, material)
  m.renderOrder = 4
  parent.add(m)
  return m
}

// Thin folded strips. Their bases move with the host and their tips drift up.
function fire(parent, material, seed, count, length, width) {
  const rng = random(seed),
    p = [],
    index = []
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count,
      r = 0.35 + 0.08 * rng(),
      y = -0.9 + rng() * 0.97,
      h = length * (0.35 + 0.72 * rng())
    for (let j = 0; j <= 8; j++) {
      const v = j / 8,
        w = width * (1 - v) * (0.17 + Math.sin(v * 3.14))
      const dx = 0.08 * Math.sin(7 * v + i) * v
      const k = p.length / 3
      for (const sign of sides) {
        const q = a + dx + sign * w
        p.push((r + 0.2 * v) * Math.sin(q), y + v * h, (r * 0.76 + 0.13 * v) * Math.cos(q) - 0.13 * v)
      }
      if (j) index.push(k - 2, k - 1, k, k - 1, k + 1, k)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setIndex(index)
  const m = mesh(parent, g, material)
  const pos = g.attributes.position
  return (time) => {
    for (let j = 0; j < pos.count; j++) {
      const i = Math.floor(j / 18),
        t = (j % 18) / 16
      const v = (time * 0.93 + i * 0.618) % 1
      const intensity = Math.sin(Math.PI * v)
      const k = j * 3
      pos.setXYZ(
        j,
        p[k] + 0.083 * t * Math.sin(time * 6 + i + t * 4),
        p[k + 1] * intensity + v * 0.65 - 0.31,
        p[k + 2],
      )
    }
    pos.needsUpdate = true
    m.rotation.y = 0.15 * Math.sin(time)
  }
}

// Rib arcs, visor, horns and a segmented cheek guard share one transparent
// batch. The centre stays clear when the camera follows the player.
function guardian(parent, tint, itachi) {
  const root = joint(parent, 0, 0, -0.24, 'Susanoo')
  const s = studio()
  for (const sign of sides) {
    for (let i = 0; i < 5; i++) {
      const y = 0.57 - i * 0.216,
        r = 0.71 + 0.159 * Math.sin(0.58 * i)
      s.seam(
        root,
        tint,
        [
          [0, y, -0.37],
          [sign * r * 0.76, y + 0.05, -0.19],
          [sign * r, y - 0.02, 0.21],
          [sign * r * 0.8, y - 0.14, 0.53],
          [sign * 0.39, y - 0.17, 0.56],
        ],
        0.049 - i * 0.003,
      )
    }
    s.lock(
      root,
      tint,
      [sign * 0.14, 0.92, 0.06],
      [sign * 0.46, 1.01, 0.03],
      [sign * 0.59, 1.29, -0.13],
      0.115,
      0.096,
      [0, 1, 0],
    )
    s.lock(
      root,
      tint,
      [sign * 0.22, 1.36, -0.13],
      [sign * 0.39, 1.56, -0.25],
      [sign * (itachi ? 0.67 : 0.285), 1.97, -0.06],
      0.119,
      0.099,
    )
    for (let i = 0; i < 4; i++) {
      const y = 1.01 - i * 0.098
      s.lock(
        root,
        tint,
        [sign * 0.292, y, -0.01],
        [sign * 0.34, y - 0.06, -0.23],
        [sign * 0.51, y - 0.02, -0.54],
        0.081,
        0.096,
        [0, 1, 0],
      )
    }
    s.seam(
      root,
      tint,
      [
        [0, 0.677, 0.16],
        [sign * 0.18, 0.71, 0.121],
        [sign * 0.308, 0.907, 0.034],
        [sign * 0.341, 1.17, -0.1],
      ],
      0.065,
    )
    s.lock(
      root,
      tint,
      [sign * 0.08, 1.2, 0.127],
      [sign * 0.295, 1.328, 0.094],
      [sign * 0.424, 1.49, -0.176],
      0.16,
      0.153,
      [0, 1, 0],
    )
  }
  s.rings(root, tint, [
    [0.951, 0.231, 0.13, -0.14],
    [1.221, 0.378, 0.212, -0.12],
    [1.439, 0.311, 0.16, -0.124],
    [1.55, 0.049, 0.04, -0.123],
  ])
  s.lock(root, tint, [0, 1.432, 0.055], [0, 1.17, 0.257], [0, 0.878, 0.239], 0.112, 0.087)
  for (let i = -4; i <= 4; i++)
    s.lock(
      root,
      tint,
      [i * 0.044, 0.774, 0.132],
      [i * 0.046, 0.849, 0.157],
      [i * 0.047, 0.925, 0.151],
      0.021,
      0.025,
    )
  s.bake()
  const surface = root.children[0]
  surface.material.dispose()
  surface.material = new T.MeshBasicMaterial({
    color: tint,
    transparent: true,
    opacity: 0.49,
    depthWrite: false,
  })
  surface.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 facet;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     facet=normalMatrix*normal;
   `,
      )
    shader.fragmentShader =
      'varying vec3 facet;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     float edge=pow(1.-abs(normalize(facet).z),2.);
     outgoingLight*=.44+edge*1.74;
     diffuseColor.a*=.49+edge*1.23;
     #include <opaque_fragment>
   `,
      )
  }
  const eyes = glow(0xffec87)
  for (const sign of sides) {
    const eye = mesh(root, new T.OctahedronGeometry(), eyes)
    eye.position.set(0.17 * sign, 1.057, 0.164)
    eye.scale.set(0.132, 0.038, 0.054)
    eye.rotation.z = 0.33 * sign
  }
  return root
}

function lightning(parent, material) {
  const p = new Float32Array(8 * 17 * 6)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(p, 3))
  const arcs = new T.LineSegments(g, material)
  arcs.frustumCulled = false
  parent.add(arcs)
  let frame = -1
  return (t) => {
    const tick = Math.floor(t * 24)
    if (tick === frame) return
    frame = tick
    const rng = random(tick + 47)
    let index = 0
    for (let i = 0; i < 8; i++) {
      const a = tau * rng(),
        reach = 0.24 + 0.27 * rng()
      let x = 0,
        y = 0,
        z = 0
      for (let j = 1; j <= 17; j++) {
        const u = j / 17
        p.set([x, y, z], index)
        x = Math.cos(a) * u * reach + 0.074 * (rng() - 0.5)
        y = Math.sin(a) * u * reach + 0.088 * (rng() - 0.5)
        z = Math.cos(i) * u * 0.28 + 0.059 * (rng() - 0.5)
        p.set([x, y, z], index + 3)
        index += 6
      }
    }
    g.attributes.position.needsUpdate = true
  }
}

function flock(parent) {
  const birds = []
  const mat = new T.MeshBasicMaterial({ color: 0x211725, side: T.DoubleSide })
  const wing = new T.BufferGeometry()
  wing.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0, 0, 0.13, 0.02, 0.052, 0.263, 0, -0.064, 0.171, 0, -0.046, 0.128, 0, -0.102, 0, 0, -0.062],
      3,
    ),
  )
  wing.setIndex([0, 1, 3, 1, 2, 3, 3, 4, 0, 4, 5, 0])
  for (let i = 0; i < 6; i++) {
    const bird = joint(parent)
    mesh(bird, new T.OctahedronGeometry(), mat).scale.set(0.038, 0.042, 0.137)
    const wings = sides.map((sign) => {
      const w = mesh(bird, wing, mat)
      w.scale.x = sign
      return w
    })
    birds.push({ bird, wings })
  }
  return (time) => {
    birds.forEach(({ bird, wings }, i) => {
      const a = time * 1.59 + i * 2.4,
        r = 0.83 + 0.47 * Math.sin(i) ** 2
      bird.position.set(r * Math.sin(a), 0.37 + 0.42 * Math.cos(a * 1.3 + i), r * Math.cos(a))
      bird.rotation.y = a + Math.PI / 2
      wings[0].rotation.z = Math.sin(time * 12 + i * 5) * 0.77
      wings[1].rotation.z = -wings[0].rotation.z
    })
  }
}

export function aura(hero, { hip, body, limbs, actor }) {
  const { id, color } = hero
  const fireMode = id === 'naruto',
    itachi = id === 'itachi',
    medic = id === 'sakura'
  const special = joint(hip, 0, 0, 0, 'aura')
  const guard = itachi || id === 'sasuke' ? guardian(special, color, itachi) : null
  const birds = itachi ? joint(hip, 0, 0, 0, 'crows') : null
  const fly = birds ? flock(birds) : null
  const pulse = glow(color, 0.38)
  const plume = joint(special)
  const flicker = fire(plume, pulse, 177, 38, 1.14, 0.096)
  const host = joint(limbs[0].elbow, 0, -0.353, 0.044, 'technique')
  const energy = glow(fireMode ? 0x38b9ff : color, medic ? 0.31 : 0.79)
  const orb = mesh(host, new T.IcosahedronGeometry(0.087, 2), energy)
  if (itachi) orb.visible = false
  const arcs = fireMode || medic || itachi ? null : lightning(host, glow(0xbafaff))
  const rings = joint(host)
  const line = glow(fireMode ? 0x9cdfff : color, medic ? 0.36 : 0.73)
  if (fireMode) {
    for (let i = 0; i < 12; i++) {
      const m = mesh(rings, new T.TorusGeometry(0.092 + 0.004 * i, 0.0021, 4, 32, 4.8), line)
      m.rotation.set(i * 1.72, i * 0.218, i * 2.4)
    }
  } else if (arcs) {
    orb.scale.setScalar(0.66)
    const spire = new T.OctahedronGeometry()
    for (let i = 0; i < 18; i++) {
      const ray = mesh(rings, spire, line)
      ray.rotation.set(i * 2.1, i * 1.49, i * 0.74)
      ray.scale.set(0.012, 0.082 + 0.075 * Math.sin(i * 2) ** 2, 0.012)
    }
  }
  const second = joint(limbs[1].elbow, 0, -0.348, 0.026)
  if (medic) {
    mesh(second, orb.geometry, energy)
    const bud = new T.OctahedronGeometry()
    for (const hand of [host, second]) {
      for (let i = 0; i < 8; i++) {
        const petal = mesh(hand, bud, line)
        const a = (tau * i) / 8
        petal.position.set(0.088 * Math.cos(a), 0.088 * Math.sin(a), 0)
        petal.scale.set(0.018, 0.036, 0.014)
        petal.rotation.z = a - 1.15
      }
    }
  }
  const marks = joint(body)
  const crown = joint(actor.getObjectByName('head'))
  let palette
  if (fireMode) {
    // The luminous cloak shares the travel mesh, including deformed hems.
    // Shift its palette in the shader so there are no spare CPU colour buffers.
    palette = body.children.find((o) => o.isMesh).material.userData.chakra
    const dark = new T.MeshBasicMaterial({ color: 0x351c1e })
    const seal = new T.TorusGeometry(0.073, 0.009, 8, 46)
    const bead = new T.TorusGeometry(0.014, 0.005, 5, 22, 5.5)
    const s = studio()
    for (const sign of sides) {
      const circle = mesh(marks, seal, dark)
      circle.position.set(0, 0.133, sign * 0.152)
      const inner = mesh(marks, seal, dark)
      inner.position.copy(circle.position)
      inner.scale.setScalar(0.64)
      for (let j = -2; j <= 2; j++) {
        const m = mesh(marks, bead, dark)
        m.position.set(j * 0.048, 0.371 + j * j * 0.014, sign * 0.167)
        m.rotation.z = -0.7
      }
      s.seam(
        marks,
        0x331821,
        [
          [0, 0.209, sign * 0.15],
          [0, 0.335, sign * 0.162],
          [0, 0.426, sign * 0.16],
          [0, 0.542, sign * 0.114],
        ],
        0.009,
      )
      for (const side of sides)
        s.seam(
          marks,
          0x381927,
          [
            [0.078 * side, 0.133, 0.151 * sign],
            [0.133 * side, 0.133, 0.101 * sign],
            [0.18 * side, 0.133, 0],
          ],
          0.008,
        )
      s.lock(
        crown,
        0xffbd29,
        [sign * 0.112, 0.24, 0.002],
        [sign * 0.196, 0.33, -0.02],
        [sign * 0.139, 0.46, -0.08],
        0.048,
        0.034,
      )
      s.lock(
        crown,
        0xffec82,
        [sign * 0.113, 0.262, 0.031],
        [sign * 0.184, 0.328, 0.011],
        [sign * 0.15, 0.416, -0.039],
        0.025,
        0.02,
      )
    }
    s.bake()
  }
  crown.visible = false
  let bright = false,
    elapsed = 0
  const step = (start, end, t) => {
    const v = Math.min(1, Math.max(0, (t - start) / (end - start)))
    return v * v * (3 - 2 * v)
  }
  return (pose, mode) => {
    const { time, gesture } = pose
    elapsed = gesture > 0.01 ? elapsed + pose.dt : 0
    const beat = elapsed % 2.2
    const gather = step(0, 0.54, beat)
    const release = step(0.68, 1.06, beat) * (1 - step(1.26, 1.96, beat))
    const halo = fireMode && mode === 2
    if (halo !== bright) {
      palette.value = Number(halo)
      crown.visible = halo
      bright = halo
    }
    marks.visible = halo
    special.visible = mode > 0
    if (guard) {
      guard.visible = mode === 2
      guard.position.y = 0.042 * Math.sin(time * 2.8)
      guard.rotation.y = 0.081 * Math.sin(time * 1.7)
    }
    if (birds) {
      birds.visible = mode === 1 || gesture > 0.08
      if (birds.visible) fly(time)
    }
    plume.visible = mode > 0 && (!fireMode || halo)
    if (plume.visible) {
      pulse.opacity = (halo ? 0.49 : 0.25) + 0.07 * Math.sin(time * 5.1)
      flicker(time)
    }
    host.visible = gesture > 0.015 || (!fireMode && !itachi && mode === 1)
    second.visible = medic && host.visible
    if (host.visible) {
      host.position.z = medic ? 0.026 : 0.053 + gesture * 0.127
      host.scale.setScalar(
        (0.61 + gesture * (0.48 * gather + 0.42 * release)) * (1 + 0.074 * Math.cos(time * 9)),
      )
      second.scale.copy(host.scale)
      rings.rotation.set(time * 2.34, time * 5, time * 0.8)
      arcs?.(time)
    }
    // Three phases in the local arm frames. Keep the feet in the stance
    // solver while the torso takes the weight of the follow-through.
    if (gesture > 0.001) {
      const [right, left] = limbs
      const aim = (limb, pitch, fold, spread, yaw = 0) => {
        const arm = limb.arm.rotation
        arm.x += (pitch + 1.43) * gesture
        arm.z += (spread - 0.33) * gesture * limb.s
        arm.y += yaw * gesture
        limb.elbow.rotation.x += (0.47 - fold) * gesture
      }
      if (fireMode) {
        aim(right, 0.04 - 0.59 * gather - 0.71 * release, 1.41 - 0.86 * release, 0.62 - 0.43 * release)
        aim(left, -0.9 + 1.32 * release, 0.59, 0.29, -0.44 * (1 - release))
        body.rotation.y += gesture * (0.38 * release - 0.26)
      } else if (medic) {
        aim(right, 0.08 - 1.49 * release, 1.86 - 1.75 * release, 0.34 - 0.15 * release)
        aim(left, -0.57 + 0.69 * release, 1.22 + 0.52 * release, 0.14)
        body.rotation.y += gesture * (0.71 * release - 0.35)
      } else if (itachi) {
        aim(right, -0.24 - 0.95 * release, 1.91 - 0.94 * release, 0.08, 0.25)
        aim(left, -0.13, 1.37 + 0.47 * gather, 0.13, -0.24)
        body.rotation.y += gesture * 0.24 * release
      } else if (id === 'kakashi') {
        aim(right, 0.39 - 0.71 * release, 1.28 - 0.64 * release, 0.38 + 0.28 * release)
        aim(left, -0.76 + 0.67 * release, 0.74, -0.1, -0.51)
        body.rotation.y += gesture * (0.29 - 0.46 * release)
      } else {
        aim(right, 0.43 - 0.52 * gather - 0.54 * release, 1.02 - 0.44 * release, 0.83 - 0.31 * release)
        aim(left, -0.98 + 1.52 * release, 0.34, 0.45)
        body.rotation.y += gesture * (0.57 * release - 0.31)
      }
      body.rotation.x += gesture * (0.072 + release * (medic ? 0.32 : 0.176))
    }
  }
}
