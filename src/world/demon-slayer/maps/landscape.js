import { forestCover, coverOrigin, coverScale } from './woodland.js'
import * as nodes from './material-nodes.js'
import { courtyard } from './courtyard.js'
import { highlands } from './highlands.js'
import * as T from 'three/webgpu'
import { ground, lamps, path, plateau, river, span } from './route.js'
function grain() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#e8e4de'
  ctx.fillRect(0, 0, 1024, 1024)
  const rng = T.MathUtils.seededRandom
  rng(392)
  for (let i = 0; i < 98000; i++) {
    const x = 1024 * rng(),
      y = 1024 * rng(),
      s = i < 800 ? 64 * rng() : 0.4 + 2 * rng() ** 4
    ctx.globalAlpha = i < 800 ? 0.042 : 0.38 * rng()
    ctx.fillStyle = rng() > 0.48 ? '#fff' : '#52473c'
    ctx.beginPath()
    ctx.ellipse(x, y, s, s * 0.64, rng(), 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 8
  return tex
}
export function landscape(scene) {
  const map = grain()
  const wetClock = { value: 0 },
    rain = { value: 0 },
    dusk = { value: 0 }
  const lampRow = lamps.filter(([x]) => x === 3.88).map(([, z]) => z)
  const material = new T.MeshStandardNodeMaterial({
    vertexColors: true,
    map,
    bumpMap: map,
    bumpScale: 0.038,
  })
  // Keep the texture on the material for scene disposal. The position-based
  // coverage is applied in mountainGround, not through the mesh's grain UVs.
  material.aoMap = forestCover(scene)
  nodes.mountainGround(material, {
    coverOrigin,
    coverScale,
    rain: rain,
    dusk: dusk,
    wetClock: wetClock,
    lampRow: { value: lampRow },
  })

  const paving = new T.MeshStandardNodeMaterial({ flatShading: true, map })
  nodes.wetPaving(paving, {
    rain: rain,
    dusk: dusk,
    wetClock: wetClock,
    lampRow: { value: lampRow },
  })
  courtyard(scene, paving)
  const update = highlands(scene, material)
  const dummy = new T.Object3D(),
    rocks = []
  const rand = T.MathUtils.seededRandom
  rand(457)
  function rock(x, y, z, w, h, d, tint) {
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(rand() * 0.3, rand() * 6, rand() * 0.45 - 0.225)
    dummy.updateMatrix()
    rocks.push([dummy.matrix.clone(), new T.Color(tint).multiplyScalar(0.69 + rand() * 0.5)])
  }
  for (let i = 0; i < 2500; i++) {
    const z = rand() * 300 - 119
    const x = river(z) + (i % 2 ? 1 : -1) * (4.28 + 1.16 * (rand() * 2 - 1) ** 3)
    const s = 0.09 + rand() ** 4 * 0.39
    if (!span(z))
      rock(x, ground(x, z) - s * 0.13, z, s, s * 0.5, s * 1.4, i % 4 ? 0x787568 : 0x595940)
  }
  for (let i = 0; i < 62; i++) {
    const x = 49 + 6.35 * Math.sin(i * 2.4),
      z = -39 + 4.15 * Math.cos(i * 2.4)
    rock(x, -0.34, z, 0.5 + rand() * 0.56, rand() * 0.84 + 0.34, 0.62, 0x877f72)
  }
  for (let i = 0; i < 2600; i++) {
    const z = rand() * 200 - 50,
      x = (rand() - 0.5) * 26
    if (Math.abs(path(x, z)) < 1.7)
      rock(
        x,
        ground(x, z),
        z,
        0.04 + rand() * 0.13,
        rand() * 0.046,
        0.095,
        z > 119 ? 0xe3edee : 0x978068,
      )
  }
  const stones = new T.InstancedMesh(
    new T.DodecahedronGeometry(1, 0),
    new T.MeshStandardNodeMaterial({ map, flatShading: true }),
    rocks.length,
  )
  // Blended moss and mineral seams at a fixed world scale across boulders.
  nodes.cliffRock(stones.material, { rain: rain })
  rocks.forEach(([matrix, tint], i) => {
    stones.setMatrixAt(i, matrix)
    stones.setColorAt(i, tint)
  })
  stones.receiveShadow = true
  scene.add(stones)
  const water = nodes.mountainRunoff({
    uniforms: {
      time: { value: 0 },
      night: { value: 0 },
      storm: { value: 0 },
      wake: { value: new T.Vector3() },
    },
    fog: true,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const flow = new T.PlaneGeometry(11.6, 960, 1, 1920).rotateX(-Math.PI / 2)
  const v = flow.attributes.position
  let center
  function stream(z) {
    const next = Math.round(z / 80) * 80
    if (center !== undefined && Math.abs(z - center) < 176) return
    center = next
    for (let i = 0; i < v.count; i++) {
      const at = center - 480 + Math.floor(i / 2) * 0.5
      v.setXYZ(i, river(at) + (i % 2 ? 5.8 : -5.8), plateau(at) - 0.44, at)
    }
    v.needsUpdate = true
    flow.computeBoundingSphere()
  }
  scene.add(new T.Mesh(flow, water))
  const pool = new T.Mesh(new T.CircleGeometry(1, 64).rotateX(-Math.PI / 2), water)
  pool.position.set(49, -0.36, -39)
  pool.scale.set(6.8, 1, 4.5)
  scene.add(pool)
  return (t, n, player, shower = 0) => {
    wetClock.value = t
    rain.value = shower
    dusk.value = n
    update(player)
    stream(player?.z ?? 0)
    water.uniforms.time.value = t
    water.uniforms.night.value = n
    water.uniforms.storm.value = shower
    water.uniforms.wake.value.set(
      player?.x ?? 0,
      player?.z ?? 0,
      (player?.swim ?? 0) * (0.42 + 0.58 * (player?.gait ?? 0)),
    )
  }
}
