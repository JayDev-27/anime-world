// Crown proportions are stable in world space and independent of batch order.
// The same scaffold drives street, field and forest planting.
const kinds = [
  {
    name: 'zelkova',
    spread: 1.14,
    lift: 0.76,
    base: 0.32,
    tip: 0.74,
    forks: 7,
    leaves: [0x83a552, 0x547e3e, 0x416932],
  },
  {
    name: 'cedar',
    spread: 0.62,
    lift: 1.31,
    base: 0.26,
    tip: 0.88,
    forks: 9,
    leaves: [0x274f42, 0x447452, 0x386450],
  },
  {
    name: 'pine',
    spread: 1.19,
    lift: 0.44,
    base: 0.43,
    tip: 0.89,
    forks: 6,
    leaves: [0x345943, 0x486837, 0x5f844b],
  },
  {
    name: 'maple',
    spread: 0.98,
    lift: 0.71,
    base: 0.24,
    tip: 0.68,
    forks: 8,
    leaves: [0x9cb644, 0x779d39, 0x65913c],
  },
  {
    name: 'cherry',
    spread: 1.06,
    lift: 0.66,
    base: 0.28,
    tip: 0.73,
    forks: 7,
    leaves: [0xffc7be, 0xe69caa, 0xf7b2b6],
  },
]
export function treeHabit(x, z, flowering = false) {
  const seed = Math.imul(Math.round(x * 47), 73856093) ^ Math.imul(Math.round(z * 47), 19349663)
  const random = (k) => {
    let n = Math.imul(seed + k, 0x45d9f3b)
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296
  }
  const kind = kinds[flowering ? 4 : Math.floor(random(1) * 4)]
  return {
    ...kind,
    angle: random(5) * Math.PI * 2,
    lean: random(2) * 0.108,
    breadth: kind.spread * (0.86 + 0.27 * random(3)),
    tint: kind.leaves[Math.floor(random(4) * 3)],
  }
}

// The tallest leader is anchored to the tip. Other limbs form tiers around it.
export function bough(habit, i, count) {
  const t = i / (count - 1),
    cedar = habit.name === 'cedar'
  const angle = habit.angle + i * 2.4
  const reach =
    habit.breadth * (i ? (0.73 + 0.29 * Math.cos(angle * 3)) * (cedar ? 0.46 + 0.62 * t : 1) : 0)
  const scale = habit.breadth * (cedar ? 0.64 + 0.57 * t : 0.93 + 0.18 * Math.sin(angle))
  const height = i
    ? 0.91 - t * (cedar ? 0.48 : habit.name === 'pine' ? 0.2 : 0.33) + 0.046 * Math.sin(angle * 3)
    : 0.955
  return { angle, reach, scale, height }
}
