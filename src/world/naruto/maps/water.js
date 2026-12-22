import { riverPatches, riverWindow } from '../../../render/mirror-window.ts'
import { waterView } from '../../../render/water-view.ts'
import { mirrorLens } from '../../../render/mirror.js'
import { onRealmExit } from '../../../shared/realm-life.js'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { geometry, tau } from './build.js'
import { bed, creek, naka } from './waterline.js'
import { creekBed, stream } from './exam-ground.js'
import { eye, random } from './route.js'

export function mirrorLevel({ x, y, z }) {
  const river = Math.abs(x - 100) < 23 && z > -112 && z < 62
  const woods = Math.abs(z - stream(x)) < 19
  const level = river ? naka : creek
  return (!river && !woods) || y < level + 0.04 || y > 16 ? null : level
}

// Both channels share one clipped reflection and one ring buffer.
// Mirroring the player view preserves perspective at water level even as
// the chase camera retracts near railings.
export function reflection(renderer, scene, surfaces, uniforms) {
  const frustum = new T.Frustum()
  const clipFromWorld = new T.Matrix4()
  // The shader uses world-space positions. Include the sum of its three
  // wave amplitudes (0.054 m) and a small rounding margin.
  const channels = surfaces.map(({ geometry }) => {
    geometry.computeBoundingBox()
    return geometry.boundingBox.clone().expandByScalar(0.055)
  })
  // Only fixed workshop batches have stable bounds in scene coordinates.
  // Moving actors and the sky always use the normal mirror camera.
  const batches = []
  scene.traverse((o) => {
    if (o.isInstancedMesh && !o.matrixAutoUpdate && o.boundingSphere && !o.children.length)
      batches.push(o)
  })
  const region = riverWindow()
  const patches = surfaces.map((s) => s.userData.riverPatches)
  const combined = patches.every(Boolean) ? patches.flat() : null
  const hidden = []
  const side = new T.Plane()
  const center = new T.Vector3()
  const sphere = new T.Sphere()
  const target = new T.RenderTarget(640, 360, { type: T.HalfFloatType })
  onRealmExit(() => target.dispose())
  const mirror = new T.PerspectiveCamera()
  const reflectLens = mirrorLens(mirror)
  uniforms.mirrorMap = { value: target.texture }
  uniforms.toMirror = { value: new T.Matrix4() }
  uniforms.mirroring = { value: 0 }
  const cadence = waterView(target, 0.065)
  let lastLevel,
    lastChannels,
    lastImpulse = 0
  const active = (r) => r.w > 0 && uniforms.clock.value - r.z <= 1.88
  function draw(view, time) {
    const level = mirrorLevel(view.position)
    if (level === null || renderer.shadowMap.needsUpdate) {
      uniforms.mirroring.value = 0
      return
    }
    view.updateWorldMatrix(true, false)
    clipFromWorld.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse)
    frustum.setFromProjectionMatrix(clipFromWorld, view.coordinateSystem)
    const visible =
      Number(frustum.intersectsBox(channels[0])) |
      (channels[1] && frustum.intersectsBox(channels[1]) ? 2 : 0)
    if (!visible) {
      // Force a fresh mirror on re-entry, even inside the refresh interval.
      uniforms.mirroring.value = 0
      return
    }
    let impulses = 0
    if (uniforms.rings)
      for (const ring of uniforms.rings.value) if (active(ring)) impulses += ring.w
    const ripples = impulses > 0
    const force =
      !uniforms.mirroring.value ||
      level !== lastLevel ||
      visible !== lastChannels ||
      impulses > lastImpulse
    if (!cadence.due(view, time, force)) return
    lastChannels = visible
    lastImpulse = impulses
    lastLevel = level
    reflectLens(renderer, view, level, uniforms.toMirror.value)
    // A ribbon entirely left or right of clip X=0 cannot sample the
    // opposite side except through distortion. In UV units the shader adds
    // at most .06 * (.214 + 8 * 1.36 * .28) with all eight ripples active.
    // Double for NDC and include filtering and rounding margins.
    const m = uniforms.toMirror.value.elements
    const channel = visible === 1 ? channels[0] : channels[1]
    side.setComponents(m[0], m[4], m[8], m[12])
    const previous = renderer.getRenderTarget()
    uniforms.mirroring.value = 0
    target.scissorTest = false
    try {
      const coverage = visible === 3 ? combined : patches[visible - 1]
      if (coverage) {
        if (!region.fit(target, coverage, frustum, uniforms.toMirror.value, impulses)) return
        if (target.scissorTest)
          for (const obj of batches) {
            if (!obj.visible) continue
            sphere.copy(obj.boundingSphere).applyMatrix4(obj.matrixWorld)
            if (region.outside(sphere)) {
              hidden.push(obj)
              obj.visible = false
            }
          }
      } else if (visible !== 3 && !channel.intersectsPlane(side)) {
        const sign = Math.sign(side.distanceToPoint(channel.getCenter(center)))
        const pad = ripples ? 0.42 : 0.04
        // Keep the original pixel grid. Scissor only fragments beyond the
        // padded sampling range, including those in straddling batches.
        const width = Math.ceil((target.width * (1 + pad)) / 2)
        target.scissor.set(sign < 0 ? 0 : target.width - width, 0, width, target.height)
        target.scissorTest = true
        side
          .setComponents(
            sign * m[0] + pad * m[3],
            sign * m[4] + pad * m[7],
            sign * m[8] + pad * m[11],
            sign * m[12] + pad * m[15],
          )
          .normalize()
        for (const obj of batches) {
          if (!obj.visible) continue
          sphere.copy(obj.boundingSphere).applyMatrix4(obj.matrixWorld)
          if (side.distanceToPoint(sphere.center) < -sphere.radius) {
            hidden.push(obj)
            obj.visible = false
          }
        }
      }
      for (const s of surfaces) {
        if (s.visible) hidden.push(s)
        s.visible = false
      }
      renderer.setRenderTarget(target)
      renderer.render(scene, mirror)
    } finally {
      for (const obj of hidden) obj.visible = true
      hidden.length = 0
      renderer.setRenderTarget(previous)
    }
    uniforms.mirroring.value = 1
  }
  return Object.assign(draw, { configure: cadence.configure, invalidate: cadence.invalidate })
}

function ribbon(b, material, woods) {
  const p = [],
    indices = [],
    uv = [],
    floor = []
  const steps = woods ? 736 : 616,
    width = woods ? 28 : 44
  for (let j = 0; j <= steps; j++)
    for (let i = 0; i <= width; i++) {
      const u = i / width
      const x = woods ? 41 + j * 0.25 : 94 + 12 * u
      const z = woods ? stream(x) + 8.6 * (u - 0.5) : -101 + j * 0.25
      const h = woods ? creekBed(x, z) : bed(x, z)
      const level = woods ? creek : naka
      const k = p.length / 3
      p.push(x, level, z)
      uv.push(level - h, Number(woods))
      if (!woods) floor.push(x, h - 0.067, z)
      if (i && j) {
        const a = k - width - 2,
          d = k - width - 1
        if (woods) indices.push(a, d, k, a, k, k - 1)
        else indices.push(a, k, d, a, k - 1, k)
      }
    }
  if (!woods) {
    const gravel = b.mat.earth.clone()
    gravel.color.setHex(0x9c9c78)
    const coords = []
    for (let i = 0; i < floor.length; i += 3) coords.push(floor[i] * 0.59, floor[i + 2] * 0.59)
    b.mesh(geometry(floor, indices, coords), gravel, false)
  }
  const surface = b.mesh(geometry(p, indices, uv), material, false)
  surface.userData.riverPatches = riverPatches(surface.geometry.getAttribute('position'), width + 1)
  surface.renderOrder = 1
  return surface
}

export function waterways(b, renderer) {
  const rings = Array.from({ length: 8 }, () => new T.Vector4(0, 0, -10, 0))
  const uniforms = {
    clock: b.mat.breeze,
    grain: { value: b.mat.earth.map },
    rings: { value: rings },
    sunlight: { value: b.scene.getObjectByProperty('isDirectionalLight', true).color },
  }
  const surfaces = [ribbon(b, b.mat.plain, false), ribbon(b, b.mat.plain, true)]
  const reflect = reflection(renderer, b.scene, surfaces, uniforms)
  const material = nodes.river({ uniforms, transparent: true, depthWrite: false })
  for (const surface of surfaces) surface.material = material
  const drops = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshBasicNodeMaterial({ color: 0xd4ffff, transparent: true, opacity: 0.79 }),
    96,
  )
  drops.frustumCulled = false
  drops.renderOrder = 2
  b.scene.add(drops)
  const temp = new T.Object3D(),
    rng = random(302)
  const spray = Array.from({ length: 96 }, () => ({
    pos: new T.Vector3(),
    v: new T.Vector3(),
    life: 0,
  }))
  let ring = 0,
    drop = 0,
    wait = 0,
    cut
  function step(dt, pos, motion, revision) {
    const clock = uniforms.clock.value
    const w = motion.water
    if (cut !== revision) {
      for (const d of spray) d.life = 0
      for (const r of rings) r.w = 0
      cut = revision
      reflect.invalidate()
      wait = 0
    }
    wait -= dt
    const speed = Math.hypot(motion.vx, motion.vz)
    if (w?.depth > 0.025 && (w.entry || wait <= 0)) {
      const impact = motion.land > 0.12 || w.entry
      const force = impact ? 1.36 : Math.min(0.82, 0.08 + 0.28 * speed)
      const side = ring % 2 ? 1 : -1
      const x = pos.x + (side * 0.21 * motion.vz) / Math.max(1, speed)
      const z = pos.z - (side * 0.21 * motion.vx) / Math.max(1, speed)
      rings[ring++ % rings.length].set(x, z, clock, force)
      wait = speed > 0.1 ? 0.28 : 0.93
      if (speed > 0.14 || impact)
        for (let i = 0; i < (impact ? 36 : 10); i++) {
          const d = spray[drop++ % spray.length],
            angle = rng() * tau
          const vx = Math.sin(angle),
            vz = Math.cos(angle)
          d.pos.set(x + vx * 0.17, w.level + 0.02, z + vz * 0.17)
          d.v.set(vx * (0.53 + rng()), force * (1.5 + rng() * 1.8), vz * (0.53 + rng()))
          d.life = 0.73
          d.radius = 0.009 + rng() * 0.022
        }
    } else if (w?.damp && !w.depth && wait <= 0) {
      const d = spray[drop++ % spray.length]
      d.pos.set(
        pos.x + (rng() - 0.5) * 0.51,
        pos.y - eye + rng() * w.line,
        pos.z + (rng() - 0.5) * 0.32,
      )
      d.v.set(0, -0.42, 0)
      d.radius = 0.012 * w.damp
      d.life = 0.48
      wait = 0.12 / Math.max(0.1, w.damp)
    }
    drops.count = 0
    for (const d of spray) {
      if (d.life <= 0) continue
      d.life -= dt
      d.v.y -= 9.81 * dt
      d.pos.addScaledVector(d.v, dt)
      if (d.pos.y < (w?.level ?? pos.y - eye)) {
        d.life = 0
        continue
      }
      temp.position.copy(d.pos)
      temp.scale.set(d.radius, d.radius * (1 + 0.51 * Math.abs(d.v.y)), d.radius)
      temp.updateMatrix()
      drops.setMatrixAt(drops.count++, temp.matrix)
    }
    drops.instanceMatrix.needsUpdate = true
  }
  return {
    step,
    configure: reflect.configure,
    reflect: (view) => reflect(view, uniforms.clock.value),
  }
}
