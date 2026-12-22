import * as T from 'three/webgpu'
import {
  abs,
  cameraPosition,
  dot,
  float,
  floor,
  Fn,
  fract,
  max,
  min,
  mix,
  normalize,
  positionWorld,
  select,
  sin,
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

// Trace the view ray through a furnished room behind the opening so the
// doorway shows real 3D parallax depth and props without cutting the facade.
function hall({ w, h, dx, dz, x, y, z }) {
  const material = new T.MeshBasicNodeMaterial()
  const right = uniform(new T.Vector3(dz, 0, -dx)),
    inward = uniform(new T.Vector3(-dx, 0, -dz)),
    base = uniform(new T.Vector3(x, y, z))
  const halfNum = w * 0.5 + 1.25
  const topNum = h + 0.55
  const depthNum = 5.4
  const cHalfNum = Math.min(halfNum - 0.68, 1.38)
  const half = float(halfNum),
    top = float(topNum),
    depth = float(depthNum)
  material.colorNode = Fn(() => {
    const p = positionWorld.sub(base)
    const ray = normalize(positionWorld.sub(cameraPosition))
    const u = dot(p, right),
      v = p.y
    const a = dot(ray, right),
      b = ray.y,
      n = max(dot(ray, inward), 0.001)
    const ia = float(1).div(select(abs(a).lessThan(0.0001), float(0.0001), a))
    const ib = float(1).div(select(abs(b).lessThan(0.0001), float(0.0001), b))
    const inw = float(1).div(n)

    // Intersect room shell planes first.
    const side = select(a.greaterThan(0), half, half.negate())
    const lid = select(b.greaterThan(0), top, float(0))
    const tu = side.sub(u).mul(ia)
    const tv = lid.sub(v).mul(ib)
    const tn = depth.mul(inw)
    const bestT = min(min(tu, tv), tn).toVar()
    const U = u.add(a.mul(bestT)),
      V = v.add(b.mul(bestT)),
      N = n.mul(bestT)

    // Floor planks + woven teal & gold runner rug leading to the counter.
    const plankSeam = smoothstep(
      0.025,
      0.06,
      abs(fract(U.mul(2.5)).sub(0.5))
        .mul(2)
        .oneMinus(),
    )
    const plankVar = fract(sin(floor(U.mul(2.5)).mul(17.3).add(0.7)).mul(437.5)).mul(0.06)
    const boards = mix(vec3(0.09, 0.048, 0.026), vec3(0.32, 0.175, 0.09), plankSeam).add(plankVar)
    const rugEdgeU = abs(U)
    const onRug = step(rugEdgeU, float(0.68)).mul(step(0.32, N)).mul(step(N, float(2.58)))
    const rugBorder = max(
      step(0.57, rugEdgeU),
      max(step(N, float(0.46)), step(2.44, N)),
    )
    const rugTone = mix(vec3(0.11, 0.34, 0.35), vec3(0.76, 0.57, 0.24), rugBorder)
    const rugPattern = step(0.46, abs(fract(N.mul(2.2)).sub(0.5))).mul(step(rugEdgeU, float(0.48)))
    const floorCol = mix(
      boards,
      mix(rugTone, vec3(0.74, 0.58, 0.28), rugPattern.mul(0.5)),
      onRug,
    )
    // Grounded ambient shadows beneath counter and side crates.
    const shCounter = smoothstep(0.48, 0.0, max(float(0), float(2.6).sub(N))).mul(
      smoothstep(cHalfNum + 0.35, cHalfNum - 0.1, abs(U)),
    )
    const shLeft = smoothstep(0.55, 0.0, max(float(0), abs(U.add(1.32)).sub(0.42))).mul(
      smoothstep(0.55, 0.0, max(float(0), abs(N.sub(2.2)).sub(0.38))),
    )
    const shRight = smoothstep(0.55, 0.0, max(float(0), abs(U.sub(1.36)).sub(0.42))).mul(
      smoothstep(0.55, 0.0, max(float(0), abs(N.sub(2.12)).sub(0.38))),
    )
    const floorAO = float(1).sub(max(shCounter, max(shLeft, shRight)).mul(0.52))
    const floorFinal = floorCol.mul(floorAO)

    // Back wall: dark wainscot, stocked multi-colored shelves, framed nautical chart.
    const dado = smoothstep(0.9, 0.98, V)
    const plaster = vec3(0.56, 0.41, 0.27)
    const wainscot = mix(
      vec3(0.16, 0.085, 0.048),
      vec3(0.24, 0.13, 0.072),
      smoothstep(0.1, 0.22, abs(fract(U.mul(3.2)).sub(0.5))),
    )
    const backBase = mix(wainscot, plaster, dado)
    // Shelving grid on left & right of center chart.
    const inShelfZone = step(0.76, abs(U)).mul(step(1.04, V)).mul(step(V, float(2.46)))
    const shelfBoard = step(0.42, abs(fract(V.mul(2.1)).sub(0.5)))
    const cellX = floor(U.mul(4.5)),
      cellY = floor(V.mul(2.1))
    const hVal = fract(sin(cellX.mul(12.98).add(cellY.mul(78.23))).mul(4375.5))
    const itemFill = step(fract(V.mul(2.1)), float(0.45).add(hVal.mul(0.36))).mul(
      step(0.08, fract(U.mul(4.5))),
    )
    const itemCol = mix(
      mix(vec3(0.15, 0.38, 0.39), vec3(0.68, 0.31, 0.22), step(0.33, hVal)),
      vec3(0.78, 0.62, 0.34),
      step(0.66, hVal),
    )
    const shelfCell = mix(vec3(0.11, 0.06, 0.036), itemCol, itemFill)
    const shelfContent = mix(shelfCell, vec3(0.28, 0.15, 0.078), shelfBoard)
    const backShelved = mix(backBase, shelfContent, inShelfZone)
    // Framed nautical chart centered above the counter.
    const inFrame = step(abs(U), float(0.64)).mul(step(1.36, V)).mul(step(V, float(2.36)))
    const inCanvas = step(abs(U), float(0.56)).mul(step(1.44, V)).mul(step(V, float(2.28)))
    const waveLine = smoothstep(0.03, 0.0, abs(V.sub(1.86).sub(sin(U.mul(5.2)).mul(0.09))))
    const island = step(lengthCheck(U, V), float(0.16))
    const parchment = mix(
      mix(vec3(0.76, 0.66, 0.46), vec3(0.24, 0.39, 0.49), waveLine.mul(0.75)),
      vec3(0.48, 0.38, 0.24),
      island.mul(0.55),
    )
    const chartCol = mix(vec3(0.19, 0.1, 0.055), parchment, inCanvas)
    const backFinal = mix(backShelved, chartCol, inFrame)

    // Side walls: dark wainscot, timber structural posts, shelving hints.
    const post = smoothstep(0.45, 0.485, abs(fract(N.mul(0.72)).sub(0.5)))
    const sideDado = mix(vec3(0.15, 0.08, 0.044), vec3(0.48, 0.34, 0.22), dado)
    const sideShelf = step(1.22, V).mul(step(V, float(2.2))).mul(step(0.44, abs(fract(V.mul(2.0)).sub(0.5))))
    const sideFinal = mix(mix(sideDado, vec3(0.22, 0.115, 0.06), sideShelf), vec3(0.13, 0.065, 0.036), post)

    // Ceiling: dark plank bays and deep timber rafters.
    const beamMask = step(0.42, fract(N.mul(1.1)))
    const ceilFinal = mix(vec3(0.12, 0.065, 0.036), vec3(0.26, 0.145, 0.075), beamMask)

    const backHit = tn.lessThanEqual(min(tu, tv))
    const flatHit = tv.lessThan(tu)
    const col = select(backHit, backFinal, select(flatHit, select(b.greaterThan(0), ceilFinal, floorFinal), sideFinal)).toVar()
    const hitU = U.toVar(),
      hitV = V.toVar(),
      hitN = N.toVar()
    const isEmissive = float(0).toVar()

    // Helper: analytical ray-AABB test against an interior prop box.
    const prop = (x0, x1, y0, y1, z0, z1, shadeFn, emit = 0) => {
      const tx1 = float(x0).sub(u).mul(ia),
        tx2 = float(x1).sub(u).mul(ia)
      const ty1 = float(y0).sub(v).mul(ib),
        ty2 = float(y1).sub(v).mul(ib)
      const tz1 = float(z0).mul(inw),
        tz2 = float(z1).mul(inw)
      const tMinX = min(tx1, tx2),
        tMaxX = max(tx1, tx2)
      const tMinY = min(ty1, ty2),
        tMaxY = max(ty1, ty2)
      const tMinZ = min(tz1, tz2),
        tMaxZ = max(tz1, tz2)
      const tEnter = max(max(tMinX, tMinY), tMinZ)
      const tExit = min(min(tMaxX, tMaxY), tMaxZ)
      const valid = tExit.greaterThanEqual(max(tEnter, float(0.001))).and(tEnter.lessThan(bestT))
      const hx = u.add(a.mul(tEnter)),
        hy = v.add(b.mul(tEnter)),
        hz = n.mul(tEnter)
      const isTop = tMinY.greaterThanEqual(max(tMinX, tMinZ))
      const isSide = tMinX.greaterThanEqual(max(tMinY, tMinZ))
      const pc = shadeFn(hx, hy, hz, isTop, isSide)
      bestT.assign(select(valid, tEnter, bestT))
      col.assign(select(valid, pc, col))
      hitU.assign(select(valid, hx, hitU))
      hitV.assign(select(valid, hy, hitV))
      hitN.assign(select(valid, hz, hitN))
      isEmissive.assign(select(valid, float(emit), isEmissive))
    }

    // Center shop counter (walnut & teal paneled front, warm honey oak top).
    prop(-cHalfNum, cHalfNum, 0, 0.96, 2.6, 3.4, (hx, hy, _hz, isTop) => {
      const topCap = step(0.86, hy)
      const panelEdge = max(
        step(0.41, abs(fract(hx.mul(1.45)).sub(0.5))),
        max(step(hy, float(0.14)), step(0.76, hy)),
      )
      const trimBand = max(
        step(0.79, hy).mul(step(hy, float(0.84))),
        step(0.08, hy).mul(step(hy, float(0.13))),
      )
      const frontTone = mix(
        mix(vec3(0.14, 0.34, 0.34), vec3(0.24, 0.125, 0.068), panelEdge),
        vec3(0.72, 0.54, 0.24),
        trimBand,
      )
      const oakTop = mix(vec3(0.52, 0.33, 0.17), vec3(0.62, 0.4, 0.22), fract(hx.mul(3.0)))
      return select(isTop, oakTop, mix(frontTone, oakTop, topCap))
    })

    // Folded cloth / ledger stack on the left side of the counter.
    prop(-0.92, -0.34, 0.96, 1.24, 2.8, 3.22, (_hx, hy, _hz, isTop) =>
      select(
        isTop,
        vec3(0.84, 0.75, 0.56),
        mix(vec3(0.17, 0.42, 0.41), vec3(0.76, 0.44, 0.28), step(1.1, hy)),
      ),
    )

    // Glowing brass counter lantern.
    prop(0.22, 0.48, 0.96, 1.4, 2.88, 3.14, (_hx, hy) =>
      mix(vec3(0.2, 0.13, 0.07), vec3(1.0, 0.84, 0.48), step(1.04, hy).mul(step(hy, float(1.3)))),
      0.82,
    )

    // Supply bottle/jar pair on the right side of the counter.
    prop(0.64, 0.82, 0.96, 1.32, 2.94, 3.12, () => vec3(0.18, 0.48, 0.38))

    // Left crate & stacked parcel framing the left edge of the doorway.
    prop(-1.72, -0.92, 0, 0.74, 1.85, 2.58, (hx, hy) => {
      const slat = step(0.42, abs(fract(hy.mul(4.5)).sub(0.5)))
      const edge = step(0.32, abs(hx.add(1.32)))
      return mix(vec3(0.46, 0.29, 0.15), vec3(0.2, 0.11, 0.058), max(slat, edge))
    })
    prop(-1.58, -1.04, 0.74, 1.22, 1.98, 2.48, () => vec3(0.56, 0.36, 0.19))

    // Right crate & cargo box framing the right edge of the doorway.
    prop(0.96, 1.78, 0, 0.84, 1.75, 2.52, (_hx, hy) => {
      const strap = max(step(0.14, hy).mul(step(hy, float(0.2))), step(0.64, hy).mul(step(hy, float(0.7))))
      return mix(vec3(0.42, 0.24, 0.12), vec3(0.17, 0.16, 0.18), strap)
    })
    prop(1.08, 1.64, 0.84, 1.26, 1.86, 2.38, () => vec3(0.66, 0.54, 0.34))

    // Hanging pendant lamp shade & iron cord in the upper center of the doorway.
    prop(-0.025, 0.025, 2.36, topNum, 2.17, 2.23, () => vec3(0.12, 0.1, 0.11))
    prop(-0.28, 0.28, 2.12, 2.38, 1.92, 2.48, (_hx, hy, _hz, isTop) =>
      select(
        isTop,
        vec3(0.24, 0.17, 0.1),
        mix(vec3(1.0, 0.82, 0.45), vec3(0.28, 0.19, 0.1), step(2.26, hy)),
      ),
      0.88,
    )

    // Warm indoor lighting: pendant overhead + counter lantern + soft threshold daylight.
    const pendantVec = vec3(hitU, hitV.sub(2.08), hitN.sub(2.2))
    const pendantLight = float(1.18).div(dot(pendantVec, pendantVec).mul(0.32).add(0.88))
    const lanternVec = vec3(hitU.sub(0.35), hitV.sub(1.22), hitN.sub(3.0))
    const lanternLight = float(0.48).div(dot(lanternVec, lanternVec).mul(0.9).add(0.35))
    const doorwayFill = smoothstep(2.6, 0.0, hitN).mul(0.26)
    // Corner and threshold darkening keeps the room deep and grounded.
    const cornerAO = float(1)
      .sub(smoothstep(halfNum - 0.85, halfNum, abs(hitU)).mul(0.28))
      .sub(smoothstep(depthNum - 0.9, depthNum, hitN).mul(0.18))
    const lit = col
      .mul(vec3(1.12, 0.93, 0.72))
      .mul(pendantLight.add(lanternLight).add(doorwayFill))
      .mul(max(float(0.45), cornerAO))
    return mix(lit, col.mul(vec3(1.18, 1.0, 0.72)), isEmissive)
  })()
  return material
}

function lengthCheck(u, v) {
  const du = u.sub(0.18),
    dv = v.sub(1.86)
  return du.mul(du).add(dv.mul(dv)).sqrt()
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
    transition: 'opacity .18s ease',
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
  const pause = 0.08,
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
        open: Math.max(0, Math.min(1, (time - lead + 0.25) / 0.35)),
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
  const reveal = () => (hold = 0.08)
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
        job = { wait: 0.18, swap }
        return
      }
      hang(spec)
      foley('door')
      job = { path: walkThrough(spec, from), time: 0, swap, spec }
    },
    leave(spec, swap) {
      if (job) return
      veil(true)
      job = { wait: 0.18, swap, out: spec && !still() ? spec : null }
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
