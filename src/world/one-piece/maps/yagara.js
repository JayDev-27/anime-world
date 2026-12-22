import * as T from 'three'
import { kit, gold, pi } from './kit.js'

// Yagara Bull (ヤガラブル) — Water Seven's seahorse-like canal draft creatures.
// Detailed sculpted build matching the three anime reference sheets:
// smooth S-curved spotted neck, bulbous snout with wide white toothy grin,
// bulging eyes with catchlights, pleated fan crest & cheek fins, riveted
// leather bridle with torus rings & TubeGeometry rope reins, contoured
// buckled belly straps, wavy-trimmed ribbed gondola basket with tufted bucket
// seats, webbed fan flippers, and a sculpted curling tail with fan tail fin.
export const yagaraPalettes = {
  teal: {
    body: 0x2f9e90,
    belly: 0x82d3c4,
    spot: 0x193c42,
    fin: 0xf4f6f0,
    finRay: 0xaed2cf,
    bridle: 0x283d70,
    basket: '#8c2d48',
    pattern: '#f2efe8',
    basketHex: 0x8c2d48,
    patternHex: 0xf2efe8,
    rib: 0xdca980,
    seat: 0x5c3457,
    cushion: 0x73416c,
  },
  sand: {
    body: 0xc9be72,
    belly: 0xebe3a8,
    spot: 0x3b2c1d,
    fin: 0xf6f2e6,
    finRay: 0xcbc4ae,
    bridle: 0x6e2824,
    basket: '#d98f66',
    pattern: '#912224',
    basketHex: 0xd98f66,
    patternHex: 0x912224,
    rib: 0xe3b488,
    seat: 0xd89d78,
    cushion: 0xeab693,
  },
  moss: {
    body: 0x7bb03f,
    belly: 0xb9dc79,
    spot: 0x2b3d19,
    fin: 0xf5f3e7,
    finRay: 0xc1cfa6,
    bridle: 0x4f2a20,
    basket: '#dab464',
    pattern: '#8c4a2a',
    basketHex: 0xdab464,
    patternHex: 0x8c4a2a,
    rib: 0xe2ca8b,
    seat: 0x662c38,
    cushion: 0x823a48,
  },
}
export const yagaraVariants = ['teal', 'sand', 'moss']

// Build a smooth pleated fan fin with overlapping translucent-looking blades
// and raised tapering spine rays.
function pleatedFin(k, color, rayColor, blades, length, spread, thickness = 0.036, curveBack = 0) {
  for (let i = 0; i < blades; i++) {
    const u = blades > 1 ? i / (blades - 1) - 0.5 : 0
    const angle = u * spread + curveBack * u * u
    const reach = length * (1 - 0.16 * Math.abs(u * 2) ** 1.7)
    const bladeW = (reach * spread) / Math.max(blades - 0.5, 1) + 0.055
    const cx = Math.sin(angle) * reach * 0.5
    const cy = Math.cos(angle) * reach * 0.5
    const zStep = (i % 2) * 0.008
    k.box(color, cx, cy, zStep, bladeW, reach, thickness, 0, 0, -angle)
    k.ball(
      color,
      Math.sin(angle) * reach * 0.96,
      Math.cos(angle) * reach * 0.96,
      zStep,
      bladeW * 0.85,
      0.085,
      thickness * 0.95,
      0,
      0,
      -angle,
    )
    k.beam(
      rayColor,
      [0, 0.02, zStep + thickness * 0.55],
      [Math.sin(angle) * reach * 0.98, Math.cos(angle) * reach * 0.98, zStep + thickness * 0.45],
      0.02,
    )
  }
}

// Smooth tapering curved tube mesh (used for the S-curved neck, tail, and rope reins).
function taperedTube(points, radiusFn, material, radialSegs = 14, tubularSegs = 22) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const frames = curve.computeFrenetFrames(tubularSegs, false)
  const positions = []
  const uvs = []
  const indices = []
  const p = new T.Vector3()
  const v = new T.Vector3()
  for (let j = 0; j <= tubularSegs; j++) {
    const t = j / tubularSegs
    curve.getPointAt(t, p)
    const r = typeof radiusFn === 'function' ? radiusFn(t) : radiusFn
    const N = frames.normals[j]
    const B = frames.binormals[j]
    for (let i = 0; i <= radialSegs; i++) {
      const a = (i / radialSegs) * pi * 2
      v.copy(p)
        .addScaledVector(N, Math.cos(a) * r)
        .addScaledVector(B, Math.sin(a) * r)
      positions.push(v.x, v.y, v.z)
      uvs.push(i / radialSegs, t)
    }
  }
  for (let j = 0; j < tubularSegs; j++) {
    for (let i = 0; i < radialSegs; i++) {
      const a = j * (radialSegs + 1) + i
      const b = a + radialSegs + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return new T.Mesh(g, material)
}

// Create the anime scalloped/wave-scroll gondola trim band texture.
function trimBandMaterial(pal) {
  if (!globalThis.document?.createElement) {
    return new T.MeshLambertMaterial({ color: pal.basketHex })
  }
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = pal.basket
    ctx.fillRect(0, 0, 512, 128)
    // Upper and lower accent stripes.
    ctx.fillStyle = '#00000022'
    ctx.fillRect(0, 0, 512, 16)
    ctx.fillRect(0, 112, 512, 16)
    // Flowing anime wave / swirl trim band matching references 1 & 3.
    ctx.fillStyle = pal.pattern
    ctx.beginPath()
    ctx.moveTo(0, 74)
    for (let x = 0; x <= 512; x += 8) {
      const y = 64 + Math.sin((x / 512) * pi * 10) * 20
      ctx.lineTo(x, y)
    }
    for (let x = 512; x >= 0; x -= 8) {
      const y = 84 + Math.sin((x / 512) * pi * 10) * 14
      ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
    // Decorative round dots inside each wave trough.
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.arc(i * 102.4 + 25.6, 40, 8, 0, pi * 2)
      ctx.fill()
    }
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.wrapS = T.RepeatWrapping
    return new T.MeshLambertMaterial({ map: tex })
  } catch {
    return new T.MeshLambertMaterial({ color: pal.basketHex })
  }
}

export function yagaraBull({ variant = 'teal', saddle = true } = {}) {
  const pal = yagaraPalettes[variant] ?? yagaraPalettes.teal
  const root = new T.Group()
  root.name = 'Yagara Bull'
  const body = new T.Group()
  root.add(body)
  const k = kit(body)

  const bodyMat = new T.MeshLambertMaterial({ color: pal.body })
  const bellyMat = new T.MeshLambertMaterial({ color: pal.belly })
  const ropeMat = new T.MeshLambertMaterial({ color: 0xe6d2a4 })
  const leatherMat = new T.MeshLambertMaterial({ color: 0x382e34 })
  const metalMat = new T.MeshLambertMaterial({ color: 0xcbd2dc })

  // Smooth barrel aquatic torso (waterline sits around y = 0.05..0.15).
  k.ball(pal.body, 0, 0.08, 0.16, 1.38, 1.0, 2.86)
  k.ball(pal.belly, 0, -0.09, 0.14, 1.24, 0.74, 2.62)
  k.ball(pal.body, 0, 0.24, -0.96, 0.98, 0.88, 1.18)
  k.ball(pal.belly, 0, 0.12, -1.08, 0.84, 0.7, 1.02)

  // Smooth sculpted S-curved seahorse neck rising gracefully to the skull.
  const neckCurve = [
    [0, 0.22, -0.98],
    [0, 0.62, -1.26],
    [0, 1.06, -1.36],
    [0, 1.5, -1.37],
    [0, 1.94, -1.36],
  ]
  body.add(taperedTube(neckCurve, (t) => 0.44 - 0.15 * t + 0.03 * Math.sin(t * pi), bodyMat, 16, 20))
  // Lighter cream belly crest along the front curve of the neck.
  const bellyCurve = [
    [0, 0.26, -1.14],
    [0, 0.64, -1.42],
    [0, 1.08, -1.51],
    [0, 1.5, -1.5],
    [0, 1.88, -1.46],
  ]
  body.add(taperedTube(bellyCurve, (t) => 0.28 - 0.08 * t, bellyMat, 12, 16))

  // Leopard spots and tiger stripes down both sides and back of the neck.
  for (const [y, z, r] of [
    [0.58, -1.14, 0.115],
    [0.86, -1.2, 0.108],
    [1.14, -1.24, 0.1],
    [1.42, -1.26, 0.092],
    [1.7, -1.25, 0.084],
    [0.72, -1.32, 0.075],
    [1.0, -1.34, 0.072],
    [1.28, -1.34, 0.072],
    [1.56, -1.32, 0.068],
  ]) {
    for (const s of [-1, 1]) {
      k.ball(pal.spot, s * 0.29, y, z + 0.12, r * 0.48, r * 0.58, r * 1.12)
      k.ball(pal.spot, s * 0.23, y + 0.1, z + 0.2, r * 0.42, r * 0.45, r * 0.85)
    }
  }

  // Dark saw-tooth zig-zag dorsal markings along the body flanks below the basket.
  for (const s of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      const z = 0.16 + i * 0.36
      k.part(
        'gable',
        pal.spot,
        s * 0.61,
        0.38,
        z,
        0.26,
        0.3,
        0.09,
        s > 0 ? pi / 2 : -pi / 2,
        pi,
      )
      k.ball(pal.spot, s * 0.65, 0.1, z + 0.15, 0.055, 0.085, 0.115)
    }
  }

  // Articulated sculpted head group (gentle bob & gaze while swimming).
  const head = new T.Group()
  head.position.set(0, 2.02, -1.38)
  body.add(head)
  const h = kit(head)

  // Cranium dome + wide bulbous rounded snout pointing toward -z.
  h.ball(pal.body, 0, 0.08, -0.06, 0.72, 0.62, 0.76)
  h.ball(pal.body, 0, -0.02, -0.44, 0.8, 0.49, 0.78)
  h.ball(pal.body, 0, -0.01, -0.82, 0.68, 0.38, 0.46)
  // Cute dark nostrils perched on the top curve of the snout.
  for (const s of [-1, 1]) {
    h.ball(pal.spot, s * 0.14, 0.14, -0.92, 0.065, 0.04, 0.085, 0, 0.35)
    // Prominent eye socket ridge + glossy wide bulging eye + iris + pupil + highlight.
    h.ball(pal.body, s * 0.23, 0.34, -0.18, 0.3, 0.27, 0.3)
    h.ball(0xffffff, s * 0.26, 0.35, -0.27, 0.225, 0.235, 0.2)
    h.ball(0x3a4954, s * 0.3, 0.35, -0.355, 0.095, 0.105, 0.06)
    h.ball(0x11151b, s * 0.305, 0.35, -0.375, 0.058, 0.068, 0.045)
    h.ball(0xffffff, s * 0.275, 0.405, -0.378, 0.036, 0.04, 0.026)
    // Expressive rounded upper eyelid (signature goofy Yagara look!).
    h.ball(pal.body, s * 0.25, 0.435, -0.25, 0.255, 0.095, 0.25, 0, 0.22)
    // Subtle lower brow crease.
    h.ball(pal.belly, s * 0.255, 0.25, -0.26, 0.22, 0.045, 0.2)
  }

  // Enormous curved goofy toothy grin wrapped across both cheeks and front.
  h.ball(0x281317, 0, -0.175, -0.46, 0.77, 0.24, 0.62)
  for (let i = -4; i <= 4; i++) {
    const a = (i / 4.2) * 1.2
    const tx = Math.sin(a) * 0.37
    const tz = -0.46 - Math.cos(a) * 0.31
    // Upper and lower chunky gleaming white teeth with subtle curve & seam.
    h.box(0xfdfcf8, tx, -0.118, tz, 0.084, 0.098, 0.098, -a)
    h.box(0xfbf9f2, tx, -0.226, tz, 0.08, 0.09, 0.092, -a)
  }
  // Curved grinning lower jaw & soft pale chin.
  h.ball(pal.belly, 0, -0.3, -0.47, 0.68, 0.15, 0.62)
  h.ball(pal.body, 0, -0.33, -0.34, 0.56, 0.1, 0.52)

  // Lush pleated upright white/cream dorsal crest fin running down head & upper neck.
  const crest = new T.Group()
  crest.position.set(0, 0.3, 0.18)
  crest.rotation.x = -0.5
  crest.rotation.y = pi / 2
  head.add(crest)
  const cf = kit(crest)
  pleatedFin(cf, pal.fin, pal.finRay, 11, 0.88, 1.48, 0.044, -0.18)
  cf.finish()
  // Sculpted dark dorsal ridge anchoring the crest base.
  h.ball(pal.spot, 0, 0.24, 0.18, 0.14, 0.18, 0.42, 0, -0.48)

  // Ruffled white cheek/ear fins flaring out behind both sides of the jaw.
  for (const s of [-1, 1]) {
    const ear = new T.Group()
    ear.position.set(s * 0.3, -0.02, 0.16)
    ear.rotation.set(-0.2, s * 0.78, s * 2.48)
    head.add(ear)
    const ef = kit(ear)
    pleatedFin(ef, pal.fin, pal.finRay, 7, 0.48, 1.24, 0.032)
    ef.finish()
  }

  // Contoured leather bridle with brass rivets and torus silver cheek rings.
  h.post(pal.bridle, 0, -0.045, -0.36, 0.84, 0.072, 0.56, 0, pi / 2)
  h.post(pal.bridle, 0, 0.07, 0.04, 0.72, 0.076, 0.72, 0, 0.34)
  for (const s of [-1, 1]) {
    h.beam(pal.bridle, [s * 0.38, -0.04, -0.32], [s * 0.33, 0.06, 0.07], 0.038)
    // Brass rivets along the cheek strap.
    for (const t of [0.28, 0.55, 0.82]) {
      h.ball(
        gold,
        s * (0.38 + (0.33 - 0.38) * t),
        -0.04 + (0.06 - -0.04) * t,
        -0.32 + (0.07 - -0.32) * t + 0.025,
        0.032,
        0.032,
        0.026,
      )
    }
    const ring = new T.Mesh(new T.TorusGeometry(0.062, 0.016, 8, 16), metalMat)
    ring.position.set(s * 0.4, -0.02, -0.26)
    ring.rotation.y = pi / 2
    head.add(ring)
  }
  h.finish()

  // Saddled patterned wooden gondola basket + buckled leather belly straps.
  if (saddle) {
    const bandMat = trimBandMaterial(pal)

    // Two contoured vertical dark leather belly straps with 3D roller buckles.
    for (const z of [-0.08, 0.7]) {
      const strap = new T.Mesh(new T.TorusGeometry(0.67, 0.045, 8, 22, pi * 1.15), leatherMat)
      strap.position.set(0, 0.16, z)
      strap.rotation.z = -pi * 1.075
      body.add(strap)
      for (const s of [-1, 1]) {
        const buckle = new T.Mesh(new T.BoxGeometry(0.048, 0.18, 0.17), metalMat)
        buckle.position.set(s * 0.695, 0.25, z)
        body.add(buckle)
        k.box(gold, s * 0.722, 0.25, z, 0.022, 0.1, 0.045)
        k.box(0x2a2328, s * 0.715, 0.25, z, 0.024, 0.12, 0.1)
      }
    }

    // Gondola interior planked floor and rounded gunwale frame.
    k.box(0x6c3e2a, 0, 0.56, 0.3, 1.28, 0.1, 1.7)
    for (let p = -3; p <= 3; p++) {
      k.box(p % 2 ? 0x865036 : 0x76442d, p * 0.175, 0.615, 0.3, 0.165, 0.024, 1.62)
    }
    k.box(pal.rib, 0, 0.61, 0.3, 1.38, 0.085, 1.76)

    // Textured wavy/scalloped anime side panels + curved vertical timber ribs.
    for (const s of [-1, 1]) {
      const panel = new T.Mesh(new T.BoxGeometry(0.085, 0.48, 1.68), bandMat)
      panel.position.set(s * 0.67, 0.86, 0.3)
      panel.rotation.z = -s * 0.085
      body.add(panel)
      k.box(pal.rib, s * 0.71, 1.1, 0.3, 0.13, 0.095, 1.76)
      k.box(0x523121, s * 0.71, 1.145, 0.3, 0.08, 0.024, 1.7)
      for (let i = -3; i <= 3; i++) {
        const z = 0.3 + i * 0.245
        k.box(pal.rib, s * 0.718, 0.86, z, 0.055, 0.52, 0.062, 0, 0, -s * 0.085)
        k.ball(gold, s * 0.752, 1.07, z, 0.036, 0.036, 0.036)
      }
    }
    // Rounded bow & stern end panels with wave trim & brass corner caps.
    const bowPanel = new T.Mesh(new T.BoxGeometry(1.36, 0.46, 0.09), bandMat)
    bowPanel.position.set(0, 0.86, -0.54)
    bowPanel.rotation.x = -0.15
    body.add(bowPanel)
    k.box(pal.rib, 0, 1.1, -0.58, 1.44, 0.095, 0.13)
    const sternPanel = new T.Mesh(new T.BoxGeometry(1.36, 0.54, 0.09), bandMat)
    sternPanel.position.set(0, 0.9, 1.14)
    sternPanel.rotation.x = 0.22
    body.add(sternPanel)
    k.box(pal.rib, 0, 1.16, 1.21, 1.44, 0.095, 0.13)
    // Small brass stern mooring ring & hanging warm amber lantern.
    k.post(gold, 0, 1.38, 1.24, 0.04, 0.44, 0.04)
    k.post(gold, 0, 1.59, 1.33, 0.04, 0.2, 0.04, 0, pi / 2)
    k.part('glass', 0xffd270, 0, 1.42, 1.4, 0.19, 0.24, 0.19)
    k.part('cone', 0x3a2a22, 0, 1.56, 1.4, 0.24, 0.11, 0.24)
    // Coiled rope resting neatly at the front edge of the gondola.
    const coil = new T.Mesh(new T.TorusGeometry(0.11, 0.028, 7, 14), ropeMat)
    coil.position.set(-0.34, 0.65, -0.35)
    coil.rotation.x = pi / 2
    body.add(coil)

    // Front & rear plush curved bucket seats with bolsters & side armrests.
    for (const [sz, lean] of [
      [-0.08, 0.24],
      [0.72, 0.28],
    ]) {
      k.box(pal.seat, 0, 0.72, sz, 1.0, 0.12, 0.38)
      k.box(pal.cushion, 0, 0.785, sz, 0.9, 0.055, 0.33)
      k.box(pal.seat, 0, 1.08, sz + 0.21, 1.0, 0.56, 0.1, 0, lean)
      k.box(pal.cushion, 0, 1.09, sz + 0.16, 0.86, 0.44, 0.06, 0, lean)
      k.ball(pal.seat, 0, 1.36, sz + 0.28, 1.0, 0.22, 0.13, 0, lean)
      k.box(pal.rib, 0, 1.38, sz + 0.28, 1.04, 0.055, 0.14, 0, lean)
      for (const s of [-1, 1]) {
        k.box(pal.rib, s * 0.52, 0.92, sz + 0.04, 0.075, 0.08, 0.38)
      }
    }

    // Smooth braided catenary rope reins from the cheek rings into the rider's hands!
    for (const s of [-1, 1]) {
      const rein = taperedTube(
        [
          [s * 0.4, 2.0, -1.64],
          [s * 0.46, 1.62, -1.26],
          [s * 0.42, 1.34, -0.88],
          [s * 0.24, 1.24, -0.42],
        ],
        0.025,
        ropeMat,
        7,
        14,
      )
      body.add(rein)
    }
  }
  k.finish()

  // Articulated broad pleated fan flippers (pectoral front pair + pelvic rear pair).
  const flippers = []
  for (const [z, scale, phase] of [
    [-0.52, 1.05, 0],
    [0.88, 0.86, pi * 0.92],
  ]) {
    for (const s of [-1, 1]) {
      const hinge = new T.Group()
      hinge.position.set(s * 0.62, -0.06, z)
      hinge.rotation.set(0.35, -s * 0.35, -s * 1.15)
      body.add(hinge)
      const fk = kit(hinge)
      pleatedFin(fk, pal.fin, pal.finRay, 8, 0.9 * scale, 1.14, 0.042, s * 0.1)
      fk.finish()
      flippers.push({ hinge, s, phase })
    }
  }

  // Smooth sculpted S-curving tail ending in a tall pleated fan tail fin.
  const tail = new T.Group()
  tail.position.set(0, 0.08, 1.4)
  body.add(tail)
  const tailCurve = [
    [0, 0.02, -0.08],
    [0, 0.12, 0.28],
    [0, 0.34, 0.58],
    [0, 0.46, 0.86],
  ]
  tail.add(taperedTube(tailCurve, (t) => 0.32 * (1 - 0.64 * t), bodyMat, 12, 14))
  tail.add(
    taperedTube(
      [
        [0, -0.06, -0.04],
        [0, 0.03, 0.28],
        [0, 0.26, 0.58],
      ],
      (t) => 0.22 * (1 - 0.58 * t),
      bellyMat,
      10,
      10,
    ),
  )
  const tk = kit(tail)
  for (const s of [-1, 1]) {
    tk.ball(pal.spot, s * 0.2, 0.24, 0.28, 0.065, 0.085, 0.115)
    tk.ball(pal.spot, s * 0.14, 0.4, 0.56, 0.055, 0.072, 0.095)
    tk.ball(pal.spot, s * 0.09, 0.48, 0.78, 0.042, 0.055, 0.072)
  }
  const tailFin = new T.Group()
  tailFin.position.set(0, 0.48, 0.88)
  tailFin.rotation.x = -0.88
  tailFin.rotation.y = pi / 2
  tail.add(tailFin)
  const tfk = kit(tailFin)
  pleatedFin(tfk, pal.fin, pal.finRay, 11, 0.94, 1.28, 0.042)
  tfk.finish()
  tk.finish()

  root.traverse((node) => (node.castShadow = false))
  return {
    root,
    pose(time, pace = 1, bank = 0) {
      const freq = 2.0 + pace * 2.4
      for (const { hinge, s, phase } of flippers) {
        hinge.rotation.x = 0.35 + (0.2 + 0.32 * pace) * Math.sin(time * freq + phase)
        hinge.rotation.z = -s * (1.1 + 0.16 * Math.cos(time * freq + phase))
      }
      tail.rotation.y = (0.14 + 0.18 * pace) * Math.sin(time * freq * 0.9) - bank * 0.32
      head.rotation.x = 0.04 * Math.sin(time * 2.1 + 0.5) - pace * 0.06
      head.rotation.y = 0.055 * Math.sin(time * 0.95) - bank * 0.24
      body.position.y = 0.042 * Math.sin(time * 2.0)
      body.rotation.x = 0.025 * Math.sin(time * 2.0 + 0.7) - pace * 0.035
    },
  }
}
