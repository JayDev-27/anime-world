import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { seoulLettering } from '../../shop-lettering.js'
import { Builder } from '../../jujutsu-kaisen/maps/fitout.js'
import { grain, skins } from '../../black-clover/maps/surface-nodes.js'
import { surfaceGroups } from '../../roam-batches.js'
import { canopyMaterial } from '../../canopy.js'
import { platformZero, sundial } from './platform-zero.js'
import { islandGroves } from './groves.js'
import { breach } from './rift.js'
import { climateBands, weather } from './climate.js'
import { smooth } from '../../../shared/terrain-math.js'
import {
  drawMap,
  portal,
  stops,
  floor,
  obstacle,
  ceiling,
  links,
  people,
  vertex,
  places,
  draws,
  sea,
  seabed,
  landExtent,
  portals,
  stairwell,inSubway,areaName,
} from './plan.js'
import './city.js'
import { boulevardTrees } from './avenues.js'
import { shopWindows } from './storefronts.js'
import { hapjeong, stationRoof, streetOcclusion } from './subway.js'
import './breaches.js'
const { PI, hypot } = Math
const glow = N.vec3(0.42, 0.76, 1)
const haze = 0x435581

function surfaces(hasWindows, night, below=false) {
  const m = new T.MeshStandardNodeMaterial()
  const p = N.positionWorld
  const uv = N.uv()
  const id = N.attribute('skin', 'float')
  const is = (k) => N.step(N.abs(id.sub(skins[k])), 0.5)
  const tint = N.attribute('color', 'vec3')
  const glass = is('glass'),
    metal = is('metal'),
    light = is('daylight')
  const joint = is('paving').add(is('ashlar')).add(is('rubble'))
  const grainA = N.texture(grain(), uv.mul(0.29)).r
  const grainB = N.texture(grain(), uv.mul(0.014)).r
  const stoneUV = uv.mul(N.vec2(0.64, 1.43))
  const seam = stoneUV
    .add(N.vec2(stoneUV.y.floor().mul(0.5), 0))
    .fract()
    .sub(0.5)
    .abs()
  const line = N.smoothstep(0.476, 0.496, seam.x.max(seam.y)).mul(joint)
  const block = N.texture(
    grain(),
    stoneUV
      .add(N.vec2(stoneUV.y.floor().mul(0.5), 0))
      .floor()
      .add(0.5)
      .div(256),
  ).r
  let relief = grainA
    .sub(0.5)
    .mul(0.185)
    .add(grainB.sub(0.5).mul(0.21))
    .add(block.sub(0.5).mul(0.27).mul(joint))
    .sub(line.mul(0.48))
  if(below){
    const panels=uv.mul(N.vec2(3.5,5.8))
    const cut=panels.fract().sub(.5).abs()
    const lines=N.smoothstep(.445,.492,cut.x.max(cut.y)).mul(is('tile'))
        .mul(N.smoothstep(.21,.72,N.fwidth(panels).length()).oneMinus())
    relief=relief.sub(lines.mul(.39))
  }
  if (!hasWindows) {
    // Carry the same bent bedding across neighbouring volcanic faces.
    // The second coordinate also has a slope on horizontal cavern floors.
    const shale=is('rock').add(is('slate'))
    const st=N.vec2(p.x.add(p.z.mul(.74)),p.y.add(p.z.mul(.32)).sub(p.x.mul(.08)))
    const body=N.texture(grain(),st.mul(.0032)).r
    const split=N.texture(grain(),st.mul(N.vec2(.009,.026))).r
    const wave=st.y.mul(1.58).add(body.mul(1.83)).add(split.mul(.18))
    const band=wave.fract().sub(.5).abs()
    const crease=N.smoothstep(.021,.082,band).oneMinus().mul(N.smoothstep(.06,.36,N.fwidth(wave)).oneMinus())
    relief=relief.add(shale.mul(body.sub(.5).mul(.65).add(split.sub(.5).mul(.49)).sub(crease.mul(.29))))
  }
  const paving = is('paving')
  // Fake diffuse bounce from the paired braziers and the processional
  // inlays. A pair of periodic distance fields replaces dozens of lights.
  const aisle = p.x.add(600).abs().min(p.x.abs())
  const groove = N.smoothstep(0.01, 1.4, aisle.sub(3.1).abs()).oneMinus()
  const temple = N.smoothstep(300, 350, p.x.abs().max(p.z.abs()))
  const amber = N.smoothstep(38, 54, p.z.negate()).max(N.step(400, p.z))
  const torch = N.mix(N.vec3(0.075, 0.38, 1), N.vec3(1, 0.275, 0.041), amber)
  const rhythm = p.z.add(64.5).div(7).fract().sub(0.5).mul(7)
  const dist = N.vec3(aisle.sub(5.42), p.y.sub(1.7), rhythm)
  const lamps = N.float(1).div(N.dot(dist, dist).mul(0.52).add(1))
  const ring = N.vec2(p.x.add(600), p.z.add(17)).length().sub(8.76)
  const band = N.smoothstep(0.06, 4.3, ring.abs())
    .oneMinus()
    .mul(N.smoothstep(0.3, 4, p.y).oneMinus())
  const spill = torch.mul(
    groove.mul(paving).mul(0.13).add(lamps.mul(0.4)).add(band.mul(0.16)).mul(temple),
  )
  const contact = N.smoothstep(0, 0.76, p.y).mul(0.27).add(0.73)
  // Dungeon batches contain no curtain walls. Leave the building-height
  // and occupancy lookups out of those programs, preserving all relief.
  if (hasWindows) {
    // Bay positions are based on actual floor heights. Shadows of blinds and
    // office partitions alternate behind the curtain wall.
    const bay = N.vec2(p.x.add(p.z).div(1.95), p.y.sub(5).div(3))
    // Interior frosted windows follow the local hour. The front dispensary
    // signs and medical equipment stay lit throughout the night.
    const dark = N.reference('value', 'float', night)
    const window = is('facade')
    const outside = N.mix(N.vec3(1.11,1.24,1.39),N.vec3(.018,.056,.14),dark)
    const sill = N.smoothstep(1.39,3.6,p.y).mul(.83).add(.52)
    const cell = bay.fract()
    const lit = N.texture(grain(), bay.floor().add(0.5).div(256)).r
    const frame = N.smoothstep(0.026, 0.037, cell.x)
      .mul(N.smoothstep(0.13, 0.15, cell.y))
      .mul(N.smoothstep(0.88, 0.93, cell.y).oneMinus())
    const blind = N.smoothstep(lit.mul(0.36).add(0.56), lit.mul(0.36).add(0.61), cell.y)
    const shine = N.smoothstep(0.75, 0.8, cell.y).mul(0.82).add(0.27)
    const occupied = N.smoothstep(0.51, 0.57, lit).mul(blind.mul(-0.4).add(1)).mul(frame).mul(shine)
    const glassLight = N.mix(glow, N.vec3(1, 0.59, 0.29), N.step(0.77, lit))
    const fresnel = N.dot(N.normalView, N.positionViewDirection).abs().oneMinus().pow(3)
    m.colorNode = tint
      .mul(relief.add(1))
      .mul(contact)
      .mul(N.mix(1, frame.mul(0.62).add(0.19), glass))
      .mul(window.mul(-.88).add(1))
    m.emissiveNode = tint
      .mul(light.mul(2.1))
      .add(outside.mul(sill).mul(window))
      .add(
        glassLight
          .mul(occupied)
          .mul(dark.mul(0.68).add(0.24))
          .add(glow.mul(fresnel.mul(0.35).add(0.028)))
          .mul(glass),
      )
      .add(tint.mul(0.15))
  } else {
    m.colorNode = tint.mul(relief.add(1)).mul(contact)
    m.emissiveNode = tint.mul(light.mul(1.92)).add(tint.mul(0.105)).add(spill)
  }
  if(below) {
    // Narrow turquoise spill from the service lights and radial falloff
    // around the lock. Simulate reflected light without more shadow passes.
    const hall=N.smoothstep(51,55,p.x)
    const dist=N.vec3(p.x.sub(81),p.y.add(4.64),p.z.add(114)).length()
    const halo=N.smoothstep(3.4,14,dist).oneMinus()
    const aisle=p.z.add(114).abs()
    const stripe=N.smoothstep(0,1.97,aisle.sub(1.64).abs()).oneMinus()
    const lines=p.x.sub(57.2).div(7.08).add(.5).fract().sub(.5).mul(7.08)
    const lamp=N.vec3(lines, p.y.add(5.7), aisle.sub(4.2))
    const wash=N.float(1).div(lamp.dot(lamp).mul(.27).add(1))
    const atlasLight=N.smoothstep(2.15,5.64,p.x.sub(22).abs()).mul(.084)
    const ceramic=N.mix(N.float(.28).add(atlasLight),N.float(.15),N.smoothstep(34,40,p.x))
    const pool=N.mix(ceramic,wash.mul(.61).add(stripe.mul(.11)).add(halo.mul(.73)),hall)
    const under=N.smoothstep(.04,.83,p.y.negate())
    m.emissiveNode=m.emissiveNode.add(N.vec3(.39,.76,1).mul(pool).mul(tint.add(.046)).mul(under))
  }
  m.roughnessNode = N.float(0.87)
    .sub(glass.mul(0.66))
    .sub(metal.mul(0.46))
    .sub(paving.mul(0.39))
    .add(relief.mul(0.23))
    .clamp(0.11, 1)
  m.metalnessNode = metal.mul(0.35).add(glass.mul(0.12))
  m.normalNode = N.normalize(N.normalView.add(N.vec3(relief.dFdx(), relief.dFdy(), 0).mul(0.38)))
  return m
}

// Road and pavement share one ground mesh. Metre-space grooves stay aligned
// across the entire grid, including both approaches to the river bridges.
function street(p, a, b) {
  const road = p.add(22).div(44).fract().sub(0.5).abs().mul(44)
  const curb = road.x.min(road.y)
  const side = N.smoothstep(4.78, 4.87, curb)
  const joint = p.mul(N.vec2(1.25, 2.5)).fract().sub(0.5).abs()
  const seam = N.smoothstep(0.452, 0.495, joint.x.max(joint.y))
  const block = N.texture(grain(), p.mul(N.vec2(1.25, 2.5)).floor().add(0.5).div(256)).r
  const tile = N.color(0x666579).mul(block.mul(0.21).add(0.98).sub(seam.mul(0.43)))
  const ribs = curb.mul(13).fract().sub(0.5).abs()
  const guide = N.smoothstep(0.14, 0.18, curb.sub(6.08).abs()).oneMinus()
  const concrete = N.mix(
    tile,
    N.color(0xe6ad45).mul(ribs.mul(0.83).add(0.67).sub(seam.mul(0.22))),
    guide,
  )
  const paint = N.smoothstep(0.024, 0.071, curb.sub(4.52).abs()).oneMinus()
  const gutter = N.smoothstep(.118,.151,curb.sub(4.751).abs()).oneMinus()
  const edge = N.smoothstep(.065,.099,curb.sub(4.89).abs()).oneMinus()
  const aggregate = N.texture(grain(), p.mul(.107)).r
  const tarmac = N.color(0x303640).mul(aggregate.mul(.52).add(.73)).mul(gutter.mul(-.17).add(1))
  const tar = N.mix(tarmac, N.color(0x96a2b4), paint)
  const wet = N.smoothstep(0.32, 0.72, b.mul(0.76).add(a.mul(0.24)))
  const lane = N.mix(tar, concrete, side).mul(wet.mul(-0.22).add(1)).add(N.color(0x656878).mul(edge))
  // Corner lamps at (±5.37, ±9.07) and the cool spill of the tenant strips.
  const lamp = road.sub(N.vec2(5.37, 9.07)).length()
  const pool = N.smoothstep(0, 6.5, lamp).oneMinus()
  const band = N.smoothstep(2.6, 8.2, curb).mul(side.oneMinus().mul(0.9).add(0.15))
  const light = N.vec3(1, 0.55, 0.23)
    .mul(pool.mul(0.17))
    .add(glow.mul(band.mul(0.16)))
  return { lane, light, roughness: N.float(0.52).add(side.mul(0.22)).sub(wet.mul(0.31)) }
}
function land(i, group) {
  const [x, z, r, grass, rock] = places[i]
  const extent = landExtent(r)
  const geo = new T.PlaneGeometry(extent * 2, extent * 2, extent / 2, extent / 2).rotateX(-PI / 2)
  const pos = geo.attributes.position
  for (let j = 0; j < pos.count; j++) pos.setY(j, vertex(x + pos.getX(j), z + pos.getZ(j)))
  if(i===0){
   const indices=geo.index.array, keep=[]
   for(let j=0;j<indices.length;j+=3){
     const a=indices[j],b=indices[j+1],c=indices[j+2]
     const cx=(pos.getX(a)+pos.getX(b)+pos.getX(c))/3
     const cz=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3
     if(!stairwell(cx,cz))keep.push(a,b,c)
   }
   geo.setIndex(keep)
  }
  geo.computeVertexNormals()
  const m = new T.MeshStandardNodeMaterial()
  const p = N.positionWorld.xz
  const a = N.texture(grain(), p.mul(0.34)).r,
    b = N.texture(grain(), p.mul(0.017)).r
  const slope = N.normalWorldGeometry.y
  const dry = N.mix(N.color(rock), N.color(grass), N.smoothstep(0.58, 0.93, slope))
  const city = i === 0 ? street(p, a, b) : null
  const edge = N.smoothstep(170, 183, p.abs().x.max(p.abs().y))
  const soil = city ? N.mix(city.lane, dry, edge) : dry
  const base = N.mix(N.color(0x365368), soil, N.smoothstep(-0.95, -0.25, N.positionWorld.y))
  m.colorNode = base.mul(a.mul(0.2).add(0.76).add(b.mul(0.24)))
  m.roughnessNode = city ? city.roughness : a.mul(0.25).add(0.64)
  m.normalNode = N.normalize(N.normalView.add(N.vec3(a.dFdx(), a.dFdy(), 0).mul(i ? 0.23 : 0.084)))
  m.emissiveNode = base.mul(0.12)
  if (city)
    m.emissiveNode = m.emissiveNode.add(
      city.light.mul(edge.oneMinus()).mul(N.smoothstep(-0.5, 0, N.positionWorld.y)),
    )
  if (i === 2) {
    // Wind ripples and a compressed blue trail through the drift field.
    const wind = N.texture(grain(), p.mul(N.vec2(0.003, 0.031))).r
    const route = p.x.sub(600).sub(p.y.mul(0.096).sin().mul(1.24)).abs()
    const track = N.smoothstep(0.39, 2.8, route.add(wind.sub(0.5).mul(1.62)))
      .oneMinus()
      .mul(N.smoothstep(91, 110, p.y.abs()).oneMinus())
    const ice = N.smoothstep(0.31, 0.68, wind.mul(0.59).add(b.mul(0.41)))
    const shade = N.mix(N.vec3(0.57, 0.71, 0.86), N.vec3(0.96, 0.98, 1), ice)
    m.colorNode = m.colorNode.mul(shade).mul(N.mix(N.vec3(1), N.vec3(0.48, 0.66, 0.83), track))
    m.roughnessNode = N.float(0.94).sub(ice.mul(0.17)).sub(track.mul(0.33))
    m.emissiveNode = base.mul(0.054)
  }
  if (i === 3) {
    const hot = p.x.mul(1.2).add(b.mul(9)).sin().abs().mul(0.73)
    m.emissiveNode = N.color(0xff631b).mul(N.smoothstep(0.013, 0.046, hot).oneMinus().mul(0.9))
  }
  const ground = new T.Mesh(geo, m)
  ground.userData.fixedBatch = true
  ground.position.set(x, 0, z)
  ground.receiveShadow = true
  group.add(ground)
  return ground
}
function ocean(scene, time) {
  const m = new T.MeshStandardNodeMaterial({
    roughness: 0.22,
    metalness: 0.16,
    transparent: true,
    depthWrite: false,
  })
  const p = N.positionWorld.xz
  // The continuous sea plane cannot show through below-street platforms.
  m.maskNode=p.x.sub(44).abs().greaterThan(40).or(p.y.add(112).abs().greaterThan(18))
  const a = N.texture(grain(), p.mul(0.056).add(time.mul(0.017))).r
  const b = N.texture(grain(), p.mul(N.vec2(0.019, 0.087)).sub(time.mul(0.023))).r
  const ripple = a.mul(0.6).add(b.mul(0.4))
  const n = N.vec3(ripple.sub(0.5).mul(0.43), 1, b.sub(0.5).mul(0.33)).normalize()
  m.normalNode = N.cameraViewMatrix.mul(N.vec4(n, 0)).xyz.normalize()
  const rim = N.dot(m.normalNode, N.positionViewDirection).clamp().oneMinus().pow(3)
  m.colorNode = N.mix(N.color(0x145375), N.color(0x62aeb7), ripple)
  // At swim height the sightline can leave a tile well before the surface
  // point does. Measure the margin at the bottom along that same ray.
  const ray = N.positionWorld.sub(N.cameraPosition)
  const travel = ray.xz.mul(sea - seabed).div(ray.y.negate().max(0.001)).toVar()
  const bottom = p.add(travel).toVar()
  let margin = N.float(0)
  for (const [x, z, radius] of places) {
    const offset = bottom.sub(N.vec2(x, z)).abs()
    margin = margin.max(N.float(landExtent(radius)).sub(offset.x.max(offset.y)))
  }
  // Keep the last full cell opaque. At grazing angles stop transmitting
  // before the projected point can reach a different island.
  const clear = N.smoothstep(8 * 8, 48 * 48, N.dot(travel, travel)).oneMinus()
  const transmission = N.smoothstep(4, 28, margin).mul(clear)
  m.opacityNode = N.mix(N.float(1), rim.mul(0.22).add(0.76), transmission)
  m.emissiveNode = glow.mul(rim.mul(0.21).add(N.smoothstep(0.72, 0.92, ripple).mul(0.23)))
  const water = new T.Mesh(new T.PlaneGeometry(4400, 4400).rotateX(-PI / 2), m)
  water.position.y = sea
  scene.add(water)
  return water
}

function atmosphere(scene) {
  const sky = new T.MeshBasicNodeMaterial({ side: T.BackSide, depthWrite: false, fog: false })
  const top = N.uniform(new T.Color()),
    bottom = N.uniform(new T.Color())
  const d = N.positionWorld.sub(N.cameraPosition).normalize()
  const v = d.xz.div(d.y.abs().max(0.06))
  const cloud = N.texture(grain(), v.mul(0.02))
    .r.mul(0.71)
    .add(N.texture(grain(), v.mul(0.081)).r.mul(0.29))
  const rays = N.dot(d, N.vec3(-0.43, 0.43, -0.794).normalize()).max(0)
  const backdrop = N.mix(bottom, top, N.smoothstep(-0.04, 0.65, d.y))
  sky.colorNode = backdrop
    .mul(N.smoothstep(0.37, 0.78, cloud).mul(0.34).add(0.86))
    .add(glow.mul(rays.pow(14).mul(0.18).add(rays.pow(740).mul(0.92))))
  const dome = new T.Mesh(new T.SphereGeometry(800, 36, 21), sky)
  dome.userData.realmSky = true
  dome.renderOrder = 9
  scene.add(dome)
  const a = new T.Color(),
    b = new T.Color()
  return (camera, body) => {
    dome.position.copy(camera.position)
    top.value.setHex(0x222f50)
    bottom.value.setHex(haze)
    for (const [x, z, r, , , skyColor, fog] of places) {
      const weight = 1 - smooth(hypot(body.x - x, body.z - z), r + 25, r + 120)
      top.value.lerp(a.setHex(skyColor), weight)
      bottom.value.lerp(b.setHex(fog), weight)
    }
    if (scene.background?.isColor) scene.background.copy(bottom.value)
  }
}

function near(body, x, z, r2) {
  const dx = body.x - x,
    dz = body.z - z
  return dx * dx + dz * dz < r2
}
export function build(scene, clock, { night = { value: 1 } } = {}) {
  const terrain = new T.Group()
  scene.add(terrain)
  const groveMaterial = canopyMaterial(night)
  const painter = surfaces(true, night),
    stonework = surfaces(false),
    tiles = new Map(),
    labels = new Builder()
  for (const [x, z, y, draw] of draws) {
    const id = draw===hapjeong ? 'station' : Math.floor(x / 52) * 3000 + Math.floor(z / 52)
    if (!tiles.has(id)) tiles.set(id, new Builder())
    const k = tiles.get(id)
    k.at(x, y, z, 0, () => draw(k))
  }
  const exterior = []
  const hiddenByDeck = streetOcclusion()
  for (const [id,k] of tiles) {
    labels.signs.push(...k.signs)
    const material = id==='station' ? surfaces(false,night,true) : k.skin.includes(skins.glass) ? painter : stonework
    const mesh = k.skin.includes(skins.canopy)
      ? surfaceGroups(k.build(), { material, groveMaterial }, ['material','groveMaterial'],
          skin => skin === skins.canopy ? 1 : 0)
      : new T.Mesh(k.build(), material)
    if (id !== 'station') exterior.push(mesh)
    mesh.userData.fixedBatch = true
    mesh.castShadow = mesh.receiveShadow = true
    terrain.add(mesh)
  }
  const panes = shopWindows(night)
  exterior.push(panes)
  terrain.add(panes)
  const canopy = stationRoof()
  terrain.add(canopy)
  const underpass = new Builder()
  platformZero(underpass)
  const tunnel = new T.Mesh(underpass.build(), surfaces(false,night,true))
  tunnel.receiveShadow=true
  tunnel.userData.fixedBatch=true
  scene.add(tunnel)
  labels.signs.push(...underpass.signs)
  terrain.add(labels.placards(seoulLettering))
  for (let i = 0; i < places.length; i++) exterior.push(land(i, terrain))
  const time = N.reference('value', 'float', clock)
  const water = ocean(scene, time)
  const breaches = new T.Group()
  terrain.add(breaches)
  const rings = portals.map(([x, z, c, dir]) => breach(breaches, x, z, c, dir, time))
  const sky = atmosphere(scene)
  const air = weather(scene, time)
  // Only entirely fog-hidden batches can retire. Save bounds in world metres.
  const ranges = terrain.children
    .map((mesh) => {
      if (!mesh.geometry) return null
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
      const sphere = mesh.geometry.boundingSphere
      return {
        mesh,
        x: mesh.position.x + sphere.center.x,
        z: mesh.position.z + sphere.center.z,
        r2: (sphere.radius + 450) ** 2,
      }
    })
    .filter(Boolean)
  const hideBoulevard = boulevardTrees(terrain,groveMaterial)
  const updateGroves = islandGroves(terrain, groveMaterial)
  let streetHidden = false
  return {
    solar: sundial(tunnel),
    update(t, dt, body, camera) {
      updateGroves(body, camera)
      // Behind a solid roof everywhere except the station cut. Keep the
      // far arch visible all the way from the platform, including on exit.
      tunnel.visible = (body.y < -.25 || camera.position.y < 0) && near(body,46,-114,75*75)
      scene.userData.sunless = body.y < -2 && camera.position.y < 0 && inSubway(body.x,body.z)
      water.position.x = body.x
      water.position.z = body.z
      sky(camera, body)
      const hidden = hiddenByDeck(camera)
      if (streetHidden !== hidden) {
        streetHidden = hidden
        hideBoulevard(hidden)
        for (const mesh of exterior) mesh.userData.cameraHidden = hidden
        breaches.visible = water.visible = !hidden
      }
      if (!hidden) for (const spin of rings) spin(t, body)
      for (const q of ranges) q.mesh.visible = near(body, q.x, q.z, q.r2)
      if (hidden) canopy.visible = false
      air(body)
    },
  }
}

export const world = {
  id: 'solo',
  realm: 'solo-leveling',
  fly: true,
  title: 'Solo Leveling',
  number: '07',
  half: 850,
  portal,
  stops,
  drawMap,
  links,
  people,
  build,
  climateBands,
  areaName,
  floor,
  obstacle,
  ceiling,
  water: (x,z) => inSubway(x,z)?-Infinity:sea,
  sky: 0x18233d,
  fog: haze,
  density: 0.0076,
  sun: 0xffdbbf,
  power: 2.38,
  ambient: 1.67,
}
