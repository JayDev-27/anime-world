// Each seal is drawn on the same 72 unit grid, so it can also mark
// the corresponding route in the field journal at a much smaller size.
const seals = {
  leaf: 'M33 68C28 49 0 41 13 15Q17 31 28 32C16 13 35 8 38 2C45 17 59 17 45 37Q54 36 62 22C66 44 48 52 39 52L42 45Q64 38 59 30C48 48 31 35 39 65ZM33 46C8 39 13 25 13 25Q17 39 31 39ZM32 31Q43 22 38 11Q27 18 32 31ZM6 52L21 53L28 64L17 61ZM48 54L66 48L58 59L43 63Z',
  ocean:
    'M37 3L60 37L41 34ZM32 10L30 37L7 42Q24 27 32 10ZM10 45Q39 39 66 43L55 54Q44 47 30 54ZM5 57Q15 63 26 57Q37 50 48 56Q60 62 68 54Q65 67 50 65Q36 60 26 65Q12 70 5 57ZM40 5L56 10L42 14Z',
  water:
    'M36 3Q40 15 52 21C70 34 68 54 48 63Q54 58 56 49C59 32 38 33 32 20Q28 29 17 36Q5 48 24 63Q-4 50 14 27Q27 18 36 3ZM18 44C24 27 52 24 51 46Q44 36 35 39Q23 42 30 50C35 55 41 51 39 45C51 47 45 66 31 61Q17 58 18 44ZM27 65L44 65L36 71Z',
  sand: 'M36 0L40 12H32ZM13 9L24 16L18 21ZM59 9L54 21L48 16ZM21 37A16 16 0 1 1 52 32L45 29A10 10 0 1 0 25 34ZM4 23L14 28L13 34ZM68 23L59 34L58 28ZM3 49L32 29L49 46L30 39ZM33 44L65 53L39 34L48 32L71 55L49 62L35 53L28 67L3 54ZM36 58L43 64L36 70Z',
  swordsmith:
    'M36 1L43 13L37 44L31 14ZM4 18Q24 21 29 41Q9 40 4 18ZM68 18Q65 40 44 41Q49 21 68 18ZM5 39Q19 49 36 43Q53 49 67 39L59 53L40 50L43 60L36 70L29 60L32 50L13 53ZM17 8L25 13L26 24L17 16ZM55 8L55 16L46 24L47 13Z',
  clover:
    'M36 34C24 34 14 26 18 15C21 6 32 8 36 16C40 8 51 6 54 15C58 26 48 34 36 34ZM34 38C34 50 26 60 15 56C6 53 8 42 16 38C8 34 6 27 12 24C20 27 31 28 34 38ZM38 38C41 28 52 27 60 24C66 27 64 34 56 38C64 42 66 53 57 56C46 60 38 50 38 38ZM34 47L38 47L41 70L36 66L31 70Z',
  bleach:
    'M4 62V18L14 8H58L68 18V62H52V32H20V62ZM14 14H58V20H14ZM26 42H46V62H26Z',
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
  sand: 'Follow the canyon between the sandstone cliffs to reach the city.',
  swordsmith: 'Follow the lanterns to the workshops. Wooden stairs lead to the upper floors.',
  clover: 'Press B for a broom. The road north to south passes every town on the way to the castle.',
  bleach: 'Walk to the north gate. The wall opens to the centre, where the hill and the white prison tower stand.',
  castle: 'Two rooms slide across the gaps. Every deck can also be reached on foot.',
  enies: 'Use the map to find a crossing between the court and the waterfront.',
}
const order = ['ocean', 'sand', 'leaf', 'origin', 'water', 'swordsmith', 'clover', 'bleach', 'enies'] as const

export function passageArt(id: keyof typeof tips, name: string) {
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
    '<div class="seal-frame" aria-hidden="true"><b></b><b></b><b></b><b></b></div><div class="seals" aria-hidden="true">' +
    marks +
    '</div><div class="travel-tip" role="status"><strong>' +
    name +
    '</strong><p>' +
    tips[id] +
    '</p></div>'
  )
}
