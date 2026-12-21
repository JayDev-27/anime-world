import * as T from 'three'
import { walkers, traffic } from '../maps/footpaths.js'
import { tau } from '../maps/build.js'

const coats = [
  0x30505e, 0x95503d, 0xd38d46, 0x4a6860, 0x474664, 0x994855, 0x647748, 0x59869a, 0x65382c,
]
const sashes = [0xc47833, 0xf1ce99, 0x294244, 0x94292a, 0x7c4832]
const faces = [0xe9ae7f, 0xc18764, 0xedbd92, 0xb57553]
const hair = [0x221a1b, 0x42312e, 0x3b2926, 0x262127, 0x887469]
const signs = [-1, 1]
const cooks = [
  { x: 6.94, z: 17.13, yaw: -1.39 },
  { x: 7.14, z: 19.24, yaw: -1.79 },
]

// Feet follow a stance phase at the negative of walking speed and lift on
// the return. Each pair of shins and thighs meets at a forward-bending knee.
export function stepAt(phase, stride, out) {
  const p = phase % 1
  const swing = Math.max(0, (p - 0.5) * 2)
  const u = swing * swing * (3 - 2 * swing)
  out.z = (0.25 - p + u) * stride
  out.y = 0.085 + 0.12 * Math.sin(Math.PI * swing) ** 2
  return out
}

// Screen-door cross-fade. The simple and detailed bodies use complementary
// thresholds of one pattern, so together they cover each pixel exactly once.
export const dither = `float ditherAt(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n`

// Ease each walker's detail toward its target: inside the full-detail
// radius (with a soft band) and within the nearest-first budget.
export function detailTargets(distances, { full, budget }, out = []) {
  const band = Math.max(3, full * 0.2)
  const order = distances
    .map((d, i) => [d, i])
    .filter(([d]) => d < full)
    .sort((a, b) => a[0] - b[0])
  out.length = distances.length
  out.fill(0)
  for (let k = 0; k < Math.min(budget, order.length); k++) {
    const [d, i] = order[k]
    out[i] = Math.min(1, (full - d) / band)
  }
  return out
}

export function residents(scene, detail, bodies = traffic().bodies) {
  const material = new T.MeshLambertMaterial()
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute float fade; varying float vFade;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade=fade;')
    s.fragmentShader =
      'varying float vFade;\n' +
      dither +
      s.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif(vFade<.999&&ditherAt(gl_FragCoord.xy)>=vFade)discard;',
      )
  }
  const blob = new T.MeshBasicMaterial({
    color: 0x23171a,
    transparent: true,
    opacity: 0.31,
    depthWrite: false,
  })
  const capacity = walkers.length + cooks.length
  const groups = []
  function batch(geometry, n, mat = material) {
    const mesh = new T.InstancedMesh(geometry, mat, capacity * n)
    if (mat === material) {
      mesh.fades = new T.InstancedBufferAttribute(new Float32Array(capacity * n).fill(1), 1)
      mesh.fades.setUsage(T.DynamicDrawUsage)
      mesh.geometry = geometry.clone()
      mesh.geometry.setAttribute('fade', mesh.fades)
      geometry.dispose()
    }
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.receiveShadow = mat === material
    scene.add(mesh)
    groups.push(mesh)
    return mesh
  }
  const round = batch(new T.SphereGeometry(0.5, 12, 9), 32)
  const taper = batch(new T.CylinderGeometry(0.41, 0.5, 1, 12), 32)
  const hat = batch(new T.ConeGeometry(0.5, 1, 18), 1)
  const block = batch(new T.BoxGeometry(), 8)
  const shadow = batch(new T.CircleGeometry(0.5, 15).rotateX(-Math.PI / 2), 1, blob)
  const root = new T.Object3D(),
    local = new T.Object3D(),
    world = new T.Matrix4()
  const up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3(),
    color = new T.Color()
  const foot = {}
  let fade = 1
  function emit(m, tint, w, h, d) {
    local.scale.set(w, h, d)
    local.updateMatrix()
    world.multiplyMatrices(root.matrix, local.matrix)
    m.setMatrixAt(m.count, world)
    if (m.fades) m.fades.array[m.count] = fade
    m.setColorAt(m.count++, color.setHex(tint))
  }
  function shape(m, tint, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    local.position.set(x, y, z)
    local.rotation.set(rx, ry, rz)
    emit(m, tint, w, h, d)
  }
  function bone(tint, x, y, z, X, Y, Z, w) {
    dir.set(X - x, Y - y, Z - z)
    const length = dir.length()
    local.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
    local.quaternion.setFromUnitVectors(up, dir.normalize())
    emit(taper, tint, w, length + 0.028, w)
  }
  function person(at, i, time, camera, speed, speaker, reveal, id) {
    if (speaker && at.clock !== undefined && Math.hypot(at.x - speaker.x, at.z - speaker.z) < 1.9)
      return
    const dist = (camera.x - at.x) ** 2 + (camera.z - at.z) ** 2 + camera.y ** 2
    const { range, features } = step.detail
    if (dist > range ** 2) return
    const near = dist < features ** 2
    const cook = at.clock === undefined
    const cloth = cook ? 0xfff0cf : coats[i % coats.length],
      belt = sashes[i % 5]
    const skin = faces[i % 4],
      ink = hair[i % 5],
      pants = i % 2 ? 0x31333c : 0x3d352d
    const scale = 0.936 + 0.021 * (i % 7)
    root.position.set(at.x, cook ? 0.145 : 0, at.z)
    root.rotation.y = at.yaw
    root.scale.setScalar(scale)
    root.updateMatrix()
    const stride = 1.22 * scale
    const phase = cook ? 0 : ((at.clock * walkers[i].speed) / stride + i * 0.37) % 1
    const wave = Math.sin(time * 2.34 + i)
    const sway = cook ? wave * 0.028 : Math.sin(phase * tau) * 0.022
    const lift = cook ? 0.012 * wave : Math.cos(phase * tau * 2) * -0.022
    const y = 0.89 + lift
    fade = 1
    shape(shadow, 0xffffff, 0, 0.034, 0, 0.67, 0.1, 0.48)
    if (detail && reveal > 0.004) {
      detail.draw(
        at,
        i,
        time,
        speed,
        scale,
        { coat: cloth, skin, hair: ink, belt, cook },
        reveal,
        id,
      )
      if (reveal > 0.996) return
      fade = 1 - reveal
    }
    shape(taper, cloth, sway, y + 0.33, 0, 0.453, 0.48, 0.281, Math.PI, 0, -sway)
    shape(taper, cloth, sway, y - 0.042, -0.008, 0.49, 0.305, 0.34)
    shape(taper, belt, sway, y + 0.088, 0, 0.425, 0.12, 0.32)
    shape(round, skin, sway, y + 0.59, 0.021, 0.156, 0.236, 0.152)
    shape(round, skin, sway, y + 0.756, 0.03, 0.272, 0.345, 0.286, 0.08)
    shape(round, cloth, sway, y + 0.465, 0, 0.47, 0.126, 0.266)
    shape(round, ink, sway, y + 0.811, -0.019, 0.304, 0.325, 0.309)
    if (cook) {
      shape(taper, cloth, sway, y + 0.872, -0.007, 0.33, 0.106, 0.336)
      shape(round, cloth, sway, y + 0.918, -0.023, 0.301, 0.162, 0.326)
      for (const s of signs)
        shape(
          block,
          i % 2 ? 0x364359 : 0x83503c,
          sway + s * 0.125,
          y + 0.482,
          0.132,
          0.034,
          0.166,
          0.029,
          0,
          0,
          -0.163 * s,
        )
      shape(block, i % 2 ? 0x364359 : 0x83503c, sway, y + 0.14, 0.151, 0.329, 0.599, 0.028, 0.022)
    } else if (i % 3 === 1) {
      shape(round, ink, sway, y + 0.95, -0.118, 0.179, 0.168, 0.181)
      shape(taper, belt, sway, y + 0.906, -0.106, 0.16, 0.041, 0.162)
    } else if (i % 3 === 2) {
      shape(hat, 0xd6a059, sway, y + 0.94, 0, 0.633, 0.219, 0.633)
      shape(taper, 0xae713c, sway, y + 0.822, 0, 0.637, 0.025, 0.637)
    }
    for (const s of signs) {
      if (near) {
        shape(round, skin, sway + s * 0.133, y + 0.743, 0.02, 0.049, 0.084, 0.047)
        shape(round, 0x291b1c, sway + s * 0.052, y + 0.752, 0.161, 0.036, 0.017, 0.013)
        shape(
          round,
          ink,
          sway + s * 0.055,
          y + 0.784,
          0.155,
          0.068,
          0.012,
          0.016,
          0,
          s * 0.31,
          s * 0.12,
        )
        shape(
          round,
          ink,
          sway + s * 0.116,
          y + 0.835,
          0.082,
          0.057,
          0.167,
          0.076,
          -0.41,
          0,
          0.32 * s,
        )
        bone(
          cook ? 0xbba586 : 0xffdcab,
          sway + s * 0.107,
          y + 0.561,
          0.056,
          sway - s * 0.024,
          y + 0.34,
          0.149,
          0.039,
        )
      }
      if (!cook) {
        stepAt(phase + (s > 0 ? 0.5 : 0), 1.22, foot)
        const dy = y - foot.y
        const h = Math.hypot(dy, foot.z)
        const bend = Math.sqrt(Math.max(0, 0.436 ** 2 - h * h * 0.25))
        const kneeY = (y + foot.y) * 0.5 + (bend * foot.z) / h
        const kneeZ = foot.z * 0.5 + (bend * dy) / h
        const x = s * 0.109
        bone(pants, x + sway, y, 0, x, kneeY, kneeZ, 0.199)
        bone(pants, x, kneeY + 0.048, kneeZ, x, foot.y, foot.z, 0.146)
        shape(round, 0x312620, x, foot.y - 0.017, foot.z + 0.046, 0.155, 0.14, 0.289)
        if (near) shape(taper, 0xa69c80, x, foot.y + 0.107, foot.z + 0.021, 0.145, 0.111, 0.139)
      }
      const swing = cook ? 0.155 + 0.066 * wave : -foot.z * 0.67
      const elbowX = s * 0.26 + sway
      const handX = cook ? s * 0.145 + 0.068 * wave : elbowX
      const wrist = cook
        ? y + 0.351 + 0.07 * Math.sin(4 * time + i + s)
        : y - 0.044 + 0.115 * Math.abs(swing)
      const reach = cook ? 0.481 + 0.062 * Math.sin(time * 3 + i + s) : swing * 1.55 + 0.048
      const elbowY = y + 0.211 + 0.067 * Math.abs(swing)
      bone(cloth, sway + s * 0.149, y + 0.474, 0, elbowX, elbowY, swing, 0.184)
      bone(cloth, elbowX, elbowY + 0.038, swing, handX, wrist, reach, 0.137)
      shape(round, skin, handX, wrist, reach, 0.105, 0.151, 0.12)
      if (cook && s === 1)
        bone(
          0x764325,
          handX,
          wrist + 0.166,
          reach - 0.065,
          handX - 0.08,
          wrist - 0.047,
          reach + 0.185,
          0.027,
        )
    }
    if (near) {
      shape(round, skin, sway, y + 0.714, 0.167, 0.041, 0.056, 0.044)
      shape(round, 0x934c41, sway, y + 0.67, 0.148, 0.063, 0.012, 0.012)
      if (!cook && i % 3 === 0) {
        shape(block, 0x7d4f2e, sway, y + 0.293, -0.22, 0.401, 0.472, 0.217)
        for (const s of signs)
          shape(block, belt, sway + s * 0.128, y + 0.293, -0.22, 0.034, 0.481, 0.236)
      }
    }
  }
  const blend = new Float32Array(walkers.length + cooks.length)
  const distances = []
  const targets = []
  let previous = 0
  function step(time, camera, speaker, visible) {
    const dt = Math.min(0.1, Math.max(0, time - previous))
    previous = time
    detail?.reset()
    for (const m of groups) m.count = 0
    const all = walkers.length + cooks.length
    distances.length = all
    for (let i = 0; i < all; i++) {
      const at = i < walkers.length ? bodies[i] : cooks[i - walkers.length]
      distances[i] = Math.hypot(camera.x - at.x, camera.z - at.z, camera.y)
    }
    detailTargets(distances, step.detail, targets)
    // Ease over roughly half a second so budget swaps never snap.
    const ease = 1 - Math.exp(-dt * 7)
    for (let i = 0; i < all; i++) {
      blend[i] += (targets[i] - blend[i]) * ease
      if (Math.abs(targets[i] - blend[i]) < 0.004) blend[i] = targets[i]
    }
    for (let i = 0; i < walkers.length; i++) {
      const path = walkers[i]
      if (Math.abs(camera.x - path.x) < step.detail.range + 2 && (!visible || visible(bodies[i])))
        person(bodies[i], i, time, camera, bodies[i].speed, speaker, blend[i], i)
    }
    for (let i = 0; i < cooks.length; i++) {
      if (visible && !visible(cooks[i])) continue
      const k = walkers.length + i
      person(cooks[i], i, time, camera, 0, speaker, blend[k], k)
    }
    detail?.release()
    for (const m of groups) {
      m.visible = m.count > 0
      if (!m.visible) continue
      m.instanceMatrix.needsUpdate = true
      m.instanceColor.needsUpdate = true
      if (m.fades) m.fades.needsUpdate = true
    }
  }
  step.detail = { full: 32, budget: 16, features: 48, range: 90 }
  return step
}
