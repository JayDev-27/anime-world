// A miniature landscape inside the brass bezel. All shapes share the dial's
// 460-unit viewBox, including the lake's reflection of the moving sun and moon.
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')

const clouds = 'M-75 1q21-3 37-4 8-5 21-5 9-11 30-1 10-2 22 4L71-2 43 0 24 3-30 4Z'
const littlePine =
  'M0-32-3-23-1-24-6-17-3-18-8-10-4-11-10-4-1-5-1 0H1V-5L9-4 4-11 7-10 3-18 6-17 1-24 3-23Z'

export function panorama() {
  const stars = repeat(88, i => {
    const x = (i * 157) % 261 - 130, y = -13 - (i * 61) % 116
    return i % 8
      ? `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.56 : 1}"/>`
      : `<path d="M${x} ${y}l.8 2.3 2.7.6-2.7.7-.8 2.4-.8-2.4-2.6-.7 2.6-.6Z"/>`
  })
  const pines = repeat(23, i => {
    const side = i % 2 ? -1 : 1
    const x = side * (45 + (i * 37) % 85)
    const y = 45 - (Math.abs(x) - 45) * 0.26
    const size = 0.2 + ((i * 17) % 11) * 0.058 + (Math.abs(x) - 40) / 142
    return `<use href="#wc-pine" transform="translate(${x} ${y}) scale(${size})"/>`
  })
  const ripples = repeat(33, i => {
    const x = ((i * 37) % 112) - 57
    return `M${x} ${43 + (i * 23) % 56}h${(i * 17) % 14 + 3}`
  })
  const light = repeat(24, i => {
    const r = 2 + (i * 19) % 13
    return `M${(i * 41) % 9 - 4 - r} ${42 + i * 2.4}h${r * 2}`
  })
  return `<defs>
    <linearGradient id="wc-air" x2="0" y2="1">
      <stop stop-color="var(--wc-top)"/><stop offset=".51" stop-color="var(--wc-horizon)"/>
      <stop offset="1" stop-color="var(--wc-depth)"/>
    </linearGradient>
    <linearGradient id="wc-lake" x2="0" y2="1">
      <stop stop-color="var(--wc-horizon)"/><stop offset=".54" stop-color="var(--wc-depth)"/>
      <stop offset="1" stop-color="#071929"/>
    </linearGradient>
    <radialGradient id="wc-halo">
      <stop stop-color="#ffffdf"/><stop offset=".34" stop-color="#ffe099" stop-opacity=".55"/>
      <stop offset="1" stop-color="#fbd79a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="wc-glass" cx="50%" cy="46%" r="55%">
      <stop offset=".71" stop-color="#07122c" stop-opacity="0"/>
      <stop offset=".93" stop-color="#0a1127" stop-opacity=".3"/>
      <stop offset="1" stop-color="#040d24" stop-opacity=".77"/>
    </radialGradient>
    <clipPath id="wc-view"><circle r="133"/></clipPath>
    <path id="wc-pine" d="${littlePine}"/>
    <path id="wc-cloud" d="${clouds}"/>
    <g id="wc-shores">
      <path d="M-148 22-121 13-102 22-95 20-78 25-60 22-28 36-11 39 11 38 39 29 55 32 76 19 83 20 113 0 141 6V41H-148Z"/>
    </g>
  </defs>
  <g clip-path="url(#wc-view)">
    <circle r="133" fill="url(#wc-air)"/>
    <g opacity="var(--wc-stars)" fill="#fff9e3">
      <g class="wc-stars">${stars}</g>
      <path opacity=".18" fill="#5fd1cd" d="M-123-63Q-115-142-57-105T62-134Q17-71-47-95T-123-63"/>
    </g>
    <g data-sun fill="#fff9dc"><circle r="57" fill="url(#wc-halo)"/><circle r="14"/></g>
    <g data-moon fill="#fff3c7"><circle r="41" fill="url(#wc-halo)" opacity=".4"/><path d="M3-17a17 17 0 1 0 11 24A18 18 0 0 1 3-17"/></g>
    <g fill="#fff1d6" opacity=".43">
      <g class="wc-clouds">
        <use href="#wc-cloud" transform="translate(-94 -61) scale(.94 .61)"/>
        <use href="#wc-cloud" transform="translate(68 -78) scale(.68 .35)"/>
      </g>
      <g class="wc-clouds wc-low">
        <use href="#wc-cloud" transform="translate(-28 -32) scale(.8 .38)"/>
        <use href="#wc-cloud" transform="translate(118 -42) scale(.61 .6)"/>
      </g>
    </g>
    <path fill="var(--wc-ranges)" opacity=".54" d="M-144-3-115-21-93-12-70-35-46-19-31-26-4-6 13-14 38 8 81-30 114-16 150-40V40H-144Z"/>
    <path fill="var(--wc-ranges)" d="M-150 0-116-19-91 4-68-2-54 14-42 5-29-8-13 7 1-6 17-14 34-34 41-37 54-52 58-51 69-38 81-34 98-11 115 6 153-9V49H-150Z"/>
    <path fill="#fff5e9" opacity=".77" d="M6-6 19-18 34-34 41-37 54-52 58-51 69-38 81-34 96-13 69-32 74-21 56-38 53-29 48-34 33-19 40-32 26-19 20-19Z"/>
    <path fill="var(--wc-depth)" opacity=".64" d="M57-49 67-36 81-34 101-7 119 16 84 7 70-9 76 9 53-19 62-2 46 5 57-25 63-19Z"/>
    <path fill="var(--wc-depth)" opacity=".71" d="M-143-12-104-11-89 0-73 2-47 20-17 29-11 25 1 28 19 20 42 15 58 4 73 6 121-24 147-20V42H-143Z"/>
    <use href="#wc-shores" fill="#18354b"/>
    <path d="M-140 40H140V140H-140Z" fill="url(#wc-lake)"/>
    <use href="#wc-shores" transform="translate(0 66) scale(1 -.63)" fill="#18354b" opacity=".49"/>
    <g stroke-linecap="round" fill="none">
      <g data-glint><path class="wc-glint" d="${light}" stroke="#ffe0a2" stroke-width="1.55"/></g>
      <path class="wc-water" d="${ripples}" stroke="#b8f8ff" stroke-width=".85"/>
    </g>
    <g fill="#0d2838">
      ${pines}
      <path d="M-146 4-89 24-54 36-37 43-21 45-73 48-29 57-86 63-26 75-103 93-143 84ZM147 8 126 16 95 27 68 37 49 44 28 47 50 49 95 51 59 57 36 58 49 61 102 65 37 78 143 130Z"/>
    </g>
    <g fill="#071827">
      <use href="#wc-pine" transform="translate(-108 45) scale(2.77)"/>
      <use href="#wc-pine" transform="translate(-88 54) scale(1.66)"/>
      <use href="#wc-pine" transform="translate(96 60) scale(2.92)"/>
      <use href="#wc-pine" transform="translate(114 76) scale(3.73)"/>
      <use href="#wc-pine" transform="translate(71 65) scale(1.67)"/>
      <path d="M-141 26Q-90 49-73 70L-13 90-47 93 4 103 34 90 22 87 58 79 36 77 84 61 97 50 106 45 146 58V136H-141Z" fill-rule="nonzero"/>
    </g>
    <circle r="133" fill="url(#wc-glass)"/>
    <path d="M-122-33A127 127 0 0 1 29-123Q-45-101-122-33" fill="white" opacity=".18"/>
  </g>`
}
