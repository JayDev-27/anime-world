import { mix, sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { belt, collar, gold, ink, pearl, pleats, steel } from '../../../shared/cast/tailor.js'
import { robe } from '../../../shared/cast/layers.js'
import { sandals } from '../../../shared/cast/eastern.js'

const { sin, cos, abs, max, floor } = Math

// Crisp vertex-colored wide Demon Slayer haori jacket with open front and
// flowing lower skirt. `shade(a, y, u, side)` returns the exact pattern color
// so checks, triangles, stripes, flames and butterfly wings stay sharp at any zoom.
export function haori({ t, skirt, cloak, limbs }, shade, {
  hem = 510,
  gap = 0.25,
  wide = 1.0,
  sleeveLen = 785,
  sleeveColor,
  sleeveShade,
  inner = ink,
  band = 0,
  bandColor,
  buttons = true,
  buttonColor = gold,
  beltColor = pearl,
  legWrap = pearl,
  legWrapDark = 0x52495a,
  sandalStrap = 0x8e2934,
  sandalColor = 0x5c3c28,
  skirtOnly = false,
} = {}) {
  // Inner Demon Slayer Corps uniform jacket buttons + chest white pocket tab
  if (buttons) {
    t.box(pearl, [-66, 1326, 108], [32, 9, 6], 1)
    for (const y of [1356, 1272, 1188, 1104]) {
      t.ball(buttonColor, [0, y, 116], [8.5, 8.5, 5], null, 10)
    }
    collar(t, inner, 54, pearl, 79, 77, 1411)
    if (beltColor) belt(t, beltColor, steel, 996, 48, 155, 109)
  }

  // Lower haori drape (follows leg swing smoothly via `skirt` bone)
  if (skirtOnly || hem < 980) {
    const start = skirt.start()
    const n = 56
    const rows = [hem, hem + 32, 620, 725, 830, 930, 1020]
      .filter((y) => y >= hem)
      .sort((a, b) => a - b)
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r]
      const f = (1020 - y) / max(1, 1020 - hem)
      const rx = 226 + 76 * f * wide
      const rz = 164 + 62 * f * wide
      const open = gap + 0.06 * f
      for (let j = 0; j <= n; j++) {
        const u = j / n
        const a = open + (tau - 2 * open) * u
        const fold = sin(a * 12) * 0.036 * f
        const rad = 1 + fold
        const c = shade(a, y, u, sin(a) < 0 ? -1 : 1, f)
        skirt.vertex(sin(a) * rx * rad, y, cos(a) * rz * rad - 6 - f * 14, tone(c, 0.94 + 0.14 * sin(a * 12)), 0.75)
      }
    }
    skirt.link(start, n + 1, rows.length, false, false)

    // Back lining for clean silhouette inside open front
    const backStart = skirt.start()
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r]
      const f = (1020 - y) / max(1, 1020 - hem)
      const rx = (226 + 76 * f * wide) * 0.96
      const rz = (164 + 62 * f * wide) * 0.96
      const open = gap + 0.06 * f
      for (let j = 0; j <= n; j++) {
        const u = 1 - j / n
        const a = open + (tau - 2 * open) * u
        const c = tone(shade(a, y, u, sin(a) < 0 ? -1 : 1, f), 0.45)
        skirt.vertex(sin(a) * rx, y + 1, cos(a) * rz - 6 - f * 14, c, 0.08)
      }
    }
    skirt.link(backStart, n + 1, rows.length, false, false)
  }

  // Upper haori chest shell + flowing back panel (`cloak`)
  if (!skirtOnly) {
    const start = cloak.start()
    const n = 52
    const rows = [990, 1085, 1180, 1275, 1365, 1425, 1456]
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r]
      const f = (1456 - y) / (1456 - 990)
      const rx = (176 + 52 * f) * (0.98 + 0.05 * wide)
      const rz = (128 + 38 * f) * (0.98 + 0.04 * wide)
      const open = gap * (0.76 + 0.46 * f)
      for (let j = 0; j <= n; j++) {
        const u = j / n
        const a = open + (tau - 2 * open) * u
        const c = shade(a, y, u, sin(a) < 0 ? -1 : 1, 0)
        cloak.vertex(sin(a) * rx, y, cos(a) * rz - 4, tone(c, 0.96 + 0.08 * cos(a * 8)), 0.78)
      }
    }
    cloak.link(start, n + 1, rows.length, false, false)

    // Raised haori lapels framing the Corps uniform front snugly
    for (const s of sides) {
      const edgePath = []
      for (const [y, rx, rz] of [[1442, 166, 122], [1365, 190, 134], [1265, 204, 142], [1135, 214, 150], [1005, 224, 160]]) {
        const a = gap * (0.76 + 0.46 * ((1456 - y) / 466))
        edgePath.push([s * sin(a) * rx, y, cos(a) * rz, 14, 6])
      }
      const trim = bandColor ?? shade(s * gap, 1200, s < 0 ? 0 : 1, s, 0)
      cloak.tube(trim, edgePath, 1, 8, { square: 0.42 })
    }

    // Wide kimono haori sleeves with sharp pattern sampling
    if (sleeveShade || sleeveColor) {
      for (const { s, arm, fore } of limbs) {
        const aStart = arm.start()
        const an = 24
        const aRows = [[1045, 95, 112, -22], [1165, 91, 106, -15], [1270, 88, 100, -8], [1355, 84, 94, -3], [1402, 48, 56, 0]]
        for (const [y, rx, rz, dz] of aRows) {
          for (let j = 0; j < an; j++) {
            const a = tau * j / an
            const c = sleeveShade ? sleeveShade(a, y, s, false) : sleeveColor
            arm.vertex(sin(a) * rx, y, cos(a) * rz + dz, tone(c, 0.94 + 0.1 * cos(a * 6)), 0.78)
          }
        }
        arm.link(aStart, an, aRows.length, false)

        if (sleeveLen < 1030) {
          const fStart = fore.start()
          const fn = 28
          const fRows = [[sleeveLen, 102, 176, -86], [sleeveLen + 48, 101, 170, -82], [935, 99, 146, -54], [1095, 97, 118, -22]]
          for (const [y, rx, rz, dz] of fRows) {
            for (let j = 0; j < fn; j++) {
              const a = tau * j / fn
              const c = sleeveShade ? sleeveShade(a, y, s, true) : sleeveColor
              fore.vertex(sin(a) * rx, y, cos(a) * rz + dz, tone(c, 0.94 + 0.1 * cos(a * 7)), 0.78)
            }
          }
          fore.link(fStart, fn, fRows.length, false)
          if (band && bandColor) {
            fore.loop(bandColor, [0, sleeveLen + 8, -86], 103, 177, band, 'xz', 24)
          }
        }
      }
    }
  }

  // Classic Corps shin wraps (`kyahan`) + zori sandals
  for (const { s, shin, foot } of limbs) {
    if (legWrap !== null) {
      for (let i = 0; i < 6; i++) {
        const y0 = 128 + i * 44
        const r = 64 + i * 4.5
        shin.loft(i % 2 ? legWrap : tone(legWrap, 0.9), [
          [y0, r, r + 18, 0, -13],
          [y0 + 39, r + 4, r + 22, 0, -15],
        ], 18)
        shin.box(tone(legWrap, 0.85), [s * (r + 5), y0 + 20, -12], [14, 16, 18], 3)
      }
      if (legWrapDark) shin.loft(legWrapDark, [[96, 52, 60], [128, 56, 64]], 16)
    }
    if (sandalStrap !== null) sandals(foot, sandalColor, sandalStrap)
  }
}

// Crisp Nichirin katana worn diagonally at the left hip
export function nichirin(t, {
  sheath = ink,
  hilt = ink,
  wrap = pearl,
  guard = gold,
  guardR = 48,
  y = 1005,
  x = 166,
  z = 112,
  len = 860,
  lean = 0.78,
} = {}) {
  const dx = -sin(lean) * 0.25, dy = -cos(lean), dz = -sin(lean)
  const tip = [x + dx * len * 0.68, y + dy * len * 0.68, z + dz * len * 0.68]
  const mouth = [x - dx * 28, y - dy * 28, z - dz * 28]
  const pommel = [x - dx * 270, y - dy * 270, z - dz * 270]
  t.tube(sheath, [[...tip, 13, 21], [x, y, z, 15, 24], [...mouth, 16, 25]], 1, 10, { square: 0.55 })
  t.tube(gold, [[x + dx * len * 0.68, y + dy * len * 0.68, z + dz * len * 0.68, 14, 22],
    [x + dx * len * 0.72, y + dy * len * 0.72, z + dz * len * 0.72, 12, 19]], 1, 10)
  // Tsuba handguard
  t.ball(guard, mouth, [guardR, guardR, 11], [lean, 0.24, 0], 14)
  // Diamond-wrapped handle
  t.tube(hilt, [mouth, pommel], 14, 10, { square: 0.6 })
  for (let i = 1; i <= 7; i++) {
    const f = i / 8
    const p = [mouth[0] + (pommel[0] - mouth[0]) * f, mouth[1] + (pommel[1] - mouth[1]) * f, mouth[2] + (pommel[2] - mouth[2]) * f]
    t.ball(wrap, p, [16, 16, 9], [lean, 0.24, 0], 8)
  }
  t.ball(gold, pommel, [15, 18, 13], [lean, 0.24, 0], 10)
}

// Sculpted held katana/blade in combat grip
export function heldKatana(held, {
  edge = steel,
  spine = 0x262934,
  hilt = ink,
  wrap = pearl,
  guard = gold,
  length = 885,
  dir = 1,
} = {}) {
  held.tube(hilt, [[0, -140 * dir, 0, 14, 19], [0, 26 * dir, 0, 14, 19]], 1, 10, { square: 0.62 })
  for (let i = 0; i < 6; i++) {
    held.ball(wrap, [0, (-125 + i * 26) * dir, 0], [16, 7, 21], null, 8)
  }
  held.ball(guard, [0, 32 * dir, 0], [45, 9, 45], null, 14)
  held.tube(spine, [[0, 40 * dir, -6, 6, 17], [0, length * 0.65 * dir, 12, 5, 15], [0, length * dir, 52, 2, 5]], 1, 8, { square: 0.35 })
  held.tube(edge, [[0, 40 * dir, 10, 4, 12], [0, length * 0.65 * dir, 28, 3, 11], [0, length * dir, 52, 1.5, 4]], 1, 8, { square: 0.3 })
}

// Tanjiro's hanafuda sun-and-ray earrings + dark wooden Nezuko box
export function hanafudaEarrings(h) {
  for (const s of sides) {
    const x = s * 107
    h.tube(gold, [[x, -18, 6], [x, -34, 6]], 2.2, 6)
    h.box(pearl, [x, -68, 6], [7, 54, 34], 2)
    h.ball(0xcf2f2b, [x + s * 4, -55, 6], [2.5, 10, 10], null, 10)
    for (let i = -2; i <= 2; i++) {
      h.tube(0x2d3240, [[x + s * 4, -66, 6], [x + s * 4, -90, 6 + i * 6]], 1.4, 5)
    }
  }
}

export function nezukoBox(t) {
  // Cedar carrying box with dark iron bands and shoulder straps
  t.box(0x6e432e, [0, 1185, -198], [295, 515, 225], 12)
  for (const y of [1390, 1245, 1110, 965]) {
    t.box(0x242026, [0, y, -198], [308, 28, 237], 4)
  }
  for (const s of sides) {
    t.tube(0xd5c9b2, [[s * 96, 1418, -104, 19, 8], [s * 92, 1422, 34, 19, 8],
      [s * 86, 1345, 106, 19, 8], [s * 94, 1215, 114, 18, 8], [s * 106, 1055, 98, 17, 8]], 1, 8, { square: 0.45 })
  }
}

// Nezuko's thick bamboo muzzle + crimson cord + right-side pink ribbon bow
export function nezukoDetails({ h, t }) {
  h.tube(0x88b347, [[-56, -68, 122, 16, 16], [56, -68, 122, 16, 16]], 1, 14)
  for (const x of [-42, -16, 16, 42]) {
    h.loop(0x5c7f2e, [x, -68, 122], 17, 17, 2.8, 'yz', 14)
  }
  for (const s of sides) {
    h.tube(0xc93147, [[s * 54, -68, 118], [s * 105, -45, 58], [s * 116, -24, -18], [0, -16, -130]], 6.5, 8)
  }
  // Iconic pink hair ribbon on left temple (viewer's right, matching canon!)
  for (const s of sides) {
    h.box(0xff9bb3, [86 + s * 22, 112 + s * 8, 52], [30, 17, 10], 4, [0.1, -0.45, s * 0.48])
  }
  h.ball(0xe86d8f, [86, 112, 56], [12, 12, 10], null, 10)
  // Small red/white ribbon knots
  t.ball(0x317a4d, [0, 1056, 134], [17, 14, 14], null, 10)
}

// Fierce sculpted boar mask for Inosuke (NOT a smooth cartoon pig!)
export function boarMask(h) {
  const fur = 0x877a70, darkFur = 0x5c5149, pale = 0xc3b6a6
  // Angular cranium + elongated boar snout
  h.ball(fur, [0, 46, -10], [148, 146, 158], null, 20)
  h.ball(darkFur, [0, 32, -74], [142, 126, 112], null, 16)
  h.tube(pale, [[0, 6, 86, 84, 72], [0, -12, 152, 62, 54], [0, -16, 188, 48, 42]], 1, 14, { square: 0.72 })
  // Flat pink snout disc with fierce slit nostrils
  h.box(0xd98895, [0, -14, 198], [76, 62, 24], 16)
  for (const s of sides) {
    h.ball(0x47232c, [s * 17, -14, 211], [7, 15, 6], [0, 0, s * 0.16], 10)
    // Angled fierce wide blue boar eyes with dark sockets + furrowed brow ridge
    h.ball(0x282328, [s * 76, 56, 108], [39, 36, 32], [0, s * 0.4, -s * 0.2], 14)
    h.ball(0xf5f8fb, [s * 79, 55, 118], [31, 29, 25], [0, s * 0.4, -s * 0.2], 14)
    h.ball(0x30b6f0, [s * 83, 54, 134], [19, 21, 15], [0, s * 0.4, -s * 0.2], 12)
    h.ball(0x16141e, [s * 85, 53, 146], [8.5, 11, 7], [0, s * 0.4, -s * 0.2], 10)
    h.box(darkFur, [s * 76, 80, 128], [60, 16, 22], 6, [0.15, s * 0.42, s * 0.24])
    // Sharp curved ivory tusks
    h.lock(0xf7efe0, [[s * 48, -42, 150, 14, 13], [s * 84, -36, 178, 12, 11],
      [s * 96, 12, 186, 8, 7], [s * 90, 48, 180, 1, 1]], [0, 0, 1], 10)
    // Pointed swept boar ears with pink interior
    h.lock(fur, [[s * 78, 142, -6, 38, 22], [s * 124, 198, -8, 28, 15], [s * 146, 250, 10, 3, 2]], [0, 0, 1], 10)
    h.lock(0xd98c97, [[s * 82, 146, 10, 22, 10], [s * 118, 192, 10, 16, 8], [s * 136, 232, 18, 2, 1]], [0, 0, 1], 8)
    // Jagged cheek tufts
    for (let i = 0; i < 6; i++) {
      h.lock(i % 2 ? fur : darkFur, [
        [s * 112, 54 - i * 24, 24 - i * 16, 28, 16],
        [s * 166, 36 - i * 26, 22 - i * 20, 22, 12],
        [s * 182, -16 - i * 24, 14 - i * 22, 2, 2],
      ], [0, 1, 0], 7)
    }
  }
  // Crown bristle mane
  for (let i = 0; i < 9; i++) {
    const a = 0.72 - i * 0.34
    h.lock(i % 2 ? darkFur : fur, [
      [0, 50 + 135 * cos(a), 146 * sin(a) - 10, 26, 14],
      [0, 50 + 186 * cos(a - 0.14), 192 * sin(a - 0.14) - 12, 18, 10],
      [0, 50 + 216 * cos(a - 0.3), 214 * sin(a - 0.3) - 14, 2, 2],
    ], [1, 0, 0], 7)
  }
  // Thick neck ruff overlapping shoulders
  for (let i = 0; i < 20; i++) {
    const a = tau * i / 20
    const wide = 1 + 0.25 * abs(sin(a))
    h.lock(i % 2 ? fur : darkFur, [
      [sin(a) * 112 * wide, -48, cos(a) * 106 - 12, 34, 18],
      [sin(a) * 138 * wide, -108, cos(a) * 128 - 16, 28, 14],
      [sin(a) * 150 * wide, -166 - 24 * (i % 3), cos(a) * 140 - 18, 2, 2],
    ], [cos(a), 0, -sin(a)], 8)
  }
}

export function inosukeGear({ t, pelvis, skirt, limbs }) {
  // Muscular bare abs + pecs already enabled by `athletic: 1.35, bare: true`
  // Thick fur waist pelt tied with braided white rope
  belt(pelvis, pearl, null, 1002, 26, 166, 122)
  for (let i = 0; i < 32; i++) {
    const a = tau * i / 32
    const len = 185 + 52 * sin(i * 3.7)
    skirt.lock(i % 3 ? 0x855c3c : 0x5d3d28, [
      [sin(a) * 154, 995, cos(a) * 118, 30, 14],
      [sin(a) * 190, 905, cos(a) * 148, 28, 12],
      [sin(a) * 204, 995 - len, cos(a) * 160, 2, 2],
    ], [cos(a), 0, -sin(a)], 7)
  }
  for (const { s, shin, foot } of limbs) {
    // Furry calf wraps with jagged top fur rim
    shin.loft(0x282734, [[104, 48, 56], [240, 62, 71], [345, 70, 78]], 16)
    for (let i = 0; i < 10; i++) {
      const a = tau * i / 10
      shin.lock(0x23222d, [[sin(a) * 68, 338, cos(a) * 76, 16, 10], [sin(a) * 78, 378, cos(a) * 86, 2, 2]],
        [cos(a), 0, -sin(a)], 6)
    }
    sandals(foot, 0x5b3f2a, pearl)
    void s
  }
  void t
}

// Mitsuri's iconic THREE thick braided pigtails (sakura pink -> lime green tips!)
export function mitsuriBraids(h) {
  const pink = 0xf27da8, lime = 0x9cd856
  // Front-left, front-right, and back braid!
  const braids = [
    [-1, [-86, 68, 52], [-108, -24, 80], [-108, -140, 92], [-98, -258, 86], [-94, -360, 74]],
    [1, [86, 68, 52], [108, -24, 80], [108, -140, 92], [98, -258, 86], [94, -360, 74]],
    [0, [0, 58, -118], [0, -56, -152], [0, -182, -162], [0, -304, -154], [0, -400, -138]],
  ]
  for (const [side, ...pts] of braids) {
    const segs = 15
    for (let i = 0; i < segs; i++) {
      const u = i / (segs - 1)
      const k = u * (pts.length - 1)
      const a = Math.min(pts.length - 2, floor(k))
      const f = k - a
      const px = pts[a][0] + (pts[a + 1][0] - pts[a][0]) * f
      const py = pts[a][1] + (pts[a + 1][1] - pts[a][1]) * f
      const pz = pts[a][2] + (pts[a + 1][2] - pts[a][2]) * f
      const c = u < 0.45 ? pink : mix(pink, lime, (u - 0.45) / 0.35)
      const r = 27 * (1 - 0.3 * u)
      const shift = (i % 2 ? 1 : -1) * r * 0.46
      h.ball(tone(c, i % 2 ? 1.03 : 0.88), [px + shift, py, pz + (side === 0 ? -4 : 6)], [r, r * 0.92, r * 0.84], null, 12)
      h.ball(tone(c, i % 2 ? 0.88 : 1.03), [px - shift, py - 9, pz - (side === 0 ? -6 : 4)], [r * 0.96, r * 0.9, r * 0.82], null, 12)
    }
    // Hair tassel tip in bright lime green
    const tip = pts.at(-1)
    for (let j = -1; j <= 1; j++) {
      h.lock(lime, [[tip[0], tip[1] + 10, tip[2], 14, 10], [tip[0] + j * 16, tip[1] - 46, tip[2] + j * 4, 9, 6],
        [tip[0] + j * 22, tip[1] - 96, tip[2] + j * 6, 1, 1]], [0, 0, 1], 7)
    }
  }
}

// Shinobu's large iridescent lavender/mint butterfly hairclip
export function butterflyClip(h) {
  for (const s of sides) {
    h.box(0x1f1c2b, [s * 54, 118, -118], [88, 62, 10], 14, [0, -s * 0.25, s * 0.56])
    h.box(0xb58ee6, [s * 52, 118, -124], [72, 48, 8], 12, [0, -s * 0.25, s * 0.56])
    h.box(0x1f1c2b, [s * 42, 62, -126], [64, 46, 10], 12, [0, -s * 0.22, -s * 0.48])
    h.box(0x7fdcc8, [s * 40, 62, -132], [50, 34, 8], 10, [0, -s * 0.22, -s * 0.48])
    h.ball(pearl, [s * 76, 134, -128], [8, 8, 5], null, 8)
  }
  h.ball(0x1f1c2b, [0, 88, -126], [10, 44, 10], null, 10)
}

// Tengen's ornate jeweled headband + crimson chains + twin chained golden cleavers
export function tengenGear({ h, t, limbs }) {
  // White/silver headband with 3 square crimson jewels
  h.loft(0xe7e8ef, [[44, 121, 136, 0, -4], [72, 124, 139, 0, -4], [88, 120, 135, 0, -4]], 28)
  for (const [x, z] of [[0, 140], [-52, 126], [52, 126]]) {
    h.box(gold, [x, 66, z], [28, 30, 12], 3)
    h.box(0xd93658, [x, 66, z + 5], [20, 22, 8], 2)
  }
  // Dangling turquoise & pearl chains on both sides of face
  for (const s of sides) {
    for (let j = 0; j < 2; j++) {
      const bx = s * (102 + j * 14), bz = 72 - j * 22
      for (let i = 0; i < 6; i++) {
        h.ball(i % 2 ? 0x9ef0dc : pearl, [bx, 42 - i * 24, bz], [9, 10, 8], null, 8)
      }
    }
    // Chunky golden armlets & fingerless purple gauntlets
    const { arm, fore } = limbs.find((l) => l.s === s)
    arm.loft(gold, [[1175, 76, 82], [1192, 82, 88], [1222, 82, 88], [1238, 76, 82]], 22)
    fore.loft(0x3a2e54, [[805, 51, 56], [860, 56, 61]], 18)
    fore.loop(gold, [0, 832, 0], 58, 63, 6, 'xz', 20)
  }
  // Giant twin notched golden cleavers crossed on his back linked by steel chain
  for (const s of sides) {
    t.tube(0x8a2434, [[s * 168, 1590, -146, 20, 14], [s * 112, 1410, -138, 20, 14]], 1, 8, { square: 0.55 })
    t.ball(gold, [s * 172, 1605, -147], [24, 24, 14], null, 10)
    t.tube(0xde9a3a, [[s * 102, 1380, -136, 42, 11], [0, 1120, -144, 52, 12], [-s * 148, 775, -158, 44, 10]], 1, 8, { square: 0.35 })
    t.tube(0x282730, [[s * 96, 1370, -132, 22, 12], [-s * 124, 830, -154, 22, 11]], 1, 8, { square: 0.35 })
  }
  // Connecting steel chain arcing behind shoulders
  for (let i = -5; i <= 5; i++) {
    const x = i * 32, y = 1525 + abs(i) * 14, z = -158
    t.loop(steel, [x, y, z], 14, 10, 4.5, i % 2 ? 'xy' : 'yz', 10)
  }
}

// Obanai's crisp mouth bandages + sleek coiled white Kaburamaru snake with ruby eyes
export function obanaiGear({ h, t }) {
  for (let i = 0; i < 5; i++) {
    h.loft(i % 2 ? 0xe7e3da : pearl, [
      [-92 + i * 16, 68 + i * 2, 84 + i * 4, 0, 10],
      [-78 + i * 16, 72 + i * 2, 88 + i * 4, 0, 10],
    ], 22)
  }
  // Sleek coiled Kaburamaru draped cleanly over shoulders, head perched high
  const coil = []
  for (let i = 0; i <= 34; i++) {
    const a = -1.1 + i * 0.28
    coil.push([sin(a) * 116, 1424 + i * 1.9, cos(a) * 98 - 12, 18 - i * 0.09, 16 - i * 0.09])
  }
  coil.push([-130, 1504, 66, 17, 15], [-144, 1564, 86, 18, 15])
  t.tube(0xf7f5ef, coil, 1, 12)
  // Sculpted white serpent head with ruby eyes + forked red tongue
  t.ball(0xffffff, [-148, 1582, 108], [24, 19, 36], [0.1, -0.18, 0], 14)
  for (const s of sides) {
    t.ball(0xd4223a, [-148 + s * 17, 1589, 120], [6, 6, 6], null, 10)
  }
  t.tube(0xd4223a, [[-148, 1574, 144], [-148, 1571, 166], [-156, 1569, 178]], 2.4, 5)
  t.tube(0xd4223a, [[-148, 1571, 166], [-140, 1569, 178]], 2.4, 5)
}

// Gyomei's massive glossy ruby prayer bead necklace + broad white monk stoles
export function gyomeiGear({ t, cloak }) {
  // Huge chunky glossy red prayer beads around shoulders/chest
  const count = 16
  for (let i = 0; i < count; i++) {
    const a = tau * i / count
    const bx = sin(a) * 165
    const bz = cos(a) * 138 - 6
    const by = 1358 + 56 * (1 - cos(a)) - 22 * Math.max(0, cos(a))
    t.ball(0xc92634, [bx, by, bz], [30, 30, 29], null, 14)
    t.ball(0xee5a66, [bx - 7, by + 11, bz + 16], [10, 8, 6], null, 8)
  }
  // Broad crisp white prayer stoles down both sides of his olive haori
  for (const s of sides) {
    cloak.tube(pearl, [
      [s * 84, 1448, 86, 36, 10],
      [s * 102, 1315, 118, 36, 10],
      [s * 112, 1140, 126, 36, 10],
      [s * 118, 965, 128, 36, 10],
    ], 1, 8, { square: 0.3 })
    // Stylised dark kanji stroke dashes down both white stoles
    for (let k = 0; k < 6; k++) {
      const y = 1365 - k * 72
      cloak.box(0x211f26, [s * 108, y, 132], [32, 18, 5], 2)
      cloak.box(0x211f26, [s * 108, y - 16, 132], [20, 8, 5], 1)
    }
  }
}

// Helper for pleated short skirt (Mitsuri) + bright lime-green thigh-high socks
export function mitsuriDetails({ t, skirt, limbs }) {
  pleats(skirt, 0x33202e, 710, 232, 0x221520, 18, 1008, 158)
  for (const { s, thigh, shin, foot } of limbs) {
    thigh.loft(0x2b3648, [[630, 84, 96], [690, 88, 100]], 20)
    thigh.loft(0x9bd952, [[490, 68, 76], [630, 83, 94]], 20)
    shin.loft(0x9bd952, [[94, 52, 62, 0, -6], [280, 66, 84, 0, -14], [355, 68, 92, 0, -17], [490, 70, 82, 0, -6], [520, 66, 76, 0, -4]], 20)
    // Vertical lime rib stripes on thigh-highs
    for (let j = 0; j < 6; j++) {
      const a = tau * j / 6
      shin.tube(0x78ad38, [[sin(a) * 54, 110, cos(a) * 64 - 6], [sin(a) * 69, 355, cos(a) * 93 - 17], [sin(a) * 70, 465, cos(a) * 82 - 6]], 2.2, 5)
    }
    sandals(foot, 0xf27da8, 0xf27da8)
    foot.ball(0xff9bb6, [0, 74, 92], [18, 9, 10], null, 8)
    void s
  }
  void t
}

// Shared layered robe helper export for Muichiro / Nezuko
export { robe }
