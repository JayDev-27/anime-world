import { Vector4, type WebGPURenderer, type Scene } from 'three/webgpu'
import { onRealmExit } from '../shared/realm-life.js'
import { foley, footfall } from '../shared/sound.ts'
import { contactMesh } from './contact-nodes.js'

type Point = { x: number; y: number; z: number }
type Surface = 'sand' | 'earth' | 'grass' | 'stone' | 'water' | 'wood' | 'metal'
type Style = [number, number, number, number]
type Burst = { flight: Style; ink: Style; size: Style }
const styles: Record<string, Burst> = {
  // speed, lift, gravity, life · linear HDR tint and opacity · radius, stretch, drag, drift
  sand: {
    flight: [1.4, 0.52, 0.38, 0.86],
    ink: [0.97, 0.61, 0.32, 0.28],
    size: [0.125, 1.18, 1.3, 0.23],
  },
  dust: {
    flight: [1.1, 0.38, 0.23, 0.68],
    ink: [0.76, 0.51, 0.3, 0.22],
    size: [0.105, 1.24, 2, 0.17],
  },
  leaves: {
    flight: [1.45, 1.65, 6.7, 0.62],
    ink: [0.52, 0.66, 0.12, 0.94],
    size: [0.026, 1.9, 0.81, 0.21],
  },
  water: {
    flight: [1.9, 2.35, 9.81, 0.49],
    ink: [1.17, 1.65, 1.98, 0.96],
    size: [0.018, 1.68, 0.28, 0],
  },
  debris: {
    flight: [1.86, 2.58, 9.81, 0.8],
    ink: [0.36, 0.24, 0.18, 0.94],
    size: [0.036, 1.25, 0.17, 0],
  },
  wood: {
    flight: [1.96, 2.48, 9.81, 0.72],
    ink: [0.82, 0.52, 0.24, 1],
    size: [0.016, 2.7, 0.33, 0.07],
  },
  sparks: {
    flight: [4.6, 3.8, 11.2, 0.54],
    ink: [5.1, 1.57, 0.28, 1],
    size: [0.016, 4.3, 0.68, 0.02],
  },
  smoke: {
    flight: [1.5, 1.47, -0.24, 1.34],
    ink: [0.19, 0.16, 0.16, 0.36],
    size: [0.21, 1.04, 2.45, 0.37],
  },
  trail: {
    flight: [0.93, 0.45, 0.47, 0.37],
    ink: [0.23, 1.79, 3.1, 0.93],
    size: [0.018, 2.93, 0.47, 0.11],
  },
}
export function reactionsFor(surface: Surface, hard: boolean) {
  switch (surface) {
    case 'water':
      return ['water']
    case 'metal':
      return ['sparks', 'smoke']
    case 'sand':
      return hard ? ['debris', 'sand'] : ['sand']
    case 'grass':
      return hard ? ['leaves', 'dust'] : ['leaves']
    case 'stone':
      return hard ? ['debris', 'dust'] : ['dust']
    case 'wood':
      return hard ? ['wood', 'dust'] : []
    default:
      return hard ? ['dust', 'debris'] : ['dust']
  }
}

const dripTime = 7
const fields = new WeakMap<Scene, ReturnType<typeof reactions>>()
export function impact(scene: Scene, point: Point, surface: Surface = 'stone', hot = false) {
  const fx = fields.get(scene)
  if (!fx) return
  footfall(surface, 1, true)
  for (const id of reactionsFor(surface, true)) fx.emit(id, point, 1)
  if (hot && surface !== 'metal') {
    fx.emit('sparks', point, 1)
    fx.emit('smoke', point, 1)
  }
}
export function streak(scene: Scene, point: Point) {
  fields.get(scene)?.emit('trail', point, 1)
}

export function reactions(renderer: WebGPURenderer, scene: Scene) {
  const capacity = 24
  const vectors = () => Array.from({ length: capacity }, () => new Vector4(0, 0, 0, 0))
  const bursts = vectors(),
    dynamics = vectors(),
    colors = vectors(),
    shapes = vectors()
  const graph = contactMesh(renderer, bursts, dynamics, colors, shapes, 24)
  scene.add(graph.mesh)
  let index = 0,
    time = 0,
    end = 0.1,
    stride = 0,
    contactTime = 0,
    previous: Point | undefined,
    airborne = false,
    wet = false,
    swam = false,
    soaked = 0,
    stepped: number | undefined,
    paddled: number | undefined
  let stamp = -1
  function emit(id: string, p: Point, k: number) {
    if (
      !Number.isFinite(p.x + p.y + p.z) ||
      (id === 'trail' && document.body.classList.contains('steady'))
    )
      return
    const { flight, ink, size } = styles[id]
    const i = index++ % capacity
    bursts[i].set(p.x, p.y + 0.026, p.z, time)
    dynamics[i].set(flight[0] * k, flight[1] * k, flight[2], flight[3])
    shapes[i].set(size[0] * Math.sqrt(k), size[1], size[2], size[3])
    colors[i].set(...ink)
    if (
      document.body.classList.contains('quiet-lights') ||
      document.body.classList.contains('steady')
    ) {
      colors[i].clampScalar(0, 1)
      colors[i].w *= 0.58
    }
    end = Math.max(end, time + flight[3])
    stamp = -1
  }
  // `beat` counts footfalls and `paddle` counts arm strokes, both taken from
  // the pose on screen. A sound starts when a whole number passes.
  function step(
    dt: number,
    point: Point | null,
    surface: Surface = 'earth',
    air = false,
    { beat, paddle, indoors = false }: { beat?: number; paddle?: number; indoors?: boolean } = {},
  ) {
    time += dt
    soaked = Math.max(0, soaked - dt)
    if (!point) {
      previous = undefined
      airborne = false
      stride = 0
      wet = swam = false
      contactTime = 0
      return
    }
    const water = surface === 'water'
    const distance = previous ? Math.hypot(point.x - previous.x, point.z - previous.z) : 0
    // A dive starts by naming the point it will reach, so distance says nothing.
    const cut = !previous || (distance > 1.1 && paddle === undefined)
    const contact = beat === undefined ? undefined : Math.floor(beat)
    const pull = paddle === undefined ? undefined : Math.floor(paddle)
    const side = (n?: number) => (n === undefined ? 0 : n % 2 ? 0.09 : -0.09)
    const pace = distance / Math.max(dt, 0.001)
    if (!cut) {
      const entered = water && !wet
      // Ignore tiny gaps on stairs and ledges. They used to fire a jump
      // and a heavy landing even when walking over a single uneven tile.
      const landed = !air && airborne && contactTime >= 0.12
      if (air || pace < 0.08) stride = 0
      else stride += distance
      if (entered && (airborne || paddle !== undefined)) {
        foley('splash', { indoors })
        emit('water', point, 1)
      } else if (landed) {
        footfall(surface, 1, true, { indoors })
        for (const id of reactionsFor(surface, true)) emit(id, point, 1)
        stride = 0
      } else if (water && paddle !== undefined) {
        if (pull !== paddled && stride > 0.25) {
          stride = 0
          foley('stroke', { pan: side(pull) })
          emit('water', point, 0.6)
        }
      } else if (!air && !entered && pace > 0.08) {
        const due =
          contact === undefined
            ? stride > (pace > 4.6 ? 1.36 : 0.83)
            : contact !== stepped && stride > 0.2
        if (due) {
          stride = 0
          const speed = Math.min(1, pace / 8)
          const mix = { pan: side(contact), indoors, rate: 0.94 + speed * 0.13 }
          footfall(surface, 0.54 + 0.42 * speed, false, mix)
          if (speed > 0.6) foley('cloth', mix)
          // Shoes stay wet for a few steps after a swim.
          if (soaked > 0 && !water) foley('step-water', { ...mix, gain: 0.42 * (soaked / dripTime) })
          for (const id of reactionsFor(surface, false)) emit(id, point, 0.34 + 0.5 * speed)
        }
      }
      if (air && !water && !wet && contactTime < 0.05 && contactTime + dt >= 0.05)
        foley('jump', { indoors })
      if (wet && !water) {
        if (swam) foley('climb', { indoors })
        soaked = dripTime
      }
    } else stride = 0
    contactTime = !cut && air ? contactTime + dt : 0
    stepped = contact
    paddled = pull
    airborne = air
    wet = water
    swam = water && paddle !== undefined
    previous ??= { x: 0, y: 0, z: 0 }
    previous.x = point.x
    previous.y = point.y
    previous.z = point.z
  }
  function draw() {
    graph.mesh.visible = time < end
    if (graph.mesh.visible && stamp !== time) {
      graph.dispatch(time)
      stamp = time
    }
  }
  const field = {
    step,
    draw,
    emit,
    advance(dt: number) {
      time += dt
    },
  }
  fields.set(scene, field)
  onRealmExit(() => {
    fields.delete(scene)
    graph.dispose()
  })
  return field
}
