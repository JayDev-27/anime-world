// One deterministic illustration at the display resolution. Only the drifting petals
// are animated, so an idle selection screen needs no continuous WebGL draws.
export function twilight(canvas) {
  let seed = 1231
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const c = canvas.getContext('2d')
  const h = 1000,
    w = (h * innerWidth) / innerHeight
  const scale = Math.min(2, devicePixelRatio, 3200 / innerWidth, 2000 / innerHeight)
  canvas.width = innerWidth * scale
  canvas.height = innerHeight * scale
  c.scale(canvas.width / w, canvas.height / h)
  function gradient(y, end, ...colors) {
    const g = c.createLinearGradient(0, y, 0, end)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function oval(x, y, r, s, color, angle = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, r, s, angle, 0, Math.PI * 2)
    c.fill()
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    oval(x, y, r, r, g)
  }
  function shape(points, color) {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    c.fillStyle = color
    c.fill()
  }
  c.fillStyle = gradient(0, 920, '#070f29', '#153355', '#367a98', '#fab094', '#ffdf9b')
  c.fillRect(0, 0, w, h)
  glow(w / 2, 710, 520, '#ffb975ab')
  for (let i = 0; i < w; i++) {
    const x = random() * w,
      y = random() * 550,
      r = random() ** 5
    oval(x, y, r + 0.26, r + 0.26, '#fffbe3ac')
    if (r > 0.98) {
      glow(x, y, 10, '#8ff5ff7a')
      oval(x, y, 4, 0.32, '#ffe3b2')
      oval(x, y, 0.32, 5, '#ffe3b2')
    }
  }
  // Long backlit streaks and layered banks of cloud
  for (let i = 0; i < 90; i++) {
    const x = random() * w,
      y = 210 + random() * 480
    const size = 25 + random() * 180
    for (let j = 0; j < 42; j++) {
      const f = random() - 0.5
      const v = y + (random() - 0.4) * size * (0.5 - Math.abs(f)) * 0.56
      oval(
        x + f * size * 1.8,
        v,
        (random() + 0.1) * size * 0.45,
        random() * size * 0.05,
        v > y + size * 0.05 ? '#ffd9ad31' : y > 480 ? '#b16a880d' : '#8396bd11',
        -0.05,
      )
    }
  }
  function pine(x, y, size, color) {
    c.fillStyle = color
    c.fillRect(x - size * 0.02, y - size, size * 0.04, size)
    for (let i = 1; i < 9; i++) {
      const d = i * size * 0.027,
        top = y - size + i * size * 0.098
      shape(
        [
          [x - d * (0.8 + random() * 0.4), top + d * 0.3],
          [x, top - size * 0.23],
          [x + d, top],
          [x, top - d * 0.19],
        ],
        color,
      )
    }
  }
  // Subdivide each ridge, keeping the valley open in the middle.
  for (let i = 0; i < 6; i++) {
    const color = ['#916581', '#685678', '#3d5170', '#223b5a', '#132940', '#081728'][i]
    const y0 = 590 + i * 72
    const points = []
    const height = (x) =>
      y0 -
      200 * Math.abs(x / w - 0.5) ** 1.2 +
      Math.sin(x * 0.012 + i * 7) * 35 +
      Math.sin(x * 0.031 + i * 5) * 16
    function ridge(x, a, end, b) {
      if (end - x < 3) {
        points.push([x, a])
        if (i > 1) pine(x, a + 5, (random() + 0.2) * i * i * 1.25, color)
        return
      }
      const mid = (x + end) * 0.5,
        m = (a + b) / 2 + (random() - 0.5) * (end - x) ** 0.75
      ridge(x, a, mid, m)
      ridge(mid, m, end, b)
    }
    for (let x = 0; x < w; x += 80) ridge(x, height(x), x + 80, height(x + 80))
    shape(
      [...points, [w, h], [0, h]],
      gradient(y0 - 30, y0 + 125, color, i < 4 ? '#f0a389' : color),
    )
    if (i === 3 || i === 4) {
      for (const [x, y] of points)
        if (random() < 0.2)
          tower(x, y + 15, random() * 0.24 + 0.04, Math.floor(random() * 3) + 1, color)
    }
  }
  function tower(x, y, s, levels, color) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    for (let i = 0; i < levels; i++) {
      const d = 65 - i * 6
      c.fillStyle = color
      c.fillRect(-d * 0.61, -62, d * 1.22, 65)
      for (let k = -4; k <= 4; k++) {
        c.fillStyle = random() < 0.7 ? '#ffbb75' : '#653e42'
        c.fillRect(d * k * 0.124 - 2, -35, d * 0.08, 18)
      }
      glow(0, -22, 54, '#ff8f4560')
      c.fillStyle = color
      c.fillRect(-d, -12, d * 2, 7)
      for (let k = -6; k <= 6; k++) c.fillRect(d * k * 0.16, -20, 2, 13)
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        c.beginPath()
        c.moveTo(-1, -40)
        c.quadraticCurveTo(d * 0.9, -40, d * 1.42, -60)
        c.lineTo(d * 1.51, -69)
        c.quadraticCurveTo(d, -57, 0, -100)
        c.fill()
        c.restore()
      }
      c.translate(0, -59)
    }
    c.fillRect(-2, -91, 4, 64)
    for (let j = 0; j < 7; j++) oval(0, -45 - 6 * j, 8 - j * 0.55, 1.6, color)
    c.restore()
  }
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side === 1 ? 0 : w, 0)
    c.scale(side, 1)
    const x = Math.min(w * 0.145, 312)
    tower(x, 780, side === 1 ? 0.82 : 0.55, side === 1 ? 5 : 3, '#101e35')
    shape(
      [
        [0, 735],
        [x, 753],
        [x * 1.5, 797],
        [x * 1.78, 890],
        [x * 2, 1000],
        [0, 1000],
      ],
      '#09182c',
    )
    for (let i = 0; i < 120; i++) {
      const u = random() * x * 1.82
      pine(u, 775 + Math.max(0, u - x) * 0.86 + random() * 30, 25 + random() * 80, '#09182c')
    }
    // Cascading flower clusters on tapered branches
    function branch(x, y, len, angle, r) {
      const u = x + len * Math.cos(angle),
        v = y + len * Math.sin(angle)
      c.strokeStyle = '#0c1529'
      c.lineWidth = r
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo((x + u) * 0.5, (y + v) * 0.5 + len * 0.18, u, v)
      c.stroke()
      if (r > 2) {
        for (let j = -1; j < 2; j++)
          branch(
            u,
            v,
            len * (0.57 + random() * 0.22),
            angle + j * 0.65 + random() * 0.4 - 0.2,
            r * 0.53,
          )
      } else {
        for (let j = 0; j < 22; j++) {
          const a = u + (random() - 0.5) * 65,
            b = v + random() * 50
          oval(
            a,
            b,
            3 + random() * 8,
            2 + random() * 4,
            ['#181a37', '#391e42', '#763459', '#bb526c', '#f59b94'][
              Math.floor(((b - v) / 11) * random() + 0.4)
            ],
            random() * 3,
          )
        }
      }
    }
    branch(-48, side === 1 ? 75 : 160, Math.min(w * 0.13, 235), -0.28, 27)
    c.restore()
  }
  const shade = c.createRadialGradient(w / 2, 500, 180, w / 2, 500, Math.hypot(w / 2, 510))
  shade.addColorStop(0, '#02072200')
  shade.addColorStop(1, '#02071998')
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
}
