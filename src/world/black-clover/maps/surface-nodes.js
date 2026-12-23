import { MeshStandardNodeMaterial } from 'three/webgpu'
import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { matrixOf, unlitSurface } from '../../../render/materials.js'

// Procedural materials of the Clover Kingdom. Everything is measured in
// metres, so a brick is a brick on a cottage and on the grimoire tower.
let map
/** Tileable random dots. Sampled wide, the filter turns them into soft noise. */
export function grain() {
  if (map) return map
  const data = new Uint8Array(256 * 256)
  let seed = 9177
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    data[i] = seed >>> 24
  }
  map = new T.DataTexture(data, 256, 256, T.RedFormat)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 1
  map.needsUpdate = true
  return map
}
export const release = () => {
  map?.dispose()
  leafMap?.dispose()
  map = leafMap = undefined
}
// Value noise with features of `size` metres, 0 to 1.
const cloud = (p, size) => N.texture(grain(), p.div(size * 256)).r
const hash = N.Fn(([p]) => {
  const v = N.fract(p.xyx.mul(N.vec3(0.1031, 0.103, 0.0973))).toVar()
  v.addAssign(N.dot(v, v.yzx.add(33.33)))
  return N.fract(v.x.add(v.y).mul(v.z))
})
// Tilt the normal by a height in metres, without a stored normal map.
const relief = N.Fn(([height, strength]) => {
  const px = N.dFdx(N.positionView),
    py = N.dFdy(N.positionView)
  const n = N.normalView
  const a = N.cross(py, n),
    b = N.cross(n, px)
  const det = N.dot(px, a).toVar()
  const slope = N.sign(det)
    .mul(N.dFdx(height).mul(a).add(N.dFdy(height).mul(b)))
    .mul(strength)
  return N.normalize(N.abs(det).mul(n).sub(slope))
})

export const skins = {
  plain: 0,
  ashlar: 1,
  brick: 2,
  plaster: 3,
  timber: 4,
  slate: 5,
  tile: 6,
  glass: 7,
  paving: 8,
  metal: 9,
  cloth: 10,
  rubble: 11,
  daylight: 12,
}
const count = Object.keys(skins).length
/** One material for every building, so a whole street is a few draws. */
export function masonry(night) {
  const m = new MeshStandardNodeMaterial()
  const id = N.varying(N.attribute('skin', 'float'))
  const pick = (values, rest = 0) => {
    let sum = N.float(0)
    for (let k = 0; k < count; k++) {
      const v = values[Object.keys(skins)[k]] ?? rest
      if (v) sum = sum.add(N.step(N.abs(id.sub(k)), 0.5).mul(v))
    }
    return sum
  }
  const paint = N.Fn(() => {
    const p = N.uv()
    const size = N.vec2(
      pick(
        {
          ashlar: 0.92,
          brick: 0.25,
          slate: 0.27,
          tile: 0.25,
          paving: 0.62,
          rubble: 0.46,
          glass: 0.17,
        },
        1,
      ),
      pick(
        {
          ashlar: 0.43,
          brick: 0.085,
          slate: 0.2,
          tile: 0.31,
          paving: 0.48,
          rubble: 0.29,
          glass: 0.17,
        },
        1,
      ),
    ).toVar()
    const lattice = pick({ glass: 1 }).toVar()
    // Panes of leaded glass stand on their corners.
    const u = N.mix(p, N.vec2(p.x.add(p.y), p.x.sub(p.y)).mul(0.707), lattice).toVar()
    const uneven = pick({ rubble: 0.15, ashlar: 0.015, paving: 0.07 })
    u.addAssign(
      N.vec2(cloud(p, 0.3), cloud(p.add(7.1), 0.31))
        .sub(0.5)
        .mul(uneven),
    )
    const q = u.div(size).toVar()
    const course = N.floor(q.y).toVar()
    q.x.addAssign(
      N.fract(course.mul(0.5))
        .mul(lattice.oneMinus())
        .add(hash(N.vec2(course, 3.7)).mul(pick({ ashlar: 0.6, rubble: 0.9, paving: 0.7 }))),
    )
    const stone = N.floor(q).toVar(),
      f = N.fract(q).toVar()
    const gap = N.min(f, f.oneMinus()).mul(size).toVar()
    const width = N.max(N.length(N.dFdx(p)), N.length(N.dFdy(p))).toVar()
    // Joints fade out before they become finer than a pixel.
    const near = N.smoothstep(0.18, 0.75, width.div(N.min(size.x, size.y)))
      .oneMinus()
      .toVar()
    const roof = pick({ slate: 1, tile: 1 }).toVar()
    const jointed = pick({ ashlar: 1, brick: 1, paving: 1, rubble: 1, glass: 1 }).toVar()
    const seam = pick(
      { ashlar: 0.011, brick: 0.007, paving: 0.014, rubble: 0.02, glass: 0.011 },
      0.01,
    )
    const flat = N.smoothstep(seam.mul(0.4), seam.mul(1.9), N.min(gap.x, gap.y)).toVar()
    const own = hash(stone.add(id.mul(17))).toVar()
    const soft = cloud(p, 0.045).toVar(),
      wide = cloud(p, 0.9).toVar(),
      broad = cloud(p.add(3.3), 3.1).toVar()
    // Overlapping courses: thick at the lower edge, with a dark line under it.
    const lap = f.y.oneMinus().toVar()
    const curve = N.sin(f.x.mul(Math.PI)).toVar()
    const height = N.float(0).toVar()
    height.addAssign(
      flat
        .mul(jointed)
        .mul(pick({ ashlar: 0.013, brick: 0.007, paving: 0.012, rubble: 0.03, glass: -0.006 })),
    )
    height.addAssign(
      own.mul(jointed).mul(pick({ ashlar: 0.004, brick: 0.002, rubble: 0.012, paving: 0.004 })),
    )
    height.addAssign(roof.mul(lap.mul(0.012).add(own.mul(0.005))))
    height.addAssign(curve.mul(pick({ tile: 0.035 })))
    height.mulAssign(near)
    const fine = N.smoothstep(0.012, 0.05, width).oneMinus().toVar()
    height.addAssign(
      soft.mul(fine).mul(
        pick({
          ashlar: 0.005,
          plaster: 0.0035,
          brick: 0.003,
          rubble: 0.007,
          paving: 0.004,
          slate: 0.002,
        }),
      ),
    )
    // Wood follows the longer side of its board.
    const fibre = cloud(N.vec2(p.x.mul(0.16), p.y.mul(3)), 0.03).toVar()
    height.addAssign(fibre.mul(fine).mul(pick({ timber: 0.006 })))
    const color = N.attribute('color', 'vec3').toVar()
    const vary = pick({
      ashlar: 0.17,
      brick: 0.42,
      slate: 0.5,
      tile: 0.42,
      paving: 0.28,
      rubble: 0.42,
    })
    color.mulAssign(own.sub(0.5).mul(vary).mul(near).add(1))
    // A few stones carry another hue, as quarried stone does.
    color.mulAssign(
      N.mix(
        N.vec3(1),
        N.vec3(1.05, 0.99, 0.92),
        N.step(0.72, hash(stone.add(5.3)))
          .mul(near)
          .mul(pick({ ashlar: 0.8, rubble: 1, paving: 0.8, tile: 0.7 })),
      ),
    )
    const joint = N.mix(
      N.vec3(0.56, 0.52, 0.47),
      color.mul(0.5),
      pick({ paving: 1, glass: 1, rubble: 0.4 }),
    )
    color.assign(N.mix(color, joint, flat.oneMinus().mul(jointed).mul(near).mul(0.85)))
    const under = N.smoothstep(0.0, 0.16, f.y)
      .mul(N.smoothstep(0, 0.02, gap.x))
      .toVar()
    color.mulAssign(N.mix(1, under.mul(0.55).add(0.45), roof.mul(near)))
    color.mulAssign(N.mix(1, curve.mul(0.35).add(0.72), pick({ tile: 1 }).mul(near)))
    color.mulAssign(N.mix(1, fibre.mul(0.62).add(0.68), pick({ timber: 1 })))
    // Rain, soot and sun over years.
    const age = wide.mul(0.5).add(broad.mul(0.5))
    color.mulAssign(
      age
        .sub(0.5)
        .mul(
          pick({
            ashlar: 0.36,
            brick: 0.36,
            plaster: 0.26,
            slate: 0.4,
            tile: 0.4,
            paving: 0.3,
            rubble: 0.4,
            timber: 0.2,
            cloth: 0.12,
          }),
        )
        .add(1),
    )
    const streak = N.smoothstep(0.58, 0.95, cloud(N.vec2(p.x, p.y.mul(0.07)), 0.34)).mul(
      pick({ ashlar: 0.22, plaster: 0.16, rubble: 0.1 }),
    )
    color.mulAssign(streak.oneMinus())
    const lichen = N.smoothstep(
      0.66,
      0.86,
      cloud(p.add(11.7), 0.42).mul(0.6).add(broad.mul(0.45)),
    ).mul(pick({ slate: 0.42, tile: 0.35, rubble: 0.35, ashlar: 0.08 }))
    color.assign(N.mix(color, N.vec3(0.21, 0.24, 0.11), lichen))
    // Glass mirrors the sky at a shallow angle.
    const facing = N.abs(N.dot(N.normalView, N.positionViewDirection))
    const shine = facing.oneMinus().pow(3).mul(0.7).add(0.12).mul(own.mul(0.5).add(0.75))
    color.assign(N.mix(color, N.mix(color, N.vec3(0.42, 0.6, 0.82), shine), lattice.mul(flat)))
    return N.vec4(color, height)
  })
  const drawn = paint().toVar()
  m.colorNode = N.vec4(drawn.xyz, 1)
  m.normalNode = relief(drawn.w, 1)
  m.roughnessNode = pick(
    { glass: 0.16, metal: 0.34, slate: 0.66, tile: 0.74, timber: 0.8, paving: 0.82 },
    0.92,
  )
  m.metalnessNode = pick({ metal: 0.45 })
  const lit = N.reference('value', 'float', night)
  const window = N.step(
    0.34,
    hash(N.floor(N.positionWorld.xz.mul(0.41)).add(N.floor(N.positionWorld.y.mul(0.37)))),
  )
  m.emissiveNode = N.vec3(1, 0.55, 0.2)
    .mul(pick({ glass: 1.5 }))
    .mul(window)
    .mul(lit)
    // Panes seen from indoors: bright by day, a deep blue by night.
    .add(
      N.mix(N.vec3(0.8, 0.9, 1), N.vec3(0.02, 0.035, 0.09), lit)
        .mul(N.attribute('color', 'vec3'))
        .mul(pick({ daylight: 1.15 })),
    )
  return m
}

/** Fields, roads, cliffs and beaches from the painted land masks. */
export function land() {
  const m = new MeshStandardNodeMaterial()
  const cover = N.varying(N.attribute('cover', 'vec4')) // paved, trodden, ploughed, beach
  const paint = N.Fn(() => {
    const w = N.positionWorld,
      p = w.xz
    const up = N.normalWorldGeometry.y
    const small = cloud(p, 0.06).toVar(),
      mid = cloud(p, 0.5).toVar(),
      wide = cloud(p, 3.4).toVar(),
      broad = cloud(p.add(91), 21).toVar(),
      field = cloud(p.add(17), 64).toVar()
    const width = N.max(N.length(N.dFdx(p)), N.length(N.dFdy(p))).toVar()
    const close = N.smoothstep(0.02, 0.12, width).oneMinus().toVar()
    const ragged = mid.sub(0.5).mul(0.55).add(wide.sub(0.5).mul(0.3)).toVar()
    let grass = N.mix(
      N.vec3(0.085, 0.17, 0.034),
      N.vec3(0.2, 0.27, 0.06),
      field.mul(0.55).add(broad.mul(0.45)),
    ).toVar()
    grass = N.mix(
      grass,
      N.vec3(0.32, 0.31, 0.11),
      N.smoothstep(0.62, 0.92, broad.mul(0.5).add(wide.mul(0.5))).mul(0.55),
    ).toVar()
    grass = grass.mul(small.sub(0.5).mul(0.5).mul(close).add(mid.sub(0.5).mul(0.42)).add(1)).toVar()
    let height = small.mul(0.02).mul(close).add(mid.mul(0.05)).toVar()
    // Bare rock where the ground is steep, in tilted beds.
    const bed = w.y.add(p.x.mul(0.12)).add(wide.mul(2.6)).toVar()
    const layers = cloud(N.vec2(bed.mul(1.7), p.x.add(p.y).mul(0.09)), 0.5).toVar()
    let rock = N.mix(
      N.vec3(0.2, 0.185, 0.165),
      N.vec3(0.43, 0.395, 0.34),
      layers.mul(0.7).add(mid.mul(0.3)),
    ).toVar()
    rock = rock.mul(small.mul(0.3).add(0.85)).toVar()
    const steep = N.smoothstep(0.84, 0.72, up.add(ragged.mul(0.12))).toVar()
    let color = N.mix(grass, rock, steep).toVar()
    height = height.add(steep.mul(layers).mul(0.32)).toVar()
    let sand = N.mix(N.vec3(0.72, 0.62, 0.45), N.vec3(0.86, 0.78, 0.6), mid)
      .mul(small.mul(0.16).add(0.92))
      .toVar()
    const damp = N.smoothstep(0.1, 0.75, w.y.add(ragged.mul(0.5))).toVar()
    sand = sand.mul(N.mix(N.vec3(0.5, 0.52, 0.55), N.vec3(1), damp)).toVar()
    const beach = N.smoothstep(0.35, 0.65, cover.w.add(ragged.mul(0.4)))
      .mul(steep.oneMinus())
      .toVar()
    color = N.mix(color, sand, beach).toVar()
    // Ploughed rows run east to west.
    const ridge = N.sin(p.y.mul(6.98)).mul(0.5).add(0.5).toVar()
    const plough = N.smoothstep(0.4, 0.6, cover.z.add(ragged.mul(0.2))).toVar()
    const soil = N.mix(
      N.vec3(0.105, 0.062, 0.036),
      N.vec3(0.25, 0.158, 0.096),
      ridge.mul(0.7).add(small.mul(0.4)),
    )
    color = N.mix(color, soil, plough).toVar()
    height = height.add(plough.mul(ridge).mul(0.13)).toVar()
    let dirt = N.mix(
      N.vec3(0.28, 0.21, 0.135),
      N.vec3(0.47, 0.38, 0.265),
      wide.mul(0.5).add(small.mul(0.5)),
    ).toVar()
    const pebble = N.smoothstep(0.7, 0.86, cloud(p.add(5), 0.05)).mul(close)
    dirt = dirt.mul(pebble.mul(0.45).add(0.95)).toVar()
    const trod = N.smoothstep(0.36, 0.62, cover.y.add(ragged.mul(0.5))).toVar()
    color = N.mix(color, dirt, trod).toVar()
    // Setts laid in the towns. Grass finds the joints at the edges.
    const q = p.add(N.vec2(mid, wide).mul(0.1)).div(N.vec2(0.52, 0.36)).toVar()
    const course = N.floor(q.y)
    q.x.addAssign(N.fract(course.mul(0.5)).add(hash(N.vec2(course, 1.3)).mul(0.5)))
    const f = N.fract(q),
      own = hash(N.floor(q)).toVar()
    const gap = N.min(f, f.oneMinus()).mul(N.vec2(0.52, 0.36))
    const near = N.smoothstep(0.06, 0.26, width).oneMinus().toVar()
    const flat = N.smoothstep(0.006, 0.03, N.min(gap.x, gap.y)).toVar()
    let sett = N.mix(
      N.vec3(0.36, 0.335, 0.3),
      N.vec3(0.56, 0.52, 0.46),
      own.mul(near).add(near.oneMinus().mul(0.5)).mul(0.7).add(wide.mul(0.3)),
    ).toVar()
    sett = N.mix(N.vec3(0.17, 0.16, 0.11), sett, N.mix(1, flat, near)).toVar()
    sett = sett.mul(small.mul(0.2).add(0.9)).toVar()
    const paved = N.smoothstep(0.42, 0.58, cover.x.add(ragged.mul(0.34)))
      // Nobody paves a cliff.
      .mul(N.smoothstep(0.78, 0.86, up.add(ragged.mul(0.08))))
      .toVar()
    color = N.mix(color, sett, paved).toVar()
    height = N.mix(height, flat.mul(0.016).add(own.mul(0.008)).mul(near), paved).toVar()
    return N.vec4(color, height)
  })
  const drawn = paint().toVar()
  m.colorNode = N.vec4(drawn.xyz, 1)
  m.normalNode = relief(drawn.w, 1)
  m.roughness = 0.95
  return m
}

const breeze = (clock, base, amount) => {
  const time = N.reference('value', 'float', clock)
  const wave = N.sin(time.mul(1.4).add(base.x.mul(0.31)).add(base.z.mul(0.23)))
  const gust = N.sin(time.mul(0.47).sub(base.x.mul(0.045)))
    .mul(0.5)
    .add(0.6)
  return N.vec3(wave.mul(gust).mul(amount), 0, wave.mul(gust).mul(amount).mul(0.5))
}
/** Where the sun or moon stands and how much of it leaves let through. */
export const beam = N.uniform(new T.Vector3(0, 1, 0))
export const beamTint = N.uniform(new T.Color(0, 0, 0))
let leafMap
/**
 * Leaves as distances, worked out once from their outlines. The left half is a
 * twig with broad leaves in pairs, the right half a bough combed with needles.
 * Red is the distance to the edge, green to the rib, blue a number per leaf.
 */
export function leafage() {
  if (leafMap) return leafMap
  const { sin, abs, min, max, floor, PI } = Math
  const clamp = (v) => min(1, max(0, v))
  const fract = (v) => v - floor(v)
  const blade = (t) => sin(clamp(t) ** 0.82 * PI) ** 0.72 || 0
  const broad = (u, y) => {
    const x = abs(u),
      side = u >= 0 ? 1 : 0,
      gap = 0.152
    const reach = 0.52 + 0.42 * sin(clamp(y * 0.8 + 0.16) * PI)
    const q = y - x * 0.62 + (side * gap) / 2,
      id = floor(q / gap)
    const across = (fract(q / gap) - 0.5) * gap * 0.85,
      along = (x * 1.18) / reach
    const half =
      blade(along) *
      0.07 *
      (1 + 0.07 * sin(along * 26)) *
      (0.82 + 0.3 * fract(id * 0.37 + side * 0.5))
    const leaf = q > 0.02 && q < 0.9 ? half - abs(across) : -1
    // One more leaf ends the twig.
    const ty = (y - 0.77) / 0.23
    const end = ty > 0 ? blade(ty) * 0.125 * (1 + 0.07 * sin(ty * 24)) - x * 0.8 : -1
    const stem = y < 0.82 ? 0.014 - x : -1
    return [max(leaf, end, stem), end > leaf ? x : abs(across), fract(id * 0.618 + side * 0.31)]
  }
  const needle = (u, y) => {
    const x = abs(u),
      side = u >= 0 ? 1 : 0,
      gap = 0.15
    const q = y - x * 0.5 + (side * gap) / 2
    const across = (fract(q / gap) - 0.5) * gap
    const along = x / (clamp(1.04 - y) ** 0.7 + 0.08)
    const wide = 0.062 * clamp(1.08 - along) ** 0.45
    const comb = abs(fract((x - abs(across) * 0.9) * 15) - 0.5)
    const teeth = 0.02 + (wide - 0.02) * clamp((0.42 - comb) / 0.3)
    const leaf = along < 1 && q > 0 ? teeth - abs(across) : -1
    const spine = 0.05 * (1.02 - y) + 0.012 - x
    return [max(leaf, spine), abs(across), fract(floor(q / gap) * 0.618)]
  }
  const w = 1024,
    h = 512
  const data = new Uint8Array(w * h * 4)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = ((i % 512) + 0.5) / 256 - 1,
        y = (j + 0.5) / h
      const [d, rib, id] = (i < 512 ? broad : needle)(u, y)
      const k = (j * w + i) * 4
      data[k] = 255 * clamp(0.5 + d * 7)
      data[k + 1] = 255 * clamp(rib * 16)
      data[k + 2] = 255 * id
      data[k + 3] = 255
    }
  leafMap = new T.DataTexture(data, w, h)
  leafMap.magFilter = T.LinearFilter
  leafMap.minFilter = T.LinearMipmapLinearFilter
  leafMap.generateMipmaps = true
  leafMap.anisotropy = 4
  leafMap.needsUpdate = true
  return leafMap
}
/**
 * Bark and leaves in one draw. `leaf` holds card coordinates and a kind:
 * 0 bark, 1 solid, 2 broad leaves, 3 needles, 4 birch bark. `sway` is 0 on
 * wood and 1 at a leaf tip.
 */
export function foliage(clock, cut = true) {
  const m = new T.MeshLambertNodeMaterial({ side: T.DoubleSide })
  const matrix = matrixOf()
  const sway = N.attribute('sway', 'float')
  const card = N.varying(N.attribute('leaf', 'vec3'))
  const spot = N.varying(matrix.mul(N.vec4(N.positionGeometry, 1)).xyz)
  const root = matrix.mul(N.vec4(0, 0, 0, 1)).xyz
  const flutter = N.sin(
    N.reference('value', 'float', clock)
      .mul(3.6)
      .add(N.dot(N.positionGeometry, N.vec3(3.1, 2.3, 4.7))),
  )
  m.positionNode = N.positionLocal
    .add(breeze(clock, root, N.positionGeometry.y.max(0).mul(0.011)))
    .add(N.normalLocal.mul(flutter.mul(sway).mul(0.035)))
  const is = (k) => N.step(N.abs(card.z.sub(k)), 0.4)
  const carded = is(2).add(is(3)).greaterThan(0.5)
  // Leaves widen as they shrink on screen, so far crowns stay full.
  const soft = N.fwidth(card.xy).length()
  const shape = N.texture(
    leafage(),
    N.vec2(card.x.mul(0.25).add(0.25).add(N.step(2.5, card.z).mul(0.5)), card.y),
  )
  if (cut) {
    // Leaves right in front of the camera thin out and never fill the view.
    const seen = N.smoothstep(1.6, 4.2, N.positionView.length()).greaterThan(
      N.interleavedGradientNoise(N.screenCoordinate.xy).mul(0.98).add(0.01),
    )
    const least = N.float(0.5).sub(soft.mul(5.5).min(0.34))
    m.maskNode = carded.not().or(shape.r.greaterThan(least).and(seen))
    // Shadows use every leaf at its own size.
    m.maskShadowNode = carded.not().or(shape.r.greaterThan(0.42))
  }
  const green = N.step(0.004, N.varying(sway))
  m.colorNode = N.Fn(() => {
    const color = N.attribute('color', 'vec3').toVar()
    const patch = cloud(spot.xz.add(spot.y), 1.6)
    // Distance to the edge, distance to the rib, and a number for the leaf.
    const b = N.vec3(shape.r.sub(0.5).div(7), shape.g.div(16), shape.b).toVar()
    const near = N.smoothstep(0.075, 0.018, soft)
    // Every leaf has its own green, a pale rib and a darker rim.
    const own = b.z.mul(0.36).add(0.82)
    const rib = N.smoothstep(0.012, 0.002, b.y).mul(0.3).mul(near)
    const rim = N.smoothstep(0, 0.02, b.x).mul(0.2).add(0.84)
    const leafy = color
      .mul(patch.mul(0.4).add(0.8))
      .mul(N.mix(N.float(1), own.mul(rim), is(2).add(is(3)).min(1)))
      .add(color.mul(rib).mul(is(2)))
    // Bark: plates between long cracks, with moss on the north side.
    const wide = card.xy.mul(N.vec2(1, 0.55))
    const crack = N.abs(
      cloud(wide.add(cloud(card.xy, 0.5).mul(0.2)).mul(N.vec2(1, 0.42)), 0.13).sub(0.5),
    )
    const plate = N.smoothstep(0.01, 0.15, crack)
    const grains = cloud(card.xy.mul(N.vec2(1, 0.2)), 0.035)
    const moss = N.smoothstep(0.55, 0.75, cloud(spot.xz.add(spot.yy), 0.7)).mul(
      N.smoothstep(2.6, 0.2, card.y),
    )
    const woody = N.mix(
      color.mul(plate.mul(0.75).add(0.32)).mul(grains.mul(0.4).add(0.8)),
      N.color(0x55702f),
      moss.mul(0.62),
    )
    // Birch: smooth white skin with dark, wide scars.
    const scar = N.smoothstep(0.7, 0.78, cloud(card.xy.mul(N.vec2(0.35, 2.2)), 0.16))
    const foot = N.smoothstep(1.5, 0.1, card.y).mul(plate.oneMinus())
    const pale = color
      .mul(grains.mul(0.14).add(0.9))
      .mul(N.float(1).sub(N.max(scar, foot).mul(0.72)))
    color.assign(
      N.select(card.z.greaterThan(3.5), pale, N.select(card.z.lessThan(0.5), woody, leafy)),
    )
    return N.vec4(color, 1)
  })()
  // Sun through the canopy: leaves between the eye and the sun light up.
  const eye = N.normalize(N.cameraPosition.sub(N.positionWorld))
  const back = N.pow(N.max(0, N.dot(eye.negate(), beam)), 3)
    .mul(0.5)
    .add(0.12)
  m.emissiveNode = N.attribute('color', 'vec3')
    .mul(N.vec3(1.15, 1.2, 0.5))
    .mul(beamTint)
    .mul(back)
    .mul(green)
  return m
}
/** Blades and flowers around the traveler. They grow in from the ring's edge. */
export function meadow(clock, player) {
  const m = new MeshStandardNodeMaterial({ side: T.DoubleSide, roughness: 0.9 })
  const matrix = matrixOf()
  const root = matrix.mul(N.vec4(0, 0, 0, 1)).xyz
  const at = N.reference('value', 'vec3', player)
  const away = N.length(root.xz.sub(at.xz))
  const grown = N.smoothstep(38, 25, away)
  const h = N.positionGeometry.y
  // Grass parts around a pair of boots.
  const push = root.xz
    .sub(at.xz)
    .normalize()
    .mul(N.smoothstep(1.1, 0.15, away))
    .mul(h)
    .mul(0.7)
  m.positionNode = N.positionLocal
    .mul(N.vec3(1, grown, 1))
    .add(breeze(clock, root, h.mul(h).mul(0.42)))
    .add(N.vec3(push.x, 0, push.y))
  m.normalNode = N.normalize(N.mix(N.transformNormalToView(N.vec3(0, 1, 0)), N.normalView, 0.3))
  const tip = N.varying(h)
  m.colorNode = N.vec4(
    N.attribute('color', 'vec3').mul(N.smoothstep(-0.05, 0.42, tip).mul(0.85).add(0.32)),
    1,
  )
  return m
}

/** The sea off Raque: clear over sand, deep blue further out, foam ashore. */
export function sea(clock, night) {
  const m = new MeshStandardNodeMaterial({ transparent: true, roughness: 0.13 })
  const depth = N.varying(N.attribute('depth', 'float'))
  const time = N.reference('value', 'float', clock)
  const p = N.positionWorld.xz
  const far = N.length(N.positionView)
  // Eight crossing waves with exact slopes. A noise texture stretched over
  // metres shows its steps on a surface this smooth.
  const slope = N.Fn(() => {
    const total = N.vec2(0).toVar()
    const bend = N.sin(p.x.mul(0.061).add(p.y.mul(0.043)))
      .mul(1.7)
      .add(N.sin(p.y.mul(0.093).sub(p.x.mul(0.037))))
      .toVar()
    for (const [length, heading, steep] of [
      [11.3, 0.2, 0.05],
      [7.1, -0.7, 0.05],
      [4.3, 0.9, 0.055],
      [2.7, -0.2, 0.06],
      [1.63, 1.5, 0.06],
      [0.97, -1.2, 0.055],
      [0.61, 0.5, 0.05],
      [0.37, 2.3, 0.04],
    ]) {
      const k = (Math.PI * 2) / length
      const way = N.vec2(Math.sin(heading), Math.cos(heading))
      const phase = N.dot(p, way)
        .mul(k)
        .sub(time.mul(Math.sqrt(9.8 * k) * 0.55))
        .add(bend.mul(1 + 3 / length))
      total.addAssign(
        way.mul(
          N.cos(phase)
            .mul(steep)
            .mul(N.smoothstep(length * 90, length * 22, far)),
        ),
      )
    }
    return total
  })().toVar()
  m.normalNode = N.normalize(
    N.cameraViewMatrix.mul(N.vec4(slope.x.negate(), 1, slope.y.negate(), 0)).xyz,
  )
  const roll = N.sin(depth.mul(3.6).add(time.mul(0.9)).add(cloud(p, 5).mul(5)))
  const foam = N.smoothstep(0.55, 0.05, depth.add(roll.mul(0.16)))
    .add(
      N.smoothstep(0.86, 1, roll)
        .mul(N.smoothstep(1.9, 0.5, depth))
        .mul(0.6),
    )
    .mul(
      cloud(p.add(time.mul(0.2)), 0.16)
        .mul(0.9)
        .add(0.35),
    )
    .clamp(0, 1)
  const water = N.mix(
    N.vec3(0.05, 0.47, 0.45),
    N.vec3(0.008, 0.105, 0.235),
    N.smoothstep(0.4, 9, depth),
  )
  const rim = N.dot(N.normalView, N.positionViewDirection).max(0).oneMinus().pow(4)
  const sky = N.mix(
    N.vec3(0.42, 0.66, 0.86),
    N.vec3(0.05, 0.08, 0.17),
    N.reference('value', 'float', night),
  )
  m.colorNode = N.vec4(N.mix(N.mix(water, sky, rim.mul(0.72)), N.vec3(0.93, 0.97, 0.97), foam), 1)
  m.opacityNode = N.smoothstep(-0.02, 1.7, depth)
    .mul(0.5)
    .add(0.46)
    .max(foam)
    .mul(N.smoothstep(-0.12, 0.05, depth))
  return m
}

/** The barrier over the Royal Capital: a pale skin that shows at its rim. */
export function barrier(clock) {
  const m = unlitSurface({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })
  const time = N.reference('value', 'float', clock)
  const p = N.positionGeometry
  const facing = N.abs(N.dot(N.normalView, N.positionViewDirection))
  const cell = N.vec2(N.atan(p.x, p.z).mul(30), p.y.mul(0.13))
  const line = N.smoothstep(
    0.46,
    0.5,
    N.abs(N.fract(cell.x.add(N.fract(N.floor(cell.y).mul(0.5)))).sub(0.5)),
  ).max(N.smoothstep(0.47, 0.5, N.abs(N.fract(cell.y).sub(0.5))))
  const sweep = N.sin(p.y.mul(0.05).sub(time.mul(0.35)))
    .mul(0.5)
    .add(0.5)
  const glow = facing
    .oneMinus()
    .pow(3)
    .mul(0.24)
    .add(line.mul(0.035).mul(sweep))
    .mul(N.smoothstep(0, 24, p.y).mul(0.6).add(0.4))
  m.colorNode = N.vec4(0.62, 0.86, 1.15, 1)
  m.opacityNode = glow
  return m
}
/** Books, runes and lanterns that carry their own light. */
export function spell(clock) {
  const m = unlitSurface({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  })
  const pulse = N.sin(N.reference('value', 'float', clock).mul(1.7).add(N.positionWorld.y))
    .mul(0.18)
    .add(0.82)
  // Thick in the middle and gone at the rim, so a sphere reads as a halo.
  const heart = N.dot(N.normalView, N.positionViewDirection).abs().pow(3.2)
  m.colorNode = N.vec4(N.attribute('color', 'vec3').mul(pulse).mul(1.4), 1)
  m.opacityNode = pulse.mul(heart).mul(0.85)
  return m
}
/** Painted far ranges. Haze does the rest. */
export function ranges() {
  const m = new MeshStandardNodeMaterial({ roughness: 1 })
  // Gullies too fine for the mesh, in the shading alone.
  const at = N.positionWorld
  const cut = cloud(at.xz.add(at.y.mul(0.35)), 23)
    .mul(9)
    .add(cloud(at.xz.sub(at.y.mul(0.5)), 9).mul(4))
  m.normalNode = relief(cut, 0.8)
  m.colorNode = N.Fn(() => {
    const w = N.positionWorld
    const broken = cloud(w.xz.add(w.y), 15).mul(0.6).add(cloud(w.xz, 47).mul(0.4))
    // Meadow and beach run on from the border before the bare rock begins.
    const flat = N.smoothstep(0.62, 0.86, N.normalWorldGeometry.y.add(broken.sub(0.5).mul(0.2)))
    const grass = N.mix(N.vec3(0.11, 0.19, 0.05), N.vec3(0.2, 0.28, 0.08), broken)
    const low = N.mix(
      N.vec3(0.72, 0.62, 0.45),
      N.mix(N.vec3(0.27, 0.25, 0.23), grass, flat),
      N.smoothstep(2.4, 4.6, w.y.add(broken.mul(1.4))),
    )
    const rock = N.mix(
      N.mix(low, N.vec3(0.13, 0.17, 0.1), N.smoothstep(45, 85, w.y)),
      N.vec3(0.3, 0.3, 0.31),
      N.smoothstep(70, 175, w.y.add(broken.mul(60))),
    )
    return N.vec4(
      N.mix(
        rock,
        N.vec3(0.86, 0.9, 0.97),
        N.smoothstep(215, 240, w.y.add(broken.mul(70)).add(N.normalWorldGeometry.y.mul(40))),
      ),
      1,
    )
  })()
  return m
}
