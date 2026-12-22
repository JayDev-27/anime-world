import { city, gap, polar, rim, tau } from './basin.js'

// Coordinates use the basin and the magnified approach inset from atlas.js.
// Both follow the same roads, cliff profile and lot positions as the 3D scene.
const pair = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2)
export function reliefChart(basin) {
  const contours = []
  for (let band = 0; band < 7; band++) {
    const path = []
    for (let i = 0; i < 240; i++) {
      const angle = (i * tau) / 240
      const r = rim(angle) + band * (9 + 4 * Math.sin(angle * 9))
      path.push(pair(...basin(...polar(angle, r))))
    }
    contours.push('M' + path.join('L') + 'Z')
  }
  const cliffs = []
  for (let i = 0; i < 144; i++) {
    const angle = (i * tau) / 144
    const a = rim(angle)
    cliffs.push(
      'M' +
        pair(...basin(...polar(angle, a))) +
        'L' +
        pair(...basin(...polar(angle + 0.012, a + 12 + 10 * Math.sin(i * 1.84)))),
    )
  }
  const lots = city
    .map(({ x, z, r, w, d, h }, i) => {
      const [u, v] = basin(x, z)
      const width = Math.max(1.3, (w || 2 * r || 9) * 0.205)
      const depth = Math.max(1.3, (d || 2 * r || 9) * 0.205)
      const color = ['#b67543', '#d9995a', '#ce8356', '#b96949'][i % 4]
      return `<rect x="${(u - width * 0.5).toFixed(2)}" y="${(v - depth * 0.5).toFixed(2)}" width="${width.toFixed(2)}" height="${depth.toFixed(2)}" rx="${Math.min(depth, width) * (h > 20 ? 0.49 : 0.19)}" fill="${color}" stroke="#865132" stroke-width=".32"/>`
    })
    .join('')
  const canyon = []
  for (const side of [-1, 1]) {
    for (let j = 4; j >= 0; j--) {
      const points = []
      for (let z = 52; z <= 347; z += 5) {
        const x = 213 + side * (gap(z) * 1.22 + j * (4 + 1.4 * Math.sin(z * 0.13)))
        points.push(pair(x, -126 + (z - 52) * 0.59))
      }
      canyon.push(
        `<path d="M${points.join('L')}" fill="none" stroke="${['#804332', '#a65d38', '#b16d46', '#c68152', '#dc9a62'][j]}" stroke-width="6" stroke-linecap="round"/>`,
      )
    }
  }
  return `<defs>
    <pattern id="sand-grain" width="70" height="26" patternUnits="userSpaceOnUse">
      <path fill="none" stroke="#8d532e" stroke-width=".6" opacity=".26" d="M0 11 Q18 -2 35 11T70 11 M0 15 Q18 2 35 15T70 15"/>
      <path stroke="#fff0c8" opacity=".48" d="M7 14l3 -1m16 8l2 1m19 -14l3 1m5 9l3 -1"/>
    </pattern>
    <radialGradient id="sun-sand"><stop stop-color="#edc584"/><stop offset="1" stop-color="#ca8d57"/></radialGradient>
    </defs>
    <rect x="-2600" y="-2400" width="5200" height="4800" fill="url(#sun-sand)"/>
    <rect x="-2600" y="-2400" width="5200" height="4800" fill="url(#sand-grain)"/>
    <g pointer-events="none">
      <path stroke="#9f5a39" stroke-width=".65" fill="#bd74494d" fill-rule="evenodd" d="${contours.join('')}"/>
      <path fill="#f4d495" stroke="#794332" stroke-width="2" d="${contours[0]}"/>
      <path fill="none" stroke="#693820" opacity=".68" stroke-width=".65" d="${cliffs.join('')}"/>
      ${lots}
      <path d="M-126 88 Q-90 115 70 109 T210 77" fill="none" stroke="#724833" stroke-dasharray="3 2" stroke-width=".8"/>
      ${canyon.join('')}
      <g fill="#5a7948" stroke="#375638" stroke-width=".45">
        ${Array.from({ length: 62 }, (_, i) => `<circle cx="${213 + (i % 2 ? 1 : -1) * (8 + ((i * 7.9) % 26))}" cy="${64 + ((i * 8.39) % 15)}" r="${1.4 + (i % 3)}"/>`).join('')}
      </g>
    </g>`
}
