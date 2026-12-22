import * as T from 'three/webgpu'
import {
  abs,
  cameraPosition,
  dot,
  float,
  Fn,
  fract,
  max,
  min,
  mix,
  normalize,
  positionWorld,
  select,
  smoothstep,
  step,
  uniform,
  vec3,
} from 'three/tsl'
import { foley } from './sound.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { onRealmExit } from './realm-life.js'

// Every enterable building shares these doors. A realm supplies the frame of
// the opening; the leaves, the room behind them and the walk through live here.
//
// A spec is { x, y, z, dx, dz, w, h, style, paint, trim, metal, slide, step }
// with (dx, dz) pointing out of the building and y at the foot of the opening.

const ease = (t) => {
  const k = Math.max(0, Math.min(1, t))
  return k * k * (3 - 2 * k)
}
const deep = 0.055

function tinted(geometry, color) {
  const c = new T.Color(color),
    n = geometry.attributes.position.count
  const data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) c.toArray(data, i * 3)
  geometry.setAttribute('color', new T.BufferAttribute(data, 3))
  return geometry
}

// One leaf, measured from its outer edge toward the meeting stile.
export function leafGeometry({ w, h, style, paint, trim, metal }, side = -1) {
  const width = w / 2 - 0.006
  const parts = []
  const box = (color, u, y, z, a, b, c) =>
    parts.push(tinted(new T.BoxGeometry(a, b, c).translate(u, y, z), color))
  const knob = (u, y, z, r) =>
    parts.push(tinted(new T.SphereGeometry(r, 12, 8).toNonIndexed().translate(u, y, z), metal))
  const mid = width / 2
  const rail = Math.min(0.11, width * 0.12)
  if (style === 'lattice') {
    box(trim, mid, h * 0.66, 0, width - rail, h * 0.6, 0.022)
    box(paint, mid, h * 0.17, 0, width, h * 0.34, deep)
    box(paint, mid, h - rail / 2, 0, width, rail, deep)
    for (const u of [rail / 2, width - rail / 2]) box(paint, u, h / 2, 0, rail, h, deep)
    for (let i = 1; i < 5; i++) box(paint, (width * i) / 5, h * 0.65, 0.012, 0.028, h * 0.62, 0.036)
    for (let i = 1; i < 4; i++) box(paint, mid, h * (0.34 + i * 0.155), 0.012, width, 0.028, 0.036)
    box(metal, width - rail * 1.4, h * 0.45, deep / 2 + 0.008, 0.05, 0.2, 0.016)
  } else if (style === 'slat') {
    box(trim, mid, h / 2, -0.012, width, h, 0.03)
    const n = Math.max(4, Math.round(width / 0.2))
    for (let i = 0; i < n; i++)
      box(paint, (width * (i + 0.5)) / n, h / 2, 0.02, (width / n) * 0.76, h, 0.045)
    for (const y of [0.08, 0.5, 0.92]) box(trim, mid, h * y, 0.03, width, 0.07, 0.05)
    box(metal, width - 0.09, h * 0.5, 0.066, 0.05, 0.22, 0.02)
  } else if (style === 'glazed') {
    // Matches the canal houses: a painted leaf with a tall dark pane.
    box(paint, mid, h / 2, 0, width, h, deep)
    for (const z of [-1, 1]) {
      box(trim, mid, h * 0.69, z * 0.036, width * 0.83, h * 0.45, 0.02)
      knob(width - 0.09, h * 0.42, z * 0.075, 0.065)
    }
  } else {
    box(paint, mid, h / 2, 0, width, h, deep)
    const planks = style === 'studded' ? 4 : 0
    for (let i = 1; i < planks; i++) box(trim, (width * i) / planks, h / 2, 0.02, 0.014, h, 0.03)
    if (style === 'studded')
      for (const y of [0.14, 0.5, 0.86]) {
        box(metal, mid, h * y, 0.03, width * 0.94, 0.09, 0.022)
        for (let i = 0; i < 4; i++) knob(width * (0.15 + i * 0.233), h * y, 0.045, 0.024)
      }
    else
      for (const [y, size] of [
        [0.24, 0.3],
        [0.7, 0.42],
      ]) {
        // Raised mouldings around each sunk panel.
        const a = width * 0.62,
          b = h * size
        box(trim, mid, h * y, 0.022, a, b, 0.018)
        for (const s of [-1, 1]) {
          box(paint, mid + (s * a) / 2, h * y, 0.034, 0.035, b + 0.035, 0.028)
          box(paint, mid, h * y + (s * b) / 2, 0.034, a, 0.035, 0.028)
        }
      }
    for (const z of [-1, 1]) knob(width - 0.085, h * 0.44, z * 0.066, 0.036)
  }
  const flat = parts.map((g) => (g.index ? g.toNonIndexed() : g))
  const merged = mergeGeometries(flat)
  for (const g of new Set([...parts, ...flat])) g.dispose()
  if (side > 0) {
    // Mirror the right leaf and restore its winding.
    merged.scale(-1, 1, 1)
    for (const { array, itemSize } of Object.values(merged.attributes))
      for (let i = 0; i < array.length; i += itemSize * 3)
        for (let k = 0; k < itemSize; k++) {
          const swap = array[i + itemSize + k]
          array[i + itemSize + k] = array[i + itemSize * 2 + k]
          array[i + itemSize * 2 + k] = swap
        }
  }
  return merged
}

// Trace the view ray through a box behind the opening. The room has real
// parallax from any angle without cutting a hole in the merged facade.
function hall({ w, h, dx, dz, x, y, z }) {
  const material = new T.MeshBasicNodeMaterial()
  const right = uniform(new T.Vector3(dz, 0, -dx)),
    inward = uniform(new T.Vector3(-dx, 0, -dz)),
    base = uniform(new T.Vector3(x, y, z))
  const half = float(w * 0.5 + 0.9),
    top = float(h + 0.35),
    depth = float(4.4)
  material.colorNode = Fn(() => {
    const p = positionWorld.sub(base)
    const ray = normalize(positionWorld.sub(cameraPosition))
    const u = dot(p, right),
      v = p.y
    const a = dot(ray, right),
      b = ray.y,
      n = max(dot(ray, inward), 0.001)
    const side = select(a.greaterThan(0), half, half.negate())
    const lid = select(b.greaterThan(0), top, float(0))
    const tu = side.sub(u).div(select(abs(a).lessThan(0.0001), float(0.0001), a))
    const tv = lid.sub(v).div(select(abs(b).lessThan(0.0001), float(0.0001), b))
    const tn = depth.div(n)
    const t = min(min(tu, tv), tn).toVar()
    const U = u.add(a.mul(t)),
      V = v.add(b.mul(t)),
      N = n.mul(t)
    const seam = smoothstep(
      0.02,
      0.05,
      abs(fract(U.mul(2.6)).sub(0.5))
        .mul(2)
        .oneMinus(),
    )
    const boards = mix(vec3(0.1, 0.05, 0.028), vec3(0.36, 0.19, 0.095), seam)
    const wall = mix(vec3(0.2, 0.1, 0.055), vec3(0.62, 0.42, 0.24), smoothstep(0, 0.12, V.sub(0.8)))
    const post = smoothstep(0.46, 0.48, abs(fract(N.mul(0.72)).sub(0.5)))
    const wing = mix(wall, vec3(0.17, 0.08, 0.045), post)
    const beams = mix(vec3(0.16, 0.085, 0.05), vec3(0.3, 0.17, 0.09), step(0.4, fract(N.mul(1.3))))
    const back = tn.lessThanEqual(min(tu, tv))
    const flat = tv.lessThan(tu)
    const tone = select(back, wall, select(flat, select(b.greaterThan(0), beams, boards), wing))
    // A hanging lamp halfway down the room lights whatever the ray reached.
    const lamp = vec3(U, V.sub(top.mul(0.72)), N.sub(2.3))
    const glow = float(1.5).div(dot(lamp, lamp).mul(0.42).add(0.72))
    return tone.mul(vec3(1.18, 0.93, 0.66)).mul(glow)
  })()
  return material
}

function hanging(spec) {
  const group = new T.Group()
  group.position.set(spec.x, spec.y, spec.z)
  group.rotation.y = Math.atan2(spec.dx, spec.dz)
  const inside = hall(spec)
  const opening = new T.Mesh(
    new T.PlaneGeometry(spec.w, spec.h).translate(0, spec.h / 2, 0),
    inside,
  )
  const wood = new T.MeshLambertNodeMaterial({ vertexColors: true })
  const frame = []
  const edge = (u, y, a, b) =>
    frame.push(tinted(new T.BoxGeometry(a, b, 0.17).translate(u, y, 0.03), spec.trim))
  for (const s of [-1, 1]) edge(s * (spec.w / 2 + 0.045), spec.h / 2, 0.09, spec.h + 0.09)
  edge(0, spec.h + 0.045, spec.w + 0.18, 0.09)
  const casing = new T.Mesh(mergeGeometries(frame), wood)
  for (const g of frame) g.dispose()
  const leaves = [-1, 1].map((s) => {
    const pivot = new T.Group()
    pivot.position.set((s * spec.w) / 2, 0, spec.slide ? 0.115 : 0.07)
    const leaf = new T.Mesh(leafGeometry(spec, s), wood)
    leaf.castShadow = leaf.receiveShadow = true
    pivot.add(leaf)
    group.add(pivot)
    return { s, pivot, leaf }
  })
  group.add(opening, casing)
  function set(k) {
    const t = ease(k)
    for (const { s, pivot } of leaves)
      if (spec.slide) pivot.position.x = s * (spec.w / 2 + t * (spec.w / 2 - 0.06))
      else pivot.rotation.y = s * t * 1.86
  }
  set(0)
  return {
    group,
    set,
    dispose() {
      group.removeFromParent()
      opening.geometry.dispose()
      casing.geometry.dispose()
      for (const { leaf } of leaves) leaf.geometry.dispose()
      inside.dispose()
      wood.dispose()
    },
  }
}

function curtain() {
  const shade = document.createElement('div')
  shade.className = 'threshold-veil'
  shade.setAttribute('aria-hidden', 'true')
  Object.assign(shade.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '4',
    opacity: '0',
    pointerEvents: 'none',
    transition: 'opacity .26s ease',
    background: 'radial-gradient(ellipse at 50% 46%, #4a2b16 0%, #1c0f0a 55%, #0a0606 100%)',
  })
  document.body.append(shade)
  onRealmExit(() => shade.remove())
  return (shut) => (shade.style.opacity = shut ? '1' : '0')
}

// Climb a raised sill over the last steps to the door.
const climb = (spec, d) => (spec.rise ?? 0) * ease((1.75 - d) / 0.95)
const pace = 2.3,
  approach = 1.3,
  within = -0.5
// Plan the walk separately from the scene so it can be tested.
export function walkThrough(spec, from) {
  const at = (d) => ({ x: spec.x + spec.dx * d, z: spec.z + spec.dz * d })
  const mark = at(approach),
    end = at(within)
  const gap = Math.hypot(mark.x - from.x, mark.z - from.z)
  const lead = Math.max(0.12, gap / (gap > 3.5 ? 6 : pace))
  const pause = 0.34,
    through = (approach - within) / pace
  const total = lead + pause + through
  return {
    total,
    at(time) {
      const k = Math.min(1, time / lead),
        go = Math.max(0, Math.min(1, (time - lead - pause) / through))
      return {
        x: from.x + (mark.x - from.x) * k + (end.x - mark.x) * go,
        z: from.z + (mark.z - from.z) * k + (end.z - mark.z) * go,
        yaw:
          k < 1 && gap > 0.25
            ? Math.atan2(mark.x - from.x, mark.z - from.z)
            : Math.atan2(-spec.dx, -spec.dz),
        open: Math.max(0, Math.min(1, (time - lead + 0.12) / 0.55)),
        // The view settles behind the traveler, square to the door.
        look: Math.atan2(spec.dx, spec.dz),
        near: 1 - go,
        ground: spec.y - (spec.rise ?? 0),
        rise: climb(spec, k < 1 ? approach + (1 - k) * gap : approach + (within - approach) * go),
        veil: go > 0.36,
        done: time >= total,
      }
    },
  }
}
export function walkOut(spec) {
  // Clear any front steps or porch before handing control back.
  const clear = spec.clear ?? approach
  const total = (clear - within) / pace
  return {
    total,
    at(time) {
      const k = Math.min(1, time / total),
        d = within + (clear - within) * k
      return {
        x: spec.x + spec.dx * d,
        z: spec.z + spec.dz * d,
        yaw: Math.atan2(spec.dx, spec.dz),
        near: k,
        ground: spec.y - (spec.rise ?? 0),
        rise: climb(spec, d),
        done: k === 1,
      }
    },
  }
}

// Owns one crossing at a time. `swap` changes between street and room behind
// the veil. The door shuts by itself once the traveler has walked away.
export function doorsteps(scene, { shown = () => {} } = {}) {
  const veil = curtain()
  let door = null,
    job = null,
    openness = 0,
    hold = 0
  // Let the new scene draw a few frames before the veil lifts.
  const reveal = () => (hold = 0.14)
  function hang(spec) {
    drop()
    door = hanging(spec)
    door.id = spec.id
    shown(spec.id, true)
    openness = 0
    scene.add(door.group)
  }
  function drop() {
    if (!door) return
    door.dispose()
    shown(door.id, false)
    door = null
  }
  onRealmExit(drop)
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  return {
    get busy() {
      return !!job
    },
    cancel() {
      job = null
      hold = 0
      veil(false)
      drop()
    },
    enter(spec, from, swap) {
      if (job) return
      if (!spec || still()) {
        veil(true)
        job = { wait: 0.26, swap }
        return
      }
      hang(spec)
      foley('door')
      job = { path: walkThrough(spec, from), time: 0, swap, spec }
    },
    leave(spec, swap) {
      if (job) return
      veil(true)
      job = { wait: 0.26, swap, out: spec && !still() ? spec : null }
    },
    // The camera may look along the walk even where collision is solid.
    passage(x, z) {
      const spec = job?.spec
      if (!spec) return false
      const u = x - spec.x,
        v = z - spec.z,
        d = u * spec.dx + v * spec.dz
      return d > -0.8 && d < 2.8 && Math.abs(u * spec.dz - v * spec.dx) < spec.w / 2 + 0.3
    },
    step(dt) {
      if (hold > 0 && (hold -= Math.min(dt, 0.05)) <= 0) veil(false)
      if (door && !job) {
        openness = Math.max(0, openness - dt / 0.6)
        door.set(openness)
        if (!openness) drop()
      }
      if (!job) return null
      if (job.wait !== undefined) {
        job.wait -= dt
        if (job.wait > 0) return null
        const { swap, out } = job
        job = null
        swap()
        reveal()
        if (!out) return null
        hang(out)
        door.set((openness = 1))
        job = { path: walkOut(out), time: 0, spec: out }
        return job.path.at(0)
      }
      const now = job.path.at((job.time += dt))
      if (now.open !== undefined) door.set((openness = now.open))
      if (now.veil) veil(true)
      if (!now.done) return now
      const { swap } = job
      job = null
      if (swap) {
        swap()
        drop()
        reveal()
        return null
      }
      return now
    },
  }
}

// Shut doors for facades that only paint a dark arch. The one in use hides
// while its moving copy takes over.
export function closedDoors(scene, specs) {
  const kinds = new Map()
  for (const spec of specs) {
    const key = [spec.style, spec.w, spec.h, spec.paint, spec.trim].join()
    kinds.set(key, [...(kinds.get(key) ?? []), spec])
  }
  const material = new T.MeshLambertNodeMaterial({ vertexColors: true })
  const pose = new T.Object3D()
  const slots = new Map()
  const hidden = new T.Matrix4().makeScale(0, 0, 0)
  for (const list of kinds.values())
    for (const s of [-1, 1]) {
      const mesh = new T.InstancedMesh(leafGeometry(list[0], s), material, list.length)
      list.forEach((spec, i) => {
        pose.rotation.y = Math.atan2(spec.dx, spec.dz)
        pose.position.set(
          spec.x + (spec.dz * s * spec.w) / 2 + spec.dx * 0.07,
          spec.y,
          spec.z - (spec.dx * s * spec.w) / 2 + spec.dz * 0.07,
        )
        pose.updateMatrix()
        mesh.setMatrixAt(i, pose.matrix)
        slots.set(spec.id, [
          ...(slots.get(spec.id) ?? []),
          { mesh, i, matrix: pose.matrix.clone() },
        ])
      })
      mesh.receiveShadow = true
      mesh.computeBoundingSphere()
      scene.add(mesh)
    }
  return (id, visible) => {
    for (const { mesh, i, matrix } of slots.get(id) ?? []) {
      mesh.setMatrixAt(i, visible ? matrix : hidden)
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
