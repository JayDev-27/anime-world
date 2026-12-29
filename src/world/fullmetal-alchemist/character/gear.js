import { craft } from '../../../shared/combat/workshop.js'

const steel = 0xcbd6e0, oxide = 0x56687c
const blade = craft(({ rod, block, ball }) => {
  block(oxide, [0.046, 0.092, 0.15], [-0.047, 0, -0.028])
  rod(steel, 0.079, [-0.047, 0, 0.027], [-0.052, 0, 0.68], 4, 0.002)
  rod(oxide, 0.054, [-0.052, 0, 0.068], [-0.051, 0, 0.64], 4, 0.001)
  for (const y of [-0.032, 0.032])
    ball(steel, [0.013, 0.013, 0.013], [-0.067, y, -0.045])
})
const wrench = craft(({ block, hoop, rod }) => {
  block(steel, [0.055, 0.021, 0.364], [0, 0, -0.022])
  block(oxide, [0.031, 0.024, 0.291], [0, 0, -0.023])
  for (const side of [-1, 1]) {
    rod(steel, 0.026, [0, 0, 0.144], [side * 0.062, 0, 0.189], 7)
    rod(steel, 0.024, [side * 0.062, 0, 0.189], [side * 0.042, 0, 0.267], 7, 0.013)
  }
  hoop(steel, 0.04, 0.013, [0, 0, -0.228], 0, 16)
})
const stone = craft(({ block }) => {
  block(0x707582, [0.91, 0.97, 0.48], [0, 0.48, 0])
  block(0x9f9b97, [0.88, 0.39, 0.53], [0.028, 0.74, 0.018], [0.01, -0.08])
  block(0x888889, [0.99, 0.16, 0.54], [-0.014, 0.99, 0.014], [0.021, 0.04, -0.04])
  for (const k of [-1, 1])
    block(0x524f58, [0.023, 0.92, 0.566], [k * 0.34, 0.51, 0], [0, 0, 0.063 * k])
})
const wall = Array(7).fill('stone-buttress')
export const gear = {
  items: { 'automail-edge': blade, 'repair-wrench': wrench, 'stone-buttress': stone },
  bags: {
    'edward-elric': ['automail-edge', ...wall],
    'alphonse-elric': wall, 'winry-rockbell': ['repair-wrench'],
    'alex-louis-armstrong': wall,
  },
}
