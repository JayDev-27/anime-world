// Flat, temporary slot insignia. Keep the original storage IDs when changing display names.
const shortHair = `M75 202 Q65 177 45 170 L57 170 Q37 159 33 135 L46 146 Q27 116 32 96 L38 107 Q36 82 53 65 L48 84 Q65 51 90 49 L83 56 Q103 37 139 48 Q120 40 98 46 Q131 29 158 52 L167 48 163 54 Q196 57 209 90 L198 81 Q205 100 224 103 Q216 107 207 103 Q211 126 220 130 Q210 129 202 119 L208 144 190 123 Q191 139 196 145 Q180 138 173 117 Q174 139 158 158 L161 133 Q151 148 145 171 L136 149 127 179 118 168 Q105 178 108 195 L99 184 Q93 195 96 207 L85 191Z`
const longHair = `M71 223 Q49 257 0 251 Q40 244 39 194 Q43 172 24 162 Q41 164 47 181 Q45 158 33 146 Q18 125 28 107 Q19 138 52 150 C23 25 184 14 202 99 Q209 116 217 127 L204 121 209 163 Q202 151 197 128 L190 153 185 118 Q181 145 173 153 L177 126 Q161 147 158 174 Q149 198 174 225 Q148 208 150 184 Q140 224 102 246 Q117 229 117 211 Q90 270 10 288 Q55 269 71 223Z`
export const slots = [
  { id: 'male', name: 'Alex', hair: shortHair, portrait: null },
  { id: 'female', name: 'Anya', hair: longHair, portrait: null },
]
export function portrait(slot) {
  if (slot.portrait) return slot.portrait()
  const female = slot.id === 'female'
  const id = slot.id
  return `<svg class="profile" viewBox="0 0 260 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-sky" x2="0" y2="1">
        <stop stop-color="var(--high)"/><stop offset=".48" stop-color="var(--light)"/><stop offset="1" stop-color="var(--ink)"/>
      </linearGradient>
      <linearGradient id="${id}-figure" x2=".9" y2=".2">
        <stop stop-color="var(--shade)"/><stop offset=".92" stop-color="var(--ink)"/><stop offset="1" stop-color="var(--shade)"/>
      </linearGradient>
    </defs>
    <rect width="260" height="360" fill="url(#${id}-sky)"/>
    <g stroke="#fff4ce" fill="none">
      <circle cx="130" cy="133" r="112" opacity=".42"/>
      <circle cx="130" cy="133" r="108" stroke-dasharray="1 6" opacity=".68"/>
      <circle cx="130" cy="133" r="94" fill="#fff1c9" fill-opacity=".78"/>
    </g>
    <path fill="#fffbea" opacity=".53" d="M0 109 77 113 0 116 M260 138 180 144 260 142 M260 168 93 171 260 174 M0 159 98 164 0 162"/>
    <path fill="var(--high)" opacity=".43" d="M0 188 29 171 44 179 68 164 186 214 233 179 260 188V360H0Z"/>
    <g transform="${female ? 'translate(260 6) scale(-1 1)' : 'translate(0 6)'}" fill="url(#${id}-figure)">
      <path d="M0 360V285 Q10 258 54 241 L91 209 93 143 178 83 199 127 197 141 207 155 Q209 159 200 160 L200 167 196 170 199 174 195 178 Q196 191 187 192 L158 190 Q155 207 167 219 L206 255 Q245 263 259 329V360Z"/>
      <path d="${slot.hair}" fill="var(--ink)"/>
      <path d="M46 243 58 196 86 191 140 213 170 207 182 228 228 266 184 249 125 243 62 262Z" fill="var(--ink)"/>
      <path fill="var(--high)" opacity=".45" d="M74 97 Q81 62 133 58 Q61 55 50 128 Q55 112 68 100 Q57 124 72 152 Q66 116 93 83Z M53 224 61 200 133 222 69 212 65 234 22 267Z"/>
      ${
        female
          ? `<path fill="var(--ink)" d="M110 124 C15 186 98 238 -20 277 Q37 271 61 239 C40 268 -21 281 -5 337 Q-3 294 54 275 Q106 249 110 124"/>
      <path fill="none" stroke="var(--ink)" stroke-width="2" d="M57 108 C10 156 93 233 -8 240 M178 103 Q140 220 204 253 Q158 230 173 141"/>
      <path fill="#ffe8ad" d="M142 155 145 180 149 191 145 202 141 191 144 180Z"/>`
          : ''
      }
    </g>
    <g fill="#fff7ce">${Array.from({ length: 46 }, (_, i) => `<circle cx="${(17 + i * 31) % 260}" cy="${(i * i * 13) % 291}" r="${0.4 + (i % 4) * 0.28}" opacity=".76"/>`).join('')}</g>
    <g fill="var(--light)" opacity=".78" transform="rotate(-24 130 180)">
      <path d="M0 113Q12 106 25 113Q17 122 0 113 M165 257Q181 248 193 255Q179 264 165 257 M27 182Q35 175 43 181Q37 187 27 182 M211 96Q221 87 235 95Q228 103 211 96"/>
    </g>
  </svg>`
}
