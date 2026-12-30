import { realms } from '../shared/realm-path.js'

// Each seal is drawn on the same 72 unit grid, so it can also mark
// the corresponding route in the field journal at a much smaller size.
const seals = {
  leaf: 'M33 68C28 49 0 41 13 15Q17 31 28 32C16 13 35 8 38 2C45 17 59 17 45 37Q54 36 62 22C66 44 48 52 39 52L42 45Q64 38 59 30C48 48 31 35 39 65ZM33 46C8 39 13 25 13 25Q17 39 31 39ZM32 31Q43 22 38 11Q27 18 32 31ZM6 52L21 53L28 64L17 61ZM48 54L66 48L58 59L43 63Z',
  ocean:
    'M37 3L60 37L41 34ZM32 10L30 37L7 42Q24 27 32 10ZM10 45Q39 39 66 43L55 54Q44 47 30 54ZM5 57Q15 63 26 57Q37 50 48 56Q60 62 68 54Q65 67 50 65Q36 60 26 65Q12 70 5 57ZM40 5L56 10L42 14Z',
  water:
    'M36 3Q40 15 52 21C70 34 68 54 48 63Q54 58 56 49C59 32 38 33 32 20Q28 29 17 36Q5 48 24 63Q-4 50 14 27Q27 18 36 3ZM18 44C24 27 52 24 51 46Q44 36 35 39Q23 42 30 50C35 55 41 51 39 45C51 47 45 66 31 61Q17 58 18 44ZM27 65L44 65L36 71Z',
  rain: 'M36 1C33 12 17 24 17 37C17 47 25 55 36 55C47 55 55 47 55 37C55 24 39 12 36 1ZM36 16C32 24 24 31 24 37C24 43 29 48 36 48C43 48 48 43 48 37C48 31 40 24 36 16ZM36 26L42 38L36 44L30 38ZM13 8L18 12L6 32L2 28ZM59 8L54 12L66 32L70 28ZM3 48Q36 69 69 48L67 56Q36 75 5 56ZM20 65Q36 70 52 65Q36 76 20 65Z',
  sand: 'M36 0L40 12H32ZM13 9L24 16L18 21ZM59 9L54 21L48 16ZM21 37A16 16 0 1 1 52 32L45 29A10 10 0 1 0 25 34ZM4 23L14 28L13 34ZM68 23L59 34L58 28ZM3 49L32 29L49 46L30 39ZM33 44L65 53L39 34L48 32L71 55L49 62L35 53L28 67L3 54ZM36 58L43 64L36 70Z',
  swordsmith:
    'M36 1L43 13L37 44L31 14ZM4 18Q24 21 29 41Q9 40 4 18ZM68 18Q65 40 44 41Q49 21 68 18ZM5 39Q19 49 36 43Q53 49 67 39L59 53L40 50L43 60L36 70L29 60L32 50L13 53ZM17 8L25 13L26 24L17 16ZM55 8L55 16L46 24L47 13Z',
  clover:
    'M36 34C24 34 14 26 18 15C21 6 32 8 36 16C40 8 51 6 54 15C58 26 48 34 36 34ZM34 38C34 50 26 60 15 56C6 53 8 42 16 38C8 34 6 27 12 24C20 27 31 28 34 38ZM38 38C41 28 52 27 60 24C66 27 64 34 56 38C64 42 66 53 57 56C46 60 38 50 38 38ZM34 47L38 47L41 70L36 66L31 70Z',
  bleach:
    'M4 62V18L14 8H58L68 18V62H52V32H20V62ZM14 14H58V20H14ZM26 42H46V62H26Z',
  solo: 'M36 2L62 16L56 51L36 70L16 51L10 16ZM36 12L19 22L24 47L36 58L48 47L53 22ZM36 19L45 33L36 51L27 33Z',
  chainsaw: 'M7 36L1 28L13 28L12 15L23 20L29 7L36 16L48 4L50 19L64 15L60 28L71 33L61 42L66 55L51 52L49 67L37 58L27 68L22 55L7 58L12 45L1 42ZM36 23A13 13 0 1 0 36 49A13 13 0 1 0 36 23Z',
  titan: 'M7 9L36 4L65 9V37Q62 55 36 69Q10 55 7 37ZM12 13V36Q15 52 36 63Q57 52 60 36V13L36 9ZM18 21H25V28H32V21H40V28H47V21H54V43L43 51V39Q36 30 29 39V51L18 43Z',
  ghoul: 'M3 36Q36 -7 69 36Q36 79 3 36ZM10 36Q36 68 62 36Q36 4 10 36ZM36 19A17 17 0 1 0 36 53A17 17 0 1 0 36 19ZM36 25L43 36L36 47L29 36Z',
  alchemy: 'M36 2A34 34 0 1 0 36 70A34 34 0 1 0 36 2ZM36 7A29 29 0 1 1 36 65A29 29 0 1 1 36 7ZM36 10L61 53H11ZM36 20L20 48H52ZM36 24L46 39L36 47L26 39Z',
  tempest: 'M36 2Q34 15 17 26C-11 46 14 70 36 69C65 68 77 47 55 27Q38 16 36 2ZM36 15Q39 23 52 32C70 47 57 62 36 62C11 62 3 47 21 32Q32 25 36 15ZM16 43Q30 41 32 49Q19 51 16 43ZM56 43Q42 41 40 49Q53 51 56 43Z',
  frieren: 'M34 70V46Q16 54 5 26Q25 23 34 39V29Q19 16 36 1Q53 16 38 29V39Q47 23 67 26Q56 54 38 46V70ZM36 9Q29 17 36 24Q43 17 36 9ZM14 31Q22 43 30 42Q23 31 14 31ZM58 31Q50 43 42 42Q49 31 58 31Z',
  academy: 'M4 7H68L65 43L36 69L7 43ZM11 14L13 40L36 60L59 40L61 14ZM35 15L42 27L56 29L46 39L47 51L35 45L24 51L26 38L16 29L30 27Z',
  dragon: 'M36 2A34 34 0 1 0 36 70A34 34 0 1 0 36 2ZM36 8A28 28 0 1 1 36 64A28 28 0 1 1 36 8ZM36 13L42 29L59 30L46 40L50 56L36 47L22 56L26 40L13 30L30 29Z',
  jjk: 'M36 2L44 21L66 12L54 33L69 46L46 48L36 70L26 48L3 46L18 33L6 12L28 21ZM36 19L19 36L36 53L53 36ZM36 28L44 36L36 44L28 36Z',
  castle:
    'M36 3L52 15H45V21L60 29H51V38L68 48H59V68H43V55Q36 46 29 55V68H13V48H4L21 38V29H12L27 21V15H20ZM27 40H33V47H27ZM39 40H45V47H39Z',
  enies:
    'M36 2L42 9L36 16L30 9ZM6 26L27 11L32 17L20 24L52 24L40 17L45 11L66 26L60 31H12ZM13 34H23L22 49L16 54ZM49 34H59L56 54L50 49ZM27 34H45L42 51L36 57L30 51ZM6 57L23 53L36 62L49 53L66 57L36 70Z',
  origin:
    'M35 2L42 24L67 15L49 35L68 55L43 48L36 70L29 48L4 55L22 35L5 15L29 24ZM36 22L23 36L36 50L49 36ZM36 28L43 36L36 44L29 36Z',
}

export function crest(id: keyof typeof seals) {
  return (
    '<svg viewBox="0 0 72 72" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' +
    seals[id] +
    '"/></svg>'
  )
}

const tips = {
  leaf: 'Open the village map to find a shop or return to the realm gate.',
  ocean: 'Watch the waterline as the ship approaches. Swim toward the rescue point.',
  water: 'Follow the canal to the station for a ride on the sea train.',
  rain: 'Cross the bridge for the Akatsuki Base. The east canal leads to the Flooded Works.',
  sand: 'Follow the canyon between the sandstone cliffs to reach the city.',
  swordsmith: 'Follow the lanterns to the workshops. Wooden stairs lead to the upper floors.',
  clover: 'Press B for a broom. The road north to south passes every town on the way to the castle.',
  bleach: 'Walk to the north gate. The wall opens to the centre, where the hill and the white prison tower stand.',
  solo: 'Approach a glowing breach and press F to travel through it.',
  chainsaw: 'Walk through the open storefronts and explore the rooms beyond.',
  titan: 'Approach either gate to raise it. Take the western stairs to the wall.',
  ghoul: 'Open the map to follow the city streets and underground routes.',
  alchemy: 'Take the rail west for Resembool or head north to Fort Briggs.',
  tempest: 'Find the crystal cave beyond the Great Jura Forest.',
  frieren: 'Follow the royal road to the mage city and the northern pass.',
  academy: 'Catch the lift to the rooftop or head east to rescue training.',
  dragon: 'Double-tap Space to fly. Hold Space to climb or C to descend.',
  jjk: 'Find the keeper by the farmhouse. Ask about the bell behind the house.',
  castle: 'Two rooms slide across the gaps. Every deck can also be reached on foot.',
  enies: 'Use the map to find a crossing between the court and the waterfront.',
}
const order = ['origin', ...(Object.keys(realms) as (keyof typeof realms)[])] as const

// One set of marks also covers gates outside the tour, including the castle.
const routes: Partial<Record<keyof typeof realms, string>> = {
  leaf: 'Follow the river under the footbridge to walk behind the falls.',
  water: 'Choose another island on the map or follow a crossing on foot.',
  swordsmith: 'Follow the lanterns or take the mountain path into the wisteria.',
  clover: 'The forest path leads into the hills beyond the falls.',
  bleach: 'Take the ascent out of Karakura to reach the palace above.',
  jjk: 'Use the map to choose a district inside the barrier.',
  solo: 'Open the map to find a path across the shadow realm.',
  dragon: 'Double-tap jump to fly. Hold jump to climb and C to descend.',
  titan: 'Follow the road through Trost or cross the sea from the pier.',
}

export function passageArt(id: keyof typeof tips, name: string, outer = false) {
  const corners = Array.from(
    { length: 4 },
    () =>
      '<svg class="vine" viewBox="0 0 120 120" aria-hidden="true"><path d="M1 1Q15 2 17 17Q2 15 1 1ZM1 1L24 24M2 86V39Q2 22 12 22Q27 22 34 12Q41 2 53 2H118M2 68L6 54L4 42Q10 23 35 32Q24 9 42 4L54 6L68 2M2 41C0 31 19 56 13 33C9 16 19 9 33 13C56 19 31 0 41 2M20 25Q27 30 25 20Q20 15 20 25Z"/></svg>',
  ).join('')
  const marks = order
    .map((key) => '<span class="' + (id === key ? 'lit' : '') + '">' + crest(key) + '</span>')
    .join('')
  return (
    corners +
    '<div class="seal-frame" aria-hidden="true"><b></b><b></b><b></b><b></b><span class="passage-name">Uncanon</span></div>' +
    '<div class="passage-art"><div class="destination-crest" aria-hidden="true">' +
    crest(id) +
    '</div><div class="travel-tip" role="status"><strong>' +
    name +
    '</strong><p>' +
    (outer ? routes[id] ?? tips[id] : tips[id]) +
    '</p></div><div class="seals" aria-hidden="true">' +
    marks +
    '</div></div>'
  )
}
