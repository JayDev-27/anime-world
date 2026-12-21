import * as T from 'three'

// UVs measured in metres on each instance keep the grain and fired tile scale
// constant across a lintel, a narrow sash and the entire inn roof.
function finish(kind, weather) {
  const m = new T.MeshLambertMaterial()
  m.customProgramCacheKey = () => 'smith-' + kind
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 grain;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec2 surface=abs(normal.x)>.5?size.zy:abs(normal.y)>.5?size.xz:size.xy;
      grain=uv*surface;
      ${kind === 'wood' ? 'if (surface.y>surface.x) grain=grain.yx;' : ''}
      grain.x+=floor(fract(dot(instanceMatrix[3].xz,vec2(.71,.29)))*13.);
    `,
      )
    s.fragmentShader =
      `varying vec2 grain;
      float timberHash(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
    ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 q=grain;
      float visible=1.-smoothstep(.015,.15,length(fwidth(q)));
      float dust=timberHash(floor(q*118.))-.5;
      ${
        kind === 'tile'
          ? `
        q*=vec2(4.,4.6);
        vec2 tile=fract(q);
        float seam=smoothstep(.0,.065,tile.y)*smoothstep(.0,.06,tile.x);
        float roll=sin(tile.x*6.28318);
        float shade=.79+.19*seam+.22*roll+.17*(timberHash(floor(q))-.5)+.19*pow(tile.y,6.);
        diffuseColor.rgb*=mix(.97,shade+.06*dust,visible);
      `
          : `
        float ring=q.y*215.+4.*sin(7.*q.y+1.6*q.x)+.8*sin(4.*q.x+33.*q.y);
        float streaks=sin(ring)*.067+.08*sin(ring*.22)+.13*(timberHash(vec2(0.,floor(ring)))-.5);
        diffuseColor.rgb*=1.+visible*(streaks+.13*dust);
      `
      }
    `,
      )
    if (kind === 'tile') {
      s.uniforms.roofWeather = weather
      s.fragmentShader =
        'uniform vec2 roofWeather;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        float glancing=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
        float crest=.54+.46*cos(grain.x*25.13);
        float highlight=glancing*(.3+.7*crest)*(.085+roofWeather.y*.14);
        outgoingLight*=1.-.23*roofWeather.y;
        outgoingLight+=mix(vec3(.62,.81,1.),vec3(.24,.48,1.),roofWeather.x)*highlight;
        #include <opaque_fragment>`,
        )
    }
  }
  return m
}

const pi = Math.PI
const cedar = 0x733c27,
  dark = 0x45271f,
  ash = 0x352831,
  oak = 0xa6643b,
  iron = 0x2c3240
const noren = [0x233857, 0x943433, 0x2c5757, 0x553456, 0x305473]

function batches(scene) {
  const box = new T.BoxGeometry()
  const shape = new T.Shape()
  shape.moveTo(-0.5, 0)
  shape.lineTo(0.5, 0)
  shape.lineTo(0, 1)
  shape.closePath()
  const end = new T.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)
  const plain = new T.MeshLambertMaterial()
  // A soft band below each overhang persists at night, when directional
  // shadow strength fades. Measure in local metres along the plaster.
  const wall = new T.MeshLambertMaterial()
  wall.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 wallUV;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      wallUV=vec2((position.y+.5)*length(instanceMatrix[1].xyz),abs(normal.z));
      `,
      )
    shader.fragmentShader =
      'varying vec2 wallUV;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float edge = mod(wallUV.x,3.2);
      float shade = 1.-smoothstep(1.94,3.08,edge)*(.24+.23*wallUV.y);
      diffuseColor.rgb*=shade*mix(.62,1.,smoothstep(.2,.91,wallUV.x));
      `,
      )
  }
  const paper = new T.MeshLambertMaterial({ emissive: 0xff9738 })
  const lampTime = { value: 0 }
  paper.onBeforeCompile = (shader) => {
    shader.uniforms.lampTime = lampTime
    shader.vertexShader =
      'varying vec3 screenUV;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      // Use the fixed sill height and panel width so sliding leaves stay lit.
      float seed = dot(vec2(instanceMatrix[3].y,length(instanceMatrix[0].xyz)),vec2(5.43,3.71));
      if(abs(length(instanceMatrix[1].xyz)-1.559)>.001) seed+=dot(instanceMatrix[3].xz,vec2(.73,.37));
      screenUV=vec3(uv,fract(sin(seed)*417.73));`,
      )
    shader.fragmentShader =
      'varying vec3 screenUV; uniform float lampTime;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
      #include <emissivemap_fragment>
      vec2 sheet=screenUV.xy;
      float seed=screenUV.z;
      vec2 center=sheet-vec2(.26+.48*seed,.43);
      float glow=exp(-4.8*dot(center,center));
      float edge=smoothstep(0.,.09,min(min(sheet.x,1.-sheet.x),min(sheet.y,1.-sheet.y)));
      vec2 thread=floor(sheet*vec2(58.,312.));
      float fiber=fract(dot(fract(thread*.1031),thread.yx+31.17))-.5;
      float pulp=1.+.14*fiber*(1.-smoothstep(.002,.016,length(fwidth(sheet))));
      diffuseColor.rgb*=pulp*(.81+.19*edge);
      totalEmissiveRadiance*=mix(vec3(.48,.31,.24),vec3(1.3,1.27,1.48),seed)
        *(.43+.68*glow+.09*edge+.024*sin(lampTime*4.+seed*30.))*pulp;`,
      )
  }
  const fire = new T.MeshBasicMaterial()
  const bulb = new T.LatheGeometry(
    Array.from({ length: 25 }, (_, i) => {
      const y = i / 24
      return new T.Vector2(0.34 + 0.13 * Math.sin(y * pi) + (i % 2) * 0.03, y - 0.5)
    }),
    16,
  )
  const weather = { value: new T.Vector2() }
  const types = {
    plain: [box, plain],
    plaster: [box, wall],
    wood: [box, finish('wood')],
    tile: [box, finish('tile', weather)],
    end: [end, plain],
    paper: [box, paper],
    bulb: [bulb, paper],
    pole: [new T.CylinderGeometry(0.5, 0.5, 1, 12), plain],
    coal: [box, fire],
    stone: [new T.DodecahedronGeometry(0.5), plain],
    badge: [new T.TorusGeometry(0.435, 0.065, 5, 18), plain],
  }
  // Keep each house (including both sliding panels) in one spatial cell.
  // Three can then reject whole blocks independently in the sun and camera passes.
  const blocks = new Map()
  let data
  function block(x, z) {
    const key = Math.floor(x / 40) + ',' + Math.floor((z + 16) / 48)
    if (!blocks.has(key)) blocks.set(key, {})
    data = blocks.get(key)
  }
  const matrix = new T.Matrix4(),
    q = new T.Quaternion(),
    rot = new T.Euler(0, 0, 0, 'YXZ')
  const position = new T.Vector3(),
    size = new T.Vector3()
  function place(parent, type, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    q.setFromEuler(rot.set(rx, ry, rz))
    matrix.compose(position.set(x, y, z), q, size.set(w, h, d)).premultiply(parent)
    const batch = (data[type] ??= { matrices: [], colors: [] })
    matrix.toArray(batch.matrices, batch.colors.length * 16)
    batch.colors.push(color)
  }
  const panels = new Map()
  // Save the closed matrices and the travel axis of each moving piece.
  // Updating a single doorway should never upload the other 26 facades.
  function slide(building, parent, travel, type, ...args) {
    place(parent, type, ...args)
    if (!panels.has(building)) panels.set(building, [])
    const batch = data[type]
    const offset = batch.matrices.length - 4
    panels
      .get(building)
      .push({ batch, offset, dx: travel * parent.elements[0], dz: travel * parent.elements[2] })
  }
  function move(building, amount) {
    for (const { batch, offset, dx, dz } of panels.get(building) ?? []) {
      const attr = batch.attr
      attr.array[offset] = batch.matrices[offset] + dx * amount
      attr.array[offset + 2] = batch.matrices[offset + 2] + dz * amount
      attr.addUpdateRange(offset, 3)
      attr.needsUpdate = true
    }
  }
  const distant = {
    badge: new T.TorusGeometry(0.435, 0.065, 3, 9),
    pole: new T.CylinderGeometry(0.5, 0.5, 1, 6),
    bulb: new T.LatheGeometry(
      [new T.Vector2(0.34, -0.5), new T.Vector2(0.5, 0), new T.Vector2(0.34, 0.5)],
      8,
    ),
  }
  const trim = []
  function flush() {
    for (const cell of blocks.values())
      for (const [type, { matrices, colors }] of Object.entries(cell)) {
        const [geometry, material] = types[type]
        const mesh = new T.InstancedMesh(geometry, material, colors.length)
        mesh.name = 'Swordsmith buildings / ' + type
        mesh.instanceMatrix.array.set(matrices)
        cell[type].attr = mesh.instanceMatrix
        mesh.computeBoundingSphere()
        // Include the full throw of the sash even when the door is closed.
        mesh.boundingSphere.radius += 2
        if (distant[type]) {
          const { center, radius } = mesh.boundingSphere
          trim.push({ mesh, near: geometry, far: distant[type], center, limit: (radius + 46) ** 2 })
        }
        const color = new T.Color()
        colors.forEach((c, i) => mesh.setColorAt(i, color.set(c)))
        mesh.castShadow = !['paper', 'coal', 'badge', 'bulb'].includes(type)
        mesh.receiveShadow = material !== fire
        scene.add(mesh)
      }
    let current,
      previous = 0
    return (t, night = 0, door, shower = 0, eye) => {
      if (eye)
        for (const { mesh, near, far, center, limit } of trim) {
          mesh.geometry = eye.distanceToSquared(center) > limit ? far : near
        }
      weather.value.set(night, shower)
      const target = door?.building
      const amount = target ? T.MathUtils.smoothstep(door.open, 0, 1) : 0
      if (current !== target || amount !== previous) {
        if (current && current !== target) move(current, 0)
        if (target) move(target, amount)
        current = target
        previous = amount
      }
      lampTime.value = t
      paper.emissiveIntensity = 0.08 + night * 0.92
      fire.color.setRGB(1.9, 0.85 + 0.25 * Math.sin(15 * t) + 0.12 * Math.sin(37 * t), 0.47)
    }
  }
  return { place, flush, slide, block }
}

function lantern(add, x, y, z, shade) {
  add('pole', dark, x, y + 0.46, z, 0.024, 0.52, 0.024)
  add('bulb', shade, x, y, z, 0.384, 0.55, 0.384)
  for (let s of [-1, 1]) {
    add('pole', ash, x, y + s * 0.29, z, 0.29, 0.07, 0.29)
    add('pole', 0xbb8342, x, y + s * 0.25, z, 0.302, 0.019, 0.302)
  }
  add('badge', dark, x, y, z + 0.19, 0.133, 0.133, 0.085)
  add('plain', dark, x, y, z + 0.195, 0.048, 0.048, 0.014, 0, 0, pi / 4)
}

function forge(add, w) {
  const x = Math.max(3.04, w * 0.26)
  add('plain', ash, x, 1.36, -0.022, w * 0.33, 2.1, 0.12)
  add('plain', iron, x, 0.66, 0.35, 1.42, 0.67, 1.09)
  for (let s of [-1, 1]) add('plain', 0x72544a, x + s * 0.56, 1.22, 0.31, 0.3, 0.56, 1.05)
  add('plain', 0x874830, x, 1.56, 0.28, 1.5, 0.22, 1)
  add('coal', 0xff661a, x, 1.21, 0.458, 0.86, 0.46, 0.08)
  for (let i = 0; i < 18; i++) {
    add(
      'coal',
      i % 3 === 1 ? 0xff4713 : 0xffb833,
      x + 0.35 * Math.sin(i * 32),
      1 + 0.04 * Math.sin(i),
      0.51 + i * 0.016,
      0.15,
      0.1,
      0.13,
      0,
      i,
      i,
    )
  }
  add('plain', iron, x, 1.96, 0.21, 1.1, 0.6, 0.76)
  add('pole', ash, x, 2.5, 0.2, 0.4, 0.58, 0.4)
  // Forging block, anvil and tongs on the threshold.
  add('pole', cedar, x - 1.14, 0.62, 0.87, 0.57, 0.64, 0.57)
  add('plain', iron, x - 1.14, 1.04, 0.87, 0.35, 0.23, 0.3)
  add('plain', iron, x - 1.14, 1.18, 0.87, 0.63, 0.09, 0.32)
  add('coal', 0xff682c, x - 1.14, 1.24, 0.87, 0.86, 0.041, 0.07, 0, 0.14)
  for (let i = 0; i < 4; i++) {
    const z = 0.31 + i * 0.21
    for (let j = 0; j < 4 - i; j++)
      add(
        'pole',
        i % 2 ? oak : cedar,
        -x - 0.55 + 0.12 * i + j * 0.23,
        z + 0.14,
        0.55,
        0.22,
        0.88,
        0.22,
        pi / 2,
      )
  }
}

function entry(add, slide, b, bay, timber) {
  const width = bay - 0.22,
    leaf = width / 2
  add('plain', 0x100d14, 0, 1.45, 0.042, width + 0.06, 2.2, 0.059)
  for (const h of [0.401, 2.527]) {
    add('wood', dark, 0, h, 0.157, width * 2, 0.076, 0.205)
    add('plain', 0xb48249, 0, h + 0.026, 0.228, width * 2, 0.012, 0.049)
  }
  for (const side of [-1, 1]) {
    const x = (side * leaf) / 2
    const pane = slide.bind(null, side * (leaf - 0.02))
    add('wood', dark, side * (leaf + 0.021), 1.45, 0.076, 0.081, 2.14, 0.15)
    pane('paper', b.kind === 'cabin' ? 0xe3ad76 : 0xefd1a3, x, 1.71, 0.188, leaf, 1.559, 0.028)
    pane('wood', timber, x, 0.694, 0.19, leaf, 0.52, 0.062)
    for (let i = 0; i < 5; i++) {
      const h = 0.445 + i * 0.103
      pane('wood', i % 2 ? timber : cedar, x, h + 0.041, 0.225, leaf - 0.02, 0.096, 0.013)
    }
    for (let i = 0; i <= 4; i++)
      pane(
        'wood',
        i % 4 ? timber : dark,
        x + leaf * (i / 4 - 0.5),
        1.464,
        0.229,
        i % 4 ? 0.026 : 0.048,
        i % 4 ? 1.521 : 2.069,
        0.051,
      )
    for (let i = 0; i <= 6; i++)
      pane('wood', timber, x, 0.962 + i * 0.25, 0.219, leaf, i % 6 ? 0.028 : 0.058, 0.044)
    pane('plain', iron, side * 0.098, 1.302, 0.244, 0.096, 0.249, 0.026)
    pane('plain', 0xc38c52, side * 0.098, 1.302, 0.263, 0.059, 0.192, 0.012)
    pane('plain', 0x312328, side * 0.098, 1.302, 0.273, 0.037, 0.158, 0.013)
  }
}

function facade(add, b, width, front, variant, timber, cloth, slide) {
  const { floors, kind } = b
  const cabin = kind === 'cabin'
  const large = kind === 'inn' || kind === 'hall'
  const bays = Math.max(3, Math.floor(width / 4) * 2 + 1)
  const bay = width / bays
  const l = width / 2
  add('wood', dark, 0, 0.34, 0, width, 0.21, 0.21)
  for (let i = 0; i <= bays; i++) {
    const x = bay * i - l
    add('wood', timber, x, 1.6 * floors, 0, 0.146, 3.2 * floors, 0.164)
  }
  for (let f = 0; f < floors; f++) {
    const y = f * 3.2
    const bottom = f === 0
    const gallery = front && !bottom && (large || kind === 'bath' || variant % 4 === 1)
    add('wood', dark, 0, y + 3, 0, width, 0.23, 0.22)
    add('wood', timber, 0, y + 2.61, 0.04, width, 0.088, 0.13)
    if (!bottom) add('wood', dark, 0, y + 0.51, 0, width, 0.1, 0.18)
    for (let i = 0; i < bays; i++) {
      const x = bay * (i + 0.5) - l
      const door = front && bottom && i === (bays - 1) / 2
      if (door) {
        entry(add, slide, b, bay, timber)
        continue
      }
      if (front && bottom && kind === 'forge' && x > 0) continue
      if (!front && (i + variant + f) % 3 === 1) continue
      const wide = gallery
      const wh = wide ? 2.18 : bottom ? 1.22 : 1.34
      const wy = y + 2.53 - wh / 2
      const ww = bay - 0.22
      add('plain', dark, x, wy, 0.046, ww + 0.08, wh + 0.09, 0.054)
      add('paper', i % 2 ? 0xf9dfac : 0xf2d5a2, x, wy, 0.081, ww, wh, 0.022)
      add('wood', dark, x, wy - wh / 2, 0.08, ww + 0.15, 0.087, 0.24)
      const lattice = wide || (front ? (i + variant) % 4 !== 0 : variant % 2)
      const n = lattice ? 6 : 10
      for (let k = 1; k < n; k++)
        add(
          'wood',
          timber,
          x + ww * (k / n - 0.5),
          wy,
          0.111,
          k === n / 2 ? 0.063 : 0.03,
          wh,
          0.055,
        )
      if (lattice)
        for (let k = 1; k < (wide ? 6 : 4); k++)
          add('wood', timber, x, wy + wh * (k / (wide ? 6 : 4) - 0.5), 0.104, ww, 0.029, 0.037)
      if (wide) {
        add('wood', timber, x, y + 0.65, 0.1, ww, 0.55, 0.073)
        add('plain', iron, x - 0.13, y + 1.29, 0.15, 0.04, 0.2, 0.025)
      } else if (bottom) {
        add('wood', timber, x, 0.852, 0.04, bay - 0.11, 0.84, 0.083)
        for (let j = 1; j < 7; j++)
          add('wood', dark, x + bay * (j / 7 - 0.5), 0.852, 0.09, 0.022, 0.84, 0.024)
      }
    }
    if (front) {
      const reach = gallery ? 1.1 : 0.83
      add('wood', dark, 0, y + 2.86, reach * 0.5, width + 0.35, 0.12, reach)
      add('tile', 0x56606b, 0, y + 2.99, 0.45, width + 0.43, 0.135, reach + 0.39, 0.24)
      for (let i = 0; i <= bays * 2; i++) {
        add('wood', timber, bay * i * 0.5 - l, y + 2.79, 0.43, 0.106, 0.106, reach + 0.21, 0.12)
      }
      if (gallery) {
        add('wood', dark, 0, y + 0.25, 0.5, width + 0.16, 0.17, 1.17)
        for (const h of [0.44, 1.19]) add('wood', timber, 0, y + h, 1, width, 0.084, 0.115)
        for (let i = 0; i <= bays * 5; i++)
          add('wood', timber, (bay * i) / 5 - l, y + 0.81, 1, 0.067, 0.86, 0.07)
      }
    }
  }
  if (!front) return
  add('wood', cedar, 0, 0.245, 0.56, width + 0.03, 0.22, 1.25)
  for (let i = 0; i < 5; i++)
    add('wood', i % 2 ? timber : cedar, 0, 0.36, 0.23 + i * 0.208, width, 0.047, 0.199)
  for (let i = 0; i <= bays; i++) add('wood', dark, i * bay - l, 0.05, 1, 0.16, 0.33, 0.16)
  if (cabin) {
    lantern(add, -1.49, 2.06, 0.68, 0xffaa59)
    return
  }
  add('pole', oak, 0, 2.52, 0.4, 0.056, bay * 1.45, 0.056, 0, 0, pi / 2)
  for (let i = -1; i <= 1; i++) {
    const x = i * bay * 0.389
    add('plain', cloth, x, 2.385, 0.4, bay * 0.382, 0.32, 0.041)
    add('badge', 0xffe6b9, x, 2.385, 0.425, 0.235, 0.235, 0.06)
    add('plain', 0xffe6b9, x, 2.385, 0.433, 0.11, 0.11, 0.018, 0, 0, pi / 4)
    add('plain', 0xeed5aa, x, 2.246, 0.425, bay * 0.382, 0.024, 0.015)
  }
  for (const sign of [-1, 1]) {
    const x = sign * (large || kind === 'forge' ? l - 0.63 : bay * 0.77)
    lantern(add, x, 2, 0.72, large ? 0xff663e : 0xffb666)
    if (large) add('wood', timber, x + sign * 0.37, 1.55, 0.89, 0.19, 2.48, 0.19)
  }
  if (b.id) {
    const slender = b.id === 'serpent' || b.id === 'mist'
    const wide = b.id === 'estate' || b.id === 'butterfly'
    const span = wide ? 3.24 : slender ? 1.58 : 2.28
    // Projecting tiled portico. Edge posts carry hand-painted knotwork
    // and alternating copper shoes outside the walkable opening.
    for (const s of [-1, 1]) {
      const x = s * span
      add('wood', timber, x, 1.61, 1.27, 0.176, 2.56, 0.176)
      for (const y of [0.49, 0.76, 2.32, 2.48])
        add('plain', 0xc78c55, x, y, 1.27, 0.215, 0.054, 0.215)
      add('wood', dark, x - s * 0.21, 2.48, 1.27, 0.09, 0.69, 0.12, 0, 0, -s * 0.8)
      if (wide || b.id === 'love') lantern(add, x - s * 0.35, 2.07, 1.22, cloth)
      for (let k = 0; k < (wide ? 3 : 1); k++) {
        const a = s * (span + 0.63 + k * 1.03)
        add('plain', cloth, a, 1.61, 0.276, 0.69, 1.82, 0.025)
        add('wood', dark, a, 2.55, 0.29, 0.86, 0.058, 0.103)
        for (const y of [0.8, 0.92, 2.39]) add('plain', 0xffdda2, a, y, 0.303, 0.69, 0.035, 0.018)
        add('badge', 0xffe3aa, a, 1.78, 0.307, 0.417, 0.417, 0.038)
        for (let j = 0; j < 3; j++)
          add(
            'plain',
            0xffe3aa,
            a,
            1.69 + j * 0.089,
            0.326,
            0.24,
            0.039,
            0.023,
            0,
            0,
            slender ? 0.3 : 0,
          )
      }
    }
    const length = span * 2 + 0.79
    add('wood', dark, 0, 2.77, 0.87, length, 0.15, 1.92, 0.21)
    add('tile', 0x38465b, 0, 2.87, 0.87, length + 0.12, 0.09, 2, 0.21)
    for (let i = -12; i <= 12; i++)
      add('pole', iron, (i * length) / 25, 2.93, 0.86, 0.074, 2.03, 0.074, pi / 2 + 0.21)
    add('plain', 0xe3ad61, 0, 2.62, 1.828, length, 0.044, 0.053)
  }
  // Exposed rafters with wedge supports, copper shoes and rain chains.
  for (const sign of [-1, 1]) {
    const edge = sign * (l - 0.21)
    add('wood', timber, edge, 1.57, 1.01, 0.125, 2.46, 0.13)
    add('plain', iron, edge, 0.49, 1.01, 0.155, 0.24, 0.162)
    add('plain', 0xc18746, edge, 0.603, 1.01, 0.158, 0.021, 0.166)
    add('wood', timber, edge - sign * 0.224, 2.548, 1.01, 0.083, 0.69, 0.105, 0, 0, -sign * 0.76)
    if (sign < 0 && variant % 3 !== 0) {
      for (let i = 0; i < 28; i++)
        add(
          'badge',
          0x805133,
          edge + 0.19,
          2.65 - i * 0.081,
          1.09,
          0.082,
          0.116,
          0.073,
          0,
          ((i % 2) * pi) / 2,
        )
      add('pole', 0x513c35, edge + 0.19, 0.449, 1.09, 0.253, 0.138, 0.253)
      add('pole', 0x789396, edge + 0.19, 0.522, 1.09, 0.204, 0.011, 0.204)
    }
  }
  if (kind === 'forge') forge(add, width)
  // The narrow guild sign is off the entrance axis. Its motif varies by
  // craft, while the resident houses use the same dyes as their curtains.
  if (kind !== 'house' || variant % 3 === 0) {
    const sx = kind === 'forge' ? -l + 1.35 : l - 1.04
    add('wood', dark, sx, 1.76, 0.219, 0.592, 1.508, 0.096)
    add('wood', oak, sx, 1.76, 0.271, 0.51, 1.429, 0.037)
    add('plain', cloth, sx, 1.76, 0.294, 0.451, 1.354, 0.016)
    const ivory = 0xffdfab
    if (kind === 'forge') {
      add('plain', ivory, sx, 1.764, 0.316, 0.043, 0.797, 0.019, 0, 0, -0.215)
      add('plain', ivory, sx + 0.081, 2.13, 0.316, 0.327, 0.138, 0.022, 0, 0, -0.215)
    } else if (kind === 'bath') {
      for (let j = -1; j <= 1; j++)
        for (let k = 0; k < 4; k++)
          add(
            'plain',
            ivory,
            sx + 0.122 * j + 0.029 * (k % 2),
            1.55 + k * 0.125,
            0.313,
            0.029,
            0.154,
            0.025,
            0,
            0,
            k % 2 ? 0.234 : -0.234,
          )
      add('plain', ivory, sx, 1.411, 0.313, 0.36, 0.046, 0.022)
    } else {
      for (let k = -1; k <= 1; k++)
        add('plain', ivory, sx, 1.76 + 0.326 * k, 0.317, 0.167, 0.167, 0.024, 0, 0, pi / 4)
    }
    for (const h of [1.17, 2.35]) add('plain', ivory, sx, h, 0.314, 0.397, 0.026, 0.017)
  }
}

// Ventilated ridge boxes interrupt the long roofline. Air grilles and
// the overhanging cap run on both sides of the ridge.
function clerestory(add, x, y, w, tint) {
  add('wood', dark, x, y + 0.28, 0, w, 1.36, 1.22)
  for (const side of [-1, 1]) {
    add('plain', 0x241f22, x, y + 0.652, side * 0.61, w - 0.16, 0.487, 0.055)
    for (let j = 0; j < 4; j++)
      add('wood', cedar, x, y + 0.47 + 0.121 * j, side * 0.66, w - 0.11, 0.049, 0.15, -side * 0.39)
    for (const k of [-1, 0, 1])
      add('wood', dark, x + k * (w / 2 - 0.037), y + 0.47, side * 0.674, 0.084, 0.966, 0.108)
    add('end', 0xe6d7b7, x + (side * w) / 2, y + 0.94, 0, 1.3, 0.36, 0.065, 0, pi / 2)
    add('wood', dark, x, y + 1.058, side * 0.512, w + 0.58, 0.148, 1.19, side * 0.495)
    add('tile', tint, x, y + 1.159, side * 0.512, w + 0.62, 0.079, 1.22, side * 0.495)
  }
  add('pole', iron, x, y + 1.472, 0, 0.146, w + 0.78, 0.146, 0, 0, pi / 2)
}

function roof(add, w, d, y, variant, kind, id) {
  const cabin = kind === 'cabin'
  const run = d * 0.5 + (cabin ? 1.15 : 0.86)
  const slope = 0.39 + 0.026 * (variant % 4)
  const rise = run * slope
  const width = w + 0.94
  const color = [0x465361, 0x454954, 0x5b5b61, 0x42525a][variant % 4]
  const ridge = y + rise - 0.16
  if (kind === 'forge') {
    clerestory(add, w * 0.23, ridge, 2.06, color)
  } else if (kind === 'bath' || (kind === 'house' && variant % 5 === 1)) {
    clerestory(add, 0, ridge, w * 0.34, color)
  }
  if (
    kind === 'inn' ||
    kind === 'hall' ||
    kind === 'bath' ||
    ['sound', 'water', 'mist', 'butterfly'].includes(id)
  ) {
    // A second, street-facing gable above the gallery. Its rear half
    // terminates inside the main pitch.
    const half = id === 'estate' ? 5.23 : kind === 'inn' ? 3.72 : 2.39
    const top = y + 0.32 + half * 0.55
    const z = run - 0.54
    add('end', 0xe8d6ae, 0, y - 0.09, z, half * 2, top - y + 0.09, 1.45)
    add('wood', dark, 0, y + 0.03, z + 0.75, half * 2, 0.19, 0.179)
    add('wood', dark, 0, (top + y) / 2, z + 0.767, 0.202, top - y, 0.176)
    for (const side of [-1, 1]) {
      add(
        'wood',
        cedar,
        side * half * 0.451,
        y + (top - y) * 0.21,
        z + 0.761,
        0.126,
        (top - y) * 0.48,
        0.122,
      )
      add(
        'wood',
        dark,
        side * half * 0.5,
        top - (top - y) * 0.5,
        z + 0.79,
        half * 1.245,
        0.159,
        0.202,
        0,
        0,
        -side * Math.atan((top - y) / half),
      )
      add(
        'tile',
        color,
        side * half * 0.5,
        top + 0.117 - (top - y) * 0.5,
        run - 1.56,
        half * 1.28,
        0.181,
        4.18,
        0,
        0,
        -side * Math.atan((top - y) / half),
      )
    }
    add('pole', iron, 0, top + 0.237, run - 1.55, 0.238, 4.43, 0.238, pi / 2)
    add('badge', 0xb78142, 0, top + 0.237, run + 0.686, 0.157, 0.157, 0.08)
    add('plain', dark, 0, y + 0.54, z + 0.883, 0.719, 0.719, 0.093, 0, 0, pi / 4)
    add('badge', 0xe6bd72, 0, y + 0.54, z + 0.951, 0.488, 0.488, 0.112)
    for (let k = 0; k < 6; k++) {
      const a = (k * pi) / 3
      add(
        'pole',
        0xe6bd72,
        0.136 * Math.sin(a),
        y + 0.54 + 0.136 * Math.cos(a),
        z + 0.957,
        0.092,
        0.048,
        0.092,
        pi / 2,
      )
    }
  }
  add('end', cabin ? cedar : 0xf4e0bc, 0, y - 0.2, 0, d, rise + 0.04, w, 0, pi / 2)
  for (const side of [-1, 1]) {
    const x = side * (w * 0.5 + 0.042)
    add('wood', dark, x, y - 0.08, 0, 0.146, 0.2, d)
    add('plain', dark, x, y + rise * 0.37, 0, 0.11, 0.62, 0.88)
    for (let k = -3; k <= 3; k++)
      add('wood', cedar, x + side * 0.055, y + rise * 0.37, k * 0.117, 0.08, 0.61, 0.049)
    let h = ridge
    // Break to a gentler pitch over the projecting rafters.
    for (const [from, to, pitch] of [
      [0, run * 0.76, slope],
      [run * 0.76, run, slope * 0.76],
    ]) {
      const length = to - from
      const mid = (to + from) * side * 0.5
      const cy = h - length * pitch * 0.5
      const a = side * Math.atan(pitch)
      const len = length * Math.hypot(1, pitch)
      add('wood', dark, 0, cy, mid, width, 0.17, len + 0.03, a)
      add('tile', color, 0, cy + 0.13, mid, width + 0.09, 0.105, len + 0.038, a)
      if (cabin) add('plain', 0xe2eeff, 0, cy + 0.31, mid, width + 0.116, 0.32, len + 0.06, a)
      for (const j of [-1, 1]) {
        add('wood', cedar, j * width * 0.5, cy - 0.022, mid, 0.111, 0.245, len + 0.08, a)
        add('plain', iron, j * width * 0.5, cy + 0.14, mid, 0.13, 0.113, len + 0.08, a)
      }
      h -= length * pitch
    }
    add('wood', dark, 0, h - 0.043, side * run, width, 0.18, 0.11)
    const count = Math.round(width / 0.32)
    for (let i = 0; i < count; i++) {
      const xx = width * ((i + 0.5) / count - 0.5)
      add('wood', cedar, xx, h - 0.067, side * (run - 0.45), 0.104, 0.13, 0.88, side * 0.28)
      if (!cabin)
        add(
          'pole',
          color,
          xx,
          h + 0.126,
          side * (run - 0.16),
          0.113,
          0.51,
          0.113,
          pi / 2 + side * 0.26,
        )
      else
        add(
          'stone',
          0xd3e2f4,
          xx,
          h + 0.302,
          side * (run - 0.03),
          0.66,
          0.31 + 0.244 * Math.cos(i * 2.77),
          0.45,
        )
    }
    if (!cabin) {
      const edge = side * (width * 0.5 - 0.182)
      for (let i = 0; i < 3; i++)
        add(
          'plain',
          i === 1 ? color : iron,
          edge + side * i * 0.047,
          ridge + 0.436 + i * 0.084,
          0,
          0.525 - 0.079 * i,
          0.09,
          0.42 - 0.05 * i,
        )
      add('pole', iron, edge + side * 0.217, ridge + 0.608, 0, 0.283, 0.285, 0.283, 0, 0, pi / 2)
      add('badge', 0xa19273, edge + side * 0.365, ridge + 0.608, 0, 0.166, 0.166, 0.063, 0, pi / 2)
    }
    add('pole', iron, side * width * 0.5, ridge + 0.254, 0, 0.394, 0.165, 0.394, 0, 0, pi / 2)
  }
  add('plain', cabin ? 0xe5eef4 : iron, 0, ridge + 0.21, 0, width, 0.285, 0.33)
  add(
    'pole',
    cabin ? 0xe5eef4 : color,
    0,
    ridge + 0.36,
    0,
    0.183,
    width + 0.23,
    0.183,
    0,
    0,
    pi / 2,
  )
}

export function buildArchitecture(scene, buildings) {
  const { place, flush, slide, block } = batches(scene)
  for (const b of buildings) {
    const { x, y, z, w, d, kind, floors, yaw } = b
    block(x, z)
    const variant = Math.abs(Math.round(x * 27 + z * 13))
    const cabin = kind === 'cabin'
    const timber = [cedar, 0x663729, 0x84492b, 0x623635][variant % 4]
    const cloth =
      b.tint ??
      (kind === 'bath' ? 0x305473 : kind === 'forge' ? 0x33364b : noren[variant % noren.length])
    const root = new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z)
    const add = place.bind(null, root)
    const h = 3.2 * floors
    const depth = d - 1.24
    add('plain', 0x68605a, 0, -0.22, 0, w, 0.92, d)
    add(
      cabin ? 'wood' : 'plaster',
      cabin ? cedar : [0xf1dbb5, 0xffeac8, 0xeed0a3][variant % 3],
      0,
      h / 2,
      -0.62,
      w,
      h,
      depth,
    )
    for (const side of [-1, 1]) {
      const sideWall = root
        .clone()
        .multiply(
          new T.Matrix4().makeRotationY((side * pi) / 2).setPosition(side * w * 0.5, 0, -0.62),
        )
      facade(place.bind(null, sideWall), b, depth, false, variant, timber, cloth)
    }
    for (const front of [false, true]) {
      const wall = root
        .clone()
        .multiply(
          new T.Matrix4()
            .makeRotationY(front ? 0 : pi)
            .setPosition(0, 0, front ? d * 0.5 - 1.24 : -d * 0.5),
        )
      facade(place.bind(null, wall), b, w, front, variant, timber, cloth, slide.bind(null, b, wall))
    }
    roof(
      place.bind(null, root.clone().multiply(new T.Matrix4().makeTranslation(0, 0, -0.62))),
      w,
      depth,
      h,
      variant,
      kind,
      b.id,
    )
  }
  return flush()
}
