import { office, house, landmarkFloor } from './landmark-plots.js'
// Trades are ordered so the original address kinds remain valid.
export const trades = [
  [
    'Canal café',
    'barista',
    'merchant',
    'coffee',
    'The first pot is for the night shift. They like it strong enough to float a tack.',
    'Brew a fresh pot',
    'Count the saucers',
  ],
  [
    'Shipwright’s shop',
    'shipwright',
    'carpenter',
    'keel',
    'Listen when the mallet hits. A hollow note means the plank needs replacing.',
    'Fit the ribs',
    'Oil the tools',
  ],
  [
    'Glassworks',
    'glassblower',
    'merchant',
    'glass',
    'Our blue comes from the sand under the old town. You have to dive for it now.',
    'Shape a bottle',
    'Bank the furnace',
  ],
  [
    'Sail loft',
    'sailmaker',
    'merchant',
    'cloth',
    'A sail remembers every storm. See those tiny patches? Three years of bad luck.',
    'Cut sailcloth',
    'Fold the canvas',
  ],
  [
    'Chart room',
    'pilot',
    'sailor',
    'chart',
    'Take the western channel. The eastern marker moved in the last high tide.',
    'Plot the tide',
    'Check the soundings',
  ],
  [
    'Bakery',
    'baker',
    'merchant',
    'bread',
    'I stamp an anchor on the salt rolls. The gulls can read it, unfortunately.',
    'Knead the dough',
    'Pack bread for the night crew',
  ],
  [
    'Harbour house',
    'innkeeper',
    'passenger',
    'inn',
    'The upstairs beds sway a bit. Sailors sleep better that way.',
    'Set out breakfast',
    'Collect the keys',
  ],
  [
    'Mask atelier',
    'mask maker',
    'merchant',
    'mask',
    'Try one with a long beak. Even your best friend will pass you on the bridge.',
    'Paint a mask',
    'Polish the gilding',
  ],
  [
    'Currency exchange',
    'money changer',
    'passenger',
    'coin',
    'I weigh gold twice. Once for the customer and once for my peace of mind.',
    'Balance the scales',
    'Close the ledger',
  ],
  [
    'Ropewalk',
    'rigger',
    'carpenter',
    'rope',
    'Turn the cord against the lay. It keeps a wet knot from slipping under load.',
    'Splice a line',
    'Coil the hawsers',
  ],
  [
    'Fish market',
    'fishmonger',
    'sailor',
    'fish',
    'The silver ones came in with the dawn tide. Save the heads for stock.',
    'Sort the catch',
    'Salt the fillets',
  ],
  [
    'Sea train post',
    'dispatcher',
    'sailor',
    'mail',
    'Letters get a blue seal when the sea train carries them. Red means hand delivery.',
    'Sort the post',
    'Seal the last bag',
  ],
  [
    'Lantern shop',
    'lamp maker',
    'merchant',
    'lamp',
    'Green lights mark the way home. When the fog rolls in, count the bells instead.',
    'Trim the wicks',
    'Light the lamps',
  ],
  [
    'Boat hire',
    'boat keeper',
    'sailor',
    'oar',
    'I keep the little launches in the side lanes. The fast traffic takes the middle.',
    'Check the oarlocks',
    'Tie up the launches',
  ],
  [
    'Bookbinder',
    'binder',
    'passenger',
    'book',
    'Salt air curls a page overnight. I press my books between two bits of old keel.',
    'Stitch a spine',
    'Press the covers',
  ],
  [
    'Customs hall',
    'harbour clerk',
    'sailor',
    'customs',
    'Every crate crossing these arches gets a mark. Someone keeps trying to declare a cannon as cutlery.',
    'Stamp the manifests',
    'Reconcile the cargo',
  ],
].map(([name, job, role, stock, story, early, late]) => ({
  name,
  job,
  role,
  stock,
  story,
  early,
  late,
}))

export function seedFor(n) {
  let s = Math.imul(n + 1921, 1597334677) >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}
const given =
  'Mira Nino Alba Ren Ivo Bea Rue Finn Pella Zeno Taro Rina Nico Corin Ora Kai Teo Sol Leni Vico Eda Mako Hugo Iris Vita Pino Yara Neri Remy Kio Juno'.split(
    ' ',
  )
const family =
  'Brine Tiller Dory Bell Finch Oar Maris Riggs Reef Tide Sable Sora Gale Moss Salt Quill Windlass Bay Rill Lark Vale Penn Harbor Wren Pico Reed Shore Noll Crest Birch Sail West Cove'.split(
    ' ',
  )
export function personalName(id) {
  const n = (id * 131 + 71) % (given.length * family.length)
  return given[n % given.length] + ' ' + family[Math.floor(n / given.length)]
}
export function kindAt(frame, id) {
  const x = Math.abs(frame.x)
  if (frame.z > 0 && x === 22) {
    const lot = Math.round((frame.z - 4.5) / 9.6)
    return [13, 5, 7, 0, 10, 8, 12, 11][lot] ?? 0
  }
  const choices =
    frame.z > 0
      ? x < 50
        ? [1, 3, 9, 4, 8, 12, 11]
        : [10, 2, 6, 3, 13, 5, 0, 7]
      : frame.y < 4
        ? [9, 13, 10, 1, 11, 6, 12, 3]
        : [6, 14, 12, 8, 2, 5, 4, 3, 7, 0, 6]
  return choices[Math.floor(seedFor(id)() * choices.length)]
}
export function household(id, kind) {
  let trade = trades[kind]
  if (id === office.id)
    trade = {
      ...trade,
      job: 'Galley-La drafter',
      story:
        'Iceburg left the tide charts on his desk. See that double line? The next dock has to float.',
      early: 'Check the waterline',
      late: 'File the plans',
    }
  if (id === house.id)
    trade = {
      ...trade,
      job: 'salvage foreman',
      role: 'carpenter',
      story:
        'We buy hulls the shipyard cannot mend. That engine came off a wreck with a full tank of cola.',
      early: 'Strip a wreck',
      late: 'Sort the brass',
    }
  // Street residents hold names 524 to 916. Later homes continue after them.
  const owner = personalName(id < 524 ? id : id + 393)
  const title =
    id === 523
      ? 'Dock One'
      : id === 524
        ? 'Keelhouse'
        : id === office.id
          ? office.name
          : id === house.id
            ? house.name
            : owner + ' · ' + trade.name
  return { id, kind, trade, owner, title }
}

// All positions are metres in room-local space. Use the same rectangles for
// decorating, occupancy checks and testing paths between fixtures.
export function floorPlan(address, up = false) {
  const { id, kind, trade } = address
  const rand = seedFor(id * 2 + Number(up))
  const choose = (list) => list[Math.floor(rand() * list.length)]
  const yard = ['keel', 'oar', 'rope', 'cloth'].includes(trade.stock)
  const arcade = ['coffee', 'inn', 'bread', 'fish'].includes(trade.stock)
  const hall = ['coin', 'customs', 'book', 'mail', 'chart'].includes(trade.stock)
  const style = up ? 'apartment' : yard ? 'yard' : arcade ? 'arcade' : hall ? 'hall' : 'studio'
  const width =
    (up ? 4.48 : yard ? 6.2 : hall ? 5.28 : 4.91) +
    Math.floor(rand() * 12) * 0.105 +
    (kind === 15 || id === 523 ? 1 : 0)
  const depth = (up ? 4.42 : yard ? 6.36 : 5.4) + Math.floor(rand() * 10) * 0.128
  const blocks = []
  function fixture(type, x, z, w, d, h) {
    const item = { type, x, z, w, d, h }
    blocks.push(item)
    return item
  }
  if (!up && (id === office.id || id === house.id)) return landmarkFloor(address, fixture, blocks)
  const trim = choose([0x15595c, 0x245280, 0x9c4133, 0x476748, 0x82436a, 0x263d54, 0x814332])
  const wood = choose([0x6f3929, 0x794831, 0x995938, 0x543431, 0x864d2d])
  const wall = choose([0xffedcd, 0xf3d7ad, 0xffe8dc, 0xd8e6d5, 0xffe6b5])
  const win = choose([2, 3, 4])
  const home = choose(['letters', 'garden', 'music', 'reading', 'supper', 'painting'])
  const rear = -depth + 0.46
  const focus = choose(['alcove', 'island', 'gallery', 'corner'])
  const stock = trade.stock
  const layout = up
    ? ['inn', 'keel', 'rope'].includes(stock)
      ? 'bunkhouse'
      : ['glass', 'cloth', 'mask', 'book'].includes(stock)
        ? 'atelier'
        : ['chart', 'customs', 'coin', 'mail'].includes(stock)
          ? 'study'
          : 'loft'
    : {
        coffee: 'bar',
        inn: 'parlour',
        fish: 'market',
        bread: 'bakery',
        keel: 'slipway',
        oar: 'slipway',
        rope: 'rigging',
        cloth: 'rigging',
        customs: 'office',
        coin: 'parlour',
        chart: 'office',
        book: 'library',
        mail: 'office',
        mask: 'gallery',
        glass: 'kiln',
        lamp: 'gallery',
      }[stock]
  let keeper
  if (!up) {
    const side =
      layout === 'bar' ||
      layout === 'gallery' ||
      layout === 'library' ||
      (focus === 'corner' && ['market', 'office', 'bakery', 'parlour'].includes(layout))
    const benchWidth = (side ? 3.56 : yard ? 2.46 : 2.13) + 0.19 * Math.floor(rand() * 5)
    const y = yard ? 0.825 : 0.869 + 0.1 * rand()
    if (side) {
      const x = -1.82 - rand() * 0.48,
        z = -0.76 + rand() * 0.49
      fixture('counter', x, z, 0.84, benchWidth, y)
      keeper = { x: x - 0.91, z, yaw: Math.PI / 2 }
      if (layout === 'bar') {
        for (const a of [-1, 0, 1]) fixture('stool', x + 1.02, z + a * 1.17, 0.54, 0.54, 0.61)
        fixture('return', x - 0.795, z - benchWidth / 2 + 0.352, 0.723, 0.697, y)
        fixture('booth', -0.203, rear + 1.24, 2.44, 1.53, 1.17)
      } else {
        for (let i = 0; i < 3; i++)
          fixture(
            layout === 'gallery' ? 'plinth' : 'rack',
            0.32,
            rear + 1.07 + i * 1.4,
            1.17,
            0.671,
            layout === 'gallery' ? 0.8 + 0.33 * i : 1.44 + i * 0.31,
          )
      }
      fixture('signature', -width + 1.15, -3.51, 1.45, 0.932, 1.09)
      fixture('wares', -width + 1.06, 2.43, 1.18, 1.15, 0.8)
    } else {
      const z = yard
        ? -2.42 - rand() * 1.25
        : layout === 'parlour'
          ? -2.7
          : layout === 'office'
            ? -2.04
            : layout === 'kiln'
              ? -0.274
              : -1.22 - rand() * 0.447
      const x = 1.236 - benchWidth / 2 - rand() * 0.414
      fixture('counter', x, z, benchWidth, 0.84, y)
      keeper = { x, z: z - 0.91, yaw: 0 }
      if (yard) {
        fixture(
          layout === 'slipway' ? 'drydock' : 'loom',
          -Math.max(3.68, width * 0.493),
          -0.24,
          2.44,
          5.93,
          1.72,
        )
        fixture('timber', -width * 0.584, -depth + 1.26, 3.42, 0.77, 1.682)
        fixture('tools', 0.04, -depth + 0.412, 2.78, 0.659, 2.78)
        fixture('signature', width - 1.43, -1.87, 1.69, 1.24, 0.956)
      } else if (layout === 'parlour') {
        fixture('signature', -width + 1.23, -2.36, 1.53, 1.15, 1.076)
        fixture('lounge', -2.34, 0.641, 3.27, 2.68, 1.141)
      } else if (layout === 'office') {
        fixture('signature', -width + 1.35, 0.272, 1.61, 1.19, 0.916)
        fixture('chartdesk', -3.04, -1.79, 1.634, 1.212, 0.81)
        fixture('filing', -2.066, 1.61, 1.72, 0.789, 1.283)
      } else {
        fixture('signature', -width + 1.293, -1.37, 1.691, 1.247, 1.044)
        fixture(
          layout === 'market' ? 'catch' : layout === 'bakery' ? 'bistro' : 'plinth',
          -width * 0.58,
          1.184,
          1.954,
          1.436,
          0.739,
        )
        if (layout === 'kiln') fixture('kiln', -2.74, -3.246, 1.52, 1.264, 2.9)
      }
    }
    fixture('stairs', 2.48, (-depth - 1.34) / 2, 1.35, depth - 1.34, 2.36)
    if (!yard) {
      const n = layout === 'library' ? 4 : choose([2, 3])
      for (let i = 0; i < n; i++) {
        const w = (width + 1.25) / n
        const type =
          i === 0
            ? arcade
              ? 'menu'
              : hall
                ? 'safe'
                : 'porthole'
            : i === 1 && layout === 'parlour'
              ? 'porthole'
              : 'rack'
        fixture(type, -width + 0.21 + w * (i + 0.5), rear, w - 0.08, 0.651, 2.23 + rand() * 0.664)
      }
    }
    // Keep a clear path from the front door to the stair and counter.
    // A recessed reading bay, island stand or full-height screen divides the shop.
    const front = depth - 1.35
    if (focus === 'gallery')
      fixture('colonnade', -width * 0.52, front, Math.min(width * 0.64, 3.42), 0.43, 3.21)
    else if (focus === 'island')
      fixture('island', -width * 0.48, front, Math.min(2.23, width * 0.441), 1.19, 1.04)
    else if (focus === 'alcove') fixture('settle', -width * 0.61, front, 2.16, 1.13, 1.49)
    else fixture('partition', -1.69, front, 0.32, 1.56, 2.78)
    fixture(
      layout === 'market'
        ? 'catch'
        : layout === 'office'
          ? 'filing'
          : layout === 'bar'
            ? 'bistro'
            : 'wares',
      width - 1.14,
      1.25 + rand() * 0.38,
      1.202,
      1.65,
      0.84,
    )
  } else {
    const left = -width + 1.55
    const long = 1.517 + rand() * 0.623
    const studio = layout === 'atelier' || layout === 'study'
    const bunk = layout === 'bunkhouse'
    const bedZ = studio ? 1.574 + rand() * 0.47 : rear + 1.36
    fixture(
      studio ? 'daybed' : 'bed',
      left,
      bedZ,
      studio ? 2.41 : long,
      studio ? long : 2.424,
      0.716,
    )
    fixture(
      'desk',
      bunk ? 0.018 : studio ? left : left + 0.168,
      bunk
        ? rear + 0.33 + rand() * 0.78
        : studio
          ? rear + 1.012 + rand() * 0.593
          : 1.72 + rand() * 0.217,
      1.42 + rand() * 0.641,
      0.994,
      0.79,
    )
    if (!bunk)
      fixture(
        studio ? 'filing' : 'rack',
        0.145,
        rear,
        1.86 + rand() * 0.491,
        0.719,
        studio ? 1.337 : 2.362,
      )
    if (studio)
      fixture(layout === 'atelier' ? 'signature' : 'chartdesk', left, -0.563, 1.72, 1.05, 0.79)
    if (bunk) fixture('trunk', left, 1.63, 1.37, 0.947, 0.651)
    if (layout === 'loft') fixture('stool', left, 0.419, 0.64, 0.64, 0.51)
    if (!studio) fixture('wardrobe', width - 0.94, 1.19 + rand() * 0.47, 0.94, 1.76, 2.43)
    if (width > 4.78) fixture('trunk', width - 0.98, rear + 0.37, 1.04, 1.1, 0.71)
  }
  const entrance = up ? 3.06 : Math.min(depth - 0.87, 5.78)
  return {
    address,
    up,
    entrance,
    style,
    layout,
    width,
    depth,
    blocks,
    keeper,
    trim,
    wood,
    wall,
    home,
    win,
    focus,
  }
}
export function clearFloor(plan, x, z) {
  if (Math.abs(x) > plan.width - 0.79 || Math.abs(z) > plan.depth - 0.43) return false
  return !plan.blocks.some(
    (b) => Math.abs(x - b.x) < b.w / 2 + 0.25 && Math.abs(z - b.z) < b.d / 2 + 0.24,
  )
}
