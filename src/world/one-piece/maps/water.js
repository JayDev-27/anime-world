import { waterView } from '../../../render/water-view.ts'
import { particleMesh } from '../../../render/materials.js'
import * as nodes from './material-nodes.js'
import { oceanTiles } from './oceanTiles.js'
import { mirrorBand } from './reflection.js'
import { oceanSurface } from './oceanFloor.js'
import { shorelineSplash } from './splash.js'
import { axis } from './route.js'
import { moorings } from './swim.js'
import * as T from 'three/webgpu'
import { seaMirror } from './sea-mirror.js'
export function ocean(scene, clock, noise, wakes, swimmer, light, cityDetail, railWake, shipWake) {
  const spray = shorelineSplash(scene, clock, swimmer)
  const sea = new T.Mesh(oceanSurface(), null)
  const { target, reflect, uniforms } = seaMirror(scene, sea)
  sea.rotation.x = -Math.PI / 2
  sea.position.x = 360
  const selectTiles = oceanTiles(sea)

  uniforms.shipWake = { value: shipWake }
  uniforms.railWake = { value: railWake }
  uniforms.time = clock
  uniforms.wakes = { value: wakes }
  uniforms.moorings = {
    value: moorings.map(([x, z, yaw]) => new T.Vector4(x, z, Math.cos(yaw), Math.sin(yaw))),
  }
  uniforms.swimmer = { value: swimmer }
  const stroke = strokeHistory()
  uniforms.trail = { value: stroke.trail }
  uniforms.strokeAxis = { value: stroke.axis }
  const sun = scene.getObjectByProperty('isDirectionalLight', true)
  const direction = new T.Vector3(-259, 309, 251).normalize()
  uniforms.sunDirection = { value: direction }
  uniforms.sunlight = light
  uniforms.grain = { value: noise }

  sea.material = nodes.ocean({ uniforms, transparent: true })
  scene.add(sea)
  const cadence = waterView(target, 0.046)
  function update(renderer, camera) {
    if (sun) direction.subVectors(sun.position, sun.target.position).normalize()
    spray.visible = swimmer.w >= 0
    stroke.update(clock.value, swimmer)

    camera.updateMatrixWorld()
    selectTiles(camera)
    if (cadence.due(camera, clock.value)) {
      mirrorBand(camera, target)
      cityDetail(camera, true)
      try {
        reflect(renderer, camera)
      } finally {
        cityDetail(camera)
      }
    }
  }
  return Object.assign(cadence.invalidate, { update, configure: cadence.configure })
}

// World-space samples remain fixed after the swimmer turns. The latest
// heading keeps bow wash off the face without dragging the older ripples.
export function strokeHistory() {
  const trail = Array.from({ length: 6 }, () => new T.Vector4(0, 0, -10, 0))
  const axis = new T.Vector2()
  let sample = -1,
    slot = 0
  function update(now, swimmer) {
    const previous = trail[(slot + trail.length - 1) % trail.length]
    const dx = swimmer.x - previous.x,
      dz = swimmer.y - previous.y
    const distance = Math.hypot(dx, dz)
    if (swimmer.w < 0 || (sample >= 0 && (distance > 3 || now < sample || now - sample > 1.5))) {
      if (sample >= 0) for (const v of trail) v.w = 0
      sample = -1
      axis.set(0, 0)
    }
    if (swimmer.w < 0 || (sample >= 0 && now - sample < 0.185)) return
    if (sample >= 0 && distance > 0.02) axis.set(dx / distance, dz / distance)
    trail[slot].set(swimmer.x, swimmer.y, now, 0.16 + 0.84 * swimmer.z)
    slot = (slot + 1) % trail.length
    sample = now
  }
  return { trail, axis, update }
}

// Batch all channels into one indexed mesh. Flow coordinates are in metres
// so the speed and size of glints stay consistent from a gutter to the crown.
export function cascades(scene, clock) {
  const pos = [],
    uv = [],
    profile = [],
    index = { run: [], air: [] },
    farIndex = { run: [], air: [] },
    spray = [],
    velocity = []
  let seed = 842
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  function flow(a, from, to, width, top, bottom, lift, kind) {
    const sin = Math.sin(a),
      cos = Math.cos(a)
    function point(r, h, u) {
      return [r * sin + u * cos, h, r * cos - u * sin + axis]
    }
    const flat = kind === 'run',
      cols = 16,
      rows = flat ? 10 : 36,
      sheet = flat ? 'run' : 'air'
    // Free water keeps its horizontal speed, so v is also elapsed flight time.
    // Advance the pattern by time and it accelerates and stretches under gravity.
    const flight =
      kind === 'jet' ? 2 * Math.sqrt((2 * lift) / 9.8) : Math.sqrt((2 * Math.max(0, top - bottom)) / 9.8)
    let dist = 0,
      prev = top
    for (let j = 0; j <= rows; j++) {
      const v = j / rows
      const y = top + (bottom - top) * (flat ? v : v * v) + 4 * lift * v * (1 - v)
      if (j) dist += Math.hypot((to - from) / rows, y - prev)
      prev = y
      for (let i = 0; i <= cols; i++) {
        const u = i / cols - 0.5
        const k = pos.length / 3
        pos.push(
          ...point(
            from + (to - from) * v,
            y - 0.11 * u * u,
            width *
              u *
              (flat
                ? 1
                : (kind === 'jet' ? 0.3 + 0.95 * v : 0.92 + 0.3 * v * v) +
                  0.09 * Math.sin(7 * v + 5 * u)),
          ),
        )
        uv.push(u * width, flat ? dist : v * flight * 9)
        profile.push(2 * Math.abs(u), v, flat ? 0 : 1)
        // The secondary index shares positions, flow profile, UVs and time.
        // At the opposite shore preserve endpoints and the apex of each jet.
        const stride = flat ? 2 : 3
        if (i && j && i % 4 === 0 && j % stride === 0) {
          const prev = k - stride * (cols + 1)
          farIndex[sheet].push(prev - 4, prev, k, prev - 4, k, k - 4)
        }
        if (i && j) index[sheet].push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1)
      }
    }
    if (!flat)
      for (let j = 0; j < 160; j++) {
        const x = rand() - 0.5,
          dr = (rand() - 0.45) * 1.95
        spray.push(...point(to + dr, bottom, width * x))
        velocity.push(rand(), 0.18 + rand() ** 3 * 2.4, rand() * 0.62)
      }
  }
  const uniforms = { time: clock }
  flow.finish = () => {
    function attribute(geo, name, array, n = 3) {
      geo.setAttribute(name, new T.Float32BufferAttribute(array, n))
    }
    const g = new T.BufferGeometry()
    attribute(g, 'position', pos)
    attribute(g, 'uv', uv, 2)
    attribute(g, 'profile', profile)
    // The spillways are solid sheets. Falls and jets blend at their torn edges.
    for (const sheet of ['run', 'air']) {
      const water = nodes.cascade({
        side: T.DoubleSide,
        uniforms,
        transparent: sheet === 'air',
      })
      const near = new T.BufferGeometry(),
        distant = new T.BufferGeometry()
      for (const [key, attr] of Object.entries(g.attributes)) {
        near.setAttribute(key, attr)
        distant.setAttribute(key, attr)
      }
      near.setIndex(index[sheet])
      distant.setIndex(farIndex[sheet])
      const falls = new T.Mesh(near, water)
      falls.userData.cascade = distant
      scene.add(falls)
    }
    const particles = new T.BufferGeometry()
    attribute(particles, 'position', spray)
    attribute(particles, 'velocity', velocity)
    scene.add(
      particleMesh(particles, nodes.fallSpray({ uniforms, transparent: true, depthWrite: false })),
    )
  }
  return flow
}
