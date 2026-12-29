import { craft } from '../../../shared/combat/workshop.js'

const knife = craft(({ rod, block, hoop }) => {
  rod(0x48223b, 0.013, [0, 0, -0.103], [0, 0, 0.025])
  hoop(0xc1c9d2, 0.019, 0.005, [0, 0, -0.115], Math.PI / 2)
  block(0xff5272, [0.062, 0.019, 0.018], [0, 0, 0.018])
  rod(0xc5ccdf, 0.021, [0, 0, 0.019], [0, 0.022, 0.259], 4, 0.001)
})
const jason = craft(({ rod, ball, hoop }) => {
  rod(0x473048, 0.025, [0, 0, -0.66], [0, 0, 1.14])
  for (let i = 0; i < 12; i++)
    hoop(i % 2 ? 0xad2444 : 0xe84b60, 0.028, 0.007, [0, 0, 0.42 + i * 0.061])
  ball(0x54234a, [0.127, 0.101, 0.187], [0, 0, 1.04])
  for (const [offset, c, fat] of [[0, 0xb71139, 0.107], [0.063, 0xf13946, 0.047], [-0.079, 0x4b1333, 0.031]]) {
    const at = (v) => [0.95 * Math.sin(v), 0, 1.07 + offset - 0.81 * (1 - Math.cos(v))]
    for (let j = 0; j < 13; j++) {
      const t = j / 13
      rod(c, fat * (1 - t * t), at(t * 1.58), at((t + 1 / 13) * 1.58), 7, fat * (1 - t))
    }
  }
})
const wing = craft(({ rod, ball }) => {
  ball(0x5a1835, [0.16, 0.19, 0.12], [0, 0, 0])
  for (let i = 0; i < 22; i++) {
    const t = i / 21
    const high = 0.73 - t * 1.49
    const length = (i % 2 ? 1.05 : 1.33) * (1 - 0.41 * t) + t * 0.15
    const k = i % 3 === 0
    const base = [-0.29 * Math.cos(high), 0.31 * high, -t * 0.27]
    const root = [-0.13, 0.17 * high, -t * 0.16]
    const tip = [-length * Math.cos(high), Math.sin(high) * length + 0.28, -t * 0.51 - 0.23]
    rod(k ? 0x6e143d : 0xa21d4d, 0.084, root, base, 6, 0.098)
    rod(k ? 0xf13368 : i % 2 ? 0xff457f : 0xba163e, 0.096, base, tip, 5, 0.002)
    rod(0xf7788f, 0.018, [base[0], base[1], base[2] + 0.09], tip, 4, 0.001)
  }
})
const shield = craft(({ rod, ball }) => {
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    const p = [0.58 * Math.sin(t * Math.PI) + 0.19, 0.93 - 1.49 * t, 0.31 * t]
    ball(i % 2 ? 0x4769a1 : 0x384a74, [0.35, 0.196, 0.136], p)
    rod(0x99cce4, 0.042, [0.04, 0, 0], [p[0], p[1], p[2] + 0.144], 6, 0.007)
  }
})
export const gear = {
  items: { 'scorpion-knife': knife, 'quinque-jason': jason, 'ukaku-wing': wing, 'chimera-panel': shield },
  bags: {
    'juuzou-suzuya': [...Array(5).fill('scorpion-knife'), 'quinque-jason'],
    'touka-kirishima': ['ukaku-wing'],
    'hinami-fueguchi': ['chimera-panel', 'chimera-panel'],
  },
}
