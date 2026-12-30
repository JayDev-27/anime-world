import * as T from 'three/webgpu'
import * as N from 'three/tsl'

// Small, local shader surfaces. A single draw for the hole in space, one
// for the volume around the player. No screen copies or lighting passes.
export function veils(parent) {
  const time = N.uniform(0), glass = []
  function veil(geometry, material) {
    const o = new T.Mesh(geometry, material)
    o.visible = false
    parent.add(o)
    glass.push(o)
    return o
  }
  const translucent = () => new T.MeshBasicNodeMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true,
  })
  const gateway = translucent()
  const p = N.uv().mul(2).sub(1)
  const r = p.length().max(0.002)
  const a = N.atan(p.y, p.x).add(r.mul(5.4)).sub(time.mul(2.27))
  const spiral = N.vec2(a.cos(), a.sin()).mul(r.mul(4))
  const grain = N.mx_noise_float(N.vec3(spiral, time.mul(0.39))).mul(0.067)
  const edge = r.add(grain)
  const sparks = a.mul(9).add(grain.mul(40)).sin().mul(0.5).add(0.5)
  const halo = N.smoothstep(0.14, 0.004, edge.sub(0.79).abs())
  const arc = N.smoothstep(0.94, 1, a.mul(3).cos()).mul(N.smoothstep(0.18, 0.84, r))
  const penumbra = N.smoothstep(0.07, 0.72, edge)
  const tint = N.uniform(new T.Color(0x99e6ff))
  gateway.colorNode = N.vec3(0.016, 0.008, 0.037).add(tint.mul(
    halo.mul(1.7).add(arc.mul(1.12)).add(sparks.mul(0.25).mul(penumbra))))
  gateway.opacityNode = N.smoothstep(0.96, 0.81, edge)
  const hole = veil(new T.PlaneGeometry(2, 2), gateway)
  hole.renderOrder = 2
  function portal(x, y, z, size, angle = 0, color = 0xbe80ff, tilt = 0) {
    hole.position.set(x, y, z)
    hole.rotation.set(tilt, angle, 0, 'YXZ')
    hole.scale.set(size, size * (tilt ? 1 : 1.2), size)
    hole.visible = size > 0.017
    tint.value.set(color)
  }

  const shell = translucent()
  const shade = N.uniform(new T.Color()), weight = N.uniform(0.5)
  const world = N.positionLocal
  const swirl = N.vec3(world.x.mul(8), world.y.mul(13).sub(time.mul(0.84)), world.z.mul(8))
  const layers = N.mx_noise_float(swirl)
  const striae = N.smoothstep(0.36, 0.45, layers.abs())
  const rim = N.normalView.dot(N.positionViewDirection).abs().oneMinus().pow(2)
  const stripe = world.y.mul(71).add(layers.mul(4.6)).add(time.mul(3.13)).sin()
  const light = striae.mul(0.27).add(rim.mul(0.85)).add(stripe.mul(0.04)).add(0.039)
  shell.colorNode = shade.mul(light.mul(1.97).add(0.24)).add(N.vec3(0.02).mul(striae))
  shell.opacityNode = light.add(weight).clamp(0, 0.95)
  const globe = veil(new T.SphereGeometry(1, 58, 30), shell)
  function dome(x, y, z, size, color, alpha, height = size) {
    globe.position.set(x, y, z)
    globe.visible = true
    globe.scale.set(size, height, size)
    shade.value.set(color)
    weight.value = alpha
  }

  // A solid gradient at the advancing crest with a soft spray above. The
  // lower edge stays under the sand and is never visible through the wave.
  const storm = translucent()
  const q = N.uv(), salt = N.mx_noise_float(N.vec3(q.x.mul(7), q.y.mul(3).sub(time.mul(0.74)), time.mul(0.21)))
  const sand = N.mx_noise_float(N.vec3(q.x.mul(22), q.y.mul(5).sub(time.mul(1.16)), time.mul(0.13)))
  const lip = q.y.add(salt.mul(0.33)).add(sand.mul(0.071))
  storm.colorNode = N.mix(N.color(0x81422b), N.color(0xffcf7a),
    q.y.add(sand.mul(0.36)).add(salt.mul(0.57)).clamp(0, 1))
  storm.opacityNode = N.smoothstep(0.94, 0.59, lip).mul(N.smoothstep(0, 0.16, q.x))
    .mul(N.smoothstep(1, 0.84, q.x)).mul(0.91)
  const wall = new T.CylinderGeometry(1.36, 0.58, 1, 42, 8, true, -1.82, 3.64)
  const walls = [veil(wall, storm), veil(wall, storm)]
  function sandFront(index, x, y, z, angle, radius, h) {
    const o = walls[index]
    o.visible = true
    o.position.set(x, y + 0.41 * h, z)
    o.rotation.set(0, angle, 0)
    o.scale.set(radius, h, radius)
  }
  function begin(t) {
    time.value = t
    for (const o of glass) o.visible = false
  }
  function dispose() {
    for (const m of new Set(glass.map(o => o.material))) m.dispose()
    for (const g of new Set(glass.map(o => o.geometry))) g.dispose()
  }
  return { portal, dome, sandFront, begin, dispose }
}
