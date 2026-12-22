import { random } from '../../../shared/math.js'

// Chart coordinates are world X and Z, in metres. Ink never changes a door,
// waypoint, trail or water crossing. The contours are illustrative relief.
type Point = [number, number]
type Plot = {
  x: number
  z: number
  w: number
  d: number
  id: string
  name: string
  round?: boolean
  landmark?: boolean
}
const fmt = (x: number) => Math.round(x * 10) / 10
const points = (path: Point[]) => path.map(([x, z]) => fmt(x) + ',' + fmt(z)).join(' ')
const stroke = (d: string, color: string, width: number, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`

export const chartInks = `<radialGradient id="chart-paper" cx=".47" cy=".43" r=".61">
  <stop stop-color="#cad17b"/><stop offset=".36" stop-color="#94b573"/>
  <stop offset=".68" stop-color="#69936a"/><stop offset="1" stop-color="#375d53"/>
</radialGradient>
<linearGradient id="chart-sun" x2=".62" y2="1">
  <stop stop-color="#d0d486"/><stop offset=".54" stop-color="#a5bf6d"/><stop offset="1" stop-color="#779d5b"/>
</linearGradient>
<linearGradient id="chart-bank" x2=".18" y2="1">
  <stop stop-color="#508668"/><stop offset=".54" stop-color="#7eac6c"/><stop offset="1" stop-color="#507d5a"/>
</linearGradient>
<linearGradient id="chart-stone" x2="0" y2="1">
  <stop stop-color="#f5d68e"/><stop offset=".54" stop-color="#ba8f62"/><stop offset="1" stop-color="#987355"/>
</linearGradient>
<linearGradient id="chart-city" x2=".34" y2="1">
  <stop stop-color="#e5c789"/><stop offset=".49" stop-color="#f1d198"/><stop offset="1" stop-color="#cfa56e"/>
</linearGradient>
<linearGradient id="chart-canal" x2="1" y2="0">
  <stop stop-color="#86d8c1"/><stop offset=".28" stop-color="#34acac"/><stop offset=".67" stop-color="#3c9fa6"/><stop offset="1" stop-color="#a1e2bc"/>
</linearGradient>
<pattern id="chart-silt" width="34" height="29" patternUnits="userSpaceOnUse">
  <path d="M2 5l5-1 3 1.2-4 .1zm23 13 5 .2-3 1.6-2-.5zM9 24l4-3 5 .1-5 1.5z" fill="#fbefb8" opacity=".32"/>
  <path d="M10 10l8-3-3 2zM20 26l3-2h6zM2 15l4-1-2 2z" fill="#314438" opacity=".15"/>
</pattern>`

// Paired lips and exposed rock faces follow the ridge's original bends.
const ridge: Point[] = [
  [-1230, -108],
  [-350, -109],
  [-241, -134],
  [-144, -129],
  [-31, -143],
  [50, -151],
  [110, -126],
  [186, -135],
  [244, -116],
  [286, -128],
  [350, -118],
  [1230, -121],
]
function escarpment(rng: () => number, level: number) {
  const lip: Point[] = [],
    base: Point[] = []
  for (let j = 1; j < ridge.length; j++) {
    const [x, z] = ridge[j - 1],
      [ex, ez] = ridge[j]
    const steps = Math.ceil((ex - x) / (Math.abs(ex) > 380 || Math.abs(x) > 380 ? 32 : 6))
    for (let k = 0; k < steps; k++) {
      const a = k / steps
      const u = x + (ex - x) * a,
        v =
          z +
          (ez - z) * a -
          level * 25 -
          3 +
          rng() * 5 +
          Math.sin(u * 0.19 + level * 3) * 3 +
          Math.sin(u * 0.041 + level * 2) * (level === 0 ? 1 : 7)
      lip.push([u, v - 15 - rng() * 5])
      base.push([u + rng() * 2, v])
    }
  }
  const edge = points(lip)
  const path = 'M' + points(base)
  const body = path + 'L' + points([...lip].reverse()) + 'Z'
  const layers = [
    stroke(path, '#284a3645', 10),
    stroke(path, '#637946', 4),
    `<path d="${body}" fill="url(#chart-stone)" stroke="#674f43" stroke-width=".8"/>`,
  ]
  const umber = ['#8e614c', '#745449', '#ac7143', '#ffde92', '#fce8ad']
  const fragments = umber.map(() => '')
  for (let i = 1; i < lip.length; i++) {
    const [a, b] = lip[i],
      [x, z] = base[i]
    const w = rng() * 4 + 1,
      index = Math.floor(rng() * fragments.length)
    fragments[index] +=
      'M' +
      points([
        [a, b],
        [a - w, b + 3],
        [x - w * 0.34, z - 4],
        [x, z],
        [x + w * 0.2, z - 8],
      ]) +
      'Z'
  }
  fragments.forEach((d, i) => layers.push(`<path fill="${umber[i]}" opacity=".63" d="${d}"/>`))
  layers.push(
    `<path d="M${edge}V-950H-1280Z" fill="${['url(#chart-sun)', '#adb875', '#c4bd86'][level]}" stroke="#564d34" stroke-width=".76"/>`,
    stroke('M' + edge, '#fff5b7', 1.55, 'transform="translate(0,-1.25)"'),
    stroke(
      'M' + edge,
      '#615c399a',
      0.6,
      'transform="translate(0,-5)" stroke-dasharray="39 4 16 2 10 8"',
    ),
  )
  return layers.join('')
}

function hill(rng: () => number, x: number, z: number, w: number, h: number, i: number) {
  const path: Point[] = []
  for (let j = 0; j < 36; j++) {
    const a = (j * Math.PI) / 18
    const s = 1 + Math.cos(3 * a + i) * 0.12 + Math.sin(7 * a + i) * 0.05 + rng() * 0.085
    path.push([Math.cos(a) * s * w, Math.sin(a) * s * h])
  }
  const d = 'M' + points(path) + 'Z'
  return `<g transform="translate(${x} ${z})">
    <path d="${d}" fill="#375b4f" opacity=".24" transform="translate(4,6)"/>
    <path d="${d}" fill="url(#chart-bank)" stroke="#3e654d" stroke-width=".9"/>
    ${stroke(d, '#dfdb86', 1.3, 'transform="scale(.94)" opacity=".58"')}
    <path d="${d}" fill="url(#chart-sun)" stroke="#5b794d" stroke-width=".8" transform="translate(2,-3) scale(.78)"/>
    ${stroke(d, '#f5e89a', 1.5, 'transform="translate(2,-3) scale(.75)"')}
    ${stroke(d, '#a39956', 1, 'transform="translate(5,-9) scale(.54)" stroke-dasharray="32 5 58 9"')}
  </g>`
}
export function relief() {
  const rng = random(0x1efa)
  const layers = [`<rect x="-1280" y="-950" width="2560" height="2000" fill="url(#chart-paper)"/>`]
  for (let i = 0; i < 28; i++) {
    const outer = i % 2 === 0
    const x = (i % 4 < 2 ? -1 : 1) * (outer ? 340 + rng() * 120 : 90 + rng() * 183)
    const z = outer ? -130 + rng() * 530 : 109 + rng() * 255
    layers.push(hill(rng, fmt(x), fmt(z), 49 + rng() * 52, 20 + rng() * 43, i))
  }
  for (let n = 0; n < 3; n++) layers.push(escarpment(rng, n))
  let slashes = '',
    hatch = ''
  for (let i = 0; i < 1400; i++) {
    const x = fmt(-440 + rng() * 880),
      z = fmt(-270 + rng() * 670)
    const w = fmt(rng() * 3 + 1)
    slashes += `M${x} ${z}l${w} -1`
    if (i % 2 === 0) hatch += `M${x} ${z + 1}l${w} -.7`
  }
  layers.push(stroke(slashes, '#ffefb87a', 0.86), stroke(hatch, '#355a4863', 0.78))
  layers.push(
    '<rect x="-1280" y="-950" width="2560" height="2000" fill="url(#chart-silt)" opacity=".56"/>',
  )
  return `<g stroke-linejoin="round" stroke-linecap="round" pointer-events="none">${layers.join('')}</g>`
}

export function roof(plot: Plot) {
  const { x, z, w, d, id, name, landmark, round } = plot
  const a = -w / 2,
    b = -d / 2
  const ink = landmark ? '#963f30' : round ? '#3e7072' : '#8f654e'
  const light = landmark ? '#dc7053' : round ? '#7eb4a0' : '#d7a473'
  const ridges = round
    ? `<ellipse cy="-1" rx="${w * 0.38}" ry="${d * 0.38}" fill="${light}" stroke="#3c6b66" stroke-width=".58"/>
    <ellipse cy="-1" rx="${w * 0.23}" ry="${d * 0.23}" fill="#437272" stroke="#f1d399" stroke-width=".55"/>`
    : `<path d="M${a} ${b}h${w}L${-a * 0.55} 0H${a * 0.55}Z" fill="${light}"/>
    <path d="M${a} ${b}V${-b}L${a * 0.55} 0Z" fill="#efca85"/>
    <path d="M${-a} ${b}V${-b}L${-a * 0.55} 0Z" fill="#6a4940"/>
    <path d="M${a * 0.68} 0H${-a * 0.68}" stroke="#f5d99d" stroke-width=".68"/>
    ${landmark ? `<path d="M${a * 0.58} ${b * 0.58}h${w * 0.58}v${d * 0.58}h${-w * 0.58}Z" fill="#944134" stroke="#f9d98f" stroke-width=".8"/><path d="M${a * 0.44} ${b * 0.34}h${w * 0.44}l-2 4h${-w * 0.44}z" fill="#d86142"/>` : ''}`
  const shape = `x="${a}" y="${b}" width="${w}" height="${d}" rx="${round ? w / 2 : 0.85}"`
  return `<g transform="translate(${x},${z})">
    <rect class="lot-shadow" transform="translate(1.25,1.75)" ${shape}/>
    <rect data-lot="${id}" ${shape} fill="${ink}" stroke="#5e4639" stroke-width=".8"><title>${name}</title></rect>
    <g pointer-events="none">${ridges}</g></g>`
}
