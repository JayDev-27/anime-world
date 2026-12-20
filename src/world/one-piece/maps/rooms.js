import { chambers } from './chambers.js'
import { tradeDetails } from './bench.js'
import { shopfront } from './shopfront.js'
import { furnish, livedIn, stairway } from './furnish.js'
import * as T from 'three'
import { kit, cream, gold, iron, brick, pi } from './kit.js'
import { workshop } from './workshop.js'
import { shopkeeper } from '../character/people.js'

function dispose(room) {
  const resources = new Set()
  room.traverse((o) => {
    if (o.geometry) resources.add(o.geometry)
    if (o.material) {
      resources.add(o.material)
      if (o.material.map) resources.add(o.material.map)
    }
    if (o.isInstancedMesh) resources.add(o)
  })
  for (const r of resources) r.dispose()
}
export function interiors(limit = 5) {
  const cache = new Map()
  return (plan) => {
    const key = plan.address.id * 2 + Number(plan.up)
    if (!cache.has(key)) {
      if (cache.size >= limit) {
        const oldest = cache.keys().next().value
        dispose(cache.get(oldest))
        cache.delete(oldest)
      }
      const built = plan.civic ? chambers(plan) : buildRoom(plan)
      if (plan.civic) floorShade(built, plan)
      cache.set(key, built)
    }
    const scene = cache.get(key)
    cache.delete(key)
    cache.set(key, scene)
    return scene
  }
}

// One batched shadow plane per footprint, including a narrow contact core and
// a soft edge. The upper storey and rugs share the same floor datum.
function floorShade(room, plan) {
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 local;
      varying vec2 size;
      void main(){
        size=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
        local=(uv-.5)*size;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 local;
      varying vec2 size;
      void main(){
        vec2 q=abs(local)-size*.5+.505;
        float d=length(max(q,0.))+min(max(q.x,q.y),0.);
        float shade=.34*(1.-smoothstep(-.13,.44,d))+.19*(1.-smoothstep(-.06,.116,d));
        gl_FragColor=vec4(.031,.011,.027,shade);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(), shadow, plan.blocks.length)
  const m = new T.Matrix4()
  plan.blocks.forEach(({ x, z, w, d }, i) => {
    m.makeScale(w + 0.89, d + 0.89, 1)
    m.setPosition(x, -z, 0)
    mesh.setMatrixAt(i, m)
  })
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.04
  room.add(mesh)
}

function buildRoom(plan) {
  const { width: w, depth: d, trim, wood, wall, up, address, blocks, win, home, style } = plan
  const room = new T.Scene()
  const ambient = new T.HemisphereLight(0xfff4db, 0xffcaa1, 1.49)
  room.add(ambient)
  const panes = new T.InstancedMesh(
    new T.BoxGeometry(0.074, 2.13, 1.26),
    new T.MeshBasicMaterial(),
    2 * win,
  )
  room.add(panes)
  const daylight = new T.Color(0x96d6f0),
    night = new T.Color(0x192a59)
  const sun = new T.DirectionalLight(0xffebc6, 1.24)
  sun.position.set(-2, 4, 3)
  room.add(sun)
  const lantern = new T.PointLight(0xffba68, 29, 11)
  lantern.position.set(0, 3.14, 0)
  room.add(lantern)
  const fill = new T.PointLight(0xa4d7ff, 15, 7)
  fill.position.set(w - 1.1, 2.43, 0.5)
  room.add(fill)
  floorShade(room, plan)
  const windows = { value: new T.Vector4(w, d, win, 1) }
  const k = kit(room, 909 + address.id * 2 + Number(up), undefined, windows)
  const { box, post, beam, ball, sign, finish, pick, rand } = k
  const stock = workshop(k, plan)
  const { item, signature, wheel, fittings } = stock
  const dark = 0x3e2830,
    height = (style === 'yard' ? 5.97 : 4.45) + (address.id % 4) * 0.14
  // Deep storerooms overlook the floor in the yards. The hall and arcade
  // families have lighter transverse ribs and glazed ceiling wells.
  if (!up) {
    const eave = height - 0.76
    if (plan.focus === 'gallery' || style === 'yard') {
      const x = w - 1.58
      box(wood, x, eave - 0.43, 0, 2.92, 0.247, 2 * d)
      for (let i = -4; i <= 4; i++) {
        const z = i * d * 0.217
        beam(wood, [w - 0.25, eave - 1.74, z], [w - 2.57, eave - 0.52, z], 0.175)
        box(trim, x, eave - 0.097, z, 1.42, 0.49, 0.732)
        for (const s of [-1, 1]) box(gold, x + s * 0.514, eave - 0.09, z, 0.07, 0.527, 0.747)
        post(iron, w - 2.963, eave, z, 0.062, 0.993, 0.061)
      }
      box(wood, w - 2.963, eave + 0.476, 0, 0.089, 0.081, 2 * d)
    }
    if (plan.focus === 'island' || style === 'hall') {
      for (let i = -3; i <= 3; i++) {
        const z = i * d * 0.294
        k.part(
          'arch',
          style === 'hall' ? cream : wood,
          0,
          height - 2.05,
          z,
          2 * w - 1.06,
          3.27,
          3.16,
        )
        for (const s of [-1, 1]) box(gold, s * (w - 0.57), height - 2.04, z, 0.431, 0.181, 0.395)
      }
    }
    if (plan.focus === 'corner' || style === 'studio') {
      for (let i = -2; i <= 2; i++) {
        box(i % 2 ? 0x80b7be : 0xbde1df, 0, height - 0.327, i * 1.095, w * 0.881, 0.082, 1.06)
        for (const s of [-1, 1])
          box(iron, s * w * 0.439, height - 0.327, i * 1.095, 0.076, 0.169, 1.097)
      }
    }
  }
  const count = Math.ceil(w * 5)
  for (let j = 0; j < count; j++) {
    const l = (w * 2) / count
    box(
      pick([0xbd8856, 0xa86739, 0xb37746, 0xc18458]),
      -w + l * (j + 0.5),
      -0.061,
      0,
      l - 0.006,
      0.12,
      d * 2 + 0.18,
    )
  }
  box(dark, 0, -0.146, 0, 2 * w, 0.115, 2 * d)
  box(wood, 0, height, 0, 2 * w + 0.39, 0.16, 2 * d + 0.1)
  for (const s of [-1, 1]) {
    box(wall, 0, height / 2, d * s, w * 2 + 0.2, height, 0.18)
    box(wall, s * w, height / 2, 0, 0.18, height, d * 2 + 0.16)
    for (const [y, h, c] of [
      [0.56, 1.12, trim],
      [0.149, 0.26, wood],
      [1.16, 0.121, wood],
      [1.23, 0.038, gold],
      [height - 0.23, 0.32, dark],
    ]) {
      box(c, 0, y, s * (d - 0.14), 2 * w, h, 0.135)
      box(c, s * (w - 0.14), y, 0, 0.135, h, 2 * d)
    }
    for (let i = 0; i < win; i++) {
      const z = (i - (win - 1) / 2) * ((d * 1.6) / win)
      const x = s * (w - 0.24)
      box(wood, x, 2.35, z, 0.167, 2.31, 1.49)
      panes.setMatrixAt(
        i + (s === 1 ? win : 0),
        new T.Matrix4().makeTranslation(x - s * 0.1, 2.38, z),
      )
      for (let j = 0; j < 6; j++) {
        const h = rand() * 0.7 + 0.2
        const u = z + 0.207 * (j - 2.5)
        k.part(
          'gable',
          j % 2 ? brick : 0xa95639,
          x - s * 0.168,
          1.32 + h,
          u,
          0.205,
          0.172,
          0.026,
          pi / 2,
        )
        for (let row = 0; row < Math.floor(h / 0.225); row++)
          box(iron, x - s * 0.172, 1.452 + 0.225 * row, u, 0.025, 0.109, 0.063)
        box(
          pick([cream, 0xe8b4a0, 0x98b4b8]),
          x - s * 0.149,
          1.32 + h / 2,
          z + 0.207 * (j - 2.5),
          0.022,
          h,
          0.209,
        )
      }
      for (const v of [-1, 0, 1]) {
        box(cream, x - s * 0.192, 2.35, z + v * 0.63, 0.066, 2.18, 0.052)
        box(cream, x - s * 0.192, 2.35 + v * 1.06, z, 0.066, 0.044, 1.29)
      }
      box(wood, x - s * 0.19, 1.28, z, 0.546, 0.158, 1.77)
      for (const t of [-1, 1])
        for (let j = 0; j < 3; j++)
          post(trim, x - s * 0.238, 2.43, z + t * (0.622 + j * 0.098), 0.141, 2.24, 0.141)
    }
  }
  const furniture = furnish(k, plan, stock, height, room)
  livedIn(k, plan, stock)
  for (let i = -3; i <= 3; i++) {
    const z = i * d * 0.306
    box(dark, 0, height - 0.18, z, w * 2, 0.23, 0.184)
    for (const s of [-1, 1])
      box(wood, s * (w - 0.63), height - 0.667, z, 0.18, 1.46, 0.17, 0, 0, -s * 0.803)
  }
  if (style === 'arcade' || plan.layout === 'office') {
    const nx = Math.ceil(w * 3.18),
      nz = Math.ceil(d * 3.18)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = ((2 * (i + 0.5)) / nx - 1) * w,
          z = ((2 * (j + 0.5)) / nz - 1) * d
        box(
          (i + j) % 2 ? cream : style === 'hall' ? 0x435464 : 0xb76846,
          x,
          0.003,
          z,
          (2 * w) / nx - 0.009,
          0.009,
          (2 * d) / nz - 0.009,
        )
        box(trim, x + w / nx, 0.009, z + d / nz, 0.132, 0.007, 0.132, pi / 4)
      }
  } else if (style !== 'yard' && plan.layout !== 'bunkhouse') {
    const rug = pick([0x23747b, 0x943930, 0x304c71, 0x92522f])
    const rw = w * 0.75
    box(rug, 0.22, 0.014, 0.86, rw, 0.028, 4.22)
    for (const s of [-1, 1]) {
      box(gold, 0.22 + s * (rw / 2 - 0.13), 0.031, 0.86, 0.038, 0.01, 4.04)
      box(gold, 0.22, 0.031, 0.86 + s * 1.977, rw - 0.26, 0.01, 0.044)
      for (let j = -8; j <= 8; j++)
        box(
          cream,
          0.22 + s * (rw / 2 - 0.233),
          0.032,
          0.86 + j * 0.209,
          0.101,
          0.012,
          0.101,
          pi / 4,
        )
    }
  }
  if (!up) {
    const b = blocks.find((b) => b.type === 'counter')
    if (style === 'arcade' && !plan.keeper.yaw) {
      for (let i = 0; i < 13; i++) {
        const x = b.x + (i - 6) * 0.355
        const color = i % 2 ? cream : trim
        box(color, x, 3.174, b.z, 0.354, 0.088, 1.526, 0, 0.374)
        ball(color, x, 2.892, b.z + 0.698, 0.354, 0.394, 0.11)
        box(color, x, 2.978, b.z + 0.69, 0.355, 0.224, 0.092)
      }
      for (const s of [-1, 1])
        beam(
          wood,
          [b.x + s * 2.19, 2.985, b.z + 0.684],
          [b.x + s * 2.19, height, b.z + 0.684],
          0.06,
        )
    } else if (style === 'yard') {
      for (const s of [-1, 1]) {
        const x = s * (w - 1.57)
        for (const z of [-3.7, -0.44, 2.79]) {
          beam(iron, [x, height, z], [x, 3.57, z], 0.047)
          wheel(x, 3.289, z, 0.321)
          for (let i = 0; i < 3; i++)
            k.part('arch', 0xc7995b, x, 3.06, z + i * 0.046, 0.567, 1.44, 0.63, 0, 0, pi)
        }
        for (const y of [3.77, 3.96, 4.15]) box(wood, x, y, 0, 0.452, 0.175, d * 1.79)
      }
    } else if (style === 'hall' && !plan.keeper.yaw) {
      for (const s of [-1, 1]) {
        const x = b.x + s * (b.w / 2 - 0.07)
        post(trim, x, 2.235, b.z, 0.19, 2.59, 0.19)
        for (const y of [1.148, 3.171, 3.37]) post(gold, x, y, b.z, 0.274, 0.096, 0.274)
      }
      box(wood, b.x, 3.46, b.z, b.w + 0.42, 0.219, 0.343)
      for (let j = -4; j <= 4; j++)
        post(gold, b.x + j * b.w * 0.112, 3.012, b.z, 0.039, 0.712, 0.039)
      box(gold, b.x, 2.674, b.z, b.w, 0.06, 0.067)
    } else {
      for (let i = -6; i <= 6; i++) {
        const x = i * 0.48
        const y = 3.15 + 0.016 * i * i
        k.part(
          'gable',
          pick([gold, trim, brick, cream]),
          x,
          y,
          -0.482,
          0.437,
          0.573,
          0.018,
          0,
          0,
          pi,
        )
        if (i < 6)
          beam(wood, [x, y, -0.482], [x + 0.48, 3.15 + 0.016 * (i + 1) ** 2, -0.482], 0.026)
      }
    }
  }
  function table(b) {
    const { x, z, w, d, h } = b
    box(wood, x, h - 0.068, z, w, 0.136, d)
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        box(dark, x + s * (w / 2 - 0.102), h / 2, z + t * (d / 2 - 0.1), 0.107, h, 0.107)
  }
  function display(b) {
    const { x, z, w, d, h } = b
    box(dark, x, h / 2, z, w, h, d)
    for (const s of [-1, 1]) box(wood, x + s * (w / 2 - 0.064), h / 2, z + d * 0.5, 0.128, h, 0.097)
    const n = Math.max(1, Math.floor((w - 0.16) / 0.421))
    const shelves = Math.floor(h / 0.57)
    for (let j = 0; j < shelves; j++) {
      const y = 0.16 + (j * h) / shelves
      box(wood, x, y, z + d * 0.48, w, 0.091, 0.46)
      for (let i = 0; i < n; i++) {
        if (rand() < 0.115) continue
        item(
          x + (i - (n - 1) / 2) * 0.425,
          y + 0.047,
          z + d * 0.51,
          up
            ? pick(['book', 'cloth', 'mail', address.trade.stock])
            : rand() < 0.25
              ? pick(['glass', 'book', 'mail', 'cloth'])
              : undefined,
        )
      }
    }
  }
  for (const b of blocks) {
    const { x, z, w: span, d: depth, h, type } = b
    if (furniture(b)) continue
    if (['hull', 'loft', 'tools', 'timber', 'menu', 'safe', 'porthole'].includes(type)) {
      fittings(b)
    } else if (type === 'stairs') {
      stairway(k, plan, b, height)
    } else if (type === 'rack' || type === 'cabinet') {
      display(b)
    } else if (type === 'counter' || type === 'return') {
      box(wood, x, h / 2, z, span, h, depth)
      const n = Math.ceil(span / 0.61)
      for (let j = 0; j < n; j++)
        box(
          trim,
          x + span * ((j + 0.5) / n - 0.5),
          h * 0.485,
          z + depth / 2,
          span / n - 0.048,
          h * 0.722,
          0.062,
        )
      box(gold, x, h - 0.14, z + depth / 2 + 0.04, span, 0.04, 0.036)
      box(0xcb8950, x, h, z, span + 0.09, 0.146, depth + 0.111)
      if (type === 'counter') {
        for (let j = 0; j < 3; j++) item(x - span / 2 + 0.266 + j * 0.426, h + 0.076, z)
        item(x + span / 2 - 0.28, h + 0.076, z, 'lamp')
      }
    } else if (type === 'bed' || type === 'daybed') {
      box(dark, x, 0.294, z, span, 0.531, depth)
      box(cream, x, 0.632, z, span - 0.02, 0.297, depth)
      box(trim, x, 0.778, z + depth * 0.117, span, 0.127, depth * 0.701)
      for (const s of [-1, 1])
        ball(cream, x + s * span * 0.24, 0.84, z - depth * 0.316, span * 0.439, 0.264, 0.55)
      box(wood, x, 0.624, z - depth * 0.5, span, 1.23, 0.122)
      for (let j = 0; j < 4; j++)
        box(gold, x, 0.847, z + depth * 0.339 + j * 0.041, span, 0.017, 0.022)
      if (address.trade.stock === 'inn' || plan.layout === 'bunkhouse') {
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            post(
              wood,
              x + a * (span / 2 - 0.067),
              1.19,
              z + b * (depth / 2 - 0.076),
              0.119,
              2.38,
              0.122,
            )
        box(wood, x, 1.894, z, span, 0.157, depth)
        box(cream, x, 2.052, z, span - 0.07, 0.183, depth - 0.04)
        box(trim, x, 2.183, z + depth * 0.092, span - 0.04, 0.117, depth * 0.756)
        ball(cream, x, 2.227, z - depth * 0.321, span * 0.802, 0.254, 0.46)
        for (let j = 1; j <= 6; j++)
          box(wood, x + span * 0.232, j * 0.263, z + depth * 0.5, 0.527, 0.081, 0.073)
        for (const s of [-1, 1])
          box(wood, x + span * 0.232 + s * 0.261, 1.07, z + depth * 0.5, 0.065, 2.062, 0.089)
      } else if (type === 'daybed') {
        box(trim, x - span * 0.455, 0.9, z, 0.194, 0.367, depth)
        for (let i = -2; i <= 2; i++)
          ball(
            i % 2 ? trim : cream,
            x + 0.197 * i,
            0.996,
            z - depth * 0.362,
            0.362,
            0.421,
            0.195,
            0,
            0,
            0.102 * i,
          )
      }
    } else if (type === 'wardrobe' || type === 'trunk') {
      box(wood, x, h / 2, z, span, h, depth)
      for (const s of [-1, 1]) {
        box(trim, x - span / 2, h * 0.5, z + s * depth * 0.226, 0.07, h * 0.88, depth * 0.41)
        ball(gold, x - span / 2 - 0.06, h * 0.46, z + s * 0.09, 0.11, 0.11, 0.11)
      }
    } else {
      table(b)
      if (type === 'signature') signature({ ...b, y: h })
      if (type === 'desk') {
        item(x - 0.45, h, z, 'lamp')
        item(x + 0.453, h, z, address.trade.stock)
        if (home === 'music') {
          ball(wood, x, h + 0.231, z, 0.393, 0.462, 0.168)
          ball(0xe8a452, x, h + 0.229, z + 0.042, 0.359, 0.451, 0.105)
          ball(dark, x, h + 0.29, z + 0.09, 0.128, 0.128, 0.018)
          box(dark, x, h + 0.642, z + 0.041, 0.087, 0.523, 0.069)
          box(wood, x, h + 0.96, z + 0.041, 0.135, 0.181, 0.084)
          box(iron, x, h + 0.131, z + 0.094, 0.23, 0.052, 0.04)
          for (let i = -2; i <= 2; i++)
            box(cream, x + i * 0.014, h + 0.545, z + 0.108, 0.004, 0.824, 0.006)
          for (const s of [-1, 1])
            for (let i = 0; i < 3; i++)
              ball(gold, x + s * 0.091, h + 0.906 + i * 0.048, z + 0.041, 0.059, 0.025, 0.021)
        } else if (home === 'garden') {
          post(brick, x, h + 0.14, z, 0.285, 0.29, 0.285)
          for (let j = 0; j < 7; j++)
            ball(
              greenLeaf(j),
              x + 0.093 * Math.sin(j),
              h + 0.36 + rand() * 0.43,
              z,
              0.119,
              0.312,
              0.118,
              0,
              0,
              Math.sin(j),
            )
        } else
          item(
            x,
            h,
            z,
            { letters: 'mail', reading: 'book', supper: 'bread', painting: 'mask' }[home],
          )
      }
      if (type === 'bistro' || type === 'wares') {
        for (let j = -1; j <= 1; j++)
          item(x + 0.39 * j, h, z, type === 'bistro' && j !== 0 ? 'coffee' : undefined)
        if (type === 'bistro')
          for (const s of [-1, 1]) {
            post(wood, x + s * 0.43, 0.277, z + 0.52, 0.118, 0.554, 0.118)
            post(trim, x + s * 0.43, 0.56, z + 0.52, 0.472, 0.083, 0.472)
          }
      }
    }
  }
  if (!up) {
    sign(
      address.title.toUpperCase(),
      -0.62,
      plan.layout === 'office' || plan.layout === 'parlour'
        ? 3.021
        : style === 'arcade'
          ? 2.777
          : 3.36,
      style === 'arcade' ? -d + 1.15 : -d + 0.953,
      3.79,
      style === 'arcade' ? 0.42 : 0.71,
      0,
      '#143748',
    )
    if (['keel', 'chart', 'rope', 'oar'].includes(address.trade.stock))
      wheel(-w + 1.13, 3.382, -d + 1.03, 0.615)
  } else {
    if (plan.layout === 'bunkhouse') wheel(1.594, 2.35, -d + 0.76, 0.779)
  }
  box(wood, 0, 1.405, d - 0.18, 1.75, 2.81, 0.184)
  box(trim, 0, 1.38, d - 0.304, 1.492, 2.72, 0.09)
  ball(gold, 0.58, 1.126, d - 0.401, 0.124, 0.124, 0.124)
  sign('EXIT', 0, 3.183, d - 0.245, 1.06, 0.39, pi)
  for (const s of [-1, 1]) {
    const x = s * 1.39
    post(iron, x, (height + 3.1) * 0.5, 0.35, 0.028, height - 3.1, 0.028)
    item(x, 2.78, 0.35, 'lamp')
  }
  const mist = { value: 0 }
  if (!up && ['bar', 'parlour'].includes(plan.layout)) {
    const b = blocks.find((f) => f.type === 'counter')
    const u = (plan.keeper.yaw ? b.d : b.w) * 0.248
    // The valve follows the same local counter frame as the boiler.
    const plume = new T.Mesh(
      new T.CylinderGeometry(0.153, 0.019, 0.765, 12, 24, true),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { t: mist },
        vertexShader: `
        uniform float t;
        varying vec2 v;
        void main(){
          v=uv;
          vec3 p=position;
          p.x+=uv.y*.096*sin(uv.y*6.3-t*2.3);
          p.z+=uv.y*.063*cos(uv.y*7.2-t*1.7);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
        fragmentShader: `
        uniform float t;
        varying vec2 v;
        void main(){
          float a=.05+.037*sin(10.*v.y-3.*t+sin(v.x*12.566));
          gl_FragColor=vec4(.89,.93,1.,a*(1.-smoothstep(.05,1.,v.y)));
          #include <colorspace_fragment>
        }`,
      }),
    )
    plume.position.set(
      b.x + Math.cos(plan.keeper.yaw) * u,
      b.h + 1.203,
      b.z - Math.sin(plan.keeper.yaw) * u,
    )
    room.add(plume)
  }
  if (!up) {
    shopfront(k, plan, height, stock)
    tradeDetails(k, plan, height)
  }
  finish()
  room.userData.host = up ? null : shopkeeper(room, plan)
  room.userData.illuminate = (day, time = 0) => {
    mist.value = time
    windows.value.w = day
    lantern.intensity = 29 + (1 - day) * 15
    sun.intensity = 0.18 + day * 1.06
    ambient.intensity = 0.79 + day * 0.7
    fill.intensity = 6 + day * 9
    panes.material.color.lerpColors(night, daylight, day)
  }
  return room
}
function greenLeaf(i) {
  return i % 2 ? 0x659043 : 0x42754e
}
