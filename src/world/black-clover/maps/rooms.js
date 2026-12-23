// What stands in every room. Feet, cameras and the drawn furniture all read
// these lists, so nobody walks through a table. A room is measured inside its
// walls. The door is in the middle of the +z side. `yaw` 0 faces the door.
const { PI } = Math
const half = PI / 2

const thing = (k, x, z, w, d, h, yaw = 0, o = {}) => ({ k, x, z, w, d, h, yaw, ...o })
const flat = (k, x, z, w, d, yaw = 0, o = {}) => ({ k, x, z, w, d, h: 0, yaw, flat: true, ...o })
const seat = (x, z, yaw) => thing('chair', x, z, 0.44, 0.44, 0.45, yaw)
const stool = (x, z) => thing('stool', x, z, 0.36, 0.36, 0.45)
/** People at home: where they are, which way they look and what they do. */
const spot = (who, x, z, yaw = 0, pose = 'stand', o = {}) => ({ who, x, z, yaw, pose, ...o })

// ---- Houses ----
const homes = {
  parlor(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('hearth', 0, B + 0.32, 1.9, 0.64, 2.6),
        flat('rug', 0, B + 2.1, 2.9, 1.9, 0, { tint: 0x7c2f3c }),
        thing('sofa', L + 0.52, B + 2.3, 1.9, 0.86, 0.8, half, { tint: 0x34507a }),
        thing('armchair', R - 0.75, B + 2.2, 0.84, 0.84, 0.8, -half, { tint: 0x8a3b34 }),
        thing('bookcase', R - 1.35, B + 0.2, 1.5, 0.36, 2.2),
        thing('stairs', L + 0.98, B + 0.5, 1.9, 0.94, 2.7),
        thing('table', R - 1.35, F - 1.35, 1.35, 0.85, 0.76),
        seat(R - 2.4, F - 1.35, half),
        seat(R - 0.4, F - 1.35, -half),
        thing('cabinet', L + 0.32, F - 1.3, 1.3, 0.46, 1.7, half),
        thing('plant', R - 0.4, F - 0.4, 0.44, 0.44, 1.2),
      ],
      spots: [spot('lady', 1.05, B + 1.5, 0.3, 'clasp')],
      lamp: [0, 0.4],
    }
  },
  study(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('bookcase', L + 1, B + 0.2, 1.9, 0.36, 2.4),
        thing('bookcase', R - 1, B + 0.2, 1.9, 0.36, 2.4),
        thing('bookcase', L + 0.2, B + 1.9, 1.8, 0.36, 2.4, half),
        thing('desk', 0, B + 1.55, 1.9, 0.85, 0.78),
        thing('globe', R - 0.5, B + 1.4, 0.5, 0.5, 1.1),
        flat('rug', 0, 0.3, 2.6, 2, 0, { tint: 0x2f4a6a }),
        thing('armchair', R - 0.75, 0.3, 0.84, 0.84, 0.8, -half, { tint: 0x3f5a45 }),
        thing('armchair', L + 0.75, 0.9, 0.84, 0.84, 0.8, half, { tint: 0x3f5a45 }),
        thing('cabinet', R - 0.32, F - 1.2, 1.2, 0.46, 1.7, -half),
        thing('scrolls', L + 0.45, F - 0.7, 0.6, 0.6, 0.9),
      ],
      spots: [spot('scholar', 0, B + 0.8, 0, 'read')],
      lamp: [0, -0.4],
    }
  },
  tailor(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('bolts', L + 1.3, B + 0.24, 2.4, 0.42, 2.2),
        thing('bolts', R - 1.1, B + 0.24, 2, 0.42, 2.2),
        thing('counter', R - 1.7, B + 1.7, 2.6, 0.7, 0.95),
        thing('mannequin', L + 0.7, B + 1.7, 0.5, 0.5, 1.7, 0.7, { tint: 0x7c3a63 }),
        thing('mannequin', L + 0.7, 0.2, 0.5, 0.5, 1.7, 1.2, { tint: 0x34599d }),
        thing('mannequin', L + 0.75, F - 1.1, 0.5, 0.5, 1.7, 1.7, { tint: 0x1e1c22 }),
        flat('rug', 0, 0.8, 1.9, 2.4, 0, { tint: 0x8a6a8f }),
        thing('mirror', R - 0.2, 0.9, 0.9, 0.26, 1.9, -half),
        thing('basket', R - 0.45, F - 0.5, 0.5, 0.5, 0.5),
      ],
      spots: [spot('tailor', R - 1.7, B + 0.9, 0, 'bar')],
      lamp: [0, 0],
    }
  },
  potions(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('jars', -1.5, B + 0.2, 2.1, 0.36, 2.3),
        thing('jars', 0.9, B + 0.2, 2.1, 0.36, 2.3),
        thing('counter', 0.4, B + 1.75, 2.9, 0.65, 0.95, 0, { top: 'vials' }),
        thing('cauldron', L + 0.75, B + 1.9, 0.95, 0.95, 0.95),
        thing('jars', L + 0.2, 0.9, 1.7, 0.36, 2.1, half),
        thing('crates', R - 0.55, 0.2, 0.9, 0.8, 1),
        thing('barrel', R - 0.42, 1.2, 0.62, 0.62, 0.9),
        thing('plant', R - 0.42, F - 0.45, 0.44, 0.44, 1.2),
        flat('rug', 0, 1.2, 1.8, 1.8, 0, { tint: 0x4a3a6a }),
      ],
      spots: [spot('apothecary', 0.4, B + 0.95, 0, 'bar')],
      lamp: [0, 0.2],
    }
  },
  bakery(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('oven', L + 1.15, B + 0.75, 2.1, 1.4, 2.4),
        thing('counter', 0.7, -0.1, 3.1, 0.7, 0.95, 0, { top: 'bread' }),
        thing('breadrack', R - 1.3, B + 0.24, 2.1, 0.42, 2.1),
        thing('table', 0.5, B + 1.2, 1.5, 0.75, 0.84, 0, { top: 'dough' }),
        thing('sacks', R - 0.5, B + 1.4, 0.8, 0.8, 0.8),
        thing('barrel', L + 0.42, 0.7, 0.62, 0.62, 0.9),
        thing('breadrack', L + 0.24, F - 1.5, 1.4, 0.42, 1.8, half),
        thing('basket', R - 0.45, F - 0.6, 0.55, 0.55, 0.5),
      ],
      spots: [spot('baker', 0.9, -0.85, 0, 'bar')],
      lamp: [0.4, -0.9],
    }
  },
  tavern(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('bottles', 0.2, B + 0.19, 3.2, 0.34, 2.2),
        thing('counter', 0.2, B + 1.6, 3.6, 0.62, 1.08, 0, { top: 'mugs' }),
        thing('barrel', L + 0.45, B + 0.5, 0.66, 0.66, 0.95),
        thing('barrel', L + 0.45, B + 1.25, 0.66, 0.66, 0.95),
        thing('round', L + 1.25, 0.8, 1, 1, 0.76),
        stool(L + 0.45, 0.8),
        stool(L + 1.25, 1.65),
        thing('round', R - 1.2, 0.2, 1, 1, 0.76),
        stool(R - 0.42, 0.2),
        stool(R - 1.2, -0.62),
        thing('round', R - 1.2, F - 0.85, 1, 1, 0.76),
        stool(R - 0.42, F - 0.85),
        thing('hearth', R - 0.32, B + 0.9, 1.4, 0.6, 2.4, -half),
      ],
      spots: [
        spot('barmaid', 0.2, B + 0.85, 0, 'bar'),
        spot('patron', L + 0.45, 0.8, half, 'sit'),
        spot('regular', R - 0.42, 0.2, -half, 'sit'),
      ],
      lamp: [0, 0.3],
    }
  },
  tools(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('brooms', L + 1.2, B + 0.22, 2, 0.4, 2),
        thing('jars', R - 1.3, B + 0.2, 2.2, 0.36, 2.2, 0, { glow: 1 }),
        thing('counter', R - 1.6, B + 1.6, 2.5, 0.65, 0.95, 0, { top: 'orbs' }),
        thing('table', L + 0.95, 0.4, 0.95, 1.6, 0.78, 0, { top: 'orbs' }),
        thing('bookcase', R - 0.2, 0.7, 1.6, 0.36, 2.2, -half),
        thing('globe', L + 0.5, F - 0.7, 0.5, 0.5, 1.1),
        thing('crates', R - 0.55, F - 0.55, 0.8, 0.7, 0.9),
        flat('rug', 0.1, 1, 1.7, 2, 0, { tint: 0x3a3f7a }),
      ],
      spots: [spot('artificer', R - 1.6, B + 0.85, 0, 'bar')],
      lamp: [0, 0.2],
    }
  },
  family(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('hearth', 0.4, B + 0.32, 1.7, 0.64, 2.4, 0, { pot: 1 }),
        thing('table', R - 1.35, 0.1, 1, 1.9, 0.76, 0, { top: 'meal' }),
        thing('bench', R - 0.45, 0.1, 0.34, 1.7, 0.45),
        thing('bench', R - 2.2, 0.1, 0.34, 1.7, 0.45),
        thing('bed', L + 1.05, B + 0.62, 2, 1.1, 0.7, half, { tint: 0x5f7f96 }),
        thing('chest', L + 0.35, 0.2, 0.9, 0.55, 0.55, half),
        thing('shelf', R - 0.7, B + 0.18, 1.1, 0.3, 1.9),
        thing('cradle', L + 0.6, 1.4, 0.55, 0.85, 0.7),
        thing('sacks', R - 0.5, F - 0.5, 0.7, 0.7, 0.7),
        flat('rug', -0.6, 0.6, 1.5, 1.5, 0, { tint: 0x8a5a3a, round: 1 }),
      ],
      spots: [spot('mother', 0.4, B + 1.25, 0.2, 'hips'), spot('child', -0.95, 0.5, 0.8, 'wave')],
      lamp: [0.8, 0.1],
    }
  },
  workshop(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('workbench', 0.1, B + 0.75, 2.8, 0.85, 0.88),
        thing('rack', 0.1, B + 0.1, 2.8, 0.14, 2),
        thing('timbers', L + 0.45, 0, 0.7, 2.6, 1.2),
        thing('sawhorse', R - 0.95, 0.5, 1, 1.5, 0.8),
        thing('barrel', R - 0.45, B + 0.5, 0.66, 0.66, 0.95),
        thing('cabinet', R - 0.3, F - 1.1, 1.1, 0.44, 1.7, -half),
        thing('crates', L + 0.55, F - 0.6, 0.9, 0.8, 0.9),
      ],
      spots: [spot('carpenter', 0.3, B + 1.75, PI, 'work')],
      lamp: [0.2, -0.6],
    }
  },
  inn(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('counter', L + 1.4, B + 1.5, 2.2, 0.62, 1.05),
        thing('keys', L + 1.4, B + 0.1, 1.8, 0.16, 1.9),
        thing('stairs', R - 0.98, B + 0.5, 1.9, 0.94, 2.7),
        thing('hearth', R - 0.32, 0.2, 1.6, 0.62, 2.4, -half),
        thing('armchair', R - 1.5, 1.5, 0.84, 0.84, 0.8, -2.2, { tint: 0x7a4a34 }),
        thing('round', L + 1, 0.9, 1, 1, 0.76),
        stool(L + 0.4, 0.9),
        stool(L + 1, 1.7),
        flat('rug', 0.4, 0.4, 2, 2.2, 0, { tint: 0x5a6a45 }),
        thing('plant', L + 0.4, F - 0.4, 0.44, 0.44, 1.2),
      ],
      spots: [
        spot('innkeeper', L + 1.4, B + 0.8, 0, 'bar'),
        spot('lodger', L + 0.4, 0.9, half, 'sit'),
      ],
      lamp: [0, 0],
    }
  },
  farmhouse(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('hearth', R - 0.32, -0.3, 1.8, 0.64, 2.4, -half, { pot: 1 }),
        thing('table', 0.4, B + 1.15, 1.9, 0.9, 0.76, 0, { top: 'meal' }),
        thing('bench', 0.4, B + 0.4, 1.7, 0.34, 0.45),
        thing('bed', L + 0.62, B + 1.05, 1.1, 2, 0.7, 0, { tint: 0xa9543f }),
        thing('sacks', L + 0.55, 0.7, 0.9, 0.8, 0.8, 0, { potatoes: 1 }),
        thing('sacks', L + 0.55, 1.5, 0.8, 0.7, 0.7, 0, { potatoes: 1 }),
        thing('shelf', R - 0.8, B + 0.18, 1.2, 0.3, 1.9),
        thing('barrel', R - 0.45, F - 0.5, 0.62, 0.62, 0.9),
        flat('herbs', 0, -0.3, 2.2, 0.3),
      ],
      spots: [spot('granny', 1.3, 0.1, -0.5, 'clasp')],
      lamp: [0.3, -0.3],
    }
  },
  fisher(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('net', 0, B + 0.1, 2.8, 0.16, 2),
        thing('table', R - 1.25, B + 1.4, 1.4, 0.85, 0.76, 0, { top: 'fish' }),
        stool(R - 1.25, B + 2.2),
        thing('bed', L + 0.62, B + 1.15, 1.05, 2, 0.6, 0, { tint: 0x3f7a96 }),
        thing('barrel', L + 0.45, 0.8, 0.62, 0.62, 0.9),
        thing('crates', L + 0.5, 1.6, 0.8, 0.7, 0.9),
        thing('oars', R - 0.14, 0.9, 1.3, 0.2, 2.1, -half),
        flat('rug', 0, 0.4, 1.6, 2, 0, { tint: 0xd9b48a }),
        thing('plant', R - 0.4, F - 0.4, 0.44, 0.44, 1.2, 0, { palm: 1 }),
      ],
      spots: [spot('netmaker', 0.2, B + 1, 0.2, 'fold')],
      lamp: [0, 0],
    }
  },
  cafe(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('counter', 0, B + 1.45, 3, 0.62, 1.05, 0, { top: 'fruit' }),
        thing('bottles', 0, B + 0.19, 2.8, 0.34, 2.1),
        thing('round', L + 1, 0.8, 0.95, 0.95, 0.74),
        stool(L + 0.42, 0.8),
        thing('round', R - 1, 0.8, 0.95, 0.95, 0.74),
        stool(R - 0.42, 0.8),
        thing('plant', L + 0.42, B + 0.45, 0.44, 0.44, 1.2, 0, { palm: 1 }),
        thing('plant', R - 0.42, B + 0.45, 0.44, 0.44, 1.2, 0, { palm: 1 }),
        thing('basket', L + 0.4, F - 0.45, 0.5, 0.5, 0.5),
      ],
      spots: [spot('host', 0, B + 0.75, 0, 'bar'), spot('bather', R - 0.42, 0.8, -half, 'sit')],
      lamp: [0, 0],
    }
  },
}
export const choices = {
  city: ['parlor', 'tailor', 'study', 'potions', 'tavern', 'bakery', 'tools', 'parlor'],
  stone: ['potions', 'bakery', 'tavern', 'tools', 'family', 'tailor', 'inn'],
  timber: ['family', 'workshop', 'inn', 'bakery', 'family', 'tavern', 'study'],
  cottage: ['farmhouse', 'family', 'farmhouse', 'workshop'],
  coast: ['fisher', 'cafe', 'fisher', 'family'],
}

// ---- Great rooms ----
const line = (n, make) => Array.from({ length: n }, (_, i) => make(i)).flat()
const both = (make) => [-1, 1].flatMap(make)
const great = {
  throne(W, D) {
    const B = -D / 2
    return {
      things: [
        ...both((s) =>
          line(6, (i) => thing('pillar', s * (W / 2 - 3.1), B + 6.5 + i * 4.9, 1.1, 1.1, 14)),
        ),
        ...both((s) =>
          line(3, (i) => thing('candelabra', s * (W / 2 - 5), B + 9 + i * 7.4, 0.6, 0.6, 2.5)),
        ),
        thing('throne', 0, B + 2.1, 2.5, 1.5, 3.4, 0, { y: 2.4 }),
        ...both((s) => thing('candelabra', s * 3, B + 2.4, 0.6, 0.6, 2.5, 0, { y: 2.4 })),
        flat('carpet', 0, 3, 3.4, D - 13, 0, { tint: 0x8e2430 }),
        flat('relief', 0, B + 0.1, 10, 0.4),
        ...both((s) => line(4, (i) => flat('balcony', s * (W / 2 - 1.5), B + 9 + i * 4.9, 3, 4.9))),
        ...line(3, (i) => flat('chandelier', 0, B + 10 + i * 8.5, 3, 3, 0, { y: 9.6 })),
      ],
      rise: [
        { x: 0, z: B + 2.6, w: 11, d: 5.2, h: 2.4 },
        { x: 0, z: B + 7.4, w: 6.4, d: 4.4, h: 2.4, ramp: 1 },
      ],
      spots: [
        spot('julius', 1.9, B + 3.6, 0.1, 'clasp'),
        spot('marx', -2.1, B + 3.9, 0.3, 'hold'),
        spot('sentinel', -3.7, B + 10.6, 0.6, 'fold'),
        spot('sentinel', 3.7, B + 10.6, -0.6, 'fold'),
      ],
    }
  },
  court(W, D) {
    // A round room. Seats climb behind a rail on both sides of the dock.
    const R = W / 2
    return {
      things: [
        thing('dock', 0, 0.6, 2.6, 2.6, 1.15),
        thing('bench-high', 0, -R + 3.6, 6.4, 1.6, 2.6),
        flat('scales', 0, -R + 0.5, 4, 0.4),
        ...both((s) =>
          line(5, (i) => {
            const a = s * (0.85 + i * 0.34),
              x = Math.sin(a) * (R - 2.6),
              z = Math.cos(a) * (R - 2.6)
            return thing('tier', x, z, 3.5, 3, 1.5, a + PI)
          }),
        ),
        ...line(3, (i) => flat('chandelier', 0, 0, 3.4, 3.4, i * 0.7, { y: 8.4 })).slice(0, 1),
      ],
      spots: [
        spot('chairman', 0, -R + 2.3, 0, 'clasp', { y: 1.5 }),
        spot('clerkess', 3.9, -R + 4.2, -0.5, 'read'),
        spot('sentinel', -3.8, -R + 4.4, 0.5, 'fold'),
        spot('witness', 0.2, 2.9, PI, 'stand'),
      ],
      D,
    }
  },
  award(W, D) {
    const B = -D / 2,
      F = D / 2
    return {
      things: [
        ...both((s) =>
          line(4, (i) => thing('pillar', s * (W / 2 - 4.2), B + 3.4 + i * 4.9, 1, 1, 11)),
        ),
        flat('carpet', 0, 1.2, 3, D - 5, 0, { tint: 0x9c2430 }),
        thing('altar', 0, B + 3.6, 3, 1, 1.05, 0, { y: 0.45 }),
        thing('organ', 0, B + 0.9, 8, 1.5, 8.5, 0, { y: 0.45 }),
        ...both((s) =>
          line(4, (i) =>
            flat(
              'standard',
              s * (W / 2 - 0.12),
              B + 3.4 + i * 4.9,
              1.6,
              0.2,
              s > 0 ? -half : half,
              {
                squad: i + (s > 0 ? 4 : 0),
              },
            ),
          ),
        ),
        ...both((s) => thing('candelabra', s * 3.4, B + 3.4, 0.6, 0.6, 2.5, 0, { y: 0.45 })),
        ...both((s) => line(2, (i) => thing('pew', s * 5.6, 0.5 + i * 3, 4.6, 0.8, 0.95, PI))),
        ...line(2, (i) => flat('chandelier', 0, B + 8 + i * 8, 2.6, 2.6, 0, { y: 8 })),
      ],
      rise: [{ x: 0, z: B + 2.6, w: 12, d: 5.2, h: 0.45, step: 1 }],
      spots: [
        spot('clerk', 1.4, B + 5.2, 0.2, 'hold'),
        spot('eagle', -2.6, 1.3, 1.2, 'fold'),
        spot('lion', 2.5, 2.4, -1, 'hips'),
        spot('rose', -2.7, F - 3.2, 1.9, 'stand'),
        spot('orca', 2.8, F - 3.8, -2, 'fold'),
        spot('peacock', 3.4, -1.6, -0.6, 'hips'),
        spot('mantis', -3.5, -1.9, 0.8, 'fold'),
      ],
    }
  },
  salon(W, D) {
    const B = -D / 2
    return {
      things: [
        thing('hearth', 0, B + 0.45, 3, 0.9, 4.4),
        flat('carpet', 0, 1, 2.4, D - 4, 0, { tint: 0x34507a }),
        ...both((s) =>
          thing('sofa', s * 3.6, B + 3.4, 2.4, 0.95, 0.85, -s * half, { tint: 0x6d7fa3 }),
        ),
        ...both((s) => thing('bookcase', s * 5.4, B + 0.25, 3, 0.42, 3.2)),
        ...both((s) => thing('table', s * 6.6, 2, 1.4, 3, 0.8, 0, { top: 'feast' })),
        ...both((s) => thing('armour', s * 2.6, D / 2 - 0.8, 0.7, 0.7, 2.1, 0)),
        flat('chandelier', 0, 0.6, 2.6, 2.6, 0, { y: 6 }),
      ],
      spots: [spot('duchess', 1.6, B + 2.4, -0.3, 'clasp')],
    }
  },
  dawn(W, D) {
    const B = -D / 2
    return {
      things: [
        ...both((s) =>
          line(5, (i) => thing('pillar', s * 5.6, B + 4 + i * 4.6, 0.95, 0.95, 9, 0, { gild: 1 })),
        ),
        flat('carpet', 0, 1.4, 3, D - 5, 0, { tint: 0x34599d }),
        thing('fount', 0, B + 6.6, 3.2, 3.2, 1),
        thing('altar', 0, B + 1.6, 4, 1.1, 1.05, 0, { y: 0.6 }),
        flat('sunburst', 0, B + 0.1, 6, 0.3),
        ...both((s) => thing('sofa', s * 9.4, -2, 2.4, 0.95, 0.85, -s * half, { tint: 0x8fa3c9 })),
        ...both((s) => thing('table', s * 9, 4, 1.4, 3, 0.8, 0, { top: 'feast' })),
        ...both((s) => thing('plant', s * 11.6, B + 1, 0.7, 0.7, 1.8, 0, { palm: 1 })),
        ...line(2, (i) => flat('chandelier', 0, B + 8 + i * 9, 2.8, 2.8, 0, { y: 7 })),
      ],
      rise: [{ x: 0, z: B + 1.8, w: 9, d: 3.6, h: 0.6, step: 1 }],
      spots: [
        spot('vangeance', 0.6, B + 3, 0, 'clasp'),
        spot('yuno', -3.6, B + 7.5, 0.9, 'fold'),
        spot('dawnA', 3.4, 2.4, -1.1, 'hips'),
        spot('dawnB', -3.2, 5.6, 1.9, 'fold'),
      ],
    }
  },
  nave(W, D) {
    const B = -D / 2
    const rows = Math.floor((D - 7) / 1.5)
    return {
      things: [
        ...both((s) =>
          line(rows, (i) =>
            thing('pew', s * (W * 0.27), B + 4.6 + i * 1.5, W * 0.36, 0.62, 0.92, PI),
          ),
        ),
        flat('carpet', 0, 0.6, 1.5, D - 3, 0, { tint: 0x7c2f3c }),
        thing('altar', 0, B + 1.5, 2.2, 0.85, 1.02, 0, { y: 0.3 }),
        flat('cross', 0, B + 0.1, 1.3, 0.2),
        ...both((s) => thing('candelabra', s * 1.9, B + 1.3, 0.5, 0.5, 2, 0, { y: 0.3 })),
      ],
      rise: [{ x: 0, z: B + 1.4, w: W, d: 2.8, h: 0.3, step: 1 }],
      spots: [spot('father', 0, B + 2.6, 0, 'clasp')],
    }
  },
  schoolroom(W, D) {
    const B = -D / 2
    return {
      things: [
        flat('board', 0, B + 0.08, 3.2, 0.16),
        thing('desk', -2.2, B + 1.3, 1.5, 0.75, 0.78, 0.2),
        ...both((s) =>
          line(2, (i) => thing('desk', s * 2.4, 0.4 + i * 1.4, 1.7, 0.5, 0.66, PI, { small: 1 })),
        ),
        thing('bookcase', W / 2 - 0.2, B + 1.2, 1.5, 0.36, 2, -half),
        thing('globe', W / 2 - 0.6, B + 0.6, 0.5, 0.5, 1.1),
      ],
      spots: [spot('teacher', 0.9, B + 1.2, 0, 'hold'), spot('pupil', 1.1, 0.9, PI, 'wave')],
    }
  },
  // ---- The Black Bulls ----
  common(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2,
      F = D / 2
    return {
      things: [
        flat('rug', -0.4, 0.2, 5.4, 4.2, 0, { tint: 0x7c2430 }),
        thing('round', -0.6, 0, 1.6, 1.6, 0.6, 0, { top: 'mugs' }),
        thing('sofa', -3.4, 0, 3, 1.05, 0.95, half, { tint: 0x2f4f86, tufted: 1 }),
        thing('sofa', 2.2, 0.2, 3, 1.05, 0.95, -half, { tint: 0x2f4f86, tufted: 1 }),
        thing('armchair', -0.6, -2.5, 1.1, 1, 1.1, 0, { tint: 0xa3302c }),
        thing('counter', R - 1.7, -0.4, 0.75, 4, 1.1, 0, { top: 'mugs' }),
        thing('bottles', R - 0.2, -0.4, 3.8, 0.36, 2.6, -half),
        ...line(3, (i) => stool(R - 2.5, -1.6 + i * 1.2)),
        thing('stairs', L + 1.25, B + 0.8, 2.3, 1.4, 5),
        thing('plant', L + 0.6, F - 0.7, 0.7, 0.7, 2.2),
        thing('hearth', L + 0.45, 1.6, 2.2, 0.85, 3.4, half),
        flat('bullhead', 0, B + 0.1, 1.8, 0.3),
        flat('chandelier', -0.4, 0, 2, 2, 0, { y: 3.7, iron: 1 }),
      ],
      spots: [
        spot('yami', -0.6, -2.3, 0, 'throne'),
        spot('magna', -3.2, 0.9, half, 'sit'),
        spot('luck', 2.1, 1, -half, 'perch'),
        spot('vanessa', R - 2.5, -0.4, half, 'sit'),
        spot('finral', 1.5, F - 1.9, -2.7, 'hips'),
        spot('noelle', -2.4, F - 1.6, 2.4, 'hips'),
        spot('gordon', L + 1.1, F - 2.2, 1.4, 'clasp'),
        spot('grey', 5.9, -4.6, -0.7, 'shy'),
      ],
    }
  },
  dining(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2
    return {
      things: [
        thing('table', 0, 0, 1.3, 7.4, 0.78, 0, { top: 'feast' }),
        thing('bench', -1.15, 0, 0.42, 7, 0.46),
        thing('bench', 1.15, 0, 0.42, 7, 0.46),
        thing('hearth', 0, B + 0.45, 2.6, 0.9, 3.4, 0, { pot: 1 }),
        thing('cabinet', L + 0.32, 2.6, 1.8, 0.5, 2, half),
        thing('barrel', L + 0.5, -4, 0.7, 0.7, 1),
        thing('sacks', R - 0.6, -4.4, 0.9, 0.8, 0.8),
        flat('pictures', L + 0.06, -0.8, 4, 0.1, half),
        flat('chandelier', 0, 0.2, 1.8, 1.8, 0, { y: 3, iron: 1 }),
      ],
      spots: [
        spot('charmy', -1.15, 1.4, half, 'eat'),
        spot('gauche', 1.15, -1.6, -half, 'sit'),
        spot('henry', 1.15, 1.9, -half, 'sit'),
      ],
    }
  },
  kitchen(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2
    return {
      things: [
        thing('oven', L + 1.2, B + 0.75, 2.2, 1.4, 2.5),
        thing('workbench', 0.2, 0.2, 1.8, 0.9, 0.88, 0, { top: 'dough' }),
        thing('shelf', R - 1.1, B + 0.18, 1.9, 0.3, 2),
        thing('sacks', R - 0.6, 0.4, 0.9, 0.8, 0.8, 0, { potatoes: 1 }),
        thing('barrel', L + 0.5, 1.6, 0.66, 0.66, 0.95),
        flat('herbs', 0, -0.6, 2.4, 0.3),
      ],
      spots: [spot('sheep', 0.3, -0.7, 0, 'work')],
      lamp: [0, 0],
    }
  },
  asta(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2
    return {
      things: [
        thing('bed', L + 0.7, B + 1.25, 1.15, 2.1, 0.6, 0, { tint: 0x6a6f78 }),
        thing('halfround', R - 0.35, -0.2, 1.1, 0.6, 0.76, -half),
        thing('chair', R - 1.2, 0.5, 0.44, 0.44, 0.45, 0.6, { broken: 1 }),
        thing('sword', L + 0.35, 1, 0.5, 0.3, 1.9, half),
        thing('crates', R - 0.6, B + 0.6, 0.9, 0.8, 1),
        flat('cobweb', L + 0.02, B + 0.02, 1, 1),
        flat('cobweb', R - 0.02, B + 0.02, 1, 1, -half),
      ],
      spots: [spot('asta', 0, -0.9, 0.1, 'pushups')],
      lamp: [0.6, 0.2],
    }
  },
  beasts(W, D) {
    const L = -W / 2,
      R = W / 2,
      B = -D / 2
    return {
      things: [
        thing('bars', 0, 0, W, 0.24, 3.2, 0, { cage: 1 }),
        thing('hay', L + 1.6, B + 1.6, 2.4, 1.8, 0.7),
        thing('hay', R - 1.7, B + 1.4, 2, 1.6, 0.6),
        thing('beast', 0.2, B + 2, 2.8, 1.6, 1.8),
        thing('barrel', R - 0.5, 1.6, 0.7, 0.7, 1),
        thing('crates', L + 0.6, 1.8, 0.9, 0.8, 1),
      ],
      spots: [spot('zora', -1.6, 1.3, 0.7, 'fold')],
    }
  },
  bath(W, D) {
    const B = -D / 2,
      F = D / 2
    return {
      things: [
        thing('pool', 0, -1.4, W - 2, D - 5, 0.62, 0),
        flat('bullspout', 0, B + 0.12, 2, 0.3),
        thing('bench', W / 2 - 0.5, F - 1.6, 0.42, 2, 0.46),
        thing('basket', -W / 2 + 0.5, F - 0.7, 0.6, 0.6, 0.5),
        ...both((s) => thing('pillar', s * (W / 2 - 0.8), B + 0.8, 0.8, 0.8, 4.2, 0, { jade: 1 })),
      ],
      spots: [spot('secre', 2.2, F - 1.6, -1.8, 'stand')],
    }
  },
}
export const layout = (kind, W, D) => (homes[kind] ?? great[kind])(W, D)
export const roomKinds = { homes: Object.keys(homes), great: Object.keys(great) }
